/** @typedef {'walker'|'fast'|'tank'} ZombieTypeId */

/**
 * @typedef {Object} ZombieTypeConfig
 * @property {ZombieTypeId} id
 * @property {string} name
 * @property {number} radius
 * @property {number} speed
 * @property {number} maxHealth
 * @property {number} damage
 * @property {number} score
 * @property {number} xp
 * @property {number} coins
 * @property {number} steering
 * @property {string} color
 * @property {string} outline
 * @property {number} baseSpawnInterval
 * @property {number} waveUnlock
 */

/** @type {Record<ZombieTypeId, ZombieTypeConfig>} */
export const ZOMBIE_TYPES = {
  walker: {
    id: 'walker',
    name: 'Walker Zombie',
    radius: 16,
    speed: 88,
    maxHealth: 50,
    damage: 10,
    score: 10,
    xp: 15,
    coins: 6,
    steering: 9,
    color: '#5d7a47',
    outline: '#3d5232',
    baseSpawnInterval: 1.6,
    waveUnlock: 1,
  },
  fast: {
    id: 'fast',
    name: 'Fast Zombie',
    radius: 13,
    speed: 168,
    maxHealth: 32,
    damage: 8,
    score: 18,
    xp: 24,
    coins: 12,
    steering: 14,
    color: '#c0392b',
    outline: '#922b21',
    baseSpawnInterval: 2.8,
    waveUnlock: 2,
  },
  tank: {
    id: 'tank',
    name: 'Tank Zombie',
    radius: 26,
    speed: 52,
    maxHealth: 155,
    damage: 22,
    score: 35,
    xp: 45,
    coins: 28,
    steering: 5,
    color: '#5d4e6d',
    outline: '#3f3549',
    baseSpawnInterval: 5.5,
    waveUnlock: 3,
  },
};

/** @type {ZombieTypeId[]} */
export const ZOMBIE_TYPE_IDS = ['walker', 'fast', 'tank'];
