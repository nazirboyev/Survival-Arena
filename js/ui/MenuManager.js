import { ACHIEVEMENTS } from '../config/achievements.js';
import { GameSettings } from '../persistence/GameSettings.js';

/**
 * Central UI flow: loading → main menu → game ↔ pause / game over / sub-screens.
 */
export class MenuManager {
  constructor() {
    this.settings = new GameSettings();

    this.root = document.getElementById('menu-system');
    this.screens = {
      loading: document.getElementById('screen-loading'),
      main: document.getElementById('screen-main'),
      settings: document.getElementById('screen-settings'),
      pause: document.getElementById('screen-pause'),
      gameover: document.getElementById('screen-gameover'),
      statistics: document.getElementById('screen-statistics'),
      achievements: document.getElementById('screen-achievements'),
    };

    this.loadingBar = document.getElementById('loading-bar-fill');
    this.loadingStatus = document.getElementById('loading-status');
    this.mainBankCoins = document.getElementById('main-bank-coins');
    this.gameoverStats = document.getElementById('gameover-stats-grid');
    this.statsGrid = document.getElementById('statistics-grid');
    this.achievementsList = document.getElementById('achievements-list');
    this.achievementsProgress = document.getElementById('achievements-progress');
    this.toast = document.getElementById('menu-toast');

    this._current = 'loading';
    this._callbacks = {};
    this._toastTimer = null;

    this._bindControls();
    this._bindSettings();
  }

  on(event, fn) {
    this._callbacks[event] = fn;
  }

  _emit(event, data) {
    this._callbacks[event]?.(data);
  }

  _bindControls() {
    document.getElementById('btn-play')?.addEventListener('click', () => this._emit('play'));
    document.getElementById('btn-main-settings')?.addEventListener('click', () => {
      this._returnAfterSettings = 'main';
      this.syncSettingsUI();
      this.show('settings');
    });
    document.getElementById('btn-main-shop')?.addEventListener('click', () => this._emit('openShop', { fromMenu: true }));
    document.getElementById('btn-main-stats')?.addEventListener('click', () => {
      this._returnAfterSub = 'main';
      this._emit('refreshStats');
      this.show('statistics');
    });
    document.getElementById('btn-main-achievements')?.addEventListener('click', () => {
      this._returnAfterSub = 'main';
      this._emit('refreshAchievements');
      this.show('achievements');
    });

    document.getElementById('btn-settings-back')?.addEventListener('click', () => this._settingsBack());
    document.getElementById('btn-settings-reset')?.addEventListener('click', () => {
      this.settings.reset();
      this.syncSettingsUI();
      this._emit('settingsChanged', this.settings);
    });
    document.getElementById('btn-stats-back')?.addEventListener('click', () => this._subScreenBack());
    document.getElementById('btn-achievements-back')?.addEventListener('click', () => this._subScreenBack());

    document.getElementById('btn-pause-resume')?.addEventListener('click', () => this._emit('resume'));
    document.getElementById('btn-pause-settings')?.addEventListener('click', () => {
      this._returnAfterSettings = 'pause';
      this.syncSettingsUI();
      this.show('settings');
    });
    document.getElementById('btn-pause-shop')?.addEventListener('click', () => this._emit('openShop', { inRun: true }));
    document.getElementById('btn-pause-main')?.addEventListener('click', () => this._emit('quitToMenu'));

    document.getElementById('btn-gameover-retry')?.addEventListener('click', () => this._emit('play'));
    document.getElementById('btn-gameover-menu')?.addEventListener('click', () => this._emit('mainMenu'));
    document.getElementById('btn-gameover-shop')?.addEventListener('click', () => this._emit('openShop', { fromMenu: true }));
    document.getElementById('btn-gameover-stats')?.addEventListener('click', () => {
      this._returnAfterSub = 'gameover';
      this._emit('refreshStats');
      this.show('statistics');
    });
    document.getElementById('btn-gameover-achievements')?.addEventListener('click', () => {
      this._returnAfterSub = 'gameover';
      this._emit('refreshAchievements');
      this.show('achievements');
    });
  }

