# 專案重組計劃報告
**日期**: 2025-10-02
**狀態**: 📋 待執行
**目標**: 整理專案結構，移除冗餘，遵循最佳實踐

---

## 📊 現況分析

### 當前專案結構問題
1. **重複的資料夾結構** - `MimicBoss/` 目錄完整重複
2. **散亂的舊檔案** - `js/`, `css/` 目錄包含已重構的舊版本
3. **空白目錄** - `Docs/` 完全空白
4. **資源混亂** - Assets 中有重複和未使用的資源
5. **測試檔案不完整** - `tests/` 只有部分測試

### 目錄大小統計
```
總大小: 40MB
- Assets/: ~30MB (圖片、音效)
- MimicBoss/: ~8MB (重複資料)
- src/: 50KB (模組化程式碼)
- js/: 140KB (舊版程式碼)
- claudedocs/: 25KB (文檔)
```

---

## 🎯 重組目標

### 原則
- **單一來源原則** (Single Source of Truth)
- **清晰的責任分離** (Separation of Concerns)
- **遵循現代 Web 專案標準**
- **保留必要資源，移除冗餘**
- **便於版本控制和協作**

---

## 📁 建議的最終結構

```
vibe-coding-dungeon/
├── .github/                    # GitHub 相關配置
│   └── workflows/             # CI/CD (未來)
│
├── public/                     # 靜態資源 (生產環境)
│   ├── assets/                # 遊戲資源
│   │   ├── audio/            # 音效音樂
│   │   │   ├── music/        # BGM
│   │   │   ├── sfx/          # 音效
│   │   │   └── giftbox/      # 禮盒語音
│   │   ├── images/           # 圖片資源
│   │   │   ├── backgrounds/  # 背景圖
│   │   │   ├── ui/           # UI 元素
│   │   │   └── items/        # 道具圖片
│   │   └── sprites/          # 角色動畫
│   │       ├── player/       # 玩家精靈圖
│   │       ├── boss/         # Boss 精靈圖
│   │       └── effects/      # 特效精靈圖
│   │
│   ├── index.html            # 生產版本 (打包後)
│   └── favicon.ico           # 網站圖標
│
├── src/                        # 源代碼 (開發環境)
│   ├── core/                 # 核心引擎
│   │   └── GameEngine.js
│   ├── entities/             # 遊戲實體
│   │   ├── Player.js
│   │   ├── MimicBoss.js
│   │   ├── Airplane.js
│   │   └── GiftBox.js
│   ├── systems/              # 遊戲系統
│   │   ├── AudioSystem.js
│   │   ├── UIManager.js
│   │   ├── BuffSystem.js
│   │   ├── ParticleSystem.js
│   │   ├── ResourceLoader.js
│   │   └── ThreeJSEffects.js
│   ├── utils/                # 工具類
│   │   └── CollisionDetector.js
│   ├── config/               # 配置檔案
│   │   └── GameConfig.js
│   └── main.js               # 入口點
│
├── tests/                      # 測試檔案
│   ├── unit/                 # 單元測試
│   │   ├── core/
│   │   ├── entities/
│   │   └── systems/
│   ├── integration/          # 整合測試
│   └── e2e/                  # 端對端測試
│
├── docs/                       # 專案文檔
│   ├── development/          # 開發文檔
│   │   ├── refactoring-analysis.md
│   │   ├── refactoring-progress.md
│   │   └── architecture.md
│   ├── api/                  # API 文檔
│   └── guides/               # 使用指南
│
├── scripts/                    # 建置腳本
│   ├── build.js              # 生產打包
│   ├── dev.js                # 開發伺服器
│   └── deploy.js             # 部署腳本
│
├── .gitignore                  # Git 忽略規則
├── .editorconfig              # 編輯器配置
├── README.md                  # 專案說明
├── package.json               # NPM 配置 (未來)
└── LICENSE                    # 授權文件

```

---

## 🔄 檔案遷移清單

### ✅ 第一階段：整理資源檔案

#### 1. 音效檔案整理
**來源**: `audio/`, `Assets/Audio/`
**目標**: `public/assets/audio/`

