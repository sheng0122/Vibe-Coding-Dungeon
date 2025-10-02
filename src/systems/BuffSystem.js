/**
 * BuffSystem - Buff 增益系統
 * 從 index.html Player.applyBuff/endBuff 提取
 * 管理玩家的所有 Buff 效果
 */

export class BuffSystem {
    constructor(player) {
        this.player = player;
        this.activeBuffs = new Map();
        this.buffTimers = new Map();
    }

    /**
     * 套用 Buff
     * 從 index.html:3004-3038 提取
     */
    applyBuff(buffType) {
        console.log(`Applying buff: ${buffType}`);

        // 結束之前的 Buff
        this.clearAllBuffs();

        // 設定 Buff 類型和計時器
        this.player.buffType = buffType;
        this.player.buffTimer = 10; // 10秒

        switch (buffType) {
            case 'invincible':
                this.player.invincible = true;
                console.log('✨ Invincible buff activated!');
                break;

            case 'speed':
                this.player.speedBoost = true;
                this.player.speed = this.player.baseSpeed * 2.5;
                this.player.attackCooldown = this.player.baseAttackCooldown / 2.5;
                console.log('⚡ Speed boost activated!');
                break;

            case 'vampire':
                this.player.lifeSteal = true;
                this.player.attackMultiplier = 1.5;
                console.log('🩸 Vampire buff activated!');
                break;

            case 'cursed':
                console.log('💀 Cursed! Game Over.');
                this.player.health = 0;
                this.player.updateHealth();
                if (this.player.game) {
                    this.player.game.gameOver = true;
                    if (typeof showGameOverScreen !== 'undefined') {
                        showGameOverScreen(false);
                    }
                }
                break;
        }
    }

    /**
     * 結束 Buff 效果
     * 從 index.html:3041-3056 提取
     */
    endBuff() {
        if (this.player.buffType === 'invincible') {
            // 無敵結束後補滿血
            this.player.health = this.player.maxHealth;
            this.player.updateHealth();
        }

        // 重置所有 buff 狀態
        this.player.invincible = false;
        this.player.speedBoost = false;
        this.player.speed = this.player.baseSpeed;
        this.player.attackCooldown = this.player.baseAttackCooldown;
        this.player.doubleAttack = false;
        this.player.lifeSteal = false;
        this.player.attackMultiplier = 1;
        this.player.buffType = null;

        console.log('Buff ended, stats reset');
    }

    /**
     * 清除所有 Buff
     */
    clearAllBuffs() {
        if (this.player.buffType) {
            this.endBuff();
        }
    }

    /**
     * 更新 Buff 計時器
     */
    update(deltaTime) {
        if (this.player.buffTimer > 0) {
            this.player.buffTimer -= deltaTime;

            if (this.player.buffTimer <= 0) {
                this.endBuff();
            }
        }
    }

    /**
     * 檢查是否有活動的 Buff
     */
    hasActiveBuff() {
        return this.player.buffType !== null && this.player.buffTimer > 0;
    }

    /**
     * 取得當前 Buff 資訊
     */
    getCurrentBuffInfo() {
        if (!this.hasActiveBuff()) {
            return null;
        }

        return {
            type: this.player.buffType,
            remaining: this.player.buffTimer,
            isInvincible: this.player.invincible,
            isSpeedBoost: this.player.speedBoost,
            isLifeSteal: this.player.lifeSteal
        };
    }
}

/**
 * Buff 類型定義
 */
export const BuffTypes = {
    INVINCIBLE: 'invincible',
    SPEED: 'speed',
    VAMPIRE: 'vampire',
    CURSED: 'cursed'
};

/**
 * Buff 配置
 */
export const BuffConfig = {
    [BuffTypes.INVINCIBLE]: {
        name: '這是一個很棒的想法',
        description: '無視攻擊10秒，結束後血量全滿',
        color: '#00ff00',
        duration: 10,
        image: 'public/assets/images/ui/giftbox-effects/invincible.png',
        audio: 'public/assets/audio/voice/invincible.mp3'
    },
    [BuffTypes.SPEED]: {
        name: 'Run Don\'t walk',
        description: '速度與攻速提升2.5倍，持續10秒',
        color: '#00ffff',
        duration: 10,
        speedMultiplier: 2.5,
        image: 'public/assets/images/ui/giftbox-effects/run_dont_walk.png',
        audio: 'public/assets/audio/voice/speed.mp3'
    },
    [BuffTypes.VAMPIRE]: {
        name: '複製貼上',
        description: '攻擊力1.5倍並吸血，持續10秒',
        color: '#ff00ff',
        duration: 10,
        attackMultiplier: 1.5,
        image: 'public/assets/images/ui/giftbox-effects/copy_paste.png',
        audio: 'public/assets/audio/voice/vampire.mp3'
    },
    [BuffTypes.CURSED]: {
        name: '被祖了',
        description: '你被祖了',
        color: '#ff0000',
        duration: 0,
        image: 'public/assets/images/ui/giftbox-effects/cursed.png',
        audio: 'public/assets/audio/voice/cursed.mp3'
    }
};
