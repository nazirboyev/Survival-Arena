import { VfxParticle } from './Particle.js';
import { randomRange } from '../utils/math.js';

export class ParticleSystem {
  constructor() {
    /** @type {VfxParticle[]} */
    this.particles = [];
    this.maxParticles = 800;
  }

  emit(particle) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    this.particles.push(particle);
  }

  burst(x, y, color, count = 10, opts = {}) {
    for (let i = 0; i < count; i++) {
      const angle = randomRange(0, Math.PI * 2);
      this.emit(
        new VfxParticle(x, y, {
          angle,
          speed: randomRange(opts.speedMin ?? 80, opts.speedMax ?? 220),
          radius: randomRange(opts.radiusMin ?? 2, opts.radiusMax ?? 5),
          color,
          lifetime: randomRange(opts.lifeMin ?? 0.25, opts.lifeMax ?? 0.55),
          gravity: opts.gravity ?? 0,
          drag: opts.drag ?? 0.9,
          glow: opts.glow ?? true,
          type: opts.type ?? 'spark',
        })
      );
    }
  }

  deathExplosion(x, y, color, typeId = 'walker', isCrit = false) {
    const count = typeId === 'tank' ? 28 : typeId === 'fast' ? 14 : 18;
    const accent = isCrit ? '#ffd54f' : color;

    this.burst(x, y, accent, count, {
      speedMin: 100,
      speedMax: 280,
      lifeMin: 0.35,
      lifeMax: 0.75,
      gravity: 180,
      glow: true,
    });

    this.burst(x, y, '#2d3436', Math.floor(count * 0.4), {
      speedMin: 60,
      speedMax: 160,
      type: 'debris',
      radiusMin: 3,
      radiusMax: 7,
      lifeMin: 0.4,
      lifeMax: 0.9,
      gravity: 220,
      glow: false,
    });

    this.emit(
      new VfxParticle(x, y, {
        speed: 0,
        radius: 8,
        color: accent,
        lifetime: 0.2,
        type: 'ring',
        shrink: false,
        glow: true,
      })
    );

    if (isCrit) {
      this.burst(x, y, '#fff9c4', 12, {
        speedMin: 140,
        speedMax: 320,
        lifeMin: 0.2,
        lifeMax: 0.45,
        glow: true,
      });
    }
  }

  hitSparks(x, y, color, isCrit = false) {
    this.burst(x, y, isCrit ? '#fff9c4' : '#ffffff', isCrit ? 8 : 4, {
      speedMin: 60,
      speedMax: 180,
      lifeMin: 0.12,
      lifeMax: 0.28,
      glow: true,
    });
    this.burst(x, y, color, 3, {
      speedMin: 40,
      speedMax: 100,
      lifeMin: 0.15,
      lifeMax: 0.35,
    });
  }

  muzzleFlash(x, y, color) {
    this.burst(x, y, color, 6, {
      speedMin: 40,
      speedMax: 120,
      lifeMin: 0.06,
      lifeMax: 0.15,
      glow: true,
    });
  }

  coinSparkle(x, y) {
    this.burst(x, y, '#fdcb6e', 10, {
      speedMin: 50,
      speedMax: 140,
      lifeMin: 0.2,
      lifeMax: 0.5,
      glow: true,
    });
    this.burst(x, y, '#ffeaa7', 4, {
      speedMin: 30,
      speedMax: 80,
      lifeMin: 0.15,
      lifeMax: 0.35,
      glow: true,
    });
  }

  coinCollectBurst(x, y) {
    this.burst(x, y, '#fdcb6e', 16, {
      speedMin: 80,
      speedMax: 200,
      lifeMin: 0.25,
      lifeMax: 0.55,
      glow: true,
    });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      this.emit(
        new VfxParticle(x, y, {
          angle,
          speed: 160,
          color: '#f39c12',
          lifetime: 0.35,
          type: 'ring',
          radius: 3,
          glow: true,
        })
      );
    }
  }

  xpBurst(x, y) {
    this.burst(x, y, '#a29bfe', 12, {
      speedMin: 40,
      speedMax: 130,
      lifeMin: 0.3,
      lifeMax: 0.65,
      glow: true,
    });
    this.burst(x, y, '#6c5ce7', 6, {
      speedMin: 20,
      speedMax: 70,
      lifeMin: 0.4,
      lifeMax: 0.8,
      glow: true,
    });
  }

  smokePuff(x, y, color = '80,80,90') {
    for (let i = 0; i < 4; i++) {
      this.emit(
        new VfxParticle(x + randomRange(-8, 8), y + randomRange(-8, 8), {
          speed: randomRange(10, 40),
          angle: randomRange(0, Math.PI * 2),
          radius: randomRange(6, 14),
          color: `rgba(${color}, 0.35)`,
          lifetime: randomRange(0.4, 0.8),
          drag: 0.95,
          gravity: -20,
          type: 'glow',
          shrink: true,
        })
      );
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.update(dt);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (!this.particles[i].active) this.particles.splice(i, 1);
    }
  }

  draw(ctx, additive = true) {
    if (additive) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
    }

    for (const p of this.particles) {
      p.draw(ctx);
    }

    if (additive) {
      ctx.restore();
    }
  }
}
