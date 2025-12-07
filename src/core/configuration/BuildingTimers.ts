import { UnitType } from "../game/Game";

export interface BuildingTimerConfig {
  buildDuration: number;
  upgradeDuration: number;
}

const TICKS_PER_SECOND = 10;

export const BuildingTimers: Record<string, BuildingTimerConfig> = {
  [UnitType.City]: {
    buildDuration: 10 * TICKS_PER_SECOND,
    upgradeDuration: 10 * TICKS_PER_SECOND,
  },

  [UnitType.Factory]: {
    buildDuration: 20 * TICKS_PER_SECOND,
    upgradeDuration: 20 * TICKS_PER_SECOND,
  },

  [UnitType.Port]: {
    buildDuration: 30 * TICKS_PER_SECOND,
    upgradeDuration: 30 * TICKS_PER_SECOND,
  },

  [UnitType.MissileSilo]: {
    buildDuration: 40 * TICKS_PER_SECOND,
    upgradeDuration: 40 * TICKS_PER_SECOND,
  },

  [UnitType.SAMLauncher]: {
    buildDuration: 40 * TICKS_PER_SECOND,
    upgradeDuration: 40 * TICKS_PER_SECOND,
  },

  [UnitType.DefensePost]: {
    buildDuration: 5 * TICKS_PER_SECOND,
    upgradeDuration: 0,
  },

  [UnitType.Warship]: {
    buildDuration: 0,
    upgradeDuration: 0,
  },
};

export const DestroyBuildingDuration = 5 * TICKS_PER_SECOND;

export function getBuildDuration(unitType: UnitType): number {
  const config = BuildingTimers[unitType];
  return config?.buildDuration ?? 0;
}

export function getUpgradeDuration(unitType: UnitType): number {
  const config = BuildingTimers[unitType];
  return config?.upgradeDuration ?? 0;
}
