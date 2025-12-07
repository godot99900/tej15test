import { LitElement, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { renderDuration, translateText } from "../client/Utils";
import { GameMapType, GameMode, HumansVsNations } from "../core/game/Game";
import { GameID, GameInfo } from "../core/Schemas";
import { generateID } from "../core/Util";
import { JoinLobbyEvent } from "./Main";
import { terrainMapFileLoader } from "./TerrainMapFileLoader";

@customElement("public-lobby")
export class PublicLobby extends LitElement {
  @state() private lobbies: GameInfo[] = [];
  @state() public isLobbyHighlighted: boolean = false;
  @state() private isButtonDebounced: boolean = false;
  @state() private mapImages: Map<GameID, string> = new Map();
  private lobbiesInterval: number | null = null;
  private currLobby: GameInfo | null = null;
  private debounceDelay: number = 750;
  private lobbyIDToStart = new Map<GameID, number>();
  private lobbiesFetchInFlight: Promise<GameInfo[]> | null = null;

  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.fetchAndUpdateLobbies();
    this.lobbiesInterval = window.setInterval(
      () => this.fetchAndUpdateLobbies(),
      1000,
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.lobbiesInterval !== null) {
      clearInterval(this.lobbiesInterval);
      this.lobbiesInterval = null;
    }
  }

  private async fetchAndUpdateLobbies(): Promise<void> {
    try {
      this.lobbies = await this.fetchLobbies();
      this.lobbies.forEach((l) => {
        if (!this.lobbyIDToStart.has(l.gameID)) {
          const msUntilStart = l.msUntilStart ?? 0;
          this.lobbyIDToStart.set(l.gameID, msUntilStart + Date.now());
        }

        if (l.gameConfig && !this.mapImages.has(l.gameID)) {
          this.loadMapImage(l.gameID, l.gameConfig.gameMap);
        }
      });
    } catch (error) {
      console.error("Error fetching lobbies:", error);
    }
  }

  private async loadMapImage(gameID: GameID, gameMap: string) {
    try {
      const mapType = gameMap as GameMapType;
      const data = terrainMapFileLoader.getMapData(mapType);
      this.mapImages.set(gameID, await data.webpPath());
      this.requestUpdate();
    } catch (error) {
      console.error("Failed to load map image:", error);
    }
  }

  async fetchLobbies(): Promise<GameInfo[]> {
    if (this.lobbiesFetchInFlight) {
      return this.lobbiesFetchInFlight;
    }

    this.lobbiesFetchInFlight = (async () => {
      try {
        const response = await fetch(`/api/public_lobbies`);
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        return data.lobbies as GameInfo[];
      } catch (error) {
        console.error("Error fetching lobbies:", error);
        throw error;
      } finally {
        this.lobbiesFetchInFlight = null;
      }
    })();

    return this.lobbiesFetchInFlight;
  }

  public stop() {
    if (this.lobbiesInterval !== null) {
      this.isLobbyHighlighted = false;
      clearInterval(this.lobbiesInterval);
      this.lobbiesInterval = null;
    }
  }

  render() {
    if (this.lobbies.length === 0) {
      return html`
        <div class="frontx-join-panel-inner">
          <div class="frontx-map-preview">
            <div style="color: rgba(0, 230, 255, 0.5); font-size: 0.9rem;">Waiting for games...</div>
          </div>
          <div class="frontx-join-info">
            <div class="frontx-join-title">JOIN NEXT GAME</div>
            <div class="frontx-join-subtitle">No games available</div>
            <div class="frontx-join-players">-- / --</div>
            <div class="frontx-join-timer">--</div>
          </div>
        </div>
      `;
    }

    const lobby = this.lobbies[0];
    if (!lobby?.gameConfig) {
      return;
    }
    const start = this.lobbyIDToStart.get(lobby.gameID) ?? 0;
    const timeRemaining = Math.max(0, Math.floor((start - Date.now()) / 1000));

    const timeDisplay = renderDuration(timeRemaining);

    const teamCount =
      lobby.gameConfig.gameMode === GameMode.Team
        ? (lobby.gameConfig.playerTeams ?? 0)
        : null;

    const mapImageSrc = this.mapImages.get(lobby.gameID);

    const gameModeName = lobby.gameConfig.gameMode === GameMode.Team
      ? typeof teamCount === "string"
        ? teamCount === HumansVsNations
          ? translateText("public_lobby.teams_hvn")
          : translateText(`public_lobby.teams_${teamCount}`)
        : translateText("public_lobby.teams", { num: teamCount ?? 0 })
      : translateText("game_mode.ffa");

    const mapName = translateText(
      `map.${lobby.gameConfig.gameMap.toLowerCase().replace(/\s+/g, "")}`
    );

    return html`
      <button
        @click=${() => this.lobbyClicked(lobby)}
        ?disabled=${this.isButtonDebounced}
        class="frontx-join-panel-inner ${this.isLobbyHighlighted ? 'highlighted' : ''} ${this.isButtonDebounced ? 'debounced' : ''}"
        style="
          display: block;
          width: 100%;
          background: transparent;
          border: none;
          cursor: pointer;
          text-align: left;
          padding: 0;
        "
      >
        <div class="frontx-map-preview">
          ${mapImageSrc
            ? html`<img
                src="${mapImageSrc}"
                alt="${lobby.gameConfig.gameMap}"
                style="
                  width: 100%;
                  height: 100%;
                  object-fit: contain;
                  object-position: center;
                  opacity: 0.6;
                  filter: hue-rotate(160deg) saturate(0.7);
                "
              />`
            : html`<div style="color: rgba(0, 230, 255, 0.5);">Loading map...</div>`}
        </div>
        <div class="frontx-join-info">
          <div class="frontx-join-title">JOIN NEXT GAME</div>
          <div class="frontx-join-subtitle">
            <span style="
              display: inline-block;
              padding: 2px 8px;
              background: rgba(0, 230, 255, 0.15);
              border: 1px solid rgba(0, 230, 255, 0.3);
              border-radius: 3px;
              font-size: 0.75rem;
              margin-right: 0.5rem;
            ">${gameModeName}</span>
            ${mapName}
          </div>
          <div class="frontx-join-players">${lobby.numClients} / ${lobby.gameConfig.maxPlayers}</div>
          <div class="frontx-join-timer">${timeDisplay}</div>
        </div>
      </button>

      <style>
        .frontx-join-panel-inner {
          transition: all 0.3s ease;
        }
        .frontx-join-panel-inner:hover {
          transform: scale(1.02);
        }
        .frontx-join-panel-inner:hover .frontx-map-preview {
          border-color: rgba(0, 230, 255, 0.5);
        }
        .frontx-join-panel-inner.highlighted .frontx-join-title {
          color: #00ff88;
          text-shadow: 0 0 10px rgba(0, 255, 136, 0.5);
        }
        .frontx-join-panel-inner.debounced {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .frontx-map-preview {
          width: 100%;
          height: 180px;
          background: rgba(0, 230, 255, 0.03);
          background-size: contain;
          background-position: center;
          background-repeat: no-repeat;
          border: 1px solid rgba(0, 230, 255, 0.2);
          border-radius: 6px;
          margin-bottom: 1rem;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }
        .frontx-join-info {
          text-align: center;
          color: #00e6ff;
        }
        .frontx-join-title {
          font-size: 1.4rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 0.5rem;
          text-shadow: 0 0 10px rgba(0, 230, 255, 0.5);
        }
        .frontx-join-subtitle {
          font-size: 0.85rem;
          opacity: 0.8;
          margin-bottom: 0.75rem;
        }
        .frontx-join-players {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }
        .frontx-join-timer {
          font-size: 1.6rem;
          font-weight: 700;
          color: #00e6ff;
          text-shadow: 0 0 15px rgba(0, 230, 255, 0.6);
        }
      </style>
    `;
  }

  leaveLobby() {
    this.isLobbyHighlighted = false;
    this.currLobby = null;
  }

  private lobbyClicked(lobby: GameInfo) {
    if (this.isButtonDebounced) {
      return;
    }

    this.isButtonDebounced = true;

    setTimeout(() => {
      this.isButtonDebounced = false;
    }, this.debounceDelay);

    if (this.currLobby === null) {
      this.isLobbyHighlighted = true;
      this.currLobby = lobby;
      this.dispatchEvent(
        new CustomEvent("join-lobby", {
          detail: {
            gameID: lobby.gameID,
            clientID: generateID(),
          } as JoinLobbyEvent,
          bubbles: true,
          composed: true,
        }),
      );
    } else {
      this.dispatchEvent(
        new CustomEvent("leave-lobby", {
          detail: { lobby: this.currLobby },
          bubbles: true,
          composed: true,
        }),
      );
      this.leaveLobby();
    }
  }
}
