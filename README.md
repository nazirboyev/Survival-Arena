# Survival Arena: Last Stand

A top-down HTML5 Canvas survival shooter built with vanilla JavaScript.

## How to Play

1. Open `index.html` in a modern browser (or use a local server — see below).
2. Click **Enter Arena**.
3. **WASD** — Move | **Mouse** — Aim | **Left Click** — Shoot
4. Survive infinite waves. Each wave increases difficulty.

## Zombie Types

| Type | Behavior |
|------|----------|
| **Walker Zombie** | Standard horde unit; steady speed and health |
| **Fast Zombie** | Fragile but very fast; appears from wave 2 |
| **Tank Zombie** | Slow, heavily armored, high damage; appears from wave 3 |

## Project Structure

```
Survival Arena/
├── index.html
├── css/style.css
└── js/
    ├── main.js
    ├── Game.js
    ├── config/
    │   ├── zombieTypes.js
    │   ├── weaponTypes.js
    │   └── upgradeTypes.js
    ├── progression/
    │   ├── PlayerStats.js
    │   ├── ProgressionSystem.js
    │   └── UpgradePicker.js
    ├── weapons/
    │   ├── Weapon.js
    │   ├── WeaponInventory.js
    │   └── WeaponController.js
    ├── effects/
    │   └── MuzzleFlash.js
    ├── core/
    │   ├── InputManager.js
    │   ├── Camera.js
    │   └── CollisionSystem.js  # Player & bullet collisions
    ├── systems/
    │   ├── WaveManager.js
    │   ├── EnemySpawner.js
    │   ├── EnemyCollisionSystem.js
    │   └── SafeZoneSystem.js
    ├── entities/
    │   ├── Player.js
    │   ├── Bullet.js
    │   ├── Zombie.js
    │   ├── ZombieFactory.js
    │   └── Particle.js
    ├── rendering/
    │   ├── ArenaRenderer.js
    │   └── SafeZoneRenderer.js
    ├── ui/
    │   ├── GameUI.js
    │   ├── LevelUpUI.js
    │   ├── MiniMap.js
    │   └── ZoneWarningOverlay.js
    └── utils/
        ├── constants.js
        ├── math.js
        └── SpatialHash.js
```

## Shop & Coins

- Enemies drop **physical coins** — walk near them to collect (magnetized when close).
- **Run coins** are banked to your save when a run ends.
- Open the **Armory** from the main menu, after game over, or press **B** during a run.
- Purchases save to **localStorage** automatically.

| Upgrade | Effect |
|---------|--------|
| Vitality | +15 max HP (permanent) |
| Armor Plating | −4% damage taken |
| Ammo Stockpile | +20% reserve ammo |
| Weapon Tuning | +6% damage |
| Combat Boots | +5% move speed |
| Weapons | Unlock Shotgun, Rifle, Sniper |

Run supplies (B during game): Combat Stim, Ammo Crate.

## Boss Fights

- **Doombringer** appears every **5 waves** (5, 10, 15…).
- **Charge** — wind-up dash in your direction.
- **Projectiles** — fan of deadly bolts.
- **Area slam** — ground strike with expanding danger zone.
- Defeat the boss to spawn a **reward chest** (walk over to collect).
- Large **XP** and **coin** rewards.

## Safe Zone (Battle Royale)

- **7200×7200** arena with a circular safe zone at the center.
- Zone **shrinks every 60 seconds** (10s smooth animation).
- **Red storm** outside the circle deals escalating damage.
- **Mini-map** shows safe area, next shrink preview, player, and zombies.
- Warnings when the zone is closing or when you are outside.

## RPG Progression

- Earn **XP** from zombie kills (more for tougher types).
- Fill the XP bar to **level up** and choose 1 of **3 random upgrades**.
- Gameplay **pauses** while you pick: Damage, Fire Rate, Health, Speed, Crit, or Reload Speed.
- Upgrades **stack** — pick the same stat multiple times for stronger builds.

## Weapons

| Key | Weapon | Role |
|-----|--------|------|
| **1** | Pistol | Reliable sidearm, moderate crit |
| **2** | Shotgun | 8-pellet spread, high burst damage |
| **3** | Assault Rifle | Full-auto, large magazine |
| **4** | Sniper Rifle | High damage, 28% crit chance |

Each weapon has unique **damage**, **ammo**, **reload time**, **fire rate**, **bullet speed**, and **critical chance**. Press **R** to reload, **scroll** or **1–4** to switch.

## Systems

- **Infinite waves** — Timed waves with escalating difficulty multiplier
- **Per-type spawn rates** — Walker, Fast, and Tank use independent spawn timers
- **Smooth movement** — Velocity steering toward the player
- **Enemy collision** — Spatial hash for O(n) separation (no stacking)
- **Health & death** — Damage, hit flash, death animation, kill counter

## Local Server

```bash
cd "Survival Arena"
python -m http.server 8080
```

Visit `http://localhost:8080`.
