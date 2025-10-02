# Vibe Coding Dungeon - 重構分析報告

## 專案概況

**總行數**: 5630 行
**主要檔案**: `index.html` (單一檔案包含所有程式碼)
**開發模式**: 純前端，無建置工具，瀏覽器直接執行
**目標**: 模組化重構 + TDD測試，保持所有視覺效果與遊戲玩法不變

---

## 程式碼結構分析

### 核心類別架構 (5個主要類別)

#### 1. **GameEngine** (行 1636-2702)
**職責**: 遊戲主引擎、渲染管線、物理系統
**核心方法**:
- `constructor(canvas)` - 初始化 Canvas、輸入系統、Three.js buff特效
- `update(deltaTime)` - 遊戲主循環更新
- `render()` - 渲染所有遊戲物件
- `checkCollisions()` - AABB 碰撞檢測
- `initBuffEffects()` - Three.js 3D buff 特效系統

**管理的系統**:
- 實體陣列 (`entities[]`)
- 粒子陣列 (`particles[]`)
- 投射物陣列 (`projectiles[]`)
- 文字特效陣列 (`textEffects[]`)
- 輸入處理 (`keys{}`)
- 背景圖片載入

**視覺效果**:
- 背景圖片渲染 (`castle-background.png`)
- 粒子系統渲染（傷害、金幣、塵埃）
- ctrl+c/ctrl+v 文字飄散效果
- Three.js buff 光暈特效（無敵綠光、吸血紫光等）

---

#### 2. **Player** (行 2703-3199)
**職責**: 玩家角色控制、動畫、Buff系統
**屬性**:
- 尺寸: 96x96
- 生命值: 100 HP
- 速度: 250 px/s (基礎)
- 跳躍力: 450
- 攻擊冷卻: 0.5s (基礎)

**Buff系統**:
- `invincible` - 無敵 10秒 + 結束後滿血
- `speedBoost` - 2.5倍速度與攻速
- `lifeSteal` - 1.5倍攻擊力 + 吸血
- `cursed` - 即死

**動畫系統**:
```javascript
animations: {
  attack: [4 frames],  // player_attack_frame1-4.png
  idle: [1 frame],     // idle-1.png
  walk: [6 frames],    // player_walk_frame1-6.png
  jump: [],
  hurt: []
}
```

**核心方法**:
- `loadAnimations()` - 載入所有玩家動畫圖片
- `update(deltaTime, game)` - 處理輸入、物理、Buff計時
- `attack(game)` - 攻擊判定、連擊系統
- `takeDamage(amount)` - 受傷處理、無敵判定
- `applyBuff(type)` - 套用 Buff 效果
- `endBuff()` - 結束 Buff、恢復基礎屬性
- `dropGiftBox(game)` - 掉落禮盒（血量<50%觸發）
- `render(ctx)` - 繪製角色、動畫、血條

**視覺特效**:
- Buff 光暈（Three.js 渲染）
- 動畫幀切換（0.08秒/幀）
- 左右翻轉（根據 `facing`）
- 血條顯示

---

#### 3. **MimicBoss** (行 3301-4947)
**職責**: Boss AI、三階段變化、攻擊模式
**屬性**:
- 尺寸: 128x128
- 生命值: 500 HP
- 三階段: Phase 1 (100-66%), Phase 2 (66-33%), Phase 3 (33-0%)

**狀態機**:
```javascript
state: 'chest'      // 偽裝寶箱
    -> 'awakening'  // 覺醒動畫（變身）
    -> 'idle'       // 戰鬥待機
    -> 'moving'     // 移動追擊
    -> 'attacking'  // 攻擊動作
    -> 'hurt'       // 受傷僵直
    -> 'dead'       // 死亡
```

**AI 系統** (`aiState`):
- `analyze` - 分析玩家行為
- `approach` - 接近玩家
- `attack` - 執行攻擊
- `retreat` - 撤退回復
- `jump` - 跳躍攻擊
- `escape_corner` - 角落逃脫（防卡住）
- `stalk` - 潛行包圍
- `rush` - 衝刺攻擊
- `defensive` - 防禦姿態
- `wait` - 等待時機

