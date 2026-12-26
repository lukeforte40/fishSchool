import './App.css';
import React, { useEffect, useRef } from 'react';

class Fish{
    x = 0;
    y = 0;
    vx = 5;
    vy = 5;
    speed = 5;
    minSpeed = 2;
    baseSpeed = 5;
    size = 15;
    phase = 0;
    heading = Math.atan2(this.vy, this.vx);
    turnRate = 0.01;
    maxTurnRate = 0.08;
    color = '#ff0000';
    targetHeading = this.heading;
    turnTimer = 120;
    perceptionRadius = 100;
    alignmentWeight = 0.8;
    cohesionWeight = 0.2;
    separationRadius = 35;
    separationWeight = 1.5;
    connections = 0;

    public draw(context : CanvasRenderingContext2D) {
        context.save();
        context.translate(this.x,this.y);
        context.rotate(this.heading);
        context.fillStyle = this.color;
        context.beginPath();
        context.moveTo(this.size / 2, 0);
        context.lineTo(-this.size / 2, this.size / 2);
        context.lineTo(- this.size / 2, - this.size / 2);
        context.closePath()
        context.fill();
        context.restore();
    }
    public move(canvas : HTMLCanvasElement){
        if (this.turnTimer <= 0 && this.connections < 1) {
            this.targetHeading = Math.random() * Math.PI * 2;
            this.turnTimer = (Math.random() * 120) + 60;
        }
        let difference = this.targetHeading - this.heading;
        difference = ((difference + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        this.heading += Math.max(-this.turnRate, Math.min(this.turnRate, difference));
        this.x = this.x + this.speed * Math.cos(this.heading);
        this.y = this.y + this.speed * Math.sin(this.heading);
        if(this.x > canvas.width + this.size / 2){
            this.x = 0;
        }
        if(this.x < 0 - this.size / 2){
            this.x = canvas.width;
        }
        if(this.y > canvas.height + this.size / 2){
            this.y = 0;
        }
        if(this.y < 0 - this.size / 2){
            this.y = canvas.height;
        }
        this.turnTimer -= 1;
    }
    constructor(canvas : HTMLCanvasElement){
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
    }
}


function App(){
    const SchoolSize = 50;
    let School : Fish[] = [];
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ani = useRef<number>(0);
     
    function resizeCanvas(school : Fish[], canvasRef : HTMLCanvasElement){
        canvasRef.width = window.innerWidth;
        canvasRef.height = window.innerHeight;
        school.forEach((fish : Fish) => {
            if (fish.x > canvasRef.width - fish.size / 2) {
                fish.x = canvasRef.width - fish.size/ 2;
            }
            if (fish.x <= fish.size / 2) {
                fish.x = fish.size / 2;
            }
            if (fish.y > canvasRef.height - fish.size / 2) {
                fish.y= canvasRef.height - fish.size / 2;
            }
            if (fish.y <= fish.size / 2) {
                fish.y = fish.size / 2;
            }
        });
    }

    function moveFish(fish : Fish, context : CanvasRenderingContext2D){
        fish.move(context.canvas);
        fish.draw(context);
    }

    function animate(school : Fish[], context : CanvasRenderingContext2D){
        context.clearRect(0,0,context.canvas.width,context.canvas.height);
        for (let f = 0; f < school.length; f++) {
            let curFish = school[f];
            curFish.connections = 0;
            for (let fi = 0; fi < school.length; fi++) {
                const distToFish = Math.sqrt(Math.pow((school[fi].x - curFish.x),2) + Math.pow((school[fi].y - curFish.y),2));
                if ( distToFish <= curFish.perceptionRadius && distToFish > 0){
                    curFish.connections ++;
                }
            }
        }
        for (let f = 0; f < school.length; f++) {
            const curFish = school[f];
            let totalX = 0;
            let totalY = 0;
            let avgX = 0;
            let nearbyFish = 0;
            let avgY = 0;
            let sepX = 0;
            let sepY = 0;
            let sepFish = 0;
            let centerHeadingY = 0;
            let centerHeadingX = 0;
            let nearestFishDist = Infinity;
            let weightSum = 0;
            for (let fi = 0; fi < school.length; fi++) {
                const distToFish = Math.sqrt(Math.pow((school[fi].x - curFish.x),2) + Math.pow((school[fi].y - curFish.y),2));
                // separation
                if(distToFish > 0 && distToFish < nearestFishDist){
                    nearestFishDist = distToFish;
                }
                // separation
                if(distToFish <= curFish.separationRadius && distToFish > 0){
                    let weight = (curFish.separationRadius - distToFish) / curFish.separationRadius;
                    sepX +=  ((curFish.x - school[fi].x) / distToFish) * weight;
                    sepY += ((curFish.y - school[fi].y) / distToFish) * weight;
                    sepFish ++;
                }
                // cohesion + alignment
                if ( distToFish <= curFish.perceptionRadius && distToFish > 0){
                    avgX += Math.cos(school[fi].heading) * (1 + school[fi].connections);
                    totalX += school[fi].x;
                    avgY += Math.sin(school[fi].heading) * (1 + school[fi].connections);
                    totalY += school[fi].y;
                    nearbyFish ++;
                    weightSum = weightSum + (1 + school[fi].connections);
                }
            }
            // separation
            if(nearestFishDist == Infinity){
                curFish.turnRate = 0.01;
            }
            else{
                curFish.turnRate = Math.max(0.01 + (1 - nearestFishDist/ curFish.separationRadius) * 0.07, 0.01);
            }
            let sepVec = Math.sqrt(Math.pow(sepX,2) + Math.pow(sepY,2));
            if(sepVec > 0){
                sepX = sepX * curFish.separationWeight;
                sepY = sepY * curFish.separationWeight;
            }
            // cohesion + alignment
            if(nearbyFish > 0){
                avgX = (avgX / weightSum) * curFish.alignmentWeight;
                totalX = totalX / nearbyFish;
                avgY = (avgY / weightSum) * curFish.alignmentWeight;
                totalY = totalY / nearbyFish;
                centerHeadingX = totalX - curFish.x;
                centerHeadingY = totalY - curFish.y;

            }
            const distToCenter = Math.sqrt(Math.pow(centerHeadingX, 2) + Math.pow(centerHeadingY, 2));
            const cohesionStrength = curFish.cohesionWeight + (1 - curFish.cohesionWeight) * (1 - distToCenter / curFish.perceptionRadius);
            if(curFish.connections > 0){
                // Speed
                curFish.speed = curFish.minSpeed + (curFish.baseSpeed - curFish.minSpeed) * (distToCenter / curFish.perceptionRadius);
            }
            else{
                curFish.speed = curFish.baseSpeed;
            }
            if(distToCenter > 0){
                centerHeadingX = (centerHeadingX / distToCenter) * cohesionStrength;
                centerHeadingY = (centerHeadingY / distToCenter) * cohesionStrength;
            }
            if((avgY + centerHeadingY + sepY) != 0 || (avgX + centerHeadingX + sepX) != 0){
                curFish.targetHeading = Math.atan2(avgY + centerHeadingY + sepY,avgX + centerHeadingX + sepX);
            }
        }
        school.forEach((fish : Fish) => {
            moveFish(fish,context);
        });
        ani.current = requestAnimationFrame(() => animate(school,context));
    }

    useEffect(() => {
        if(canvasRef.current == null){
            return;
        }
        const ref = canvasRef.current;
        const canvasContext: CanvasRenderingContext2D | null = ref.getContext('2d');

        if(canvasContext == null){
            return;
        }
        for (let index = 0; index < SchoolSize; index++) {
            School.push(new Fish(ref));            
        }        
        const context = canvasContext;
        function handleResize(){
            resizeCanvas(School, ref);
        }
        window.addEventListener('resize', handleResize);
        handleResize();
        ani.current = requestAnimationFrame(() => animate(School,context));
        return(() =>{
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(ani.current);
        })
    }, []);

    return(
        <main>
            <canvas id='ocean' ref={canvasRef}></canvas>
        </main>
    );
}
export default App;