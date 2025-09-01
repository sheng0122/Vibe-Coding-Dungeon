# Vibe Coding Dungeon - 架構設計文檔

## 1. 架構願景

### 1.1 設計原則
- **模組化**: 每個系統獨立且可替換
- **可擴展**: 易於添加新功能和內容
- **高性能**: 穩定 60 FPS，快速回應
- **可維護**: 清晰的程式碼結構和文檔
- **可測試**: 每個模組可獨立測試

### 1.2 技術棧
- **核心**: Vanilla JavaScript (ES6+)
- **渲染**: Canvas API + WebGL (未來)
- **建構**: Vite
- **測試**: Vitest
- **程式碼品質**: ESLint + Prettier

## 2. 系統架構圖

```mermaid
graph TB
    subgraph "Presentation Layer"
        UI[UI Controller]
        Renderer[Rendering System]
        Audio[Audio System]
    end
    
    subgraph "Game Logic Layer"
        GameLoop[Game Loop]
        StateManager[State Manager]
        SceneManager[Scene Manager]
    end
    
    subgraph "Entity Layer"
        Player[Player System]
        Enemies[Enemy System]
        Boss[Boss System]
        Items[Item System]
    end
    
    subgraph "Core Systems"
        Physics[Physics Engine]
        Collision[Collision Detection]
        Particles[Particle System]
        Combat[Combat System]
    end
    
    subgraph "Infrastructure"
        ResourceLoader[Resource Loader]
        SaveSystem[Save System]
        ConfigManager[Config Manager]
        EventBus[Event Bus]
    end
    
    UI --> GameLoop
    GameLoop --> StateManager
    StateManager --> SceneManager
    SceneManager --> Player
    SceneManager --> Enemies
    SceneManager --> Boss
    Player --> Physics
    Enemies --> Physics
    Boss --> Combat
    Physics --> Collision
    Combat --> Particles
    Renderer --> SceneManager
    Audio --> EventBus
    ResourceLoader --> ConfigManager
```

## 3. 模組設計

### 3.1 核心引擎 (Core Engine)

#### GameEngine
```javascript
class GameEngine {
    constructor(config) {
        this.config = config;
        this.systems = new Map();
        this.running = false;
    }
    
    registerSystem(name, system) { }
    start() { }
    stop() { }
    update(deltaTime) { }
    render() { }
}
```

**責任**:
- 管理遊戲主循環
- 協調各系統運作
- 處理時間和幀率

#### EventBus
```javascript
class EventBus {
    on(event, handler) { }
    off(event, handler) { }
    emit(event, data) { }
    once(event, handler) { }
}
```

**責任**:
- 系統間通訊
- 解耦模組依賴
- 事件驅動架構

### 3.2 實體系統 (Entity System)

#### Entity Component System (ECS)
```javascript
// 基礎實體
class Entity {
    constructor(id) {
        this.id = id;
        this.components = new Map();
        this.active = true;
    }
    
    addComponent(component) { }
    removeComponent(type) { }
    getComponent(type) { }
}

// 組件範例
class TransformComponent {
    constructor(x, y, rotation = 0) {
        this.x = x;
        this.y = y;
        this.rotation = rotation;
    }
}

class SpriteComponent {
    constructor(sprite, width, height) {
        this.sprite = sprite;
        this.width = width;
        this.height = height;
    }
}

// 系統範例
class MovementSystem {
    update(entities, deltaTime) {
        for (const entity of entities) {
            const transform = entity.getComponent('transform');
            const velocity = entity.getComponent('velocity');
            if (transform && velocity) {
                transform.x += velocity.x * deltaTime;
                transform.y += velocity.y * deltaTime;
            }
        }
    }
}
```

### 3.3 MimicBoss 架構

#### 行為樹系統
```javascript
class BehaviorTree {
    constructor(root) {
        this.root = root;
    }
    
    tick(context) {
        return this.root.execute(context);
    }
}

// MimicBoss AI 結構
const mimicBossAI = new BehaviorTree(
    new Selector([
        new Sequence([
            new ConditionNode('isPlayerNearby'),
            new ActionNode('attackPlayer')
        ]),
        new Sequence([
            new ConditionNode('isHealthLow'),
            new ActionNode('enterPhase2')
        ]),
        new ActionNode('patrol')
    ])
);
```