| 原路徑 | 新路徑 | 動作 |
|--------|--------|------|
| `audio/menu-bgm.mp3` | `public/assets/audio/music/menu-bgm.mp3` | 移動 |
| `audio/level1-bgm.mp3` | `public/assets/audio/music/level1-bgm.mp3` | 移動 |
| `Assets/Audio/GiftBox/*.mp3` | `public/assets/audio/giftbox/*.mp3` | 移動 |
| `Assets/Audio/Music/` | - | **刪除** (已整合) |
| `Assets/Audio/SFX/` | `public/assets/audio/sfx/` | 移動 (如有檔案) |

#### 2. 圖片資源整理
**來源**: `Assets/Backgrounds/`, `Assets/Items/`, `Assets/GiftStates/`
**目標**: `public/assets/images/`

| 原路徑 | 新路徑 | 動作 |
|--------|--------|------|
| `Assets/Backgrounds/castle-background.png` | `public/assets/images/backgrounds/castle-background.png` | 移動 |
| `Assets/Backgrounds/dungeon-start-bg.png` | `public/assets/images/backgrounds/dungeon-start-bg.png` | 移動 |
| `Assets/Items/airplane.png` | `public/assets/images/items/airplane.png` | 移動 |
| `Assets/GiftStates/*.png` | `public/assets/images/ui/giftbox-effects/*.png` | 移動 |

#### 3. 精靈圖整理
**來源**: `Assets/Player/`, `Assets/Boss/MimicBoss/`
**目標**: `public/assets/sprites/`

| 原路徑 | 新路徑 | 動作 |
|--------|--------|------|
| `Assets/Player/Sprites/` | `public/assets/sprites/player/` | 移動整個目錄 |
| `Assets/Boss/MimicBoss/Sprites/` | `public/assets/sprites/boss/` | 移動整個目錄 |
| `Assets/Boss/Phase1/`, `Assets/Boss/Phase2/` | - | **刪除** (已整合到 MimicBoss) |

---

### ✅ 第二階段：程式碼整理

#### 4. 移除舊版程式碼
**動作**: **全部刪除**

| 路徑 | 原因 | 動作 |
|------|------|------|
| `js/` | 已被 `src/` 取代 | **刪除整個目錄** |
| `css/` | 樣式已內嵌在 HTML | **刪除整個目錄** |

#### 5. 建置腳本移動
| 原路徑 | 新路徑 | 動作 |
|--------|--------|------|
| `build.js` | `scripts/build.js` | 移動 |

#### 6. HTML 檔案整理
| 原路徑 | 新路徑 | 動作 |
|--------|--------|------|
| `index.html` | `public/index-legacy.html` | 移動 (保留參考) |
| `index-modular.html` | `index.html` | 重新命名 (開發版) |
| `test.html` | `tests/manual/test.html` | 移動 |

---

### ✅ 第三階段：文檔整理

#### 7. 文檔目錄重組
| 原路徑 | 新路徑 | 動作 |
|--------|--------|------|
| `claudedocs/` | `docs/development/` | 移動整個目錄 |
| `Docs/` | - | **刪除** (空目錄) |
| `README.md` | `docs/README.md` | 複製 (根目錄保留簡化版) |

---

### ✅ 第四階段：移除重複資料

#### 8. 移除 MimicBoss 重複目錄
**路徑**: `MimicBoss/` (整個目錄)
**動作**: **完全刪除**

**原因分析**:
- `MimicBoss/Assets/` - 與 `Assets/Boss/MimicBoss/` 重複
- `MimicBoss/Source/Scripts/` - 已整合到 `src/`
- `MimicBoss/Documents/` - 空目錄或過時文檔
- `MimicBoss/Web/` - 已被新版取代

**檢查清單** (刪除前確認):
- [ ] 確認 `MimicBoss/Assets/` 內容已在 `Assets/` 中
- [ ] 確認 `MimicBoss/Source/Scripts/` 已整合到 `src/`
- [ ] 檢查是否有獨特的文檔需要保留
- [ ] 備份整個 `MimicBoss/` 目錄 (可選)

