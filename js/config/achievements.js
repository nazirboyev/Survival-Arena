/** @typedef {{ id: string, title: string, description: string, icon: string, level: number, reward: number, secret?: boolean }} AchievementDef */

/** @type {AchievementDef[]} */
export const ACHIEVEMENTS = [
  { id: 'first_blood', title: 'First Blood', description: 'Eliminate your first zombie.', icon: '🩸', level: 1, reward: 25 },
  { id: 'survivor', title: 'Survivor', description: 'Reach wave 5.', icon: '🛡️', level: 2, reward: 50 },
  { id: 'wave_master', title: 'Wave Master', description: 'Reach wave 10.', icon: '🌊', level: 3, reward: 100 },
  { id: 'last_stand', title: 'Last Stand', description: 'Reach wave 15.', icon: '⚔️', level: 4, reward: 200 },
  { id: 'boss_slayer', title: 'Boss Slayer', description: 'Defeat a boss.', icon: '💀', level: 2, reward: 75 },
  { id: 'doom_breaker', title: 'Doom Breaker', description: 'Defeat 5 bosses.', icon: '👹', level: 4, reward: 300 },
  { id: 'coin_hoarder', title: 'Coin Hoarder', description: 'Bank 500 coins total.', icon: '🪙', level: 2, reward: 60 },
  { id: 'wealthy', title: 'Wealthy', description: 'Bank 2,000 coins total.', icon: '💰', level: 4, reward: 250 },
  { id: 'veteran', title: 'Veteran', description: 'Complete 10 runs.', icon: '🎖️', level: 3, reward: 120 },
  { id: 'centurion', title: 'Centurion', description: 'Earn 1,000 lifetime kills.', icon: '💯', level: 4, reward: 200 },
  { id: 'massacre', title: 'Massacre', description: 'Get 50 kills in a single run.', icon: '🔥', level: 2, reward: 50 },
  { id: 'level_up', title: 'Rising Star', description: 'Reach level 5 in one run.', icon: '⭐', level: 2, reward: 50 },
  { id: 'power_level', title: 'Power Level', description: 'Reach level 10 in one run.', icon: '✨', level: 3, reward: 100 },
  { id: 'high_score', title: 'High Scorer', description: 'Score 5,000 points in one run.', icon: '🏆', level: 3, reward: 100 },
  { id: 'armorer', title: 'Armorer', description: 'Unlock a weapon in the shop.', icon: '🔫', level: 1, reward: 35 },
  { id: 'fully_loaded', title: 'Fully Loaded', description: 'Unlock all weapons.', icon: '🎯', level: 3, reward: 150 },
];

export function getAchievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
