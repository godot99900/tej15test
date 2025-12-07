import { Colord } from "colord";
import { EventBus } from "../../../core/EventBus";
import { TerrainType } from "../../../core/game/Game";
import { TileRef } from "../../../core/game/GameMap";
import { GameView, PlayerView } from "../../../core/game/GameView";
import { TransformHandler } from "../TransformHandler";
import { Layer } from "./Layer";

interface PlayerGlowCache {
  borderTiles: Set<TileRef>;
  glowColor: string;
  outerGlowColor: string;
  lastUpdated: number;
}

export class BorderGlowLayer implements Layer {
  private glowCanvas: HTMLCanvasElement;
  private glowContext: CanvasRenderingContext2D;
  private coastlineCanvas: HTMLCanvasElement;
  private coastlineContext: CanvasRenderingContext2D;
  private embossCanvas: HTMLCanvasElement;
  private embossContext: CanvasRenderingContext2D;
  private terrainReliefCanvas: HTMLCanvasElement;
  private terrainReliefContext: CanvasRenderingContext2D;
  private lastRenderTime = 0;
  private renderInterval = 250;
  private playerCache: Map<string, PlayerGlowCache> = new Map();
  private lastPlayerCount = 0;
  private needsFullRedraw = true;
  private isFetchingData = false;
  private lastFetchTime = 0;
  private fetchInterval = 500;
  private coastlineInitialized = false;
  private terrainReliefInitialized = false;
  private animationTime = 0;

  constructor(
    private game: GameView,
    private eventBus: EventBus,
    private transformHandler: TransformHandler,
  ) {}

  shouldTransform(): boolean {
    return true;
  }

  init() {
    this.redraw();
  }

  redraw() {
    this.glowCanvas = document.createElement("canvas");
    this.glowCanvas.width = this.game.width();
    this.glowCanvas.height = this.game.height();
    const ctx = this.glowCanvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("2d context not supported");
    this.glowContext = ctx;

    this.coastlineCanvas = document.createElement("canvas");
    this.coastlineCanvas.width = this.game.width();
    this.coastlineCanvas.height = this.game.height();
    const coastCtx = this.coastlineCanvas.getContext("2d", { alpha: true });
    if (!coastCtx) throw new Error("2d context not supported");
    this.coastlineContext = coastCtx;

    this.embossCanvas = document.createElement("canvas");
    this.embossCanvas.width = this.game.width();
    this.embossCanvas.height = this.game.height();
    const embossCtx = this.embossCanvas.getContext("2d", { alpha: true });
    if (!embossCtx) throw new Error("2d context not supported");
    this.embossContext = embossCtx;

    this.terrainReliefCanvas = document.createElement("canvas");
    this.terrainReliefCanvas.width = this.game.width();
    this.terrainReliefCanvas.height = this.game.height();
    const reliefCtx = this.terrainReliefCanvas.getContext("2d", { alpha: true });
    if (!reliefCtx) throw new Error("2d context not supported");
    this.terrainReliefContext = reliefCtx;

    this.needsFullRedraw = true;
    this.playerCache.clear();
    this.coastlineInitialized = false;
    this.terrainReliefInitialized = false;
    
    this.renderCoastlineGlow();
    this.renderTerrainRelief();
  }

  tick() {
    const playerCount = this.game.playerViews().filter(p => p.isAlive()).length;
    if (playerCount !== this.lastPlayerCount) {
      this.lastPlayerCount = playerCount;
      this.needsFullRedraw = true;
    }
    
    this.animationTime += 0.03;
    
    const now = Date.now();
    if (!this.isFetchingData && now - this.lastFetchTime > this.fetchInterval) {
      this.lastFetchTime = now;
      this.fetchBorderData();
    }
  }

  private async fetchBorderData() {
    if (this.isFetchingData) return;
    this.isFetchingData = true;
    
    try {
      const players = this.game.playerViews().filter(p => p.isAlive());
      const now = Date.now();
      
      for (const player of players) {
        const playerId = player.id();
        const cached = this.playerCache.get(playerId);
        
        if (!cached || now - cached.lastUpdated > 2000) {
          const borderTilesData = await player.borderTiles();
          const borderTiles = borderTilesData.borderTiles;
          
          const firstTile = borderTiles.values().next().value;
          const territoryColor = firstTile !== undefined 
            ? player.territoryColor(firstTile)
            : null;
          
          this.playerCache.set(playerId, {
            borderTiles: new Set(borderTiles),
            glowColor: territoryColor ? this.getGlowColor(territoryColor) : "rgba(128,128,128,0.3)",
            outerGlowColor: territoryColor ? this.getOuterGlowColor(territoryColor) : "rgba(100,100,100,0.15)",
            lastUpdated: now,
          });
          
          this.needsFullRedraw = true;
        }
      }
      
      const currentPlayerIds = new Set(players.map(p => p.id()));
      for (const cachedId of this.playerCache.keys()) {
        if (!currentPlayerIds.has(cachedId)) {
          this.playerCache.delete(cachedId);
          this.needsFullRedraw = true;
        }
      }
    } finally {
      this.isFetchingData = false;
    }
  }

