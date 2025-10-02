// UIManager.js - UI management system for screens, mobile controls, and game messages

export class UIManager {
    constructor() {
        this.elements = {};
        this.messageRenderOverride = null;
    }

    // Initialize UI elements
    init() {
        this.elements = {
            startScreen: document.getElementById('startScreen'),
            gameContainer: document.getElementById('gameContainer'),
            guideWindow: document.getElementById('guideWindow'),
            gameOverScreen: document.getElementById('gameOverScreen'),
            gameOverTitle: document.getElementById('gameOverTitle'),
            finalScore: document.getElementById('finalScore'),
            codeValue: document.getElementById('codeValue'),
            discountCode: document.getElementById('discountCode'),
            rotatePrompt: document.getElementById('rotatePrompt'),
            mobileControls: document.getElementById('mobileControls')
        };

        // Setup orientation listener
        this.setupOrientationListener();
    }

    // Check if device is mobile
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    // Check if debug mode is enabled
    isDebugMode() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('debug') === 'true';
    }

    // Check orientation and show rotate prompt if needed
    checkOrientation() {
        if (!this.elements.rotatePrompt) return;

        if (this.isMobile()) {
            // Check if portrait mode
            if (window.innerHeight > window.innerWidth) {
                this.elements.rotatePrompt.classList.add('show');
            } else {
                this.elements.rotatePrompt.classList.remove('show');
            }
        } else {
            this.elements.rotatePrompt.classList.remove('show');
        }
    }

    // Setup orientation listener
    setupOrientationListener() {
        window.addEventListener('orientationchange', () => this.checkOrientation());
        window.addEventListener('resize', () => this.checkOrientation());
        this.checkOrientation();
    }

    // Show start screen
    showStartScreen() {
        if (this.elements.startScreen) {
            this.elements.startScreen.style.display = 'flex';
            this.elements.startScreen.classList.remove('fadeOut');
        }
    }

    // Hide start screen with fade out
    hideStartScreen(callback) {
        if (!this.elements.startScreen) return;

        this.elements.startScreen.classList.add('fadeOut');

        setTimeout(() => {
            this.elements.startScreen.style.display = 'none';
            if (callback) callback();
        }, 1000);
    }

    // Show game container
    showGameContainer() {
        if (this.elements.gameContainer) {
            this.elements.gameContainer.classList.add('active');
        }
    }

    // Show guide window
    showGuide(game) {
        if (this.elements.guideWindow) {
            this.elements.guideWindow.classList.add('show');
        }
        if (game) {
            game.paused = true;
            console.log('遊戲暫停，等待引導關閉');
        }
    }

    // Close guide window
    closeGuide(game, player, boss, showMessageCallback) {
        if (this.elements.guideWindow) {
            this.elements.guideWindow.classList.remove('show');
        }

        if (game && player && boss) {
            game.paused = false;
            console.log('遊戲開始！角色入場中...');

            // Show fight message
            setTimeout(() => {
                if (showMessageCallback) {
                    showMessageCallback('FIGHT!', 1000);
                }
            }, 500);
        }
    }

    // Toggle fullscreen
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    // Request fullscreen (desktop only)
    requestFullscreenIfDesktop() {
        if (!this.isMobile()) {
            if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log('無法自動進入全螢幕:', err);
                });
            }
        }
    }

    // Show game over screen
    showGameOverScreen(victory, score, animationId) {
        const screen = this.elements.gameOverScreen;
        const title = this.elements.gameOverTitle;
        const finalScore = this.elements.finalScore;
        const codeValue = this.elements.codeValue;
        const discountCode = this.elements.discountCode;

        if (!screen) return;

        if (victory) {
            title.textContent = 'VICTORY!';
            title.className = 'game-over-title victory';
            codeValue.textContent = 'WINNER';
            discountCode.className = 'discount-code winner';
        } else {
            title.textContent = 'DEFEAT';
            title.className = 'game-over-title defeat';
            codeValue.textContent = 'FIGHTER';
            discountCode.className = 'discount-code fighter';
        }

        finalScore.textContent = score || 0;
        screen.classList.add('show');

        if (animationId) {
            cancelAnimationFrame(animationId);
        }
    }

    // Hide game over screen
    hideGameOverScreen() {
        if (this.elements.gameOverScreen) {
            this.elements.gameOverScreen.classList.remove('show');
        }
    }

    // Open template link based on result
    openTemplate() {
        const codeValue = this.elements.codeValue?.textContent;

        if (codeValue === 'WINNER') {
            window.open('https://lihi.cc/op2ya', '_blank');
        } else if (codeValue === 'FIGHTER') {
            window.open('https://lihi.cc/YCw6a', '_blank');
        } else {
            window.open('https://lihi.cc/QRztO', '_blank');
        }
    }

    // Initialize mobile controls
    initMobileControls(game, player) {
        if (this.elements.mobileControls) {
            this.elements.mobileControls.style.display = 'block';
        }

        const controls = document.querySelectorAll('.control-btn');

        controls.forEach(btn => {
            const key = btn.dataset.key;

            // Touch events
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (game && game.keys) {
                    game.keys[key] = true;
                    console.log('Touch start:', key);
                    // Special handling for attack button
                    if (key === ' ' && player) {
                        player.attack(game);
                    }
                }
                btn.style.background = 'rgba(255, 204, 102, 0.9)';
            });

            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                if (game && game.keys) {
                    game.keys[key] = false;
                    console.log('Touch end:', key);
                }
                btn.style.background = 'rgba(139, 105, 20, 0.7)';
            });

            btn.addEventListener('touchcancel', (e) => {
                e.preventDefault();
                if (game && game.keys) {
                    game.keys[key] = false;
                }
                btn.style.background = 'rgba(139, 105, 20, 0.7)';
            });

            // Mouse events (for desktop testing)
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                if (game && game.keys) {
                    game.keys[key] = true;
                    console.log('Mouse down:', key);
                    // Special handling for attack button
                    if (key === ' ' && player) {
                        player.attack(game);
                    }
                }
                btn.style.background = 'rgba(255, 204, 102, 0.9)';
            });

            btn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                if (game && game.keys) {
                    game.keys[key] = false;
                    console.log('Mouse up:', key);
                }
                btn.style.background = 'rgba(139, 105, 20, 0.7)';
            });

            btn.addEventListener('mouseleave', (e) => {
                if (game && game.keys) {
                    game.keys[key] = false;
                }
                btn.style.background = 'rgba(139, 105, 20, 0.7)';
            });
        });

        console.log('Mobile controls initialized');
    }

    // Show game message (like "FIGHT!", "ROUND 2!")
    showGameMessage(game, message, duration) {
        if (!game || !game.ctx) return;

        const startTime = Date.now();
        const originalRender = game.render.bind(game);

        game.render = function(airplane, player) {
            originalRender(airplane, player);

            const elapsed = Date.now() - startTime;
            if (elapsed < duration) {
                const alpha = 1 - (elapsed / duration);
                const scale = 1 + (elapsed / duration) * 0.5;

                this.ctx.save();
                this.ctx.fillStyle = `rgba(255, 204, 102, ${alpha})`;
                this.ctx.font = `${30 * scale}px "Press Start 2P"`;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(message, this.width/2, this.height/2);
                this.ctx.restore();
            } else {
                game.render = originalRender;
            }
        };
    }
}

// Create singleton instance
export const uiManager = new UIManager();

// Expose globally immediately
if (typeof window !== 'undefined') {
    window.uiManager = uiManager;
}
