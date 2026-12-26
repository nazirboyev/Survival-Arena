import { SHOP_ITEMS, CONSUMABLE_ITEMS } from '../config/shopCatalog.js';
import { ShopService } from '../shop/ShopService.js';
import { SaveManager } from '../persistence/SaveManager.js';

export class ShopUI {
  constructor() {
    this.overlay = document.getElementById('shop-overlay');
    this.grid = document.getElementById('shop-grid');
    this.consumables = document.getElementById('shop-consumables');
    this.bankCoins = document.getElementById('shop-bank-coins');
    this.sessionCoins = document.getElementById('shop-session-coins');
    this.sessionWrap = document.getElementById('shop-session-wrap');
    this.btnClose = document.getElementById('shop-close');
    this.menuBank = document.getElementById('main-bank-coins');

    this._onClose = null;
    this._inRun = false;
    this._sessionCoins = 0;
    this._gameRef = null;
    this._closeTimer = null;
  }

  bind(game) {
    this._gameRef = game;
    this.shopService = new ShopService(game.profile);

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.close());
    }

    const backdrop = this.overlay?.querySelector('.shop-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', () => this.close());
    }

    window.addEventListener('keydown', (e) => {
      if ((e.key === 'Escape' || e.key === 'b' || e.key === 'B') && this.isOpen()) {
        e.preventDefault();
        e.stopPropagation();
        this.close();
      }
    });
  }

  isOpen() {
    return !!this.overlay && !this.overlay.classList.contains('hidden');
  }

  refreshProfile() {
    if (this._gameRef) {
      this.shopService = new ShopService(this._gameRef.profile);
    }
    this.updateMenuBank();
  }

  updateMenuBank() {
    if (this.menuBank && this._gameRef) {
      this.menuBank.textContent = String(this._gameRef.profile.coins);
    }
  }

  /**
   * @param {boolean} inRun
   * @param {() => void} [onClose]
   */
  open(inRun, onClose) {
    if (this._closeTimer) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }

    this._inRun = inRun;
    this._onClose = onClose ?? null;
    this._sessionCoins = inRun ? this._gameRef?.sessionCoins ?? 0 : 0;

    this.shopService = new ShopService(this._gameRef.profile);
    this.refresh();

    if (this.overlay) {
      this.overlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        if (this.overlay && !this._closeTimer) {
          this.overlay.classList.add('visible');
        }
      });
    }

    if (this.sessionWrap) {
      this.sessionWrap.classList.toggle('hidden', !inRun);
    }
  }

  close(silent = false) {
    if (this._closeTimer) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }

    if (this.overlay) {
      const wasVisible = this.overlay.classList.contains('visible') || !this.overlay.classList.contains('hidden');
      this.overlay.classList.remove('visible');
      if (wasVisible) {
        this._closeTimer = setTimeout(() => {
          this._closeTimer = null;
          this.overlay?.classList.add('hidden');
        }, 280);
      } else {
        this.overlay.classList.add('hidden');
      }
    }

    if (this._onClose) {
      const cb = this._onClose;
      this._onClose = null;
      if (!silent) cb();
    }
  }

  refresh() {
    if (!this._gameRef) return;

    const bank = this.shopService.getBankCoins();
    if (this.bankCoins) this.bankCoins.textContent = String(bank);
    if (this.sessionCoins) this.sessionCoins.textContent = String(this._sessionCoins);
    this.updateMenuBank();

    this._renderUpgrades();
    this._renderConsumables();
  }

  _renderUpgrades() {
    if (!this.grid) return;
    this.grid.innerHTML = '';

    for (const item of SHOP_ITEMS) {
      const state = this.shopService.getItemState(item);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shop-card';
      if (state.maxed) card.classList.add('maxed');
      if (!state.canAfford && !state.maxed) card.classList.add('cant-afford');

      const levelText =
        item.category === 'weapon'
          ? state.level >= 1
            ? 'Owned'
            : 'Locked'
          : `Lv ${state.level}/${item.maxLevel}`;

      card.innerHTML = `
        <span class="shop-card-icon">${item.icon}</span>
        <span class="shop-card-tier">${levelText}</span>
        <span class="shop-card-name">${item.name}</span>
        <span class="shop-card-desc">${item.description}</span>
        <span class="shop-card-price">${state.maxed ? 'MAX' : `${state.cost} 🪙`}</span>
      `;

      if (!state.maxed) {
        card.addEventListener('click', () => {
          const result = this.shopService.purchaseUpgrade(item);
          if (result.success) {
            SaveManager.save(this._gameRef.profile);
            this.refreshProfile();
            this._gameRef.menuManager?._updateBankDisplay(this._gameRef.profile);
            if (this._gameRef.player) {
              this._gameRef.player.applyMeta(this._gameRef.profile.getMetaBonuses());
            }
            this._gameRef.notifyAchievements(this._gameRef.achievements.checkAfterPurchase());
            card.classList.add('purchased');
            setTimeout(() => this.refresh(), 200);
          } else {
            card.classList.add('shake');
            setTimeout(() => card.classList.remove('shake'), 400);
          }
        });
      }

      this.grid.appendChild(card);
    }
  }

  _renderConsumables() {
    if (!this.consumables) return;
    this.consumables.innerHTML = '';

    if (!this._inRun) {
      const hint = document.createElement('p');
      hint.className = 'shop-consumable-hint';
      hint.textContent = 'Quick supplies available during a run (press B).';
      this.consumables.appendChild(hint);
      return;
    }

    const title = document.createElement('h3');
    title.className = 'shop-section-title';
    title.textContent = 'Run Supplies (uses coins picked up this run)';
    this.consumables.appendChild(title);

    const row = document.createElement('div');
    row.className = 'shop-consumable-row';

    for (const item of CONSUMABLE_ITEMS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shop-card shop-card-small';
      const canAfford = this._sessionCoins >= item.cost;
      if (!canAfford) card.classList.add('cant-afford');

      card.innerHTML = `
        <span class="shop-card-icon">${item.icon}</span>
        <span class="shop-card-name">${item.name}</span>
        <span class="shop-card-desc">${item.description}</span>
        <span class="shop-card-price">${item.cost} 🪙</span>
      `;

      card.addEventListener('click', () => {
        const result = this.shopService.purchaseConsumable(
          item.id,
          this._sessionCoins,
          this._gameRef.player
        );
        if (result.success) {
          this._gameRef.sessionCoins -= result.cost;
          this._sessionCoins = this._gameRef.sessionCoins;
          this.refresh();
        } else {
          card.classList.add('shake');
          setTimeout(() => card.classList.remove('shake'), 400);
        }
      });

      row.appendChild(card);
    }

    this.consumables.appendChild(row);
  }
}
