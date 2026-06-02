import { SHOP_ITEMS, CONSUMABLE_ITEMS, getUpgradeCost } from '../config/shopCatalog.js';

export class ShopService {
  /**
   * @param {import('../persistence/PlayerProfile.js').PlayerProfile} profile
   */
  constructor(profile) {
    this.profile = profile;
  }

  getBankCoins() {
    return this.profile.coins;
  }

  /**
   * @param {import('../config/shopCatalog.js').ShopItemDef} item
   */
  getItemState(item) {
    const level = this.profile.getUpgradeLevel(item.id);
    const maxed = level >= item.maxLevel;
    const cost = maxed ? null : getUpgradeCost(item, level);
    const canAfford = cost !== null && this.profile.coins >= cost;

    return { level, maxed, cost, canAfford };
  }

  /**
   * @param {import('../config/shopCatalog.js').ShopItemDef} item
   * @returns {{ success: boolean, message: string }}
   */
  purchaseUpgrade(item) {
    const state = this.getItemState(item);
    if (state.maxed) {
      return { success: false, message: 'Already maxed out' };
    }
    if (state.cost === null) {
      return { success: false, message: 'Unavailable' };
    }
    if (this.profile.coins < state.cost) {
      return { success: false, message: 'Not enough coins' };
    }

    this.profile.coins -= state.cost;
    this.profile.applyPurchase(item);
    return { success: true, message: 'Purchased!' };
  }

  /**
   * @param {string} id
   * @param {number} sessionCoins
   * @param {import('../entities/Player.js').Player} player
   */
  purchaseConsumable(id, sessionCoins, player) {
    const item = CONSUMABLE_ITEMS.find((c) => c.id === id);
    if (!item) return { success: false, message: 'Unknown item', cost: 0 };

    if (sessionCoins < item.cost) {
      return { success: false, message: 'Not enough run coins', cost: item.cost };
    }

    if (id === 'heal_now') {
      const heal = player.maxHealth * 0.5;
      player.heal(heal);
    } else if (id === 'ammo_refill') {
      for (const weapon of player.weaponInventory.weapons) {
        weapon.ammoInMag = weapon.config.magazineSize;
        weapon.reserveAmmo = Math.round(
          weapon.config.reserveAmmo * player.weaponInventory.ammoReserveMultiplier
        );
        weapon.cancelReload();
      }
    }

    return { success: true, message: 'Applied!', cost: item.cost };
  }
}
