import { LitElement, css, html } from "lit";
import { customElement, state } from "lit/decorators.js";

interface LoadingStep {
  text: string;
  completed: boolean;
}

@customElement("game-starting-modal")
export class GameStartingModal extends LitElement {
  @state()
  isVisible = false;

  @state()
  private progress = 0;

  @state()
  private loadingSteps: LoadingStep[] = [
    { text: "Initializing game engine...", completed: false },
    { text: "Loading map data...", completed: false },
    { text: "Preparing battlefield...", completed: false },
    { text: "Almost ready...", completed: false },
  ];

  private animationFrame: number | null = null;
  private startTime: number = 0;
  private readonly loadingDuration = 4000;

  static styles = css`
    :host {
      --cyan-glow: #00e6ff;
      --cyan-dim: rgba(0, 230, 255, 0.3);
      --cyan-bright: rgba(0, 230, 255, 0.8);
      --bg-dark: rgba(5, 8, 22, 0.7);
    }

    .loading-overlay {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 9999;
      background: transparent;
      opacity: 0;
      transition: opacity 0.4s ease-out;
    }

    .loading-overlay.visible {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 1;
      animation: fadeIn 0.4s ease-out;
    }

    .loading-overlay.fade-out {
      opacity: 0;
      transition: opacity 0.6s ease-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .loading-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: clamp(20px, 5vw, 40px);
      max-width: 90vw;
      background: var(--bg-dark);
      border-radius: 20px;
      border: 1px solid rgba(0, 230, 255, 0.2);
      box-shadow: 
        0 0 40px rgba(0, 230, 255, 0.15),
        0 0 80px rgba(0, 230, 255, 0.08),
        inset 0 0 30px rgba(0, 230, 255, 0.05);
      backdrop-filter: blur(10px);
    }

    .game-title {
      font-size: clamp(48px, 10vw, 80px);
      font-weight: 900;
      letter-spacing: 8px;
      color: var(--cyan-glow);
      text-shadow:
        0 0 20px var(--cyan-glow),
        0 0 40px var(--cyan-glow),
        0 0 60px var(--cyan-dim),
        0 0 80px var(--cyan-dim);
      margin-bottom: 20px;
      animation: titlePulse 3s ease-in-out infinite;
    }

    @keyframes titlePulse {
      0%, 100% {
        text-shadow:
          0 0 20px var(--cyan-glow),
          0 0 40px var(--cyan-glow),
          0 0 60px var(--cyan-dim),
          0 0 80px var(--cyan-dim);
      }
      50% {
        text-shadow:
          0 0 30px var(--cyan-glow),
          0 0 50px var(--cyan-glow),
          0 0 80px var(--cyan-dim),
          0 0 100px var(--cyan-dim);
      }
    }

    .loading-text {
      font-size: clamp(16px, 3vw, 22px);
      color: rgba(255, 255, 255, 0.85);
      margin-bottom: 40px;
      animation: textPulse 2s ease-in-out infinite;
    }

    @keyframes textPulse {
      0%, 100% {
        opacity: 0.85;
      }
      50% {
        opacity: 0.5;
      }
    }

    .progress-container {
      width: 100%;
      max-width: 400px;
      margin-bottom: 20px;
    }

    .progress-track {
      width: 100%;
      height: 12px;
      background: rgba(0, 230, 255, 0.1);
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid rgba(0, 230, 255, 0.2);
      box-shadow:
        inset 0 2px 4px rgba(0, 0, 0, 0.3),
        0 0 10px rgba(0, 230, 255, 0.1);
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, 
        rgba(0, 180, 220, 0.8) 0%, 
        var(--cyan-glow) 50%, 
        rgba(0, 180, 220, 0.8) 100%
      );
      border-radius: 6px;
      transition: width 0.1s ease-out;
      box-shadow:
        0 0 10px var(--cyan-glow),
        0 0 20px var(--cyan-dim);
      position: relative;
    }

    .progress-fill::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 50%;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%);
      border-radius: 6px 6px 0 0;
    }

    .progress-percentage {
      font-size: clamp(24px, 5vw, 36px);
      font-weight: 700;
      color: var(--cyan-glow);
      text-shadow: 0 0 15px var(--cyan-glow);
      margin-top: 15px;
      margin-bottom: 30px;
      font-family: monospace;
    }

    .loading-steps {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      padding: 0 20px;
    }

    .loading-step {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: clamp(12px, 2.5vw, 16px);
      color: rgba(255, 255, 255, 0.4);
      transition: all 0.4s ease-out;
    }

    .loading-step.active {
      color: rgba(255, 255, 255, 0.9);
    }

    .loading-step.completed {
      color: var(--cyan-glow);
    }

    .step-indicator {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(0, 230, 255, 0.2);
      border: 2px solid rgba(0, 230, 255, 0.3);
      transition: all 0.4s ease-out;
    }

    .loading-step.active .step-indicator {
      background: rgba(0, 230, 255, 0.5);
      border-color: var(--cyan-glow);
      box-shadow: 0 0 8px var(--cyan-glow);
      animation: indicatorPulse 1s ease-in-out infinite;
    }

    .loading-step.completed .step-indicator {
      background: var(--cyan-glow);
      border-color: var(--cyan-glow);
      box-shadow: 0 0 10px var(--cyan-glow);
    }

    @keyframes indicatorPulse {
      0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 8px var(--cyan-glow);
      }
      50% {
        transform: scale(1.2);
        box-shadow: 0 0 15px var(--cyan-glow);
      }
    }

    @media (max-width: 480px) {
      .loading-content {
        padding: 15px;
      }

      .game-title {
        letter-spacing: 4px;
      }

      .progress-container {
        max-width: 90%;
      }

      .loading-steps {
        padding: 0 10px;
      }
    }

    @media (min-width: 1024px) {
      .progress-container {
        max-width: 500px;
      }

      .loading-steps {
        gap: 16px;
      }
    }
  `;

