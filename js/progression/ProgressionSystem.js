import { PROGRESSION } from '../utils/constants.js';
import { ZOMBIE_TYPES } from '../config/zombieTypes.js';

export class ProgressionSystem {
  /**
   * @param {import('./PlayerStats.js').PlayerStats} stats
   */
  constructor(stats) {
    this.stats = stats;
    this.pendingLevelUps = 0;
    this.levelUpFlash = 0;
  }

  reset() {
    this.stats.reset();
    this.pendingLevelUps = 0;
    this.levelUpFlash = 0;
  }

  getXpRequiredForNextLevel() {
    const level = this.stats.level;
    return Math.floor(
      PROGRESSION.baseXp +
        (level - 1) * PROGRESSION.xpPerLevel +
        Math.pow(level, PROGRESSION.xpCurvePower) * PROGRESSION.xpCurveScale
    );
  }

  getXpProgress() {
    const required = this.getXpRequiredForNextLevel();
    return {
      current: this.stats.xp,
      required,
      ratio: required > 0 ? this.stats.xp / required : 0,
    };
  }

  /**
   * @param {import('../config/zombieTypes.js').ZombieTypeId} zombieTypeId
   */
  getKillXp(zombieTypeId) {
    const base = ZOMBIE_TYPES[zombieTypeId]?.xp ?? PROGRESSION.defaultKillXp;
    return Math.floor(base * (1 + (this.stats.level - 1) * 0.015));
  }

  /**
   * @param {number} amount
   * @returns {{ leveledUp: boolean, newLevel: number, levelsGained: number }}
   */
  addXp(amount) {
    this.stats.xp += amount;
    this.stats.totalXpEarned += amount;

    let levelsGained = 0;

    while (this.stats.xp >= this.getXpRequiredForNextLevel()) {
      this.stats.xp -= this.getXpRequiredForNextLevel();
      this.stats.level++;
      levelsGained++;
      this.pendingLevelUps++;
      this.levelUpFlash = 1;
    }

    return {
      leveledUp: levelsGained > 0,
      newLevel: this.stats.level,
      levelsGained,
    };
  }

  consumePendingLevelUp() {
    if (this.pendingLevelUps > 0) {
      this.pendingLevelUps--;
      return true;
    }
    return false;
  }

  hasPendingLevelUp() {
    return this.pendingLevelUps > 0;
  }

  update(dt) {
    if (this.levelUpFlash > 0) {
      this.levelUpFlash = Math.max(0, this.levelUpFlash - dt * 1.8);
    }
  }
}
