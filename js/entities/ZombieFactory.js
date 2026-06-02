import { ZOMBIE_TYPES } from '../config/zombieTypes.js';
import { Zombie } from './Zombie.js';

export class ZombieFactory {
  create(typeId, x, y, wave, difficultyMultiplier) {
    const config = ZOMBIE_TYPES[typeId];
    if (!config) throw new Error(`Unknown zombie type: ${typeId}`);
    return new Zombie(x, y, config, wave, difficultyMultiplier);
  }
}
