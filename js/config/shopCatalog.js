/** @typedef {'health'|'armor'|'ammo'|'damage'|'speed'|'weapon'} ShopCategory */

/**
 * @typedef {Object} ShopItemDef
 * @property {string} id
 * @property {ShopCategory} category
 * @property {string} name
 * @property {string} description
 * @property {string} icon
 * @property {number} baseCost
 * @property {number} costScale
 * @property {number} maxLevel
 * @property {string} [weaponId]
 */

/** @type {ShopItemDef[]} */
export const SHOP_ITEMS = [
  {
    id: 'health',
    category: 'health',
    name: 'Vitality',
    description: '+15 max health per level for all future runs',
    icon: '♥',
    baseCost: 80,
    costScale: 1.45,
    maxLevel: 12,
  },
  {
    id: 'armor',
    category: 'armor',
    name: 'Armor Plating',
    description: '-4% damage taken per level',
    icon: '⛨',
    baseCost: 100,
    costScale: 1.5,
    maxLevel: 10,
  },
  {
    id: 'ammo',
    category: 'ammo',
    name: 'Ammo Stockpile',
    description: '+20% reserve ammo per level',
    icon: '▮',
    baseCost: 70,
    costScale: 1.4,
    maxLevel: 8,
  },
  {
    id: 'damage',
    category: 'damage',
    name: 'Weapon Tuning',
    description: '+6% damage per level',
    icon: '◆',
    baseCost: 120,
    costScale: 1.55,
    maxLevel: 10,
  },
  {
    id: 'speed',
    category: 'speed',
    name: 'Combat Boots',
    description: '+5% movement speed per level',
    icon: '◎',
    baseCost: 90,
    costScale: 1.48,
    maxLevel: 8,
  },
  {
    id: 'weapon_shotgun',
    category: 'weapon',
    name: 'Shotgun',
    description: 'Unlock the Shotgun for your loadout',
    icon: '‖‖',
    baseCost: 440,
    costScale: 1,
    maxLevel: 1,
    weaponId: 'shotgun',
  },
  {
    id: 'weapon_rifle',
    category: 'weapon',
    name: 'Assault Rifle',
    description: 'Unlock the Assault Rifle',
    icon: '≡',
    baseCost: 690,
    costScale: 1,
    maxLevel: 1,
    weaponId: 'rifle',
  },
  {
    id: 'weapon_sniper',
    category: 'weapon',
    name: 'Sniper Rifle',
    description: 'Unlock the Sniper Rifle',
    icon: '⊙',
    baseCost: 940,
    costScale: 1,
    maxLevel: 1,
    weaponId: 'sniper',
  },
];

/** In-run consumables (session coins). */
export const CONSUMABLE_ITEMS = [
  {
    id: 'heal_now',
    name: 'Combat Stim',
    description: 'Restore 50% health immediately',
    icon: '✚',
    cost: 45,
  },
  {
    id: 'ammo_refill',
    name: 'Ammo Crate',
    description: 'Refill all weapon magazines & reserves',
    icon: '▮',
    cost: 55,
  },
];

export function getUpgradeCost(item, currentLevel) {
  if (currentLevel >= item.maxLevel) return null;
  return Math.floor(item.baseCost * Math.pow(item.costScale, currentLevel));
}
