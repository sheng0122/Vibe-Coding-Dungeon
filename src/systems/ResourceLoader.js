/**
 * ResourceLoader - 資源載入管理系統
 * 從 js/resourceLoader.js 提取並改進
 * 負責載入所有遊戲資源（圖片、音效、音樂）
 */

export class ResourceLoader {
    constructor() {
        this.images = {};
        this.audio = {};
        this.loaded = false;
        this.loadingProgress = 0;
        this.totalAssets = 0;
        this.loadedAssets = 0;

        // 資源路徑配置
        this.paths = {
            sprites: {
                boss: {
                    attack: 'public/assets/sprites/boss/Attack/',
                    idle: 'public/assets/sprites/boss/Idle/',
                    transform: 'public/assets/sprites/boss/Transform/',
                    awakened: {
                        idle: 'public/assets/sprites/boss/Awakened/Idle/',
                        hurt: 'public/assets/sprites/boss/Awakened/Hurt/',
                        movement: 'public/assets/sprites/boss/Awakened/Movement/'
                    },
                    phase3: {
                        idle: 'public/assets/sprites/boss/Phase3/Idle/'
                    }
                },
                player: {
                    attack: 'public/assets/sprites/player/Attack/',
                    idle: 'public/assets/sprites/player/Idle/',
                    walk: 'public/assets/sprites/player/Walk/'
                }
            },
            backgrounds: 'public/assets/images/backgrounds/',
            items: 'public/assets/images/items/',
            giftStates: 'public/assets/images/ui/giftbox-effects/',
            audio: {
                music: 'public/assets/audio/bgm/',
                giftVoice: 'public/assets/audio/voice/'
            }
        };

        // 資源清單配置
        this.assetList = {
            // Boss 動畫
            boss: {
                attack: this._generateFileList('boss_attack_frame', 1, 7, '.png'),
                idle: ['Idle_Disguise.png'],
                transform: this._generateFileList('micmic_transform_frame_', 1, 9, '.png'),
                awakenedIdle: this._generateFileList('awakened_idle_frame', 1, 2, '.png'),
                awakenedHurt: ['awakened_hurt_frame1.png'],
                awakenedMovement: this._generateFileList('awakened_move_frame', 1, 5, '.png'),
                phase3Idle: this._generateFileList('phase3_idle_frame', 1, 6, '.png')
            },
            // Player 動畫
            player: {
                attack: this._generateFileList('player_attack_frame', 1, 4, '.png'),
                idle: ['idle-1.png'],
                walk: this._generateFileList('player_walk_frame', 1, 6, '.png')
            },
            // 背景
            backgrounds: [
                'castle-background.png',
                'dungeon-start-bg.png'
            ],
            // 道具
            items: [
                'airplane.png'
            ],
            // Buff 狀態圖片
            giftStates: [
                'invincible.png',
                'run_dont_walk.png',
                'copy_paste.png',
                'cursed.png'
            ],
            // 音樂
            music: [
                'menu-bgm.mp3',
                'level1-bgm.mp3'
            ],
            // 語音
            giftVoice: [
                'invincible.mp3',
                'speed.mp3',
                'vampire.mp3',
                'cursed.mp3'
            ]
        };
    }

    /**
     * 生成檔案名稱列表
     * @private
     */
    _generateFileList(prefix, start, end, extension) {
        const list = [];
        for (let i = start; i <= end; i++) {
            list.push(`${prefix}${i}${extension}`);
        }
        return list;
    }

    /**
     * 載入所有資源
     * @param {Function} onProgress - 進度回調函式 (progress, loaded, total)
     * @returns {Promise<void>}
     */
    async loadAll(onProgress) {
        // 計算總資源數
        this.totalAssets = this._calculateTotalAssets();

        const promises = [];

        // 載入 Boss 動畫
        promises.push(...this._loadBossAssets(onProgress));

        // 載入 Player 動畫
        promises.push(...this._loadPlayerAssets(onProgress));

        // 載入背景
        for (const filename of this.assetList.backgrounds) {
            const path = this.paths.backgrounds + filename;
            promises.push(this.loadImage('bg_' + filename.replace('.png', ''), path, onProgress));
        }

        // 載入道具
        for (const filename of this.assetList.items) {
            const path = this.paths.items + filename;
            promises.push(this.loadImage('item_' + filename.replace('.png', ''), path, onProgress));
        }

        // 載入 Buff 狀態圖片
        for (const filename of this.assetList.giftStates) {
            const path = this.paths.giftStates + filename;
            promises.push(this.loadImage('gift_' + filename.replace('.png', ''), path, onProgress));
        }

        // 等待所有圖片載入完成
        await Promise.all(promises);

        this.loaded = true;
        console.log('✅ All resources loaded successfully!');
        console.log(`📊 Total assets: ${this.totalAssets}`);
    }

