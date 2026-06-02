import { circleCollision } from '../utils/math.js';

export class CollisionSystem {
  /**
   * @param {import('../entities/Bullet.js').Bullet[]} bullets
   * @param {import('../entities/Zombie.js').Zombie[]} zombies
   */
  static checkBulletZombie(bullets, zombies, onHit) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      if (!bullet.active) continue;

      for (let j = zombies.length - 1; j >= 0; j--) {
        const zombie = zombies[j];
        if (!zombie.isAlive()) continue;

        if (circleCollision(bullet, zombie)) {
          bullet.active = false;
          const killed = zombie.takeDamage(bullet.damage);
          onHit(zombie, killed, bullet ?? null);
          break;
        }
      }
    }
  }

  /**
   * @param {import('../entities/Bullet.js').Bullet[]} bullets
   * @param {import('../entities/Boss.js').Boss|null} boss
   */
  static checkBulletBoss(bullets, boss, onHit) {
    if (!boss?.isVulnerable()) return;

    for (let i = bullets.length - 1; i >= 0; i--) {
      const bullet = bullets[i];
      if (!bullet.active) continue;

      if (circleCollision(bullet, boss)) {
        bullet.active = false;
        const killed = boss.takeDamage(bullet.damage);
        onHit(boss, killed, bullet);
        break;
      }
    }
  }

  static checkPlayerZombie(player, zombies, onContact) {
    if (!player.canTakeDamage()) return;

    for (const zombie of zombies) {
      if (!zombie.isAlive()) continue;
      if (circleCollision(player, zombie)) {
        onContact(zombie);
        break;
      }
    }
  }

  static checkPlayerBoss(player, boss, onContact) {
    if (!player.canTakeDamage() || !boss?.isAlive()) return;

    if (circleCollision(player, boss)) {
      if (boss.isCharging()) {
        onContact(boss.getChargeDamage());
      } else {
        onContact(boss.damage);
      }
    }
  }

  static pruneInactive(collection) {
    for (let i = collection.length - 1; i >= 0; i--) {
      if (!collection[i].active) {
        collection.splice(i, 1);
      }
    }
  }
}
