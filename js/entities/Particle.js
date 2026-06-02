/** @deprecated Use VfxManager / ParticleSystem */
import { ParticleSystem } from '../vfx/ParticleSystem.js';

export class ParticleEmitter {
  static burst(x, y, color, count = 8) {
    const system = new ParticleSystem();
    system.burst(x, y, color, count);
    return system.particles;
  }
}
