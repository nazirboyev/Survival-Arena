import { ParticleSystem } from './ParticleSystem.js';
import { FloatingTextSystem } from './FloatingText.js';
import { ScreenShake } from './ScreenShake.js';
import { LightingSystem } from './LightingSystem.js';

export class VfxManager {
  constructor() {
    this.particles = new ParticleSystem();
    this.floatingText = new FloatingTextSystem();
    this.screenShake = new ScreenShake();
    this.lighting = new LightingSystem();
    this._shakeMult = 1;
    this._particlesOn = true;
    this._lightingOn = true;
    this._damageNumbersOn = true;
  }

  applySettings(settings) {
    if (!settings) return;
    this._shakeMult = settings.getShakeMultiplier();
    this._particlesOn = settings.particlesEnabled;
    this._lightingOn = settings.lightingEnabled;
    this._damageNumbersOn = settings.showDamageNumbers;
  }

  update(dt) {
    this.particles.update(dt);
    this.floatingText.update(dt);
    this.screenShake.update(dt);
    this.lighting.update(dt);
  }

  onHit(x, y, damage, isCrit, enemyColor) {
    if (this._particlesOn) this.particles.hitSparks(x, y, enemyColor, isCrit);
    if (this._damageNumbersOn) this.floatingText.damage(x, y, damage, isCrit);
    if (this._lightingOn) {
      this.lighting.addFlash(x, y, 50, isCrit ? '255, 220, 100' : '255, 255, 255', isCrit ? 0.9 : 0.5);
    }
    this.screenShake.add((isCrit ? 0.12 : 0.05) * this._shakeMult, 0.08);
  }

  onEnemyKill(x, y, color, typeId, isCrit) {
    this.particles.deathExplosion(x, y, color, typeId, isCrit);
    this.lighting.addFlash(x, y, typeId === 'tank' ? 140 : 90, this._rgbFromHex(color), 0.85);
    this.screenShake.add(typeId === 'tank' ? 0.35 : isCrit ? 0.22 : 0.14, 0.2);
  }

  onPlayerHit(x, y) {
    this.particles.burst(x, y, '#e74c3c', 10, {
      speedMin: 80,
      speedMax: 200,
      lifeMin: 0.2,
      lifeMax: 0.45,
      glow: true,
    });
    this.screenShake.add(0.25, 0.15);
    this.lighting.addFlash(x, y, 70, '231, 76, 60', 0.6);
  }

  onMuzzle(x, y, color) {
    this.particles.muzzleFlash(x, y, color);
    this.lighting.addFlash(x, y, 45, this._colorToRgb(color), 0.55);
  }

  onCoinSpawn(x, y) {
    this.particles.coinSparkle(x, y);
  }

  onCoinCollect(x, y, value) {
    this.particles.coinCollectBurst(x, y);
    this.floatingText.coins(x, y, value);
    this.screenShake.add(0.04, 0.06);
    this.lighting.addFlash(x, y, 40, '253, 203, 110', 0.7);
  }

  onXp(x, y, amount) {
    this.particles.xpBurst(x, y);
    this.floatingText.xp(x, y, amount);
  }

  onBossHit(x, y, isCrit) {
    this.particles.hitSparks(x, y, '#8e1a1a', isCrit);
    this.screenShake.add(0.1, 0.1);
    this.lighting.addFlash(x, y, 60, '255, 100, 80', 0.6);
  }

  onBossDeath(x, y) {
    this.particles.deathExplosion(x, y, '#8e1a1a', 'tank', true);
    this.particles.burst(x, y, '#fdcb6e', 24, {
      speedMin: 100,
      speedMax: 280,
      lifeMin: 0.4,
      lifeMax: 1,
      glow: true,
    });
    this.lighting.addFlash(x, y, 200, '253, 203, 110', 1);
    this.screenShake.add(1, 0.4);
  }

  getShakeOffset() {
    const o = this.screenShake.getOffset();
    return {
      x: o.x * this._shakeMult,
      y: o.y * this._shakeMult,
    };
  }

  drawLighting(ctx, camera, player) {
    if (this._lightingOn) this.lighting.draw(ctx, camera, player);
  }

  drawParticles(ctx) {
    if (this._particlesOn) this.particles.draw(ctx, true);
  }

  drawFloatingText(ctx) {
    this.floatingText.draw(ctx);
  }

  _rgbFromHex(hex) {
    const h = hex.replace('#', '');
    if (h.length < 6) return '200, 200, 200';
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  _colorToRgb(color) {
    if (color.startsWith('#')) return this._rgbFromHex(color);
    return '255, 200, 100';
  }
}