**動畫系統**:
```javascript
animations: {
  idle: [1 frame],              // Idle_Disguise.png (寶箱)
  awakenedIdle: [2 frames],     // awakened_idle_frame1-2.png (覺醒待機)
  awakenedHurt: [1 frame],      // awakened_hurt_frame1.png
  awakenedMovement: [5 frames], // awakened_move_frame1-5.png
  attack: [7 frames],           // boss_attack_frame1-7.png
  closing: [3 frames],          // 閉合動畫（attack幀 5-7）
  idlePhase3: [6 frames],       // phase3_idle_frame1-6.png (第三階段)
  attackPhase3: [7 frames],     // boss_attack_phase3_frame1-7.png
  transform: [9 frames]         // micmic_transform_frame_1-9.png (變身)
}
```

**核心方法**:
- `loadAnimations()` - 載入所有 Boss 動畫
- `update(deltaTime, player, game)` - AI 決策、狀態更新
- `updateAI(player, deltaTime)` - 智能 AI 系統
- `chooseNextAIAction(player)` - 決策樹
- `takeDamage(amount, player, game)` - 受傷判定、連擊逃脫
- `checkPhaseTransition(game)` - 階段轉換邏輯
- `startTransformation(game)` - 觸發 Three.js 3D 變身特效
- `performAttack(player, game)` - 執行攻擊
- `render(ctx)` - 繪製 Boss、動畫、血條、階段指示

**視覺特效**:
- Three.js 3D 變身特效（Phase 1→2, 2→3）
- Three.js 3D 死亡特效（碎裂爆炸）
- 相機震動（受傷、攻擊）
- 階段光暈（Phase 2: 紅光, Phase 3: 紫光）
- 動畫幀切換（0.1秒/幀）

---

#### 4. **Airplane** (行 3200-3300)
**職責**: 廣告飛機系統
**特性**:
- 固定高度飛行（y = 30）
- 拉布條文字: "《像素地下城簡報模板 9/5 上架》"
- 首次出現: 遊戲開始 10 秒後
- 後續出現: 上次消失後 20-25 秒隨機

**核心方法**:
- `update(deltaTime)` - 水平移動、離屏判定
- `render(ctx)` - 繪製飛機 + 拉布條文字

---

#### 5. **GiftBox** (行 4948-5254)
**職責**: 禮盒掉落系統、Buff 效果
**觸發條件**:
- 玩家血量 < 50%
- 每 10 秒自動掉落一次

**4種 Buff**:
1. **無敵** (invincible) - 綠色光暈，語音"這是一個很棒的想法"
2. **速度** (speed) - 青色光暈，語音"Run Don't walk"
3. **吸血** (vampire) - 紫色光暈，語音"複製貼上"
4. **詛咒** (cursed) - 紅色光暈，語音"被祖了"（即死）

**核心方法**:
- `update(deltaTime, game)` - 重力、落地
- `collect(player)` - 拾取判定、隨機 Buff
- `showEffectUI(effect)` - 顯示 Buff UI（圖片 + 文字）
- `playGiftSound(type)` - 播放語音
- `render(ctx)` - 繪製禮盒（閃爍動畫）

---

## 獨立功能函式 (23個)

### UI/畫面控制
1. `createFireParticles()` - 開始畫面火焰粒子
2. `startGame()` - 遊戲開始、音樂淡入淡出
3. `showGuide()` / `closeGuide()` - 引導視窗
4. `showGameOverScreen(victory)` - 結束畫面、折扣碼
5. `restartGame()` - 重置遊戲狀態
6. `toggleFullscreen()` - 全螢幕切換
7. `checkOrientation()` - 偵測手機橫直向

### 遊戲邏輯
8. `initializeGame()` - 初始化遊戲物件（Player, Boss, Engine）
9. `gameLoop(currentTime)` - 主遊戲循環（requestAnimationFrame）
10. `showGameMessage(message, duration)` - 畫面中央訊息（FIGHT!, VICTORY!）

