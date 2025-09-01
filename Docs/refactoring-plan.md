# Vibe Coding Dungeon - 重構計劃 v2.0

## 執行概要
- **計劃版本**: 2.0.0
- **預計時程**: 3-4 週
- **風險等級**: 中等
- **向後相容**: 需要謹慎處理
- **新增重點**: 資料夾架構完整重組

## 🔍 現況分析

### 程式碼問題
1. **GameEngine 重複**: `js/gameEngine.js` 和 `js/game-engine.js` 功能重複
2. **MimicBoss 重複**: `boss-ai.js` 和 `mimicBoss.js` 邏輯重疊
3. **超大 HTML**: `index.html` 210KB，所有程式碼內嵌

### 資料夾架構問題
1. **重複資料夾**: `Assets/` 和 `MimicBoss/Assets/` 包含相似內容
2. **混亂的腳本位置**: 
   - Unity C# 腳本散落在 `Assets/Scripts/` 和 `MimicBoss/Source/Scripts/`
   - JavaScript 模組在根目錄 `js/`
3. **多個HTML入口**: 根目錄有2個，`MimicBoss/Web/` 有3個
4. **資源分散**: 圖片、音訊檔案分布在多個位置
5. **文檔混亂**: `Docs/` 和 `MimicBoss/Documents/` 重複功能

### 統計數據
- 79個圖片在 `Assets/`
- 12個圖片在 `MimicBoss/`
- 35個 C# 腳本檔案
- 9個 JavaScript 模組
- 5個 HTML 檔案

## 階段零：資料夾架構重組 (第 1-7 天) 🆕

### 0.1 新資料夾架構規範
**目標**: 建立清晰、無重複、可擴展的資料夾結構

**新架構**:
```
vibe-coding-dungeon/
│
├── 📁 src/                        # 所有源代碼
│   ├── 📁 web/                    # Web 遊戲實作
│   │   ├── 📁 core/               # 核心系統
│   │   │   ├── engine.js          # 遊戲引擎
│   │   │   ├── renderer.js        # 渲染系統
│   │   │   ├── input.js           # 輸入處理
│   │   │   └── audio.js           # 音效管理
│   │   ├── 📁 entities/           # 遊戲實體
│   │   │   ├── player.js          # 玩家類別
│   │   │   ├── mimic-boss.js      # Boss 主類別
│   │   │   ├── mimic-boss-ai.js   # Boss AI
│   │   │   └── gift-box.js        # 禮盒系統
│   │   ├── 📁 systems/            # 遊戲系統
│   │   │   ├── combat.js          # 戰鬥系統
│   │   │   ├── particles.js       # 粒子效果
│   │   │   ├── buff.js            # Buff 系統
│   │   │   └── ui.js              # UI 管理
│   │   ├── 📁 utils/              # 工具函數
│   │   │   ├── math.js            # 數學工具
│   │   │   ├── collision.js       # 碰撞檢測
│   │   │   └── resource-loader.js # 資源載入
│   │   └── 📁 config/             # 配置檔案
│   │       ├── game-config.js     # 遊戲配置
│   │       └── boss-config.js     # Boss 配置
│   │
│   └── 📁 unity/                  # Unity 專案 (預留)
│       ├── 📁 Scripts/            # C# 腳本
│       └── 📁 Prefabs/            # Unity 預製體
│
├── 📁 assets/                     # 所有遊戲資源
│   ├── 📁 sprites/                # 所有圖片資源
│   ├── 📁 audio/                  # 音訊資源
│   └── 📁 data/                   # 資料檔案
│
├── 📁 public/                     # 公開訪問檔案
│   ├── index.html                 # 主遊戲入口
│   ├── favicon.ico                
│   └── og-image.png               # 社群分享圖片
│
├── 📁 styles/                     # CSS 樣式
├── 📁 docs/                       # 專案文檔
├── 📁 tests/                      # 測試檔案
├── 📁 scripts/                    # 建構與工具腳本
└── 📁 config/                     # 專案配置
```

### 0.2 資料夾遷移步驟

#### Day 1: 建立新結構
```bash
# 建立主要資料夾
mkdir -p src/web/{core,entities,systems,utils,config}
mkdir -p src/unity/{Scripts,Prefabs}
mkdir -p assets/{sprites,audio,data}
mkdir -p assets/sprites/{player,boss,items,effects,backgrounds,ui}
mkdir -p assets/audio/{bgm,sfx,voice}
mkdir -p public styles
mkdir -p docs/{technical,design,guides}
mkdir -p tests/{unit,integration,e2e}
mkdir -p scripts config
```

