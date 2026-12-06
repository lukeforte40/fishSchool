import './App.css';
import React, { useEffect, useRef } from 'react';

class Fish{
    x = 40;
    y = 40;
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
}


function App(){
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ani = useRef<number>(0);
     
    function resizeCanvas(context : CanvasRenderingContext2D, fish : Fish, canvasRef : HTMLCanvasElement){
        canvasRef.width = window.innerWidth;
        canvasRef.height = window.innerHeight;
        fish.draw(context);
    }

    function moveFish(fish : Fish, context : CanvasRenderingContext2D){
        fish.move(context.canvas);
        fish.draw(context);
    }

    function animate(fish : Fish, context : CanvasRenderingContext2D){
        context.clearRect(0,0,context.canvas.width,context.canvas.height);
        moveFish(fish,context);
        ani.current = requestAnimationFrame(() => animate(fish,context));
    }

    useEffect(() => {
        if(canvasRef.current == null){
            return;
        }
        const ref = canvasRef.current;
        const canvasContext: CanvasRenderingContext2D | null = ref.getContext('2d');
        const fish = new Fish();
        if(canvasContext == null){
            return;
        }
        const context = canvasContext;
        function handleResize(){
            resizeCanvas(context, fish, ref);
        }
        window.addEventListener('resize', handleResize);
        handleResize();
        ani.current = requestAnimationFrame(() => animate(fish,context));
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