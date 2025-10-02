/**
 * ParticleSystem - 粒子特效系統
 * 從 index.html GameEngine 提取
 * 處理遊戲中所有粒子效果（傷害、金幣、塵埃）
 */

export class Particle {
    /**
     * @param {number} x - X 座標
     * @param {number} y - Y 座標
     * @param {string} type - 粒子類型 ('damage', 'gold', 'dust', 'heal')
     */
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 1.0; // 生命值 0-1

        // 根據類型設定屬性
        this._initializeByType(type);
    }

    /**
     * 根據類型初始化粒子屬性
     * @private
     */
    _initializeByType(type) {
        switch (type) {
            case 'damage':
                this.color = '#FF0000';
                this.vx = (Math.random() - 0.5) * 100;
                this.vy = -Math.random() * 200;
                this.size = 4;
                break;

            case 'gold':
                this.color = '#FFD700';
                this.vx = (Math.random() - 0.5) * 150;
                this.vy = -Math.random() * 250;
                this.size = 6;
                break;

            case 'dust':
                this.color = '#8B7355';
                this.vx = (Math.random() - 0.5) * 50;
                this.vy = -Math.random() * 50;
                this.size = 3;
                break;

            case 'heal':
                this.color = '#00FF00';
                this.vx = (Math.random() - 0.5) * 80;
                this.vy = -Math.random() * 150;
                this.size = 5;
                break;

            default:
                this.color = '#FFFFFF';
                this.vx = (Math.random() - 0.5) * 100;
                this.vy = -Math.random() * 100;
                this.size = 4;
        }
    }

    /**
     * 更新粒子狀態
     * 從 index.html:1748-1754 提取
     */
    update(deltaTime) {
        this.life -= deltaTime;
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.vy += 500 * deltaTime; // 重力
    }

    /**
     * 繪製粒子
     * 從 index.html:1832-1838 提取
     */
    render(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.restore();
    }

    /**
     * 檢查粒子是否還存活
     */
    isAlive() {
        return this.life > 0;
    }
}

/**
 * 文字特效粒子
 * 從 index.html:1757-1774 提取
 */
export class TextEffect {
    /**
     * @param {number} x - X 座標
     * @param {number} y - Y 座標
     * @param {string} text - 顯示文字
     * @param {Object} options - 選項
     */
    constructor(x, y, text, options = {}) {
        this.x = x;
        this.y = y;
        this.text = text;

        // 預設屬性
        this.vx = options.vx || (Math.random() - 0.5) * 100;
        this.vy = options.vy || -100;
        this.color = options.color || '#FFFFFF';
        this.fontSize = options.fontSize || 16;
        this.life = options.life || 1.5;
        this.maxLife = this.life;
        this.opacity = 1.0;
        this.scale = 1.0;
        this.rotation = options.rotation || 0;
        this.rotationSpeed = options.rotationSpeed || 0;
    }

    /**
     * 更新文字特效
     * 從 index.html:1757-1774 提取
     */
    update(deltaTime) {
        this.life -= deltaTime;
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.vy += 50 * deltaTime; // 較慢的向上飄速度

        // 根據文字類型調整淡出速度
        const maxLife = this.text === 'ctrl+c' ? 1.3 : this.maxLife;
        this.opacity = Math.max(0, this.life / maxLife);
        this.scale = 1 + (maxLife - this.life) * 0.3;

        // 旋轉
        if (this.rotationSpeed) {
            this.rotation += this.rotationSpeed;
        }
    }

    /**
     * 繪製文字特效
     * 從 index.html:1841-1862 提取
     */
    render(ctx) {
        ctx.save();

        // 應用旋轉
        if (this.rotation) {
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.translate(-this.x, -this.y);
        }

        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.font = `${this.fontSize * this.scale}px "Press Start 2P"`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 文字描邊
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillText(this.text, this.x, this.y);

        ctx.restore();
    }

    /**
     * 檢查文字特效是否還存活
     */
    isAlive() {
        return this.life > 0;
    }
}

/**
 * 粒子系統管理器
 */
export class ParticleManager {
    constructor() {
        this.particles = [];
        this.textEffects = [];
    }

    /**
     * 添加粒子
     * @param {number} x - X 座標
     * @param {number} y - Y 座標
     * @param {string} type - 粒子類型
     * @param {number} count - 粒子數量
     */
    addParticles(x, y, type, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, type));
        }
    }

    /**
     * 添加文字特效
     * @param {number} x - X 座標
     * @param {number} y - Y 座標
     * @param {string} text - 文字內容
     * @param {Object} options - 選項
     */
    addTextEffect(x, y, text, options = {}) {
        this.textEffects.push(new TextEffect(x, y, text, options));
    }

    /**
     * 創建 ctrl+c/ctrl+v 文字飄散特效
     * 用於玩家攻擊時
     */
    createCopyPasteEffect(x, y) {
        // ctrl+c 文字
        this.addTextEffect(x, y, 'ctrl+c', {
            color: '#FFD700',
            fontSize: 12,
            vy: -120,
            vx: -30,
            life: 1.3,
            rotationSpeed: 0.05
        });

        // ctrl+v 文字（稍後出現）
        setTimeout(() => {
            this.addTextEffect(x + 20, y, 'ctrl+v', {
                color: '#FFA500',
                fontSize: 12,
                vy: -100,
                vx: 30,
                life: 1.5,
                rotationSpeed: -0.05
            });
        }, 100);
    }

    /**
     * 更新所有粒子
     * 從 index.html:1748-1774 提取
     */
    update(deltaTime) {
        // 更新並過濾粒子
        this.particles = this.particles.filter(p => {
            p.update(deltaTime);
            return p.isAlive();
        });

        // 更新並過濾文字特效
        this.textEffects = this.textEffects.filter(t => {
            t.update(deltaTime);
            return t.isAlive();
        });
    }

    /**
     * 繪製所有粒子
     * 從 index.html:1832-1862 提取
     */
    render(ctx) {
        // 繪製粒子
        this.particles.forEach(p => p.render(ctx));

        // 繪製文字特效
        this.textEffects.forEach(t => t.render(ctx));
    }

    /**
     * 清除所有粒子
     */
    clear() {
        this.particles = [];
        this.textEffects = [];
    }

    /**
     * 取得當前粒子數量
     */
    getParticleCount() {
        return this.particles.length + this.textEffects.length;
    }
}
