import { circleCollision } from '../utils/math.js';

export class BossProjectile {
  constructor(x, y, angle, speed, damage, radius = 7) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = speed;
    this.damage = damage;
    this.radius = radius;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.lifetime = 3.5;
    this.age = 0;
    this.active = true;
  }

  update(dt, worldWidth = 99999, worldHeight = 99999) {
    if (!this.active) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.age += dt;
    if (
      this.age >= this.lifetime ||
      this.x < -60 ||
      this.y < -60 ||
      this.x > worldWidth + 60 ||
      this.y > worldHeight + 60
    ) {
      this.active = false;
    }
  }

  draw(ctx) {
    if (!this.active) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.shadowColor = '#e74c3c';
    ctx.shadowBlur = 12;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
    g.addColorStop(0, '#ff7675');
    g.addColorStop(0.5, '#d63031');
    g.addColorStop(1, 'rgba(214, 48, 49, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  static checkPlayerHits(projectiles, player, onHit) {
    if (!player.active) return;
    for (const p of projectiles) {
      if (!p.active) continue;
      if (circleCollision(p, player)) {
        p.active = false;
        onHit(p);
      }
    }
  }
}
