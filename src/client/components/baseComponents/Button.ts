import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { translateText } from "../../Utils";

@customElement("o-button")
export class OButton extends LitElement {
  @property({ type: String }) title = "";
  @property({ type: String }) translationKey = "";
  @property({ type: Boolean }) secondary = false;
  @property({ type: Boolean }) block = false;
  @property({ type: Boolean }) blockDesktop = false;
  @property({ type: Boolean }) disable = false;
  @property({ type: String }) icon = "";
  @property({ type: String }) tooltip = "";

  createRenderRoot() {
    return this;
  }

  private getIcon() {
    if (this.icon === "wrench") {
      return html`<svg class="c-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
      </svg>`;
    }
    if (this.icon === "globe") {
      return html`<svg class="c-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>`;
    }
    return null;
  }

  render() {
    const buttonText = this.translationKey === ""
      ? this.title
      : translateText(this.translationKey);
    
    return html`
      <div class="c-button-wrapper" title="${this.tooltip}">
        <button
          class=${classMap({
            "c-button": true,
            "c-button--block": this.block,
            "c-button--blockDesktop": this.blockDesktop,
            "c-button--secondary": this.secondary,
            "c-button--disabled": this.disable,
            "c-button--with-icon": this.icon !== "",
          })}
          ?disabled=${this.disable}
        >
          ${this.getIcon()}
          <span>${buttonText}</span>
        </button>
      </div>
    `;
  }
}
