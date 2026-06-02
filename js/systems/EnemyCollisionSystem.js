import { SpatialHash } from '../utils/SpatialHash.js';

export class EnemyCollisionSystem {
  constructor(cellSize = 96) {
    this.hash = new SpatialHash(cellSize);
  }

  /**
   * Soft separation so zombies don't stack; O(n) average via spatial hash.
   * @param {import('../entities/Zombie.js').Zombie[]} enemies
   */
  resolve(enemies) {
    this.hash.clear();

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.active && !e.dying) this.hash.insert(e);
    }

    for (let i = 0; i < enemies.length; i++) {
      const a = enemies[i];
      if (!a.active || a.dying) continue;

      this.hash.forEachNeighbor(a, (b) => {
        if (!b.active || b.dying || a === b) return;

        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        const minDist = a.radius + b.radius;

        if (distSq >= minDist * minDist || distSq < 1e-6) return;

        const dist = Math.sqrt(distSq);
        const overlap = (minDist - dist) * 0.5;
        const nx = dx / dist;
        const ny = dy / dist;

        a.x += nx * overlap;
        a.y += ny * overlap;
        b.x -= nx * overlap;
        b.y -= ny * overlap;
      });
    }
  }
}