#### 9. 清理 Assets 重複內容
| 路徑 | 動作 | 原因 |
|------|------|------|
| `Assets/Scripts/` | **刪除** | 已整合到 `src/` |
| `Assets/Prefabs/` | **刪除** | 不適用於 Web 專案 |
| `Assets/Resources/` | 移動 JSON 配置到 `src/config/` | 程式碼配置 |
| `Assets/animations/` | 檢查是否有用，否則刪除 | 可能重複 |
| `Assets/Effects/` | 合併到 `sprites/effects/` | 統一管理 |

---

### ✅ 第五階段：新增最佳實踐檔案

#### 10. 專案配置檔案
**新增以下檔案**:

| 檔案名稱 | 用途 | 優先度 |
|---------|------|--------|
| `package.json` | NPM 依賴管理、腳本定義 | 🔴 高 |
| `.nvmrc` | Node 版本鎖定 | 🟡 中 |
| `LICENSE` | 開源授權 (MIT/GPL) | 🟡 中 |
| `CONTRIBUTING.md` | 貢獻指南 | 🟢 低 |
| `.prettierrc` | 程式碼格式化規則 | 🟡 中 |
| `jsconfig.json` | JS 專案配置 (IDE 支援) | 🟡 中 |

---

## 🚀 執行步驟

### Phase 1: 準備與備份 (10分鐘)
```bash
# 1. 建立備份
git add .
git commit -m "feat: Complete modular refactoring - Pre-restructure snapshot"
git tag v1.0-modular-pre-restructure

# 2. 建立新分支
git checkout -b restructure/project-cleanup
```

### Phase 2: 建立新目錄結構 (5分鐘)
```bash
# 建立新目錄
mkdir -p public/assets/{audio/{music,sfx,giftbox},images/{backgrounds,ui,items},sprites/{player,boss,effects}}
mkdir -p docs/{development,api,guides}
mkdir -p scripts
mkdir -p tests/{unit/{core,entities,systems},integration,e2e}
mkdir -p src/config
```

### Phase 3: 移動音效檔案 (10分鐘)
```bash
# 音樂
mv audio/menu-bgm.mp3 public/assets/audio/music/
mv audio/level1-bgm.mp3 public/assets/audio/music/

# 禮盒語音
mv Assets/Audio/GiftBox/*.mp3 public/assets/audio/giftbox/
mv Assets/Audio/GiftBox/*.MP3 public/assets/audio/giftbox/

# 刪除舊目錄
rm -rf audio/
rm -rf Assets/Audio/
```

### Phase 4: 移動圖片資源 (10分鐘)
```bash
# 背景圖
mv Assets/Backgrounds/*.png public/assets/images/backgrounds/

# 道具
mv Assets/Items/*.png public/assets/images/items/

# UI 元素
mv Assets/GiftStates/*.png public/assets/images/ui/giftbox-effects/

# 精靈圖
mv Assets/Player/Sprites public/assets/sprites/player
mv Assets/Boss/MimicBoss/Sprites public/assets/sprites/boss

# 清理
rm -rf Assets/Boss/Phase1
rm -rf Assets/Boss/Phase2
```

### Phase 5: 移除舊程式碼 (2分鐘)
```bash
# 刪除已重構的舊版
rm -rf js/
rm -rf css/

# 移動建置腳本
mv build.js scripts/
```

### Phase 6: 整理 HTML (5分鐘)
```bash
# 移動舊版作為參考
mv index.html public/index-legacy.html

# 重新命名模組化版本
mv index-modular.html index.html

# 移動測試檔案
mkdir -p tests/manual
mv test.html tests/manual/
```

### Phase 7: 整理文檔 (5分鐘)
```bash
# 移動 Claude 文檔
mv claudedocs docs/development

# 刪除空目錄
rm -rf Docs/
```

### Phase 8: 移除重複目錄 (5分鐘)
```bash
# ⚠️ 重要：刪除前確認
# 檢查 MimicBoss/ 是否有獨特內容
ls -R MimicBoss/

# 確認後刪除
rm -rf MimicBoss/
```