#### Day 2-3: 整合重複資源
```bash
# 整合 Boss 圖片
cp -r Assets/Boss/MimicBoss/Sprites/* assets/sprites/boss/mimic/
cp -r MimicBoss/Assets/Sprites/Boss/* assets/sprites/boss/mimic/

# 整合玩家圖片
cp -r Assets/Player/Sprites/* assets/sprites/player/
cp -r MimicBoss/Assets/Sprites/Player/* assets/sprites/player/

# 整合背景和特效
cp Assets/Backgrounds/* assets/sprites/backgrounds/
cp Assets/Effects/* assets/sprites/effects/

# 整合音樂和音效
cp audio/*.mp3 assets/audio/bgm/
cp Assets/Audio/Music/* assets/audio/bgm/
cp Assets/Audio/SFX/* assets/audio/sfx/
```

#### Day 4-5: 程式碼遷移
- JavaScript 模組移至 `src/web/`
- Unity C# 腳本整合至 `src/unity/Scripts/`
- 解決檔案衝突和重複

#### Day 6: HTML 整合
- 保留單一入口 `public/index.html`
- 移除其他重複 HTML 檔案

#### Day 7: 清理和驗證
```bash
# 備份舊資料夾
tar -czf backup_old_structure.tar.gz Assets/ MimicBoss/ js/

# 確認新結構運作正常後刪除
rm -rf Assets/ MimicBoss/ js/ audio/ css/
```

**驗收標準**:
- [ ] 新資料夾結構建立完成
- [ ] 所有資源已遷移無重複
- [ ] 路徑引用已更新
- [ ] 遊戲功能正常運作

## 階段一：緊急修復 (第 8-10 天)

### 1.1 解決 GameEngine 重複問題
**目標**: 合併兩個 GameEngine 實作，消除衝突

**執行步驟**:
1. **分析差異** (2 小時)
   ```bash
   # 比較兩個檔案的功能差異
   diff src/web/core/gameEngine.js src/web/core/game-engine.js
   ```

2. **建立統一版本** (4 小時)
   - 保留功能較完整的版本
   - 整合獨特功能
   - 建立備份

3. **更新引用** (2 小時)
   - 修改所有 import 語句
   - 測試確保沒有破壞現有功能

**驗收標準**:
- [ ] 只有一個 GameEngine 檔案
- [ ] 遊戲正常運行
- [ ] 沒有控制台錯誤

### 1.2 解決 MimicBoss 重複問題
**目標**: 整合 boss-ai.js 和 mimicBoss.js

**執行步驟**:
1. **功能對比** (2 小時)
2. **建立整合版本** (4 小時)
   - 主檔案: `src/web/entities/mimic-boss.js`
   - AI 邏輯: `src/web/entities/mimic-boss-ai.js`
   - 動畫系統: `src/web/entities/mimic-boss-animations.js`

3. **重構引用** (2 小時)

**驗收標準**:
- [ ] Boss 行為正常
- [ ] AI 功能完整
- [ ] 動畫流暢

### 1.3 拆分 index.html
**目標**: 將超大的 HTML 檔案模組化

**執行步驟**:
1. **提取內嵌 JavaScript** (3 小時)
   - 移至 `src/web/game-init.js`
   - 移至 `src/web/game-config.js`

2. **提取內嵌 CSS** (1 小時)
   - 移至 `styles/inline-styles.css`

3. **優化 HTML 結構** (1 小時)

**驗收標準**:
- [ ] index.html < 5KB
- [ ] 功能完全正常
- [ ] 載入速度改善

## 階段二：結構優化 (第 11-14 天)

### 2.1 實作模組系統
**目標**: 使用 ES6 modules 改善程式碼組織

**執行步驟**:
1. **轉換為 ES6 模組** (1 天)
   ```javascript
   // 舊的全域函數
   function GameEngine() { }
   
   // 新的模組導出
   export class GameEngine { }
   ```

2. **建立 index.js 入口** (2 小時)
   ```javascript
   import { GameEngine } from './core/engine.js';
   import { MimicBoss } from './entities/mimic-boss.js';
   ```

3. **配置模組載入** (2 小時)
   ```html
   <script type="module" src="src/web/index.js"></script>
   ```

### 2.2 清理未使用的程式碼
**目標**: 移除死代碼和未使用的功能

**執行步驟**:
1. 分析 `dynamic-programming.js` 用途
2. 分析 `random-algorithms.js` 用途
3. 移除或整合到適當位置

## 階段三：程式碼品質 (第 15-17 天)

### 3.1 統一程式碼風格
**目標**: 建立一致的程式碼規範

**執行步驟**:
1. **建立 ESLint 配置** (1 小時)
   ```json
   {
     "extends": "eslint:recommended",
     "rules": {
       "indent": ["error", 2],
       "quotes": ["error", "single"],
       "semi": ["error", "always"]
     }
   }
   ```

2. **自動格式化** (2 小時)
   ```bash
   npx eslint src/ --fix
   ```

3. **手動審查和修正** (4 小時)

### 3.2 加入建構工具
**目標**: 優化產出和開發體驗

**執行步驟**:
1. **設定 Vite** (2 小時)
   ```bash
   npm init vite@latest
   npm install
   ```

