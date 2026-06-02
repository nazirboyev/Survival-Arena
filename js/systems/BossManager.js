import { BOSS } from '../config/bossConfig.js';
import { Boss } from '../entities/Boss.js';
import { RewardChest } from '../entities/RewardChest.js';
import { WORLD } from '../utils/constants.js';

export class BossManager {
  constructor() {
    /** @type {Boss|null} */
    this.boss = null;
    /** @type {import('../entities/BossProjectile.js').BossProjectile[]} */
    this.projectiles = [];
    /** @type {RewardChest|null} */
    this.chest = null;

    /** @type {'idle'|'intro'|'fight'|'chest'} */
    this.phase = 'idle';
    this.introTimer = 0;
    this.screenShake = 0;
    this.deathFlash = 0;
    this._deathHandled = false;
  }

  reset() {
    this.boss = null;
    this.projectiles = [];
    this.chest = null;
    this.phase = 'idle';
    this.introTimer = 0;
    this.screenShake = 0;
    this.deathFlash = 0;
    this._deathHandled = false;
  }

  static isBossWave(wave) {
    return wave > 0 && wave % BOSS.waveInterval === 0;
  }

  isActive() {
    return this.phase !== 'idle';
  }

  blocksSpawning() {
    return this.phase === 'intro' || this.phase === 'fight';
  }

  blocksWaveTimer() {
    return this.phase === 'intro' || this.phase === 'fight';
  }

  getTier(wave) {
    return Math.max(1, Math.floor(wave / BOSS.waveInterval));
  }

  /**
   * @param {number} wave
   * @param {{ x: number, y: number }} player
   * @param {import('./SafeZoneSystem.js').SafeZoneSystem} safeZone
   */
  startEncounter(wave, player, safeZone) {
    const tier = this.getTier(wave);
    const pos = safeZone.randomSpawnNearEdge(player.x, player.y, 520);
    this.boss = new Boss(pos.x, pos.y, tier, wave);
    this.projectiles = [];
    this.chest = null;
    this.phase = 'intro';
    this.introTimer = BOSS.introDuration;
    this.screenShake = 0.8;
    this._deathHandled = false;
  }

  /**
   * @returns {import('./BossManager.js').BossEvent|null}
   */
  update(dt, player) {
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 2.2);
    }
    if (this.deathFlash > 0) {
      this.deathFlash = Math.max(0, this.deathFlash - dt * 1.2);
    }

    if (this.phase === 'idle') return null;

    if (this.phase === 'intro') {
      this.introTimer -= dt;
      if (this.boss) {
        this.boss.update(dt, player.x, player.y, this.projectiles);
      }
      if (this.introTimer <= 0) {
        this.phase = 'fight';
        return { event: 'intro_complete' };
      }
      return null;
    }

    if (this.phase === 'fight' && this.boss) {
      this.boss.update(dt, player.x, player.y, this.projectiles);

      for (const p of this.projectiles) {
        p.update(dt, WORLD.width, WORLD.height);
      }
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        if (!this.projectiles[i].active) this.projectiles.splice(i, 1);
      }

      if (this.boss.dying && !this._deathHandled && this.boss.deathTimer < 0.35) {
        this._deathHandled = true;
        const bx = this.boss.x;
        const by = this.boss.y;
        const tier = this.boss.tier;
        this.chest = new RewardChest(bx, by, tier);
        this.boss = null;
        this.phase = 'chest';
        this.deathFlash = 1;
        this.screenShake = 1.2;
        return { event: 'boss_killed', x: bx, y: by, tier };
      }

      if (!this.boss?.active && !this.chest) {
        this.phase = 'idle';
      }
      return null;
    }

    if (this.phase === 'chest' && this.chest) {
      const result = this.chest.update(dt, player);
      if (result === 'collected') {
        const rewards = {
          xp: this.chest.xpReward,
          coins: this.chest.coinReward,
          x: this.chest.x,
          y: this.chest.y,
        };
        this.chest = null;
        this.phase = 'idle';
        this.projectiles = [];
        return { event: 'chest_collected', rewards };
      }
      if (!this.chest.active) {
        this.chest = null;
        this.phase = 'idle';
      }
    }

    return null;
  }

  getShakeOffset() {
    if (this.screenShake <= 0) return { x: 0, y: 0 };
    const s = this.screenShake * 10;
    return {
      x: (Math.random() - 0.5) * s,
      y: (Math.random() - 0.5) * s,
    };
  }
}

/**
 * @typedef {Object} BossEvent
 * @property {'intro_complete'|'boss_killed'|'chest_collected'} event
 */
