import { WORLD } from './utils/constants.js';
import { InputManager } from './core/InputManager.js';
import { Camera } from './core/Camera.js';
import { CollisionSystem } from './core/CollisionSystem.js';
import { Player } from './entities/Player.js';
import { ZombieFactory } from './entities/ZombieFactory.js';
import { VfxManager } from './vfx/VfxManager.js';
import { ArenaRenderer } from './rendering/ArenaRenderer.js';
import { GameUI } from './ui/GameUI.js';
import { LevelUpUI } from './ui/LevelUpUI.js';
import { WaveManager } from './systems/WaveManager.js';
import { EnemySpawner } from './systems/EnemySpawner.js';
import { EnemyCollisionSystem } from './systems/EnemyCollisionSystem.js';
import { ProgressionSystem } from './progression/ProgressionSystem.js';
import { UpgradePicker } from './progression/UpgradePicker.js';
import { SafeZoneSystem } from './systems/SafeZoneSystem.js';
import { SafeZoneRenderer } from './rendering/SafeZoneRenderer.js';
import { MiniMap } from './ui/MiniMap.js';
import { ZoneWarningOverlay } from './ui/ZoneWarningOverlay.js';
import { BossManager } from './systems/BossManager.js';
import { BossUI } from './ui/BossUI.js';
import { BossProjectile } from './entities/BossProjectile.js';
import { BOSS } from './config/bossConfig.js';
import { SaveManager } from './persistence/SaveManager.js';
import { CoinPickup } from './entities/CoinPickup.js';
import { ShopUI } from './ui/ShopUI.js';
import { MenuManager } from './ui/MenuManager.js';
import { AchievementSystem } from './systems/AchievementSystem.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new InputManager(canvas);
    this.camera = new Camera(canvas.width, canvas.height);
    this.arena = new ArenaRenderer();
    this.ui = new GameUI();
    this.levelUpUI = new LevelUpUI();

    this.zombieFactory = new ZombieFactory();
    this.waveManager = new WaveManager();
    this.enemySpawner = new EnemySpawner(this.waveManager, this.zombieFactory);
    this.enemyCollisions = new EnemyCollisionSystem();
    this.safeZone = new SafeZoneSystem();
    this.safeZoneRenderer = new SafeZoneRenderer();
    this.progression = null;

    const miniMapCanvas = document.getElementById('minimap-canvas');
    this.miniMap = miniMapCanvas ? new MiniMap(miniMapCanvas) : null;
    this.zoneWarning = new ZoneWarningOverlay();
    this.bossManager = new BossManager();
    this.bossUI = new BossUI();

    this._zoneDamageTick = 0;
    this.sessionCoins = 0;
    this.coinPickups = [];
    this.profile = SaveManager.load();
    this.shopUI = new ShopUI();
    this.shopUI.bind(this);
    this.vfx = new VfxManager();
    this.menuManager = new MenuManager();
    this.achievements = new AchievementSystem(this.profile);
    this.vfx.applySettings(this.menuManager.settings);

    this.waveManager.onWaveStart((wave) => {
      if (!this.player || this.state !== 'playing') return;

      // Bonus ammo supply for all weapons on wave start (+25% base reserve)
      if (this.player.weaponInventory) {
        for (const w of this.player.weaponInventory.weapons) {
          const maxReserve = Math.round(
            w.config.reserveAmmo * this.player.weaponInventory.ammoReserveMultiplier
          );
          const bonus = Math.max(1, Math.round(w.config.reserveAmmo * 0.25));
          w.reserveAmmo = Math.min(maxReserve, w.reserveAmmo + bonus);
        }
      }

      if (BossManager.isBossWave(wave)) {
        const tier = this.bossManager.getTier(wave);
        this.bossUI.showIntro(tier);
        this.bossManager.startEncounter(wave, this.player, this.safeZone);
      } else {
        this.ui.showWaveAnnouncement(wave);
        this.enemySpawner.spawnWaveBurst(this.player, this.enemies, this.safeZone, (z) => {
          this.enemies.push(z);
        });
      }
    });

    this.state = 'loading';
    this.lastTime = 0;
    this.gameTime = 0;
    this.score = 0;
    this.kills = 0;
    this.sessionCoins = 0;

    this.player = null;
    this.bullets = [];
    this.enemies = [];

    this._enemyContactCooldown = 0;

    this._bindMenus();
    window.addEventListener('resize', () => this._resize());

    this._resize();
    this.shopUI.refreshProfile();
  }

  async bootstrap() {
    await this.menuManager.runLoadingSequence([
      async (setProgress) => {
        setProgress(15, 'Loading profile…');
        await this._delay(120);
        this.profile = SaveManager.load();
        this.achievements = new AchievementSystem(this.profile);
        setProgress(40, 'Preparing arena…');
        await this._delay(150);
      },
      async (setProgress) => {
        setProgress(65, 'Initializing systems…');
        this.shopUI.refreshProfile();
        await this._delay(120);
        setProgress(85, 'Calibrating combat…');
        await this._delay(100);
      },
    ]);

    this.state = 'mainmenu';
    this.menuManager.showMainMenu(this.profile);
    this._renderMenuBackdrop();
    requestAnimationFrame((t) => this._menuLoop(t));
  }

  _delay(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  _bindMenus() {
    const mm = this.menuManager;

    mm.on('play', () => this.start());
    mm.on('resume', () => this.resume());
    mm.on('mainMenu', () => this.quitToMainMenu());
    mm.on('quitToMenu', () => this.quitToMainMenu(true));

    mm.on('openShop', (payload = {}) => {
      const { inRun, fromMenu } = payload;
      if (inRun && this.state === 'paused') {
        this._openShop(true);
        return;
      }
      if (this.state === 'mainmenu' || this.state === 'gameover' || fromMenu) {
        this._openShop(false);
      }
    });

    mm.on('settingsChanged', (settings) => {
      this.vfx.applySettings(settings);
    });

    mm.on('refreshStats', () => {
      this.menuManager.refreshStatistics(this.profile);
    });

    mm.on('refreshAchievements', () => {
      this.menuManager.refreshAchievements(this.profile);
    });
  }

  notifyAchievements(unlockedItems) {
    if (!unlockedItems?.length) return;
    SaveManager.save(this.profile);
    this.shopUI.refreshProfile();
    this.menuManager._updateBankDisplay(this.profile);
    unlockedItems.forEach((item, i) => {
      setTimeout(() => this.menuManager.showAchievementToast(item), i * 450);
    });
  }

  _renderMenuBackdrop() {
    const ctx = this.ctx;
    const sw = this.camera.screenWidth;
    const sh = this.camera.screenHeight;
    const vw = this.camera.viewWidth;
    const vh = this.camera.viewHeight;
    ctx.clearRect(0, 0, sw, sh);
    ctx.save();
    ctx.scale(this.camera.zoom, this.camera.zoom);
    this.arena.draw(ctx, { x: WORLD.width / 2 - vw / 2, y: WORLD.height / 2 - vh / 2, viewWidth: vw, viewHeight: vh });
    ctx.restore();
  }

  _menuLoop() {
    if (this.state === 'gameover') {
      this._render();
    } else if (this.state === 'mainmenu') {
      this._renderMenuBackdrop();
    }
    if (this.state === 'mainmenu' || this.state === 'gameover') {
      requestAnimationFrame(() => this._menuLoop());
    }
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.camera.resize(w, h);
    this.input.showMobileUI(this.state === 'playing');
  }

  start() {
    this.levelUpUI.hide();
    this.shopUI.close(true);
    this.input.resetActiveInputs();
    this.input.clearBufferedInputs();
    this._initSession();
    this.state = 'playing';
    this.menuManager.hideForGameplay();
    this.input.showMobileUI(true);
    this.ui.showPlaying();
    this.canvas.classList.remove('game-paused');
    this.ui.showWaveAnnouncement(1);
    this.enemySpawner.spawnWaveBurst(this.player, this.enemies, this.safeZone, (z) => {
      this.enemies.push(z);
    });
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.input.clearBufferedInputs();
    this.input.showMobileUI(false);
    this.canvas.classList.add('game-paused');
    this.menuManager.showPauseMenu();
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.input.clearBufferedInputs();
    this.canvas.classList.remove('game-paused');
    this.menuManager.hideForGameplay();
    this.input.showMobileUI(true);
    this.lastTime = performance.now();
  }

  quitToMainMenu(fromPause = false) {
    this.levelUpUI.hide();
    this.shopUI.close(true);
    this.input.clearBufferedInputs();
    this.input.showMobileUI(false);
    this.canvas.classList.remove('game-paused');
    this.state = 'mainmenu';
    this.player = null;
    this.ui.hideHud();
    SaveManager.save(this.profile);
    this.shopUI.refreshProfile();
    this.menuManager.showMainMenu(this.profile);
    this._renderMenuBackdrop();
    requestAnimationFrame((t) => this._menuLoop(t));
  }

  _initSession() {
    const cx = WORLD.width / 2;
    const cy = WORLD.height / 2;

    this.player = new Player(cx, cy);
    this.player.applyMeta(this.profile.getMetaBonuses());
    this.progression = new ProgressionSystem(this.player.stats);
    this.bullets = [];
    this.enemies = [];
    this.coinPickups = [];
    this.vfx = new VfxManager();
    this.vfx.applySettings(this.menuManager.settings);
    this.achievements.resetSession();
    this.sessionCoins = 0;
    this.waveManager.reset();
    this.enemySpawner.reset();
    this.safeZone.reset();
    this.score = 0;
    this.kills = 0;
    this.gameTime = 0;
    this._enemyContactCooldown = 0;
    this.bossManager.reset();
    this.bossUI.hideHealthBar();
    this.bossUI.hideIntro();

    this.camera.x = cx - this.camera.viewWidth / 2;
    this.camera.y = cy - this.camera.viewHeight / 2;
    this.camera.targetX = this.camera.x;
    this.camera.targetY = this.camera.y;

    if (this.player) {
      this.player.weaponController.vfx = this.vfx;
    }
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    if (this.state === 'playing') {
      if (this.input.consumePauseKey()) {
        this.pause();
      } else if (this.input.consumeShopKey()) {
        this._openShop(true);
      } else {
        this._update(dt);
      }
    } else if (this.state === 'paused') {
      if (this.input.consumePauseKey()) {
        this.resume();
      }
      this.input.endFrame();
    } else if (this.state === 'levelup') {
      this.progression.update(dt);
      this.vfx.update(dt);
      this._updateHudOnly();
      if (this.miniMap && this.player) {
        this.miniMap.draw(this.safeZone, this.player, this.enemies);
      }
      this.input.endFrame();
    } else if (this.state === 'shop') {
      this.input.clearBufferedInputs();
    }

    if (['playing', 'levelup', 'shop', 'gameover', 'paused'].includes(this.state)) {
      this._render();
    }

    if (['playing', 'levelup', 'shop', 'paused'].includes(this.state)) {
      requestAnimationFrame((t) => this._loop(t));
    }
  }

  _update(dt) {
    this.gameTime += dt;
    this.progression.update(dt);
    this.safeZone.update(dt);
    this.input.updateWorldMouse(this.camera);

    // Auto-aim for mobile touch controls when not manually dragging to aim
    if (this.input.isTouchDevice && !this.input.isManualAiming) {
      if (this.input.aimAngle !== null) {
        this.input.mouse.worldX = this.player.x + Math.cos(this.input.aimAngle) * 300;
        this.input.mouse.worldY = this.player.y + Math.sin(this.input.aimAngle) * 300;
      } else {
        let nearest = null;
        let minDistSq = 750 * 750;
        if (this.bossManager.boss && this.bossManager.boss.active) {
          nearest = this.bossManager.boss;
        } else {
          for (const enemy of this.enemies) {
            if (!enemy.active) continue;
            const dx = enemy.x - this.player.x;
            const dy = enemy.y - this.player.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDistSq) {
              minDistSq = distSq;
              nearest = enemy;
            }
          }
        }
        if (nearest) {
          this.input.mouse.worldX = nearest.x;
          this.input.mouse.worldY = nearest.y;
        } else {
          const move = this.input.getMovementVector();
          if (move.x !== 0 || move.y !== 0) {
            this.input.mouse.worldX = this.player.x + move.x * 260;
            this.input.mouse.worldY = this.player.y + move.y * 260;
          } else {
            this.input.mouse.worldX = this.player.x + Math.cos(this.player.angle) * 260;
            this.input.mouse.worldY = this.player.y + Math.sin(this.player.angle) * 260;
          }
        }
      }
    }

    this.player.update(dt, this.input, this.bullets);

    this._updateZoneDamage(dt);
    if (this.state !== 'playing') return;

    for (const bullet of this.bullets) {
      bullet.update(dt, WORLD.width, WORLD.height);
    }

    const px = this.player.x;
    const py = this.player.y;

    for (const zombie of this.enemies) {
      zombie.update(dt, px, py);
    }

    if (!this.bossManager.blocksSpawning()) {
      this.enemySpawner.update(dt, this.enemies, this.player, this.safeZone, (zombie) => {
        this.enemies.push(zombie);
      });
    }

    let waveResult = { advanced: false, wave: this.waveManager.wave };
    if (!this.bossManager.blocksWaveTimer()) {
      waveResult = this.waveManager.update(dt);
    }

    const bossEvent = this.bossManager.update(dt, this.player);
    this._handleBossEvent(bossEvent);

    this.enemyCollisions.resolve(this.enemies);

    CollisionSystem.checkBulletBoss(this.bullets, this.bossManager.boss, (boss, killed, bullet) => {
      if (killed) return;
      this.bossUI.updateHealthBar(boss);
      const dmg = bullet?.damage ?? 0;
      if (dmg > 0) {
        this.vfx.onHit(boss.x, boss.y - 24, dmg, bullet?.isCrit, '#8e1a1a');
        this.vfx.screenShake.add(0.08, 0.1);
      } else {
        this.vfx.onBossHit(boss.x, boss.y, bullet?.isCrit);
      }
      this.bossManager.screenShake = Math.min(1, this.bossManager.screenShake + 0.08);
    });

    CollisionSystem.checkBulletZombie(this.bullets, this.enemies, (zombie, killed, bullet) => {
      const dmg = bullet?.damage ?? 0;
      const isCrit = bullet?.isCrit ?? false;

      if (killed) {
        if (zombie.rewarded) return;
        zombie.rewarded = true;
        this.kills++;
        this.notifyAchievements(this.achievements.onKill(this.kills));
        this.waveManager.registerKill();
        this.score += zombie.scoreValue;
        this._spawnCoinDrop(zombie.x, zombie.y, zombie.coinDrop);

        const xpGain = this.progression.getKillXp(zombie.typeId);
        const xpResult = this.progression.addXp(xpGain);
        this.vfx.onXp(zombie.x, zombie.y - 8, xpGain);
        this.ui.pulseXpBar();

        if (xpResult.leveledUp) {
          this._onLevelUp(xpResult.newLevel);
        }

        this.vfx.onEnemyKill(zombie.x, zombie.y, zombie.color, zombie.typeId, isCrit);
      } else if (dmg > 0) {
        this.vfx.onHit(zombie.x, zombie.y, dmg, isCrit, zombie.color);
      }
    });

    this._enemyContactCooldown -= dt;
    if (this._enemyContactCooldown <= 0) {
      CollisionSystem.checkPlayerZombie(this.player, this.enemies, (zombie) => {
        if (this.player.takeDamage(zombie.damage)) {
          this.vfx.onPlayerHit(this.player.x, this.player.y);
          this._enemyContactCooldown = 0.45;
        }
        if (!this.player.active) {
          this._gameOver(waveResult.wave);
          return;
        }
      });

      CollisionSystem.checkPlayerBoss(this.player, this.bossManager.boss, (damage) => {
        if (this.player.takeDamage(damage)) {
          this.vfx.onPlayerHit(this.player.x, this.player.y);
          this.bossManager.screenShake = 0.5;
          this._enemyContactCooldown = 0.55;
        }
        if (!this.player.active) {
          this._gameOver(waveResult.wave);
        }
      });
    }

    const boss = this.bossManager.boss;
    if (boss?.consumeAoeSlam(this.player.x, this.player.y)) {
      if (this.player.takeDamage(boss.getAoeDamage())) {
        this.vfx.onPlayerHit(this.player.x, this.player.y);
        this.vfx.screenShake.add(0.5, 0.25);
        this.bossManager.screenShake = 0.7;
      }
    }

    BossProjectile.checkPlayerHits(this.bossManager.projectiles, this.player, (proj) => {
      if (this.player.takeDamage(proj.damage)) {
        this.vfx.onPlayerHit(this.player.x, this.player.y);
      }
      if (!this.player.active) {
        this._gameOver(waveResult.wave);
      }
    });

    this._updateCoinPickups(dt);

    if (this.state !== 'playing') return;

    this.vfx.update(dt);

    CollisionSystem.pruneInactive(this.bullets);
    CollisionSystem.pruneInactive(this.enemies);
    CollisionSystem.pruneInactive(this.coinPickups);

    this.camera.follow(this.player.x, this.player.y);
    this.camera.update(dt);

    this.input.endFrame();
    this._updateHudOnly(waveResult);
  }

  _updateZoneDamage(dt) {
    if (!this.player?.active) return;

    const outside = !this.safeZone.isInside(this.player.x, this.player.y, this.player.radius * 0.5);
    if (!outside) return;

    const dps = this.safeZone.getDamagePerSecond(this.player.x, this.player.y);
    const damage = dps * dt;

    if (this.player.applyZoneDamage(damage)) {
      this._zoneDamageTick += dt;
      if (this._zoneDamageTick >= 0.35) {
        this._zoneDamageTick = 0;
        this.vfx.particles.burst(this.player.x, this.player.y, '#e74c3c', 3, {
          speedMin: 40,
          speedMax: 100,
          lifeMin: 0.15,
          lifeMax: 0.3,
          glow: true,
        });
      }
      if (!this.player.active) {
        this._gameOver(this.waveManager.wave);
      }
    }
  }

  _updateHudOnly(waveResult = null) {
    const wave = waveResult?.wave ?? this.waveManager.wave;
    const waveProgress = waveResult?.waveProgress ?? this.waveManager.getWaveProgress();
    const outside =
      this.player && !this.safeZone.isInside(this.player.x, this.player.y, this.player.radius * 0.4);

    this.zoneWarning.update(this.safeZone, outside);

    if (this.bossManager.boss) {
      this.bossUI.updateHealthBar(this.bossManager.boss);
    }

    this.ui.updateHUD({
      player: this.player,
      progression: this.progression,
      safeZone: this.safeZone,
      score: this.score,
      sessionCoins: this.sessionCoins,
      bankCoins: this.profile.coins,
      wave,
      kills: this.kills,
      waveProgress,
      bossActive: this.bossManager.isActive(),
    });

    if (this.miniMap && this.player) {
      this.miniMap.draw(this.safeZone, this.player, this.enemies);
    }
  }

  _openShop(inRun) {
    this.input.resetActiveInputs();
    this.input.clearBufferedInputs();
    this.input.showMobileUI(false);

    if (!inRun && (this.state === 'mainmenu' || this.state === 'gameover')) {
      const prevScreen = this.menuManager.current;
      this.menuManager.setRootHidden(true);
      this.shopUI.open(false, () => {
        this.input.clearBufferedInputs();
        this.menuManager.setRootHidden(false);
        this.menuManager.show(prevScreen);
        this.menuManager._updateBankDisplay(this.profile);
      });
      return;
    }

    const wasPaused = this.state === 'paused';
    if (inRun && this.state !== 'playing' && this.state !== 'paused') return;

    const prevState = this.state;
    this.state = 'shop';
    this.canvas.classList.add('game-paused');
    this.menuManager.setRootHidden(true);

    this.shopUI.open(inRun, () => {
      this.input.clearBufferedInputs();
      if (prevState === 'mainmenu') {
        this.state = 'mainmenu';
        this.menuManager.setRootHidden(false);
        this.menuManager.showMainMenu(this.profile);
        this.canvas.classList.remove('game-paused');
        return;
      }
      this.state = wasPaused ? 'paused' : 'playing';
      if (wasPaused) {
        this.menuManager.showPauseMenu();
        this.canvas.classList.add('game-paused');
      } else {
        this.menuManager.hideForGameplay();
        this.input.showMobileUI(true);
        this.canvas.classList.remove('game-paused');
        this._updateHudOnly();
      }
      this.lastTime = performance.now();
    });
  }

  _spawnCoinDrop(x, y, total) {
    const count = total >= 20 ? 3 : total >= 10 ? 2 : 1;
    let remaining = total;
    for (let i = 0; i < count; i++) {
      const value = i === count - 1 ? remaining : Math.floor(total / count);
      remaining -= value;
      const cx = x + (Math.random() - 0.5) * 36;
      const cy = y + (Math.random() - 0.5) * 36;
      this.coinPickups.push(new CoinPickup(cx, cy, value));
      this.vfx.onCoinSpawn(cx, cy);
    }
  }

  _updateCoinPickups(dt) {
    if (!this.player?.active) return;
    for (let i = this.coinPickups.length - 1; i >= 0; i--) {
      const pickup = this.coinPickups[i];
      const value = pickup.update(dt, this.player);
      if (value) {
        this.sessionCoins += value;
        this.vfx.onCoinCollect(pickup.x, pickup.y, value);
      }
    }
  }

  _handleBossEvent(event) {
    if (!event) return;

    switch (event.event) {
      case 'intro_complete':
        this.bossUI.hideIntro();
        if (this.bossManager.boss) {
          this.bossUI.showHealthBar(this.bossManager.boss);
        }
        break;
      case 'boss_killed': {
        this.bossUI.hideHealthBar();
        this.kills++;
        this.score += BOSS.scoreValue + event.tier * 100;
        this.notifyAchievements(this.achievements.onBossDefeated());
        this.vfx.onBossDeath(event.x, event.y);
        this.vfx.floatingText.label(event.x, event.y - 50, 'BOSS DEFEATED!', '#fdcb6e');
        this.vfx.floatingText.label(event.x, event.y - 20, 'Collect the chest!', '#dfe6e9');
        break;
      }
      case 'chest_collected': {
        const { xp, coins, x, y } = event.rewards;
        this.sessionCoins += coins;
        this._spawnCoinDrop(x, y, Math.floor(coins * 0.4));
        this.score += coins * 2;
        // Refill weapons on boss chest!
        if (this.player?.weaponInventory) {
          for (const w of this.player.weaponInventory.weapons) {
            const maxReserve = Math.round(
              w.config.reserveAmmo * this.player.weaponInventory.ammoReserveMultiplier
            );
            w.reserveAmmo = maxReserve;
            w.ammoInMag = w.config.magazineSize;
            w.cancelReload();
          }
        }
        const xpResult = this.progression.addXp(xp);
        this.vfx.onXp(x, y - 20, xp);
        this.vfx.floatingText.coins(x, y + 10, coins);
        this.ui.pulseXpBar();
        this.vfx.particles.coinCollectBurst(x, y);
        if (xpResult.leveledUp) {
          this._onLevelUp(xpResult.newLevel);
        }
        break;
      }
      default:
        break;
    }
  }

  _onLevelUp(newLevel) {
    if (this.state === 'levelup') return;
    this._openLevelUpScreen(newLevel);
  }

  _openLevelUpScreen(level) {
    this.state = 'levelup';
    this.canvas.classList.add('game-paused');
    this.input.showMobileUI(false);

    const cards = UpgradePicker.pick(this.player.stats, 3);

    this.levelUpUI.show(level, cards, (card) => {
      const { healAmount } = this.player.stats.applyUpgrade(card.id);
      this.player.syncDerivedStats();
      if (healAmount > 0) {
        this.player.heal(healAmount);
      }

      this.levelUpUI.hide();

      if (this.progression.consumePendingLevelUp()) {
        setTimeout(() => this._openLevelUpScreen(this.player.stats.level), 380);
      } else {
        this.state = 'playing';
        this.canvas.classList.remove('game-paused');
        this.input.showMobileUI(true);
        this.lastTime = performance.now();
      }
    });
  }

  _gameOver(wave) {
    this.state = 'gameover';
    this.input.showMobileUI(false);
    this.levelUpUI.hide();
    this.shopUI.close();
    this.canvas.classList.remove('game-paused');
    this.ui.hideHud();

    const newBestWave = wave > (this.profile.stats.bestWave ?? 0);
    const newBestScore = this.score > (this.profile.stats.bestScore ?? 0);

    this.profile.coins += this.sessionCoins;
    this.profile.stats.totalRuns += 1;
    this.profile.stats.totalKills += this.kills;
    this.profile.stats.totalCoinsEarned += this.sessionCoins;
    if (newBestWave) {
      this.profile.stats.bestWave = wave;
    }

    const minutes = Math.floor(this.gameTime / 60);
    const seconds = Math.floor(this.gameTime % 60);
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    const level = this.player?.stats?.level ?? 1;

    this.notifyAchievements(
      this.achievements.onRunEnd({
        kills: this.kills,
        wave,
        score: this.score,
        level,
        timeSeconds: Math.floor(this.gameTime),
      })
    );

    SaveManager.save(this.profile);
    this.shopUI.refreshProfile();

    this.menuManager.showGameOver({
      score: this.score,
      kills: this.kills,
      wave,
      level,
      sessionCoins: this.sessionCoins,
      bankCoins: this.profile.coins,
      time: timeStr,
      newBestWave,
      newBestScore,
    });

    this._render();
    requestAnimationFrame((t) => this._menuLoop(t));
  }

  _render() {
    const ctx = this.ctx;
    const w = this.camera.screenWidth;
    const h = this.camera.screenHeight;

    ctx.clearRect(0, 0, w, h);

    const bossShake = this.bossManager.getShakeOffset();
    const vfxShake = this.vfx.getShakeOffset();
    const shake = {
      x: bossShake.x + vfxShake.x,
      y: bossShake.y + vfxShake.y,
    };
    this.camera.apply(ctx);
    if (shake.x || shake.y) ctx.translate(shake.x, shake.y);

    this.arena.draw(ctx, this.camera);
    this.vfx.drawLighting(ctx, this.camera, this.player);
    this.safeZoneRenderer.draw(ctx, this.camera, this.safeZone);

    if (this.bossManager.boss) {
      this.bossManager.boss.drawAttackEffects(ctx);
    }

    const sorted = this._getDrawSortedEnemies();
    for (const zombie of sorted) zombie.draw(ctx);

    if (this.bossManager.boss) {
      this.bossManager.boss.draw(ctx);
    }
    if (this.bossManager.chest) {
      this.bossManager.chest.draw(ctx);
    }
    for (const p of this.bossManager.projectiles) {
      p.draw(ctx);
    }
    for (const bullet of this.bullets) bullet.draw(ctx);
    this.player.draw(ctx, this.gameTime);
    this.player.weaponController.drawEffects(ctx);
    for (const coin of this.coinPickups) coin.draw(ctx);
    this.vfx.drawParticles(ctx);
    this.vfx.drawFloatingText(ctx);

    this.camera.restore(ctx);

    this._drawLevelUpFlash(ctx, w, h);
    this._drawBossDeathFlash(ctx, w, h);
    this._drawOutsideVignette(ctx, w, h);

    if (this.state === 'playing' && (!this.input.isTouchDevice || this.input.canvasAimShooting)) {
      this._drawCrosshair(ctx);
    }
  }

  _drawOutsideVignette(ctx, w, h) {
    if (!this.player?.active) return;
    if (this.safeZone.isInside(this.player.x, this.player.y, this.player.radius * 0.4)) return;

    const outsideDist = this.safeZone.getDistanceOutside(this.player.x, this.player.y);
    const intensity = Math.min(1, 0.35 + outsideDist / 400);
    const pulse = 0.85 + Math.sin(this.safeZone.outsidePulse) * 0.15;

    ctx.save();
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75);
    g.addColorStop(0, 'rgba(180, 20, 30, 0)');
    g.addColorStop(0.55, `rgba(140, 16, 24, ${0.25 * intensity * pulse})`);
    g.addColorStop(1, `rgba(90, 8, 16, ${0.55 * intensity * pulse})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = `rgba(255, 80, 80, ${0.08 * pulse})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.restore();
  }

  _drawBossDeathFlash(ctx, w, h) {
    const flash = this.bossManager?.deathFlash ?? 0;
    if (flash <= 0) return;

    ctx.save();
    ctx.globalAlpha = flash * 0.4;
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.55);
    g.addColorStop(0, 'rgba(253, 203, 110, 0.6)');
    g.addColorStop(1, 'rgba(231, 76, 60, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  _drawLevelUpFlash(ctx, w, h) {
    const flash = this.progression?.levelUpFlash ?? 0;
    if (flash <= 0) return;

    ctx.save();
    ctx.globalAlpha = flash * 0.35;
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
    g.addColorStop(0, 'rgba(155, 89, 182, 0.5)');
    g.addColorStop(1, 'rgba(155, 89, 182, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  _getDrawSortedEnemies() {
    if (this.enemies.length < 2) return this.enemies;
    return this.enemies.slice().sort((a, b) => a.y - b.y);
  }

  _drawCrosshair(ctx) {
    const { x, y } = this.input.mouse;
    const weapon = this.player.weaponInventory.getCurrent().config;
    let size = 10;
    let gap = 5;

    if (weapon.id === 'shotgun') {
      size = 14;
      gap = 7;
    } else if (weapon.id === 'sniper') {
      size = 18;
      gap = 10;
    } else if (weapon.id === 'rifle') {
      size = 11;
      gap = 5;
    }

    const reloading = this.player.weaponInventory.getCurrent().isReloading;
    ctx.save();
    ctx.strokeStyle = reloading ? 'rgba(255, 180, 60, 0.85)' : 'rgba(255,255,255,0.65)';
    ctx.lineWidth = weapon.id === 'sniper' ? 1.2 : 1.5;

    if (weapon.id === 'sniper') {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - size - 6, y);
      ctx.lineTo(x - gap, y);
      ctx.moveTo(x + gap, y);
      ctx.lineTo(x + size + 6, y);
      ctx.moveTo(x, y - size - 6);
      ctx.lineTo(x, y - gap);
      ctx.moveTo(x, y + gap);
      ctx.lineTo(x, y + size + 6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x - gap, y);
      ctx.moveTo(x + gap, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y - gap);
      ctx.moveTo(x, y + gap);
      ctx.lineTo(x, y + size);
      ctx.stroke();
    }

    ctx.restore();
  }
}
