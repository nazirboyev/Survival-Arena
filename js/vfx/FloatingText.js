export class FloatingText {
  /**
   * @param {number} x
   * @param {number} y
   * @param {string} text
   * @param {Object} style
   */
  constructor(x, y, text, style = {}) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.vx = style.vx ?? (Math.random() - 0.5) * 40;
    this.vy = style.vy ?? -90;
    this.life = style.lifetime ?? 0.85;
    this.maxLife = this.life;
    this.color = style.color ?? '#fff';
    this.stroke = style.stroke ?? 'rgba(0,0,0,0.65)';
    this.fontSize = style.fontSize ?? 16;
    this.scaleStart = style.scaleStart ?? 1.4;
    this.crit = style.crit ?? false;
    this.active = true;
  }

  update(dt) {
    this.life -= dt;
    if (this.life <= 0) {
      this.active = false;
      return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 120 * dt;
    this.vx *= 0.96;
  }

  draw(ctx) {
    const t = 1 - this.life / this.maxLife;
    const alpha = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
    const pop = t < 0.12 ? this.scaleStart - (this.scaleStart - 1) * (t / 0.12) : 1;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(pop, pop);
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${this.fontSize}px Segoe UI, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.crit) {
      ctx.shadowColor = '#ffd54f';
      ctx.shadowBlur = 14;
    }

    ctx.strokeStyle = this.stroke;
    ctx.lineWidth = 4;
    ctx.strokeText(this.text, 0, 0);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}

export class FloatingTextSystem {
  constructor() {
    /** @type {FloatingText[]} */
    this.items = [];
  }

  spawn(x, y, text, style) {
    this.items.push(new FloatingText(x, y, text, style));
  }

  damage(x, y, amount, isCrit = false) {
    this.spawn(x, y - 8, String(Math.round(amount)), {
      color: isCrit ? '#fff59d' : '#ffffff',
      fontSize: isCrit ? 20 : 15,
      vy: -70 - Math.random() * 30,
      scaleStart: isCrit ? 1.65 : 1.25,
      crit: isCrit,
      lifetime: isCrit ? 1 : 0.75,
    });
  }

  xp(x, y, amount) {
    this.spawn(x, y - 12, `+${amount} XP`, {
      color: '#a29bfe',
      fontSize: 15,
      vy: -55,
      vx: (Math.random() - 0.5) * 20,
      lifetime: 1,
      scaleStart: 1.2,
    });
  }

  coins(x, y, amount) {
    this.spawn(x, y, `+${amount}`, {
      color: '#fdcb6e',
      fontSize: 14,
      vy: -65,
      lifetime: 0.9,
      scaleStart: 1.3,
    });
  }

  label(x, y, text, color = '#fff') {
    this.spawn(x, y, text, {
      color,
      fontSize: 18,
      vy: -40,
      lifetime: 1.2,
      scaleStart: 1.5,
    });
  }

  update(dt) {
    for (const item of this.items) {
      item.update(dt);
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      if (!this.items[i].active) this.items.splice(i, 1);
    }
  }

  draw(ctx) {
    for (const item of this.items) {
      item.draw(ctx);
    }
  }
}
