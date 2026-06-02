export class Weapon {
  /**
   * @param {import('../config/weaponTypes.js').WeaponTypeConfig} config
   */
  constructor(config) {
    this.config = config;
    this.ammoInMag = config.magazineSize;
    this.reserveAmmo = config.reserveAmmo;
    this.fireTimer = 0;
    this.reloadTimer = 0;
    this._reloadDuration = config.reloadTime;
    this.isReloading = false;
    this.reloadProgress = 0;
  }

  reset() {
    this.ammoInMag = this.config.magazineSize;
    this.reserveAmmo = this.config.reserveAmmo;
    this.fireTimer = 0;
    this.reloadTimer = 0;
    this._reloadDuration = this.config.reloadTime;
    this.isReloading = false;
    this.reloadProgress = 0;
  }

  canFire() {
    return !this.isReloading && this.ammoInMag > 0 && this.fireTimer <= 0;
  }

  needsReload() {
    return this.ammoInMag <= 0 && this.reserveAmmo > 0;
  }

  canReload() {
    if (this.isReloading) return false;
    if (this.ammoInMag >= this.config.magazineSize) return false;
    return this.reserveAmmo > 0;
  }

  /**
   * @param {import('../progression/PlayerStats.js').PlayerStats} stats
   */
  startReload(stats) {
    if (!this.canReload()) return false;

    this.isReloading = true;
    this._reloadDuration = this._getEffectiveReloadTime(stats);
    this.reloadTimer = this._reloadDuration;
    this.reloadProgress = 0;
    return true;
  }

  cancelReload() {
    this.isReloading = false;
    this.reloadTimer = 0;
    this.reloadProgress = 0;
  }

  /**
   * @param {import('../progression/PlayerStats.js').PlayerStats} stats
   */
  update(dt, stats) {
    if (this.isReloading) {
      this.reloadTimer -= dt;
      this.reloadProgress =
        1 - Math.max(0, this.reloadTimer) / Math.max(0.001, this._reloadDuration);
      if (this.reloadTimer <= 0) {
        this._finishReload();
      }
    }
    this.fireTimer = Math.max(0, this.fireTimer - dt);
  }

  _finishReload() {
    const needed = this.config.magazineSize - this.ammoInMag;
    const loaded = Math.min(needed, this.reserveAmmo);
    this.ammoInMag += loaded;
    this.reserveAmmo -= loaded;
    this.isReloading = false;
    this.reloadTimer = 0;
    this.reloadProgress = 1;
  }

  /**
   * @param {import('../progression/PlayerStats.js').PlayerStats} stats
   */
  consumeFireCooldown(stats) {
    this.fireTimer = this._getEffectiveFireRate(stats);
    this.ammoInMag = Math.max(0, this.ammoInMag - 1);
  }

  _getEffectiveFireRate(stats) {
    return this.config.fireRate / stats.fireRateMultiplier;
  }

  _getEffectiveReloadTime(stats) {
    return this.config.reloadTime / stats.reloadSpeedMultiplier;
  }
}
