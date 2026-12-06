import './App.css';
import React, { useEffect, useRef } from 'react';

class Fish{
    x = 0;
    y = 0;
    vx = 5;
    vy = 5;
    speed = 5;
    size = 15;
    phase = 0;
    heading = Math.atan2(this.vy, this.vx);
    turnRate = 0.01;
    color = '#ff0000';
    targetHeading = this.heading;
    turnTimer = 120;
    neighbor: Fish | null = null;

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
        if (this.turnTimer <= 0) {
            this.targetHeading = Math.random() * Math.PI * 2;
            this.turnTimer = (Math.random() * 120) + 60;
        }
        if (this.neighbor != null) {
            this.targetHeading = this.neighbor.heading;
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
            const curFish = school[f];
            let nearestFish: Fish | null = null;
            for (let fi = 0; fi < school.length; fi++) {
                const neighbor = school[fi];
                if(f == fi){
                    continue;
                }
                if(nearestFish == null){
                    nearestFish = neighbor;
                }
                const neighborDist = Math.sqrt(Math.pow((neighbor.x - curFish.x),2) + Math.pow((neighbor.y - curFish.y),2));
                const nearestDist = Math.sqrt(Math.pow((nearestFish.x - curFish.x),2)+ Math.pow((nearestFish.y - curFish.y), 2));
                if ( neighborDist < nearestDist){
                    nearestFish = neighbor;
                }
            }
            curFish.neighbor = nearestFish;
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