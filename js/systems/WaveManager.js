import { WAVE } from '../utils/constants.js';

export class WaveManager {
  constructor() {
    this.wave = 1;
    this.waveTimer = 0;
    this.killsThisWave = 0;
    this.totalKills = 0;
    this._onWaveStart = null;
  }

  onWaveStart(callback) {
    this._onWaveStart = callback;
  }

  reset() {
    this.wave = 1;
    this.waveTimer = 0;
    this.killsThisWave = 0;
    this.totalKills = 0;
  }

  getDifficultyMultiplier() {
    return 1 + (this.wave - 1) * WAVE.difficultyPerWave;
  }

  getWaveDuration() {
    return Math.max(
      WAVE.minWaveDuration,
      WAVE.baseWaveDuration - (this.wave - 1) * WAVE.waveDurationDecay
    );
  }

  registerKill() {
    this.killsThisWave++;
    this.totalKills++;
  }

  /**
   * @returns {{ advanced: boolean, wave: number }}
   */
  update(dt) {
    this.waveTimer += dt;
    const duration = this.getWaveDuration();

    if (this.waveTimer >= duration) {
      this._advanceWave();
      return { advanced: true, wave: this.wave };
    }

    return { advanced: false, wave: this.wave };
  }

  _advanceWave() {
    this.wave++;
    this.waveTimer = 0;
    this.killsThisWave = 0;
    if (this._onWaveStart) {
      this._onWaveStart(this.wave, this.getDifficultyMultiplier());
    }
  }

  getWaveProgress() {
    return Math.min(1, this.waveTimer / this.getWaveDuration());
  }
}
