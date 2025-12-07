import { Theme } from "../../../core/configuration/Config";
import { TerrainType } from "../../../core/game/Game";
import { TileRef } from "../../../core/game/GameMap";
import { GameView } from "../../../core/game/GameView";
import { TransformHandler } from "../TransformHandler";
import { Layer } from "./Layer";

const CONTINENT_TINTS = [
  { r: 8, g: 12, b: 5 },
  { r: 5, g: 8, b: 12 },
  { r: 10, g: 8, b: 5 },
  { r: 6, g: 10, b: 8 },
  { r: 10, g: 6, b: 10 },
  { r: 7, g: 10, b: 5 },
  { r: 5, g: 7, b: 10 },
  { r: 10, g: 5, b: 7 },
];

const CONTRAST_FACTOR = 1.12;
const SATURATION_BOOST = 1.15;

export class TerrainLayer implements Layer {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private imageData: ImageData;
  private theme: Theme;
  private continentMap: Map<TileRef, number> = new Map();
  private continentInitialized = false;

  constructor(
    private game: GameView,
    private transformHandler: TransformHandler,
  ) {}
  shouldTransform(): boolean {
    return true;
  }
  tick() {
    if (this.game.config().theme() !== this.theme) {
      this.redraw();
    }
  }

  init() {
    this.buildContinentMap();
    this.redraw();
  }

  private buildContinentMap() {
    if (this.continentInitialized) return;
    
    const visited = new Set<TileRef>();
    let continentId = 0;
    
    this.game.forEachTile((tile) => {
      const terrainType = this.game.terrainType(tile);
      if (terrainType === TerrainType.Ocean || terrainType === TerrainType.Lake) {
        return;
      }
      if (visited.has(tile)) return;
      
      const stack: TileRef[] = [tile];
      while (stack.length > 0) {
        const current = stack.pop()!;
        if (visited.has(current)) continue;
        
        const currentType = this.game.terrainType(current);
        if (currentType === TerrainType.Ocean || currentType === TerrainType.Lake) continue;
        
        visited.add(current);
        this.continentMap.set(current, continentId);
        
        for (const neighbor of this.game.neighbors(current)) {
          if (!visited.has(neighbor)) {
            const neighborType = this.game.terrainType(neighbor);
            if (neighborType !== TerrainType.Ocean && neighborType !== TerrainType.Lake) {
              stack.push(neighbor);
            }
          }
        }
      }
      continentId++;
    });
    
    this.continentInitialized = true;
  }

  private applyColorEnhancements(r: number, g: number, b: number, tile: TileRef): { r: number; g: number; b: number } {
    const gray = (r + g + b) / 3;
    let newR = gray + (r - gray) * SATURATION_BOOST;
    let newG = gray + (g - gray) * SATURATION_BOOST;
    let newB = gray + (b - gray) * SATURATION_BOOST;
    
    newR = ((newR - 128) * CONTRAST_FACTOR) + 128;
    newG = ((newG - 128) * CONTRAST_FACTOR) + 128;
    newB = ((newB - 128) * CONTRAST_FACTOR) + 128;
    
    const continentId = this.continentMap.get(tile);
    if (continentId !== undefined) {
      const tint = CONTINENT_TINTS[continentId % CONTINENT_TINTS.length];
      newR += tint.r;
      newG += tint.g;
      newB += tint.b;
    }
    
    return {
      r: Math.max(0, Math.min(255, Math.round(newR))),
      g: Math.max(0, Math.min(255, Math.round(newG))),
      b: Math.max(0, Math.min(255, Math.round(newB))),
    };
  }

  redraw(): void {
    this.canvas = document.createElement("canvas");
    this.canvas.width = this.game.width();
    this.canvas.height = this.game.height();

    const context = this.canvas.getContext("2d");
    if (context === null) throw new Error("2d context not supported");
    this.context = context;

    this.imageData = this.context.createImageData(
      this.canvas.width,
      this.canvas.height,
    );

    this.initImageData();
    this.context.putImageData(this.imageData, 0, 0);
  }

  initImageData() {
    this.theme = this.game.config().theme();
    this.game.forEachTile((tile) => {
      const terrainColor = this.theme.terrainColor(this.game, tile);
      const index = this.game.y(tile) * this.game.width() + this.game.x(tile);
      const offset = index * 4;
      
      const terrainType = this.game.terrainType(tile);
      if (terrainType === TerrainType.Ocean || terrainType === TerrainType.Lake) {
        this.imageData.data[offset] = terrainColor.rgba.r;
        this.imageData.data[offset + 1] = terrainColor.rgba.g;
        this.imageData.data[offset + 2] = terrainColor.rgba.b;
        this.imageData.data[offset + 3] = (terrainColor.rgba.a * 255) | 0;
      } else {
        const enhanced = this.applyColorEnhancements(
          terrainColor.rgba.r,
          terrainColor.rgba.g,
          terrainColor.rgba.b,
          tile
        );
        this.imageData.data[offset] = enhanced.r;
        this.imageData.data[offset + 1] = enhanced.g;
        this.imageData.data[offset + 2] = enhanced.b;
        this.imageData.data[offset + 3] = (terrainColor.rgba.a * 255) | 0;
      }
    });
  }

  renderLayer(context: CanvasRenderingContext2D) {
    if (this.transformHandler.scale < 1) {
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "low";
    } else {
      context.imageSmoothingEnabled = false;
    }
    context.drawImage(
      this.canvas,
      -this.game.width() / 2,
      -this.game.height() / 2,
      this.game.width(),
      this.game.height(),
    );
  }
}