#### 狀態機
```javascript
class StateMachine {
    constructor(initialState) {
        this.currentState = initialState;
        this.states = new Map();
        this.transitions = new Map();
    }
    
    addState(name, state) { }
    addTransition(from, to, condition) { }
    update(context) { }
}

// MimicBoss 狀態
const bossStates = {
    DISGUISED: {
        enter: () => { /* 偽裝狀態 */ },
        update: () => { /* 檢查玩家接近 */ },
        exit: () => { /* 觸發覺醒動畫 */ }
    },
    AWAKENING: {
        enter: () => { /* 播放覺醒動畫 */ },
        update: () => { /* 等待動畫完成 */ },
        exit: () => { /* 進入戰鬥 */ }
    },
    COMBAT: {
        enter: () => { /* 初始化戰鬥 */ },
        update: () => { /* 執行 AI */ },
        exit: () => { /* 清理 */ }
    }
};
```

### 3.4 渲染系統

#### 層級渲染
```javascript
class LayerRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.layers = [];
    }
    
    addLayer(layer) { }
    render() {
        // 按層級順序渲染
        this.layers.sort((a, b) => a.zIndex - b.zIndex);
        for (const layer of this.layers) {
            layer.render(this.ctx);
        }
    }
}

// 渲染層級
const RENDER_LAYERS = {
    BACKGROUND: 0,
    TERRAIN: 100,
    ITEMS: 200,
    ENEMIES: 300,
    PLAYER: 400,
    BOSS: 450,
    PARTICLES: 500,
    UI: 1000
};
```

### 3.5 資源管理

#### 資源載入器
```javascript
class ResourceManager {
    constructor() {
        this.resources = new Map();
        this.loaders = new Map();
    }
    
    registerLoader(type, loader) { }
    
    async load(manifest) {
        const promises = manifest.map(item => 
            this.loadResource(item)
        );
        return Promise.all(promises);
    }
    
    get(key) {
        return this.resources.get(key);
    }
}

// 資源清單
const gameResources = {
    sprites: {
        player: 'assets/sprites/player.png',
        mimicBoss: 'assets/sprites/mimic-boss.png'
    },
    audio: {
        bgm: 'assets/audio/background.mp3',
        attack: 'assets/audio/attack.wav'
    },
    data: {
        levels: 'assets/data/levels.json',
        config: 'assets/data/config.json'
    }
};
```

## 4. 數據流設計

### 4.1 遊戲狀態管理
```javascript
class GameState {
    constructor() {
        this.state = {
            player: {
                health: 100,
                mana: 50,
                position: { x: 0, y: 0 },
                inventory: []
            },
            enemies: [],
            boss: null,
            level: 1,
            score: 0
        };
    }
    
    dispatch(action) {
        // Redux-like 狀態更新
        this.state = reducer(this.state, action);
        this.notifyObservers();
    }
}
```

### 4.2 事件流
```
User Input -> Input System -> Game Logic -> State Update -> Render
                    ↓
              Event Bus
                    ↓
         Audio/Particles/UI Update
```

## 5. 效能優化策略

### 5.1 渲染優化
- **髒矩形更新**: 只重繪變化的區域
- **物件池**: 重用物件避免 GC
- **批次渲染**: 合併相似的繪製調用
- **LOD 系統**: 根據距離調整細節

### 5.2 記憶體管理
```javascript
class ObjectPool {
    constructor(factory, resetFn, maxSize = 100) {
        this.factory = factory;
        this.resetFn = resetFn;
        this.pool = [];
        this.maxSize = maxSize;
    }
    
    acquire() {
        return this.pool.pop() || this.factory();
    }
    
    release(obj) {
        if (this.pool.length < this.maxSize) {
            this.resetFn(obj);
            this.pool.push(obj);
        }
    }
}

// 粒子池範例
const particlePool = new ObjectPool(
    () => new Particle(),
    (p) => p.reset(),
    500
);
```

## 6. 擴展性設計

### 6.1 插件系統
```javascript
class PluginManager {
    constructor(game) {
        this.game = game;
        this.plugins = new Map();
    }
    
    register(plugin) {
        plugin.install(this.game);
        this.plugins.set(plugin.name, plugin);
    }
    
    unregister(name) {
        const plugin = this.plugins.get(name);
        if (plugin) {
            plugin.uninstall(this.game);
            this.plugins.delete(name);
        }
    }
}

// 插件範例
class DebugPlugin {
    install(game) {
        game.on('update', this.showFPS);
        game.on('render', this.drawDebugInfo);
    }
    
    uninstall(game) {
        game.off('update', this.showFPS);
        game.off('render', this.drawDebugInfo);
    }
}
```

