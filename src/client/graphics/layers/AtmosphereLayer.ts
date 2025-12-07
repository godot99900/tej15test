import { GameView } from "../../../core/game/GameView";
import { TransformHandler } from "../TransformHandler";
import { Layer } from "./Layer";

export class AtmosphereLayer implements Layer {
  private vignetteCanvas: HTMLCanvasElement;
  private vignetteContext: CanvasRenderingContext2D;
  private lastWidth = 0;
  private lastHeight = 0;
  private animationTime = 0;
  private oceanPulseCanvas: HTMLCanvasElement;
  private oceanPulseContext: CanvasRenderingContext2D;
  private lastOceanRender = 0;
  private oceanRenderInterval = 100;

  constructor(
    private game: GameView,
    private transformHandler: TransformHandler,
  ) {}

  shouldTransform(): boolean {
    return false;
  }

  init() {
    this.vignetteCanvas = document.createElement("canvas");
    const ctx = this.vignetteCanvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2d context not supported");
    this.vignetteContext = ctx;
    
    this.oceanPulseCanvas = document.createElement("canvas");
    const oceanCtx = this.oceanPulseCanvas.getContext("2d", { alpha: true });
    if (!oceanCtx) throw new Error("2d context not supported");
    this.oceanPulseContext = oceanCtx;
    
    this.updateVignette();
  }

  redraw() {
    this.updateVignette();
  }

  tick() {
    this.animationTime += 0.02;
  }

  private updateVignette() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (width === this.lastWidth && height === this.lastHeight) {
      return;
    }

    this.lastWidth = width;
    this.lastHeight = height;
    this.vignetteCanvas.width = width;
    this.vignetteCanvas.height = height;
    this.oceanPulseCanvas.width = this.game.width();
    this.oceanPulseCanvas.height = this.game.height();

