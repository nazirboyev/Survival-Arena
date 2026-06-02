export class MuzzleFlash {
  constructor(x, y, angle, color, scale = 1) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.color = color;
    this.scale = scale;
    this.lifetime = 0.07;
    this.age = 0;
    this.active = true;
  }

  update(dt) {
    this.age += dt;
    if (this.age >= this.lifetime) this.active = false;
  }

  draw(ctx) {
    const t = this.age / this.lifetime;
    const alpha = 1 - t;
    const size = (18 + t * 12) * this.scale;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';

    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, this.color);
    grad.addColorStop(1, 'rgba(255, 160, 60, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.35);
    ctx.lineTo(size * 1.8, 0);
    ctx.lineTo(0, size * 0.35);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = '#fff8e7';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
