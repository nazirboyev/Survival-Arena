import { PlayerProfile } from './PlayerProfile.js';

const STORAGE_KEY = 'survival-arena-last-stand';

export class SaveManager {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return PlayerProfile.createDefault();
      const data = JSON.parse(raw);
      return new PlayerProfile(data);
    } catch {
      return PlayerProfile.createDefault();
    }
  }

  /**
   * @param {PlayerProfile} profile
   */
  static save(profile) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile.toJSON()));
      return true;
    } catch {
      return false;
    }
  }

  static clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
}
