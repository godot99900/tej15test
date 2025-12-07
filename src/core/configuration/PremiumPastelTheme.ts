import { Colord, colord, LabaColor } from "colord";
import { PseudoRandom } from "../PseudoRandom";
import { PlayerType, Team, TerrainType } from "../game/Game";
import { GameMap, TileRef } from "../game/GameMap";
import { PlayerView } from "../game/GameView";
import { ColorAllocator } from "./ColorAllocator";
import { Theme } from "./Config";

const premiumPastelColors: Colord[] = [
  colord("rgb(255,182,193)"),
  colord("rgb(255,218,185)"),
  colord("rgb(221,160,221)"),
  colord("rgb(176,224,230)"),
  colord("rgb(152,251,152)"),
  colord("rgb(255,255,224)"),
  colord("rgb(230,230,250)"),
  colord("rgb(255,228,225)"),
  colord("rgb(240,255,240)"),
  colord("rgb(255,250,205)"),
  colord("rgb(173,216,230)"),
  colord("rgb(255,192,203)"),
  colord("rgb(144,238,144)"),
  colord("rgb(255,228,196)"),
  colord("rgb(216,191,216)"),
  colord("rgb(175,238,238)"),
  colord("rgb(255,239,213)"),
  colord("rgb(240,248,255)"),
  colord("rgb(255,245,238)"),
  colord("rgb(245,255,250)"),
  colord("rgb(255,240,245)"),
  colord("rgb(240,255,255)"),
  colord("rgb(253,245,230)"),
  colord("rgb(248,248,255)"),
];

const premiumBotColors: Colord[] = [
  colord("rgb(200,200,200)"),
  colord("rgb(210,205,195)"),
  colord("rgb(195,200,205)"),
  colord("rgb(205,195,200)"),
  colord("rgb(215,210,200)"),
  colord("rgb(190,195,200)"),
];

const premiumNationColors: Colord[] = [
  colord("rgb(220,230,190)"),
  colord("rgb(190,220,200)"),
  colord("rgb(200,210,220)"),
  colord("rgb(215,205,190)"),
  colord("rgb(195,215,205)"),
  colord("rgb(205,195,215)"),
  colord("rgb(230,215,195)"),
  colord("rgb(195,225,210)"),
  colord("rgb(210,200,190)"),
  colord("rgb(200,220,210)"),
];

export class PremiumPastelTheme implements Theme {
  private rand = new PseudoRandom(456);
  private humanColorAllocator = new ColorAllocator(
    premiumPastelColors,
    premiumPastelColors
  );
  private botColorAllocator = new ColorAllocator(
    premiumBotColors,
    premiumBotColors
  );
  private teamColorAllocator = new ColorAllocator(
    premiumPastelColors,
    premiumPastelColors
  );
  private nationColorAllocator = new ColorAllocator(
    premiumNationColors,
    premiumNationColors
  );

  private background = colord("rgb(5,12,25)");
  private shore = colord("rgb(45,70,95)");
  private falloutColors = [
    colord("rgb(100,255,100)"),
    colord("rgb(120,255,110)"),
    colord("rgb(90,240,90)"),
    colord("rgb(110,250,105)"),
    colord("rgb(100,245,95)"),
  ];

  private deepOcean = colord("rgb(8,25,55)");
  private shallowOcean = colord("rgb(20,50,85)");
  private shorelineGlow = colord("rgb(0,160,200)");

  private _selfColor = colord("rgb(0,255,0)");
  private _allyColor = colord("rgb(255,255,0)");
  private _neutralColor = colord("rgb(128,128,128)");
  private _enemyColor = colord("rgb(255,0,0)");

  private _spawnHighlightColor = colord("rgb(255,213,79)");
  private _spawnHighlightSelfColor = colord("rgb(255,255,255)");
  private _spawnHighlightTeamColor = colord("rgb(0,255,0)");
  private _spawnHighlightEnemyColor = colord("rgb(255,0,0)");

  teamColor(team: Team): Colord {
    return this.teamColorAllocator.assignTeamColor(team);
  }

  territoryColor(player: PlayerView): Colord {
    const team = player.team();
    let baseColor: Colord;
    if (team !== null) {
      baseColor = this.teamColorAllocator.assignTeamPlayerColor(team, player.id());
    } else if (player.type() === PlayerType.Human) {
      baseColor = this.humanColorAllocator.assignColor(player.id());
    } else if (player.type() === PlayerType.Bot) {
      baseColor = this.botColorAllocator.assignColor(player.id());
    } else {
      baseColor = this.nationColorAllocator.assignColor(player.id());
    }
    return baseColor.saturate(0.35).lighten(0.05);
  }

