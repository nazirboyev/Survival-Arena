import { CAMERA, WORLD } from '../utils/constants.js';
import { clamp, lerp } from '../utils/math.js';

export class Camera {
  constructor(viewWidth, viewHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
  }

  resize(viewWidth, viewHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
  }

  follow(targetX, targetY) {
    this.targetX = targetX - this.viewWidth / 2;
    this.targetY = targetY - this.viewHeight / 2;
    this.targetX = clamp(this.targetX, 0, WORLD.width - this.viewWidth);
    this.targetY = clamp(this.targetY, 0, WORLD.height - this.viewHeight);
  }

  update(dt) {
    const t = 1 - Math.pow(1 - CAMERA.smoothing, dt * 60);
    this.x = lerp(this.x, this.targetX, t);
    this.y = lerp(this.y, this.targetY, t);
  }

  apply(ctx) {
    ctx.save();
    ctx.translate(-this.x, -this.y);
  }

  restore(ctx) {
    ctx.restore();
  }

  worldToScreen(wx, wy) {
    return { x: wx - this.x, y: wy - this.y };
  }
}
