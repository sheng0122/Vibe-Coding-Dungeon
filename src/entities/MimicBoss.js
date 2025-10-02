/**
 * MimicBoss - 寶箱怪 Boss 類別
 * 從 index.html:3301-4947 完整提取 (1647行)
 * 包含完整的 AI 系統、狀態機、動畫、三階段變化
 */

import { CollisionDetector } from '../utils/CollisionDetector.js';

class MimicBoss {
    constructor(x, y, game) {
        this.x = x;
        this.y = y;
        this.width = 128;  // 放大
        this.height = 128; // 放大
        this.game = game;
        
        this.maxHealth = 500;
        this.health = this.maxHealth;
        this.vx = 0;
        this.vy = 0;
        this.grounded = false;
        this.facing = -1; // 預設面向左
        
        this.phase = 1;
        this.state = 'chest';
        this.attackCooldown = 0;
        
        // 受傷僵直系統
        this.hurtStunTime = 0;  // 受傷僵直時間
        this.maxHurtStun = 0.3;  // 最大僵直時間
        this.comboTaken = 0;  // 被連擊次數
        this.maxComboBeforeEscape = 7;  // 被連擊7次後觸發逃脫
        this.escaping = false;  // 是否正在逃脫
        
        // 智能AI系統
        this.aiState = 'analyze'; // analyze, approach, attack, retreat, jump, escape_corner, stalk, rush, defensive, wait
        this.aiTimer = 0;
        this.dodgeChance = 0.3;
        this.jumpAttackChance = 0.2;
        this.stuckTimer = 0;  // 檢測是否卡住
        this.lastX = x;  // 記錄上一次位置
        this.cornerEscapeTimer = 0;  // 角落逃脫計時器
        
        // 智能決策參數
        this.aggressiveness = 0.5; // 攻擊性 0-1
        this.caution = 0.5; // 謹慎度 0-1
        this.lastPlayerHealth = 100; // 追蹤玩家血量變化
        this.decisionCooldown = 0; // 決策冷卻
        this.currentTactic = null; // 當前戰術
        this.tacticTimer = 0; // 戰術計時器
        
        // 動畫系統
        this.animations = {
            attack: [],
            closing: []  // 閉合動畫
        };
        this.currentAnimation = null;
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.animationSpeed = 0.1; // 每幀0.1秒
        this.isClosing = false; // 是否正在播放閉合動畫
        this.isTransforming = false; // 是否正在變身
        
        // 載入攻擊動畫
        this.loadAnimations();
    }
    
    loadAnimations() {
        // 載入待機動畫（偽裝狀態）
        this.animations.idle = [];
        const idleImg = new Image();
        idleImg.src = 'Assets/Boss/MimicBoss/Sprites/Idle/Idle_Disguise.png';
        idleImg.onload = () => {
            console.log('Loaded Boss idle disguise animation:', idleImg.width, 'x', idleImg.height);
        };
        idleImg.onerror = () => {
            console.error('Failed to load Boss idle disguise animation');
        };
        this.animations.idle.push(idleImg);
        
        // 載入覺醒狀態待機動畫（HP > 50%）
        this.animations.awakenedIdle = [];
        for (let i = 1; i <= 2; i++) {
            const awakenedIdleImg = new Image();
            awakenedIdleImg.src = `Assets/Boss/MimicBoss/Sprites/Awakened/Idle/awakened_idle_frame${i}.png`;
            awakenedIdleImg.onload = () => {
                console.log(`Loaded awakened idle frame ${i}`);
            };
            awakenedIdleImg.onerror = () => {
                console.error(`Failed to load awakened idle frame ${i}`);
            };
            this.animations.awakenedIdle.push(awakenedIdleImg);
        }
        
        // 載入覺醒狀態受傷動畫
        this.animations.awakenedHurt = [];
        const awakenedHurtImg = new Image();
        awakenedHurtImg.src = 'Assets/Boss/MimicBoss/Sprites/Awakened/Hurt/awakened_hurt_frame1.png';
        awakenedHurtImg.onload = () => {
            console.log('Loaded awakened hurt animation');
        };
        awakenedHurtImg.onerror = () => {
            console.error('Failed to load awakened hurt animation');
        };
        this.animations.awakenedHurt.push(awakenedHurtImg);
        
        // 載入覺醒狀態移動動畫（5幀）
        this.animations.awakenedMovement = [];
        for (let i = 1; i <= 5; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Awakened/Movement/awakened_move_frame${i}.png`;
            img.onload = () => {
                console.log(`Loaded awakened movement frame ${i}`);
            };
            img.onerror = () => {
                console.error(`Failed to load awakened movement frame ${i}`);
            };
            this.animations.awakenedMovement.push(img);
        }
        
        // 載入第三階段待機動畫（變身後使用）- 6幀動畫
        this.animations.idlePhase3 = [];
        for (let i = 1; i <= 6; i++) {
            const idlePhase3Img = new Image();
            idlePhase3Img.src = `Assets/Boss/MimicBoss/Sprites/Phase3/Idle/phase3_idle_frame${i}.png`;
            idlePhase3Img.onload = () => {
                console.log(`Loaded Phase3 idle frame ${i}`);
            };
            idlePhase3Img.onerror = () => {
                console.error(`Failed to load Phase3 idle frame ${i}`);
                // 如果載入失敗，嘗試使用備用圖片
                if (i === 1) {
                    idlePhase3Img.src = 'Assets/Boss/MimicBoss/Sprites/Idle/Idle_Disguise.png';
                }
            };
            this.animations.idlePhase3.push(idlePhase3Img);
        }
        
        // 載入7幀攻擊動畫 (從新的組織路徑)
        for (let i = 1; i <= 7; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Attack/boss_attack_frame${i}.png`;
            this.animations.attack.push(img);
        }
        
        // 載入第三階段攻擊動畫
        this.animations.attackPhase3 = [];
        for (let i = 1; i <= 7; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Attack/boss_attack_phase3_frame${i}.png`;
            img.onerror = () => {
                // 如果沒有Phase3專用圖片，使用原本的
                img.src = `Assets/Boss/MimicBoss/Sprites/Attack/boss_attack_frame${i}.png`;
            };
            this.animations.attackPhase3.push(img);
        }
        
        // 最後3幀作為閉合動畫 (5, 6, 7是箱子閉合的動作)
        for (let i = 5; i <= 7; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Attack/boss_attack_frame${i}.png`;
            this.animations.closing.push(img);
        }
        
        // 載入第三階段移動動畫 (5幀)
        this.animations.movementPhase3 = [];
        for (let i = 1; i <= 5; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Phase3/Movement/phase3_move_frame${i}.png`;
            img.onload = () => {
                console.log(`Loaded phase 3 movement frame ${i}`);
            };
            img.onerror = () => {
                console.error(`Failed to load phase 3 movement frame ${i}`);
            };
            this.animations.movementPhase3.push(img);
        }
        
        // 載入第三階段火球連射動畫 (7幀)
        this.animations.fireballBarrage = [];
        for (let i = 1; i <= 7; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Phase3/FireballBarrage/fireball_barrage_frame${i}.png`;
            img.onload = () => {
                console.log(`Loaded fireball barrage frame ${i}`);
            };
            img.onerror = () => {
                console.error(`Failed to load fireball barrage frame ${i}`);
            };
            this.animations.fireballBarrage.push(img);
        }
        
        // 載入咬擊動畫 (4幀)
        this.animations.bite = [];
        for (let i = 1; i <= 4; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Bite/boss_bite_frame${i}.png`;
            img.onload = () => {
                console.log(`Loaded boss bite frame ${i}`);
            };
            img.onerror = () => {
                console.error(`Failed to load boss bite frame ${i}`);
            };
            this.animations.bite.push(img);
        }
        
        // 載入變身動畫 (Phase2 -> Phase3 變身)
        this.animations.transform = [];
        for (let i = 1; i <= 9; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Transform/micmic_transform_frame_${i}.png`;
            img.onload = () => {
                console.log(`Loaded Boss transform frame ${i}: ${img.src}, size: ${img.width}x${img.height}`);
            };
            img.onerror = () => {
                console.error(`Failed to load Boss transform frame ${i}: ${img.src}`);
                // 嘗試備用路徑
                img.src = `Assets/Boss/MimicBoss/Sprites/Transform/mimic_transform_frame_${i}.png`;
                img.onerror = () => {
                    console.error(`Also failed backup path for frame ${i}`);
                };
            };
            this.animations.transform.push(img);
        }
        
        // 載入死亡動畫 (5幀)
        this.animations.death = [];
        for (let i = 1; i <= 5; i++) {
            const img = new Image();
            img.src = `Assets/Boss/MimicBoss/Sprites/Death/death_frame${i}.png`;
            img.onload = () => {
                console.log(`Loaded death animation frame ${i}`);
            };
            img.onerror = () => {
                console.error(`Failed to load death animation frame ${i}`);
            };
            this.animations.death.push(img);
        }
        
        // 載入第二階段受傷動畫
        this.animations.phase2Hurt = [];
        const phase2HurtImg = new Image();
        phase2HurtImg.src = 'Assets/Boss/MimicBoss/Sprites/Phase2/Hurt/phase2_hurt_frame1.png';
        phase2HurtImg.onload = () => {
            console.log('Loaded Phase 2 hurt animation');
        };
        phase2HurtImg.onerror = () => {
            console.error('Failed to load Phase 2 hurt animation');
        };
        this.animations.phase2Hurt.push(phase2HurtImg);
        
        // 載入第三階段受傷動畫
        this.animations.phase3Hurt = [];
        const phase3HurtImg = new Image();
        phase3HurtImg.src = 'Assets/Boss/MimicBoss/Sprites/Phase3/Hurt/phase3_hurt_frame1.png';
        phase3HurtImg.onload = () => {
            console.log('Loaded Phase 3 hurt animation');
        };
        phase3HurtImg.onerror = () => {
            console.error('Failed to load Phase 3 hurt animation');
        };
        this.animations.phase3Hurt.push(phase3HurtImg);
        
        // 初始化特殊動畫標記（這些動畫使用程式繪製）
        this.animations.hit = 'programmatic';
        // death 現在有實際動畫了，不再是programmatic
        // movement 第一階段現在也有實際動畫了
        // movementPhase3 有實際的圖片動畫，不需要標記為programmatic
        
        console.log('Boss animations loaded - Idle:', this.animations.idle.length, 'frames, Attack:', this.animations.attack.length, 'frames, Closing:', this.animations.closing.length, 'frames, Transform:', this.animations.transform.length, 'frames');
    }
    