    /**
     * 計算總資源數
     * @private
     */
    _calculateTotalAssets() {
        let total = 0;

        // Boss 動畫
        total += this.assetList.boss.attack.length;
        total += this.assetList.boss.idle.length;
        total += this.assetList.boss.transform.length;
        total += this.assetList.boss.awakenedIdle.length;
        total += this.assetList.boss.awakenedHurt.length;
        total += this.assetList.boss.awakenedMovement.length;
        total += this.assetList.boss.phase3Idle.length;

        // Player 動畫
        total += this.assetList.player.attack.length;
        total += this.assetList.player.idle.length;
        total += this.assetList.player.walk.length;

        // 其他資源
        total += this.assetList.backgrounds.length;
        total += this.assetList.items.length;
        total += this.assetList.giftStates.length;

        return total;
    }

    /**
     * 載入 Boss 資源
     * @private
     */
    _loadBossAssets(onProgress) {
        const promises = [];

        // 攻擊動畫
        for (const filename of this.assetList.boss.attack) {
            const path = this.paths.sprites.boss.attack + filename;
            promises.push(this.loadImage('boss_attack_' + filename.replace('.png', ''), path, onProgress));
        }

        // 待機動畫
        for (const filename of this.assetList.boss.idle) {
            const path = this.paths.sprites.boss.idle + filename;
            promises.push(this.loadImage('boss_idle_' + filename.replace('.png', ''), path, onProgress));
        }

        // 變身動畫
        for (const filename of this.assetList.boss.transform) {
            const path = this.paths.sprites.boss.transform + filename;
            promises.push(this.loadImage('boss_transform_' + filename.replace('.png', ''), path, onProgress));
        }

        // 覺醒待機
        for (const filename of this.assetList.boss.awakenedIdle) {
            const path = this.paths.sprites.boss.awakened.idle + filename;
            promises.push(this.loadImage('boss_awakened_idle_' + filename.replace('.png', ''), path, onProgress));
        }

        // 覺醒受傷
        for (const filename of this.assetList.boss.awakenedHurt) {
            const path = this.paths.sprites.boss.awakened.hurt + filename;
            promises.push(this.loadImage('boss_awakened_hurt_' + filename.replace('.png', ''), path, onProgress));
        }

        // 覺醒移動
        for (const filename of this.assetList.boss.awakenedMovement) {
            const path = this.paths.sprites.boss.awakened.movement + filename;
            promises.push(this.loadImage('boss_awakened_movement_' + filename.replace('.png', ''), path, onProgress));
        }

        // Phase3 待機
        for (const filename of this.assetList.boss.phase3Idle) {
            const path = this.paths.sprites.boss.phase3.idle + filename;
            promises.push(this.loadImage('boss_phase3_idle_' + filename.replace('.png', ''), path, onProgress));
        }

        return promises;
    }

    /**
     * 載入 Player 資源
     * @private
     */
    _loadPlayerAssets(onProgress) {
        const promises = [];

        // 攻擊動畫
        for (const filename of this.assetList.player.attack) {
            const path = this.paths.sprites.player.attack + filename;
            promises.push(this.loadImage('player_attack_' + filename.replace('.png', ''), path, onProgress));
        }

        // 待機動畫
        for (const filename of this.assetList.player.idle) {
            const path = this.paths.sprites.player.idle + filename;
            promises.push(this.loadImage('player_idle_' + filename.replace('.png', ''), path, onProgress));
        }

        // 行走動畫
        for (const filename of this.assetList.player.walk) {
            const path = this.paths.sprites.player.walk + filename;
            promises.push(this.loadImage('player_walk_' + filename.replace('.png', ''), path, onProgress));
        }

        return promises;
    }

    /**
     * 載入單一圖片
     * @param {string} name - 圖片名稱（內部鍵值）
     * @param {string} src - 圖片路徑
     * @param {Function} onProgress - 進度回調
     * @returns {Promise<HTMLImageElement>}
     */
    loadImage(name, src, onProgress) {
        return new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                this.images[name] = img;
                this.loadedAssets++;
                this.loadingProgress = (this.loadedAssets / this.totalAssets) * 100;

                if (onProgress) {
                    onProgress(this.loadingProgress, this.loadedAssets, this.totalAssets);
                }

                console.log(`✅ Loaded: ${name} (${this.loadingProgress.toFixed(1)}%)`);
                resolve(img);
            };