### Phase 9: 清理 Assets 殘餘 (5分鐘)
```bash
# 刪除不需要的資料夾
rm -rf Assets/Scripts/
rm -rf Assets/Prefabs/
rm -rf Assets/animations/  # 確認後刪除
rm -rf Assets/Effects/      # 確認後刪除

# 移動配置檔案
mv Assets/Resources/*.json src/config/ 2>/dev/null || true
rm -rf Assets/Resources/

# 清理空的 Assets 目錄
rm -rf Assets/
```

### Phase 10: 更新路徑參照 (15分鐘)
**需要更新的檔案**:

#### `index.html`
```html
<!-- 舊路徑 → 新路徑 -->
<audio id="menuBGM">
  <!-- 舊: audio/menu-bgm.mp3 -->
  <source src="public/assets/audio/music/menu-bgm.mp3" type="audio/mpeg">
</audio>

<!-- 所有 Assets/ 路徑改為 public/assets/ -->
```

#### `src/entities/Airplane.js`
```javascript
// 舊: this.image.src = 'Assets/Items/airplane.png';
this.image.src = 'public/assets/images/items/airplane.png';
```

#### `src/systems/ResourceLoader.js`
```javascript
// 所有 Assets/Player/ → public/assets/sprites/player/
// 所有 Assets/Boss/ → public/assets/sprites/boss/
```

#### `src/systems/AudioSystem.js`
```javascript
// 'Assets/Audio/GiftBox/gift_invincible.mp3'
// → 'public/assets/audio/giftbox/gift_invincible.mp3'
```

#### `src/core/GameEngine.js`
```javascript
// this.backgroundImage.src = 'Assets/Backgrounds/castle-background.png';
this.backgroundImage.src = 'public/assets/images/backgrounds/castle-background.png';
```

#### `scripts/build.js`
```javascript
// 更新輸出路徑
const outputPath = './public/index.html';
```

### Phase 11: 建立配置檔案 (10分鐘)

#### 建立 `package.json`
```json
{
  "name": "vibe-coding-dungeon",
  "version": "1.0.0",
  "description": "Pixel-art dungeon crawler game with Mimic Boss",
  "main": "src/main.js",
  "type": "module",
  "scripts": {
    "dev": "python -m http.server 8000",
    "build": "node scripts/build.js",
    "test": "echo \"Tests not yet implemented\"",
    "preview": "python -m http.server 8000 --directory public"
  },
  "keywords": ["game", "pixel-art", "dungeon", "canvas"],
  "author": "Your Name",
  "license": "MIT",
  "devDependencies": {}
}
```

