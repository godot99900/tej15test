import { LitElement, html } from "lit";
import { customElement, query, state } from "lit/decorators.js";
import Countries from "./data/countries.json";
import { translateText } from "./Utils";

@customElement("flag-input-modal")
export class FlagInputModal extends LitElement {
  @query("o-modal") private modalEl!: HTMLElement & {
    open: () => void;
    close: () => void;
  };

  @state() private search = "";
  @state() private isModalOpen = false;

  createRenderRoot() {
    return this;
  }

  render() {
    return html`
      <o-modal alwaysMaximized title=${translateText("flag_input.title")}>
        <div style="display: flex; justify-content: center; width: 100%; padding: 0.75rem;">
          <input
            style="height: 2.5rem; width: 100%; max-width: 300px; border: 1px solid rgba(0, 230, 255, 0.3); border-radius: 8px; background: rgba(0, 20, 40, 0.6); color: #fff; padding: 0 1rem; font-size: 14px; text-align: center; outline: none; transition: all 0.2s ease;"
            type="text"
            placeholder=${translateText("flag_input.search_flag")}
            @change=${this.handleSearch}
            @keyup=${this.handleSearch}
            @focus=${(e: Event) => {
              const input = e.currentTarget as HTMLInputElement;
              input.style.borderColor = '#00e6ff';
              input.style.boxShadow = '0 0 10px rgba(0, 230, 255, 0.3)';
            }}
            @blur=${(e: Event) => {
              const input = e.currentTarget as HTMLInputElement;
              input.style.borderColor = 'rgba(0, 230, 255, 0.3)';
              input.style.boxShadow = 'none';
            }}
          />
        </div>

        <div
          class="flag-grid"
          style="display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 0.75rem; max-height: calc(60vh - 140px); overflow-y: auto; overflow-x: hidden; padding: 0.5rem;"
        >
          ${this.isModalOpen
            ? Countries.filter(
                (country) =>
                  !country.restricted && this.includedInSearch(country),
              ).map(
                (country) => html`
                  <button
                    @click=${() => {
                      this.setFlag(country.code);
                      this.close();
                    }}
                    class="flag-item"
                    style="display: flex; flex-direction: column; align-items: center; text-align: center; cursor: pointer; border: none; background: rgba(0, 230, 255, 0.05); padding: 0.5rem; border-radius: 8px; transition: all 0.2s ease; opacity: 0.85;"
                    @mouseenter=${(e: Event) => {
                      const btn = e.currentTarget as HTMLButtonElement;
                      btn.style.background = 'rgba(0, 230, 255, 0.15)';
                      btn.style.transform = 'scale(1.05)';
                      btn.style.opacity = '1';
                    }}
                    @mouseleave=${(e: Event) => {
                      const btn = e.currentTarget as HTMLButtonElement;
                      btn.style.background = 'rgba(0, 230, 255, 0.05)';
                      btn.style.transform = 'scale(1)';
                      btn.style.opacity = '0.85';
                    }}
                  >
                    <img
                      class="country-flag"
                      style="width: 48px; height: 32px; object-fit: contain; border-radius: 3px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);"
                      src="/flags/${country.code}.svg"
                      @error=${(e: Event) => {
                        const img = e.currentTarget as HTMLImageElement;
                        const fallback = "/flags/xx.svg";
                        if (img.src && !img.src.endsWith(fallback)) {
                          img.src = fallback;
                        }
                      }}
                    />
                    <span class="country-name" style="font-size: 10px; margin-top: 4px; color: rgba(255, 255, 255, 0.8); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%;">${country.name}</span>
                  </button>
                `,
              )
            : html``}
        </div>
      </o-modal>
    `;
  }

  private includedInSearch(country: { name: string; code: string }): boolean {
    return (
      country.name.toLowerCase().includes(this.search.toLowerCase()) ||
      country.code.toLowerCase().includes(this.search.toLowerCase())
    );
  }

  private handleSearch(event: Event) {
    this.search = (event.target as HTMLInputElement).value;
  }

  private setFlag(flag: string) {
    localStorage.setItem("flag", flag);
    this.dispatchEvent(
      new CustomEvent("flag-change", {
        detail: { flag },
        bubbles: true,
        composed: true,
      }),
    );
  }

  public open() {
    this.isModalOpen = true;
    this.modalEl?.open();
  }
  public close() {
    this.isModalOpen = false;
    this.modalEl?.close();
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("keydown", this.handleKeyDown);
  }

  disconnectedCallback() {
    window.removeEventListener("keydown", this.handleKeyDown);
    super.disconnectedCallback();
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.code === "Escape") {
      e.preventDefault();
      this.close();
    }
  };
}
