// AudioSystem.js - Audio and music management system

export class AudioSystem {
    constructor() {
        // BGM elements
        this.menuBGM = null;
        this.gameBGM = null;

        // Gift box sounds
        this.giftSounds = {};

        // Fade intervals
        this.fadeIntervals = new Map();
    }

    // Initialize audio system
    init() {
        this.menuBGM = document.getElementById('menuBGM');
        this.gameBGM = document.getElementById('gameBGM');

        // Preload gift sounds
        this.preloadGiftSounds();
    }

    // Preload gift box sounds
    preloadGiftSounds() {
        const soundFiles = {
            'invincible': 'public/assets/audio/voice/gift_invincible.mp3',
            'speed': 'public/assets/audio/voice/gift_speed.MP3',
            'vampire': 'public/assets/audio/voice/gift_vampire.MP3',
            'cursed': 'public/assets/audio/voice/gift_cursed.MP3'
        };

        for (const [key, path] of Object.entries(soundFiles)) {
            this.giftSounds[key] = new Audio(path);
            this.giftSounds[key].volume = 1.0;  // Maximum volume
            this.giftSounds[key].load();
            console.log('Preloading gift sound:', key, path);
        }
    }

    // Play menu music
    playMenuMusic() {
        if (!this.menuBGM) return;

        if (this.menuBGM.paused) {
            this.menuBGM.volume = 0.5;  // 50% volume
            this.menuBGM.play().catch(err => {
                console.log('無法播放主選單音樂:', err);
            });
        } else {
            this.menuBGM.pause();
        }
    }

    // Fade out menu music
    fadeOutMenuMusic(callback) {
        if (!this.menuBGM) return;

        // Clear existing fade interval
        if (this.fadeIntervals.has('menuBGM')) {
            clearInterval(this.fadeIntervals.get('menuBGM'));
        }

        const interval = setInterval(() => {
            if (this.menuBGM.volume > 0.02) {
                this.menuBGM.volume -= 0.02;
            } else {
                this.menuBGM.pause();
                this.menuBGM.currentTime = 0;
                clearInterval(interval);
                this.fadeIntervals.delete('menuBGM');
                if (callback) callback();
            }
        }, 20);

        this.fadeIntervals.set('menuBGM', interval);
    }

    // Start menu music if not playing
    startMenuMusicIfNeeded() {
        if (!this.menuBGM) return;

        if (this.menuBGM.paused) {
            this.menuBGM.volume = 0.5;  // 50% volume
            this.menuBGM.play().catch(err => {
                console.log('無法播放主選單音樂:', err);
            });
        }
    }

    // Play game music with fade in
    playGameMusic() {
        if (!this.gameBGM) return;

        // Clear existing fade interval
        if (this.fadeIntervals.has('gameBGM')) {
            clearInterval(this.fadeIntervals.get('gameBGM'));
        }

        this.gameBGM.volume = 0;
        this.gameBGM.play().then(() => {
            // Fade in game music
            const interval = setInterval(() => {
                if (this.gameBGM.volume < 0.5) {
                    this.gameBGM.volume += 0.02;
                } else {
                    this.gameBGM.volume = 0.5;  // 50% volume
                    clearInterval(interval);
                    this.fadeIntervals.delete('gameBGM');
                }
            }, 20);

            this.fadeIntervals.set('gameBGM', interval);
        }).catch(err => {
            console.log('無法播放遊戲音樂:', err);
        });
    }

    // Fade out game music
    fadeOutGameMusic(callback) {
        if (!this.gameBGM) return;

        // Clear existing fade interval
        if (this.fadeIntervals.has('gameBGM')) {
            clearInterval(this.fadeIntervals.get('gameBGM'));
        }

        const interval = setInterval(() => {
            if (this.gameBGM.volume > 0.02) {
                this.gameBGM.volume -= 0.02;
            } else {
                this.gameBGM.pause();
                this.gameBGM.currentTime = 0;
                clearInterval(interval);
                this.fadeIntervals.delete('gameBGM');
                if (callback) callback();
            }
        }, 20);

        this.fadeIntervals.set('gameBGM', interval);
    }

    // Play gift box sound
    playGiftSound(effectType) {
        if (this.giftSounds[effectType]) {
            // Reset to start
            this.giftSounds[effectType].currentTime = 0;
            this.giftSounds[effectType].volume = 1.0;  // Maximum volume

            // Play sound
            this.giftSounds[effectType].play().then(() => {
                console.log(`Playing ${effectType} gift sound`);
            }).catch(err => {
                console.log(`無法播放 ${effectType} 音效:`, err);
            });
        }
    }

    // Stop all music
    stopAllMusic() {
        if (this.menuBGM) {
            this.menuBGM.pause();
            this.menuBGM.currentTime = 0;
        }
        if (this.gameBGM) {
            this.gameBGM.pause();
            this.gameBGM.currentTime = 0;
        }

        // Clear all fade intervals
        this.fadeIntervals.forEach(interval => clearInterval(interval));
        this.fadeIntervals.clear();
    }

    // Set volume for all audio
    setMasterVolume(volume) {
        const vol = Math.max(0, Math.min(1, volume));

        if (this.menuBGM) this.menuBGM.volume = vol * 0.5;
        if (this.gameBGM) this.gameBGM.volume = vol * 0.5;

        Object.values(this.giftSounds).forEach(sound => {
            sound.volume = vol;
        });
    }
}

// Create singleton instance
export const audioSystem = new AudioSystem();

// Expose globally immediately
if (typeof window !== 'undefined') {
    window.audioSystem = audioSystem;
}