#### 建立 `.prettierrc`
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 4,
  "trailingComma": "es5"
}
```

#### 建立 `jsconfig.json`
```json
{
  "compilerOptions": {
    "module": "ES6",
    "target": "ES6",
    "checkJs": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### Phase 12: 測試與驗證 (15分鐘)
```bash
# 1. 啟動開發伺服器
python -m http.server 8000

# 2. 開啟瀏覽器測試
# http://localhost:8000/index.html

# 3. 檢查清單
# [ ] 遊戲可以正常啟動
# [ ] 所有圖片正確載入
# [ ] 音效音樂正常播放
# [ ] 角色動畫正確顯示
# [ ] Boss AI 正常運作
# [ ] 禮盒系統正常
# [ ] 飛機跑馬燈顯示

# 4. 檢查主控台是否有 404 錯誤
```

### Phase 13: 提交變更 (5分鐘)
```bash
# 查看變更
git status

# 提交
git add .
git commit -m "refactor: Restructure project following best practices

- Organize assets into public/ directory
- Remove duplicate MimicBoss/ directory
- Remove legacy js/ and css/ folders
- Move documentation to docs/
- Add package.json and config files
- Update all file path references

BREAKING CHANGE: File paths have been reorganized"

# 標記版本
git tag v1.0-restructured
```

---

## 📋 執行檢查清單

### 刪除前確認 ✅
- [ ] 備份整個專案 (Git commit + tag)
- [ ] 確認 `MimicBoss/` 沒有獨特內容
- [ ] 確認 `js/` 和 `css/` 已完全被取代
- [ ] 確認所有資源檔案都有對應位置

### 移動檔案確認 ✅
- [ ] 音效檔案都已移動且路徑更新
- [ ] 圖片資源都已移動且路徑更新
- [ ] 精靈圖都已移動且路徑更新
- [ ] 文檔都已移動到新位置

### 路徑更新確認 ✅
- [ ] `index.html` 所有資源路徑已更新
- [ ] `src/entities/Airplane.js` 圖片路徑已更新
- [ ] `src/systems/ResourceLoader.js` 所有路徑已更新
- [ ] `src/systems/AudioSystem.js` 音效路徑已更新
- [ ] `src/core/GameEngine.js` 背景圖路徑已更新
- [ ] `src/entities/GiftBox.js` UI 圖片路徑已更新

### 功能測試確認 ✅
- [ ] 開始畫面正常顯示
- [ ] BGM 音樂正常播放
- [ ] 玩家角色動畫正常
- [ ] Boss 動畫和 AI 正常
- [ ] 攻擊碰撞檢測正常
- [ ] 禮盒掉落和效果正常
- [ ] 飛機跑馬燈正常顯示
- [ ] 遊戲勝利/失敗流程正常
- [ ] 手機控制正常 (如適用)

### 清理確認 ✅
- [ ] 沒有空的資料夾殘留
- [ ] 沒有未使用的檔案
- [ ] `.gitignore` 已更新
- [ ] README.md 已更新路徑說明

---

## 📊 預期成果

### 檔案數量變化
| 類別 | 重組前 | 重組後 | 變化 |
|------|--------|--------|------|
| 目錄數 | 108 | ~25 | -77% |
| HTML 檔案 | 3 | 2 | -33% |
| JS 檔案 | 22 | 13 | -41% |
| 重複資料夾 | 2 | 0 | -100% |

### 專案大小變化
```
重組前: 40MB
預計重組後: 32MB (-20%)
- 移除重複的 MimicBoss/: -8MB
- 移除舊版 js/css/: -140KB
- 移除未使用資源: -若干
```

### 結構清晰度
- ✅ **開發環境**: `src/` - 所有源代碼
- ✅ **生產環境**: `public/` - 所有靜態資源
- ✅ **測試環境**: `tests/` - 所有測試
- ✅ **文檔**: `docs/` - 所有文檔
- ✅ **工具**: `scripts/` - 建置腳本

---

## ⚠️ 注意事項

### 風險評估
1. **路徑更新遺漏** - 可能有隱藏的硬編碼路徑
   - **緩解**: 使用全域搜尋檢查所有 `Assets/` 引用

2. **資源丟失** - 刪除時可能誤刪重要檔案
   - **緩解**: 執行前建立 Git 標籤備份

3. **測試不完整** - 某些功能可能未測試到
   - **緩解**: 完整遊玩一輪遊戲

### 回滾方案
如果重組後發現問題：
```bash
# 回到重組前的版本
git checkout v1.0-modular-pre-restructure

# 或者重置到重組前
git reset --hard v1.0-modular-pre-restructure
```

---

## 📝 後續優化建議

### 短期 (1-2 週)
1. 建立完整的單元測試
2. 設定 CI/CD 流程
3. 優化建置流程 (minify, bundle)
4. 建立開發者文檔

### 中期 (1 個月)
1. 引入 TypeScript (可選)
2. 使用 Vite 或 Webpack 打包
3. 實作自動化測試
4. 效能優化 (Lighthouse 測試)

### 長期 (3 個月)
1. 多語言支援
2. 關卡編輯器
3. 線上排行榜
4. 更多 Boss 和關卡

---

## 📞 支援

如果在執行過程中遇到問題：
1. 檢查 Git 狀態: `git status`
2. 查看最近的 commit: `git log --oneline -5`
3. 如有問題，先不要刪除檔案，回報錯誤

---

**最後更新**: 2025-10-02 11:00
**建立者**: Claude Code
**審核狀態**: ⏳ 待審核執行
