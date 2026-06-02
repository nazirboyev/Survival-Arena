import { WEAPON_ORDER } from '../config/weaponTypes.js';

/** In-game HUD only; menus handled by MenuManager. */
export class GameUI {
  constructor() {
    this.hud = document.getElementById('hud');
    this.healthFill = document.getElementById('health-fill');
    this.healthText = document.getElementById('health-text');
    this.scoreValue = document.getElementById('score-value');
    this.coinsValue = document.getElementById('coins-value');
    this.waveValue = document.getElementById('wave-value');
    this.killsValue = document.getElementById('kills-value');
    this.waveProgress = document.getElementById('wave-progress');
    this.waveBanner = document.getElementById('wave-banner');

    this.playerLevel = document.getElementById('player-level');
    this.xpFill = document.getElementById('xp-fill');
    this.xpText = document.getElementById('xp-text');
    this.xpWrap = document.getElementById('xp-wrap');
    this.zoneShrinkFill = document.getElementById('zone-shrink-fill');

    this.weaponName = document.getElementById('weapon-name');
    this.ammoCurrent = document.getElementById('ammo-current');
    this.ammoReserve = document.getElementById('ammo-reserve');
    this.reloadBar = document.getElementById('reload-bar');
    this.reloadWrap = document.getElementById('reload-wrap');
    this.weaponSlots = document.querySelectorAll('.weapon-slot');

    this._bannerTimer = null;
  }

  showPlaying() {
    this.hud?.classList.remove('hidden');
  }

  hideHud() {
    this.hud?.classList.add('hidden');
    this.waveBanner?.classList.add('hidden');
  }

  showWaveAnnouncement(wave) {
    if (!this.waveBanner) return;
    this.waveBanner.textContent = `Wave ${wave}`;
    this.waveBanner.classList.remove('hidden');
    this.waveBanner.classList.add('visible');

    if (this._bannerTimer) clearTimeout(this._bannerTimer);
    this._bannerTimer = setTimeout(() => {
      this.waveBanner.classList.remove('visible');
      setTimeout(() => this.waveBanner.classList.add('hidden'), 400);
    }, 2200);
  }

  pulseXpBar() {
    if (!this.xpWrap) return;
    this.xpWrap.classList.remove('xp-pulse');
    void this.xpWrap.offsetWidth;
    this.xpWrap.classList.add('xp-pulse');
  }

  updateHUD({ player, progression, safeZone, score, sessionCoins, bankCoins, wave, kills, waveProgress }) {
    const pct = player.getHealthPercent() * 100;
    this.healthFill.style.width = `${pct}%`;
    this.healthText.textContent = Math.ceil(player.health);

    this.healthFill.classList.remove('low', 'mid');
    if (pct <= 30) this.healthFill.classList.add('low');
    else if (pct <= 60) this.healthFill.classList.add('mid');

    this.scoreValue.textContent = score;
    if (this.coinsValue) {
      this.coinsValue.textContent = sessionCoins ?? 0;
      this.coinsValue.title = `Bank: ${bankCoins ?? 0} coins`;
    }
    this.waveValue.textContent = wave;
    this.killsValue.textContent = kills;

    if (this.waveProgress) {
      this.waveProgress.style.width = `${(waveProgress * 100).toFixed(1)}%`;
    }

    if (progression) {
      const xp = progression.getXpProgress();
      if (this.playerLevel) this.playerLevel.textContent = progression.stats.level;
      if (this.xpFill) this.xpFill.style.width = `${(xp.ratio * 100).toFixed(2)}%`;
      if (this.xpText) this.xpText.textContent = `${xp.current} / ${xp.required} XP`;
    }

    if (safeZone && this.zoneShrinkFill) {
      const progress = safeZone.getShrinkProgress01() * 100;
      this.zoneShrinkFill.style.width = `${progress.toFixed(1)}%`;
      this.zoneShrinkFill.classList.toggle('warning', safeZone.isWarning());
      this.zoneShrinkFill.classList.toggle('shrinking', safeZone.isShrinking);
    }

    const inventory = player.weaponInventory;
    const weapon = inventory.getCurrent();
    const config = weapon.config;

    if (this.weaponName) this.weaponName.textContent = config.name;
    if (this.ammoCurrent) {
      this.ammoCurrent.textContent = weapon.ammoInMag;
      this.ammoCurrent.classList.toggle('ammo-low', weapon.ammoInMag <= Math.ceil(config.magazineSize * 0.25));
      this.ammoCurrent.classList.toggle('ammo-empty', weapon.ammoInMag === 0);
    }
    if (this.ammoReserve) this.ammoReserve.textContent = weapon.reserveAmmo;

    if (this.reloadWrap && this.reloadBar) {
      const showReload = weapon.isReloading;
      this.reloadWrap.classList.toggle('active', showReload);
      this.reloadBar.style.width = `${(weapon.reloadProgress * 100).toFixed(1)}%`;
    }

    if (this.weaponSlots?.length) {
      this.weaponSlots.forEach((slot, i) => {
        const id = WEAPON_ORDER[i];
        const unlocked = inventory.isUnlocked(id);
        slot.classList.toggle('active', i === inventory.currentIndex);
        slot.classList.toggle('reloading', i === inventory.currentIndex && weapon.isReloading);
        slot.classList.toggle('locked', !unlocked);
        const w = inventory.weapons[i];
        const mag = slot.querySelector('.slot-ammo');
        if (mag) mag.textContent = unlocked ? w.ammoInMag : '—';
      });
    }
  }
}
