/**
 * Dynamic point lights rendered as soft radial gradients.
 */
export class LightingSystem {
  constructor() {
    /** @type {{ x: number, y: number, radius: number, color: string, intensity: number, life: number }[]} */
    this.lights = [];
    this._ambientPulse = 0;
  }

  add(x, y, radius, color, intensity = 0.7, duration = 0.15) {
    this.lights.push({ x, y, radius, color, intensity, life: duration, maxLife: duration });
  }

  addFlash(x, y, radius, color, intensity = 1) {
    this.add(x, y, radius, color, intensity, 0.12);
  }

  update(dt) {
    this._ambientPulse += dt * 2;
    for (let i = this.lights.length - 1; i >= 0; i--) {
      const L = this.lights[i];
      L.life -= dt;
      if (L.life <= 0) this.lights.splice(i, 1);
    }
  }

  /**
   * Darkens world and adds light pools (multiply-style approximation).
   */
  draw(ctx, camera, player) {
    const vx = camera.x;
    const vy = camera.y;
    const vw = camera.viewWidth;
    const vh = camera.viewHeight;

    ctx.save();

    ctx.fillStyle = 'rgba(0, 4, 12, 0.32)';
    ctx.fillRect(vx, vy, vw, vh);

    const pulse = 0.92 + Math.sin(this._ambientPulse) * 0.04;

    if (player?.active) {
      this._drawLight(ctx, player.x, player.y, 220 * pulse, '100, 180, 255', 0.35);
      this._drawLight(ctx, player.x, player.y, 90, '180, 220, 255', 0.2);
    }

    for (const L of this.lights) {
      const t = L.maxLife > 0 ? L.life / L.maxLife : 1;
      const intensity = L.intensity * (0.3 + 0.7 * (1 - t));
      this._drawLight(ctx, L.x, L.y, L.radius * (0.85 + 0.15 * t), L.color, intensity);
    }

    ctx.restore();
  }

  _drawLight(ctx, x, y, radius, rgb, intensity) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(${rgb}, ${intensity})`);
    g.addColorStop(0.45, `rgba(${rgb}, ${intensity * 0.35})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
