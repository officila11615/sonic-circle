export class Visualizer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.animationId = null;
        this.resize();
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
        this.maxRadius = Math.min(this.centerX, this.centerY) * 0.8;
        this.baseRadius = this.maxRadius * 0.4; // Center circle size
    }

    start(renderCallback) {
        const loop = (time) => {
            renderCallback(time);
            this.animationId = requestAnimationFrame(loop);
        };
        this.animationId = requestAnimationFrame(loop);
    }

    draw(dataArray) {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const bufferLength = dataArray.length;
        // We focus on the lower half of the spectrum where most voice/music energy is
        const relevantDataCount = Math.floor(bufferLength * 0.7);

        // const angleStep = (2 * Math.PI) / relevantDataCount; // Unused

        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);

        // Dynamic Glow
        let average = 0;
        for (let i = 0; i < relevantDataCount; i++) {
            average += dataArray[i];
        }
        average = average / relevantDataCount;

        const glowRadius = this.baseRadius + (average * 0.5);

        // Inner Glow Circle
        const gradient = this.ctx.createRadialGradient(0, 0, this.baseRadius * 0.8, 0, 0, glowRadius * 1.5);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(0.5, 'rgba(157, 0, 255, 0.1)'); // Secondary color
        gradient.addColorStop(1, 'rgba(0, 212, 255, 0.05)'); // Primary color

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, glowRadius * 1.5, 0, 2 * Math.PI);
        this.ctx.fill();

        // Draw Bars
        this.ctx.lineWidth = 2;
        this.ctx.lineCap = 'round';

        const barsToDraw = 120; // Reduce resolution for cleaner look
        const step = Math.floor(relevantDataCount / barsToDraw);

        for (let i = 0; i < barsToDraw; i++) {
            const dataIndex = i * step;
            const value = dataArray[dataIndex];
            const percent = value / 255;
            const barHeight = (this.maxRadius - this.baseRadius) * percent;

            // Color based on height/intensity
            const hue = 180 + (percent * 120); // Cyan (180) to Purple (300)
            const color = `hsl(${hue}, 100%, 50%)`;

            this.ctx.strokeStyle = color;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = color;

            const angle = (Math.PI * 2 * i) / barsToDraw;

            // Draw rotated line
            this.ctx.save();
            this.ctx.rotate(angle);

            this.ctx.beginPath();
            this.ctx.moveTo(0, this.baseRadius);
            this.ctx.lineTo(0, this.baseRadius + barHeight);
            this.ctx.stroke();

            this.ctx.restore();
        }

        // Bass/Beat pulse effect on the inner circle
        this.ctx.shadowBlur = 0;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, this.baseRadius + (average * 0.1), 0, 2 * Math.PI);
        this.ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 + (average / 500)})`;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.restore();
    }
}
