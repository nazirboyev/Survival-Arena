import { UPGRADE_DEFINITIONS, UPGRADE_IDS } from '../config/upgradeTypes.js';

export class UpgradePicker {
  /**
   * @param {import('./PlayerStats.js').PlayerStats} stats
   * @param {number} count
   */
  static pick(stats, count = 3) {
    const pool = [...UPGRADE_IDS];
    const choices = [];

    while (choices.length < count && pool.length > 0) {
      const index = Math.floor(Math.random() * pool.length);
      const id = pool.splice(index, 1)[0];
      const def = UPGRADE_DEFINITIONS.find((u) => u.id === id);
      if (!def) continue;

      const stacks = stats.getStackCount(id);
      choices.push({
        ...def,
        stacks: stacks + 1,
        tierLabel: stacks > 0 ? `Tier ${stacks + 1}` : 'New',
      });
    }

    return choices;
  }
}
