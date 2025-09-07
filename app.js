class SunflowerGenerator {
    constructor() {
        this.canvas = document.getElementById('sunflowerCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.animationId = null;
        this.isAnimating = false;
        this.rotation = 0;
        
        // Mathematical constants
        this.goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.508 degrees in radians
        this.fibonacciNumbers = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
        
        // Default settings
        this.settings = {
            numSeeds: 1000,
            numPetals: 34,
            petalLength: 170,
            seedScale: 3,
            petalColor: '#FFD700',
            centerColor: '#8B4513'
        };
        
        this.init();
    }

    init() {
        this.setupCanvas();
        this.bindEvents();
        this.updateUI();
        this.generateSunflower();
    }

    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = 600 * dpr;
        this.canvas.height = 600 * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.centerX = 300;
        this.centerY = 300;
    }

    bindEvents() {
        // Control event listeners
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.addGeneratingEffect();
            setTimeout(() => {
                this.generateSunflower();
                this.removeGeneratingEffect();
            }, 300);
        });

        document.getElementById('animateBtn').addEventListener('click', () => {
            this.toggleAnimation();
        });

        // Range sliders
        document.getElementById('seedCount').addEventListener('input', (e) => {
            this.settings.numSeeds = parseInt(e.target.value);
            document.getElementById('seedCountValue').textContent = e.target.value;
            this.updateStats();
            this.generateSunflower();
        });

        document.getElementById('petalCount').addEventListener('change', (e) => {
            this.settings.numPetals = parseInt(e.target.value);
            document.getElementById('petalCountValue').textContent = e.target.value;
            this.updateStats();
            this.generateSunflower();
        });

        document.getElementById('petalLength').addEventListener('input', (e) => {
            this.settings.petalLength = parseInt(e.target.value);
            document.getElementById('petalLengthValue').textContent = e.target.value;
            this.generateSunflower();
        });

        document.getElementById('seedScale').addEventListener('input', (e) => {
            this.settings.seedScale = parseFloat(e.target.value);
            document.getElementById('seedScaleValue').textContent = e.target.value;
            this.generateSunflower();
        });

        // Color pickers
        document.getElementById('petalColor').addEventListener('input', (e) => {
            this.settings.petalColor = e.target.value;
            this.generateSunflower();
        });

        document.getElementById('centerColor').addEventListener('input', (e) => {
            this.settings.centerColor = e.target.value;
            this.generateSunflower();
        });
    }

    updateUI() {
        document.getElementById('seedCountValue').textContent = this.settings.numSeeds;
        document.getElementById('petalCountValue').textContent = this.settings.numPetals;
        document.getElementById('petalLengthValue').textContent = this.settings.petalLength;
        document.getElementById('seedScaleValue').textContent = this.settings.seedScale;
        document.getElementById('petalColor').value = this.settings.petalColor;
        document.getElementById('centerColor').value = this.settings.centerColor;
        
        // Update slider values
        document.getElementById('seedCount').value = this.settings.numSeeds;
        document.getElementById('petalLength').value = this.settings.petalLength;
        document.getElementById('seedScale').value = this.settings.seedScale;
        document.getElementById('petalCount').value = this.settings.numPetals;
        
        this.updateStats();
    }

    updateStats() {
        // Update stats in real-time
        document.getElementById('currentSeeds').textContent = this.settings.numSeeds;
        document.getElementById('currentPetals').textContent = this.settings.numPetals;
    }

    addGeneratingEffect() {
        this.canvas.classList.add('generating');
        document.getElementById('generateBtn').disabled = true;
    }

    removeGeneratingEffect() {
        this.canvas.classList.remove('generating');
        document.getElementById('generateBtn').disabled = false;
    }

    toggleAnimation() {
        if (this.isAnimating) {
            this.stopAnimation();
            document.getElementById('animateBtn').textContent = 'Toggle Animation';
            this.canvas.classList.remove('canvas-glow');
        } else {
            this.startAnimation();
            document.getElementById('animateBtn').textContent = 'Stop Animation';
            this.canvas.classList.add('canvas-glow');
        }
    }

    startAnimation() {
        this.isAnimating = true;
        this.animate();
    }

    stopAnimation() {
        this.isAnimating = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.rotation = 0;
        this.generateSunflower();
    }

    animate() {
        if (!this.isAnimating) return;
        
        this.rotation += 0.01;
        this.generateSunflower();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    generateSunflower() {
        this.clearCanvas();
        this.drawPetals();
        this.drawSeeds();
        this.addGlowEffect();
    }

    clearCanvas() {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, 600, 600);
    }

    drawPetals() {
        const angleStep = (2 * Math.PI) / this.settings.numPetals;
        
        for (let i = 0; i < this.settings.numPetals; i++) {
            const angle = i * angleStep + this.rotation;
            this.drawPetal(angle, i);
        }
    }

    drawPetal(angle, index) {
        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(angle);
        
        // Add some natural variation
        const lengthVariation = 0.8 + Math.random() * 0.4;
        const widthVariation = 0.7 + Math.random() * 0.6;
        const length = this.settings.petalLength * lengthVariation;
        const width = 25 * widthVariation;
        
        // Create gradient for petal
        const gradient = this.ctx.createLinearGradient(0, 0, 0, -length);
        const baseColor = this.hexToRgb(this.settings.petalColor);
        gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.9)`);
        gradient.addColorStop(0.5, this.settings.petalColor);
        gradient.addColorStop(1, this.lightenColor(this.settings.petalColor, 20));
        
        this.ctx.fillStyle = gradient;
        this.ctx.strokeStyle = this.darkenColor(this.settings.petalColor, 30);
        this.ctx.lineWidth = 1;
        
        // Draw petal shape using bezier curves
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        
        // Left side of petal
        this.ctx.bezierCurveTo(
            -width * 0.3, -length * 0.3,
            -width * 0.6, -length * 0.7,
            0, -length
        );
        
        // Right side of petal
        this.ctx.bezierCurveTo(
            width * 0.6, -length * 0.7,
            width * 0.3, -length * 0.3,
            0, 0
        );
        
        this.ctx.fill();
        this.ctx.stroke();
        
        // Add petal vein
        this.ctx.strokeStyle = this.darkenColor(this.settings.petalColor, 50);
        this.ctx.lineWidth = 0.5;
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(0, -length * 0.8);
        this.ctx.stroke();
        
        this.ctx.restore();
    }

    drawSeeds() {
        for (let i = 0; i < this.settings.numSeeds; i++) {
            const angle = i * this.goldenAngle + this.rotation * 0.5;
            const radius = this.settings.seedScale * Math.sqrt(i);
            
            if (radius > 150) continue; // Don't draw seeds too far from center
            
            const x = this.centerX + radius * Math.cos(angle);
            const y = this.centerY + radius * Math.sin(angle);
            
            this.drawSeed(x, y, radius, i);
        }
    }

    drawSeed(x, y, radius, index) {
        // Calculate seed size based on distance from center
        const maxRadius = 150;
        const distanceFromCenter = Math.sqrt((x - this.centerX) ** 2 + (y - this.centerY) ** 2);
        const sizeFactor = 1 - (distanceFromCenter / maxRadius);
        const seedSize = Math.max(1, 4 * sizeFactor);
        
        // Color variation based on position
        const baseColor = this.hexToRgb(this.settings.centerColor);
        const darkeningFactor = Math.min(0.8, distanceFromCenter / maxRadius);
        
        this.ctx.fillStyle = `rgb(${
            Math.floor(baseColor.r * (1 - darkeningFactor * 0.5))
        }, ${
            Math.floor(baseColor.g * (1 - darkeningFactor * 0.5))
        }, ${
            Math.floor(baseColor.b * (1 - darkeningFactor * 0.3))
        })`;
        
        this.ctx.beginPath();
        this.ctx.arc(x, y, seedSize, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // Add small highlight
        if (seedSize > 2) {
            this.ctx.fillStyle = this.lightenColor(this.settings.centerColor, 30);
            this.ctx.beginPath();
            this.ctx.arc(x - seedSize * 0.3, y - seedSize * 0.3, seedSize * 0.3, 0, 2 * Math.PI);
            this.ctx.fill();
        }
    }

    addGlowEffect() {
        // Add subtle glow around the entire sunflower
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'screen';
        this.ctx.fillStyle = `rgba(255, 215, 0, 0.1)`;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 200, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.restore();
    }

    // Utility functions
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    lightenColor(color, percent) {
        const rgb = this.hexToRgb(color);
        if (!rgb) return color;
        
        const factor = percent / 100;
        const r = Math.min(255, Math.floor(rgb.r + (255 - rgb.r) * factor));
        const g = Math.min(255, Math.floor(rgb.g + (255 - rgb.g) * factor));
        const b = Math.min(255, Math.floor(rgb.b + (255 - rgb.b) * factor));
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    darkenColor(color, percent) {
        const rgb = this.hexToRgb(color);
        if (!rgb) return color;
        
        const factor = percent / 100;
        const r = Math.floor(rgb.r * (1 - factor));
        const g = Math.floor(rgb.g * (1 - factor));
        const b = Math.floor(rgb.b * (1 - factor));
        
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// Initialize the sunflower generator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.sunflowerGenerator = new SunflowerGenerator();
});

// Handle window resize
window.addEventListener('resize', () => {
    // Reinitialize canvas on resize for responsive behavior
    setTimeout(() => {
        if (window.sunflowerGenerator) {
            window.sunflowerGenerator.setupCanvas();
            window.sunflowerGenerator.generateSunflower();
        }
    }, 100);
});