  _bindSettings() {
    const map = [
      ['setting-master-volume', 'masterVolume', (v) => `${v}%`],
      ['setting-sfx-volume', 'sfxVolume', (v) => `${v}%`],
      ['setting-screen-shake', 'screenShake', (v) => `${v}%`],
    ];

    for (const [id, key, labelFn] of map) {
      const input = document.getElementById(id);
      const label = document.getElementById(`${id}-value`);
      if (!input) continue;
      input.value = String(this.settings.get(key));
      if (label) label.textContent = labelFn(Number(input.value));
      input.addEventListener('input', () => {
        const val = Number(input.value);
        this.settings.set(key, val);
        if (label) label.textContent = labelFn(val);
        this._emit('settingsChanged', this.settings);
      });
    }

    const toggles = [
      ['setting-particles', 'particles'],
      ['setting-lighting', 'dynamicLighting'],
      ['setting-damage-numbers', 'damageNumbers'],
      ['setting-reduced-motion', 'reducedMotion'],
    ];

    for (const [id, key] of toggles) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.checked = !!this.settings.get(key);
      el.addEventListener('change', () => {
        this.settings.set(key, el.checked);
        this._emit('settingsChanged', this.settings);
      });
    }
  }

  _settingsBack() {
    const target = this._returnAfterSettings ?? 'main';
    this._returnAfterSettings = null;
    this.show(target);
  }

  _subScreenBack() {
    const target = this._returnAfterSub ?? 'main';
    this._returnAfterSub = null;
    this.show(target);
  }

  /**
   * @param {string} name
   */
  setRootHidden(hidden) {
    this.root?.classList.toggle('hidden', hidden);
  }

  show(name) {
    if (!this.screens[name]) return;
    Object.values(this.screens).forEach((el) => {
      if (!el) return;
      el.classList.remove('active');
      el.setAttribute('aria-hidden', 'true');
    });
    this.screens[name].classList.add('active');
    this.screens[name].setAttribute('aria-hidden', 'false');
    this._current = name;
  }

  get current() {
    return this._current;
  }

  isBlockingInput() {
    return ['loading', 'main', 'settings', 'pause', 'gameover', 'statistics', 'achievements'].includes(
      this._current
    );
  }

  async runLoadingSequence(steps) {
    this.show('loading');
    let progress = 0;
    const setProgress = (p, status) => {
      progress = p;
      if (this.loadingBar) this.loadingBar.style.width = `${p}%`;
      if (this.loadingStatus && status) this.loadingStatus.textContent = status;
    };

    setProgress(0, 'Initializing…');

    for (const step of steps) {
      await step((p, status) => setProgress(p, status));
    }

    setProgress(100, 'Ready');
    await new Promise((r) => setTimeout(r, 400));
  }

  showMainMenu(profile) {
    this.setRootHidden(false);
    this.show('main');
    this._updateBankDisplay(profile);
  }

  _updateBankDisplay(profile) {
    if (this.mainBankCoins && profile) {
      this.mainBankCoins.textContent = String(profile.coins);
    }
  }

  syncSettingsUI() {
    const map = [
      ['setting-master-volume', 'masterVolume'],
      ['setting-sfx-volume', 'sfxVolume'],
      ['setting-screen-shake', 'screenShake'],
    ];
    for (const [id, key] of map) {
      const input = document.getElementById(id);
      const label = document.getElementById(`${id}-value`);
      if (!input) continue;
      input.value = String(this.settings.get(key));
      if (label) {
        const v = Number(input.value);
        label.textContent = `${v}%`;
      }
    }
    const toggles = [
      ['setting-particles', 'particles'],
      ['setting-lighting', 'dynamicLighting'],
      ['setting-damage-numbers', 'damageNumbers'],
      ['setting-reduced-motion', 'reducedMotion'],
    ];
    for (const [id, key] of toggles) {
      const el = document.getElementById(id);
      if (el) el.checked = !!this.settings.get(key);
    }
  }

  hideForGameplay() {
    this.setRootHidden(true);
  }

  showPauseMenu() {
    this.setRootHidden(false);
    this.show('pause');
  }

  showPause() {
    this.show('pause');
  }

  showGameOver(stats) {
    this.setRootHidden(false);
    this.show('gameover');
    if (!this.gameoverStats) return;

    const badge = (text) => `<span class="stat-badge">${text}</span>`;

    const items = [
      {
        label: 'Score',
        value: stats.score,
        highlight: true,
        badge: stats.newBestScore ? badge('New Best!') : '',
      },
      {
        label: 'Wave',
        value: stats.wave,
        badge: stats.newBestWave ? badge('Record') : '',
      },
      { label: 'Kills', value: stats.kills },
      { label: 'Level', value: stats.level },
      { label: 'Run Coins', value: `+${stats.sessionCoins} 🪙` },
      { label: 'Bank Total', value: `${stats.bankCoins} 🪙` },
      { label: 'Time Survived', value: stats.time },
    ];

    this.gameoverStats.innerHTML = items
      .map(
        (item) => `
      <div class="stat-card${item.highlight ? ' highlight' : ''}">
        <span class="stat-card-label">${item.label}${item.badge ?? ''}</span>
        <span class="stat-card-value">${item.value}</span>
      </div>`
      )
      .join('');
  }

  refreshStatistics(profile) {
    if (!this.statsGrid || !profile) return;
    const s = profile.stats;
    const sections = [
      {
        title: 'Career',
        rows: [
          { label: 'Total Runs', value: s.totalRuns ?? 0 },
          { label: 'Lifetime Kills', value: s.totalKills ?? 0 },
          {
            label: 'Play Time',
            value: this._formatPlayTime(s.totalPlayTime ?? 0),
          },
          { label: 'Bosses Defeated', value: s.bossesDefeated ?? 0 },
        ],
      },
      {
        title: 'Records',
        rows: [
          { label: 'Best Wave', value: s.bestWave ?? 0, accent: true },
          { label: 'Best Score', value: s.bestScore ?? 0, accent: true },
          { label: 'Highest Level', value: s.highestLevel ?? 0 },
        ],
      },
      {
        title: 'Economy',
        rows: [
          { label: 'Coins Earned (lifetime)', value: s.totalCoinsEarned ?? 0 },
          { label: 'Current Bank', value: `${profile.coins} 🪙` },
        ],
      },
      {
        title: 'Progress',
        rows: [
          {
            label: 'Achievements',
            value: `${profile.achievements?.length ?? 0} / ${ACHIEVEMENTS.length}`,
          },
        ],
      },
    ];

    this.statsGrid.innerHTML = sections
      .map(
        (sec) => `
      <div class="stats-section">
        <h3 class="stats-section-title">${sec.title}</h3>
        ${sec.rows
          .map(
            (r) => `
          <div class="stat-row">
            <span class="stat-row-label">${r.label}</span>
            <span class="stat-row-value${r.accent ? ' accent' : ''}">${r.value}</span>
          </div>`
          )
          .join('')}
      </div>`
      )
      .join('');
  }

  refreshAchievements(profile) {
    if (!this.achievementsList || !profile) return;
    const unlocked = new Set(profile.achievements ?? []);

    const total = ACHIEVEMENTS.length;
    const count = unlocked.size;
    const pct = total > 0 ? (count / total) * 100 : 0;

    if (this.achievementsProgress) {
      this.achievementsProgress.innerHTML = `
        <span class="ach-progress-text">${count} / ${total} unlocked</span>
        <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${pct}%"></div></div>`;
    }

    this.achievementsList.innerHTML = ACHIEVEMENTS.map((a) => {
      const done = unlocked.has(a.id);
      const rewardLabel = a.reward ? `+${a.reward} 🪙` : '';
      return `
        <article class="achievement-card ${done ? 'unlocked' : 'locked'}">
          <div class="achievement-icon">${a.icon}</div>
          <div class="achievement-body">
            <h3 class="achievement-title">${done ? a.title : '???'} <span class="achievement-reward">${rewardLabel}</span></h3>
            <p class="achievement-desc">${done ? a.description : 'Keep playing to unlock.'}</p>
          </div>
          <span class="achievement-badge">${done ? '✓' : '🔒'}</span>
        </article>`;
    }).join('');
  }

  showAchievementToast(achievement) {
    if (!this.toast) return;
    const title = typeof achievement === 'string' ? achievement : achievement?.title ?? '';
    const reward = typeof achievement === 'object' ? achievement?.reward ?? 0 : 0;
    this.toast.textContent =
      reward > 0
        ? `Achievement unlocked: ${title} (+${reward} 🪙)`
        : `Achievement unlocked: ${title}`;
    this.toast.classList.add('visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.toast.classList.remove('visible'), 3200);
  }

  _formatPlayTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }
}
