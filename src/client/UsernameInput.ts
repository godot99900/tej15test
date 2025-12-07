import { LitElement, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { v4 as uuidv4 } from "uuid";
import { translateText } from "../client/Utils";
import { UserSettings } from "../core/game/UserSettings";
import {
  MAX_USERNAME_LENGTH,
  validateUsername,
} from "../core/validations/username";

const usernameKey: string = "username";

@customElement("username-input")
export class UsernameInput extends LitElement {
  @state() private username: string = "";
  @property({ type: String }) validationError: string = "";
  private _isValid: boolean = true;
  private userSettings: UserSettings = new UserSettings();

  // Remove static styles since we're using Tailwind

  createRenderRoot() {
    // Disable shadow DOM to allow Tailwind classes to work
    return this;
  }

  public getCurrentUsername(): string {
    return this.username;
  }

  connectedCallback() {
    super.connectedCallback();
    this.username = this.getStoredUsername();
    this.dispatchUsernameEvent();
  }

  render() {
    return html`
      <input
        type="text"
        .value=${this.username}
        @input=${this.handleChange}
        @change=${this.handleChange}
        placeholder="${translateText("username.enter_username")}"
        maxlength="${MAX_USERNAME_LENGTH}"
        class="frontx-username-field"
      />
      ${this.validationError
        ? html`<div
            id="username-validation-error"
            class="frontx-validation-error"
          >
            ${this.validationError}
          </div>`
        : null}
      <style>
        .frontx-username-field {
          width: 100%;
          padding: 1rem 1.5rem;
          background: transparent;
          border: 1px solid rgba(0, 230, 255, 0.4);
          border-radius: 4px;
          color: #00e6ff;
          font-size: 1rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          text-align: center;
          transition: all 0.3s ease;
          text-shadow: 0 0 5px rgba(0, 230, 255, 0.3);
          box-shadow: none;
        }
        .frontx-username-field::placeholder {
          color: rgba(0, 230, 255, 0.5);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .frontx-username-field:focus {
          outline: none;
          background: rgba(0, 230, 255, 0.1);
          border-color: rgba(0, 230, 255, 0.7);
          box-shadow: 0 0 20px rgba(0, 230, 255, 0.3), inset 0 0 15px rgba(0, 230, 255, 0.1);
          text-shadow: 0 0 10px rgba(0, 230, 255, 0.5);
        }
        .frontx-username-field:hover {
          background: rgba(0, 230, 255, 0.05);
          border-color: rgba(0, 230, 255, 0.5);
        }
        .frontx-validation-error {
          position: absolute;
          z-index: 10;
          width: 100%;
          margin-top: 0.5rem;
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          border-radius: 4px;
          background: rgba(255, 68, 68, 0.15);
          color: #ff6b6b;
          border: 1px solid rgba(255, 68, 68, 0.4);
          text-align: center;
        }
      </style>
    `;
  }

  private handleChange(e: Event) {
    const input = e.target as HTMLInputElement;
    this.username = input.value.trim();
    const result = validateUsername(this.username);
    this._isValid = result.isValid;
    if (result.isValid) {
      this.storeUsername(this.username);
      this.validationError = "";
    } else {
      this.validationError = result.error ?? "";
    }
  }

  private getStoredUsername(): string {
    const storedUsername = localStorage.getItem(usernameKey);
    if (storedUsername) {
      return storedUsername;
    }
    return this.generateNewUsername();
  }

  private storeUsername(username: string) {
    if (username) {
      localStorage.setItem(usernameKey, username);
    }
  }

  private dispatchUsernameEvent() {
    this.dispatchEvent(
      new CustomEvent("username-change", {
        detail: { username: this.username },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private generateNewUsername(): string {
    const newUsername = "Anon" + this.uuidToThreeDigits();
    this.storeUsername(newUsername);
    return newUsername;
  }

  private uuidToThreeDigits(): string {
    const uuid = uuidv4();
    const cleanUuid = uuid.replace(/-/g, "").toLowerCase();
    const decimal = BigInt(`0x${cleanUuid}`);
    const threeDigits = decimal % 1000n;
    return threeDigits.toString().padStart(3, "0");
  }

  public isValid(): boolean {
    return this._isValid;
  }
}
