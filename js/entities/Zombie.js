import { clampToWorld } from '../utils/math.js';
import { WORLD } from '../utils/constants.js';

export class Zombie {
  /**
   * @param {number} x
   * @param {number} y
   * @param {import('../config/zombieTypes.js').ZombieTypeConfig} config
   * @param {number} wave
   * @param {number} difficultyMultiplier
   */
  constructor(x, y, config, wave, difficultyMultiplier) {
    this.typeId = config.id;
    this.displayName = config.name;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.wave = wave;

    const scale = difficultyMultiplier;
    this.radius = config.radius;
    this.speed = config.speed * (1 + (wave - 1) * 0.025);
    this.maxHealth = Math.round(config.maxHealth * scale);
    this.health = this.maxHealth;
    this.damage = Math.round(config.damage * scale);
    this.scoreValue = Math.round(config.score * scale);
    this.coinDrop = config.coins ?? 1;
    this.steering = config.steering;
    this.color = config.color;
    this.outline = config.outline;

    this.active = true;
    this.dying = false;
    this.rewarded = false;
    this.deathTimer = 0;
    this.hitFlash = 0;
  }

  takeDamage(amount) {
    if (!this.active || this.dying) return false;

    this.health -= amount;
    this.hitFlash = 0.1;

    if (this.health <= 0) {
      this.dying = true;
      this.deathTimer = 0.22;
      return true;
    }
    return false;
  }

  isAlive() {
    return this.active && !this.dying;
  }

  update(dt, playerX, playerY) {
    if (!this.active) return;

    if (this.dying) {
      this.deathTimer -= dt;
      this.vx *= 0.85;
      this.vy *= 0.85;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.deathTimer <= 0) this.active = false;
      return;
    }

    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const desiredVx = (dx / dist) * this.speed;
    const desiredVy = (dy / dist) * this.speed;

    const blend = 1 - Math.exp(-this.steering * dt);
    this.vx += (desiredVx - this.vx) * blend;
    this.vy += (desiredVy - this.vy) * blend;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    const clamped = clampToWorld(this.x, this.y, this.radius, WORLD.width, WORLD.height);
    this.x = clamped.x;
    this.y = clamped.y;

    this.hitFlash -= dt;
  }

  draw(ctx) {
    if (!this.active) return;

    const healthRatio = this.health / this.maxHealth;
    const alpha = this.dying ? Math.max(0, this.deathTimer / 0.22) : 1;
    const flash = this.hitFlash > 0;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.globalAlpha = alpha;

    if (this.dying) {
      ctx.scale(1 + (1 - alpha) * 0.35, 1 + (1 - alpha) * 0.35);
    }

    if (flash) {
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 16;
    } else {
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 8;
    }

    ctx.fillStyle = flash ? '#ffffff' : this.color;
    ctx.strokeStyle = this.outline;
    ctx.lineWidth = this.typeId === 'tank' ? 3 : 2;

    if (this.typeId === 'tank') {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.arc(-6, -4, this.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.typeId === 'fast') {
      ctx.beginPath();
      ctx.ellipse(0, 0, this.radius * 1.1, this.radius * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (!this.dying && healthRatio < 1) {
      const barW = this.radius * 2.2;
      const barH = this.typeId === 'tank' ? 5 : 4;
      const barY = -this.radius - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(-barW / 2, barY, barW, barH);
      ctx.fillStyle = healthRatio > 0.5 ? '#2ecc71' : '#e74c3c';
      ctx.fillRect(-barW / 2, barY, barW * healthRatio, barH);
    }

    ctx.restore();
  }
}
