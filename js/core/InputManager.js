import { WEAPON_ORDER } from '../config/weaponTypes.js';

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.keysJustPressed = new Set();
    this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0, down: false, justPressed: false };
    this._scrollDelta = 0;
    this._bound = {};
    this._attach();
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
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      this.mouse.x = (e.clientX - rect.left) * scaleX;
      this.mouse.y = (e.clientY - rect.top) * scaleY;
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

    this._bound = { onKeyDown, onKeyUp, onMouseMove, onMouseDown, onMouseUp, onWheel, onContextMenu };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    this.canvas.addEventListener('mousemove', onMouseMove);
    this.canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    this.canvas.addEventListener('wheel', onWheel, { passive: false });
    this.canvas.addEventListener('contextmenu', onContextMenu);
  }

  _flushFrameInput() {
    this.keysJustPressed.clear();
    this.mouse.justPressed = false;
  }

  updateWorldMouse(camera) {
    this.mouse.worldX = this.mouse.x + camera.x;
    this.mouse.worldY = this.mouse.y + camera.y;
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
    if (dx === 0 && dy === 0) return { x: 0, y: 0 };
    const len = Math.hypot(dx, dy);
    return { x: dx / len, y: dy / len };
  }

  wantsToShoot() {
    return this.mouse.down;
  }

  consumeReload() {
    const pressed = this.keysJustPressed.has('r');
    return pressed;
  }

  /**
   * @returns {number|null} weapon slot index 0-3
   */
  consumeWeaponSwitch() {
    for (let i = 0; i < WEAPON_ORDER.length; i++) {
      const key = String(i + 1);
      if (this.keysJustPressed.has(key)) {
        return i;
      }
    }
    return null;
  }

  consumeShopKey() {
    return this.keysJustPressed.has('b');
  }

  consumePauseKey() {
    return this.keysJustPressed.has('escape');
  }

  consumeWeaponScroll() {
    if (this._scrollDelta === 0) return 0;
    const dir = this._scrollDelta > 0 ? 1 : -1;
    this._scrollDelta = 0;
    return dir;
  }

  destroy() {
    const b = this._bound;
    window.removeEventListener('keydown', b.onKeyDown);
    window.removeEventListener('keyup', b.onKeyUp);
    this.canvas.removeEventListener('mousemove', b.onMouseMove);
    this.canvas.removeEventListener('mousedown', b.onMouseDown);
    window.removeEventListener('mouseup', b.onMouseUp);
    this.canvas.removeEventListener('wheel', b.onWheel);
    this.canvas.removeEventListener('contextmenu', b.onContextMenu);
  }
}
