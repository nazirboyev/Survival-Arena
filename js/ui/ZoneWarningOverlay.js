export class ZoneWarningOverlay {
  constructor() {
    this.el = document.getElementById('zone-warning');
    this.timerEl = document.getElementById('zone-timer');
    this.statusEl = document.getElementById('zone-status');
    this.vignette = document.getElementById('zone-vignette');
  }

  update(safeZone, playerOutside) {
    if (!this.el) return;

    const shrinking = safeZone.isShrinking;
    const warning = safeZone.isWarning();
    const remaining = safeZone.getShrinkTimeRemaining();
    const sec = Math.ceil(remaining);

    if (shrinking) {
      this.el.classList.add('active', 'shrinking');
      this.el.classList.remove('outside');
      if (this.statusEl) this.statusEl.textContent = 'ZONE SHRINKING';
      if (this.timerEl) this.timerEl.textContent = '';
    } else if (warning) {
      this.el.classList.add('active');
      this.el.classList.remove('shrinking', 'outside');
      if (this.statusEl) this.statusEl.textContent = 'ZONE CLOSING';
      if (this.timerEl) this.timerEl.textContent = `0:${sec.toString().padStart(2, '0')}`;
    } else {
      this.el.classList.remove('active', 'shrinking');
    }

    if (playerOutside) {
      this.el.classList.add('active', 'outside');
      this.el.classList.remove('shrinking');
      if (this.statusEl) this.statusEl.textContent = 'OUTSIDE SAFE ZONE';
      if (this.timerEl) this.timerEl.textContent = 'TAKE DAMAGE';
    } else if (!shrinking && !warning) {
      this.el.classList.remove('outside');
    }

    if (this.vignette) {
      this.vignette.classList.toggle('visible', playerOutside);
    }
  }
}
