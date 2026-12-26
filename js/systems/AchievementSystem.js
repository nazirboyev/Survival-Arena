import { ACHIEVEMENTS, getAchievementById } from '../config/achievements.js';
import { WEAPON_ORDER } from '../config/weaponTypes.js';

export class AchievementSystem {
  /**
   * @param {import('../persistence/PlayerProfile.js').PlayerProfile} profile
   */
  constructor(profile) {
    this.profile = profile;
    if (!this.profile.achievements) {
      this.profile.achievements = [];
    }
    if (!this.profile.claimedAchievements) {
      this.profile.claimedAchievements = [];
    }
    if (!this.profile.stats.bossesDefeated) this.profile.stats.bossesDefeated = 0;
    if (!this.profile.stats.bestScore) this.profile.stats.bestScore = 0;
    if (!this.profile.stats.highestLevel) this.profile.stats.highestLevel = 0;
    if (!this.profile.stats.totalPlayTime) this.profile.stats.totalPlayTime = 0;
    this._sessionBossKills = 0;
  }

  resetSession() {
    this._sessionBossKills = 0;
  }

  isUnlocked(id) {
    return this.profile.achievements.includes(id);
  }

  /** @returns {{ title: string, reward: number }|null} achievement unlock info if newly unlocked */
  unlock(id) {
    if (this.isUnlocked(id)) return null;
    this.profile.achievements.push(id);
    const def = getAchievementById(id);
    let reward = 0;

    if (!this.profile.claimedAchievements.includes(id)) {
      reward = def?.reward ?? 0;
      if (reward > 0) {
        this.profile.coins += reward;
        this.profile.stats.totalCoinsEarned = (this.profile.stats.totalCoinsEarned ?? 0) + reward;
      }
      this.profile.claimedAchievements.push(id);
    }

    return {
      title: def?.title ?? id,
      reward,
    };
  }

  getUnlockedCount() {
    return this.profile.achievements.length;
  }

  getTotalCount() {
    return ACHIEVEMENTS.length;
  }

  onBossDefeated() {
    this._sessionBossKills++;
    this.profile.stats.bossesDefeated = (this.profile.stats.bossesDefeated ?? 0) + 1;
    const titles = [];
    const add = (id) => {
      const t = this.unlock(id);
      if (t) titles.push(t);
    };
    add('boss_slayer');
    if (this.profile.stats.bossesDefeated >= 5) add('doom_breaker');
    return titles;
  }

  onKill(sessionKills) {
    const titles = [];
    const add = (id) => {
      const t = this.unlock(id);
      if (t) titles.push(t);
    };
    if (sessionKills >= 1) add('first_blood');
    if (sessionKills >= 50) add('massacre');
    const total = (this.profile.stats.totalKills ?? 0) + sessionKills;
    if (total >= 1000) add('centurion');
    return titles;
  }

  onRunEnd({ kills, wave, score, level, timeSeconds }) {
    this.profile.stats.totalPlayTime = (this.profile.stats.totalPlayTime ?? 0) + timeSeconds;
    const titles = [];
    const add = (id) => {
      const t = this.unlock(id);
      if (t) titles.push(t);
    };
    if (wave >= 5) add('survivor');
    if (wave >= 10) add('wave_master');
    if (wave >= 15) add('last_stand');
    if (kills >= 50) add('massacre');
    if (level >= 5) add('level_up');
    if (level >= 10) add('power_level');
    if (score >= 5000) add('high_score');
    if (this.profile.coins >= 500) add('coin_hoarder');
    if (this.profile.coins >= 2000) add('wealthy');
    if (this.profile.stats.totalRuns >= 10) add('veteran');
    if (score > (this.profile.stats.bestScore ?? 0)) {
      this.profile.stats.bestScore = score;
    }
    if (level > (this.profile.stats.highestLevel ?? 0)) {
      this.profile.stats.highestLevel = level;
    }
    titles.push(...this._checkWeaponAchievements());
    return titles;
  }

  _checkWeaponAchievements() {
    const titles = [];
    const add = (id) => {
      const t = this.unlock(id);
      if (t) titles.push(t);
    };
    if (this.profile.unlockedWeapons.length > 1) add('armorer');
    if (WEAPON_ORDER.every((w) => this.profile.unlockedWeapons.includes(w))) {
      add('fully_loaded');
    }
    return titles;
  }

  checkAfterPurchase() {
    const titles = [...this._checkWeaponAchievements()];
    const add = (id) => {
      const t = this.unlock(id);
      if (t) titles.push(t);
    };
    if (this.profile.coins >= 500) add('coin_hoarder');
    if (this.profile.coins >= 2000) add('wealthy');
    return titles;
  }
}