            img.onerror = () => {
                console.error(`❌ Failed to load image: ${src}`);
                reject(new Error(`Failed to load image: ${src}`));
            };

            img.src = src;
        });
    }

    /**
     * 載入音效檔案
     * @param {string} name - 音效名稱
     * @param {string} src - 音效路徑
     * @returns {Promise<HTMLAudioElement>}
     */
    loadAudio(name, src) {
        return new Promise((resolve, reject) => {
            const audio = new Audio();

            audio.oncanplaythrough = () => {
                this.audio[name] = audio;
                console.log(`✅ Loaded audio: ${name}`);
                resolve(audio);
            };

            audio.onerror = () => {
                console.error(`❌ Failed to load audio: ${src}`);
                reject(new Error(`Failed to load audio: ${src}`));
            };

            audio.src = src;
        });
    }

    /**
     * 取得圖片資源
     * @param {string} name - 圖片名稱
     * @returns {HTMLImageElement|null}
     */
    getImage(name) {
        if (!this.images[name]) {
            console.warn(`⚠️ Image not found: ${name}`);
            return null;
        }
        return this.images[name];
    }

    /**
     * 取得音效資源
     * @param {string} name - 音效名稱
     * @returns {HTMLAudioElement|null}
     */
    getAudio(name) {
        if (!this.audio[name]) {
            console.warn(`⚠️ Audio not found: ${name}`);
            return null;
        }
        return this.audio[name];
    }

    /**
     * 取得動畫幀陣列
     * @param {string} category - 類別 ('boss' 或 'player')
     * @param {string} animationType - 動畫類型
     * @returns {Array<HTMLImageElement>}
     */
    getAnimationFrames(category, animationType) {
        const frames = [];
        let prefix = '';
        let frameCount = 0;

        if (category === 'boss') {
            switch (animationType) {
                case 'attack':
                    prefix = 'boss_attack_boss_attack_frame';
                    frameCount = 7;
                    break;
                case 'idle':
                    return [this.getImage('boss_idle_Idle_Disguise')].filter(img => img !== null);
                case 'transform':
                    prefix = 'boss_transform_micmic_transform_frame_';
                    frameCount = 9;
                    break;
                case 'awakened_idle':
                    prefix = 'boss_awakened_idle_awakened_idle_frame';
                    frameCount = 2;
                    break;
                case 'awakened_hurt':
                    return [this.getImage('boss_awakened_hurt_awakened_hurt_frame1')].filter(img => img !== null);
                case 'awakened_movement':
                    prefix = 'boss_awakened_movement_awakened_move_frame';
                    frameCount = 5;
                    break;
                case 'phase3_idle':
                    prefix = 'boss_phase3_idle_phase3_idle_frame';
                    frameCount = 6;
                    break;
                default:
                    console.warn(`⚠️ Unknown boss animation type: ${animationType}`);
                    return frames;
            }
        } else if (category === 'player') {
            switch (animationType) {
                case 'attack':
                    prefix = 'player_attack_player_attack_frame';
                    frameCount = 4;
                    break;
                case 'idle':
                    return [this.getImage('player_idle_idle-1')].filter(img => img !== null);
                case 'walk':
                    prefix = 'player_walk_player_walk_frame';
                    frameCount = 6;
                    break;
                default:
                    console.warn(`⚠️ Unknown player animation type: ${animationType}`);
                    return frames;
            }
        }

        // 收集動畫幀
        for (let i = 1; i <= frameCount; i++) {
            const image = this.getImage(prefix + i);
            if (image) {
                frames.push(image);
            }
        }

        return frames;
    }

    /**
     * 檢查是否載入完成
     * @returns {boolean}
     */
    isLoaded() {
        return this.loaded;
    }

    /**
     * 取得載入進度
     * @returns {number} 0-100
     */
    getProgress() {
        return this.loadingProgress;
    }

    /**
     * 取得載入狀態資訊
     * @returns {Object}
     */
    getLoadingInfo() {
        return {
            progress: this.loadingProgress,
            loaded: this.loadedAssets,
            total: this.totalAssets,
            isComplete: this.loaded
        };
    }
}
