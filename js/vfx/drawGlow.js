/**
 * Soft glow disc for entities and effects.
 */
export function drawGlow(ctx, x, y, radius, color, alpha = 0.5) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace(')', `, ${alpha})`).replace('rgb', 'rgba'));
  if (!color.includes('rgba')) {
    const g2 = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g2.addColorStop(0, `rgba(${color}, ${alpha})`);
    g2.addColorStop(0.5, `rgba(${color}, ${alpha * 0.35})`);
    g2.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g2;
  } else {
    ctx.fillStyle = g;
  }
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
