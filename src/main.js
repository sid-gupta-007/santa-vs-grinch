// Santa Deliver - Main Game Entry Point
import { Game } from './game.js';

// Initialize the game when the page loads
window.addEventListener('load', () => {
    const game = new Game();
    game.init();
});