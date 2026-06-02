import { WORLD, SAFE_ZONE } from '../utils/constants.js';
import { easeInOutCubic, lerp, randomRange } from '../utils/math.js';

export class SafeZoneSystem {
  constructor() {
    this.centerX = WORLD.width / 2;
    this.centerY = WORLD.height / 2;
    this.phase = 0;

    const initial = Math.min(WORLD.width, WORLD.height) * SAFE_ZONE.initialRadiusRatio;
    this.currentRadius = initial;
    this.targetRadius = initial;
    this.displayRadius = initial;

    this._shrinkFromRadius = initial;
    this.isShrinking = false;
    this.shrinkProgress = 0;

    this.shrinkTimer = SAFE_ZONE.shrinkInterval;
    this.outsidePulse = 0;
    this.warningPulse = 0;
  }

  reset() {
    const initial = Math.min(WORLD.width, WORLD.height) * SAFE_ZONE.initialRadiusRatio;
    this.phase = 0;
    this.currentRadius = initial;
    this.targetRadius = initial;
    this.displayRadius = initial;
    this._shrinkFromRadius = initial;
    this.isShrinking = false;
    this.shrinkProgress = 0;
    this.shrinkTimer = SAFE_ZONE.shrinkInterval;
    this.outsidePulse = 0;
    this.warningPulse = 0;
  }

  update(dt) {
    if (this.isShrinking) {
      this.shrinkProgress += dt / SAFE_ZONE.shrinkDuration;
      const t = easeInOutCubic(Math.min(1, this.shrinkProgress));
      this.currentRadius = lerp(this._shrinkFromRadius, this.targetRadius, t);
      this.displayRadius = this.currentRadius;

      if (this.shrinkProgress >= 1) {
        this.isShrinking = false;
        this.currentRadius = this.targetRadius;
        this.displayRadius = this.targetRadius;
      }
    } else {
      this.displayRadius = lerp(this.displayRadius, this.currentRadius, 1 - Math.exp(-8 * dt));
      this.shrinkTimer -= dt;
      if (this.shrinkTimer <= 0) {
        this._beginShrink();
      }
    }

    this.warningPulse += dt * (this.isWarning() ? 4.5 : 1.2);
    this.outsidePulse += dt * 3;
  }

  _beginShrink() {
    this.phase++;
    this._shrinkFromRadius = this.currentRadius;
    this.targetRadius = Math.max(
      SAFE_ZONE.minRadius,
      this.currentRadius * SAFE_ZONE.shrinkFactor
    );

    if (this.targetRadius >= this.currentRadius - 1) {
      this.targetRadius = Math.max(SAFE_ZONE.minRadius, this.currentRadius - 120);
    }

    this.isShrinking = true;
    this.shrinkProgress = 0;
    this.shrinkTimer = SAFE_ZONE.shrinkInterval;
  }

  isInside(x, y, margin = 0) {
    const dx = x - this.centerX;
    const dy = y - this.centerY;
    const r = this.currentRadius - margin;
    return dx * dx + dy * dy <= r * r;
  }

  getDistanceOutside(x, y) {
    const dx = x - this.centerX;
    const dy = y - this.centerY;
    const dist = Math.hypot(dx, dy);
    return Math.max(0, dist - this.currentRadius);
  }

  getDamagePerSecond(x, y) {
    const outside = this.getDistanceOutside(x, y);
    if (outside <= 0) return 0;
    return (
      SAFE_ZONE.baseDamagePerSecond +
      this.phase * SAFE_ZONE.phaseDamageBonus +
      outside * SAFE_ZONE.damagePerUnitOutside
    );
  }

  isWarning() {
    return !this.isShrinking && this.shrinkTimer <= SAFE_ZONE.warningSeconds;
  }

  getShrinkTimeRemaining() {
    return Math.max(0, this.shrinkTimer);
  }

  getShrinkProgress01() {
    if (this.isShrinking) return 1 - this.shrinkProgress;
    return 1 - this.shrinkTimer / SAFE_ZONE.shrinkInterval;
  }

  /**
   * Random point inside the safe zone ring (near edge of circle).
   */
  randomSpawnNearEdge(playerX, playerY, minPlayerDist = 380) {
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = this.currentRadius * randomRange(0.72, 0.95);
      const x = this.centerX + Math.cos(angle) * dist;
      const y = this.centerY + Math.sin(angle) * dist;

      if (
        x > 40 &&
        y > 40 &&
        x < WORLD.width - 40 &&
        y < WORLD.height - 40 &&
        Math.hypot(x - playerX, y - playerY) >= minPlayerDist
      ) {
        return { x, y };
      }
    }
    return this.randomSpawnInside(playerX, playerY, minPlayerDist);
  }

  randomSpawnInside(playerX, playerY, minPlayerDist = 380) {
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * this.currentRadius * 0.85;
      const x = this.centerX + Math.cos(angle) * dist;
      const y = this.centerY + Math.sin(angle) * dist;
      if (Math.hypot(x - playerX, y - playerY) >= minPlayerDist) {
        return { x, y };
      }
    }
    return { x: this.centerX, y: this.centerY };
  }
}