  structureColors(territoryColor: Colord): { light: Colord; dark: Colord } {
    const lightLAB = territoryColor.alpha(150 / 255).toLab();
    const darkLAB = this.borderColor(territoryColor).toLab();
    let contrast = this.contrast(lightLAB, darkLAB);

    const loopLimit = 10;
    const maxIterations = 50;
    const contrastTarget = 0.5;
    let loopCount = 0;
    const luminanceChange = 5;

    while (contrast < contrastTarget) {
      if (loopCount > maxIterations) {
        console.warn(`Infinite loop detected during structure color calculation.`);
        break;
      } else if (loopCount > loopLimit) {
        lightLAB.l = this.clamp(lightLAB.l + luminanceChange);
      } else {
        darkLAB.l = this.clamp(darkLAB.l - luminanceChange);
      }
      contrast = this.contrast(lightLAB, darkLAB);
      loopCount++;
    }
    return { light: colord(lightLAB), dark: colord(darkLAB) };
  }

  private contrast(first: LabaColor, second: LabaColor): number {
    return colord(first).delta(colord(second));
  }

  private clamp(num: number, low: number = 0, high: number = 100): number {
    return Math.min(Math.max(low, num), high);
  }

  borderColor(territoryColor: Colord): Colord {
    return territoryColor.darken(0.45).saturate(0.25);
  }

  defendedBorderColors(territoryColor: Colord): {
    light: Colord;
    dark: Colord;
  } {
    return {
      light: territoryColor.darken(0.35).saturate(0.20),
      dark: territoryColor.darken(0.55).saturate(0.15),
    };
  }

  focusedBorderColor(): Colord {
    return colord("rgb(0,230,255)");
  }

  textColor(player: PlayerView): string {
    return player.type() === PlayerType.Human ? "#FFFFFF" : "#CCCCCC";
  }

  private getContinentalTint(x: number, y: number): { r: number; g: number; b: number } {
    const region = Math.floor((x * 7 + y * 13) / 1000) % 8;
    const tints = [
      { r: 8, g: 4, b: -2 },
      { r: -2, g: 6, b: 4 },
      { r: 4, g: -2, b: 6 },
      { r: 6, g: 6, b: -4 },
      { r: -4, g: 8, b: 2 },
      { r: 5, g: 2, b: 5 },
      { r: 2, g: 5, b: -2 },
      { r: -2, g: 4, b: 8 },
    ];
    return tints[region];
  }

  terrainColor(gm: GameMap, tile: TileRef): Colord {
    const mag = gm.magnitude(tile);
    const x = gm.x(tile);
    const y = gm.y(tile);
    
    if (gm.isShore(tile)) {
      return colord({ r: 55, g: 85, b: 110 });
    }
    
    switch (gm.terrainType(tile)) {
      case TerrainType.Ocean:
      case TerrainType.Lake: {
        if (gm.isShoreline(tile) && gm.isWater(tile)) {
          return this.shorelineGlow;
        }
        const depth = Math.min(mag, 15);
        const r = Math.max(this.deepOcean.rgba.r + (15 - depth) * 0.8, 3);
        const g = Math.max(this.deepOcean.rgba.g + (15 - depth) * 1.2, 12);
        const b = Math.max(this.deepOcean.rgba.b + (15 - depth) * 1.8, 30);
        return colord({ r, g, b });
      }
      case TerrainType.Plains: {
        const tint = this.getContinentalTint(x, y);
        const depthShade = Math.min(mag * 0.8, 12);
        return colord({
          r: Math.min(255, Math.max(0, 58 + mag * 1.4 + tint.r + depthShade)),
          g: Math.min(255, Math.max(0, 95 + mag * 1.6 + tint.g + depthShade)),
          b: Math.min(255, Math.max(0, 52 + mag * 0.8 + tint.b)),
        });
      }
      case TerrainType.Highland: {
        const tint = this.getContinentalTint(x, y);
        const depthShade = Math.min(mag * 0.6, 10);
        return colord({
          r: Math.min(255, Math.max(0, 82 + mag * 1.3 + tint.r * 0.7 + depthShade)),
          g: Math.min(255, Math.max(0, 78 + mag * 1.3 + tint.g * 0.7 + depthShade)),
          b: Math.min(255, Math.max(0, 68 + mag * 0.8 + tint.b * 0.5)),
        });
      }
      case TerrainType.Mountain: {
        const depthShade = Math.min(mag * 0.4, 8);
        return colord({
          r: Math.min(255, 105 + mag * 1.1 + depthShade),
          g: Math.min(255, 105 + mag * 1.1 + depthShade),
          b: Math.min(255, 115 + mag * 1.2 + depthShade),
        });
      }
    }
  }

  backgroundColor(): Colord {
    return this.background;
  }

  falloutColor(): Colord {
    return this.rand.randElement(this.falloutColors);
  }

  font(): string {
    return "Overpass, sans-serif";
  }

  selfColor(): Colord {
    return this._selfColor;
  }
  allyColor(): Colord {
    return this._allyColor;
  }
  neutralColor(): Colord {
    return this._neutralColor;
  }
  enemyColor(): Colord {
    return this._enemyColor;
  }

  spawnHighlightColor(): Colord {
    return this._spawnHighlightColor;
  }
  spawnHighlightSelfColor(): Colord {
    return this._spawnHighlightSelfColor;
  }
  spawnHighlightTeamColor(): Colord {
    return this._spawnHighlightTeamColor;
  }
  spawnHighlightEnemyColor(): Colord {
    return this._spawnHighlightEnemyColor;
  }
}
