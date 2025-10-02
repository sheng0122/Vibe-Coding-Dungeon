// GameEngine.js - Core game loop and rendering
import { CollisionDetector } from '../utils/CollisionDetector.js';
import { Airplane } from '../entities/Airplane.js';

export class GameEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        // 關閉圖像平滑，確保像素藝術風格
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.mozImageSmoothingEnabled = false;
        this.ctx.webkitImageSmoothingEnabled = false;
        this.ctx.msImageSmoothingEnabled = false;

        this.width = 800;
        this.height = 400;

        this.paused = false; // 預設不暫停
        this.gameOver = false;
        this.victory = false;

        this.entities = [];
        this.particles = [];
        this.projectiles = [];
        this.textEffects = []; // 文字特效陣列

        this.keys = {};
        this.setupInput();

        this.score = 0;
        this.level = 1;

        // 載入背景
        this.backgroundImage = new Image();
        this.backgroundImage.src = 'public/assets/images/backgrounds/castle-background.png';

        // 初始化 Three.js buff 特效系統
        this.initBuffEffects();

        // 飛機系統
        this.airplane = null;
        this.airplaneSpawned = false;
        this.nextAirplaneTime = null;

        // 禮盒系統
        this.giftBoxSystem = {
            triggered: false,
            dropTimer: 0,
            dropInterval: 30
        };

        // 遊戲開始時間
        this.gameStartTime = Date.now();
    }

    setupInput() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            // ESC 鍵退出全螢幕
            if (e.key === 'Escape' && document.fullscreenElement) {
                document.exitFullscreen();
            }
            // F 鍵切換全螢幕
            if (e.key === 'f' || e.key === 'F') {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(err => {
                        console.log('無法進入全螢幕:', err);
                    });
                } else {
                    document.exitFullscreen();
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }

    update(deltaTime, player, airplane, giftBoxSystem, gameStartTime) {
        if (this.paused || this.gameOver) return;

        // 更新遊戲時間
        const elapsed = Math.floor((Date.now() - gameStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        const gameTimeElement = document.getElementById('gameTime');
        if (gameTimeElement) {
            gameTimeElement.textContent =
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }

        // 檢查是否要生成飛機（首次10秒，之後文字消失20秒後）
        if (!this.airplaneSpawned && !window.airplane) {
            const currentTime = Date.now() / 1000;

            // 初始化首次生成時間
            if (!this.nextAirplaneTime) {
                this.nextAirplaneTime = currentTime + 10; // 首次固定10秒後
            }

            if (currentTime >= this.nextAirplaneTime) {
                this.airplaneSpawned = true;
                window.airplane = new Airplane(this);
                console.log(`飛機在遊戲進行 ${Math.floor(elapsed)} 秒時生成！`);
                // 下次生成時間會在飛機消失時設定（在Airplane.update中）
            }
        }

        // 更新飛機
        if (window.airplane && window.airplane.active) {
            window.airplane.update(deltaTime);
        } else if (window.airplane && !window.airplane.active) {
            // 飛機已經消失，重置狀態
            window.airplane = null;
            this.airplaneSpawned = false;
        }

        // 更新禮盒掉落系統
        if (giftBoxSystem.triggered) {
            giftBoxSystem.dropTimer += deltaTime;

            if (giftBoxSystem.dropTimer >= giftBoxSystem.dropInterval) {
                // 確保玩家還存在再掉落禮盒
                if (player && !this.gameOver) {
                    player.dropGiftBox(this);
                    console.log('Recurring gift box dropped!');
                }
                giftBoxSystem.dropTimer = 0;  // 重置計時器
            }
        }

        // 更新實體
        this.entities.forEach(entity => {
            entity.update(deltaTime, this);
        });

        // 更新粒子
        this.particles = this.particles.filter(p => {
            p.life -= deltaTime;
            p.x += p.vx * deltaTime;
            p.y += p.vy * deltaTime;
            p.vy += 500 * deltaTime;
            return p.life > 0;
        });

        // 更新文字特效
        this.textEffects = this.textEffects.filter(t => {
            t.life -= deltaTime;
            t.x += t.vx * deltaTime;
            t.y += t.vy * deltaTime;
            t.vy += 50 * deltaTime; // 較慢的向上飄速度

            // 根據文字類型調整淡出速度
            const maxLife = t.text === 'ctrl+c' ? 1.3 : 1.5;
            t.opacity = Math.max(0, t.life / maxLife); // 漸漸淡出
            t.scale = 1 + (maxLife - t.life) * 0.3; // 逐漸變大

            // 如果有旋轉速度，更新旋轉
            if (t.rotationSpeed) {
                t.rotation += t.rotationSpeed;
            }

            return t.life > 0;
        });

        // 更新投射物
        this.projectiles = this.projectiles.filter(p => {
            if (p.update) p.update(deltaTime);
            return p.active;
        });

        // 碰撞檢測
        this.checkCollisions(player);

        // 更新UI
        this.updateUI();
    }

    render(airplane, player) {
        // 繪製背景（包含地板）
        if (this.backgroundImage.complete) {
            this.ctx.drawImage(this.backgroundImage, 0, 0, this.width, this.height);
        } else {
            // 背景圖片未載入時的備用畫面
            this.ctx.fillStyle = '#1a1410';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = '#2e2416';
            this.ctx.fillRect(0, this.height - 60, this.width, 60);
        }

        // 如果暫停，顯示暫停提示
        const guideWindow = document.getElementById('guideWindow');
        if (this.paused && (!guideWindow || !guideWindow.classList.contains('show'))) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            this.ctx.fillStyle = '#ffcc66';
            this.ctx.font = '24px "Press Start 2P"';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.width/2, this.height/2);
            this.ctx.textAlign = 'left';
        }

        // 繪製實體
        console.log('Rendering entities:', this.entities.length);
        this.entities.forEach(entity => {
            if (entity.render) {
                console.log('Rendering entity at:', entity.x, entity.y);
                entity.render(this.ctx, this);
            }
        });

        // 繪製飛機
        if (window.airplane && window.airplane.active) {
            window.airplane.render(this.ctx);
        }

        // 繪製投射物
        this.projectiles.forEach(p => {
            if (p.render) p.render(this.ctx);
        });

        // 繪製粒子
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(p.x, p.y, p.size, p.size);
            this.ctx.restore();
        });

        // 繪製文字特效
        this.textEffects.forEach(t => {
            this.ctx.save();

            // 如果有旋轉，應用旋轉變換
            if (t.rotation) {
                this.ctx.translate(t.x, t.y);
                this.ctx.rotate(t.rotation);
                this.ctx.translate(-t.x, -t.y);
            }

            this.ctx.globalAlpha = t.opacity;
            this.ctx.fillStyle = t.color;
            this.ctx.font = `${14 * t.scale}px "Press Start 2P", monospace`; // 像素字體
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            // 添加像素風格的輪廓
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 2;
            this.ctx.strokeText(t.text, t.x, t.y);

            // 繪製文字
            this.ctx.fillText(t.text, t.x, t.y);

            this.ctx.restore();
        });

        // 更新 Three.js buff 特效
        if (player && this.updateBuffEffects) {
            this.updateBuffEffects(player);
        }
    }

    checkCollisions(player) {
        this.projectiles.forEach(proj => {
            this.entities.forEach(entity => {
                if (proj.owner !== entity && CollisionDetector.isColliding(proj, entity)) {
                    if (entity.takeDamage) {
                        entity.takeDamage(proj.damage);
                        if (proj.owner && proj.owner.onHitConfirmed) {
                            proj.owner.onHitConfirmed(proj.damage);  // 傳遞傷害值給吸血計算
                        }
                        proj.active = false;
                    }
                }
            });
        });

        // 檢查玩家與禮盒的碰撞
        this.entities.forEach(entity => {
            if (entity.isGiftBox && player && CollisionDetector.isColliding(player, entity)) {
                entity.collect(player);
            }
        });
    }

    isColliding(a, b) {
        return CollisionDetector.isColliding(a, b);
    }

    addParticle(x, y, type) {
        const configs = {
            damage: { color: '#ff3333', size: 4, vx: (Math.random() - 0.5) * 100, vy: -100 },
            dust: { color: '#8b6914', size: 3, vx: (Math.random() - 0.5) * 50, vy: -50 },
            gold: { color: '#ffcc66', size: 5, vx: (Math.random() - 0.5) * 150, vy: -150 },
            heal: { color: '#00ff00', size: 6, vx: (Math.random() - 0.5) * 80, vy: -120 },
            blocked: { color: '#ff00ff', size: 5, vx: (Math.random() - 0.5) * 120, vy: -80 }
        };

        const config = configs[type] || configs.damage;
        this.particles.push({
            x, y,
            ...config,
            life: 0.5
        });
    }

    // 添加文字特效
    addTextEffect(x, y, text, color = '#ffcc66') {
        // ctrl+c 和 ctrl+v 有稍微不同的動畫
        const isCtrlC = text === 'ctrl+c';

        this.textEffects.push({
            x: x + (Math.random() - 0.5) * 10, // 輕微隨機起始位置
            y: y,
            text: text,
            color: color,
            vx: (Math.random() - 0.5) * (isCtrlC ? 40 : 30), // ctrl+c 水平移動更大
            vy: isCtrlC ? -100 : -80, // ctrl+c 向上飄更快
            life: isCtrlC ? 1.3 : 1.5, // ctrl+c 消失更快
            scale: 1,
            opacity: 1,
            rotation: 0, // 新增旋轉屬性
            rotationSpeed: isCtrlC ? (Math.random() - 0.5) * 0.1 : 0 // ctrl+c 有輕微旋轉
        });
    }

    updateUI() {
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            scoreElement.textContent = this.score;
        }
    }

    togglePause() {
        this.paused = !this.paused;
    }

    initBuffEffects() {
        // 儲存當前的特效物件
        this.activeBuffEffects = {
            invincible: null,
            speed: null,
            vampire: null
        };

        this.buffAnimationTime = 0;
    }

    createInvincibleEffect(playerX, playerY) {
        console.log('Creating invincible effect at:', playerX, playerY);

        // 移除舊的特效
        if (this.activeBuffEffects.invincible) {
            if (this.activeBuffEffects.invincible.element) {
                document.body.removeChild(this.activeBuffEffects.invincible.element);
            }
            this.activeBuffEffects.invincible = null;
        }

        // Convert player canvas coordinates to screen coordinates
        const canvas = document.getElementById('gameCanvas');
        const rect = canvas.getBoundingClientRect();
        const screenX = rect.left + (playerX / 800) * rect.width;
        const screenY = rect.top + (playerY / 400) * rect.height;

        // Create a div for the effect centered on player
        const effectDiv = document.createElement('div');
        effectDiv.style.position = 'fixed';
        effectDiv.style.left = (screenX - 100) + 'px';
        effectDiv.style.top = (screenY - 100) + 'px';
        effectDiv.style.width = '200px';
        effectDiv.style.height = '200px';
        effectDiv.style.pointerEvents = 'none';
        effectDiv.style.zIndex = '999';
        document.body.appendChild(effectDiv);

        // Initialize Three.js for this effect
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ alpha: true });
        renderer.setSize(200, 200);
        effectDiv.appendChild(renderer.domElement);

        // 創建主要群組
        const group = new THREE.Group();

        // 調整相機和群組位置
        camera.position.z = 150;

        // === 無敵 BUFF 特效設計 ===
        // 主題：「這是一個很棒的想法」 - 完美防護罩

        // 1. 能量核心 - 像心臟般跳動的綠色核心
        const coreGeometry = new THREE.IcosahedronGeometry(10, 2);
        const coreMaterial = new THREE.MeshPhongMaterial({
            color: 0x00ff88,
            emissive: 0x00ff00,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.9
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        group.add(core);

        // 添加光源來增強效果
        const light = new THREE.PointLight(0x00ff00, 2, 100);
        light.position.set(0, 0, 20);
        scene.add(light);

        // 2. 六角形能量護盾 - 科技感防護罩
        const hexagonPoints = [];
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6;
            hexagonPoints.push(new THREE.Vector2(Math.cos(angle) * 35, Math.sin(angle) * 35));
        }
        const hexShape = new THREE.Shape(hexagonPoints);
        const hexGeometry = new THREE.ShapeGeometry(hexShape);

        // 創建多個六角形層
        const hexShields = [];
        for (let i = 0; i < 3; i++) {
            const hexMaterial = new THREE.MeshBasicMaterial({
                color: new THREE.Color(0, 1, 0.5 - i * 0.2),
                transparent: true,
                opacity: 0.2 - i * 0.05,
                side: THREE.DoubleSide
            });
            const hexShield = new THREE.Mesh(hexGeometry, hexMaterial);
            hexShield.position.z = i * 5;
            hexShields.push(hexShield);
            group.add(hexShield);
        }

        // 3. 能量流動環 - 顯示能量流動
        const flowRings = [];
        for (let i = 0; i < 4; i++) {
            const ringGeometry = new THREE.TorusGeometry(20 + i * 8, 0.5, 16, 64);
            const ringMaterial = new THREE.MeshPhongMaterial({
                color: 0x00ff00,
                emissive: 0x00ff00,
                emissiveIntensity: 0.3 - i * 0.05,
                transparent: true,
                opacity: 0.4 - i * 0.1
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = (Math.PI / 2) + (Math.PI / 6) * i;
            ring.rotation.y = (Math.PI / 8) * i;
            flowRings.push(ring);
            group.add(ring);
        }

        // 4. 防護粒子系統 - 螺旋上升的能量粒子
        const particleCount = 200;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
            // 螺旋分佈
            const t = i / particleCount;
            const angle = t * Math.PI * 8;
            const radius = 15 + t * 25;
            const height = (t - 0.5) * 60;

            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = height;
            positions[i * 3 + 2] = Math.sin(angle) * radius;

            // 漸變綠色
            colors[i * 3] = 0;
            colors[i * 3 + 1] = 0.5 + t * 0.5;
            colors[i * 3 + 2] = 0.2;

            // 粒子大小隨高度變化
            sizes[i] = Math.random() * 3 + 1;
        }

        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particles.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const particleMaterial = new THREE.PointsMaterial({
            size: 2,
            transparent: true,
            opacity: 0.6,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        const particleSystem = new THREE.Points(particles, particleMaterial);
        group.add(particleSystem);

        // 5. 外層能量場 - 波動的防護場
        const fieldGeometry = new THREE.SphereGeometry(45, 32, 32);
        const fieldMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color: { value: new THREE.Color(0x00ff00) }
            },
            vertexShader: `
                varying vec3 vNormal;
                uniform float time;
                void main() {
                    vNormal = normal;
                    vec3 pos = position;
                    float displacement = sin(pos.x * 10.0 + time) * sin(pos.y * 10.0 + time) * sin(pos.z * 10.0 + time) * 0.5;
                    pos += normal * displacement;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 color;
                uniform float time;
                varying vec3 vNormal;
                void main() {
                    float intensity = pow(0.7 - dot(vNormal, vec3(0, 0, 1.0)), 2.0);
                    gl_FragColor = vec4(color, intensity * 0.3);
                }
            `,
            transparent: true,
            side: THREE.BackSide
        });
        const field = new THREE.Mesh(fieldGeometry, fieldMaterial);
        group.add(field);

        scene.add(group);

        // 儲存所有需要動畫的元素
        const animationData = {
            core,
            hexShields,
            flowRings,
            particleSystem,
            particleCount,
            field,
            light
        };

        // 開始動畫循環
        const animate = () => {
            try {
                if (!this.activeBuffEffects.invincible) return;

                requestAnimationFrame(animate);

            // 動畫效果
            const time = Date.now() * 0.001;

            // 核心跳動效果
            const heartbeat = 1 + Math.sin(time * 4) * 0.1;
            animationData.core.scale.set(heartbeat, heartbeat, heartbeat);
            animationData.core.rotation.x += 0.01;
            animationData.core.rotation.y += 0.02;

            // 六角形護盾旋轉
            animationData.hexShields.forEach((shield, i) => {
                shield.rotation.z += 0.01 * (i + 1);
                const pulse = 1 + Math.sin(time * 2 + i * 0.5) * 0.05;
                shield.scale.set(pulse, pulse, 1);
            });

            // 能量環流動
            animationData.flowRings.forEach((ring, i) => {
                ring.rotation.z += 0.02 * (i % 2 === 0 ? 1 : -1);
                ring.rotation.x += 0.005;
            });

            // 粒子螺旋上升
            animationData.particleSystem.rotation.y += 0.01;
            const particlePositions = animationData.particleSystem.geometry.attributes.position.array;
            for (let i = 0; i < animationData.particleCount; i++) {
                particlePositions[i * 3 + 1] += 0.5;
                if (particlePositions[i * 3 + 1] > 30) {
                    particlePositions[i * 3 + 1] = -30;
                }
            }
            animationData.particleSystem.geometry.attributes.position.needsUpdate = true;

            // 更新能量場 shader
            animationData.field.material.uniforms.time.value = time;

            // 光源脈動
            animationData.light.intensity = 2 + Math.sin(time * 3) * 0.5;

            // 更新位置跟隨玩家
            const canvas = document.getElementById('gameCanvas');
            const rect = canvas.getBoundingClientRect();
            const player = window.player;
            if (player) {
                const screenX = rect.left + ((player.x + player.width/2) / 800) * rect.width;
                const screenY = rect.top + ((player.y + player.height/2) / 400) * rect.height;
                effectDiv.style.left = (screenX - 100) + 'px';
                effectDiv.style.top = (screenY - 100) + 'px';
            }

            renderer.render(scene, camera);
            } catch (error) {
                console.error('Error in invincible effect animation:', error);
            }
        };

        animate();

        // 儲存特效資訊
        this.activeBuffEffects.invincible = {
            element: effectDiv,
            renderer: renderer,
            scene: scene,
            camera: camera
        };
    }

    createSpeedEffect(playerX, playerY) {
        // 移除舊的特效
        if (this.activeBuffEffects.speed) {
            if (this.activeBuffEffects.speed.element) {
                document.body.removeChild(this.activeBuffEffects.speed.element);
            }
            this.activeBuffEffects.speed = null;
        }

        // Convert player canvas coordinates to screen coordinates
        const canvas = document.getElementById('gameCanvas');
        const rect = canvas.getBoundingClientRect();
        const screenX = rect.left + (playerX / 800) * rect.width;
        const screenY = rect.top + (playerY / 400) * rect.height;

        // Create a div for the effect centered on player
        const effectDiv = document.createElement('div');
        effectDiv.style.position = 'fixed';
        effectDiv.style.left = (screenX - 100) + 'px';
        effectDiv.style.top = (screenY - 100) + 'px';
        effectDiv.style.width = '200px';
        effectDiv.style.height = '200px';
        effectDiv.style.pointerEvents = 'none';
        effectDiv.style.zIndex = '999';
        document.body.appendChild(effectDiv);

        // Initialize Three.js for this effect
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ alpha: true });
        renderer.setSize(200, 200);
        effectDiv.appendChild(renderer.domElement);

        camera.position.z = 150;

        const group = new THREE.Group();

        // === 速度 BUFF 特效設計 ===
        // 主題：「Run Don't Walk」 - 極速加速

        // 1. 速度線特效 - 動態速度線
        const speedLines = new THREE.Group();
        const lineCount = 30;
        const speedLineData = [];

        for (let i = 0; i < lineCount; i++) {
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(6); // 2個點形成一條線

            const angle = (Math.PI * 2 * i) / lineCount + Math.random() * 0.2;
            const startRadius = 10 + Math.random() * 5;
            const endRadius = 40 + Math.random() * 20;

            // 起點
            positions[0] = Math.cos(angle) * startRadius;
            positions[1] = Math.sin(angle) * startRadius;
            positions[2] = (Math.random() - 0.5) * 10;

            // 終點
            positions[3] = Math.cos(angle) * endRadius;
            positions[4] = Math.sin(angle) * endRadius;
            positions[5] = (Math.random() - 0.5) * 10;

            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

            // 漸變顏色 - 從亮青到透明白
            const colors = new Float32Array(6);
            colors[0] = 0; colors[1] = 1; colors[2] = 1; // 青色
            colors[3] = 1; colors[4] = 1; colors[5] = 1; // 白色
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const material = new THREE.LineBasicMaterial({
                vertexColors: true,
                transparent: true,
                opacity: Math.random() * 0.5 + 0.3,
                linewidth: 2,
                blending: THREE.AdditiveBlending
            });

            const line = new THREE.Line(geometry, material);
            speedLineData.push({
                line: line,
                speed: Math.random() * 0.5 + 0.5,
                offset: Math.random() * Math.PI * 2
            });
            speedLines.add(line);
        }
        group.add(speedLines);

        // 2. 電子軌道環 - 高速旋轉的能量環
        const orbitRings = [];
        for (let i = 0; i < 3; i++) {
            const ringRadius = 25 + i * 10;
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(ringRadius, 0.8, 8, 64),
                new THREE.MeshPhongMaterial({
                    color: 0x00ffff,
                    emissive: 0x00aaff,
                    emissiveIntensity: 0.5 - i * 0.1,
                    transparent: true,
                    opacity: 0.6 - i * 0.15
                })
            );

            // 不同角度的軌道
            if (i === 0) ring.rotation.x = Math.PI / 2;
            if (i === 1) {
                ring.rotation.x = Math.PI / 3;
                ring.rotation.y = Math.PI / 4;
            }
            if (i === 2) {
                ring.rotation.x = Math.PI / 4;
                ring.rotation.z = Math.PI / 3;
            }

            orbitRings.push(ring);
            group.add(ring);
        }

        // 3. 速度粒子雲 - 殘影效果
        const trailParticles = [];
        const trailCount = 5;

        for (let t = 0; t < trailCount; t++) {
            const particleCount = 50;
            const particleGeometry = new THREE.BufferGeometry();
            const particlePositions = new Float32Array(particleCount * 3);
            const particleSizes = new Float32Array(particleCount);

            for (let i = 0; i < particleCount; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * 30;
                particlePositions[i * 3] = Math.cos(angle) * radius;
                particlePositions[i * 3 + 1] = Math.sin(angle) * radius;
                particlePositions[i * 3 + 2] = -t * 5 + (Math.random() - 0.5) * 5;

                particleSizes[i] = Math.random() * 3 + 1;
            }

            particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
            particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));

            const particleMaterial = new THREE.PointsMaterial({
                color: new THREE.Color(0, 1 - t * 0.1, 1),
                size: 3 - t * 0.5,
                transparent: true,
                opacity: 0.6 - t * 0.1,
                blending: THREE.AdditiveBlending,
                sizeAttenuation: true
            });

            const particles = new THREE.Points(particleGeometry, particleMaterial);
            trailParticles.push(particles);
            group.add(particles);
        }

        // 4. 速度核心 - 高速旋轉的能量核心
        const coreGroup = new THREE.Group();

        // 內核
        const innerCore = new THREE.Mesh(
            new THREE.TetrahedronGeometry(8, 2),
            new THREE.MeshPhongMaterial({
                color: 0x00ffff,
                emissive: 0x00ffff,
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.9
            })
        );
        coreGroup.add(innerCore);

        // 外核線框
        const outerCore = new THREE.Mesh(
            new THREE.OctahedronGeometry(15, 0),
            new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.4,
                wireframe: true
            })
        );
        coreGroup.add(outerCore);
        group.add(coreGroup);

        // 添加速度光源
        const speedLight = new THREE.PointLight(0x00ffff, 2, 100);
        speedLight.position.set(0, 0, 20);
        scene.add(speedLight);

        scene.add(group);

        // 儲存所有需要動畫的元素
        const animationData = {
            speedLineData,
            orbitRings,
            trailParticles,
            innerCore,
            outerCore,
            speedLight
        };

        // 開始動畫循環
        const animate = () => {
            if (!this.activeBuffEffects.speed) return;

            requestAnimationFrame(animate);

            // 動畫效果
            const time = Date.now() * 0.001;

            // 速度線動態流動
            animationData.speedLineData.forEach((data, i) => {
                const line = data.line;
                const positions = line.geometry.attributes.position.array;
                const newAngle = data.offset + time * data.speed;

                // 更新線條位置來創造流動效果
                const startRadius = 10 + Math.sin(time * 3 + i) * 5;
                const endRadius = 40 + Math.sin(time * 2 + i) * 10;

                positions[0] = Math.cos(newAngle) * startRadius;
                positions[1] = Math.sin(newAngle) * startRadius;
                positions[3] = Math.cos(newAngle) * endRadius;
                positions[4] = Math.sin(newAngle) * endRadius;

                line.geometry.attributes.position.needsUpdate = true;
                line.material.opacity = 0.3 + Math.sin(time * 4 + i) * 0.3;
            });

            // 軌道環高速旋轉
            animationData.orbitRings.forEach((ring, i) => {
                ring.rotation.z += 0.1 * (i + 1);
                ring.rotation.y += 0.05 * (2 - i);
                const pulse = 1 + Math.sin(time * 5 + i) * 0.1;
                ring.scale.set(pulse, pulse, pulse);
            });

            // 殘影粒子流動
            animationData.trailParticles.forEach((particles, t) => {
                particles.rotation.y += 0.02 * (t + 1);
                particles.position.z = -t * 3 + Math.sin(time * 3) * 2;
                particles.material.opacity = 0.6 - t * 0.1 - Math.sin(time * 2) * 0.1;
            });

            // 核心高速旋轉
            animationData.innerCore.rotation.x += 0.1;
            animationData.innerCore.rotation.y += 0.15;
            animationData.innerCore.rotation.z += 0.05;

            animationData.outerCore.rotation.x -= 0.08;
            animationData.outerCore.rotation.y += 0.12;

            // 核心脈動
            const corePulse = 1 + Math.sin(time * 8) * 0.2;
            animationData.innerCore.scale.set(corePulse, corePulse, corePulse);

            // 光源閃爍
            animationData.speedLight.intensity = 2 + Math.sin(time * 10) * 1;

            // 更新位置跟隨玩家
            const canvas = document.getElementById('gameCanvas');
            const rect = canvas.getBoundingClientRect();
            const player = window.player;
            if (player) {
                const screenX = rect.left + ((player.x + player.width/2) / 800) * rect.width;
                const screenY = rect.top + ((player.y + player.height/2) / 400) * rect.height;
                effectDiv.style.left = (screenX - 100) + 'px';
                effectDiv.style.top = (screenY - 100) + 'px';
            }

            renderer.render(scene, camera);
        };

        animate();

        // 儲存特效資訊
        this.activeBuffEffects.speed = {
            element: effectDiv,
            renderer: renderer,
            scene: scene,
            camera: camera
        };
    }

    createVampireEffect(playerX, playerY) {
        // 移除舊的特效
        if (this.activeBuffEffects.vampire) {
            if (this.activeBuffEffects.vampire.element) {
                document.body.removeChild(this.activeBuffEffects.vampire.element);
            }
            this.activeBuffEffects.vampire = null;
        }

        // Convert player canvas coordinates to screen coordinates
        const canvas = document.getElementById('gameCanvas');
        const rect = canvas.getBoundingClientRect();
        const screenX = rect.left + (playerX / 800) * rect.width;
        const screenY = rect.top + (playerY / 400) * rect.height;

        // Create a div for the effect centered on player
        const effectDiv = document.createElement('div');
        effectDiv.style.position = 'fixed';
        effectDiv.style.left = (screenX - 100) + 'px';
        effectDiv.style.top = (screenY - 100) + 'px';
        effectDiv.style.width = '200px';
        effectDiv.style.height = '200px';
        effectDiv.style.pointerEvents = 'none';
        effectDiv.style.zIndex = '999';
        document.body.appendChild(effectDiv);

        // Initialize Three.js for this effect
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ alpha: true });
        renderer.setSize(200, 200);
        effectDiv.appendChild(renderer.domElement);

        camera.position.z = 100;

        const group = new THREE.Group();

        // 紫色吸血光環（縮小尺寸）
        const rings = [];
        for (let i = 0; i < 3; i++) {
            const ringGeometry = new THREE.RingGeometry(25 + i * 8, 28 + i * 8, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: 0xff00ff,
                transparent: true,
                opacity: 0.3 - i * 0.1,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            rings.push(ring);
            group.add(ring);
        }

        // 螺旋粒子（縮小尺寸）
        const particleCount = 50;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const t = i / particleCount * Math.PI * 4;
            const radius = 20 + t * 2;
            positions[i * 3] = Math.cos(t) * radius;
            positions[i * 3 + 1] = t * 3 - 50;
            positions[i * 3 + 2] = Math.sin(t) * radius;
        }

        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMaterial = new THREE.PointsMaterial({
            color: 0xff00ff,
            size: 3,
            transparent: true,
            opacity: 0.7
        });
        const particleSystem = new THREE.Points(particles, particleMaterial);
        group.add(particleSystem);

        // 添加光源
        const vampireLight = new THREE.PointLight(0xff00ff, 2, 100);
        vampireLight.position.set(0, 0, 50);
        scene.add(vampireLight);

        scene.add(group);

        // 儲存所有需要動畫的元素（使用實際存在的變數）
        const animationData = {
            rings,           // 使用實際定義的 rings
            particleSystem,  // 使用實際定義的 particleSystem
            particleCount,   // 粒子數量
            vampireLight     // 使用實際定義的 vampireLight
        };

        // 開始動畫循環
        const animate = () => {
            if (!this.activeBuffEffects.vampire) return;

            requestAnimationFrame(animate);

            // 動畫效果
            const time = Date.now() * 0.001;

            // 光環旋轉
            animationData.rings.forEach((ring, i) => {
                ring.rotation.z += 0.03 * (i + 1);
                const scale = 1 + Math.sin(time * 2 + i * 0.5) * 0.15;
                ring.scale.set(scale, scale, 1);
            });

            // 螺旋粒子動畫
            const positions = animationData.particleSystem.geometry.attributes.position.array;
            for (let i = 0; i < animationData.particleCount; i++) {
                const t = i / animationData.particleCount * Math.PI * 4 + time;
                const radius = 20 + Math.sin(t) * 5;
                positions[i * 3] = Math.cos(t) * radius;
                positions[i * 3 + 1] = Math.sin(time * 2 + i * 0.1) * 10;
                positions[i * 3 + 2] = Math.sin(t) * radius;
            }
            animationData.particleSystem.geometry.attributes.position.needsUpdate = true;

            // 整體群組旋轉
            group.rotation.y += 0.02;

            // 光源脈動
            animationData.vampireLight.intensity = 2 + Math.sin(time * 4) * 0.8;

            // 更新位置跟隨玩家
            const canvas = document.getElementById('gameCanvas');
            const rect = canvas.getBoundingClientRect();
            const player = window.player;
            if (player) {
                const screenX = rect.left + ((player.x + player.width/2) / 800) * rect.width;
                const screenY = rect.top + ((player.y + player.height/2) / 400) * rect.height;
                effectDiv.style.left = (screenX - 100) + 'px';
                effectDiv.style.top = (screenY - 100) + 'px';
            }

            renderer.render(scene, camera);
        };

        animate();

        // 儲存特效資訊
        this.activeBuffEffects.vampire = {
            element: effectDiv,
            renderer: renderer,
            scene: scene,
            camera: camera
        };
    }

    updateBuffEffects(player) {
        // 計算玩家中心位置
        const x = player.x + player.width / 2;
        const y = player.y + player.height / 2;

        // 更新或創建對應的特效
        if (player.buffType === 'invincible' && player.invincible) {
            if (!this.activeBuffEffects.invincible) {
                console.log('Player has invincible buff, creating effect...');
                this.createInvincibleEffect(x, y);
            }
        } else if (this.activeBuffEffects.invincible) {
            if (this.activeBuffEffects.invincible.element) {
                document.body.removeChild(this.activeBuffEffects.invincible.element);
            }
            this.activeBuffEffects.invincible = null;
        }

        if (player.buffType === 'speed' && player.speedBoost) {
            if (!this.activeBuffEffects.speed) {
                this.createSpeedEffect(x, y);
            }
        } else if (this.activeBuffEffects.speed) {
            if (this.activeBuffEffects.speed.element) {
                document.body.removeChild(this.activeBuffEffects.speed.element);
            }
            this.activeBuffEffects.speed = null;
        }

        if (player.buffType === 'vampire' && player.lifeSteal) {
            if (!this.activeBuffEffects.vampire) {
                this.createVampireEffect(x, y);
            }
        } else if (this.activeBuffEffects.vampire) {
            if (this.activeBuffEffects.vampire.element) {
                document.body.removeChild(this.activeBuffEffects.vampire.element);
            }
            this.activeBuffEffects.vampire = null;
        }
    }
}