### 視覺特效
11. `create3DTransformationEffect(bossX, bossY)` - Three.js 變身特效
12. `create3DDeathEffect(bossX, bossY)` - Three.js 死亡特效

### 音效系統
13. `playMenuMusic()` - 主選單音樂控制
14. `preloadGiftSounds()` - 預載入 4 個禮盒語音檔案

### 工具函式
15. `isMobile()` - 偵測行動裝置
16. `isDebugMode()` - 檢查 Debug 參數
17. `initMobileControls()` - 初始化手機虛擬按鈕
18. `openTemplate()` - 開啟簡報模板連結

---

## 全域變數與狀態管理

```javascript
let game;              // GameEngine 實例
let player;            // Player 實例
let boss;              // MimicBoss 實例
let airplane;          // Airplane 實例
let airplaneSpawned;   // 飛機生成標記
let gameStartTime;     // 遊戲開始時間戳

// 禮盒系統
let giftBoxSystem = {
    triggered: false,     // 是否已觸發
    dropTimer: 0,         // 掉落計時器
    dropInterval: 10      // 10秒掉落一次
};

// 預載入的語音檔案
let giftSounds = {
    invincible: Audio,
    speed: Audio,
    vampire: Audio,
    cursed: Audio
};
```

---

## 資源檔案清單

### Boss 素材
```
Assets/Boss/MimicBoss/Sprites/
├── Idle/
│   └── Idle_Disguise.png                     [寶箱偽裝]
├── Awakened/
│   ├── Idle/
│   │   ├── awakened_idle_frame1.png
│   │   └── awakened_idle_frame2.png
│   ├── Hurt/
│   │   └── awakened_hurt_frame1.png
│   └── Movement/
│       ├── awakened_move_frame1-5.png        [5幀]
├── Attack/
│   ├── boss_attack_frame1-7.png              [7幀通用攻擊]
│   └── boss_attack_phase3_frame1-7.png       [7幀第三階段攻擊]
├── Phase3/
│   └── Idle/
│       └── phase3_idle_frame1-6.png          [6幀第三階段待機]
└── Transform/
    └── micmic_transform_frame_1-9.png        [9幀變身動畫]
```

### Player 素材
```
Assets/Player/Sprites/
├── Attack/
│   └── player_attack_frame1-4.png            [4幀]
├── Idle/
│   └── idle-1.png                            [1幀]
└── Walk/
    └── player_walk_frame1-6.png              [6幀]
```

### 背景
```
Assets/Backgrounds/
├── castle-background.png                      [遊戲場景]
└── dungeon-start-bg.png                       [開始畫面]
```

### Buff 圖片
```
Assets/GiftStates/
├── invincible.png
├── run_dont_walk.png
├── copy_paste.png
└── cursed.png
```

### 語音檔案
```
Assets/Audio/GiftVoice/
├── invincible.mp3      "這是一個很棒的想法"
├── speed.mp3           "Run Don't walk"
├── vampire.mp3         "複製貼上"
└── cursed.mp3          "被祖了"
```

### 音樂
```
audio/
├── menu-bgm.mp3        [主選單音樂]
└── level1-bgm.mp3      [戰鬥音樂]
```

### 其他素材
```
Assets/Items/
└── airplane.png        [廣告飛機]
```

---

## CSS 動畫系統

### 開始畫面特效
- `fireGlow` - 火光閃爍動畫
- `titlePulse` - 標題縮放脈動
- `floatUp` - 火焰粒子上升
- `slideIn` - 引導視窗滑入

### 結束畫面特效
- `scaleFlash` - 標題閃爍縮放
- `floatImage` - 圖片浮動
- `glowPulse` - 光暈脈動
- `particleFloat0-7` - 8個方向粒子飄散

### 手機控制樣式
- 虛擬按鈕佈局（方向鍵 + 攻擊鈕）
- 按下視覺回饋
- 橫向提示畫面

---

## Three.js 特效系統