    this.renderVignette();
  }

  private renderVignette() {
    const ctx = this.vignetteContext;
    const width = this.vignetteCanvas.width;
    const height = this.vignetteCanvas.height;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);

    const gradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, maxRadius
    );

    gradient.addColorStop(0, "rgba(255, 255, 255, 0.03)");
    gradient.addColorStop(0.2, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(0.5, "rgba(0, 5, 15, 0.05)");
    gradient.addColorStop(0.7, "rgba(0, 8, 20, 0.12)");
    gradient.addColorStop(0.85, "rgba(0, 10, 25, 0.22)");
    gradient.addColorStop(1.0, "rgba(0, 12, 30, 0.35)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  private renderOceanPulse() {
    const now = Date.now();
    if (now - this.lastOceanRender < this.oceanRenderInterval) {
      return;
    }
    this.lastOceanRender = now;

    const ctx = this.oceanPulseContext;
    const width = this.oceanPulseCanvas.width;
    const height = this.oceanPulseCanvas.height;

    ctx.clearRect(0, 0, width, height);

    const time = this.animationTime;
    
    for (let i = 0; i < 8; i++) {
      const wavePhase = (time * 0.25 + i * 0.78) % 6.28;
      const waveAlpha = Math.sin(wavePhase) * 0.045 + 0.04;
      
      if (waveAlpha > 0.02) {
        const waveY = (i / 8) * height + Math.sin(time * 0.35 + i * 0.9) * 25;
        const waveAmplitude = 12 + Math.sin(time * 0.18 + i) * 6;
        
        ctx.beginPath();
        ctx.moveTo(0, waveY);
        
        for (let x = 0; x <= width; x += 30) {
          const y = waveY + Math.sin((x / 120) + time * 0.4 + i * 0.35) * waveAmplitude;
          ctx.lineTo(x, y);
        }
        
        ctx.strokeStyle = `rgba(0, 160, 200, ${waveAlpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    
    const numPulses = 6;
    for (let i = 0; i < numPulses; i++) {
      const phase = (time * 0.8 + i * 1.05) % 6.28;
      const alpha = Math.sin(phase) * 0.055 + 0.045;
      
      if (alpha > 0.025) {
        const pulseX = (Math.sin(time * 0.15 + i * 1.05) * 0.4 + 0.5) * width;
        const pulseY = (Math.cos(time * 0.12 + i * 1.25) * 0.4 + 0.5) * height;
        const pulseRadius = 50 + Math.sin(time * 0.28 + i) * 20;

        const gradient = ctx.createRadialGradient(
          pulseX, pulseY, 0,
          pulseX, pulseY, pulseRadius
        );

        gradient.addColorStop(0, `rgba(0, 180, 220, ${alpha})`);
        gradient.addColorStop(0.5, `rgba(0, 140, 190, ${alpha * 0.5})`);
        gradient.addColorStop(1, "rgba(0, 100, 160, 0)");

        ctx.fillStyle = gradient;
        ctx.fillRect(
          pulseX - pulseRadius,
          pulseY - pulseRadius,
          pulseRadius * 2,
          pulseRadius * 2
        );
      }
    }

    for (let i = 0; i < 5; i++) {
      const ripplePhase = (time * 0.6 + i * 1.26) % 6.28;
      const rippleAlpha = Math.sin(ripplePhase) * 0.04 + 0.035;
      
      if (rippleAlpha > 0.02) {
        const rippleX = (Math.sin(time * 0.1 + i * 2.5) * 0.38 + 0.5) * width;
        const rippleY = (Math.cos(time * 0.08 + i * 2.0) * 0.38 + 0.5) * height;
        const rippleRadius = 25 + (ripplePhase / 6.28) * 40;
        const fadeOut = 1 - ripplePhase / 6.28;
        
        ctx.beginPath();
        ctx.arc(rippleX, rippleY, rippleRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(60, 180, 230, ${rippleAlpha * fadeOut})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        if (rippleRadius > 30) {
          ctx.beginPath();
          ctx.arc(rippleX, rippleY, rippleRadius * 0.55, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(80, 200, 240, ${rippleAlpha * 0.6 * fadeOut})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    
    for (let i = 0; i < 8; i++) {
      const sparkPhase = (time * 0.9 + i * 0.78) % 6.28;
      const sparkAlpha = Math.sin(sparkPhase) * 0.09 + 0.055;
      
      if (sparkAlpha > 0.04) {
        const sparkX = (Math.sin(time * 0.2 + i * 2.5) * 0.43 + 0.5) * width;
        const sparkY = (Math.cos(time * 0.18 + i * 2.0) * 0.43 + 0.5) * height;
        
        ctx.beginPath();
        ctx.arc(sparkX, sparkY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(160, 240, 255, ${sparkAlpha})`;
        ctx.fill();
        
        const gradient = ctx.createRadialGradient(sparkX, sparkY, 0, sparkX, sparkY, 12);
        gradient.addColorStop(0, `rgba(0, 190, 230, ${sparkAlpha * 0.35})`);
        gradient.addColorStop(1, "rgba(0, 150, 190, 0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(sparkX - 12, sparkY - 12, 24, 24);
      }
    }
  }

  renderLayer(context: CanvasRenderingContext2D) {
    if (this.lastWidth !== window.innerWidth || this.lastHeight !== window.innerHeight) {
      this.updateVignette();
    }

    this.renderOceanPulse();

    const scale = this.transformHandler.scale;
    if (scale < 0.8) {
      context.save();
      context.globalAlpha = Math.max(0.2, 0.6 - scale * 0.5);
      context.globalCompositeOperation = "lighter";
      this.transformHandler.handleTransform(context);
      context.drawImage(
        this.oceanPulseCanvas,
        -this.game.width() / 2,
        -this.game.height() / 2,
        this.game.width(),
        this.game.height(),
      );
      context.restore();
    }

    context.globalAlpha = 1;
    context.globalCompositeOperation = "multiply";
    context.drawImage(this.vignetteCanvas, 0, 0);
    context.globalCompositeOperation = "source-over";
  }
}
