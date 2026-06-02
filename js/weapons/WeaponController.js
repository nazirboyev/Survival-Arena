import { randomRange } from '../utils/math.js';
import { Bullet } from '../entities/Bullet.js';
import { MuzzleFlash } from '../effects/MuzzleFlash.js';

export class WeaponController {
  /**
   * @param {import('./WeaponInventory.js').WeaponInventory} inventory
   */
  constructor(inventory) {
    this.inventory = inventory;
    /** @type {MuzzleFlash[]} */
    this.muzzleFlashes = [];
    this.lastFireTime = 0;
    /** @type {import('../vfx/VfxManager.js').VfxManager|null} */
    this.vfx = null;
  }

  /**
   * @param {import('../entities/Player.js').Player} player
   * @param {import('../core/InputManager.js').InputManager} input
   * @param {Bullet[]} bullets
   */
  update(dt, player, input, bullets) {
    const stats = player.stats;
    this.inventory.update(dt, stats);

    const switchIndex = input.consumeWeaponSwitch();
    if (switchIndex !== null) {
      this.inventory.switchTo(switchIndex);
    }

    const scrollDir = input.consumeWeaponScroll();
    if (scrollDir !== 0) {
      this.inventory.cycle(scrollDir);
    }

    if (input.consumeReload()) {
      this.inventory.getCurrent().startReload(stats);
    }

    const weapon = this.inventory.getCurrent();
    const wantsShoot = input.wantsToShoot();

    if (wantsShoot && weapon.needsReload() && !weapon.isReloading) {
      weapon.startReload(stats);
    }

    if (wantsShoot && weapon.canFire()) {
      this._fire(player, weapon, bullets);
    }
  }

  /**
   * @param {import('../entities/Player.js').Player} player
   * @param {import('./Weapon.js').Weapon} weapon
   * @param {Bullet[]} bullets
   */
  _fire(player, weapon, bullets) {
    const config = weapon.config;
    const stats = player.stats;
    const muzzle = player.getMuzzlePosition();
    const baseAngle = player.angle;

    weapon.consumeFireCooldown(stats);
    player.applyRecoil(config.recoil, baseAngle);
    this.lastFireTime = performance.now();

    const flashSize = config.id === 'shotgun' ? 1.4 : config.id === 'sniper' ? 1.2 : 1;
    this.muzzleFlashes.push(
      new MuzzleFlash(muzzle.x, muzzle.y, baseAngle, config.muzzleColor, flashSize)
    );
    this.vfx?.onMuzzle(muzzle.x, muzzle.y, config.muzzleColor);
    this.vfx?.screenShake.add(config.id === 'shotgun' ? 0.06 : config.id === 'sniper' ? 0.1 : 0.03, 0.05);

    const critChance = Math.min(0.75, config.critChance + stats.critChanceBonus);

    for (let i = 0; i < config.pellets; i++) {
      const spread =
        config.pellets > 1
          ? randomRange(-config.spread, config.spread)
          : randomRange(-config.spread * 0.5, config.spread * 0.5);
      const angle = baseAngle + spread;
      const isCrit = Math.random() < critChance;
      const baseDamage = config.damage * stats.getTotalDamageMultiplier();
      const damage = isCrit
        ? Math.round(baseDamage * config.critMultiplier)
        : Math.round(baseDamage);

      bullets.push(
        new Bullet({
          x: muzzle.x,
          y: muzzle.y,
          angle,
          speed: config.bulletSpeed,
          damage,
          radius: config.bulletRadius,
          lifetime: config.bulletLifetime,
          color: isCrit ? '#fff59d' : config.bulletColor,
          trailColor: isCrit ? '#ffd54f' : config.trailColor,
          isCrit,
          weaponId: config.id,
        })
      );
    }
  }

  updateEffects(dt) {
    for (const flash of this.muzzleFlashes) {
      flash.update(dt);
    }
    for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
      if (!this.muzzleFlashes[i].active) {
        this.muzzleFlashes.splice(i, 1);
      }
    }
  }

  drawEffects(ctx) {
    for (const flash of this.muzzleFlashes) {
      flash.draw(ctx);
    }
  }
}