### Buff 光暈特效
```javascript
// 在 GameEngine.initBuffEffects() 初始化
- PointLight (點光源)
- SphereGeometry (球體幾何)
- MeshBasicMaterial (基礎材質)
- 顏色對應:
  * 無敵: 綠色 (#00ff00)
  * 速度: 青色 (#00ffff)
  * 吸血: 紫色 (#ff00ff)
  * 詛咒: 紅色 (#ff0000)
```

### 3D 變身特效
```javascript
create3DTransformationEffect(x, y)
- 相機位置動畫
- 粒子爆炸系統
- 旋轉動畫
- 縮放動畫
- 持續時間: ~2秒
```

### 3D 死亡特效
```javascript
create3DDeathEffect(x, y)
- 碎片系統（多個立方體）
- 爆炸力場
- 旋轉散開
- 重力下墜
- 持續時間: ~3秒
```

---

## 測試需求分析

### 1. 單元測試（邏輯層）

#### GameEngine
- [ ] AABB 碰撞檢測正確性
- [ ] 粒子生命週期管理
- [ ] 實體陣列更新順序
- [ ] 輸入處理（鍵盤、手機按鈕）
- [ ] deltaTime 處理（避免 NaN）

#### Player
- [ ] 移動物理（速度、跳躍、重力）
- [ ] 邊界限制（不超出畫面）
- [ ] 攻擊冷卻計算
- [ ] Buff 套用/結束邏輯
- [ ] 血量計算（含無敵判定）
- [ ] 連擊計數

#### MimicBoss
- [ ] 狀態機轉換規則
- [ ] 階段判定（HP 66%, 33%）
- [ ] AI 決策樹邏輯
- [ ] 受傷僵直計算
- [ ] 連擊逃脫機制
- [ ] 角落檢測與逃脫

#### GiftBox
- [ ] 重力物理
- [ ] 碰撞判定
- [ ] 隨機 Buff 分配
- [ ] 10秒掉落計時

---

### 2. 視覺測試（渲染層）

#### Canvas Snapshot Testing
- [ ] 玩家動畫幀正確顯示
- [ ] Boss 動畫幀正確顯示
- [ ] 血條顏色漸變（綠→黃→紅）
- [ ] 粒子顏色正確（紅、金、棕）
- [ ] 背景圖片載入與渲染
- [ ] 文字特效顯示（ctrl+c/ctrl+v）

#### Animation Testing
- [ ] 玩家 idle 動畫循環
- [ ] 玩家 walk 動畫循環（6幀）
- [ ] 玩家 attack 動畫（4幀）
- [ ] Boss 變身動畫（9幀）
- [ ] Boss 攻擊動畫（7幀）
- [ ] Boss Phase3 待機動畫（6幀）

#### Visual Effects Testing
- [ ] Three.js Buff 光暈渲染
- [ ] Three.js 變身特效
- [ ] Three.js 死亡特效
- [ ] 相機震動效果
- [ ] 禮盒閃爍動畫
- [ ] 飛機拉布條顯示

---

### 3. 整合測試

#### 遊戲流程
- [ ] 開始畫面 → 引導視窗 → 遊戲開始
- [ ] Boss 覺醒觸發（玩家接近）
- [ ] 階段轉換完整流程（1→2→3）
- [ ] 禮盒掉落觸發（血量<50%）
- [ ] Buff 效果套用與結束
- [ ] 勝利/失敗畫面顯示

#### 音效同步
- [ ] 主選單音樂淡入淡出
- [ ] 戰鬥音樂淡入
- [ ] 禮盒語音播放
- [ ] 音樂循環播放

#### 手機適配
- [ ] 虛擬按鈕顯示（偵測行動裝置）
- [ ] 橫向提示（直向時顯示）
- [ ] 觸控輸入對應鍵盤事件

---

### 4. 效能測試

- [ ] 穩定 60 FPS
- [ ] 粒子數量 < 500
- [ ] 記憶體不洩漏（長時間遊玩）
- [ ] 圖片載入時間 < 2 秒
- [ ] Three.js 場景不影響 Canvas 性能

---

## 重構策略

