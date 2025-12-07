export interface BackgroundGridAPI {
  initBackground: (canvasParentElement: HTMLElement) => void;
  startAnimation: () => void;
  stopAnimation: () => void;
  destroyBackground: () => void;
}

interface DataPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  pulseOffset: number;
}

interface DataLine {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  speed: number;
  alpha: number;
}

interface WorldLocation {
  name: string;
  lat: number;
  lon: number;
}

const WORLD_LOCATIONS: WorldLocation[] = [
  { name: 'New York', lat: 40.7128, lon: -74.0060 },
  { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
  { name: 'London', lat: 51.5074, lon: -0.1278 },
  { name: 'Paris', lat: 48.8566, lon: 2.3522 },
  { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
  { name: 'Moscow', lat: 55.7558, lon: 37.6173 },
  { name: 'Beijing', lat: 39.9042, lon: 116.4074 },
  { name: 'Dubai', lat: 25.2048, lon: 55.2708 },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { name: 'Berlin', lat: 52.5200, lon: 13.4050 },
  { name: 'Sao Paulo', lat: -23.5505, lon: -46.6333 },
  { name: 'Cairo', lat: 30.0444, lon: 31.2357 },
  { name: 'Seoul', lat: 37.5665, lon: 126.9780 },
  { name: 'Toronto', lat: 43.6532, lon: -79.3832 },
  { name: 'Hong Kong', lat: 22.3193, lon: 114.1694 },
  { name: 'Cape Town', lat: -33.9249, lon: 18.4241 },
  { name: 'Buenos Aires', lat: -34.6037, lon: -58.3816 },
  { name: 'Stockholm', lat: 59.3293, lon: 18.0686 },
];

interface HUDSymbol {
  x: number;
  y: number;
  type: number;
  alpha: number;
  rotation: number;
  rotationSpeed: number;
  scale: number;
  pulseOffset: number;
}

interface Spark {
  x: number;
  y: number;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
}

const COLORS = {
  background: '#050816',
  accent: '#00e6ff',
  accentDim: 'rgba(0, 230, 255, 0.3)',
  accentGlow: 'rgba(0, 230, 255, 0.15)',
  grid: 'rgba(0, 230, 255, 0.08)',
  mapOutline: 'rgba(0, 230, 255, 0.12)',
};

class BackgroundGrid {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private parentElement: HTMLElement | null = null;
  private animationId: number | null = null;
  private isRunning = false;
  private lastTime = 0;
  
  private mouseX = 0;
  private mouseY = 0;
  private targetMouseX = 0;
  private targetMouseY = 0;
  
  private radarAngle = 0;
  private radarPulseAlpha = 0;
  
  private dataPoints: DataPoint[] = [];
  private dataLines: DataLine[] = [];
  private hudSymbols: HUDSymbol[] = [];
  private sparks: Spark[] = [];
  
  private worldMapPath: Path2D | null = null;
  private gridOffsetX = 0;
  private gridOffsetY = 0;

  initBackground(canvasParentElement: HTMLElement): void {
    this.parentElement = canvasParentElement;
    
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
      pointer-events: none;
    `;
    
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.parentElement.insertBefore(this.canvas, this.parentElement.firstChild);
    
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('mousemove', this.handleMouseMove);
    
    this.initDataPoints();
    this.initDataLines();
    this.initHUDSymbols();
    this.createWorldMapPath();
  }

  private handleResize = (): void => {
    if (!this.canvas || !this.ctx) return;
    
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    
    this.initDataPoints();
    this.initDataLines();
    this.initHUDSymbols();
    this.createWorldMapPath();
  };

  private handleMouseMove = (e: MouseEvent): void => {
    this.targetMouseX = (e.clientX - window.innerWidth / 2) * 0.02;
    this.targetMouseY = (e.clientY - window.innerHeight / 2) * 0.02;
  };

  private initDataPoints(): void {
    this.dataPoints = [];
    const count = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 20000));
    
    for (let i = 0; i < count; i++) {
      this.dataPoints.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  private initDataLines(): void {
    this.dataLines = [];
    const count = Math.min(12, Math.floor((window.innerWidth * window.innerHeight) / 100000));
    
    for (let i = 0; i < count; i++) {
      this.createNewLine();
    }
  }

  private createNewLine(): void {
    const line = this.createNewLineFromLocations();
    this.dataLines.push(line);
  }
  
  private latLonToScreen(lat: number, lon: number): { x: number; y: number } {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = ((lon + 180) / 360) * w;
    const y = ((90 - lat) / 180) * h;
    return { x, y };
  }
  
  private createNewLineFromLocations(): DataLine {
    const startIdx = Math.floor(Math.random() * WORLD_LOCATIONS.length);
    let endIdx = Math.floor(Math.random() * WORLD_LOCATIONS.length);
    while (endIdx === startIdx) {
      endIdx = Math.floor(Math.random() * WORLD_LOCATIONS.length);
    }
    
    const startLoc = WORLD_LOCATIONS[startIdx];
    const endLoc = WORLD_LOCATIONS[endIdx];
    
    const start = this.latLonToScreen(startLoc.lat, startLoc.lon);
    const end = this.latLonToScreen(endLoc.lat, endLoc.lon);
    
    return {
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
      progress: 0,
      speed: Math.random() * 0.002 + 0.001,
      alpha: Math.random() * 0.35 + 0.15,
    };
  }

  private initHUDSymbols(): void {
    this.hudSymbols = [];
    const count = Math.min(12, Math.floor((window.innerWidth * window.innerHeight) / 60000));
    
    for (let i = 0; i < count; i++) {
      this.hudSymbols.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        type: Math.floor(Math.random() * 5),
        alpha: Math.random() * 0.3 + 0.1,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.01,
        scale: Math.random() * 0.5 + 0.5,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  private createWorldMapPath(): void {
    this.worldMapPath = new Path2D();
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    const continents = [
      { x: 0.15, y: 0.25, w: 0.12, h: 0.35 },
      { x: 0.22, y: 0.55, w: 0.08, h: 0.25 },
      { x: 0.42, y: 0.15, w: 0.18, h: 0.45 },
      { x: 0.38, y: 0.55, w: 0.15, h: 0.25 },
      { x: 0.65, y: 0.2, w: 0.25, h: 0.5 },
      { x: 0.8, y: 0.65, w: 0.12, h: 0.2 },
    ];
    
    continents.forEach(c => {
      const cx = c.x * w;
      const cy = c.y * h;
      const cw = c.w * w;
      const ch = c.h * h;
      
      this.worldMapPath!.moveTo(cx + cw * 0.2, cy);
      this.worldMapPath!.bezierCurveTo(
        cx + cw * 0.8, cy - ch * 0.1,
        cx + cw * 1.1, cy + ch * 0.3,
        cx + cw, cy + ch * 0.5
      );
      this.worldMapPath!.bezierCurveTo(
        cx + cw * 0.9, cy + ch * 0.8,
        cx + cw * 0.6, cy + ch * 1.1,
        cx + cw * 0.3, cy + ch
      );
      this.worldMapPath!.bezierCurveTo(
        cx - cw * 0.1, cy + ch * 0.9,
        cx - cw * 0.1, cy + ch * 0.4,
        cx, cy + ch * 0.2
      );
      this.worldMapPath!.bezierCurveTo(
        cx - cw * 0.05, cy,
        cx + cw * 0.1, cy - ch * 0.05,
        cx + cw * 0.2, cy
      );
    });
  }

  startAnimation(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    
    // Trigger resize to recalculate positions in case canvas was hidden
    this.handleResize();
    
    this.animate();
  }

  stopAnimation(): void {
    this.isRunning = false;
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  destroyBackground(): void {
    this.stopAnimation();
    
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('mousemove', this.handleMouseMove);
    
    if (this.canvas && this.parentElement) {
      this.parentElement.removeChild(this.canvas);
    }
    
    this.canvas = null;
    this.ctx = null;
    this.parentElement = null;
    this.dataPoints = [];
    this.dataLines = [];
    this.hudSymbols = [];
    this.sparks = [];
  }

  private animate = (): void => {
    if (!this.isRunning || !this.ctx || !this.canvas) return;
    
    const now = performance.now();
    const deltaTime = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    
    this.update(deltaTime);
    this.render();
    
    this.animationId = requestAnimationFrame(this.animate);
  };

  private update(dt: number): void {
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;
    
    this.radarAngle += dt * 0.8;
    this.radarPulseAlpha = (Math.sin(this.radarAngle * 2) + 1) * 0.15;
    
    this.gridOffsetX = this.mouseX * 0.5;
    this.gridOffsetY = this.mouseY * 0.5;
    
    this.dataPoints.forEach(point => {
      point.x += point.vx + this.mouseX * 0.1;
      point.y += point.vy + this.mouseY * 0.1;
      
      if (point.x < 0) point.x = window.innerWidth;
      if (point.x > window.innerWidth) point.x = 0;
      if (point.y < 0) point.y = window.innerHeight;
      if (point.y > window.innerHeight) point.y = 0;
    });
    
    this.dataLines.forEach((line, index) => {
      line.progress += line.speed;
      if (line.progress >= 1) {
        this.dataLines[index] = this.createNewLineData();
      }
    });
    
    this.hudSymbols.forEach(symbol => {
      symbol.rotation += symbol.rotationSpeed;
    });
    
    if (Math.random() < 0.03) {
      this.sparks.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        alpha: 1,
        life: 0,
        maxLife: Math.random() * 1 + 0.5,
        size: Math.random() * 3 + 2,
      });
    }
    
    this.sparks = this.sparks.filter(spark => {
      spark.life += dt;
      spark.alpha = 1 - (spark.life / spark.maxLife);
      return spark.life < spark.maxLife;
    });
  }

  private createNewLineData(): DataLine {
    return this.createNewLineFromLocations();
  }

  private render(): void {
    if (!this.ctx || !this.canvas) return;
    
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    this.ctx.fillStyle = COLORS.background;
    this.ctx.fillRect(0, 0, w, h);
    
    this.renderGrid(w, h);
    this.renderWorldMap(w, h);
    this.renderDataLines();
    this.renderDataPoints();
    this.renderRadar(w, h);
    this.renderHUDSymbols();
    this.renderSparks();
  }

  private renderGrid(w: number, h: number): void {
    if (!this.ctx) return;
    
    const gridSize = 60;
    const offsetX = this.gridOffsetX % gridSize;
    const offsetY = this.gridOffsetY % gridSize;
    
    this.ctx.strokeStyle = COLORS.grid;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    
    for (let x = offsetX; x < w; x += gridSize) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, h);
    }
    
    for (let y = offsetY; y < h; y += gridSize) {
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(w, y);
    }
    
    this.ctx.stroke();
  }

  private renderWorldMap(w: number, h: number): void {
    if (!this.ctx || !this.worldMapPath) return;
    
    this.ctx.save();
    this.ctx.translate(this.mouseX * 0.3, this.mouseY * 0.3);
    
    this.ctx.strokeStyle = COLORS.mapOutline;
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke(this.worldMapPath);
    
    this.ctx.strokeStyle = COLORS.accentGlow;
    this.ctx.lineWidth = 4;
    this.ctx.filter = 'blur(3px)';
    this.ctx.stroke(this.worldMapPath);
    this.ctx.filter = 'none';
    
    this.ctx.restore();
  }

  private renderDataPoints(): void {
    if (!this.ctx) return;
    
    const time = performance.now() / 1000;
    
    this.dataPoints.forEach(point => {
      const pulse = Math.sin(time * 2 + point.pulseOffset) * 0.3 + 0.7;
      const alpha = point.alpha * pulse;
      
      this.ctx!.fillStyle = `rgba(0, 230, 255, ${alpha})`;
      this.ctx!.beginPath();
      this.ctx!.arc(point.x, point.y, point.size * pulse, 0, Math.PI * 2);
      this.ctx!.fill();
      
      this.ctx!.fillStyle = `rgba(0, 230, 255, ${alpha * 0.3})`;
      this.ctx!.beginPath();
      this.ctx!.arc(point.x, point.y, point.size * pulse * 2, 0, Math.PI * 2);
      this.ctx!.fill();
    });
    
    this.ctx.strokeStyle = 'rgba(0, 230, 255, 0.1)';
    this.ctx.lineWidth = 0.5;
    
    for (let i = 0; i < this.dataPoints.length; i++) {
      for (let j = i + 1; j < this.dataPoints.length; j++) {
        const dx = this.dataPoints[i].x - this.dataPoints[j].x;
        const dy = this.dataPoints[i].y - this.dataPoints[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 150) {
          const alpha = (1 - dist / 150) * 0.15;
          this.ctx.strokeStyle = `rgba(0, 230, 255, ${alpha})`;
          this.ctx.beginPath();
          this.ctx.moveTo(this.dataPoints[i].x, this.dataPoints[i].y);
          this.ctx.lineTo(this.dataPoints[j].x, this.dataPoints[j].y);
          this.ctx.stroke();
        }
      }
    }
  }

  private renderDataLines(): void {
    if (!this.ctx) return;
    
    this.dataLines.forEach(line => {
      const currentX = line.startX + (line.endX - line.startX) * line.progress;
      const currentY = line.startY + (line.endY - line.startY) * line.progress;
      
      const gradient = this.ctx!.createLinearGradient(
        line.startX, line.startY, currentX, currentY
      );
      gradient.addColorStop(0, 'rgba(0, 230, 255, 0)');
      gradient.addColorStop(0.7, `rgba(0, 230, 255, ${line.alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(0, 230, 255, ${line.alpha})`);
      
      this.ctx!.strokeStyle = gradient;
      this.ctx!.lineWidth = 2;
      this.ctx!.beginPath();
      this.ctx!.moveTo(line.startX, line.startY);
      this.ctx!.lineTo(currentX, currentY);
      this.ctx!.stroke();
      
      this.ctx!.fillStyle = `rgba(0, 230, 255, ${line.alpha})`;
      this.ctx!.beginPath();
      this.ctx!.arc(currentX, currentY, 3, 0, Math.PI * 2);
      this.ctx!.fill();
    });
  }

  private renderRadar(w: number, h: number): void {
    if (!this.ctx) return;
    
    const centerX = w / 2 + this.mouseX * 0.5;
    const centerY = h / 2 + this.mouseY * 0.5;
    const maxRadius = Math.min(w, h) * 0.35;
    
    for (let i = 1; i <= 4; i++) {
      const radius = maxRadius * (i / 4);
      const alpha = 0.08 - (i * 0.015);
      
      this.ctx.strokeStyle = `rgba(0, 230, 255, ${alpha})`;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    
    const sweepGradient = this.ctx.createConicGradient(
      this.radarAngle, centerX, centerY
    );
    sweepGradient.addColorStop(0, `rgba(0, 230, 255, ${0.15 + this.radarPulseAlpha})`);
    sweepGradient.addColorStop(0.1, `rgba(0, 230, 255, ${0.08 + this.radarPulseAlpha * 0.5})`);
    sweepGradient.addColorStop(0.3, 'rgba(0, 230, 255, 0)');
    sweepGradient.addColorStop(1, 'rgba(0, 230, 255, 0)');
    
    this.ctx.fillStyle = sweepGradient;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = `rgba(0, 230, 255, ${0.4 + this.radarPulseAlpha})`;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.fillStyle = `rgba(0, 230, 255, ${0.1 + this.radarPulseAlpha * 0.5})`;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, 12, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private renderHUDSymbols(): void {
    if (!this.ctx) return;
    
    const time = performance.now() / 1000;
    
    this.hudSymbols.forEach(symbol => {
      const pulse = Math.sin(time * 1.5 + symbol.pulseOffset) * 0.2 + 0.8;
      const alpha = symbol.alpha * pulse;
      
      this.ctx!.save();
      this.ctx!.translate(
        symbol.x + this.mouseX * 0.2,
        symbol.y + this.mouseY * 0.2
      );
      this.ctx!.rotate(symbol.rotation);
      this.ctx!.scale(symbol.scale, symbol.scale);
      
      this.ctx!.strokeStyle = `rgba(0, 230, 255, ${alpha})`;
      this.ctx!.lineWidth = 1.5;
      
      switch (symbol.type) {
        case 0:
          this.ctx!.beginPath();
          this.ctx!.rect(-10, -10, 20, 20);
          this.ctx!.stroke();
          this.ctx!.beginPath();
          this.ctx!.moveTo(-5, 0);
          this.ctx!.lineTo(5, 0);
          this.ctx!.moveTo(0, -5);
          this.ctx!.lineTo(0, 5);
          this.ctx!.stroke();
          break;
        case 1:
          this.ctx!.beginPath();
          this.ctx!.arc(0, 0, 12, 0, Math.PI * 2);
          this.ctx!.stroke();
          this.ctx!.beginPath();
          this.ctx!.arc(0, 0, 6, 0, Math.PI * 2);
          this.ctx!.stroke();
          break;
        case 2:
          this.ctx!.beginPath();
          this.ctx!.moveTo(0, -12);
          this.ctx!.lineTo(10, 8);
          this.ctx!.lineTo(-10, 8);
          this.ctx!.closePath();
          this.ctx!.stroke();
          break;
        case 3:
          this.ctx!.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(angle) * 12;
            const y = Math.sin(angle) * 12;
            if (i === 0) this.ctx!.moveTo(x, y);
            else this.ctx!.lineTo(x, y);
          }
          this.ctx!.closePath();
          this.ctx!.stroke();
          break;
        case 4:
          this.ctx!.beginPath();
          this.ctx!.moveTo(-12, -8);
          this.ctx!.lineTo(12, -8);
          this.ctx!.moveTo(-12, 0);
          this.ctx!.lineTo(8, 0);
          this.ctx!.moveTo(-12, 8);
          this.ctx!.lineTo(12, 8);
          this.ctx!.stroke();
          break;
      }
      
      this.ctx!.restore();
    });
  }

  private renderSparks(): void {
    if (!this.ctx) return;
    
    this.sparks.forEach(spark => {
      const gradient = this.ctx!.createRadialGradient(
        spark.x, spark.y, 0,
        spark.x, spark.y, spark.size * 2
      );
      gradient.addColorStop(0, `rgba(0, 230, 255, ${spark.alpha})`);
      gradient.addColorStop(0.5, `rgba(0, 230, 255, ${spark.alpha * 0.5})`);
      gradient.addColorStop(1, 'rgba(0, 230, 255, 0)');
      
      this.ctx!.fillStyle = gradient;
      this.ctx!.beginPath();
      this.ctx!.arc(spark.x, spark.y, spark.size * 2, 0, Math.PI * 2);
      this.ctx!.fill();
      
      this.ctx!.fillStyle = `rgba(255, 255, 255, ${spark.alpha})`;
      this.ctx!.beginPath();
      this.ctx!.arc(spark.x, spark.y, spark.size * 0.3, 0, Math.PI * 2);
      this.ctx!.fill();
    });
  }
}

const backgroundGrid = new BackgroundGrid();

export const initBackground = (canvasParentElement: HTMLElement): void => {
  backgroundGrid.initBackground(canvasParentElement);
};

export const startAnimation = (): void => {
  backgroundGrid.startAnimation();
};

export const stopAnimation = (): void => {
  backgroundGrid.stopAnimation();
};

export const destroyBackground = (): void => {
  backgroundGrid.destroyBackground();
};

export default {
  initBackground,
  startAnimation,
  stopAnimation,
  destroyBackground,
} as BackgroundGridAPI;