  private renderCoastlineGlow() {
    if (this.coastlineInitialized) return;
    
    const ctx = this.coastlineContext;
    const width = this.game.width();
    const height = this.game.height();
    
    ctx.clearRect(0, 0, width, height);
    
    this.game.forEachTile((tile) => {
      if (this.game.isShoreline(tile)) {
        const x = this.game.x(tile);
        const y = this.game.y(tile);
        
        ctx.fillStyle = "rgba(0, 220, 255, 0.55)";
        ctx.fillRect(x, y, 1, 1);
        
        ctx.fillStyle = "rgba(0, 200, 250, 0.35)";
        ctx.fillRect(x - 1, y, 1, 1);
        ctx.fillRect(x + 1, y, 1, 1);
        ctx.fillRect(x, y - 1, 1, 1);
        ctx.fillRect(x, y + 1, 1, 1);
        
        ctx.fillStyle = "rgba(0, 180, 240, 0.20)";
        ctx.fillRect(x - 2, y, 1, 1);
        ctx.fillRect(x + 2, y, 1, 1);
        ctx.fillRect(x, y - 2, 1, 1);
        ctx.fillRect(x, y + 2, 1, 1);
        
        ctx.fillStyle = "rgba(0, 160, 220, 0.10)";
        ctx.fillRect(x - 3, y, 1, 1);
        ctx.fillRect(x + 3, y, 1, 1);
        ctx.fillRect(x, y - 3, 1, 1);
        ctx.fillRect(x, y + 3, 1, 1);
      }
    });
    
    this.coastlineInitialized = true;
  }

