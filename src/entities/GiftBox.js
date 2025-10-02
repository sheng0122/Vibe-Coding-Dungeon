/**
 * GiftBox - 禮盒掉落系統
 * 從 index.html:4948-5254 提取
 * 觸發條件：玩家血量<50%，每10秒掉落一次
 */

import { BuffTypes, BuffConfig } from '../systems/BuffSystem.js';

export class GiftBox {
    constructor(x, y, game) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 50;
        this.game = game;
        this.vy = 0;
        this.grounded = false;
        this.collected = false;
        this.isGiftBox = true;

        // 禮盒效果列表（使用 BuffConfig）
        this.effects = [
            { type: BuffTypes.INVINCIBLE, ...BuffConfig[BuffTypes.INVINCIBLE] },
            { type: BuffTypes.SPEED, ...BuffConfig[BuffTypes.SPEED] },
            { type: BuffTypes.VAMPIRE, ...BuffConfig[BuffTypes.VAMPIRE] },
            { type: BuffTypes.CURSED, ...BuffConfig[BuffTypes.CURSED] }
        ];
    }

    update(deltaTime, game) {
        if (this.collected) return;

        // 重力
        this.vy += 800 * deltaTime;
        this.y += this.vy * deltaTime;

        // 落地
        if (this.y + this.height >= game.height - 60) {
            this.y = game.height - 60 - this.height;
            this.vy = 0;
            this.grounded = true;
        }
    }

    collect(player) {
        if (this.collected) return;
        this.collected = true;

        // 隨機選擇效果
        const effect = this.effects[Math.floor(Math.random() * this.effects.length)];

        // 顯示效果 UI（先顯示UI）
        this.showEffectUI(effect);

        // 延遲一點播放語音，確保UI已經顯示
        setTimeout(() => {
            this.playGiftSound(effect.type);
        }, 100);

        // 應用效果到玩家
        setTimeout(() => {
            player.applyBuff(effect.type);
            // 從實體列表移除禮盒
            const index = this.game.entities.indexOf(this);
            if (index > -1) {
                this.game.entities.splice(index, 1);
            }
        }, 1500);  // 1.5秒後應用效果

        console.log(`Gift box collected! Effect: ${effect.type}`);
    }

    showEffectUI(effect) {
        // 凍結遊戲
        this.game.paused = true;

        // 檢測是否為手機橫向模式
        const isMobileLandscape = window.innerWidth <= 1024 &&
                                  window.innerHeight <= 768 &&
                                  window.matchMedia('(orientation: landscape)').matches;

        // 根據螢幕模式調整大小
        const iconSize = isMobileLandscape ? 150 : 200;
        const glowSize = isMobileLandscape ? 180 : 280;
        const containerSize = isMobileLandscape ? 180 : 250;
        const padding = isMobileLandscape ? '20px' : '40px';
        const titleSize = isMobileLandscape ? '16px' : '24px';
        const descSize = isMobileLandscape ? '10px' : '14px';

        // 創建效果顯示層
        const effectDiv = document.createElement('div');
        effectDiv.style.position = 'fixed';
        effectDiv.style.top = '50%';
        effectDiv.style.left = '50%';
        effectDiv.style.transform = 'translate(-50%, -50%)';
        effectDiv.style.zIndex = '5000';
        effectDiv.style.background = 'rgba(0, 0, 0, 0.9)';
        effectDiv.style.border = `3px solid ${effect.color}`;
        effectDiv.style.padding = padding;
        effectDiv.style.borderRadius = '10px';
        effectDiv.style.textAlign = 'center';
        effectDiv.style.fontFamily = '"Press Start 2P", cursive';
        effectDiv.style.animation = 'fadeIn 0.5s';
        effectDiv.style.maxWidth = isMobileLandscape ? '70vw' : 'auto';
        effectDiv.style.maxHeight = isMobileLandscape ? '90vh' : 'auto';

        // 效果圖標容器（顯示對應圖片）
        const iconContainer = document.createElement('div');
        iconContainer.style.width = containerSize + 'px';
        iconContainer.style.height = containerSize + 'px';
        iconContainer.style.margin = isMobileLandscape ? '0 auto 15px' : '0 auto 30px';
        iconContainer.style.position = 'relative';
        iconContainer.style.display = 'flex';
        iconContainer.style.alignItems = 'center';
        iconContainer.style.justifyContent = 'center';

        // 背景光環效果（改為脈動而非旋轉）
        const bgGlow = document.createElement('div');
        bgGlow.style.position = 'absolute';
        bgGlow.style.width = glowSize + 'px';
        bgGlow.style.height = glowSize + 'px';
        bgGlow.style.background = `radial-gradient(circle, ${effect.color}60 0%, ${effect.color}30 40%, transparent 70%)`;
        bgGlow.style.animation = 'glowPulse 2s ease-in-out infinite';
        bgGlow.style.pointerEvents = 'none';
        iconContainer.appendChild(bgGlow);

        // 圖片容器
        const icon = document.createElement('div');
        icon.style.width = iconSize + 'px';
        icon.style.height = iconSize + 'px';
        icon.style.position = 'relative';
        icon.style.borderRadius = '15px';
        icon.style.overflow = 'hidden';
        icon.style.zIndex = '2';

        // 如果有圖片，載入圖片
        if (effect.image) {
            const img = document.createElement('img');
            img.src = effect.image;
            img.style.width = '100%';
            img.style.height = '100%';
            img.style.objectFit = 'contain';
            img.style.borderRadius = '15px';
            // 增強的光暈效果（配合動畫的閃爍）
            img.style.filter = `
                drop-shadow(0 0 30px ${effect.color})
                drop-shadow(0 0 60px ${effect.color})
                drop-shadow(0 0 90px ${effect.color}80)
            `;
            icon.appendChild(img);

            // 如果圖片載入失敗，顯示顏色方塊
            img.onerror = () => {
                img.remove();
                icon.style.background = `linear-gradient(135deg, ${effect.color}, ${effect.color}80)`;
                icon.style.boxShadow = `
                    0 0 40px ${effect.color},
                    0 0 80px ${effect.color}80,
                    inset 0 0 20px rgba(255,255,255,0.3)
                `;
            };
        } else {
            // 沒有圖片時顯示漸層方塊
            icon.style.background = `linear-gradient(135deg, ${effect.color}, ${effect.color}80)`;
            icon.style.boxShadow = `
                0 0 40px ${effect.color},
                0 0 80px ${effect.color}80,
                inset 0 0 20px rgba(255,255,255,0.3)
            `;
        }

        // 添加主要動畫（放大閃爍縮小效果）
        icon.style.animation = 'scaleFlash 1.5s ease-out forwards';

        // 添加粒子效果
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.background = effect.color;
            particle.style.borderRadius = '50%';
            particle.style.left = '50%';
            particle.style.top = '50%';
            particle.style.transform = `translate(-50%, -50%)`;
            particle.style.boxShadow = `0 0 10px ${effect.color}`;
            particle.style.animation = `particleFloat${i} 3s infinite`;
            particle.style.animationDelay = `${i * 0.2}s`;
            iconContainer.appendChild(particle);
        }

        iconContainer.appendChild(icon);

        effectDiv.appendChild(iconContainer);

        // 效果名稱
        const title = document.createElement('h2');
        title.style.color = effect.color;
        title.style.fontSize = titleSize;
        title.style.marginBottom = isMobileLandscape ? '10px' : '20px';
        title.style.textShadow = `0 0 10px ${effect.color}`;
        title.textContent = effect.name;
        effectDiv.appendChild(title);

        // 效果描述
        const desc = document.createElement('p');
        desc.style.color = '#ffffff';
        desc.style.fontSize = descSize;
        desc.style.lineHeight = '1.5';
        desc.textContent = effect.description;
        effectDiv.appendChild(desc);

        document.body.appendChild(effectDiv);

        // 1.5秒後移除UI並解除暫停
        setTimeout(() => {
            effectDiv.remove();
            this.game.paused = false;
        }, 1500);
    }

    playGiftSound(type) {
        // 使用全域 audioSystem 播放音效
        if (typeof window !== 'undefined' && window.audioSystem) {
            window.audioSystem.playGiftSound(type);
        } else if (typeof giftSounds !== 'undefined' && giftSounds[type]) {
            // Fallback: 使用全域 giftSounds
            giftSounds[type].currentTime = 0;
            giftSounds[type].volume = 1.0;
            giftSounds[type].play().then(() => {
                console.log(`Playing ${type} gift sound`);
            }).catch(err => {
                console.log('無法播放禮盒語音:', err);
            });
        }
    }

    render(ctx) {
        if (this.collected) return;

        ctx.save();

        // 繪製禮盒
        // 盒子主體
        ctx.fillStyle = '#ff6600';
        ctx.fillRect(this.x, this.y + 15, this.width, this.height - 15);

        // 盒子蓋子
        ctx.fillStyle = '#ff8800';
        ctx.fillRect(this.x - 2, this.y + 10, this.width + 4, 8);

        // 絲帶（垂直）
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(this.x + this.width/2 - 4, this.y, 8, this.height);

        // 絲帶（水平）
        ctx.fillRect(this.x, this.y + 12, this.width, 4);

        // 蝴蝶結
        ctx.fillStyle = '#ffcc00';
        // 左邊
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.y + 5);
        ctx.lineTo(this.x + this.width/2 - 10, this.y);
        ctx.lineTo(this.x + this.width/2 - 10, this.y + 10);
        ctx.closePath();
        ctx.fill();

        // 右邊
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.y + 5);
        ctx.lineTo(this.x + this.width/2 + 10, this.y);
        ctx.lineTo(this.x + this.width/2 + 10, this.y + 10);
        ctx.closePath();
        ctx.fill();

        // 發光效果
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 20;
        ctx.fillStyle = 'rgba(255, 204, 0, 0.3)';
        ctx.fillRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);

        ctx.restore();
    }
}
