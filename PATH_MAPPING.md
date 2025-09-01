# 路徑映射表

## JavaScript 檔案映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `js/gameEngine.js` | `src/web/core/engine.js` | ⏳ 待遷移 |
| `js/game-engine.js` | 合併到 `src/web/core/engine.js` | ⏳ 待合併 |
| `js/mimicBoss.js` | `src/web/entities/mimic-boss.js` | ⏳ 待遷移 |
| `js/boss-ai.js` | `src/web/entities/mimic-boss-ai.js` | ⏳ 待遷移 |
| `js/particles.js` | `src/web/systems/particles.js` | ⏳ 待遷移 |
| `js/resourceLoader.js` | `src/web/utils/resource-loader.js` | ⏳ 待遷移 |
| `js/main.js` | `src/web/index.js` | ⏳ 待遷移 |
| `js/dynamic-programming.js` | 評估後決定 | ❓ 待評估 |
| `js/random-algorithms.js` | 評估後決定 | ❓ 待評估 |

## 資源檔案映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `Assets/Boss/MimicBoss/Sprites/` | `assets/sprites/boss/mimic/` | ⏳ 待遷移 |
| `MimicBoss/Assets/Sprites/Boss/` | `assets/sprites/boss/mimic/` | ⏳ 待合併 |
| `Assets/Player/Sprites/` | `assets/sprites/player/` | ⏳ 待遷移 |
| `MimicBoss/Assets/Sprites/Player/` | `assets/sprites/player/` | ⏳ 待合併 |
| `Assets/Backgrounds/` | `assets/sprites/backgrounds/` | ⏳ 待遷移 |
| `Assets/Effects/` | `assets/sprites/effects/` | ⏳ 待遷移 |
| `Assets/GiftStates/` | `assets/sprites/items/` | ⏳ 待遷移 |
| `Assets/Items/` | `assets/sprites/items/` | ⏳ 待遷移 |
| `audio/*.mp3` | `assets/audio/bgm/` | ⏳ 待遷移 |
| `Assets/Audio/Music/` | `assets/audio/bgm/` | ⏳ 待合併 |
| `Assets/Audio/SFX/` | `assets/audio/sfx/` | ⏳ 待遷移 |
| `Assets/Audio/GiftBox/` | `assets/audio/sfx/` | ⏳ 待遷移 |

## Unity C# 腳本映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `Assets/Scripts/` | `src/unity/Scripts/` | ⏳ 待遷移 |
| `MimicBoss/Source/Scripts/` | `src/unity/Scripts/` | ⏳ 待合併 |

## HTML 檔案映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `index.html` | `public/index.html` | ⏳ 待重構 |
| `test.html` | 移除（整合到開發模式） | ⏳ 待移除 |
| `MimicBoss/Web/*.html` | 移除 | ⏳ 待移除 |

## CSS 檔案映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `css/game-styles.css` | `styles/main.css` | ⏳ 待遷移 |
| index.html 內嵌 CSS | `styles/game.css` | ⏳ 待提取 |

## 配置檔案映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `Assets/Resources/MimicBossConfig.json` | `assets/data/boss-config.json` | ⏳ 待遷移 |
| `MimicBoss/Resources/MimicBossConfig.json` | 合併到上面 | ⏳ 待合併 |

## 文檔映射

| 原始路徑 | 新路徑 | 狀態 |
|----------|--------|------|
| `Docs/*.md` | `docs/` 對應子資料夾 | ⏳ 待整理 |
| `MimicBoss/Documents/` | `docs/` 對應子資料夾 | ⏳ 待合併 |

---

## 路徑更新腳本

```javascript
// 自動更新路徑的映射
const pathMappings = {
  // JavaScript imports
  './js/gameEngine.js': './src/web/core/engine.js',
  '../js/gameEngine.js': '../src/web/core/engine.js',
  'js/gameEngine.js': 'src/web/core/engine.js',
  
  // 資源路徑
  'Assets/Boss/': 'assets/sprites/boss/',
  'Assets/Player/': 'assets/sprites/player/',
  'Assets/Backgrounds/': 'assets/sprites/backgrounds/',
  'audio/': 'assets/audio/bgm/',
  
  // 更多映射...
};
```

## 更新時間戳

- 最後更新: 2025-09-01 09:10:00
- 下次檢查: Day 2 開始時