import { LitElement, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { translateText } from "../../../client/Utils";
import { EventBus } from "../../../core/EventBus";
import { Gold } from "../../../core/game/Game";
import { GameView } from "../../../core/game/GameView";
import { ClientID } from "../../../core/Schemas";
import { AttackRatioEvent } from "../../InputHandler";
import { renderNumber, renderTroops } from "../../Utils";
import { UIState } from "../UIState";
import { Layer } from "./Layer";

@customElement("control-panel")
export class ControlPanel extends LitElement implements Layer {
  public game: GameView;
  public clientID: ClientID;
  public eventBus: EventBus;
  public uiState: UIState;

  @state()
  private attackRatio: number = 0.2;

  @state()
  private _maxTroops: number;

  @state()
  private troopRate: number;

  @state()
  private _troops: number;

  @state()
  private _isVisible = false;

  @state()
  private _gold: Gold;

  private _troopRateIsIncreasing: boolean = true;

  private _lastTroopIncreaseRate: number;

  init() {
    this.attackRatio = Number(
      localStorage.getItem("settings.attackRatio") ?? "0.2",
    );
    this.uiState.attackRatio = this.attackRatio;
    this.eventBus.on(AttackRatioEvent, (event) => {
      let newAttackRatio =
        (parseInt(
          (document.getElementById("attack-ratio") as HTMLInputElement).value,
        ) +
          event.attackRatio) /
        100;

      if (newAttackRatio < 0.01) {
        newAttackRatio = 0.01;
      }

      if (newAttackRatio > 1) {
        newAttackRatio = 1;
      }

      if (newAttackRatio === 0.11 && this.attackRatio === 0.01) {
        // If we're changing the ratio from 1%, then set it to 10% instead of 11% to keep a consistency
        newAttackRatio = 0.1;
      }

      this.attackRatio = newAttackRatio;
      this.onAttackRatioChange(this.attackRatio);
    });
  }

  tick() {
    if (!this._isVisible && !this.game.inSpawnPhase()) {
      this.setVisibile(true);
    }

    const player = this.game.myPlayer();
    if (player === null || !player.isAlive()) {
      this.setVisibile(false);
      return;
    }

    if (this.game.ticks() % 5 === 0) {
      this.updateTroopIncrease();
    }

    this._maxTroops = this.game.config().maxTroops(player);
    this._gold = player.gold();
    this._troops = player.troops();
    this.troopRate = this.game.config().troopIncreaseRate(player) * 10;
    this.requestUpdate();
  }

  private updateTroopIncrease() {
    const player = this.game?.myPlayer();
    if (player === null) return;
    const troopIncreaseRate = this.game.config().troopIncreaseRate(player);
    this._troopRateIsIncreasing =
      troopIncreaseRate >= this._lastTroopIncreaseRate;
    this._lastTroopIncreaseRate = troopIncreaseRate;
  }

  onAttackRatioChange(newRatio: number) {
    this.uiState.attackRatio = newRatio;
  }

  renderLayer(context: CanvasRenderingContext2D) {
    // Render any necessary canvas elements
  }

  shouldTransform(): boolean {
    return false;
  }

  setVisibile(visible: boolean) {
    this._isVisible = visible;
    this.requestUpdate();
  }

  render() {
    return html`
      <style>
        .frontx-attack-slider input[type="range"] {
          -webkit-appearance: none;
          background: transparent;
          outline: none;
          width: 100%;
        }
        .frontx-attack-slider input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          background: #00e6ff;
          border: 2px solid #fff;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 10px rgba(0, 230, 255, 0.6);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .frontx-attack-slider input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 0 15px rgba(0, 230, 255, 0.8);
        }
        .frontx-attack-slider input[type="range"]::-moz-range-thumb {
          width: 18px;
          height: 18px;
          background: #00e6ff;
          border: 2px solid #fff;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 10px rgba(0, 230, 255, 0.6);
        }
      </style>
      <div
        class="${this._isVisible
          ? "frontx-control-panel w-full sm:max-w-[320px] text-sm sm:text-base sm:rounded-lg"
          : "hidden"}"
        @contextmenu=${(e: MouseEvent) => e.preventDefault()}
      >
        <div class="frontx-resource-box text-white mb-4">
          <div class="flex justify-between mb-2">
            <span class="frontx-resource-label"
              >${translateText("control_panel.troops")}:</span
            >
            <span class="frontx-resource-value" translate="no"
              >${renderTroops(this._troops)} / ${renderTroops(this._maxTroops)}
              <span
                class="frontx-resource-rate ${this._troopRateIsIncreasing
                  ? "positive"
                  : "neutral"}"
                translate="no"
                >(+${renderTroops(this.troopRate)})</span
              ></span
            >
          </div>
          <div class="flex justify-between">
            <span class="frontx-resource-label"
              >${translateText("control_panel.gold")}:</span
            >
            <span class="frontx-resource-value" translate="no">${renderNumber(this._gold)}</span>
          </div>
        </div>

        <div class="frontx-slider-container relative mb-0 sm:mb-4">
          <label class="frontx-slider-label block text-white mb-2">
            ${translateText("control_panel.attack_ratio")}:
            <span
              class="frontx-slider-value inline-flex items-center gap-1 ml-1"
              dir="ltr"
              style="unicode-bidi: isolate;"
              translate="no"
            >
              <span>${(this.attackRatio * 100).toFixed(0)}%</span>
              <span class="text-white/70">
                (${renderTroops(
                  (this.game?.myPlayer()?.troops() ?? 0) * this.attackRatio,
                )})
              </span>
            </span>
          </label>
          <div class="frontx-attack-slider relative h-8">
            <!-- Background track -->
            <div
              class="absolute left-0 right-0 top-3 h-2 rounded"
              style="background: rgba(0, 230, 255, 0.15);"
            ></div>
            <!-- Fill track -->
            <div
              class="absolute left-0 top-3 h-2 rounded transition-all duration-100"
              style="width: ${this.attackRatio * 100}%; background: linear-gradient(90deg, #00e6ff 0%, #00b8cc 100%); box-shadow: 0 0 8px rgba(0, 230, 255, 0.5);"
            ></div>
            <!-- Range input -->
            <input
              id="attack-ratio"
              type="range"
              min="1"
              max="100"
              .value=${(this.attackRatio * 100).toString()}
              @input=${(e: Event) => {
                this.attackRatio =
                  parseInt((e.target as HTMLInputElement).value) / 100;
                this.onAttackRatioChange(this.attackRatio);
              }}
              class="absolute left-0 right-0 top-2 m-0 h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>
    `;
  }

  createRenderRoot() {
    return this; // Disable shadow DOM to allow Tailwind styles
  }
}