2. **配置建構流程** (2 小時)
   - 開發伺服器
   - 生產建構
   - 資源優化

3. **整合現有程式碼** (4 小時)

### 3.3 效能優化
**目標**: 改善遊戲效能

**優化項目**:
1. 實作物件池 (Object Pooling)
2. 優化渲染循環
3. 減少記憶體分配
4. 實作懶加載

## 階段四：測試與文檔 (第 18-21 天)

### 4.1 建立測試框架
**目標**: 確保程式碼品質

**執行步驟**:
1. 設定 Jest 或 Vitest
2. 撰寫單元測試
3. 建立整合測試
4. 設定 CI/CD

### 4.2 撰寫文檔
**目標**: 改善可維護性

**文檔清單**:
- [ ] README.md 更新
- [ ] API 文檔
- [ ] 開發指南
- [ ] 部署指南
- [ ] 資料夾結構說明

## 🔧 自動化腳本

### 路徑更新腳本
```javascript
// scripts/update-paths.js
const fs = require('fs');
const path = require('path');

const pathMappings = {
  'js/gameEngine.js': 'src/web/core/engine.js',
  'Assets/Boss/': 'assets/sprites/boss/',
  'MimicBoss/Assets/': 'assets/',
  'audio/': 'assets/audio/',
  // ... 更多映射
};

function updatePaths(file) {
  let content = fs.readFileSync(file, 'utf8');
  
  Object.entries(pathMappings).forEach(([old, new]) => {
    content = content.replace(new RegExp(old, 'g'), new);
  });
  
  fs.writeFileSync(file, content);
}

// 執行更新
glob('src/**/*.js').forEach(updatePaths);
glob('public/**/*.html').forEach(updatePaths);
```

## 風險管理

### 高風險項目
1. **資料夾重組**
   - 緩解: 完整備份，映射表追蹤
   - 回滾計劃: 保留備份 14 天

2. **GameEngine 合併**
   - 緩解: 漸進式合併，分支策略
   - 回滾計劃: Git 歷史回滾

3. **破壞現有功能**
   - 緩解: 每步驟後測試
   - 回滾計劃: 功能標記 (Feature Flags)

### 中風險項目
1. **路徑引用錯誤**
   - 緩解: 自動化腳本更新
   - 監控: 控制台錯誤監控

2. **效能退化**
   - 緩解: 效能測試基準
   - 監控: Chrome DevTools

3. **瀏覽器相容性**
   - 緩解: 多瀏覽器測試
   - 目標: Chrome, Firefox, Safari

## 成功指標

### 技術指標
- [ ] 資料夾深度 ≤ 4 層
- [ ] 檔案重複率 = 0%
- [ ] 程式碼重複率 < 10%
- [ ] 載入時間 < 3 秒
- [ ] 60 FPS 穩定運行
- [ ] 0 控制台錯誤

### 品質指標
- [ ] 命名規範遵守率 100%
- [ ] ESLint 0 錯誤
- [ ] 測試覆蓋率 > 60%
- [ ] 文檔完整度 > 80%

## 執行時間表

| 週次 | 天數 | 階段 | 主要任務 | 交付物 |
|------|------|------|---------|--------|
| 第1週 | 1-7 | 階段零 | 資料夾架構重組 | 清晰的專案結構 |
| 第2週 | 8-14 | 階段一、二 | 緊急修復、結構優化 | 無衝突的程式碼庫 |
| 第3週 | 15-17 | 階段三 | 程式碼品質改善 | 優化的建構系統 |
| 第4週 | 18-21 | 階段四 | 測試與文檔 | 完整的專案 |

## 檢查清單

### 資料夾重組 (階段零)
- [ ] 備份完成
- [ ] 新結構建立
- [ ] 資源遷移完成
- [ ] 路徑映射表建立
- [ ] 自動化腳本準備
- [ ] 功能驗證通過

### 程式碼重構 (階段一~三)
- [ ] GameEngine 統一
- [ ] MimicBoss 整合
- [ ] index.html 模組化
- [ ] ES6 模組轉換
- [ ] ESLint 設定
- [ ] Vite 整合

### 品質保證 (階段四)
- [ ] 單元測試撰寫
- [ ] 整合測試完成
- [ ] 文檔更新
- [ ] CI/CD 設定

## 下一步行動
1. 取得團隊同意此更新計劃
2. 建立 `refactoring-v2` 分支
3. 執行完整專案備份
4. 開始階段零的資料夾重組
5. 建立每日進度報告機制

## 備註
- 優先處理資料夾架構，這是其他重構的基礎
- 保持所有變更的可追蹤性
- 使用 Git 分支保護主線
- 定期與團隊溝通進度
- 準備應對計劃外的問題
- 保持靈活，根據實際情況調整計劃

## 版本歷史
- v1.0.0 (2025-08-27): 初始重構計劃
- v2.0.0 (2025-09-01): 加入完整資料夾架構重組計劃