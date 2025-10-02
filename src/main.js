// main.js - Game entry point and initialization

import { GameEngine } from './core/GameEngine.js';
import { Player } from './entities/Player.js';
import { MimicBoss } from './entities/MimicBoss.js';
import { Airplane } from './entities/Airplane.js';
import { audioSystem } from './systems/AudioSystem.js';
import { uiManager } from './systems/UIManager.js';
import { create3DTransformationEffect, create3DDeathEffect } from './systems/ThreeJSEffects.js';

// Global game state
let game = null;
let player = null;
let boss = null;
let airplane = null;
let animationId = null;
let gameStartTime = 0;
let lastTime = 0;

// Airplane system
let airplaneSpawned = false;

// Gift box system
let giftBoxSystem = {
    triggered: false,
    dropTimer: 0,
    dropInterval: 10  // 10 seconds
};

// Make global for access from other modules
window.game = null;
window.player = null;
window.boss = null;
window.airplane = null;
window.giftBoxSystem = giftBoxSystem;
window.gameStartTime = 0;

// Initialize game
function initializeGame() {
    const canvas = document.getElementById('gameCanvas');

    // Reset airplane system
    airplane = null;
    airplaneSpawned = false;
    window.airplane = null;

    // Clear old event listeners
    if (window.resizeListener) {
        window.removeEventListener('resize', window.resizeListener);
    }
    if (document.fullscreenListener) {
        document.removeEventListener('fullscreenchange', document.fullscreenListener);
    }

    // Setup canvas drawing size
    canvas.width = 800;
    canvas.height = 400;

    // Resize canvas function
    function resizeCanvas() {
        if (uiManager.isMobile()) {
            // Mobile version
            const vw = window.innerWidth;
            const vh = window.innerHeight;

            if (window.innerHeight > window.innerWidth) {
                // Portrait mode - hide canvas
                canvas.style.display = 'none';
            } else {
                // Landscape mode - fullscreen
                canvas.style.display = 'block';
                const controlHeight = 80;
                const maxHeight = vh - controlHeight;
                const maxWidth = vw;
                const ratio = Math.min(maxWidth / 800, maxHeight / 400);

                canvas.style.width = (800 * ratio) + 'px';
                canvas.style.height = (400 * ratio) + 'px';
                canvas.style.position = 'absolute';
                canvas.style.left = '50%';
                canvas.style.top = '50%';
                canvas.style.transform = 'translate(-50%, -50%)';
            }
        } else {
            // Desktop version
            if (document.fullscreenElement) {
                // Fullscreen mode
                const vw = window.innerWidth;
                const vh = window.innerHeight;
                const ratio = Math.min(vw / 800, vh / 400);
                canvas.style.width = (800 * ratio) + 'px';
                canvas.style.height = (400 * ratio) + 'px';
            } else {
                // Window mode
                const maxWidth = Math.min(1000, window.innerWidth - 40);
                const maxHeight = Math.min(500, window.innerHeight - 150);
                const ratio = Math.min(maxWidth / 800, maxHeight / 400);
                canvas.style.width = (800 * ratio) + 'px';
                canvas.style.height = (400 * ratio) + 'px';
            }
        }
    }

    resizeCanvas();

    // Save event listener references for cleanup
    window.resizeListener = resizeCanvas;
    document.fullscreenListener = resizeCanvas;
    window.addEventListener('resize', resizeCanvas);
    document.addEventListener('fullscreenchange', resizeCanvas);

    // Reset game time
    gameStartTime = Date.now();
    window.gameStartTime = gameStartTime;

    // Create new game engine
    game = new GameEngine(canvas);
    window.game = game;

    // Reset game state
    game.gameOver = false;
    game.paused = false;
    game.victory = false;

    // Create new player and boss
    player = new Player(100, 200);
    window.player = player;
    boss = new MimicBoss(400, 200, game);
    window.boss = boss;

    game.entities = [player, boss];

    console.log('Game initialized. Entities:', game.entities.length);
    console.log('Player position:', player.x, player.y);
    console.log('Boss position:', boss.x, boss.y);

    // Initialize mobile controls
    if (uiManager.isMobile() || uiManager.isDebugMode()) {
        uiManager.initMobileControls(game, player);
        console.log('Controls initialized for:', uiManager.isMobile() ? 'Mobile' : 'Debug mode');
    }

    // Start game loop
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    lastTime = 0;

    // Delay game loop start to ensure everything is initialized
    setTimeout(() => {
        gameLoop();
    }, 100);
}

// Game loop
function gameLoop(currentTime) {
    if (!lastTime) lastTime = currentTime;
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
    lastTime = currentTime;

    if (game) {
        // Always render, even when paused
        game.render(airplane, player);
        // Only update when not paused and not game over
        if (!game.paused && !game.gameOver) {
            game.update(deltaTime, player, airplane, giftBoxSystem, gameStartTime);
        }
    }

    animationId = requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    // Start menu music if needed
    audioSystem.startMenuMusicIfNeeded();

    // Fade out menu music
    setTimeout(() => {
        audioSystem.fadeOutMenuMusic();
    }, 500);

    // Hide start screen
    uiManager.hideStartScreen(() => {
        uiManager.showGameContainer();

        // Initialize game
        initializeGame();

        // Auto fullscreen on desktop
        uiManager.requestFullscreenIfDesktop();

        // Show guide window
        setTimeout(() => {
            uiManager.showGuide(game);
        }, 500);
    });
}

