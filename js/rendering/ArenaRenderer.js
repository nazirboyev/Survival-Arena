import { WORLD } from '../utils/constants.js';

export class ArenaRenderer {
  constructor() {
    this.gridSize = 80;
  }

  draw(ctx, camera) {
    this._drawGround(ctx);
    this._drawGrid(ctx, camera);
    this._drawBorder(ctx);
  }

  _drawGround(ctx) {
    const grad = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
    grad.addColorStop(0, '#161b26');
    grad.addColorStop(0.45, '#12151c');
    grad.addColorStop(1, '#0d1016');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.save();
    ctx.globalAlpha = 0.04;
    for (let i = 0; i < 120; i++) {
      const px = ((i * 7919) % 1000) / 1000 * WORLD.width;
      const py = ((i * 6271) % 1000) / 1000 * WORLD.height;
      ctx.fillStyle = i % 3 === 0 ? '#4a5568' : '#2d3748';
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.restore();
  }

  _drawGrid(ctx, camera) {
    const startX = Math.floor(camera.x / this.gridSize) * this.gridSize;
    const startY = Math.floor(camera.y / this.gridSize) * this.gridSize;
    const endX = camera.x + camera.viewWidth + this.gridSize;
    const endY = camera.y + camera.viewHeight + this.gridSize;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;

    for (let x = startX; x <= endX; x += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, Math.max(0, camera.y));
      ctx.lineTo(x, Math.min(WORLD.height, endY));
      ctx.stroke();
    }

    for (let y = startY; y <= endY; y += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(Math.max(0, camera.x), y);
      ctx.lineTo(Math.min(WORLD.width, endX), y);
      ctx.stroke();
    }
  }

  _drawBorder(ctx) {
    ctx.strokeStyle = 'rgba(80, 90, 110, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, WORLD.width - 4, WORLD.height - 4);
  }
}
