import { CAMERA, WORLD } from '../utils/constants.js';
import { clamp, lerp } from '../utils/math.js';

export class Camera {
  constructor(viewWidth, viewHeight) {
    this.zoom = CAMERA.zoom ?? 0.82;
    this.screenWidth = viewWidth;
    this.screenHeight = viewHeight;
    this.viewWidth = viewWidth / this.zoom;
    this.viewHeight = viewHeight / this.zoom;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
  }

  resize(viewWidth, viewHeight) {
    this.screenWidth = viewWidth;
    this.screenHeight = viewHeight;
    this.viewWidth = viewWidth / this.zoom;
    this.viewHeight = viewHeight / this.zoom;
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
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }

  restore(ctx) {
    ctx.restore();
  }

  worldToScreen(wx, wy) {
    return { x: (wx - this.x) * this.zoom, y: (wy - this.y) * this.zoom };
  }
}
