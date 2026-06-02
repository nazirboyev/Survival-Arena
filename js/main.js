import { Game } from './Game.js';

const canvas = document.getElementById('game-canvas');

if (!canvas) {
  throw new Error('Game canvas element not found.');
}

const game = new Game(canvas);
game.bootstrap();
