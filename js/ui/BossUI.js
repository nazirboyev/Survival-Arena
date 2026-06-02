import { BOSS } from '../config/bossConfig.js';

export class BossUI {
  constructor() {
    this.introOverlay = document.getElementById('boss-intro-overlay');
    this.introName = document.getElementById('boss-intro-name');
    this.introTier = document.getElementById('boss-intro-tier');
    this.hudBar = document.getElementById('boss-hud');
    this.hudName = document.getElementById('boss-hud-name');
    this.hudFill = document.getElementById('boss-health-fill');
    this.hudText = document.getElementById('boss-health-text');
  }

  showIntro(tier) {
    if (this.introName) this.introName.textContent = BOSS.name;
    if (this.introTier) this.introTier.textContent = `Tier ${tier} — Wave ${tier * BOSS.waveInterval}`;

    if (this.introOverlay) {
      this.introOverlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        this.introOverlay.classList.add('visible');
        const flash = this.introOverlay.querySelector('.boss-intro-flash');
        if (flash) {
          flash.classList.remove('animate');
          void flash.offsetWidth;
          flash.classList.add('animate');
        }
      });
    }
  }

  hideIntro() {
    if (!this.introOverlay) return;
    this.introOverlay.classList.remove('visible');
    setTimeout(() => this.introOverlay.classList.add('hidden'), 500);
  }

  showHealthBar(boss) {
    if (this.hudBar) this.hudBar.classList.remove('hidden');
    if (this.hudName) this.hudName.textContent = boss.displayName;
    this.updateHealthBar(boss);
  }

  hideHealthBar() {
    if (this.hudBar) this.hudBar.classList.add('hidden');
  }

  updateHealthBar(boss) {
    if (!boss?.active) {
      this.hideHealthBar();
      return;
    }
    const ratio = boss.health / boss.maxHealth;
    if (this.hudFill) this.hudFill.style.width = `${(ratio * 100).toFixed(1)}%`;
    if (this.hudText) {
      this.hudText.textContent = `${Math.ceil(boss.health)} / ${boss.maxHealth}`;
    }
  }
}
