import { WEAPON_ORDER, WEAPON_TYPES } from '../config/weaponTypes.js';
import { Weapon } from './Weapon.js';

export class WeaponInventory {
  constructor() {
    /** @type {Weapon[]} */
    this.weapons = WEAPON_ORDER.map((id) => new Weapon(WEAPON_TYPES[id]));
    this.currentIndex = 0;
    this.switchAnim = 0;
    /** @type {Set<string>} */
    this.unlockedIds = new Set(['pistol']);
    this.ammoReserveMultiplier = 1;
  }

  /**
   * @param {string[]} unlockedWeapons
   * @param {number} ammoReserveMultiplier
   */
  configure(unlockedWeapons, ammoReserveMultiplier = 1) {
    this.unlockedIds = new Set(unlockedWeapons);
    if (!this.unlockedIds.has('pistol')) this.unlockedIds.add('pistol');
    this.ammoReserveMultiplier = ammoReserveMultiplier;
    this._applyAmmoToAll();
    this._ensureCurrentUnlocked();
  }

  _applyAmmoToAll() {
    for (const weapon of this.weapons) {
      weapon.config = weapon.config;
      weapon.reserveAmmo = Math.round(weapon.config.reserveAmmo * this.ammoReserveMultiplier);
      if (weapon.ammoInMag > weapon.config.magazineSize) {
        weapon.ammoInMag = weapon.config.magazineSize;
      }
    }
  }

  _ensureCurrentUnlocked() {
    if (this.isUnlocked(WEAPON_ORDER[this.currentIndex])) return;
    const first = WEAPON_ORDER.findIndex((id) => this.isUnlocked(id));
    if (first >= 0) this.currentIndex = first;
  }

  isUnlocked(weaponId) {
    return this.unlockedIds.has(weaponId);
  }

  reset() {
    for (const weapon of this.weapons) {
      weapon.reset();
      weapon.reserveAmmo = Math.round(weapon.config.reserveAmmo * this.ammoReserveMultiplier);
    }
    this._ensureCurrentUnlocked();
    this.switchAnim = 0;
  }

  getCurrent() {
    return this.weapons[this.currentIndex];
  }

  getCurrentId() {
    return this.weapons[this.currentIndex].config.id;
  }

  switchTo(index) {
    if (index < 0 || index >= this.weapons.length) return false;
    const id = WEAPON_ORDER[index];
    if (!this.isUnlocked(id)) return false;
    if (index === this.currentIndex) return false;

    this.weapons[this.currentIndex].cancelReload();
    this.currentIndex = index;
    this.switchAnim = 1;
    return true;
  }

  cycle(direction) {
    const len = WEAPON_ORDER.length;
    for (let step = 1; step <= len; step++) {
      const next = (this.currentIndex + direction * step + len * 8) % len;
      if (this.isUnlocked(WEAPON_ORDER[next])) {
        return this.switchTo(next);
      }
    }
    return false;
  }

  update(dt, stats) {
    for (const weapon of this.weapons) {
      weapon.update(dt, stats);
    }
    if (this.switchAnim > 0) {
      this.switchAnim = Math.max(0, this.switchAnim - dt * 5);
    }
  }
}