    playAnimation(animationName) {
        // 對於程式化動畫，只設定狀態（movement現在大部分都有實際動畫）
        if (animationName === 'movement' && this.state !== 'monster') {
            // 只有未覺醒時才使用程式化效果
            this.currentAnimation = animationName;
            this.animationTimer = 0;
            return;
        }
        
        // 處理受傷動畫
        if (animationName === 'hit') {
            // 第三階段使用第三階段受傷動畫
            if (this.phase === 3 && this.animations.phase3Hurt && this.animations.phase3Hurt.length > 0) {
                this.currentAnimation = 'phase3Hurt';
                this.animationFrame = 0;
                this.animationTimer = 0;
                this.animationSpeed = 0.15; // 受傷動畫速度
                return;
            }
            // 第二階段（變身中）使用第二階段受傷動畫
            else if (this.phase === 2 && this.animations.phase2Hurt && this.animations.phase2Hurt.length > 0) {
                this.currentAnimation = 'phase2Hurt';
                this.animationFrame = 0;
                this.animationTimer = 0;
                this.animationSpeed = 0.15; // 受傷動畫速度
                return;
            }
            // 覺醒狀態（HP > 50%）使用覺醒受傷動畫
            else if (this.phase === 1 && this.state === 'monster' && this.animations.awakenedHurt && this.animations.awakenedHurt.length > 0) {
                this.currentAnimation = 'awakenedHurt';
                this.animationFrame = 0;
                this.animationTimer = 0;
                this.animationSpeed = 0.15; // 受傷動畫速度
                return;
            } else {
                // 備用：使用程式化受傷動畫
                this.currentAnimation = animationName;
                this.animationTimer = 0;
                return;
            }
        }
        
        // 第三階段使用不同的動畫
        if (this.phase === 3) {
            if (animationName === 'attack' && this.animations.attackPhase3) {
                animationName = 'attackPhase3';
            }
            // 火球連射動畫直接使用
            if (animationName === 'fireballBarrage' && this.animations.fireballBarrage) {
                // 火球連射有專屬動畫
            }
        }
        
        if (this.animations[animationName] && this.animations[animationName].length > 0) {
            this.currentAnimation = animationName;
            this.animationFrame = 0;
            this.animationTimer = 0;
            
            // 針對不同動畫設定不同速度
            if (animationName === 'transform') {
                this.animationSpeed = 0.12; // 變身動畫速度
                // 設定自定義幀序列：每幀重複3次 1-1-1-2-2-2-3-3-3...
                this.transformFrameSequence = [];
                for (let i = 0; i < 9; i++) {
                    // 每幀重複3次
                    this.transformFrameSequence.push(i, i, i);
                }
                this.transformFrameIndex = 0;
                // 設定初始幀
                this.animationFrame = this.transformFrameSequence[0];
                console.log('Transform animation started with sequence:', this.transformFrameSequence, 'First frame:', this.animationFrame);
            } else if (animationName === 'attack' || animationName === 'attackPhase3') {
                this.animationSpeed = 0.08; // 攻擊動畫較快
            } else if (animationName === 'awakenedMovement') {
                this.animationSpeed = 0.1; // 覺醒移動動畫
            } else if (animationName === 'movementPhase3') {
                this.animationSpeed = 0.08; // 第三階段移動動畫較快
            } else if (animationName === 'fireballBarrage') {
                this.animationSpeed = 0.1; // 火球連射動畫
            } else if (animationName === 'bite') {
                this.animationSpeed = 0.12; // 咬擊動畫
            } else if (animationName === 'death') {
                this.animationSpeed = 0.15; // 死亡動畫稍慢
            } else {
                this.animationSpeed = 0.1; // 預設速度
            }
        }
    }
    
