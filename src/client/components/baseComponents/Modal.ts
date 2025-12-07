import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { translateText } from "../../Utils";

@customElement("o-modal")
export class OModal extends LitElement {
  @state() public isModalOpen = false;
  @property({ type: String }) title = "";
  @property({ type: String }) translationKey = "";
  @property({ type: Boolean }) alwaysMaximized = false;

  static styles = css`
    :host {
      --cyan-glow: #00e6ff;
      --cyan-dim: rgba(0, 230, 255, 0.3);
      --cyan-border: rgba(0, 230, 255, 0.25);
      --bg-dark: rgba(5, 12, 25, 0.95);
      --bg-header: rgba(0, 20, 40, 0.9);
    }

    .c-modal {
      position: fixed;
      padding: 1rem;
      z-index: 9999;
      left: 0;
      bottom: 0;
      right: 0;
      top: 0;
      background-color: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(8px);
      overflow-y: auto;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: modalFadeIn 0.3s ease-out;
    }

    @keyframes modalFadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .c-modal__wrapper {
      background: linear-gradient(145deg, var(--bg-dark) 0%, rgba(10, 25, 45, 0.98) 100%);
      border-radius: 12px;
      min-width: 340px;
      max-width: 900px;
      border: 1px solid var(--cyan-border);
      box-shadow: 
        0 24px 48px rgba(0, 0, 0, 0.6),
        0 0 60px rgba(0, 230, 255, 0.08),
        inset 0 1px 0 rgba(0, 230, 255, 0.1);
      animation: modalSlideUp 0.35s ease-out;
    }

    @keyframes modalSlideUp {
      from {
        opacity: 0;
        transform: translateY(20px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .c-modal__wrapper.always-maximized {
      width: 100%;
      min-width: 340px;
      max-width: 900px;
      min-height: 320px;
      height: 60vh;
      height: 60dvh;
    }

    .c-modal__header {
      position: relative;
      border-top-left-radius: 11px;
      border-top-right-radius: 11px;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      background: linear-gradient(135deg, var(--bg-header) 0%, rgba(0, 30, 50, 0.95) 100%);
      border-bottom: 1px solid var(--cyan-border);
      text-align: center;
      color: var(--cyan-glow);
      text-shadow: 
        0 0 10px var(--cyan-glow),
        0 0 20px var(--cyan-dim);
      padding: 1.25rem 2.5rem;
    }

    .c-modal__close {
      cursor: pointer;
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      transition: all 0.25s ease;
      opacity: 0.7;
      padding: 0.25rem;
      border-radius: 6px;
      color: var(--cyan-glow);
      font-size: 18px;
    }

    .c-modal__close:hover {
      transform: translateY(-50%) scale(1.2);
      opacity: 1;
      background: rgba(0, 230, 255, 0.15);
      text-shadow: 0 0 10px var(--cyan-glow);
    }

    .c-modal__content {
      position: relative;
      color: #fff;
      padding: 1.5rem;
      max-height: 65dvh;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: var(--cyan-dim) transparent;
    }

    .c-modal__content::-webkit-scrollbar {
      width: 6px;
    }

    .c-modal__content::-webkit-scrollbar-track {
      background: transparent;
    }

    .c-modal__content::-webkit-scrollbar-thumb {
      background: var(--cyan-dim);
      border-radius: 3px;
    }

    .c-modal__content::-webkit-scrollbar-thumb:hover {
      background: rgba(0, 230, 255, 0.5);
    }

    @media (max-width: 480px) {
      .c-modal {
        padding: 0.5rem;
      }

      .c-modal__wrapper {
        min-width: 95%;
        max-width: 100%;
        border-radius: 8px;
      }

      .c-modal__header {
        font-size: 18px;
        padding: 1rem 2rem;
        border-radius: 7px 7px 0 0;
      }

      .c-modal__content {
        padding: 1rem;
        max-height: 70dvh;
      }
    }

    @media (min-width: 768px) and (max-width: 1024px) {
      .c-modal__wrapper {
        max-width: 85%;
      }
    }

    @media (min-width: 1024px) {
      .c-modal__wrapper {
        max-width: 900px;
      }
    }
  `;

  public open() {
    this.isModalOpen = true;
  }

  public close() {
    this.isModalOpen = false;
    this.dispatchEvent(
      new CustomEvent("modal-close", { bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      ${this.isModalOpen
        ? html`
            <aside class="c-modal" @click=${this.close}>
              <div
                @click=${(e: Event) => e.stopPropagation()}
                class="c-modal__wrapper ${this.alwaysMaximized
                  ? "always-maximized"
                  : ""}"
              >
                <header class="c-modal__header">
                  ${`${this.translationKey}` === ""
                    ? `${this.title}`
                    : `${translateText(this.translationKey)}`}
                  <div class="c-modal__close" @click=${this.close}>✕</div>
                </header>
                <section class="c-modal__content">
                  <slot></slot>
                </section>
              </div>
            </aside>
          `
        : html``}
    `;
  }
}
