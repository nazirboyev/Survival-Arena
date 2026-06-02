/** @typedef {{ id: string, title: string, description: string, icon: string, secret?: boolean }} AchievementDef */

/** @type {AchievementDef[]} */
export const ACHIEVEMENTS = [
  { id: 'first_blood', title: 'First Blood', description: 'Eliminate your first zombie.', icon: '🩸' },
  { id: 'survivor', title: 'Survivor', description: 'Reach wave 5.', icon: '🛡️' },
  { id: 'wave_master', title: 'Wave Master', description: 'Reach wave 10.', icon: '🌊' },
  { id: 'last_stand', title: 'Last Stand', description: 'Reach wave 15.', icon: '⚔️' },
  { id: 'boss_slayer', title: 'Boss Slayer', description: 'Defeat a boss.', icon: '💀' },
  { id: 'doom_breaker', title: 'Doom Breaker', description: 'Defeat 5 bosses.', icon: '👹' },
  { id: 'coin_hoarder', title: 'Coin Hoarder', description: 'Bank 500 coins total.', icon: '🪙' },
  { id: 'wealthy', title: 'Wealthy', description: 'Bank 2,000 coins total.', icon: '💰' },
  { id: 'veteran', title: 'Veteran', description: 'Complete 10 runs.', icon: '🎖️' },
  { id: 'centurion', title: 'Centurion', description: 'Earn 1,000 lifetime kills.', icon: '💯' },
  { id: 'massacre', title: 'Massacre', description: 'Get 50 kills in a single run.', icon: '🔥' },
  { id: 'level_up', title: 'Rising Star', description: 'Reach level 5 in one run.', icon: '⭐' },
  { id: 'power_level', title: 'Power Level', description: 'Reach level 10 in one run.', icon: '✨' },
  { id: 'high_score', title: 'High Scorer', description: 'Score 5,000 points in one run.', icon: '🏆' },
  { id: 'armorer', title: 'Armorer', description: 'Unlock a weapon in the shop.', icon: '🔫' },
  { id: 'fully_loaded', title: 'Fully Loaded', description: 'Unlock all weapons.', icon: '🎯' },
];

export function getAchievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