### 6.2 內容管道
```javascript
// 關卡定義
class LevelDefinition {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.enemies = data.enemies;
        this.boss = data.boss;
        this.rewards = data.rewards;
    }
    
    spawn(world) {
        // 生成關卡內容
    }
}

// Boss 定義
class BossDefinition {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.health = data.health;
        this.attacks = data.attacks;
        this.phases = data.phases;
        this.ai = data.ai;
    }
    
    createInstance() {
        // 創建 Boss 實例
    }
}
```

## 7. 測試策略

### 7.1 單元測試
```javascript
// 測試範例
describe('MimicBoss', () => {
    it('should transition to combat when player is near', () => {
        const boss = new MimicBoss();
        const player = { x: 100, y: 100 };
        
        boss.update(player);
        
        expect(boss.state).toBe('COMBAT');
    });
    
    it('should enter phase 2 at 50% health', () => {
        const boss = new MimicBoss();
        boss.health = boss.maxHealth * 0.5;
        
        boss.updatePhase();
        
        expect(boss.phase).toBe(2);
    });
});
```

### 7.2 整合測試
```javascript
describe('Game Integration', () => {
    it('should load and start correctly', async () => {
        const game = new GameEngine();
        await game.initialize();
        
        game.start();
        
        expect(game.running).toBe(true);
        expect(game.systems.size).toBeGreaterThan(0);
    });
});
```

## 8. 部署架構

### 8.1 建構配置
```javascript
// vite.config.js
export default {
    build: {
        target: 'es2015',
        minify: 'terser',
        rollupOptions: {
            output: {
                manualChunks: {
                    'game-core': ['./src/core'],
                    'game-entities': ['./src/entities'],
                    'game-systems': ['./src/systems']
                }
            }
        }
    },
    optimizeDeps: {
        include: ['./src/**/*.js']
    }
};
```

### 8.2 資源優化
- 圖片: WebP 格式，多解析度支援
- 音頻: Web Audio API，壓縮格式
- 程式碼: Tree shaking，代碼分割

## 9. 安全考量

### 9.1 輸入驗證
```javascript
class InputValidator {
    static validateMovement(input) {
        return {
            x: Math.max(-1, Math.min(1, input.x)),
            y: Math.max(-1, Math.min(1, input.y))
        };
    }
    
    static validateAction(action) {
        const allowedActions = ['attack', 'jump', 'defend'];
        return allowedActions.includes(action) ? action : null;
    }
}
```

### 9.2 防作弊措施
- 伺服器端驗證（未來）
- 客戶端狀態檢查
- 動作頻率限制

## 10. 未來展望

### 階段 1 (當前重構)
- 基礎架構建立
- 程式碼品質改善
- 模組化系統

### 階段 2 (3-6 個月)
- 多人遊戲支援
- 關卡編輯器
- 成就系統

### 階段 3 (6-12 個月)
- WebGL 渲染
- 程序生成內容
- 社群功能

## 附錄 A: API 參考

### GameEngine API
```typescript
interface IGameEngine {
    start(): void;
    stop(): void;
    pause(): void;
    resume(): void;
    registerSystem(name: string, system: ISystem): void;
    getSystem(name: string): ISystem;
    on(event: string, handler: Function): void;
    off(event: string, handler: Function): void;
}
```

### Entity API
```typescript
interface IEntity {
    id: string;
    components: Map<string, IComponent>;
    addComponent(component: IComponent): void;
    removeComponent(type: string): void;
    getComponent<T>(type: string): T;
}
```

## 附錄 B: 配置範例

### 遊戲配置
```json
{
    "game": {
        "fps": 60,
        "width": 1280,
        "height": 720,
        "debug": false
    },
    "player": {
        "maxHealth": 100,
        "speed": 5,
        "jumpHeight": 10
    },
    "boss": {
        "mimicBoss": {
            "health": 500,
            "phases": 3,
            "attackPatterns": ["bite", "tongueWhip", "goldSpray"]
        }
    }
}
```