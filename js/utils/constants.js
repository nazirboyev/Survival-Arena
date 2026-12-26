export const WORLD = {
  width: 7200,
  height: 7200,
};

export const SAFE_ZONE = {
  shrinkInterval: 60,
  shrinkDuration: 10,
  shrinkFactor: 0.84,
  initialRadiusRatio: 0.44,
  minRadius: 280,
  baseDamagePerSecond: 14,
  damagePerUnitOutside: 0.06,
  phaseDamageBonus: 4,
  warningSeconds: 12,
};

export const PLAYER = {
  radius: 18,
  speed: 300,
  maxHealth: 100,
  invulnerabilityDuration: 0.75,
  color: '#3498db',
  outline: '#2980b9',
};

export const CAMERA = {
  smoothing: 0.12,
  zoom: 0.82,
};

export const WAVE = {
  baseWaveDuration: 32,
  minWaveDuration: 18,
  waveDurationDecay: 0.35,
  difficultyPerWave: 0.12,
};

export const SPAWNER = {
  maxEnemies: 140,
  spawnPadding: 80,
  minSpawnDistance: 420,
  minTypeInterval: 0.35,
  intervalWaveFactor: 0.94,
  waveBurstBase: 4,
  waveBurstScale: 1.2,
};

export const PARTICLE = {
  count: 8,
  speed: 180,
  lifetime: 0.4,
};

export const PROGRESSION = {
  baseXp: 80,
  xpPerLevel: 40,
  xpCurvePower: 1.28,
  xpCurveScale: 22,
  defaultKillXp: 15,
};
