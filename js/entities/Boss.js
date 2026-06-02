import { BOSS } from '../config/bossConfig.js';
import { clampToWorld } from '../utils/math.js';
import { WORLD } from '../utils/constants.js';
import { BossProjectile } from './BossProjectile.js';

export class Boss {
  constructor(x, y, tier, wave) {
    this.typeId = 'boss';
    this.isBoss = true;
    this.x = x;
    this.y = y;
    this.tier = tier;
    this.wave = wave;
    this.radius = BOSS.radius;
    this.displayName = `${BOSS.name} — Tier ${tier}`;

    this.maxHealth = BOSS.baseHealth + tier * BOSS.healthPerTier;
    this.health = this.maxHealth;
    this.damage = BOSS.contactDamage + tier * 4;
    this.scoreValue = BOSS.scoreValue + tier * 100;

    this.active = true;
    this.dying = false;
    this.deathTimer = 0;
    this.hitFlash = 0;
    this.introScale = 0.3;
    this.introDone = false;

    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.state = 'intro';
    this.stateTimer = 0;
    this.attackCooldown = 1.5;
    this.attackIndex = 0;
    this.chargeDir = { x: 1, y: 0 };
    this.pulse = 0;

    this.aoeX = 0;
    this.aoeY = 0;
    this.aoeRadius = 0;
    this.aoeDealt = false;
    this.aoeSlam = false;
  }

  get xpReward() {
    return BOSS.rewardXp + this.tier * BOSS.rewardXpPerTier;
  }

  get coinReward() {
    return BOSS.rewardCoins + this.tier * BOSS.rewardCoinsPerTier;
  }

  takeDamage(amount) {
    if (!this.active || this.dying || this.state === 'intro') return false;
    this.health -= amount;
    this.hitFlash = 0.12;
    if (this.health <= 0) {
      this.dying = true;
      this.deathTimer = 0.5;
      this.state = 'dead';
      return true;
    }
    return false;
  }

  isAlive() {
    return this.active && !this.dying && this.state !== 'intro';
  }

  isVulnerable() {
    return this.active && !this.dying;
  }

  /**
   * @param {import('./BossProjectile.js').BossProjectile[]} outProjectiles
   */
  update(dt, playerX, playerY, outProjectiles) {
    if (!this.active) return;

    this.pulse += dt * 4;
    this.hitFlash -= dt;

    if (this.dying) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.active = false;
      return;
    }

    if (this.state === 'intro') {
      this.introScale += (1 - this.introScale) * Math.min(1, dt * 3);
      if (this.introScale > 0.98) {
        this.introScale = 1;
        this.introDone = true;
        this.state = 'chase';
      }
      return;
    }

    this.angle = Math.atan2(playerY - this.y, playerX - this.x);
    this.stateTimer -= dt;
    this.attackCooldown -= dt;

    switch (this.state) {
      case 'chase':
        this._chase(dt, playerX, playerY);
        if (this.attackCooldown <= 0) this._startNextAttack(playerX, playerY);
        break;
      case 'charge_windup':
        this.vx *= 0.9;
        this.vy *= 0.9;
        if (this.stateTimer <= 0) this._startCharge();
        break;
      case 'charge':
        this.x += this.chargeDir.x * BOSS.chargeSpeed * dt;
        this.y += this.chargeDir.y * BOSS.chargeSpeed * dt;
        if (this.stateTimer <= 0) this.state = 'chase';
        break;
      case 'projectile_windup':
        this.vx *= 0.85;
        this.vy *= 0.85;
        if (this.stateTimer <= 0) this._fireProjectiles(playerX, playerY, outProjectiles);
        break;
      case 'aoe_windup':
        this.vx *= 0.85;
        this.vy *= 0.85;
        if (this.stateTimer <= 0) {
          this.state = 'aoe_active';
          this.stateTimer = BOSS.aoeActive;
          this.aoeDealt = false;
          this.aoeSlam = true;
        }
        break;
      case 'aoe_active':
        this.aoeRadius = BOSS.aoeRadius * (1 - this.stateTimer / BOSS.aoeActive);
        if (this.stateTimer <= 0) {
          this.state = 'chase';
          this.attackCooldown = BOSS.attackCooldownMin;
        }
        break;
      default:
        this.state = 'chase';
    }

