/** @typedef {'pistol'|'shotgun'|'rifle'|'sniper'} WeaponId */

/**
 * @typedef {Object} WeaponTypeConfig
 * @property {WeaponId} id
 * @property {string} name
 * @property {number} damage
 * @property {number} magazineSize
 * @property {number} reserveAmmo
 * @property {number} reloadTime
 * @property {number} fireRate
 * @property {number} bulletSpeed
 * @property {number} critChance
 * @property {number} critMultiplier
 * @property {number} spread
 * @property {number} pellets
 * @property {boolean} automatic
 * @property {number} bulletRadius
 * @property {number} bulletLifetime
 * @property {string} bulletColor
 * @property {string} trailColor
 * @property {string} muzzleColor
 * @property {number} recoil
 * @property {number} gunLength
 * @property {number} gunWidth
 * @property {string} gunColor
 * @property {number} switchKey
 */

/** @type {Record<WeaponId, WeaponTypeConfig>} */
export const WEAPON_TYPES = {
  pistol: {
    id: 'pistol',
    name: 'Pistol',
    damage: 28,
    magazineSize: 24,
    reserveAmmo: 144,
    reloadTime: 1.35,
    fireRate: 0.24,
    bulletSpeed: 760,
    critChance: 0.1,
    critMultiplier: 2,
    spread: 0.04,
    pellets: 1,
    automatic: false,
    bulletRadius: 3.5,
    bulletLifetime: 1.6,
    bulletColor: '#f1c40f',
    trailColor: '#e67e22',
    muzzleColor: '#ffeaa7',
    recoil: 45,
    gunLength: 22,
    gunWidth: 8,
    gunColor: '#5d6d7e',
    switchKey: 1,
  },
  shotgun: {
    id: 'shotgun',
    name: 'Shotgun',
    damage: 13,
    magazineSize: 12,
    reserveAmmo: 72,
    reloadTime: 2.15,
    fireRate: 0.82,
    bulletSpeed: 580,
    critChance: 0.05,
    critMultiplier: 1.75,
    spread: 0.32,
    pellets: 8,
    automatic: false,
    bulletRadius: 2.8,
    bulletLifetime: 0.85,
    bulletColor: '#fdcb6e',
    trailColor: '#e17055',
    muzzleColor: '#fab1a0',
    recoil: 120,
    gunLength: 28,
    gunWidth: 10,
    gunColor: '#6c5ce7',
    switchKey: 2,
  },
  rifle: {
    id: 'rifle',
    name: 'Assault Rifle',
    damage: 19,
    magazineSize: 60,
    reserveAmmo: 300,
    reloadTime: 1.95,
    fireRate: 0.095,
    bulletSpeed: 920,
    critChance: 0.08,
    critMultiplier: 2,
    spread: 0.055,
    pellets: 1,
    automatic: true,
    bulletRadius: 3.2,
    bulletLifetime: 1.9,
    bulletColor: '#74b9ff',
    trailColor: '#0984e3',
    muzzleColor: '#81ecec',
    recoil: 28,
    gunLength: 30,
    gunWidth: 9,
    gunColor: '#2d3436',
    switchKey: 3,
  },
  sniper: {
    id: 'sniper',
    name: 'Sniper Rifle',
    damage: 98,
    magazineSize: 10,
    reserveAmmo: 60,
    reloadTime: 2.65,
    fireRate: 1.05,
    bulletSpeed: 1450,
    critChance: 0.28,
    critMultiplier: 2.5,
    spread: 0.008,
    pellets: 1,
    automatic: false,
    bulletRadius: 4.5,
    bulletLifetime: 2.4,
    bulletColor: '#dfe6e9',
    trailColor: '#b2bec3',
    muzzleColor: '#ffffff',
    recoil: 95,
    gunLength: 38,
    gunWidth: 7,
    gunColor: '#636e72',
    switchKey: 4,
  },
};

/** @type {WeaponId[]} */
export const WEAPON_ORDER = ['pistol', 'shotgun', 'rifle', 'sniper'];
