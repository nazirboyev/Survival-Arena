const STORAGE_KEY = 'survival-arena-settings';

const DEFAULTS = {
  masterVolume: 80,
  sfxVolume: 100,
  screenShake: 100,
  particles: true,
  dynamicLighting: true,
  damageNumbers: true,
  reducedMotion: false,
};

export class GameSettings {
  constructor() {
    this.data = { ...DEFAULTS };
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.data = { ...DEFAULTS, ...JSON.parse(raw) };
      }
    } catch {
      this.data = { ...DEFAULTS };
    }
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this.save();
  }

  getShakeMultiplier() {
    return this.data.reducedMotion ? 0 : this.data.screenShake / 100;
  }

  get particlesEnabled() {
    return this.data.particles && !this.data.reducedMotion;
  }

  get lightingEnabled() {
    return this.data.dynamicLighting && !this.data.reducedMotion;
  }

  get showDamageNumbers() {
    return this.data.damageNumbers;
  }

  reset() {
    this.data = { ...DEFAULTS };
    this.save();
  }
}