  render() {
    return html`
      <div class="loading-overlay ${this.isVisible ? "visible" : ""}">
        <div class="loading-content">
          <div class="game-title">FRONTX</div>
          <div class="loading-text">Loading...</div>
          
          <div class="progress-container">
            <div class="progress-track">
              <div class="progress-fill" style="width: ${this.progress}%"></div>
            </div>
          </div>
          
          <div class="progress-percentage">${Math.round(this.progress)}%</div>
          
          <div class="loading-steps">
            ${this.loadingSteps.map((step, index) => {
              const stepProgress = (index + 1) / this.loadingSteps.length * 100;
              const isActive = this.progress >= (index / this.loadingSteps.length * 100) && 
                               this.progress < stepProgress;
              const isCompleted = this.progress >= stepProgress;
              
              return html`
                <div class="loading-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">
                  <div class="step-indicator"></div>
                  <span>${step.text}</span>
                </div>
              `;
            })}
          </div>
        </div>
      </div>
    `;
  }

  private animateProgress = () => {
    const elapsed = Date.now() - this.startTime;
    const progressValue = Math.min((elapsed / this.loadingDuration) * 100, 100);
    
    this.progress = progressValue;
    
    const updatedSteps = this.loadingSteps.map((step, index) => {
      const threshold = ((index + 1) / this.loadingSteps.length) * 100;
      return {
        ...step,
        completed: progressValue >= threshold
      };
    });
    this.loadingSteps = updatedSteps;
    
    if (progressValue < 100) {
      this.animationFrame = requestAnimationFrame(this.animateProgress);
    }
  };

  show() {
    this.isVisible = true;
    this.progress = 0;
    this.loadingSteps = this.loadingSteps.map(step => ({ ...step, completed: false }));
    this.startTime = Date.now();
    this.requestUpdate();
    
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.animationFrame = requestAnimationFrame(this.animateProgress);
  }

  hide() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
    
    const overlay = this.shadowRoot?.querySelector('.loading-overlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        this.isVisible = false;
        this.progress = 0;
        this.requestUpdate();
      }, 600);
    } else {
      this.isVisible = false;
      this.progress = 0;
      this.requestUpdate();
    }
  }
}
