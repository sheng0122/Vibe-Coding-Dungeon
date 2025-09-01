/**
 * 統一的遊戲引擎 - 合併 gameEngine.js 和 game-engine.js 的最佳功能
 * 
 * 來源:
 * - game-engine.js: 主架構、相機系統、FPS追蹤、Sprite載入
 * - gameEngine.js: 禮盒系統、全螢幕支援、遊戲時間顯示
 */
class GameEngine {
    constructor(canvas, config = {}) {
        if (!canvas) {
            throw new Error('Canvas element is required');
        }
        
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 關閉圖像平滑，確保像素藝術風格
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.mozImageSmoothingEnabled = false;
        this.ctx.webkitImageSmoothingEnabled = false;
        this.ctx.msImageSmoothingEnabled = false;
        
        // Canvas 尺寸
        this.width = config.width || canvas.width || 800;
        this.height = config.height || canvas.height || 400;
        canvas.width = this.width;
        canvas.height = this.height;
        
        // 遊戲狀態
        this.running = false;
        this.paused = false;
        this.debug = config.debug || false;
        this.gameOver = false;
        this.victory = false;
        
        // 時間管理
        this.lastTime = 0;
        this.deltaTime = 0;
        this.fps = config.fps || 60;
        this.frameCount = 0;
        this.targetFrameTime = 1000 / this.fps;
        
        // 遊戲時間追蹤
        this.gameStartTime = null;
        this.gameDuration = 0;
        
        // 實體管理
        this.entities = [];
        this.particles = [];
        this.projectiles = [];
        
        // 系統管理
        this.systems = new Map();
        
        // 相機系統 (來自 game-engine.js)
        this.camera = {
            x: 0,
            y: 0,
            shake: 0,
            shakeIntensity: 0,
            shakeDecay: 0.95
        };
        
        // 輸入管理
        this.keys = {};
        this.mouse = {
            x: 0,
            y: 0,
            clicked: false
        };
        
        // 遊戲資料
        this.score = 0;
        this.level = 1;
        
        // 資源管理
        this.sprites = {};
        this.sounds = {};
        this.loaded = false;
        
        // 事件系統
        this.events = new Map();
        
        // 禮盒系統 (來自 gameEngine.js)
        this.giftBoxSystem = {
            triggered: false,
            dropTimer: 0,
            dropInterval: 10000, // 10秒
            lastDropTime: 0
        };
        
        // 初始化
        this.setupInputHandlers();
        this.loadResources();
    }
    