### 階段 1: 模組分割
```
src/
├── core/
│   └── GameEngine.js          [核心引擎]
├── entities/
│   ├── Player.js              [玩家]
│   ├── MimicBoss.js           [Boss]
│   ├── Airplane.js            [飛機]
│   └── GiftBox.js             [禮盒]
├── systems/
│   ├── ParticleSystem.js      [粒子]
│   ├── TextEffectSystem.js    [文字特效]
│   ├── BuffSystem.js          [Buff管理]
│   └── AudioSystem.js         [音效管理]
├── effects/
│   ├── ThreeJSEffects.js      [3D特效]
│   └── CameraShake.js         [相機震動]
├── ui/
│   ├── UIManager.js           [UI管理]
│   ├── StartScreen.js         [開始畫面]
│   └── GameOverScreen.js      [結束畫面]
├── utils/
│   ├── ResourceLoader.js      [資源載入]
│   ├── CollisionDetector.js   [碰撞檢測]
│   └── MobileDetector.js      [裝置偵測]
└── main.js                     [遊戲入口]
```

### 階段 2: 測試框架
```
tests/
├── unit/
│   ├── GameEngine.test.html
│   ├── Player.test.html
│   ├── MimicBoss.test.html
│   └── ... (其他單元測試)
├── visual/
│   ├── snapshots/             [Canvas 快照]
│   ├── AnimationTest.html
│   └── EffectsTest.html
├── integration/
│   └── GameFlow.test.html
└── test-framework.js          [簡單測試框架]
```

### 階段 3: 建置腳本
```javascript
// build.js (Node.js 腳本)
// 功能:
// 1. 讀取所有模組 JS 檔案
// 2. 讀取 HTML 模板
// 3. 將 JS 內容嵌入 <script> 標籤
// 4. 保留所有 CSS 和 HTML 結構
// 5. 輸出完整的 index.html
```

---

## 關鍵技術重點

### 1. Canvas 像素化渲染
```javascript
ctx.imageSmoothingEnabled = false;
ctx.mozImageSmoothingEnabled = false;
ctx.webkitImageSmoothingEnabled = false;
ctx.msImageSmoothingEnabled = false;
```

### 2. 動畫系統
- 幀計時器: `animationTimer += deltaTime`
- 幀切換: `animationFrame++` (達到 `animationSpeed` 時)
- 循環播放: `animationFrame %= frames.length`

### 3. Buff 光暈渲染
- 雙層渲染: Three.js (光暈) → Canvas (角色)
- 光暈位置同步角色座標
- 顏色對應 Buff 類型

### 4. 音樂淡入淡出
```javascript
// 淡出
let fadeOutInterval = setInterval(() => {
    if (audio.volume > 0.02) {
        audio.volume -= 0.02;
    } else {
        audio.pause();
        clearInterval(fadeOutInterval);
    }
}, 20);
```

### 5. 手機輸入映射
```javascript
// 虛擬按鈕 → 鍵盤事件
controlBtn.addEventListener('touchstart', () => {
    game.keys[controlBtn.dataset.key] = true;
});
```

---

## 已知問題與注意事項

1. **deltaTime 安全檢查**: 必須驗證 `!isNaN(deltaTime)` 避免除以零
2. **圖片載入順序**: 動畫圖片可能尚未載入完成就開始渲染（需要 loading 畫面）
3. **Three.js 場景清理**: 特效結束後必須 `dispose()` 避免記憶體洩漏
4. **手機音樂播放**: 需要用戶互動才能觸發（autoplay 限制）
5. **全螢幕 API**: 不同瀏覽器前綴處理
6. **禮盒語音**: 必須預載入 (`preloadGiftSounds()`) 避免延遲

---

## 下一步行動

1. ✅ **完成此分析文檔**
2. ⏳ **建立測試框架** (browser-based, 使用 Canvas mock)
3. ⏳ **提取第一個模組** (從 GameEngine 開始)
4. ⏳ **寫第一個測試** (碰撞檢測)
5. ⏳ **逐步重構** (每次一個類別，確保測試通過)
6. ⏳ **建立建置腳本** (合併模組回 index.html)
7. ⏳ **視覺驗證** (並排比較原版與重構版)

---

**分析完成時間**: 2025-10-02
**分析者**: Claude Code
