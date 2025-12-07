import { Execution, Game, Player, Tick, Unit } from "../game/Game";

export class UpgradeStructureExecution implements Execution {
  private structure: Unit | undefined;
  private active: boolean = true;
  private mg: Game;
  private completeAtTick: Tick = 0;
  private goldCharged: boolean = false;

  constructor(
    private player: Player,
    private unitId: number,
  ) {}

  init(mg: Game, ticks: number): void {
    this.mg = mg;
    this.structure = this.player
      .units()
      .find((unit) => unit.id() === this.unitId);

    if (this.structure === undefined) {
      console.warn(`structure is undefined`);
      this.active = false;
      return;
    }

    if (!this.structure.isActive()) {
      console.warn(`structure is not active`);
      this.active = false;
      return;
    }

    if (!this.player.canUpgradeUnit(this.structure)) {
      console.warn(
        `[UpgradeStructureExecution] unit type ${this.structure.type()} cannot be upgraded`,
      );
      this.active = false;
      return;
    }

    const info = this.mg.unitInfo(this.structure.type());
    const duration = info.upgradeDuration ?? 0;

    const cost = this.mg.unitInfo(this.structure.type()).cost(this.player);
    this.player.removeGold(cost);
    this.goldCharged = true;

    if (duration > 0) {
      this.structure.setUnderConstruction(true, ticks);
      this.completeAtTick = ticks + duration;
      return;
    }

    this.completeUpgrade();
    this.active = false;
  }

  tick(ticks: number): void {
    if (!this.active || !this.structure) {
      return;
    }

    if (!this.structure.isActive()) {
      this.active = false;
      return;
    }

    if (this.player !== this.structure.owner()) {
      this.player = this.structure.owner();
    }

    if (ticks >= this.completeAtTick) {
      this.completeUpgrade();
      this.active = false;
      return;
    }
  }

  private completeUpgrade(): void {
    if (this.structure && this.structure.isActive()) {
      this.structure.setUnderConstruction(false);
      this.structure.increaseLevel();
      this.player.recordUnitConstructed(this.structure.type());
    }
  }

  isActive(): boolean {
    return this.active;
  }

  activeDuringSpawnPhase(): boolean {
    return false;
  }
}
