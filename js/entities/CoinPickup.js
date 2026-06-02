import { circleCollision } from '../utils/math.js';

export class CoinPickup {
  constructor(x, y, value) {
    this.x = x;
    this.y = y;
    this.value = value;
    this.radius = 10;
    this.active = true;
    this.lifetime = 18;
    this.age = 0;
    this.bob = Math.random() * Math.PI * 2;
    this.vx = (Math.random() - 0.5) * 40;
    this.vy = (Math.random() - 0.5) * 40 - 30;
    this.magnetized = false;
    this.collecting = false;
    this.collectT = 0;
    /** @type {{ x: number, y: number, life: number }[]} */
    this.sparkTrail = [];
  }

  update(dt, player) {
    if (!this.active) return null;

    if (this.collecting) {
      this.collectT += dt * 5;
      if (this.collectT >= 1) {
        this.active = false;
        return this.value;
      }
      return null;
    }

    this.age += dt;
    if (this.age >= this.lifetime) {
      this.active = false;
      return null;
    }

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 120) this.magnetized = true;

    if (this.magnetized && dist > 4) {
      const pull = Math.min(520, 200 + (120 - dist) * 5);
      this.x += (dx / dist) * pull * dt;
      this.y += (dy / dist) * pull * dt;
    } else {
      this.vy += 80 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.98;
    }

    this.bob += dt * 6;

    if (Math.random() < 0.35) {
      this.sparkTrail.push({ x: this.x, y: this.y, life: 0.35 });
    }
    for (let i = this.sparkTrail.length - 1; i >= 0; i--) {
      this.sparkTrail[i].life -= dt;
      if (this.sparkTrail[i].life <= 0) this.sparkTrail.splice(i, 1);
    }

    if (circleCollision(this, player)) {
      this.collecting = true;
      this.collectT = 0;
      return null;
    }

    return null;
  }

  /** Call when collect animation finishes */
  finishCollect() {
    return this.value;
  }

  draw(ctx) {
    if (!this.active) return;

    const bob = Math.sin(this.bob) * 3;
    let scale = 0.85 + Math.sin(this.bob * 2) * 0.1;
    let alpha = 1;

    if (this.collecting) {
      scale = 1 + this.collectT * 0.8;
      alpha = 1 - this.collectT * 0.6;
    }

    for (const s of this.sparkTrail) {
      const a = (s.life / 0.35) * 0.6;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fdcb6e';
      ctx.shadowColor = '#fdcb6e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const pulse = 0.7 + Math.sin(this.bob * 3) * 0.3;
    const glowR = this.radius * (2.2 + pulse * 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
    g.addColorStop(0, `rgba(253, 203, 110, ${0.35 * pulse})`);
    g.addColorStop(1, 'rgba(243, 156, 18, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#fdcb6e';
    ctx.shadowBlur = 14 + pulse * 6;
    ctx.fillStyle = '#f39c12';
    ctx.strokeStyle = '#ffeaa7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffeaa7';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 1);

    ctx.restore();
  }
}
