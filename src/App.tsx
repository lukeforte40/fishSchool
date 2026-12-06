import './App.css';
import React, { useEffect, useRef } from 'react';

function App(){
    class Fish{
        x = 40;
        y = 40;
        vx = 0;
        vy = 0;
        speed = 0;
        size = 15;
        phase = 0;
        color = '#ff0000';

        public draw(context : CanvasRenderingContext2D) {
            context.fillStyle = this.color;
            context.beginPath();
            context.moveTo(this.x + this.size / 2, this.y);
            context.lineTo(this.x - this.size / 2, this.y + this.size / 2);
            context.lineTo(this.x - this.size / 2, this.y - this.size / 2);
            context.closePath()
            context.fill();
        }
    }
    const canvasRef = useRef<HTMLCanvasElement>(null);
     
    function resizeCanvas(context : CanvasRenderingContext2D, fish : Fish){
        if(canvasRef.current != null){
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
            if(context != null){
                fish.draw(context);
            }

        }
    }

    useEffect(() => {
        function handleResize(){
            if(canvasContext != null){
                resizeCanvas(canvasContext, fish);
            }
        }
        if(canvasRef.current != null){
            var canvasContext: CanvasRenderingContext2D | null = canvasRef.current.getContext('2d');
            var fish = new Fish();
            window.addEventListener('resize', handleResize);
            handleResize();
        }
        return(() =>{
            window.removeEventListener('resize', handleResize);
        })
    }, []);

    return(
        <main>
            <canvas id='ocean' ref={canvasRef}></canvas>
        </main>
    );
}
export default App;