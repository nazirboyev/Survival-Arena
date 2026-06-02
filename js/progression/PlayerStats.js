import { PLAYER } from '../utils/constants.js';

export class PlayerStats {
  constructor() {
    this.level = 1;
    this.xp = 0;
    this.totalXpEarned = 0;

    this.damageMultiplier = 1;
    this.fireRateMultiplier = 1;
    this.reloadSpeedMultiplier = 1;
    this.speedMultiplier = 1;
    this.critChanceBonus = 0;

    this.maxHealthBonus = 0;
    this.metaMaxHealthBonus = 0;
    this.metaDamageMultiplier = 1;
    this.metaSpeedMultiplier = 1;
    this.metaDamageReduction = 0;

    /** @type {Record<string, number>} */
    this.upgradeStacks = {};
  }

  reset() {
    this.level = 1;
    this.xp = 0;
    this.totalXpEarned = 0;
    this.damageMultiplier = 1;
    this.fireRateMultiplier = 1;
    this.reloadSpeedMultiplier = 1;
    this.speedMultiplier = 1;
    this.critChanceBonus = 0;
    this.maxHealthBonus = 0;
    this.upgradeStacks = {};
  }

  /**
   * @param {import('./MetaBonuses.js').MetaBonuses} meta
   */
  applyMeta(meta) {
    this.metaMaxHealthBonus = meta.maxHealthBonus;
    this.metaDamageMultiplier = meta.damageMultiplier;
    this.metaSpeedMultiplier = meta.speedMultiplier;
    this.metaDamageReduction = meta.damageReduction;
  }

  getStackCount(upgradeId) {
    return this.upgradeStacks[upgradeId] ?? 0;
  }

  applyUpgrade(upgradeId) {
    this.upgradeStacks[upgradeId] = (this.upgradeStacks[upgradeId] ?? 0) + 1;
    let healAmount = 0;

    switch (upgradeId) {
      case 'damage':
        this.damageMultiplier *= 1.12;
        break;
      case 'fireRate':
        this.fireRateMultiplier *= 1.1;
        break;
      case 'health':
        this.maxHealthBonus += 20;
        healAmount = 25;
        break;
      case 'speed':
        this.speedMultiplier *= 1.08;
        break;
      case 'crit':
        this.critChanceBonus += 0.05;
        break;
      case 'reload':
        this.reloadSpeedMultiplier *= 1.12;
        break;
      default:
        break;
    }

    return { healAmount };
  }

  getMaxHealth() {
    return PLAYER.maxHealth + this.maxHealthBonus + this.metaMaxHealthBonus;
  }

  getMoveSpeed() {
    return PLAYER.speed * this.speedMultiplier * this.metaSpeedMultiplier;
  }

  getTotalDamageMultiplier() {
    return this.damageMultiplier * this.metaDamageMultiplier;
  }

  getDamageReduction() {
    return this.metaDamageReduction;
  }
}
