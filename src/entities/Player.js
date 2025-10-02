/**
 * Player - 玩家角色類別
 * 從 index.html:2703-3199 完整提取 (497行)
 * 包含完整的動畫、戰鬥、Buff系統、物理
 */

import { BuffSystem } from '../systems/BuffSystem.js';
import { CollisionDetector } from '../utils/CollisionDetector.js';
import { GiftBox } from './GiftBox.js';

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 96;  // 改為 96x96
        this.height = 96; // 改為 96x96
        
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.vx = 0;
        this.vy = 0;
        this.speed = 250;
        this.baseSpeed = 250;  // 基礎速度
        this.jumpPower = 450;
        this.grounded = false;
        this.facing = 1;  // 1=右, -1=左
        
        this.combo = 0;
        this.attackCooldown = 0;
        this.baseAttackCooldown = 0.5;  // 基礎攻擊冷卻
        
        // Buff 系統
        this.invincible = false;
        this.speedBoost = false;
        this.doubleAttack = false;
        this.lifeSteal = false;
        this.buffTimer = 0;
        this.buffType = null;
        this.attackMultiplier = 1;
        
        // 動畫系統
        this.animations = {
            attack: [],
            idle: [],
            walk: [],
            jump: [],
            hurt: []
        };
        this.currentAnimation = 'idle';  // 預設顯示待機動畫
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.animationSpeed = 0.08; // 每幀0.08秒
        
        // 載入動畫
        this.loadAnimations();
    }
    
    loadAnimations() {
        // 載入攻擊動畫 (4幀)
        for (let i = 1; i <= 4; i++) {
            const img = new Image();
            img.src = `public/assets/sprites/player/Attack/player_attack_frame${i}.png`;
            img.onload = () => {
                console.log(`Loaded player attack frame ${i}`);
            };
            img.onerror = () => {
                console.error(`Failed to load player attack frame ${i}`);
            };
            this.animations.attack.push(img);
        }

        // 載入待機動畫 (只使用單一幀 idle-1.png)
        const idleImg = new Image();
        idleImg.src = 'public/assets/sprites/player/Idle/idle-1.png';
        idleImg.onload = () => {
            console.log('Loaded player idle frame');
        };
        idleImg.onerror = () => {
            console.error('Failed to load player idle frame');
        };
        this.animations.idle.push(idleImg);

        // 載入行走動畫 (6幀)
        for (let i = 1; i <= 6; i++) {
            const walkImg = new Image();
            walkImg.src = `public/assets/sprites/player/Walk/player_walk_frame${i}.png`;
            walkImg.onload = () => {
                console.log(`Loaded player walk frame ${i}`);
            };
            walkImg.onerror = () => {
                console.error(`Failed to load player walk frame ${i}`);
            };
            this.animations.walk.push(walkImg);
        }
    }
    
    update(deltaTime, game) {
        // 安全檢查 deltaTime
        if (!deltaTime || isNaN(deltaTime)) {
            deltaTime = 0.016; // 預設 60fps
        }
        
        // 更新 Buff 計時器
        if (this.buffTimer > 0) {
            this.buffTimer -= deltaTime;
            
            // Buff 結束處理
            if (this.buffTimer <= 0) {
                this.endBuff();
            }
        }
        
        
        // 入場動畫
        if (this.targetX !== undefined) {
            const dx = this.targetX - this.x;
            if (Math.abs(dx) > 5) {
                this.x += dx * 0.1;
            } else {
                this.x = this.targetX;
                delete this.targetX;
            }
        }
        
        // 輸入處理
        if (!this.targetX && game.keys['ArrowLeft']) {
            this.vx = -this.speed;
            this.facing = -1;
        } else if (!this.targetX && game.keys['ArrowRight']) {
            this.vx = this.speed;
            this.facing = 1;
        } else {
            this.vx *= 0.8;
        }
        
        if (game.keys['ArrowUp'] && this.grounded) {
            this.vy = -this.jumpPower;
            this.grounded = false;
        }
        
        if (game.keys[' '] && this.attackCooldown <= 0) {
            this.attack(game);
        }
        
        // 物理
        this.vy += 800 * deltaTime;
        
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        
        // 邊界
        this.x = Math.max(0, Math.min(this.x, game.width - this.width));
        
        // 地面
        if (this.y + this.height >= game.height - 60) {
            this.y = game.height - 60 - this.height;
            this.vy = 0;
            this.grounded = true;
        }
        
        // 更新冷卻
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        // 更新UI
        this.updateHealth();
        document.getElementById('combo').textContent = this.combo;
        
        // 更新動畫
        this.updateAnimation(deltaTime);
    }
    
    playAnimation(animationName) {
        if (this.currentAnimation !== animationName) {
            this.currentAnimation = animationName;
            this.animationFrame = 0;
            this.animationTimer = 0;
        }
    }
    
    updateAnimation(deltaTime) {
        // 決定要播放的動畫
        if (this.attackCooldown <= 0) {  // 沒有在攻擊時
            if (Math.abs(this.vx) > 10 && this.grounded) {
                // 在地面上移動時播放行走動畫
                if (this.currentAnimation !== 'walk') {
                    this.playAnimation('walk');
                }
            } else if (Math.abs(this.vx) < 10 && this.grounded) {
                // 在地面上靜止時播放待機動畫
                if (this.currentAnimation !== 'idle') {
                    this.playAnimation('idle');
                }
            }
        }
        
        if (!this.currentAnimation || !this.animations[this.currentAnimation]) return;
        
        const frames = this.animations[this.currentAnimation];
        if (frames.length === 0) return;
        
        this.animationTimer += deltaTime;
        
        if (this.animationTimer >= this.animationSpeed) {
            this.animationTimer = 0;
            this.animationFrame++;
            
            // 攻擊動畫播放完畢，切換到待機或行走
            if (this.currentAnimation === 'attack' && this.animationFrame >= frames.length) {
                if (Math.abs(this.vx) > 10 && this.grounded) {
                    this.playAnimation('walk');
                } else {
                    this.playAnimation('idle');
                }
            }
            
            // 行走動畫循環
            if (this.currentAnimation === 'walk' && this.animationFrame >= frames.length) {
                this.animationFrame = 0;
            }
            
            // Idle 動畫 (單一幀，不需要循環)
            if (this.currentAnimation === 'idle') {
                this.animationFrame = 0;  // 始終保持在第一幀
            }
        }
    }
    
    attack(game) {
        // 速度加成時攻擊速度也加快
        this.attackCooldown = this.speedBoost ? this.baseAttackCooldown / 2.5 : this.baseAttackCooldown;
        
        // 播放攻擊動畫
        if (this.animations.attack.length > 0) {
            this.playAnimation('attack');
        }
        
        const baseDamage = 10;
        const attackBox = {
            x: this.x + (this.facing === 1 ? this.width : -20),
            y: this.y + 20,
            width: 20,
            height: this.height - 40,
            damage: baseDamage * this.attackMultiplier,  // 應用攻擊倍率
            owner: this,
            active: true,
            life: 0.3,  // 增加攻擊判定時間從0.1秒到0.3秒
            lifeSteal: this.lifeSteal,  // 傳遞吸血屬性
            
            update(deltaTime) {
                this.life -= deltaTime;
                if (this.life <= 0) {
                    this.active = false;
                }
            },
            
            render(ctx) {
                // 攻擊判定框不顯示視覺效果
            }
        };
        
        game.projectiles.push(attackBox);
    }
    
    onHitConfirmed(damage) {
        this.combo++;
        game.score += 10 * this.combo;
        
        // 顯示 "ctrl+c" 或 "ctrl+v" 文字特效（隨機）
        if (game && game.addTextEffect) {
            // 隨機選擇文字（70% ctrl+v, 30% ctrl+c）
            const textOptions = ['ctrl+v', 'ctrl+v', 'ctrl+v', 'ctrl+v', 'ctrl+v', 'ctrl+v', 'ctrl+v', 'ctrl+c', 'ctrl+c', 'ctrl+c'];
            const randomText = textOptions[Math.floor(Math.random() * textOptions.length)];
            
            // 根據狀態選擇顏色
            let textColor = '#ffcc66'; // 預設黃色
            if (this.buffType === 'vampire') {
                textColor = '#ff00ff'; // 吸血時紫色
            } else if (this.buffType === 'invincible') {
                textColor = '#00ff00'; // 無敵時綠色
            } else if (this.buffType === 'speed') {
                textColor = '#00ffff'; // 加速時青色
            } else if (this.combo > 5) {
                textColor = '#ff6600'; // 高連擊時橙色
            }
            
            // ctrl+c 時可以用稍微不同的顏色變化
            if (randomText === 'ctrl+c' && textColor === '#ffcc66') {
                textColor = '#66ccff'; // ctrl+c 預設時用淺藍色
            }
            
            // 在玩家上方顯示文字
            game.addTextEffect(
                this.x + this.width/2, 
                this.y - 20, 
                randomText, 
                textColor
            );
        }
        
        // 吸血效果
        if (this.lifeSteal && damage) {
            this.health = Math.min(this.health + damage, this.maxHealth);
            this.updateHealth();
            // 顯示吸血效果
            game.addParticle(this.x + this.width/2, this.y, 'heal');
        }
    }
    
    // 應用 Buff 效果
    applyBuff(buffType) {
        this.buffType = buffType;
        this.buffTimer = 10; // 10秒持續時間（除了被祖）
        
        switch(buffType) {
            case 'invincible':
                // "這是一個很棒的想法" - 無敵10秒
                this.invincible = true;
                break;
                
            case 'speed':
                // "Run Don't walk" - 速度2.5倍
                this.speedBoost = true;
                this.speed = this.baseSpeed * 2.5;
                break;
                
            case 'vampire':
                // "複製貼上" - 攻擊力1.5倍+吸血
                this.doubleAttack = true;
                this.lifeSteal = true;
                this.attackMultiplier = 1.5;
                break;
                
            case 'cursed':
                // "被祖了" - 直接死亡
                this.buffTimer = 0;
                setTimeout(() => {
                    this.health = 0;
                    this.updateHealth();
                    game.gameOver = true;
                    showGameOverScreen(false);
                }, 100);
                break;
        }
    }
    
    // 結束 Buff 效果
    endBuff() {
        if (this.buffType === 'invincible') {
            // 無敵結束後補滿血
            this.health = this.maxHealth;
            this.updateHealth();
        }
        
        // 重置所有 buff 狀態
        this.invincible = false;
        this.speedBoost = false;
        this.speed = this.baseSpeed;
        this.doubleAttack = false;
        this.lifeSteal = false;
        this.attackMultiplier = 1;
        this.buffType = null;
    }
    
    // 掉落禮盒的通用方法
    dropGiftBox(game) {
        // 隨機位置掉落（避免太靠近邊緣）
        const x = Math.random() * (game.width - 100) + 50;
        const y = -50;  // 從天空掉落
        
        const giftBox = new GiftBox(x, y, game);
        game.entities.push(giftBox);
        
        // 顯示掉落提示
        game.addParticle(x + 25, y + 60, 'gold');
        console.log('Gift box dropped at:', x, y);
    }
    
    takeDamage(damage) {
        // 無敵狀態不受傷害
        if (this.invincible) {
            return;
        }
        
        const oldHealth = this.health;
        this.health -= damage;
        this.health = Math.max(0, this.health);
        this.combo = 0;
        
        // 檢查是否觸發禮盒掉落（血量首次降到50%或以下）
        if (!giftBoxSystem.triggered && oldHealth > this.maxHealth * 0.5 && this.health <= this.maxHealth * 0.5) {
            giftBoxSystem.triggered = true;
            giftBoxSystem.dropTimer = 0;  // 重置計時器
            this.dropGiftBox(game);
            console.log('First gift box triggered! Recurring drops every 10 seconds.');
        }
        
        this.updateHealth();
        
        if (this.health <= 0) {
            game.gameOver = true;
            showGameOverScreen(false);
        }
    }
    
    updateHealth() {
        const percent = (this.health / this.maxHealth) * 100;
        document.getElementById('playerHP').textContent = `${this.health}/${this.maxHealth}`;
        document.getElementById('playerHealthBar').style.width = percent + '%';
    }
    
    render(ctx) {
        ctx.save();
        
        // Buff 剩餘時間顯示（Three.js 特效在 GameEngine 中處理）
        if (this.buffType && this.buffTimer > 0) {
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.font = '10px "Press Start 2P"';
            ctx.textAlign = 'center';
            ctx.fillText(Math.ceil(this.buffTimer) + 's', this.x + this.width/2, this.y - 10);
            ctx.restore();
        }
        
        // 優先顯示動畫（攻擊或待機）
        if (this.currentAnimation && this.animations[this.currentAnimation].length > 0) {
            const frames = this.animations[this.currentAnimation];
            const frameIndex = Math.min(this.animationFrame, frames.length - 1);
            const currentFrame = frames[frameIndex];
            
            if (currentFrame && currentFrame.complete && currentFrame.width > 0) {
                ctx.save();
                if (this.facing === -1) {
                    ctx.scale(-1, 1);
                    ctx.drawImage(currentFrame, -this.x - this.width, this.y, this.width, this.height);
                } else {
                    ctx.drawImage(currentFrame, this.x, this.y, this.width, this.height);
                }
                ctx.restore();
                ctx.restore();
                return; // 顯示動畫後直接返回
            }
        }
        
        // 如果沒有當前動畫，嘗試顯示待機圖片
        if (!this.currentAnimation && this.animations.idle.length > 0) {
            const idleFrame = this.animations.idle[0];
            if (idleFrame && idleFrame.complete && idleFrame.width > 0) {
                ctx.save();
                if (this.facing === -1) {
                    ctx.scale(-1, 1);
                    ctx.drawImage(idleFrame, -this.x - this.width, this.y, this.width, this.height);
                } else {
                    ctx.drawImage(idleFrame, this.x, this.y, this.width, this.height);
                }
                ctx.restore();
                ctx.restore();
                return; // 顯示待機圖片後直接返回
            }
        }
        
        // 鏡像處理 - 面向左時翻轉（只在沒有動畫時使用）
        if (this.facing === -1) {
            ctx.scale(-1, 1);
            ctx.translate(-this.x * 2 - this.width, 0);
        }
        
        // 放大2倍的騎士造型（沒有動畫時顯示）
        // 頭盔
        ctx.fillStyle = '#999999';
        ctx.fillRect(this.x + 16, this.y + 8, 32, 32);
        
        // 眼睛縫隙
        ctx.fillStyle = '#333333';
        ctx.fillRect(this.x + 22, this.y + 18, 8, 3);
        ctx.fillRect(this.x + 34, this.y + 18, 8, 3);
        
        // 身體(盔甲)
        ctx.fillStyle = '#cccccc';
        ctx.fillRect(this.x + 16, this.y + 40, 32, 32);
        
        // 盔甲細節
        ctx.fillStyle = '#999999';
        ctx.fillRect(this.x + 28, this.y + 45, 8, 20);
        
        // 腿
        ctx.fillStyle = '#777777';
        ctx.fillRect(this.x + 20, this.y + 72, 10, 24);
        ctx.fillRect(this.x + 34, this.y + 72, 10, 24);
        
        // 劍 (攻擊時顯示) - 調整顯示時間以配合新的攻擊窗口
        if (this.attackCooldown > 0.2) {  // 從0.3改為0.2，讓劍顯示更久
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(this.x + 48, this.y + 36, 24, 6);
            ctx.fillRect(this.x + 72, this.y + 32, 6, 16);
            // 劍柄
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(this.x + 44, this.y + 36, 8, 6);
        }
        
        ctx.restore();
    }
}

// Boss類
// 飛機類

export { Player };
