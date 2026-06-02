import { PLAYER, WORLD } from '../utils/constants.js';
import { clampToWorld } from '../utils/math.js';
import { WeaponInventory } from '../weapons/WeaponInventory.js';
import { WeaponController } from '../weapons/WeaponController.js';
import { PlayerStats } from '../progression/PlayerStats.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = PLAYER.radius;
    this.maxHealth = PLAYER.maxHealth;
    this.health = PLAYER.maxHealth;
    this.angle = 0;
    this.invulnTimer = 0;
    this.active = true;

    this.stats = new PlayerStats();
    this.recoilX = 0;
    this.recoilY = 0;
    this.reloadTilt = 0;

    this.weaponInventory = new WeaponInventory();
    this.weaponController = new WeaponController(this.weaponInventory);
  }

  /**
   * @param {import('../progression/MetaBonuses.js').MetaBonuses} meta
   */
  applyMeta(meta) {
    this.stats.applyMeta(meta);
    this.weaponInventory.configure(meta.unlockedWeapons, meta.ammoReserveMultiplier);
    this.syncDerivedStats();
    this.health = this.maxHealth;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.stats.reset();
    this.maxHealth = this.stats.getMaxHealth();
    this.health = this.maxHealth;
    this.invulnTimer = 0;
    this.active = true;
    this.angle = 0;
    this.recoilX = 0;
    this.recoilY = 0;
    this.reloadTilt = 0;
    this.weaponInventory.reset();
  }

  syncDerivedStats() {
    this.maxHealth = this.stats.getMaxHealth();
    this.health = Math.min(this.health, this.maxHealth);
  }

  /**
   * @param {number} amount
   */
  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  getMuzzlePosition() {
    const weapon = this.weaponInventory.getCurrent().config;
    const dist = this.radius + weapon.gunLength * 0.85;
    return {
      x: this.x + Math.cos(this.angle) * dist,
      y: this.y + Math.sin(this.angle) * dist,
    };
  }

  applyRecoil(strength, angle) {
    this.recoilX -= Math.cos(angle) * strength;
    this.recoilY -= Math.sin(angle) * strength;
  }

  canTakeDamage() {
    return this.invulnTimer <= 0 && this.active;
  }

  takeDamage(amount) {
    if (!this.canTakeDamage()) return false;
    const reduced = amount * (1 - this.stats.getDamageReduction());
    this.health = Math.max(0, this.health - reduced);
    this.invulnTimer = PLAYER.invulnerabilityDuration;
    if (this.health <= 0) {
      this.active = false;
    }
    return true;
  }

  /** Storm damage — ignores invulnerability frames. */
  applyZoneDamage(amount) {
    if (!this.active || amount <= 0) return false;
    this.health = Math.max(0, this.health - amount);
    if (this.health <= 0) {
      this.active = false;
    }
    return true;
  }

  update(dt, input, bullets) {
    if (!this.active) return;

    const speed = this.stats.getMoveSpeed();
    const move = input.getMovementVector();
    this.x += move.x * speed * dt;
    this.y += move.y * speed * dt;

    this.recoilX *= Math.exp(-12 * dt);
    this.recoilY *= Math.exp(-12 * dt);
    this.x += this.recoilX * dt;
    this.y += this.recoilY * dt;

    const clamped = clampToWorld(this.x, this.y, this.radius, WORLD.width, WORLD.height);
    this.x = clamped.x;
    this.y = clamped.y;

    this.angle = Math.atan2(
      input.mouse.worldY - this.y,
      input.mouse.worldX - this.x
    );

    this.invulnTimer -= dt;

    const weapon = this.weaponInventory.getCurrent();
    const targetTilt = weapon.isReloading ? 0.55 : 0;
    this.reloadTilt += (targetTilt - this.reloadTilt) * Math.min(1, dt * 14);

    this.weaponController.update(dt, this, input, bullets);
    this.weaponController.updateEffects(dt);
  }

  draw(ctx, gameTime) {
    if (!this.active) return;

    const flash = this.invulnTimer > 0 && Math.floor(gameTime * 20) % 2 === 0;
    const weapon = this.weaponInventory.getCurrent().config;
    const switchKick = this.weaponInventory.switchAnim * 0.15;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (!flash) {
      const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius * 2.4);
      aura.addColorStop(0, 'rgba(52, 152, 219, 0.25)');
      aura.addColorStop(1, 'rgba(52, 152, 219, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = PLAYER.color;
      ctx.shadowBlur = 20;
      ctx.fillStyle = PLAYER.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = PLAYER.outline;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.rotate(this.reloadTilt + switchKick);
      ctx.fillStyle = weapon.gunColor;
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1.5;
      const gl = weapon.gunLength;
      const gw = weapon.gunWidth;
      ctx.fillRect(this.radius - 2, -gw / 2, gl, gw);
      ctx.strokeRect(this.radius - 2, -gw / 2, gl, gw);
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(this.radius + gl * 0.55, -gw * 0.35, gl * 0.35, gw * 0.7);
      ctx.restore();
    }

    ctx.restore();
  }

  getHealthPercent() {
    return this.health / this.maxHealth;
  }
}
