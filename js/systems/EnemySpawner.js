import { ZOMBIE_TYPE_IDS, ZOMBIE_TYPES } from '../config/zombieTypes.js';
import { SPAWNER } from '../utils/constants.js';

export class EnemySpawner {
  /**
   * @param {import('./WaveManager.js').WaveManager} waveManager
   * @param {import('../entities/ZombieFactory.js').ZombieFactory} factory
   */
  constructor(waveManager, factory) {
    this.waveManager = waveManager;
    this.factory = factory;
    /** @type {Record<string, number>} */
    this.timers = {};
    for (const id of ZOMBIE_TYPE_IDS) {
      this.timers[id] = 0;
    }
    this.burstCooldown = 0;
  }

  reset() {
    for (const id of ZOMBIE_TYPE_IDS) {
      this.timers[id] = 0;
    }
    this.burstCooldown = 0;
  }

  /**
   * @param {number} dt
   * @param {import('../entities/Zombie.js').Zombie[]} enemies
   * @param {{ x: number, y: number }} player
   * @param {(zombie: import('../entities/Zombie.js').Zombie) => void} onSpawn
   */
  update(dt, enemies, player, safeZone, onSpawn) {
    if (this.burstCooldown > 0) {
      this.burstCooldown -= dt;
      return;
    }

    const wave = this.waveManager.wave;
    const difficulty = this.waveManager.getDifficultyMultiplier();

    for (const typeId of ZOMBIE_TYPE_IDS) {
      const config = ZOMBIE_TYPES[typeId];
      if (wave < config.waveUnlock) continue;

      const interval = this._getSpawnInterval(typeId, wave);
      this.timers[typeId] += dt;

      while (this.timers[typeId] >= interval && enemies.length < SPAWNER.maxEnemies) {
        this.timers[typeId] -= interval;
        if (Math.random() <= this._getSpawnChance(typeId, wave)) {
          const pos = this._spawnPosition(safeZone, player.x, player.y);
          onSpawn(this.factory.create(typeId, pos.x, pos.y, wave, difficulty));
        }
      }
    }
  }

  /** Called when a new wave begins — spawn an opening burst. */
  spawnWaveBurst(player, enemies, safeZone, onSpawn) {
    const wave = this.waveManager.wave;
    const difficulty = this.waveManager.getDifficultyMultiplier();
    const count = Math.min(
      SPAWNER.maxEnemies - enemies.length,
      SPAWNER.waveBurstBase + Math.floor(wave * SPAWNER.waveBurstScale)
    );

    for (let i = 0; i < count; i++) {
      const typeId = this._pickBurstType(wave);
      const pos = this._spawnPosition(safeZone, player.x, player.y);
      onSpawn(this.factory.create(typeId, pos.x, pos.y, wave, difficulty));
    }

    this.burstCooldown = 2.5;
  }

  _pickBurstType(wave) {
    const weights = ZOMBIE_TYPE_IDS.filter((id) => wave >= ZOMBIE_TYPES[id].waveUnlock).map(
      (id) => ({ id, w: this._getSpawnChance(id, wave) })
    );
    const total = weights.reduce((s, e) => s + e.w, 0);
    let roll = Math.random() * total;
    for (const { id, w } of weights) {
      roll -= w;
      if (roll <= 0) return id;
    }
    return 'walker';
  }

  _getSpawnInterval(typeId, wave) {
    const config = ZOMBIE_TYPES[typeId];
    const waveFactor = Math.pow(SPAWNER.intervalWaveFactor, wave - 1);
    return Math.max(
      SPAWNER.minTypeInterval,
      config.baseSpawnInterval * waveFactor
    );
  }

  _getSpawnChance(typeId, wave) {
    switch (typeId) {
      case 'walker':
        return Math.max(0.35, 0.82 - wave * 0.018);
      case 'fast':
        return wave < 2 ? 0 : Math.min(0.75, 0.12 + wave * 0.028);
      case 'tank':
        return wave < 3 ? 0 : Math.min(0.55, 0.04 + (wave - 2) * 0.022);
      default:
        return 0.5;
    }
  }

  _spawnPosition(safeZone, playerX, playerY) {
    if (!safeZone) {
      return { x: playerX + 400, y: playerY };
    }
    return safeZone.randomSpawnNearEdge(playerX, playerY, SPAWNER.minSpawnDistance);
  }
}
