import { SHOP_ITEMS } from '../config/shopCatalog.js';

const DEFAULT_PROFILE = {
  version: 1,
  coins: 0,
  upgrades: {
    health: 0,
    armor: 0,
    ammo: 0,
    damage: 0,
    speed: 0,
  },
  unlockedWeapons: ['pistol'],
  achievements: [],
  claimedAchievements: [],
  stats: {
    totalKills: 0,
    totalRuns: 0,
    bestWave: 0,
    bestScore: 0,
    highestLevel: 0,
    totalCoinsEarned: 0,
    totalPlayTime: 0,
    bossesDefeated: 0,
  },
};

export class PlayerProfile {
  constructor(data = null) {
    const base = JSON.parse(JSON.stringify(DEFAULT_PROFILE));
    if (data) {
      this.coins = data.coins ?? base.coins;
      this.upgrades = { ...base.upgrades, ...data.upgrades };
      this.unlockedWeapons = [...(data.unlockedWeapons ?? base.unlockedWeapons)];
      this.stats = { ...base.stats, ...data.stats };
      this.achievements = [...(data.achievements ?? base.achievements)];
      this.claimedAchievements = [...(data.claimedAchievements ?? base.claimedAchievements)];
      this.version = data.version ?? base.version;
    } else {
      this.coins = base.coins;
      this.upgrades = { ...base.upgrades };
      this.unlockedWeapons = [...base.unlockedWeapons];
      this.stats = { ...base.stats };
      this.achievements = [...base.achievements];
      this.claimedAchievements = [...base.claimedAchievements];
      this.version = base.version;
    }

    if (!this.unlockedWeapons.includes('pistol')) {
      this.unlockedWeapons.unshift('pistol');
    }
    if (!this.achievements) {
      this.achievements = [];
    }
    if (!this.claimedAchievements) {
      this.claimedAchievements = [];
    }
  }

  static createDefault() {
    return new PlayerProfile();
  }

  toJSON() {
    return {
      version: this.version,
      coins: this.coins,
      upgrades: { ...this.upgrades },
      unlockedWeapons: [...this.unlockedWeapons],
      stats: { ...this.stats },
      achievements: [...this.achievements],
      claimedAchievements: [...this.claimedAchievements],
    };
  }

  getUpgradeLevel(id) {
    if (id.startsWith('weapon_')) {
      const weaponId = id.replace('weapon_', '');
      return this.unlockedWeapons.includes(weaponId) ? 1 : 0;
    }
    return this.upgrades[id] ?? 0;
  }

  isWeaponUnlocked(weaponId) {
    return this.unlockedWeapons.includes(weaponId);
  }

  /**
   * @param {import('../config/shopCatalog.js').ShopItemDef} item
   */
  canPurchase(item) {
    const level = this.getUpgradeLevel(item.id);
    return level < item.maxLevel;
  }

  /**
   * @param {import('../config/shopCatalog.js').ShopItemDef} item
   * @param {number} cost
   */
  applyPurchase(item) {
    if (item.category === 'weapon' && item.weaponId) {
      if (!this.unlockedWeapons.includes(item.weaponId)) {
        this.unlockedWeapons.push(item.weaponId);
      }
      return;
    }
    this.upgrades[item.id] = (this.upgrades[item.id] ?? 0) + 1;
  }

  /** @returns {import('../progression/MetaBonuses.js').MetaBonuses} */
  getMetaBonuses() {
    return {
      maxHealthBonus: this.upgrades.health * 15,
      damageReduction: Math.min(0.4, this.upgrades.armor * 0.04),
      ammoReserveMultiplier: 1 + this.upgrades.ammo * 0.2,
      damageMultiplier: 1 + this.upgrades.damage * 0.06,
      speedMultiplier: 1 + this.upgrades.speed * 0.05,
      unlockedWeapons: [...this.unlockedWeapons],
    };
  }
}
