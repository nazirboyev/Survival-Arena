export class LevelUpUI {
  constructor() {
    this.overlay = document.getElementById('levelup-overlay');
    this.levelTitle = document.getElementById('levelup-level');
    this.cardsContainer = document.getElementById('upgrade-cards');
    this.flashEl = document.querySelector('.levelup-flash');
    this._onSelect = null;
    this._visible = false;
  }

  /**
   * @param {number} level
   * @param {Array} cards
   * @param {(card: Object) => void} onSelect
   */
  show(level, cards, onSelect) {
    this._onSelect = onSelect;
    this._visible = true;

    if (this.levelTitle) {
      this.levelTitle.textContent = String(level);
    }

    if (this.overlay) {
      this.overlay.classList.remove('hidden');
      requestAnimationFrame(() => {
        this.overlay.classList.add('visible');
      });
    }

    if (this.flashEl) {
      this.flashEl.classList.remove('animate');
      void this.flashEl.offsetWidth;
      this.flashEl.classList.add('animate');
    }

    this._renderCards(cards);
  }

  hide() {
    this._visible = false;
    this._onSelect = null;

    if (this.overlay) {
      this.overlay.classList.remove('visible');
      setTimeout(() => {
        if (!this._visible) {
          this.overlay.classList.add('hidden');
        }
      }, 350);
    }

    if (this.cardsContainer) {
      this.cardsContainer.innerHTML = '';
    }
  }

  isVisible() {
    return this._visible;
  }

  _renderCards(cards) {
    if (!this.cardsContainer) return;

    this.cardsContainer.innerHTML = '';

    cards.forEach((card, index) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'upgrade-card';
      el.style.setProperty('--accent', card.accent);
      el.style.animationDelay = `${index * 0.08}s`;

      el.innerHTML = `
        <span class="upgrade-tier">${card.tierLabel}</span>
        <span class="upgrade-icon">${card.icon}</span>
        <span class="upgrade-name">${card.name}</span>
        <span class="upgrade-desc">${card.description}</span>
        <span class="upgrade-hint">Click to select</span>
      `;

      el.addEventListener('click', () => {
        if (this._onSelect) {
          const cb = this._onSelect;
          this._onSelect = null;
          cb(card);
        }
      });

      this.cardsContainer.appendChild(el);
    });
  }
}