    updateAnimation(deltaTime) {
        if (!this.currentAnimation) return;
        
        // 累加動畫計時器
        this.animationTimer += deltaTime;
        
        // 處理程式化動畫（但不包括movementPhase3和death）
        if (this.currentAnimation === 'hit' || 
            (this.currentAnimation === 'movement' && this.phase !== 3)) {
            // 這些動畫的結束條件在 render 函數中處理
            return;
        }
        
        // 處理覺醒受傷動畫
        if (this.currentAnimation === 'awakenedHurt') {
            if (this.animationTimer >= this.animationSpeed) {
                // 受傷動畫只播放一次
                this.currentAnimation = null;
                this.animationFrame = 0;
                this.animationTimer = 0;
            }
            return;
        }
        
        // 處理第二階段受傷動畫
        if (this.currentAnimation === 'phase2Hurt') {
            if (this.animationTimer >= this.animationSpeed) {
                // 受傷動畫只播放一次
                this.currentAnimation = null;
                this.animationFrame = 0;
                this.animationTimer = 0;
            }
            return;
        }
        
        // 處理第三階段受傷動畫
        if (this.currentAnimation === 'phase3Hurt') {
            if (this.animationTimer >= this.animationSpeed) {
                // 受傷動畫只播放一次
                this.currentAnimation = null;
                this.animationFrame = 0;
                this.animationTimer = 0;
            }
            return;
        }
        
        // 處理覺醒移動動畫
        if (this.currentAnimation === 'awakenedMovement') {
            // 檢查是否還在移動，如果停止了就切換到待機動畫
            if (Math.abs(this.vx) < 10) {
                // 切換到覺醒待機動畫
                if (this.animations.awakenedIdle && this.animations.awakenedIdle.length > 0) {
                    this.playAnimation('awakenedIdle');
                } else {
                    this.currentAnimation = null;
                    this.animationFrame = 0;
                    this.animationTimer = 0;
                }
            }
            // 不要立即返回，讓動畫幀可以更新
        }
        
        // 處理第三階段移動動畫
        if (this.currentAnimation === 'movementPhase3') {
            // 檢查是否還在移動，如果停止了就切換到待機動畫
            if (Math.abs(this.vx) < 10) {
                // 切換到第三階段待機動畫
                if (this.phase === 3 && this.animations.idlePhase3 && this.animations.idlePhase3.length > 0) {
                    this.playAnimation('idlePhase3');
                } else {
                    this.currentAnimation = null;
                    this.animationFrame = 0;
                    this.animationTimer = 0;
                }
            }
            // 不要立即返回，讓動畫幀可以更新
        }
        
        // 處理幀動畫
        if (this.animations[this.currentAnimation]) {
            if (this.animationTimer >= this.animationSpeed) {
                this.animationTimer = 0;
                
                // 特殊處理變身動畫的幀序列
                if (this.currentAnimation === 'transform' && this.transformFrameSequence) {
                    this.transformFrameIndex++;
                    if (this.transformFrameIndex >= this.transformFrameSequence.length) {
                        // 變身動畫播放完畢
                        this.currentAnimation = null;
                        this.animationFrame = 0;
                        this.transformFrameIndex = 0;
                        this.transformFrameSequence = null;
                        console.log('Transform animation completed!');
                    } else {
                        // 使用自定義幀序列
                        this.animationFrame = this.transformFrameSequence[this.transformFrameIndex];
                        console.log(`Transform frame: ${this.animationFrame + 1} (sequence index: ${this.transformFrameIndex})`);
                    }
                } else {
                    // 一般動畫的處理
                    this.animationFrame++;
                    
                    // 動畫循環或結束
                    if (this.animationFrame >= this.animations[this.currentAnimation].length) {
                        if (this.currentAnimation === 'attack' || this.currentAnimation === 'attackPhase3') {
                            // 攻擊動畫播放完畢，開始閉合動畫
                            this.playAnimation('closing');
                            this.isClosing = true;
                        } else if (this.currentAnimation === 'closing') {
                            // 閉合動畫播放完畢
                            this.currentAnimation = null;
                            this.animationFrame = 0;
                            this.isClosing = false;
                        } else if (this.currentAnimation === 'awakenedMovement' || this.currentAnimation === 'movementPhase3') {
                            // 移動動畫循環播放
                            this.animationFrame = 0;
                        } else if (this.currentAnimation === 'idlePhase3' || this.currentAnimation === 'awakenedIdle') {
                            // 待機動畫循環播放
                            this.animationFrame = 0;
                        } else if (this.currentAnimation === 'death') {
                            // 死亡動畫播放完畢後停在最後一幀
                            this.animationFrame = this.animations.death.length - 1;
                            // 可以觸發遊戲結束
                            if (this.onDeathComplete) {
                                this.onDeathComplete();
                            }
                        } else if (this.currentAnimation === 'fireballBarrage') {
                            // 火球連射動畫播放完畢，回到null讓AI決定下一步
                            this.currentAnimation = null;
                            this.animationFrame = 0;
                        } else if (this.currentAnimation === 'bite') {
                            // 咬擊動畫播放完畢，回到null
                            this.currentAnimation = null;
                            this.animationFrame = 0;
                        }
                    }
                }
            }
        }
    }
    
