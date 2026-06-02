/** @typedef {'damage'|'fireRate'|'health'|'speed'|'crit'|'reload'} UpgradeId */

/**
 * @typedef {Object} UpgradeDefinition
 * @property {UpgradeId} id
 * @property {string} name
 * @property {string} description
 * @property {string} icon
 * @property {string} accent
 */

/** @type {UpgradeDefinition[]} */
export const UPGRADE_DEFINITIONS = [
  {
    id: 'damage',
    name: 'Damage',
    description: '+12% weapon damage',
    icon: '◆',
    accent: '#e74c3c',
  },
  {
    id: 'fireRate',
    name: 'Fire Rate',
    description: '+10% attack speed',
    icon: '»',
    accent: '#f39c12',
  },
  {
    id: 'health',
    name: 'Vitality',
    description: '+20 max HP & heal 25',
    icon: '♥',
    accent: '#2ecc71',
  },
  {
    id: 'speed',
    name: 'Agility',
    description: '+8% movement speed',
    icon: '◎',
    accent: '#3498db',
  },
  {
    id: 'crit',
    name: 'Precision',
    description: '+5% critical chance',
    icon: '✦',
    accent: '#9b59b6',
  },
  {
    id: 'reload',
    name: 'Quick Hands',
    description: '+12% reload speed',
    icon: '↻',
    accent: '#1abc9c',
  },
];

/** @type {UpgradeId[]} */
export const UPGRADE_IDS = UPGRADE_DEFINITIONS.map((u) => u.id);
