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
            let breakingAccumulator = 0;
            for (let fi = 0; fi < school.length; fi++) {
                const distToFish = Math.sqrt(Math.pow((school[fi].x - curFish.x),2) + Math.pow((school[fi].y - curFish.y),2));
                // separation
                if(distToFish > 0 && distToFish < nearestFishDist){
                    nearestFishDist = distToFish;
                }
                // separation + speed
                if(distToFish <= curFish.separationRadius && distToFish > 0){
                    let weight = (curFish.separationRadius - distToFish) / curFish.separationRadius;
                    sepX +=  ((curFish.x - school[fi].x) / distToFish) * weight;
                    sepY += ((curFish.y - school[fi].y) / distToFish) * weight;
                    sepFish ++;
                    let forwardDot = (-((curFish.x - school[fi].x)/ distToFish) * Math.cos(curFish.heading)) + 
                    (-((curFish.y - school[fi].y) / distToFish) * Math.sin(curFish.heading));
                    breakingAccumulator =  Math.max(breakingAccumulator, forwardDot * weight);
                }
                // cohesion + alignment
                if(distToFish <= curFish.perceptionRadius && distToFish > 0){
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
                avgX =(avgX / weightSum);
                avgY = avgY / weightSum;
                let magnitude = Math.sqrt(Math.pow(avgX,2) + Math.pow(avgY,2))
                if(magnitude > 0){
                    avgX = avgX / magnitude;
                }
                avgX = avgX * curFish.alignmentWeight;
                totalX = totalX / nearbyFish;
                if(magnitude > 0){
                    avgY = avgY / magnitude;
                }
                avgY = avgY * curFish.alignmentWeight;
                totalY = totalY / nearbyFish;
                centerHeadingX = totalX - curFish.x;
                centerHeadingY = totalY - curFish.y;

            }
            const distToCenter = Math.sqrt(Math.pow(centerHeadingX, 2) + Math.pow(centerHeadingY, 2));
            breakingAccumulator = Math.min(breakingAccumulator, 0.85);
            curFish.speed = curFish.baseSpeed * (1 - breakingAccumulator);

            if(distToCenter > 0){
                centerHeadingX = (centerHeadingX / distToCenter) * curFish.cohesionWeight * (distToCenter / curFish.perceptionRadius);
                centerHeadingY = (centerHeadingY / distToCenter) * curFish.cohesionWeight * (distToCenter / curFish.perceptionRadius);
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