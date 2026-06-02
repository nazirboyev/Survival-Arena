import { randomRange } from '../utils/math.js';

export class VfxParticle {
  /**
   * @param {number} x
   * @param {number} y
   * @param {Object} opts
   */
  constructor(x, y, opts = {}) {
    this.x = x;
    this.y = y;
    const angle = opts.angle ?? randomRange(0, Math.PI * 2);
    const speed = opts.speed ?? randomRange(60, 200);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.radius = opts.radius ?? randomRange(2, 5);
    this.color = opts.color ?? '#fff';
    this.lifetime = opts.lifetime ?? 0.45;
    this.maxLife = this.lifetime;
    this.gravity = opts.gravity ?? 0;
    this.drag = opts.drag ?? 0.92;
    this.glow = opts.glow ?? false;
    this.shrink = opts.shrink ?? true;
    this.type = opts.type ?? 'spark';
    this.rotation = randomRange(0, Math.PI * 2);
    this.rotSpeed = randomRange(-8, 8);
    this.active = true;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += this.gravity * dt;
    this.vx *= this.drag;
    this.vy *= this.drag;
    this.rotation += this.rotSpeed * dt;
    this.lifetime -= dt;
    if (this.lifetime <= 0) this.active = false;
  }

  get life() {
    return this.lifetime / this.maxLife;
  }

  draw(ctx) {
    const t = Math.max(0, this.lifetime / this.maxLife);
    const alpha = t * t;
    const r = this.shrink ? this.radius * (0.3 + 0.7 * t) : this.radius;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.glow || this.type === 'glow') {
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 12;
    }

    if (this.type === 'debris') {
      ctx.fillStyle = this.color;
      ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2);
    } else if (this.type === 'ring') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