    const clamped = clampToWorld(this.x, this.y, this.radius, WORLD.width, WORLD.height);
    this.x = clamped.x;
    this.y = clamped.y;
  }

  _chase(dt, px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = BOSS.chaseSpeed * (1 + this.tier * 0.05);
    this.vx += ((dx / dist) * speed - this.vx) * Math.min(1, dt * 6);
    this.vy += ((dy / dist) * speed - this.vy) * Math.min(1, dt * 6);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  _startNextAttack(px, py) {
    const attacks = ['charge', 'projectile', 'aoe'];
    const pick = attacks[this.attackIndex % attacks.length];
    this.attackIndex++;

    if (pick === 'charge') {
      const dx = px - this.x;
      const dy = py - this.y;
      const len = Math.hypot(dx, dy) || 1;
      this.chargeDir = { x: dx / len, y: dy / len };
      this.state = 'charge_windup';
      this.stateTimer = BOSS.chargeWindup;
    } else if (pick === 'projectile') {
      this.state = 'projectile_windup';
      this.stateTimer = BOSS.projectileWindup;
    } else {
      this.aoeX = px;
      this.aoeY = py;
      this.aoeRadius = BOSS.aoeRadius;
      this.state = 'aoe_windup';
      this.stateTimer = BOSS.aoeWindup;
    }
  }

  _startCharge() {
    this.state = 'charge';
    this.stateTimer = BOSS.chargeDuration;
    this.attackCooldown = BOSS.attackCooldownMax;
  }

  _fireProjectiles(px, py, outProjectiles) {
    const baseAngle = Math.atan2(py - this.y, px - this.x);
    const count = BOSS.projectileCount;
    const spread = BOSS.projectileSpread;

    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) - 0.5 : 0;
      const angle = baseAngle + t * spread;
      outProjectiles.push(
        new BossProjectile(
          this.x,
          this.y,
          angle,
          BOSS.projectileSpeed,
          BOSS.projectileDamage + this.tier * 3,
          BOSS.projectileRadius
        )
      );
    }

    this.state = 'chase';
    this.attackCooldown = BOSS.attackCooldownMin + Math.random();
  }

  isCharging() {
    return this.state === 'charge';
  }

  getChargeDamage() {
    return BOSS.chargeDamage + this.tier * 6;
  }

  consumeAoeSlam(px, py) {
    if (!this.aoeSlam) return false;
    this.aoeSlam = false;
    const dist = Math.hypot(px - this.aoeX, py - this.aoeY);
    return dist <= BOSS.aoeRadius;
  }

  getAoeDamage() {
    return BOSS.aoeDamage + this.tier * 8;
  }

  draw(ctx) {
    if (!this.active) return;

    const healthRatio = this.health / this.maxHealth;
    const scale = this.dying ? 1 + (1 - this.deathTimer / 0.5) * 0.3 : this.introScale;
    const flash = this.hitFlash > 0;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(scale, scale);
    ctx.rotate(this.angle);

    const pulse = 0.85 + Math.sin(this.pulse) * 0.15;

    if (this.state === 'charge_windup') {
      ctx.globalAlpha = 0.5 + Math.sin(this.pulse * 6) * 0.5;
    }

    ctx.shadowColor = '#6c0a0a';
    ctx.shadowBlur = 28;

    ctx.fillStyle = flash ? '#fff' : '#2d1b2e';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = flash ? '#ffc' : '#8e1a1a';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 60, 60, ${0.4 * pulse})`;
    ctx.beginPath();
    ctx.moveTo(this.radius * 0.5, -this.radius * 0.55);
    ctx.lineTo(this.radius * 0.9, -this.radius * 0.2);
    ctx.lineTo(this.radius * 0.55, this.radius * 0.35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffeb3b';
    ctx.shadowColor = '#f00';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(this.radius * 0.35, -8, 6, 0, Math.PI * 2);
    ctx.arc(this.radius * 0.35, 8, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (!this.dying && this.state !== 'intro') {
      const barW = this.radius * 2.4;
      const barH = 8;
      const barY = -this.radius - 18;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(this.x - barW / 2, this.y + barY, barW, barH);
      ctx.fillStyle = healthRatio > 0.3 ? '#e74c3c' : '#c0392b';
      ctx.fillRect(this.x - barW / 2, this.y + barY, barW * healthRatio, barH);
      ctx.strokeStyle = 'rgba(255,200,100,0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x - barW / 2, this.y + barY, barW, barH);
    }
  }

  drawAttackEffects(ctx) {
    if (this.state === 'aoe_windup' || this.state === 'aoe_active') {
      const alpha =
        this.state === 'aoe_windup'
          ? 0.15 + (1 - this.stateTimer / BOSS.aoeWindup) * 0.25
          : 0.45;
      const r =
        this.state === 'aoe_windup'
          ? BOSS.aoeRadius * (1 - this.stateTimer / BOSS.aoeWindup)
          : BOSS.aoeRadius;

      ctx.save();
      ctx.strokeStyle = `rgba(231, 76, 60, ${alpha + 0.2})`;
      ctx.fillStyle = `rgba(192, 57, 43, ${alpha * 0.35})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.aoeX, this.aoeY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (this.state === 'aoe_windup') {
        ctx.setLineDash([12, 8]);
        ctx.strokeStyle = `rgba(255, 200, 100, ${0.5 + Math.sin(this.pulse * 8) * 0.3})`;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    if (this.state === 'charge_windup') {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.atan2(this.chargeDir.y, this.chargeDir.x));
      ctx.strokeStyle = `rgba(255, 100, 80, ${0.4 + Math.sin(this.pulse * 10) * 0.4})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(this.radius, 0);
      ctx.lineTo(this.radius + 80, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
}
