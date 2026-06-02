import { SAFE_ZONE } from '../utils/constants.js';

export class SafeZoneRenderer {
  draw(ctx, camera, safeZone) {
    const cx = safeZone.centerX;
    const cy = safeZone.centerY;
    const r = safeZone.displayRadius;

    this._drawDangerOverlay(ctx, camera, safeZone, cx, cy, r);
    this._drawNextZonePreview(ctx, safeZone, cx, cy);
    this._drawSafeBorder(ctx, safeZone, cx, cy, r);
  }

  _drawDangerOverlay(ctx, camera, safeZone, cx, cy, radius) {
    const pad = 120;
    const vx = camera.x - pad;
    const vy = camera.y - pad;
    const vw = camera.viewWidth + pad * 2;
    const vh = camera.viewHeight + pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(vx, vy, vw, vh);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
    ctx.closePath();

    const pulse = 0.88 + Math.sin(safeZone.outsidePulse) * 0.1;
    const grad = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.6);
    grad.addColorStop(0, `rgba(180, 24, 32, ${0.2 * pulse})`);
    grad.addColorStop(0.5, `rgba(130, 14, 22, ${0.36 * pulse})`);
    grad.addColorStop(1, `rgba(55, 4, 10, ${0.5 * pulse})`);

    ctx.fillStyle = grad;
    ctx.fill('evenodd');
    ctx.restore();
  }

  _drawNextZonePreview(ctx, safeZone, cx, cy) {
    if (!safeZone.isWarning() || safeZone.isShrinking) return;

    const nextR = Math.max(
      SAFE_ZONE.minRadius,
      safeZone.currentRadius * SAFE_ZONE.shrinkFactor
    );
    const warnT = 1 - safeZone.getShrinkTimeRemaining() / SAFE_ZONE.warningSeconds;
    const alpha = 0.12 + warnT * 0.28;

    ctx.save();
    ctx.strokeStyle = `rgba(255, 210, 90, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.arc(cx, cy, nextR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  _drawSafeBorder(ctx, safeZone, cx, cy, radius) {
    const shrinking = safeZone.isShrinking;
    const warn = safeZone.isWarning();
    const pulse = 0.5 + Math.sin(safeZone.warningPulse) * 0.5;

    ctx.save();

    ctx.shadowColor = shrinking ? '#ffeaa7' : warn ? '#e74c3c' : '#2ecc71';
    ctx.shadowBlur = shrinking ? 28 : warn ? 16 + pulse * 12 : 12;

    ctx.strokeStyle = shrinking
      ? 'rgba(255, 234, 167, 0.95)'
      : warn
        ? `rgba(231, 76, 60, ${0.72 + pulse * 0.22})`
        : 'rgba(46, 204, 113, 0.72)';
    ctx.lineWidth = shrinking ? 5 : 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0, radius - 3), 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}