    update(deltaTime, game) {
        // 安全檢查 deltaTime
        if (!deltaTime || isNaN(deltaTime)) {
            deltaTime = 0.016; // 預設 60fps
        }
        
        // 更新動畫
        this.updateAnimation(deltaTime);
        
        // 如果正在死亡，停止所有其他行為
        if (this.state === 'dying' || this.currentAnimation === 'death') {
            this.vx = 0;
            // 保持重力但不允許其他移動
            this.vy += 1200 * deltaTime;
            this.vy = Math.min(this.vy, 800);
            this.y += this.vy * deltaTime;
            
            // 地面
            if (this.y + this.height >= game.height - 60) {
                this.y = game.height - 60 - this.height;
                this.vy = 0;
                this.grounded = true;
            }
            return; // 不執行其他更新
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
        
        // 物理
        this.vy += 1200 * deltaTime;
        this.vy = Math.min(this.vy, 800);
        
        if (!this.targetX) {
            this.x += this.vx * deltaTime;
        }
        this.y += this.vy * deltaTime;
        
        // 地面
        if (this.y + this.height >= game.height - 60) {
            this.y = game.height - 60 - this.height;
            this.vy = 0;
            this.grounded = true;
        }
        
        // 邊界
        this.x = Math.max(0, Math.min(this.x, game.width - this.width));
        
        // 智能AI系統 (變身期間停止所有AI行為)
        if (this.state === 'monster' && player && !this.isTransforming) {
            const dx = player.x + player.width/2 - (this.x + this.width/2);
            const dy = player.y - this.y;
            const distance = Math.abs(dx);
            const realDistance = Math.sqrt(dx * dx + dy * dy);
            
            // 分析遊戲狀態並更新戰術
            this.analyzeGameState(player, realDistance, game);
            
            // 更新決策冷卻
            if (this.decisionCooldown > 0) {
                this.decisionCooldown -= deltaTime;
            }
            
            // 檢測是否卡住
            if (Math.abs(this.x - this.lastX) < 5) {
                this.stuckTimer += deltaTime;
                // 如果停止移動且沒有在執行其他動畫，播放待機動畫
                if (Math.abs(this.vx) < 10 && !this.currentAnimation) {
                    if (this.phase === 3 && this.animations.idlePhase3 && this.animations.idlePhase3.length > 0) {
                        this.playAnimation('idlePhase3');
                    } else if (this.state === 'monster' && this.health > this.maxHealth * 0.5 && 
                               this.animations.awakenedIdle && this.animations.awakenedIdle.length > 0) {
                        this.playAnimation('awakenedIdle');
                    }
                }
            } else {
                this.stuckTimer = 0;
                // 如果正在移動，播放移動動畫
                if (Math.abs(this.vx) > 10) {
                    // 檢查是否需要切換到移動動畫
                    if (this.phase === 3) {
                        // 第三階段用movementPhase3動畫
                        if (this.currentAnimation !== 'movementPhase3' && 
                            this.currentAnimation !== 'attack' && 
                            this.currentAnimation !== 'attackPhase3' &&
                            this.currentAnimation !== 'fireballBarrage' &&
                            this.currentAnimation !== 'transform') {
                            this.playAnimation('movementPhase3');
                        }
                    } else if (this.phase === 1 && this.state === 'monster') {
                        // 第一階段覺醒狀態用awakenedMovement動畫
                        if (this.currentAnimation !== 'awakenedMovement' && 
                            this.currentAnimation !== 'attack' && 
                            this.currentAnimation !== 'closing' && 
                            this.currentAnimation !== 'transform') {
                            this.playAnimation('awakenedMovement');
                        }
                    } else if (!this.currentAnimation || 
                               (this.currentAnimation !== 'attack' && 
                                this.currentAnimation !== 'closing' && 
                                this.currentAnimation !== 'transform')) {
                        // 其他情況（如未覺醒）暫時用movement
                        this.playAnimation('movement');
                    }
                }
            }
            this.lastX = this.x;
            
            // 檢測是否在角落
            const isInCorner = this.isInCorner(game);
            const isStuck = this.stuckTimer > 1.5; // 1.5秒沒移動就算卡住
            
            // 優先處理卡住或角落狀況
            if ((isInCorner || isStuck) && this.aiState !== 'escape_corner') {
                this.aiState = 'escape_corner';
                this.cornerEscapeTimer = 2; // 2秒逃脫時間
                this.stuckTimer = 0;
            }
            
            // 更新面向（但在逃脫角落時可能需要反向）
            if (this.aiState !== 'escape_corner') {
                this.facing = dx > 0 ? 1 : -1;  // 玩家在右邊時面向右
            }
            
            // AI狀態機
            this.aiTimer -= deltaTime;
            this.cornerEscapeTimer -= deltaTime;
            
            switch(this.aiState) {
                case 'escape_corner':
                    // 逃脫角落邏輯
                    this.escapeCorner(game, deltaTime);
                    break;
                
                case 'rush':
                    // 快速追擊（用於終結低血量玩家）
                    const rushSpeed = 280 * this.aggressiveness;
                    this.vx = dx > 0 ? rushSpeed : -rushSpeed;
                    
                    // 積極跳躍追擊
                    if (Math.abs(dy) > 30 && this.grounded && Math.random() < 0.1) {
                        this.vy = -550;
                        this.grounded = false;
                    }
                    
                    if (distance < 150) {
                        this.aiState = 'attack';
                        this.aiTimer = 0.3;
                    }
                    break;
                
                case 'stalk':
                    // 謹慎跟隨（保持中距離）
                    const idealDistance = 250;
                    if (distance > idealDistance + 50) {
                        this.vx = dx > 0 ? 120 : -120;
                    } else if (distance < idealDistance - 50) {
                        this.vx = dx > 0 ? -80 : 80;
                    } else {
                        this.vx *= 0.7;
                    }
                    
                    // 等待時機
                    if (player.buffType === 'cursed' || player.health < player.maxHealth * 0.3) {
                        this.aiState = 'rush';
                    }
                    break;
                
                case 'defensive':
                    // 防禦模式（躲避玩家）
                    if (distance < 200) {
                        this.vx = dx > 0 ? -150 : 150;
                        
                        // 跳躍躲避
                        if (this.grounded && Math.random() < 0.05) {
                            this.vy = -400;
                            this.grounded = false;
                        }
                    } else {
                        this.vx *= 0.8;
                    }
                    
                    // 等待buff結束
                    if (!player.buffType || player.buffType === 'cursed') {
                        this.aiState = 'approach';
                    }
                    break;
                    
                case 'approach':
                    // 接近玩家（根據階段調整速度）
                    if (distance > 200) {
                        // 基礎速度根據階段調整
                        let baseSpeed = 150;
                        if (this.phase === 3) {
                            baseSpeed = 220; // 第三階段更快
                        } else if (this.state === 'monster') {
                            baseSpeed = 180; // 覺醒後稍快
                        }
                        this.vx = dx > 0 ? baseSpeed : -baseSpeed;
                        
                        // 智能跳躍追擊 - 增加條件避免卡牆
                        const shouldJump = Math.abs(dy) > 50 && this.grounded && Math.random() < 0.03;
                        const notNearWall = this.x > 50 && this.x < game.width - 50 - this.width;
                        
                        if (shouldJump && notNearWall) {
                            this.vy = -400;
                            this.grounded = false;
                        }
                        
                        // 如果長時間無法接近，改變策略
                        if (this.aiTimer < -5) {
                            this.aiState = 'jump';
                            this.aiTimer = 1;
                        }
                    } else {
                        this.aiState = 'attack';
                        this.aiTimer = 0.5;
                    }
                    break;
                    
                case 'attack':
                    this.vx *= 0.8;
                    
                    if (this.attackCooldown <= 0) {
                        // 根據階段選擇攻擊模式
                        if (this.phase === 3) {
                            // 第三階段 - 最激進
                            if (Math.random() < this.jumpAttackChance) {
                                // 跳躍攻擊
                                if (this.grounded) {
                                    this.vy = -500;
                                    this.grounded = false;
                                }
                            }
                            this.attack(game);
                            this.attackCooldown = 1.2;
                        } else {
                            // 第一階段 - 正常攻擊
                            this.attack(game);
                            this.attackCooldown = 2;
                        }
                        
                        // 攻擊後決定下一步
                        if (distance < 100) {
                            this.aiState = 'retreat';
                            this.aiTimer = 1;
                        } else {
                            this.aiState = 'approach';
                        }
                    }
                    break;
                    
                case 'retreat':
                    // 後退保持距離 - 智能後退避免卡角落
                    const retreatDirection = this.getRetreatDirection(dx, game);
                    this.vx = retreatDirection * 120;
                    
                    if (this.aiTimer <= 0 || distance > 300) {
                        this.aiState = 'approach';
                        this.aiTimer = 2;
                    }
                    
                    // 後退時可能閃避 - 但避免跳到角落
                    const canJumpSafely = this.x > 100 && this.x < game.width - 100 - this.width;
                    if (Math.random() < this.dodgeChance * 0.01 && this.grounded && canJumpSafely) {
                        this.vy = -350;
                        this.grounded = false;
                    }
                    break;
                    
                case 'jump':
                    // 跳躍狀態 - 主動跳躍到更好位置
                    if (this.grounded) {
                        // 跳躍到玩家附近
                        const targetX = player.x + (Math.random() - 0.5) * 200;
                        const clampedTargetX = Math.max(100, Math.min(targetX, game.width - 100));
                        
                        this.vx = (clampedTargetX - this.x) > 0 ? 200 : -200;
                        this.vy = -500;
                        this.grounded = false;
                        this.aiState = 'approach';
                        this.aiTimer = 1;
                    }
                    break;
            }
            
            // 第三階段增強（變身後）
            if (this.phase === 3) {
                this.vx *= 1.5; // 移動速度提升50%
                this.dodgeChance = 0.5; // 閃避機率提升
            } else if (this.phase === 1 && this.state === 'monster' && this.health > this.maxHealth * 0.5) {
                // 覺醒階段（HP > 50%）也有一定增強
                this.vx *= 1.2; // 移動速度提升20%
                this.dodgeChance = 0.35; // 閃避機率略微提升
            }
        }
        
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        // 更新受傷僵直
        if (this.hurtStunTime > 0) {
            this.hurtStunTime -= deltaTime;
            // 僵直期間無法動作
            return;
        }
        
        // 從受傷狀態恢復
        if (this.aiState === 'hurt' && this.hurtStunTime <= 0) {
            this.aiState = 'approach';  // 恢復後立即反擊
            this.aiTimer = 0.2;
            // 如果沒有被連擊，重置計數器
            if (this.comboTaken < 3) {
                this.comboTaken = 0;
            }
        }
    }
    
    // 檢測是否在角落
    isInCorner(game) {
        const margin = 80;
        const nearLeftWall = this.x < margin;
        const nearRightWall = this.x > game.width - this.width - margin;
        const nearGround = this.y > game.height - 120;
        
        return (nearLeftWall || nearRightWall) && nearGround;
    }
    
    // 獲取智能後退方向
    getRetreatDirection(dx, game) {
        const margin = 80;
        const nearLeftWall = this.x < margin;
        const nearRightWall = this.x > game.width - this.width - margin;
        
        if (nearLeftWall) {
            return 1; // 向右移動離開左牆
        } else if (nearRightWall) {
            return -1; // 向左移動離開右牆
        } else {
            // 正常後退邏輯
            return dx > 0 ? -1 : 1;
        }
    }
    
    // 逃脫角落的邏輯
    escapeCorner(game, deltaTime) {
        if (this.cornerEscapeTimer <= 0) {
            this.aiState = 'approach';
            this.aiTimer = 1;
            return;
        }
        
        const centerX = game.width / 2;
        const margin = 100;
        
        // 計算到中心的方向
        let targetX = centerX;
        
        // 如果玩家不在中心附近，選擇一個安全位置
        if (player) {
            if (Math.abs(player.x - centerX) < 150) {
                // 玩家在中心，選擇離玩家較遠的安全位置
                targetX = player.x > centerX ? margin : game.width - margin - this.width;
            }
        }
        
        const directionToTarget = targetX - this.x;
        
        // 移動到目標位置
        if (Math.abs(directionToTarget) > 20) {
            this.vx = directionToTarget > 0 ? 200 : -200;
            this.facing = directionToTarget > 0 ? 1 : -1;
        } else {
            this.vx = 0;
        }
        
        // 跳躍脫離角落
        if (this.grounded && Math.random() < 0.05) {
            this.vy = -450;
            this.grounded = false;
        }
        
        // 如果成功逃脫角落
        if (!this.isInCorner(game)) {
            this.aiState = 'approach';
            this.aiTimer = 1;
            this.cornerEscapeTimer = 0;
        }
    }
    
    // 智能AI分析系統
    analyzeGameState(player, distance, game) {
        const playerHealthPercent = player.health / player.maxHealth;
        const bossHealthPercent = this.health / this.maxHealth;
        
        // 檢測玩家buff狀態
        const hasInvincible = player.buffType === 'invincible';
        const hasSpeed = player.buffType === 'speed';
        const hasVampire = player.buffType === 'vampire';
        const isCursed = player.buffType === 'cursed';
        
        // 位置分析
        const playerInCorner = player.x < 100 || player.x > game.width - 100 - player.width;
        const bossInCorner = this.isInCorner(game);
        
        // 更新AI性格
        this.updatePersonality(playerHealthPercent, bossHealthPercent, hasInvincible, isCursed);
        
        // 選擇戰術
        if (this.decisionCooldown <= 0) {
            this.chooseTactic(player, distance, playerHealthPercent, bossHealthPercent, 
                           hasInvincible, hasSpeed, hasVampire, isCursed, playerInCorner);
            this.decisionCooldown = 0.5;
        }
    }
    
    // 更新AI性格
    updatePersonality(playerHealthPercent, bossHealthPercent, hasInvincible, isCursed) {
        let baseAggression = 0.5;
        if (this.phase === 3) baseAggression = 0.8;
        else if (this.state === 'monster') baseAggression = 0.6;
        
        if (playerHealthPercent < 0.3 && !hasInvincible) {
            this.aggressiveness = Math.min(1.0, baseAggression + 0.4);
            this.caution = 0.2;
        } else if (bossHealthPercent < 0.3) {
            this.aggressiveness = 0.9;
            this.caution = 0.1;
        } else if (hasInvincible) {
            this.aggressiveness = 0.2;
            this.caution = 0.9;
        } else if (isCursed) {
            this.aggressiveness = Math.min(1.0, baseAggression + 0.3);
            this.caution = 0.3;
        } else {
            this.aggressiveness = baseAggression;
            this.caution = 0.5;
        }
    }
    
    // 智能戰術選擇
    chooseTactic(player, distance, playerHealthPercent, bossHealthPercent, 
                hasInvincible, hasSpeed, hasVampire, isCursed, playerInCorner) {
        
        if (hasInvincible && player.buffTimer > 2) {
            this.currentTactic = 'defensive';
            this.aiState = 'retreat';
        } else if (playerHealthPercent < 0.2 && !hasInvincible) {
            this.currentTactic = 'finisher';
            this.aiState = 'rush';
        } else if (playerInCorner && distance < 200) {
            this.currentTactic = 'corner_pressure';
            this.aiState = 'attack';
        } else if (hasVampire && distance < 150) {
            this.currentTactic = 'kite';
            this.aiState = 'retreat';
        } else if (hasSpeed) {
            this.currentTactic = 'predict';
            this.aiState = 'defensive';
        } else if (this.aggressiveness > 0.7) {
            this.currentTactic = 'aggressive';
            this.aiState = distance > 200 ? 'rush' : 'attack';
        } else if (this.aggressiveness < 0.3) {
            this.currentTactic = 'cautious';
            this.aiState = distance < 150 ? 'retreat' : 'stalk';
        } else {
            this.currentTactic = 'balanced';
            this.aiState = distance > 200 ? 'approach' : 'attack';
        }
    }
    
    attack(game) {
        // 根據階段選擇不同攻擊
        if (this.phase === 1) {
            // 第一階段攻擊
            const attackType = Math.random();
            if (attackType < 0.5) {
                this.fireballAttack(game);  // 使用現有的5幀火球動畫
            } else if (attackType < 0.8) {
                this.goldCoinAttack(game);
            } else {
                this.biteAttack(game);
            }
        } else if (this.phase === 3) {
            // 第三階段攻擊 - 狂暴模式
            const attackType = Math.random();
            if (attackType < 0.4) {
                this.fireballBarrage(game);  // 第三階段專屬：火球連射
            } else if (attackType < 0.6) {
                this.jumpSlam(game);
            } else if (attackType < 0.8) {
                this.fireballAttack(game);  // 普通火球
            } else {
                this.goldCoinAttack(game);
            }
        } else {
            // 覺醒階段攻擊（HP > 50%但已變身）
            const attackType = Math.random();
            if (attackType < 0.5) {
                this.fireballAttack(game);  // 普通火球
            } else if (attackType < 0.8) {
                this.goldCoinAttack(game);
            } else {
                this.biteAttack(game);
            }
        }
    }
    
    // 單發火球攻擊（所有階段都可使用，只發射1顆火球）
    fireballAttack(game) {
        // 播放現有的5幀火球動畫 (但不在變身期間)
        if (!this.isTransforming) {
            this.playAnimation('attack');
        }
        
        const fireball = {
            x: this.x + this.width/2,
            y: this.y + this.height/2,
            width: 20,
            height: 20,
            vx: (player.x - this.x) > 0 ? 250 : -250,
            vy: -100,
            damage: 18,
            owner: this,
            active: true,
            type: 'fireball',
            time: 0,
            
            update(deltaTime) {
                this.x += this.vx * deltaTime;
                this.y += this.vy * deltaTime;
                this.vy += 500 * deltaTime;
                this.time += deltaTime;
                
                if (this.y > 400 || this.x < -50 || this.x > 850) {
                    this.active = false;
                }
            },
            
            render(ctx) {
                // 火球效果
                const gradient = ctx.createRadialGradient(
                    this.x + this.width/2, 
                    this.y + this.height/2, 
                    0,
                    this.x + this.width/2, 
                    this.y + this.height/2, 
                    this.width/2
                );
                gradient.addColorStop(0, '#FFFF00');
                gradient.addColorStop(0.5, '#FF6600');
                gradient.addColorStop(1, '#FF0000');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
                ctx.fill();
            }
        };
        
        game.projectiles.push(fireball);
    }
    
    // 第一階段 - 金幣投射
    goldCoinAttack(game) {
        if (!this.isTransforming) {
            this.playAnimation('attack');
        }
        
        const projectile = {
            x: this.x + this.width/2,
            y: this.y + this.height/2,
            width: 16,
            height: 16,
            vx: (player.x - this.x) > 0 ? 250 : -250,
            vy: -150,
            damage: 15,
            owner: this,
            active: true,
            rotation: 0,
            type: 'coin',
            
            update(deltaTime) {
                this.x += this.vx * deltaTime;
                this.y += this.vy * deltaTime;
                this.vy += 600 * deltaTime;
                this.rotation += deltaTime * 10;
                
                if (this.y > 400 || this.x < -50 || this.x > 850) {
                    this.active = false;
                }
            },
            
            render(ctx) {
                ctx.save();
                ctx.translate(this.x + this.width/2, this.y + this.height/2);
                ctx.rotate(this.rotation);
                
                // 繪製旋轉金幣
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
                ctx.fillStyle = '#FFA500';
                ctx.fillRect(-this.width/4, -this.height/4, this.width/2, this.height/2);
                
                ctx.restore();
            }
        };
        
        game.projectiles.push(projectile);
    }
    
    // 第一階段 - 咬擊攻擊
    biteAttack(game) {
        if (!this.isTransforming) {
            // 使用咬擊動畫
            this.playAnimation('bite');
        }
        
        // 近距離攻擊判定
        const attackBox = {
            x: this.x + (this.facing === 1 ? this.width : -40),
            y: this.y + 40,
            width: 40,
            height: 60,
            damage: 25,
            owner: this,
            active: true,
            life: 0.2,
            type: 'bite',
            
            update(deltaTime) {
                this.life -= deltaTime;
                if (this.life <= 0) {
                    this.active = false;
                }
            },
            
            render(ctx) {
                // 不繪製任何視覺效果，因為咬擊動畫已經有動畫圖檔
                // 攻擊判定仍然存在，只是不顯示紅色方塊
            }
        };
        
        game.projectiles.push(attackBox);
    }
    
    // 第三階段專屬 - 火球連射（發射3顆火球，有6幀專屬動畫）
    fireballBarrage(game) {
        // 播放火球連射動畫
        if (this.animations.fireballBarrage && this.animations.fireballBarrage.length > 0) {
            this.playAnimation('fireballBarrage');
        }
        
        let fireballCount = 0;
        const shootFireball = () => {
            if (fireballCount >= 3) return; // 總共發射3顆
            
            const fireball = {
                x: this.x + this.width/2,
                y: this.y + this.height/2,
                width: 24,
                height: 24,
                vx: (player.x - this.x) > 0 ? 300 : -300,
                vy: -50 - (fireballCount * 50),
                damage: 20,
                owner: this,
                active: true,
                type: 'fireball',
                time: 0,
                
                update(deltaTime) {
                    this.x += this.vx * deltaTime;
                    this.y += this.vy * deltaTime;
                    this.vy += 400 * deltaTime;
                    this.time += deltaTime;
                    
                    if (this.y > 400 || this.x < -50 || this.x > 850) {
                        this.active = false;
                    }
                },
                
                render(ctx) {
                    // 火球漸層效果
                    const gradient = ctx.createRadialGradient(
                        this.x + this.width/2, 
                        this.y + this.height/2, 
                        0,
                        this.x + this.width/2, 
                        this.y + this.height/2, 
                        this.width/2
                    );
                    gradient.addColorStop(0, '#FFFF00');
                    gradient.addColorStop(0.5, '#FF6600');
                    gradient.addColorStop(1, '#FF0000');
                    
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // 火焰尾跡
                    ctx.fillStyle = 'rgba(255, 100, 0, 0.5)';
                    ctx.beginPath();
                    ctx.arc(this.x + this.width/2 - this.vx * 0.05, this.y + this.height/2, this.width/3, 0, Math.PI * 2);
                    ctx.fill();
                }
            };
            
            game.projectiles.push(fireball);
            fireballCount++;
            
            if (fireballCount < 3) {
                setTimeout(shootFireball, 200);
            }
        };
        
        shootFireball();
    }
    
    // 第二階段 - 跳躍震地
    jumpSlam(game) {
        if (!this.grounded) return;
        
        // 大跳躍
        this.vy = -600;
        this.grounded = false;
        
        // 延遲創建震波
        setTimeout(() => {
            if (!this.grounded) return;
            
            // 左右兩個震波
            [-1, 1].forEach(direction => {
                const shockwave = {
                    x: this.x + this.width/2,
                    y: game.height - 60,
                    width: 20,
                    height: 40,
                    vx: direction * 200,
                    vy: 0,
                    damage: 15,
                    owner: this,
                    active: true,
                    life: 1,
                    type: 'shockwave',
                    
                    update(deltaTime) {
                        this.x += this.vx * deltaTime;
                        this.width += 100 * deltaTime;
                        this.life -= deltaTime;
                        
                        if (this.life <= 0 || this.x < -100 || this.x > 900) {
                            this.active = false;
                        }
                    },
                    
                    render(ctx) {
                        ctx.fillStyle = `rgba(139, 69, 19, ${this.life})`;
                        ctx.fillRect(this.x - this.width/2, this.y - this.height, this.width, this.height);
                    }
                };
                
                game.projectiles.push(shockwave);
            });
        }, 800);
    }
    
    // 3D變身特效
    triggerTransformationEffect() {
        // 播放變身動畫
        this.playAnimation('transform');
        console.log('開始播放變身動畫, 總幀數:', this.animations.transform ? this.animations.transform.length : 0);
        
        // 停止Boss移動
        this.savedVx = this.vx;
        this.savedVy = this.vy;
        this.vx = 0;
        this.vy = 0;
        
        // 重新啟用3D特效覆蓋層
        create3DTransformationEffect(this.x + this.width/2, this.y + this.height/2);
        
        // 不暫停遊戲，讓動畫可以繼續更新
        setTimeout(() => {
            if (window.uiManager) {
                window.uiManager.showGameMessage(this.game, 'PHASE 3 - FINAL FORM!', 1500);
            }
            // 恢復移動
            this.vx = this.savedVx || 0;
            this.vy = this.savedVy || 0;
        }, 3240); // 27幀 * 0.12秒
    }
    
    // 3D死亡特效
    // 觸發逃脫機制
    triggerEscape() {
        this.escaping = true;
        this.comboTaken = 0;  // 重置連擊計數
        
        // 快速後跳逃脫
        this.vy = -400;  // 向上跳
        this.vx = this.facing * -300;  // 向後退
        this.aiState = 'retreat';
        
        // 0.5秒後結束逃脫狀態
        setTimeout(() => {
            this.escaping = false;
            this.aiState = 'defensive';
        }, 500);
        
        // 特效
        this.game.addParticle(this.x + this.width/2, this.y + this.height/2, 'escape');
        console.log('Boss triggered escape mechanism!');
    }
    
    triggerDeathEffect() {
        console.log('Triggering Boss death 3D effect');
        // 創建死亡3D特效
        create3DDeathEffect(this.x + this.width/2, this.y + this.height/2);
    }
    
    takeDamage(damage) {
        // 變身期間無敵
        if (this.isTransforming) {
            console.log('Boss is invincible during transformation!');
            this.game.addParticle(this.x + this.width/2, this.y, 'blocked');
            return;
        }
        
        // 正在逃脫中，短暫無敵
        if (this.escaping) {
            this.game.addParticle(this.x + this.width/2, this.y, 'blocked');
            return;
        }
        
        this.health -= damage;
        this.health = Math.max(0, this.health);
        
        // 設定受傷僵直
        this.hurtStunTime = this.maxHurtStun;
        this.comboTaken++;  // 增加被連擊計數
        
        // 被連擊7次後觸發逃脫機制
        if (this.comboTaken >= this.maxComboBeforeEscape) {
            this.triggerEscape();
        }
        
        // 打斷當前動作
        this.vx *= 0.5;  // 減速
        this.aiState = 'hurt';  // 進入受傷狀態
        
        // 第一次受傷變身
        if (this.state === 'chest') {
            this.state = 'monster';
        }
        
        // 階段變化 - 血量降到50%時變身到第三階段
        if (this.health <= this.maxHealth * 0.5 && this.phase === 1) {
            this.phase = 2; // 暫時設為2，變身完成後會變成3
            // 觸發3D變身特效
            this.triggerTransformationEffect();
            // 變身期間設定標記，避免被其他動畫覆蓋且無敵
            this.isTransforming = true;
            setTimeout(() => {
                this.isTransforming = false;
                this.phase = 3; // 變身完成，進入第三階段
                console.log('Transformation complete! Entering Phase 3!');
            }, 3240); // 變身動畫時長 (27幀 * 0.12秒)
        }
        
        this.updateHealth();
        this.game.addParticle(this.x + this.width/2, this.y, 'damage');
        
        // 播放受擊動畫 (但不在變身期間)
        if (this.health > 0 && this.state === 'monster' && !this.isTransforming) {
            this.playAnimation('hit');
        }
        
        if (this.health <= 0) {
            this.state = 'dying';
            this.playAnimation('death');
            console.log('Boss death animation started');
            
            // 觸發3D死亡特效
            this.triggerDeathEffect();
            
            // 設定死亡完成回調
            this.onDeathComplete = () => {
                console.log('Boss death animation complete, showing victory');
                this.game.gameOver = true;
                this.game.score += 1000;
                this.game.victory = true;
                showGameOverScreen(true);
            };
            
            // 備用計時器，如果動畫沒有正常結束
            setTimeout(() => {
                if (this.state === 'dying' && !this.game.gameOver) {
                    console.log('Death animation timeout, forcing victory');
                    this.onDeathComplete();
                }
            }, 3000); // 3秒後強制結束
        }
    }
    
    updateHealth() {
        const percent = (this.health / this.maxHealth) * 100;
        document.getElementById('bossHP').textContent = `${this.health}/${this.maxHealth}`;
        document.getElementById('bossHealthBar').style.width = percent + '%';
    }
    
    render(ctx) {
        ctx.save();
        
        // 鏡像處理 - 根據面向翻轉
        if (this.facing === 1) {  // facing = 1 時面向右，需要翻轉圖像
            ctx.scale(-1, 1);
            ctx.translate(-this.x * 2 - this.width, 0);
        }
        
        // 處理程式化動畫效果
        if (this.currentAnimation === 'hit') {
            // 受擊閃紅效果
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.fillRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);
            
            // 0.3秒後結束受擊動畫
            if (this.animationTimer > 0.3) {
                this.currentAnimation = null;
                this.animationTimer = 0;
            }
        } else if (this.currentAnimation === 'movement') {
            // 移動動畫效果 - 添加殘影
            ctx.fillStyle = 'rgba(100, 0, 0, 0.2)';
            const offsetX = this.vx > 0 ? -10 : 10;
            ctx.fillRect(this.x + offsetX, this.y, this.width, this.height);
            
            // 0.5秒後結束移動動畫
            if (this.animationTimer > 0.5) {
                this.currentAnimation = null;
                this.animationTimer = 0;
            }
        }
        
        // 如果有動畫正在播放，顯示動畫幀（排除程式化動畫）
        if (this.currentAnimation && 
            this.currentAnimation !== 'hit' && 
            this.currentAnimation !== 'movement' &&
            this.animations[this.currentAnimation]) {
            const frames = this.animations[this.currentAnimation];
            // 確保動畫幀索引不超出範圍
            const frameIndex = Math.min(this.animationFrame, frames.length - 1);
            const currentFrame = frames[frameIndex];
            
            // 檢查圖片是否存在，不管是否完全載入
            if (currentFrame) {
                try {
                    // 如果圖片已載入（寬高大於0）就繪製
                    if (currentFrame.width > 0 && currentFrame.height > 0) {
                        ctx.drawImage(currentFrame, this.x, this.y, this.width, this.height);
                        // 變身動畫顯示特殊序列資訊
                        if (this.currentAnimation === 'transform' && this.transformFrameSequence) {
                            console.log(`Drawing transform animation: sequence index ${this.transformFrameIndex}/${this.transformFrameSequence.length-1}, frame ${frameIndex+1}`);
                        } else {
                            console.log(`Drawing ${this.currentAnimation} frame ${frameIndex}/${frames.length-1}`);
                        }
                        ctx.restore();
                        return; // 顯示動畫時不顯示其他圖形
                    } else {
                        console.log(`Frame not ready: ${this.currentAnimation} frame ${frameIndex}, size: ${currentFrame.width}x${currentFrame.height}`);
                    }
                } catch (e) {
                    console.log('動畫幀繪製失敗:', e);
                }
            } else {
                console.log(`No frame at index ${frameIndex} for ${this.currentAnimation}`);
            }
        }
        
        // 怪物形態且沒有其他動畫時，顯示待機動畫
        if (this.state === 'monster' && !this.currentAnimation) {
            // 根據階段選擇待機動畫
            let idleAnim;
            if (this.phase === 3) {
                // 第三階段使用5幀待機動畫
                idleAnim = this.animations.idlePhase3;
                // 播放多幀動畫
                if (idleAnim && idleAnim.length > 1) {
                    if (!this.phase3IdleTimer) this.phase3IdleTimer = 0;
                    if (!this.phase3IdleFrame) this.phase3IdleFrame = 0;
                    
                    this.phase3IdleTimer += 0.016; // 假設60 FPS
                    if (this.phase3IdleTimer >= 0.15) { // 每0.15秒切換一幀（狂暴階段更快）
                        this.phase3IdleTimer = 0;
                        this.phase3IdleFrame = (this.phase3IdleFrame + 1) % idleAnim.length;
                    }
                    
                    const idleFrame = idleAnim[this.phase3IdleFrame];
                    if (idleFrame && idleFrame.width > 0 && idleFrame.height > 0) {
                        ctx.drawImage(idleFrame, this.x, this.y, this.width, this.height);
                        ctx.restore();
                        return;
                    }
                }
            } else if (this.phase === 1 && this.state === 'monster') {
                // 覺醒狀態（HP > 50%）使用覺醒待機動畫
                idleAnim = this.animations.awakenedIdle;
                // 如果有多幀，播放動畫
                if (idleAnim && idleAnim.length > 1) {
                    if (!this.idleAnimTimer) this.idleAnimTimer = 0;
                    if (!this.idleAnimFrame) this.idleAnimFrame = 0;
                    
                    this.idleAnimTimer += 0.016; // 假設60 FPS
                    if (this.idleAnimTimer >= 0.3) { // 每0.3秒切換一幀
                        this.idleAnimTimer = 0;
                        this.idleAnimFrame = (this.idleAnimFrame + 1) % idleAnim.length;
                    }
                    
                    const idleFrame = idleAnim[this.idleAnimFrame];
                    if (idleFrame && idleFrame.width > 0 && idleFrame.height > 0) {
                        ctx.drawImage(idleFrame, this.x, this.y, this.width, this.height);
                        ctx.restore();
                        return;
                    }
                }
            } else {
                idleAnim = this.animations.idle;
            }
            
            if (idleAnim && idleAnim[0]) {
                const idleFrame = idleAnim[0];
                if (idleFrame.width > 0 && idleFrame.height > 0) {
                    ctx.drawImage(idleFrame, this.x, this.y, this.width, this.height);
                    ctx.restore();
                    return;
                }
            }
        }
        
        // 沒有動畫時顯示預設圖形
        if (this.state === 'chest') {
            // 嘗試顯示偽裝待機圖片
            if (this.animations.idle && this.animations.idle.length > 0 && this.animations.idle[0].complete) {
                ctx.drawImage(this.animations.idle[0], this.x, this.y, this.width, this.height);
            } else {
                // 如果圖片未載入，顯示程式化的寶箱
                ctx.fillStyle = '#8b4513';
                ctx.fillRect(this.x + 24, this.y + 48, 80, 60);
                ctx.fillStyle = '#654321';
                ctx.fillRect(this.x + 24, this.y + 36, 80, 20);
                
                // 寶箱鎖
                ctx.fillStyle = '#ffcc66';
                ctx.fillRect(this.x + 56, this.y + 30, 16, 24);
                
                // 寶箱細節
                ctx.fillStyle = '#6b3410';
                ctx.fillRect(this.x + 24, this.y + 64, 80, 4);
                ctx.fillRect(this.x + 24, this.y + 88, 80, 4);
            }
        } else {
            // 放大的怪物形態
            // 主體 (第三階段有特殊顏色)
            if (this.phase === 3) {
                // 第三階段 - 暗紫色帶紅光
                const gradient = ctx.createLinearGradient(this.x + 32, this.y + 40, this.x + 96, this.y + 96);
                gradient.addColorStop(0, '#440044');
                gradient.addColorStop(0.5, '#660033');
                gradient.addColorStop(1, '#330011');
                ctx.fillStyle = gradient;
            } else {
                ctx.fillStyle = this.phase === 2 ? '#660000' : '#8b4513';
            }
            ctx.fillRect(this.x + 32, this.y + 40, 64, 56);
            
            // 大嘴巴
            ctx.fillStyle = this.phase === 3 ? '#110011' : '#330000';
            ctx.fillRect(this.x + 40, this.y + 60, 48, 24);
            
            // 牙齒 (更大更兇)
            ctx.fillStyle = this.phase === 3 ? '#ffccff' : '#ffffff';
            for (let i = 0; i < 6; i++) {
                // 上排牙齒
                ctx.fillRect(this.x + 42 + i * 7, this.y + 60, 5, 10);
                // 下排牙齒
                ctx.fillRect(this.x + 42 + i * 7, this.y + 74, 5, 10);
            }
            
            // 眼睛 (第三階段發光的紫色眼睛)
            if (this.phase === 3) {
                // 發光效果
                ctx.shadowColor = '#ff00ff';
                ctx.shadowBlur = 10;
                ctx.fillStyle = '#ff00ff';
            } else {
                ctx.fillStyle = this.phase === 2 ? '#ff0000' : '#ffff00';
            }
            ctx.fillRect(this.x + 40, this.y + 44, 12, 12);
            ctx.fillRect(this.x + 76, this.y + 44, 12, 12);
            ctx.shadowBlur = 0;
            
            // 瞳孔
            ctx.fillStyle = '#000000';
            ctx.fillRect(this.x + 44, this.y + 48, 4, 4);
            ctx.fillRect(this.x + 80, this.y + 48, 4, 4);
            
            // 腿 (更粗壯)
            if (this.state === 'monster') {
                ctx.fillStyle = this.phase === 3 ? '#220022' : (this.phase === 2 ? '#330000' : '#660000');
                ctx.fillRect(this.x + 36, this.y + 96, 20, 32);
                ctx.fillRect(this.x + 72, this.y + 96, 20, 32);
                
                // 腳爪
                ctx.fillStyle = this.phase === 3 ? '#ffccff' : '#ffffff';
                ctx.fillRect(this.x + 36, this.y + 124, 20, 4);
                ctx.fillRect(this.x + 72, this.y + 124, 20, 4);
            }
            
            // 階段特效
            if (this.phase === 2) {
                // 憤怒的氣場
                ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
                ctx.lineWidth = 2;
                ctx.strokeRect(this.x + 20, this.y + 30, 88, 98);
            } else if (this.phase === 3) {
                // 第三階段 - 紫色能量場
                ctx.strokeStyle = 'rgba(255, 0, 255, 0.6)';
                ctx.lineWidth = 3;
                ctx.strokeRect(this.x + 20, this.y + 30, 88, 98);
                
                // 漂浮的能量粒子
                const time = Date.now() / 1000;
                ctx.fillStyle = 'rgba(255, 0, 255, 0.8)';
                for (let i = 0; i < 3; i++) {
                    const offsetX = Math.sin(time * 2 + i * 2) * 15;
                    const offsetY = Math.cos(time * 3 + i * 2) * 10;
                    ctx.fillRect(this.x + 50 + offsetX, this.y + 20 + offsetY, 4, 4);
                }
            }
        }
        
        ctx.restore();
    }
}

// 禮盒類

export { MimicBoss };