  private renderTerrainRelief() {
    if (this.terrainReliefInitialized) return;
    
    const ctx = this.terrainReliefContext;
    const width = this.game.width();
    const height = this.game.height();
    
    ctx.clearRect(0, 0, width, height);
    
    this.game.forEachTile((tile) => {
      const terrainType = this.game.terrainType(tile);
      if (terrainType === TerrainType.Ocean || terrainType === TerrainType.Lake) {
        return;
      }
      
      const x = this.game.x(tile);
      const y = this.game.y(tile);
      const mag = this.game.magnitude(tile);
      
      const highlightAlpha = Math.min(0.18, mag * 0.012);
      const shadowAlpha = Math.min(0.14, mag * 0.009);
      
      if (highlightAlpha > 0.015) {
        ctx.fillStyle = `rgba(255, 255, 255, ${highlightAlpha})`;
        ctx.fillRect(x, y, 1, 1);
        
        if (highlightAlpha > 0.06) {
          ctx.fillStyle = `rgba(255, 255, 255, ${highlightAlpha * 0.4})`;
          ctx.fillRect(x - 1, y, 1, 1);
          ctx.fillRect(x, y - 1, 1, 1);
        }
      }
      
      if (shadowAlpha > 0.012 && x < width - 1 && y < height - 1) {
        ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
        ctx.fillRect(x + 1, y + 1, 1, 1);
        
        if (shadowAlpha > 0.05) {
          ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha * 0.5})`;
          ctx.fillRect(x + 2, y + 1, 1, 1);
          ctx.fillRect(x + 1, y + 2, 1, 1);
        }
      }
      
      if (terrainType === TerrainType.Highland) {
        const extraHighlight = Math.min(0.10, mag * 0.006);
        if (extraHighlight > 0.02) {
          ctx.fillStyle = `rgba(220, 235, 255, ${extraHighlight})`;
          ctx.fillRect(x - 1, y - 1, 1, 1);
        }
      }
      
      if (terrainType === TerrainType.Mountain) {
        const peakHighlight = Math.min(0.15, mag * 0.01);
        if (peakHighlight > 0.03) {
          ctx.fillStyle = `rgba(240, 248, 255, ${peakHighlight})`;
          ctx.fillRect(x - 1, y - 1, 1, 1);
          ctx.fillStyle = `rgba(200, 220, 255, ${peakHighlight * 0.6})`;
          ctx.fillRect(x - 2, y - 1, 1, 1);
          ctx.fillRect(x - 1, y - 2, 1, 1);
        }
      }
    });
    
    this.terrainReliefInitialized = true;
  }

  renderLayer(context: CanvasRenderingContext2D) {
    const scale = this.transformHandler.scale;
    
    if (scale < 0.1) {
      return;
    }

    const now = Date.now();
    if (now - this.lastRenderTime > this.renderInterval && this.needsFullRedraw) {
      this.lastRenderTime = now;
      this.renderGlowFromCache();
      this.renderEmbossLayer();
      this.needsFullRedraw = false;
    }

    const coastlineAlpha = Math.min(0.85, 0.5 + scale * 0.2) * (0.85 + Math.sin(this.animationTime) * 0.15);
    context.save();
    context.globalAlpha = coastlineAlpha;
    context.globalCompositeOperation = "lighter";
    context.drawImage(
      this.coastlineCanvas,
      -this.game.width() / 2,
      -this.game.height() / 2,
      this.game.width(),
      this.game.height(),
    );
    context.restore();

    context.save();
    context.globalAlpha = Math.min(0.25, 0.1 + scale * 0.05);
    context.globalCompositeOperation = "source-over";
    context.drawImage(
      this.embossCanvas,
      -this.game.width() / 2,
      -this.game.height() / 2,
      this.game.width(),
      this.game.height(),
    );
    context.restore();

    context.save();
    context.globalAlpha = Math.min(0.35, 0.15 + scale * 0.1);
    context.globalCompositeOperation = "source-over";
    context.drawImage(
      this.terrainReliefCanvas,
      -this.game.width() / 2,
      -this.game.height() / 2,
      this.game.width(),
      this.game.height(),
    );
    context.restore();

    context.save();
    context.globalAlpha = Math.min(0.6, 0.25 + scale * 0.15);
    context.globalCompositeOperation = "lighter";
    
    context.drawImage(
      this.glowCanvas,
      -this.game.width() / 2,
      -this.game.height() / 2,
      this.game.width(),
      this.game.height(),
    );
    
    context.restore();
  }

  private renderGlowFromCache() {
    this.glowContext.clearRect(0, 0, this.game.width(), this.game.height());
    
    for (const [playerId, cache] of this.playerCache) {
      if (cache.borderTiles.size === 0) continue;
      
      this.glowContext.fillStyle = cache.outerGlowColor;
      for (const tile of cache.borderTiles) {
        const x = this.game.x(tile);
        const y = this.game.y(tile);
        this.glowContext.fillRect(x - 1, y - 1, 3, 3);
      }
      
      this.glowContext.fillStyle = cache.glowColor;
      for (const tile of cache.borderTiles) {
        const x = this.game.x(tile);
        const y = this.game.y(tile);
        this.glowContext.fillRect(x, y, 1, 1);
      }
    }
  }

  private renderEmbossLayer() {
    const ctx = this.embossContext;
    const width = this.game.width();
    const height = this.game.height();
    
    ctx.clearRect(0, 0, width, height);
    
    for (const [playerId, cache] of this.playerCache) {
      if (cache.borderTiles.size === 0) continue;
      
      for (const tile of cache.borderTiles) {
        const x = this.game.x(tile);
        const y = this.game.y(tile);
        
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(x - 1, y - 1, 1, 1);
        
        ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
        ctx.fillRect(x + 1, y + 1, 1, 1);
      }
    }
  }

  private getGlowColor(baseColor: Colord): string {
    const rgb = baseColor.rgba;
    const brightness = (rgb.r + rgb.g + rgb.b) / 3;
    const factor = brightness > 180 ? 0.95 : 1.4;
    
    const r = Math.min(255, Math.round(rgb.r * factor));
    const g = Math.min(255, Math.round(rgb.g * factor));
    const b = Math.min(255, Math.round(rgb.b * factor));
    
    return `rgba(${r},${g},${b},0.5)`;
  }

  private getOuterGlowColor(baseColor: Colord): string {
    const rgb = baseColor.rgba;
    const brightness = (rgb.r + rgb.g + rgb.b) / 3;
    const factor = brightness > 180 ? 0.85 : 1.2;
    
    const r = Math.min(255, Math.round(rgb.r * factor));
    const g = Math.min(255, Math.round(rgb.g * factor));
    const b = Math.min(255, Math.round(rgb.b * factor));
    
    return `rgba(${r},${g},${b},0.2)`;
  }
}