    /**
     * 設置輸入處理
     */
    setupInputHandlers() {
        // 鍵盤輸入
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // ESC 鍵退出全螢幕 (來自 gameEngine.js)
            if (e.key === 'Escape' && document.fullscreenElement) {
                document.exitFullscreen();
            }
            
            // F 鍵切換全螢幕 (來自 gameEngine.js)
            if (e.key === 'f' || e.key === 'F') {
                this.toggleFullscreen();
            }
            
            // P 鍵暫停
            if (e.key === 'p' || e.key === 'P') {
                this.togglePause();
            }
            
            // 防止預設行為（除了 F5 刷新等）
            if (!['F5', 'F11', 'F12'].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
            if (!['F5', 'F11', 'F12'].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        // 滑鼠輸入
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        
        this.canvas.addEventListener('mousedown', () => {
            this.mouse.clicked = true;
        });
        
        this.canvas.addEventListener('mouseup', () => {
            this.mouse.clicked = false;
        });
    }
    
    /**
     * 切換全螢幕
     */
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('無法進入全螢幕:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    /**
     * 切換暫停
     */
    togglePause() {
        this.paused = !this.paused;
        this.emit('pause', this.paused);
    }
    
    /**
     * 載入資源
     */
    loadResources() {
        // 載入背景圖
        const backgroundImage = new Image();
        backgroundImage.src = 'Assets/Backgrounds/castle-background.png';
        backgroundImage.onload = () => {
            this.sprites.background = backgroundImage;
        };
        
        // 可以擴展載入更多資源
        this.loaded = true;
    }
    
    /**
     * 註冊系統
     */
    registerSystem(name, system) {
        this.systems.set(name, system);
        if (system.init) {
            system.init(this);
        }
    }
    
    /**
     * 取得系統
     */
    getSystem(name) {
        return this.systems.get(name);
    }
    
    /**
     * 移除系統
     */
    removeSystem(name) {
        const system = this.systems.get(name);
        if (system && system.destroy) {
            system.destroy(this);
        }
        this.systems.delete(name);
    }
    
    /**
     * 開始遊戲
     */
    start() {
        if (this.running) return;
        
        this.running = true;
        this.gameStartTime = Date.now();
        this.lastTime = performance.now();
        this.gameLoop();
        
        this.emit('start');
    }
    
    /**
     * 停止遊戲
     */
    stop() {
        this.running = false;
        this.emit('stop');
    }
    
    /**
     * 遊戲主循環
     */
    gameLoop(currentTime = 0) {
        if (!this.running) return;
        
        // 計算 deltaTime
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // 限制 deltaTime 防止過大
        if (this.deltaTime > 100) {
            this.deltaTime = 16;
        }
        
        // 更新和渲染
        if (!this.paused) {
            this.update(this.deltaTime / 1000); // 轉換為秒
        }
        this.render();
        
        // FPS 計算
        this.frameCount++;
        
        // 繼續循環
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    /**
     * 更新遊戲邏輯
     */
    update(deltaTime) {
        if (this.gameOver || this.victory) return;
        
        // 更新遊戲時間
        this.gameDuration = (Date.now() - this.gameStartTime) / 1000;
        this.updateGameTime();
        
        // 更新禮盒系統 (來自 gameEngine.js)
        this.updateGiftBoxSystem(deltaTime);
        
        // 更新相機震動
        if (this.camera.shake > 0) {
            this.camera.shake *= this.camera.shakeDecay;
            if (this.camera.shake < 0.01) {
                this.camera.shake = 0;
            }
        }
        
        // 更新所有系統
        for (const [name, system] of this.systems) {
            if (system.update) {
                try {
                    system.update(deltaTime, this);
                } catch (error) {
                    console.error(`System ${name} update error:`, error);
                }
            }
        }
        
        // 更新實體
        this.entities.forEach(entity => {
            if (entity.update) {
                entity.update(deltaTime, this);
            }
        });
        
        // 更新粒子
        this.particles = this.particles.filter(p => {
            p.life -= deltaTime;
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            if (p.vy !== undefined) {
                p.vy += 500 * deltaTime; // 重力
            }
            return p.life > 0;
        });
        
        // 更新投射物
        this.projectiles = this.projectiles.filter(p => {
            if (p.update) p.update(deltaTime, this);
            return p.active !== false;
        });
        
        // 發送更新事件
        this.emit('update', deltaTime);
    }
    
    /**
     * 更新遊戲時間顯示 (來自 gameEngine.js)
     */
    updateGameTime() {
        const elapsed = Math.floor(this.gameDuration);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // 如果有 UI 元素，更新它
        const gameTimeElement = document.getElementById('gameTime');
        if (gameTimeElement) {
            gameTimeElement.textContent = timeString;
        }
        
        return timeString;
    }
    
    /**
     * 更新禮盒系統 (來自 gameEngine.js)
     */
    updateGiftBoxSystem(deltaTime) {
        if (this.giftBoxSystem.triggered) {
            this.giftBoxSystem.dropTimer += deltaTime;
            
            if (this.giftBoxSystem.dropTimer >= this.giftBoxSystem.dropInterval / 1000) {
                this.emit('giftbox-drop');
                this.giftBoxSystem.dropTimer = 0;
            }
        }
    }
    
    /**
     * 渲染遊戲畫面
     */
    render() {
        // 清空畫布
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // 保存狀態
        this.ctx.save();
        
        // 應用相機震動
        if (this.camera.shake > 0) {
            const shakeX = (Math.random() - 0.5) * this.camera.shake * this.camera.shakeIntensity;
            const shakeY = (Math.random() - 0.5) * this.camera.shake * this.camera.shakeIntensity;
            this.ctx.translate(shakeX, shakeY);
        }
        
        // 應用相機位置
        this.ctx.translate(-this.camera.x, -this.camera.y);
        
        // 渲染背景
        if (this.sprites.background) {
            this.ctx.drawImage(this.sprites.background, 0, 0, this.width, this.height);
        }
        
        // 渲染所有系統
        for (const [name, system] of this.systems) {
            if (system.render) {
                try {
                    system.render(this.ctx, this);
                } catch (error) {
                    console.error(`System ${name} render error:`, error);
                }
            }
        }
        
        // 渲染實體
        this.entities.forEach(entity => {
            if (entity.render) {
                entity.render(this.ctx, this);
            }
        });
        
        // 渲染投射物
        this.projectiles.forEach(p => {
            if (p.render) {
                p.render(this.ctx, this);
            }
        });
        
        // 渲染粒子
        this.particles.forEach(p => {
            if (p.render) {
                p.render(this.ctx);
            } else {
                // 預設粒子渲染
                this.ctx.fillStyle = p.color || 'white';
                this.ctx.globalAlpha = p.alpha || 1;
                this.ctx.fillRect(p.x, p.y, p.size || 2, p.size || 2);
                this.ctx.globalAlpha = 1;
            }
        });
        
        // 恢復狀態
        this.ctx.restore();
        
        // 渲染 UI (不受相機影響)
        this.renderUI();
        
        // 發送渲染事件
        this.emit('render');
    }
    
    /**
     * 渲染 UI
     */
    renderUI() {
        // Debug 模式顯示 FPS
        if (this.debug) {
            this.ctx.fillStyle = 'yellow';
            this.ctx.font = '12px monospace';
            this.ctx.fillText(`FPS: ${Math.round(1000 / this.deltaTime)}`, 10, 20);
            this.ctx.fillText(`Entities: ${this.entities.length}`, 10, 35);
            this.ctx.fillText(`Particles: ${this.particles.length}`, 10, 50);
            this.ctx.fillText(`Time: ${this.updateGameTime()}`, 10, 65);
        }
        
        // 暫停提示
        if (this.paused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '30px "Press Start 2P", monospace';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.width / 2, this.height / 2);
            this.ctx.textAlign = 'left';
        }
    }
    
    /**
     * 觸發相機震動
     */
    shakeCamera(intensity = 10, duration = 0.5) {
        this.camera.shake = 1;
        this.camera.shakeIntensity = intensity;
        this.camera.shakeDecay = Math.pow(0.01, 1 / (duration * this.fps));
    }
    
    /**
     * 添加實體
     */
    addEntity(entity) {
        this.entities.push(entity);
        if (entity.init) {
            entity.init(this);
        }
    }
    
    /**
     * 移除實體
     */
    removeEntity(entity) {
        const index = this.entities.indexOf(entity);
        if (index > -1) {
            if (entity.destroy) {
                entity.destroy(this);
            }
            this.entities.splice(index, 1);
        }
    }
    
    /**
     * 添加粒子
     */
    addParticle(particle) {
        this.particles.push(particle);
    }
    
    /**
     * 添加投射物
     */
    addProjectile(projectile) {
        this.projectiles.push(projectile);
    }
    
    /**
     * 事件系統 - 監聽事件
     */
    on(event, handler) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(handler);
    }
    
    /**
     * 事件系統 - 移除監聽
     */
    off(event, handler) {
        if (this.events.has(event)) {
            const handlers = this.events.get(event);
            const index = handlers.indexOf(handler);
            if (index > -1) {
                handlers.splice(index, 1);
            }
        }
    }
    
    /**
     * 事件系統 - 觸發事件
     */
    emit(event, data) {
        if (this.events.has(event)) {
            this.events.get(event).forEach(handler => {
                try {
                    handler(data);
                } catch (error) {
                    console.error(`Event handler error for ${event}:`, error);
                }
            });
        }
    }
    
    /**
     * 清理資源
     */
    destroy() {
        this.stop();
        this.systems.clear();
        this.entities = [];
        this.particles = [];
        this.projectiles = [];
        this.events.clear();
        
        // 移除事件監聽
        document.removeEventListener('keydown', this.setupInputHandlers);
        document.removeEventListener('keyup', this.setupInputHandlers);
    }
}

// 導出
export default GameEngine;