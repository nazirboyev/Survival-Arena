export class Bullet {
  /**
   * @param {Object} opts
   */
  constructor(opts) {
    this.x = opts.x;
    this.y = opts.y;
    this.angle = opts.angle;
    this.speed = opts.speed;
    this.vx = Math.cos(opts.angle) * opts.speed;
    this.vy = Math.sin(opts.angle) * opts.speed;
    this.damage = opts.damage;
    this.radius = opts.radius;
    this.lifetime = opts.lifetime;
    this.color = opts.color;
    this.trailColor = opts.trailColor;
    this.isCrit = opts.isCrit ?? false;
    this.weaponId = opts.weaponId ?? 'pistol';
    this.age = 0;
    this.active = true;

    /** @type {{ x: number, y: number, t: number }[]} */
    this.trail = [{ x: this.x, y: this.y, t: 0 }];
    this._trailAccum = 0;
    this._trailSpacing = this.weaponId === 'sniper' ? 10 : this.weaponId === 'rifle' ? 7 : 6;
    this._maxTrailPoints = this.weaponId === 'shotgun' ? 6 : 18;
  }

  update(dt, worldWidth, worldHeight) {
    if (!this.active) return;

    this._trailAccum += dt * this.speed;
    if (this._trailAccum >= this._trailSpacing) {
      this.trail.push({ x: this.x, y: this.y, t: this.age });
      this._trailAccum = 0;
      if (this.trail.length > this._maxTrailPoints) {
        this.trail.shift();
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.age += dt;

    if (
      this.age >= this.lifetime ||
      this.x < -80 ||
      this.y < -80 ||
      this.x > worldWidth + 80 ||
      this.y > worldHeight + 80
    ) {
      this.active = false;
    }
  }

  _drawTrail(ctx) {
    if (this.trail.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const n = this.trail.length;
    for (let i = 1; i < n; i++) {
      const t0 = (i - 1) / n;
      const t1 = i / n;
      const alpha = 0.15 + t1 * 0.65;
      const width = this.radius * (0.35 + t1 * 1.8);

      const grad = ctx.createLinearGradient(
        this.trail[i - 1].x,
        this.trail[i - 1].y,
        this.trail[i].x,
        this.trail[i].y
      );
      grad.addColorStop(0, this._trailColorAlpha(this.trailColor, alpha * 0.4));
      grad.addColorStop(1, this._trailColorAlpha(this.trailColor, alpha));

      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.globalAlpha = 1;
      ctx.lineWidth = width;
      ctx.moveTo(this.trail[i - 1].x, this.trail[i - 1].y);
      ctx.lineTo(this.trail[i].x, this.trail[i].y);
      ctx.stroke();
    }

    if (this.isCrit) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255, 249, 196, 0.45)';
      ctx.lineWidth = this.radius * 2.2;
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      for (let i = 1; i < n; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  _trailColorAlpha(hexOrRgb, alpha) {
    if (hexOrRgb.startsWith('#')) {
      const h = hexOrRgb.replace('#', '');
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return hexOrRgb;
  }

  draw(ctx) {
    if (!this.active) return;

    this._drawTrail(ctx);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const glowColor = this.isCrit ? '#ffd54f' : this.trailColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = this.isCrit ? 18 : 10;

    const len = this.radius * (this.weaponId === 'sniper' ? 4 : 2.6);
    const grad = ctx.createLinearGradient(-len, 0, len, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.35, this.color);
    grad.addColorStop(1, '#ffffff');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, this.radius, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.restore();
  }
}
