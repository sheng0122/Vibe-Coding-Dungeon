# Vibe Coding Dungeon 🎮⚔️

像素風格地下城冒險遊戲 - 挑戰寶箱怪物，收集神秘禮盒獲得強大BUFF！

## 🎯 遊戲特色

- **像素藝術風格**: 復古像素風格視覺設計
- **Boss戰鬥系統**: 三階段變化的寶箱怪物
- **Buff系統**: 收集禮盒獲得無敵、加速、吸血等強大效果
- **響應式設計**: 支援桌面和移動設備
- **模組化架構**: ES6模組化程式碼結構

## 🚀 快速開始

### 本地運行

```bash
# 使用 Python HTTP Server (推薦)
npm run dev
# 或
python -m http.server 8000

# 在瀏覽器訪問
open http://localhost:8000
```

### 專案結構

```
vibe-coding-dungeon/
├── public/                 # 靜態資源
│   └── assets/
│       ├── audio/         # 音效和音樂
│       │   ├── bgm/      # 背景音樂
│       │   ├── sfx/      # 音效
│       │   └── voice/    # 語音
│       ├── images/        # 圖片資源
│       │   ├── backgrounds/
│       │   ├── items/
│       │   └── ui/
│       └── sprites/       # 動畫精靈圖
│           ├── boss/
│           └── player/
├── src/                   # 原始碼
│   ├── core/             # 核心引擎
│   ├── entities/         # 遊戲實體
│   ├── systems/          # 遊戲系統
│   └── utils/            # 工具函數
├── docs/                  # 文檔
├── archive/              # 歷史版本
├── scripts/              # 工具腳本
└── index.html            # 入口文件
```

## 🎮 遊戲玩法

### 控制方式

**桌面端:**
- `W` / `空格` - 跳躍
- `A` / `←` - 向左移動
- `D` / `→` - 向右移動
- `J` - 攻擊

**移動端:**
- 使用螢幕虛擬按鈕控制

### 遊戲系統

**Buff系統:**
- 🛡️ **無敵** - 無視攻擊10秒，結束後血量全滿
- 🏃 **加速** - 速度與攻速提升2.5倍，持續10秒
- 🧛 **吸血** - 攻擊力1.5倍並吸血，持續10秒
- ☠️ **詛咒** - 你被祖了...

**Boss階段:**
1. **Phase 1** - 偽裝寶箱
2. **Phase 2** - 覺醒形態
3. **Phase 3** - 最終形態

## 🛠️ 技術架構

- **ES6 模組化**: 使用原生 ES6 import/export
- **Canvas 2D**: HTML5 Canvas 渲染
- **原生 JavaScript**: 無框架依賴
- **模組化設計**: 清晰的代碼組織結構

## 📝 開發

### 程式碼結構

- `GameEngine.js` - 核心遊戲引擎和渲染循環
- `Player.js` - 玩家角色邏輯
- `MimicBoss.js` - Boss AI和狀態機
- `BuffSystem.js` - Buff效果管理
- `AudioSystem.js` - 音效系統
- `UIManager.js` - UI管理

### 版本歷史

- **v2.0.0** - 模組化重構版本 (當前)
- **v1.0.0** - 原始單一文件版本 (見 archive/)

## 📄 授權

MIT License

## 🙏 致謝

感謝所有為這個專案貢獻的開發者！
