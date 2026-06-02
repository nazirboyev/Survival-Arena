export class ScreenShake {
  constructor() {
    this.intensity = 0;
    this.duration = 0;
    this._time = 0;
  }

  /**
   * @param {number} intensity 0–1+
   * @param {number} duration seconds
   */
  add(intensity, duration = 0.25) {
    this.intensity = Math.min(2, Math.max(this.intensity, intensity));
    this.duration = Math.max(this.duration, duration);
  }

  update(dt) {
    if (this.duration <= 0 && this.intensity <= 0) return;

    this._time += dt * 60;
    this.duration -= dt;
    if (this.duration <= 0) {
      this.intensity *= Math.exp(-14 * dt);
      if (this.intensity < 0.02) this.intensity = 0;
    }
  }

  getOffset() {
    if (this.intensity <= 0) return { x: 0, y: 0 };
    const s = this.intensity * 12;
    return {
      x: (Math.random() - 0.5) * s * 2,
      y: (Math.random() - 0.5) * s * 2,
    };
  }
}
