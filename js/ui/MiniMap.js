import { WORLD, SAFE_ZONE } from '../utils/constants.js';

export class MiniMap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.size = canvas.width;
    this.padding = 8;
  }

  /**
   * @param {import('../systems/SafeZoneSystem.js').SafeZoneSystem} safeZone
   * @param {{ x: number, y: number }} player
   * @param {import('../entities/Zombie.js').Zombie[]} enemies
   */
  draw(safeZone, player, enemies) {
    if (!this.ctx) return;

    const size = this.canvas.width;
    const ctx = this.ctx;
    const scale = (size - this.padding * 2) / Math.max(WORLD.width, WORLD.height);
    const ox = this.padding;
    const oy = this.padding;

    const toMap = (wx, wy) => ({
      x: ox + wx * scale,
      y: oy + wy * scale,
    });

    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(8, 10, 14, 0.92)';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);

    const mapW = WORLD.width * scale;
    const mapH = WORLD.height * scale;
    ctx.fillStyle = 'rgba(22, 28, 38, 0.95)';
    ctx.fillRect(ox, oy, mapW, mapH);

    const center = toMap(safeZone.centerX, safeZone.centerY);
    const zoneR = safeZone.displayRadius * scale;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, mapW, mapH);
    ctx.clip();

    ctx.fillStyle = 'rgba(180, 30, 40, 0.35)';
    ctx.fillRect(ox, oy, mapW, mapH);

    ctx.fillStyle = 'rgba(18, 32, 24, 0.85)';
    ctx.beginPath();
    ctx.arc(center.x, center.y, zoneR, 0, Math.PI * 2);
    ctx.fill();

    if (safeZone.isWarning() && !safeZone.isShrinking) {
      const nextR = Math.max(
        safeZone.currentRadius * SAFE_ZONE.shrinkFactor,
        SAFE_ZONE.minRadius
      ) * scale;
      ctx.strokeStyle = 'rgba(255, 200, 80, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(center.x, center.y, nextR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.strokeStyle = safeZone.isWarning()
      ? 'rgba(231, 76, 60, 0.9)'
      : 'rgba(46, 204, 113, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(center.x, center.y, zoneR, 0, Math.PI * 2);
    ctx.stroke();

    const maxDots = 80;
    const step = Math.max(1, Math.floor(enemies.length / maxDots));
    ctx.fillStyle = 'rgba(231, 76, 60, 0.75)';
    for (let i = 0; i < enemies.length; i += step) {
      const z = enemies[i];
      if (!z.active || z.dying) continue;
      const p = toMap(z.x, z.y);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const pp = toMap(player.x, player.y);
    ctx.fillStyle = '#3498db';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
