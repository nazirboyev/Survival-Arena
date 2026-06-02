import { BOSS } from '../config/bossConfig.js';
import { circleCollision } from '../utils/math.js';

export class RewardChest {
  constructor(x, y, tier) {
    this.x = x;
    this.y = y;
    this.tier = tier;
    this.radius = 28;
    this.active = true;
    this.collected = false;
    this.lifetime = BOSS.chestLifetime;
    this.age = 0;
    this.bob = Math.random() * Math.PI * 2;
    this.openAnim = 0;
    this.glow = 0;

    this.xpReward = BOSS.rewardXp + tier * BOSS.rewardXpPerTier;
    this.coinReward = BOSS.rewardCoins + tier * BOSS.rewardCoinsPerTier;
  }

  update(dt, player) {
    if (!this.active) return;
    this.age += dt;
    this.bob += dt * 4;
    this.glow += dt * 5;

    if (this.age >= this.lifetime) {
      this.active = false;
      return;
    }

    if (!this.collected && player?.active) {
      const collect = {
        x: this.x,
        y: this.y,
        radius: BOSS.chestCollectRadius,
      };
      if (circleCollision(collect, player)) {
        this.collected = true;
        this.openAnim = 0;
        return 'collected';
      }
    }

    if (this.collected) {
      this.openAnim += dt * 4;
      if (this.openAnim >= 1) this.active = false;
    }

    return null;
  }

  draw(ctx) {
    if (!this.active) return;

    const bobY = Math.sin(this.bob) * 4;
    const scale = this.collected ? 1 + this.openAnim * 0.25 : 1;

    ctx.save();
    ctx.translate(this.x, this.y + bobY);
    ctx.scale(scale, scale);

    const pulse = 0.7 + Math.sin(this.glow) * 0.3;
    ctx.shadowColor = '#fdcb6e';
    ctx.shadowBlur = 20 * pulse;

    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(-22, -8, 44, 28);
    ctx.fillStyle = '#fdcb6e';
    ctx.fillRect(-20, -14, 40, 10);
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-20, -14, 40, 10);

    if (this.openAnim > 0) {
      ctx.globalAlpha = 1 - this.openAnim * 0.5;
      ctx.fillStyle = '#ffeaa7';
      ctx.beginPath();
      ctx.arc(0, -20, 12 + this.openAnim * 20, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
