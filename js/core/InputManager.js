import { WEAPON_ORDER } from '../config/weaponTypes.js';

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.keysJustPressed = new Set();
    this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0, down: false, justPressed: false };
    this._scrollDelta = 0;

    // Mobile / Touch controls state
    this.isTouchDevice =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)').matches;
    this.mobileMove = { x: 0, y: 0 };
    this.mobileShoot = false;
    this.canvasAimShooting = false;
    this.mobileReload = false;
    this.mobilePause = false;
    this.mobileShop = false;
    this.mobileWeaponSwitch = null;
    this.mobileWeaponCycle = 0;
    this.isManualAiming = false;
    this.aimAngle = null;

    this._moveTouchId = null;
    this._fireTouchId = null;
    this._aimCanvasTouchId = null;
    this._touchBasePos = { x: 0, y: 0 };
    this._fireBtnCenter = { x: 0, y: 0 };

    this._bound = {};
    this._initDOMElements();
    this._attach();
    this._attachTouch();
  }

  _initDOMElements() {
    this._mobileControls = document.getElementById('mobile-controls');
    this._joystickZone = document.getElementById('joystick-zone');
    this._joystickBase = document.getElementById('joystick-base');
    this._joystickKnob = document.getElementById('joystick-knob');
    this._fireBtn = document.getElementById('btn-touch-fire');
    this._reloadBtn = document.getElementById('btn-touch-reload');
    this._switchBtn = document.getElementById('btn-touch-switch');
    this._pauseBtn = document.getElementById('btn-touch-pause');
    this._shopBtn = document.getElementById('btn-touch-shop');
    this._weaponSlots = document.querySelectorAll('.weapon-slot');
  }

  _attach() {
    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', ' ', 'r', 'b', 'escape'].includes(key)) e.preventDefault();
      if (!this.keys.has(key)) this.keysJustPressed.add(key);
      this.keys.add(key);

      if (key >= '1' && key <= '4') {
        e.preventDefault();
      }
    };

    const onKeyUp = (e) => this.keys.delete(e.key.toLowerCase());

    const onMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      this.isManualAiming = true;
    };

    const onMouseDown = (e) => {
      if (e.button === 0) {
        this.mouse.down = true;
        this.mouse.justPressed = true;
      }
    };

    const onMouseUp = (e) => {
      if (e.button === 0) this.mouse.down = false;
    };

    const onWheel = (e) => {
      e.preventDefault();
      this._scrollDelta += Math.sign(e.deltaY);
    };

    const onContextMenu = (e) => e.preventDefault();

    const onBlur = () => this.resetActiveInputs();
    const onVisibilityChange = () => {
      if (document.hidden) this.resetActiveInputs();
    };

    this._bound = {
      onKeyDown,
      onKeyUp,
      onMouseMove,
      onMouseDown,
      onMouseUp,
      onWheel,
      onContextMenu,
      onBlur,
      onVisibilityChange,
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);
    this.canvas.addEventListener('mousemove', onMouseMove);
    this.canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    this.canvas.addEventListener('wheel', onWheel, { passive: false });
    this.canvas.addEventListener('contextmenu', onContextMenu);
  }

  _attachTouch() {
    // Detect first touch on device
    const enableTouch = () => {
      this.isTouchDevice = true;
      window.removeEventListener('touchstart', enableTouch);
    };
    window.addEventListener('touchstart', enableTouch, { passive: true });

    // Left joystick zone
    if (this._joystickZone) {
      const onJoystickStart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (this._moveTouchId === null) {
            this._moveTouchId = t.identifier;
            this._touchBasePos = { x: t.clientX, y: t.clientY };
            if (this._joystickBase) {
              const zoneRect = this._joystickZone.getBoundingClientRect();
              const relX = t.clientX - zoneRect.left;
              const relY = t.clientY - zoneRect.top;
              this._joystickBase.style.bottom = 'auto';
              this._joystickBase.style.left = `${relX}px`;
              this._joystickBase.style.top = `${relY}px`;
              this._joystickBase.classList.add('active');
            }
            if (this._joystickKnob) {
              this._joystickKnob.style.transform = 'translate(0px, 0px)';
            }
            this.mobileMove = { x: 0, y: 0 };
            break;
          }
        }
      };

      const onJoystickMove = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this._moveTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this._moveTouchId) {
            const dx = t.clientX - this._touchBasePos.x;
            const dy = t.clientY - this._touchBasePos.y;
            const dist = Math.hypot(dx, dy);
            const maxRadius = 48;
            const cappedDist = Math.min(dist, maxRadius);
            const angle = Math.atan2(dy, dx);
            const kx = Math.cos(angle) * cappedDist;
            const ky = Math.sin(angle) * cappedDist;

            if (this._joystickKnob) {
              this._joystickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
            }

            const strength = cappedDist / maxRadius;
            this.mobileMove = {
              x: Math.cos(angle) * strength,
              y: Math.sin(angle) * strength,
            };
            break;
          }
        }
      };

      const onJoystickEnd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this._moveTouchId) {
            this._moveTouchId = null;
            this.mobileMove = { x: 0, y: 0 };
            if (this._joystickKnob) {
              this._joystickKnob.style.transform = 'translate(0px, 0px)';
            }
            if (this._joystickBase) {
              this._joystickBase.classList.remove('active');
              // Restore to default placement
              this._joystickBase.style.left = '';
              this._joystickBase.style.top = '';
              this._joystickBase.style.bottom = '';
            }
            break;
          }
        }
      };

      this._joystickZone.addEventListener('touchstart', onJoystickStart, { passive: false });
      this._joystickZone.addEventListener('touchmove', onJoystickMove, { passive: false });
      this._joystickZone.addEventListener('touchend', onJoystickEnd, { passive: false });
      this._joystickZone.addEventListener('touchcancel', onJoystickEnd, { passive: false });
    }

    // Fire button
    if (this._fireBtn) {
      const onFireStart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const t = e.changedTouches[0];
        this._fireTouchId = t.identifier;
        this.mobileShoot = true;
        this._fireBtn.classList.add('active');

        const rect = this._fireBtn.getBoundingClientRect();
        this._fireBtnCenter = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
        this.isManualAiming = false;
        this.aimAngle = null;
      };

      const onFireMove = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this._fireTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this._fireTouchId) {
            const dx = t.clientX - this._fireBtnCenter.x;
            const dy = t.clientY - this._fireBtnCenter.y;
            if (Math.hypot(dx, dy) > 16) {
              this.isManualAiming = true;
              this.aimAngle = Math.atan2(dy, dx);
            } else {
              this.isManualAiming = false;
              this.aimAngle = null;
            }
            break;
          }
        }
      };

      const onFireEnd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this._fireTouchId) {
            this._fireTouchId = null;
            this.mobileShoot = false;
            this._fireBtn.classList.remove('active');
            this.isManualAiming = false;
            this.aimAngle = null;
            break;
          }
        }
      };

      this._fireBtn.addEventListener('touchstart', onFireStart, { passive: false });
      this._fireBtn.addEventListener('touchmove', onFireMove, { passive: false });
      this._fireBtn.addEventListener('touchend', onFireEnd, { passive: false });
      this._fireBtn.addEventListener('touchcancel', onFireEnd, { passive: false });
    }

    // Reload button
    if (this._reloadBtn) {
      const onReload = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.mobileReload = true;
        this._reloadBtn.classList.add('pulse');
        setTimeout(() => this._reloadBtn.classList.remove('pulse'), 250);
      };
      this._reloadBtn.addEventListener('touchstart', onReload, { passive: false });
      this._reloadBtn.addEventListener('click', onReload);
    }

    // Weapon switch button
    if (this._switchBtn) {
      const onSwitch = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.mobileWeaponCycle = 1;
        this._switchBtn.classList.add('pulse');
        setTimeout(() => this._switchBtn.classList.remove('pulse'), 250);
      };
      this._switchBtn.addEventListener('touchstart', onSwitch, { passive: false });
      this._switchBtn.addEventListener('click', onSwitch);
    }

    // Pause button
    if (this._pauseBtn) {
      const onPause = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.mobilePause = true;
      };
      this._pauseBtn.addEventListener('touchstart', onPause, { passive: false });
      this._pauseBtn.addEventListener('click', onPause);
    }

    // Shop button
    if (this._shopBtn) {
      const onShop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.mobileShop = true;
      };
      this._shopBtn.addEventListener('touchstart', onShop, { passive: false });
      this._shopBtn.addEventListener('click', onShop);
    }

    // Weapon slot clicks in HUD
    this._weaponSlots?.forEach((slot, idx) => {
      const selectSlot = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.mobileWeaponSwitch = idx;
      };
      slot.addEventListener('touchstart', selectSlot, { passive: false });
      slot.addEventListener('click', selectSlot);
    });

    // Touch aim directly on game canvas (right half of screen)
    const onCanvasTouchStart = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.clientX >= window.innerWidth * 0.45 && this._aimCanvasTouchId === null) {
          this._aimCanvasTouchId = t.identifier;
          const rect = this.canvas.getBoundingClientRect();
          this.mouse.x = t.clientX - rect.left;
          this.mouse.y = t.clientY - rect.top;
          this.canvasAimShooting = true;
          this.isManualAiming = true;
          break;
        }
      }
    };

    const onCanvasTouchMove = (e) => {
      if (this._aimCanvasTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this._aimCanvasTouchId) {
          const rect = this.canvas.getBoundingClientRect();
          this.mouse.x = t.clientX - rect.left;
          this.mouse.y = t.clientY - rect.top;
          this.isManualAiming = true;
          break;
        }
      }
    };

    const onCanvasTouchEnd = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this._aimCanvasTouchId) {
          this._aimCanvasTouchId = null;
          this.canvasAimShooting = false;
          this.isManualAiming = false;
          break;
        }
      }
    };

    this.canvas.addEventListener('touchstart', onCanvasTouchStart, { passive: true });
    this.canvas.addEventListener('touchmove', onCanvasTouchMove, { passive: true });
    this.canvas.addEventListener('touchend', onCanvasTouchEnd, { passive: true });
    this.canvas.addEventListener('touchcancel', onCanvasTouchEnd, { passive: true });
  }

  resetActiveInputs() {
    this.keys.clear();
    this.mouse.down = false;
    this.mobileMove = { x: 0, y: 0 };
    this.mobileShoot = false;
    this.canvasAimShooting = false;
    this.isManualAiming = false;
    this.aimAngle = null;
    this._moveTouchId = null;
    this._fireTouchId = null;
    this._aimCanvasTouchId = null;
    if (this._joystickKnob) {
      this._joystickKnob.style.transform = 'translate(0px, 0px)';
    }
    if (this._joystickBase) {
      this._joystickBase.classList.remove('active');
      this._joystickBase.style.left = '';
      this._joystickBase.style.top = '';
      this._joystickBase.style.bottom = '';
    }
    if (this._fireBtn) {
      this._fireBtn.classList.remove('active');
    }
  }

  clearBufferedInputs() {
    this.keysJustPressed.clear();
    this.mouse.justPressed = false;
    this.mobileReload = false;
    this.mobilePause = false;
    this.mobileShop = false;
    this.mobileWeaponSwitch = null;
    this.mobileWeaponCycle = 0;
    this._scrollDelta = 0;
  }

  showMobileUI(visible) {
    if (!this._mobileControls) return;
    const shouldShow = visible && (this.isTouchDevice || window.innerWidth <= 1024);
    this._mobileControls.classList.toggle('hidden', !shouldShow);
    this._mobileControls.setAttribute('aria-hidden', String(!shouldShow));
    document.body.classList.toggle('mobile-ui-active', shouldShow);
    if (!shouldShow) {
      this.resetActiveInputs();
    }
  }

  _flushFrameInput() {
    this.keysJustPressed.clear();
    this.mouse.justPressed = false;
  }

  updateWorldMouse(camera) {
    const zoom = camera.zoom || 1;
    this.mouse.worldX = this.mouse.x / zoom + camera.x;
    this.mouse.worldY = this.mouse.y / zoom + camera.y;
  }

  endFrame() {
    this._flushFrameInput();
    this._scrollDelta = 0;
  }

  getMovementVector() {
    let dx = 0;
    let dy = 0;
    if (this.keys.has('w')) dy -= 1;
    if (this.keys.has('s')) dy += 1;
    if (this.keys.has('a')) dx -= 1;
    if (this.keys.has('d')) dx += 1;

    if (this.mobileMove.x !== 0 || this.mobileMove.y !== 0) {
      dx += this.mobileMove.x;
      dy += this.mobileMove.y;
    }

    if (dx === 0 && dy === 0) return { x: 0, y: 0 };
    const len = Math.hypot(dx, dy);
    return { x: dx / len, y: dy / len };
  }

  wantsToShoot() {
    return this.mouse.down || this.mobileShoot || this.canvasAimShooting;
  }

  consumeReload() {
    const pressed = this.keysJustPressed.has('r') || this.mobileReload;
    this.mobileReload = false;
    return pressed;
  }

  /**
   * @returns {number|null} weapon slot index 0-3
   */
  consumeWeaponSwitch() {
    if (this.mobileWeaponSwitch !== null) {
      const sw = this.mobileWeaponSwitch;
      this.mobileWeaponSwitch = null;
      return sw;
    }
    for (let i = 0; i < WEAPON_ORDER.length; i++) {
      const key = String(i + 1);
      if (this.keysJustPressed.has(key)) {
        return i;
      }
    }
    return null;
  }

  consumeShopKey() {
    const pressed = this.keysJustPressed.has('b') || this.mobileShop;
    this.mobileShop = false;
    return pressed;
  }

  consumePauseKey() {
    const pressed = this.keysJustPressed.has('escape') || this.mobilePause;
    this.mobilePause = false;
    return pressed;
  }

  consumeWeaponScroll() {
    if (this.mobileWeaponCycle !== 0) {
      const dir = this.mobileWeaponCycle;
      this.mobileWeaponCycle = 0;
      return dir;
    }
    if (this._scrollDelta === 0) return 0;
    const dir = this._scrollDelta > 0 ? 1 : -1;
    this._scrollDelta = 0;
    return dir;
  }

  destroy() {
    const b = this._bound;
    window.removeEventListener('keydown', b.onKeyDown);
    window.removeEventListener('keyup', b.onKeyUp);
    window.removeEventListener('blur', b.onBlur);
    document.removeEventListener('visibilitychange', b.onVisibilityChange);
    this.canvas.removeEventListener('mousemove', b.onMouseMove);
    this.canvas.removeEventListener('mousedown', b.onMouseDown);
    window.removeEventListener('mouseup', b.onMouseUp);
    this.canvas.removeEventListener('wheel', b.onWheel);
    this.canvas.removeEventListener('contextmenu', b.onContextMenu);
  }
}