// Show guide
function showGuide() {
    uiManager.showGuide(game);
}

// Close guide
function closeGuide() {
    uiManager.closeGuide(game, player, boss, (message, duration) => {
        uiManager.showGameMessage(game, message, duration);
    });

    // Play game music
    audioSystem.playGameMusic();
}

// Toggle fullscreen
function toggleFullscreen() {
    uiManager.toggleFullscreen();
}

// Show game over screen
function showGameOverScreen(victory) {
    // Fade out game music
    audioSystem.fadeOutGameMusic();

    // Show game over UI
    uiManager.showGameOverScreen(victory, game ? game.score : 0, animationId);
}

// Restart game
function restartGame() {
    // Stop current game loop
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    // Hide game over screen
    uiManager.hideGameOverScreen();

    // Reset time
    lastTime = 0;

    // Reset airplane system
    airplane = null;
    airplaneSpawned = false;
    window.airplane = null;

    // Reset gift box system
    giftBoxSystem.triggered = false;
    giftBoxSystem.dropTimer = 0;

    // Reinitialize game
    initializeGame();

    // Start game directly, skip guide
    setTimeout(() => {
        if (game && player && boss) {
            // Reset boss state
            boss.health = boss.maxHealth;
            boss.phase = 1;
            boss.state = 'chest';
            boss.aiState = 'approach';
            boss.updateHealth();

            // Reset player state
            player.health = player.maxHealth;
            player.combo = 0;
            player.updateHealth();

            // Setup entrance animation
            player.x = -50;
            player.targetX = 100;
            boss.x = 850;
            boss.targetX = 400;

            // Start game
            game.paused = false;
            game.gameOver = false;
            game.victory = false;
            game.score = 0;
            game.updateUI();

            // Play game music
            audioSystem.playGameMusic();

            // Show message
            setTimeout(() => {
                uiManager.showGameMessage(game, 'ROUND 2!', 1000);
            }, 500);
        }
    }, 200);
}

// Open template
function openTemplate() {
    uiManager.openTemplate();
}

// Play menu music - 使用延遲引用避免初始化問題
function playMenuMusic() {
    const menuBGM = document.getElementById('menuBGM');
    const musicBtn = event?.target;

    if (!menuBGM) return;

    if (menuBGM.paused) {
        menuBGM.volume = 0.5;
        menuBGM.play().then(() => {
            if (musicBtn) musicBtn.textContent = '🔇 靜音';
        }).catch(err => {
            console.log('無法播放音樂:', err);
        });
    } else {
        menuBGM.pause();
        if (musicBtn) musicBtn.textContent = '🎵 播放音樂';
    }
}

// Make functions globally accessible
// Note: audioSystem and uiManager are already exposed in their modules
window.startGame = startGame;
window.showGuide = showGuide;
window.closeGuide = closeGuide;
window.toggleFullscreen = toggleFullscreen;
window.showGameOverScreen = showGameOverScreen;
window.restartGame = restartGame;
window.openTemplate = openTemplate;
window.playMenuMusic = playMenuMusic;
window.create3DTransformationEffect = create3DTransformationEffect;
window.create3DDeathEffect = create3DDeathEffect;

// Initialize UI on load
window.addEventListener('DOMContentLoaded', () => {
    audioSystem.init();
    uiManager.init();
    setupInitialMusicListener();
    console.log('Game ready!');
});

// Setup initial music listener for user interaction
function setupInitialMusicListener() {
    let musicStarted = false;
    const startMusic = (e) => {
        if (!musicStarted) {
            musicStarted = true;

            // Remove listeners immediately to prevent multiple triggers
            document.removeEventListener('click', startMusic);
            document.removeEventListener('keydown', startMusic);
            document.removeEventListener('touchstart', startMusic);

            const menuBGM = document.getElementById('menuBGM');
            if (menuBGM) {
                menuBGM.volume = 0.5;  // 50% volume
                menuBGM.play().then(() => {
                    console.log('背景音樂開始播放');
                    // Update music button state
                    const musicBtn = document.querySelector('.music-btn');
                    if (musicBtn) {
                        musicBtn.textContent = '🔇 靜音';
                    }
                    // Hide hint text
                    const hint = document.querySelector('.music-hint');
                    if (hint) {
                        hint.style.display = 'none';
                    }
                }).catch(err => {
                    console.log('音樂播放失敗:', err);
                    // Reset if failed
                    musicStarted = false;
                    // Re-add listeners
                    document.addEventListener('click', startMusic, { once: true });
                    document.addEventListener('keydown', startMusic, { once: true });
                    document.addEventListener('touchstart', startMusic, { once: true });
                });
            }
        }
    };

    // Listen for any user interaction with { once: true } for better performance
    document.addEventListener('click', startMusic, { once: false });
    document.addEventListener('keydown', startMusic, { once: false });
    document.addEventListener('touchstart', startMusic, { once: false });

    // Extra: mousemove hint
    let hintShown = false;
    const showHint = () => {
        if (!musicStarted && !hintShown) {
            hintShown = true;
            const hint = document.querySelector('.music-hint p');
            if (hint) {
                hint.style.fontSize = '12px';
                hint.style.opacity = '1';
                setTimeout(() => {
                    hint.style.fontSize = '10px';
                    hint.style.opacity = '0.8';
                }, 200);
            }
        }
    };
    document.addEventListener('mousemove', showHint, { once: true });
}

// Export for testing
export {
    game,
    player,
    boss,
    airplane,
    initializeGame,
    startGame,
    restartGame
};
