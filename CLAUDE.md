# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Vibe Coding Dungeon** - A pixel art browser-based dungeon crawler game featuring the MimicBoss enemy with advanced AI behaviors, buff systems, and dynamic visual effects. The game is built with HTML5 Canvas and JavaScript.

## Key Architecture

### Game Implementation Structure
- **index.html** (210KB) - Complete self-contained game with all code inline
- **test.html** (204KB) - Testing version with debugging features
- **game.html** - Modular version using external JS files from `js/` directory

### Core Game Systems
1. **GameEngine** - Main game loop, rendering, physics, collision detection
2. **Player** - Character control, buff management, health system
3. **MimicBoss** - Three-phase AI system, attack patterns, state machine
4. **GiftBox** - Power-up drops with 4 buff types (Invincible/Speed/Vampire/Death)
5. **Airplane** - Advertisement banner system
6. **Particle System** - Visual effects for damage, healing, buffs

### Asset Organization
```
Assets/
├── Boss/MimicBoss/Sprites/   # 17 boss animation frames
├── Backgrounds/               # 2 background images  
├── Scripts/                   # 35 Unity C# scripts (for potential Unity port)
└── Resources/                 # Boss configuration JSON
```

## Development Commands

### Running the Game
```bash
# No build required - open directly in browser
open index.html

# For testing with external modules
open game.html

# Debug mode
open index.html?debug=true

# Force mobile controls
open index.html?mobile=true
```

### Working with JavaScript Modules
The `js/` directory contains modular implementations:
- `gameEngine.js` - Core game loop
- `mimicBoss.js` - Boss AI implementation  
- `resourceLoader.js` - Asset loading system
- `particles.js` - Particle effects
- `boss-ai.js` - AI behavior tree

### Testing Boss Animations
```bash
open boss-transform-fix.html  # Test boss transformation sequences
```

## Code Standards

### JavaScript Patterns
- Use `requestAnimationFrame` for game loop
- Implement state machines for complex behaviors
- Use object pooling for particles and projectiles
- Canvas context saved/restored for transformations

### Asset Naming Convention
- Boss sprites: `Boss/MimicBoss/Sprites/{Action}/{frame}.png`
- Player sprites: `Player/Sprites/{Action}/{frame}.png`
- Backgrounds: `Backgrounds/{name}-background.png`

### Performance Optimization
- Target 60 FPS using `requestAnimationFrame`
- Use `image-rendering: pixelated` for pixel art
- Object pooling for frequently created/destroyed objects
- Batch canvas operations where possible

## Game Configuration

### MimicBoss Configuration (MimicBossConfig.json)
```json
{
  "health": 500,
  "phases": {
    "phase1": { "threshold": 1.0, "speed": 50 },
    "phase2": { "threshold": 0.66, "speed": 75 },
    "phase3": { "threshold": 0.33, "speed": 100 }
  }
}
```

### Player Stats
- Health: 100 HP
- Attack: 10 damage (modifiable by buffs)
- Speed: 250 px/s
- Jump Force: 450

## SuperClaude Framework Integration

This project uses the SuperClaude Framework for enhanced AI assistance.

### Quick Commands
- `/sc:analyze` - Deep code analysis
- `/sc:brainstorm` - Interactive feature exploration
- `/sc:workflow` - Generate implementation roadmap
- `/sc:implement` - Build features with best practices
- `/sc:test` - Generate test cases
- `/sc:improve` - Optimize code

### AI Agents
- `@agent-architect` - System design
- `@agent-frontend` - UI/UX development
- `@agent-performance` - Performance optimization
- `@agent-security` - Security review

## Current Implementation Status

### ✅ Completed Features
- Three-phase MimicBoss with AI behavior tree
- Gift box buff system (4 types)
- Particle effects system
- Mobile touch controls
- Fullscreen support
- Background music with fade effects
- Combo scoring system
- Victory/defeat screens with discount codes

### 🚧 Known Limitations
- Player character uses programmatic drawing (no sprite assets yet)
- No sound effects (only background music)
- Single boss type only
- No save/load system

## Important Notes

### Browser Compatibility
- Requires modern browser with Canvas API support
- Best performance on Chrome/Edge
- Mobile requires landscape orientation

### Analytics Integration
- Microsoft Clarity tracking enabled (ID: `t38s0rk3ln`)
- Tracks gameplay events and user interactions

### External Dependencies
- Three.js (CDN) - 3D buff visual effects
- Google Fonts - "Press Start 2P" pixel font
- No build tools or npm packages required

## Unity Migration Path

The `Assets/Scripts/` directory contains 35 C# scripts prepared for Unity implementation:
- **AI/** - Behavior tree, decision making, state machines
- **Combat/** - Attack system, damage calculation, projectiles
- **Core/** - Main controller, data structures
- **Optimization/** - LOD system, object pooling

These scripts follow Unity patterns and can be directly imported into a Unity project.

# ═══════════════════════════════════════════════════
# SuperClaude Framework Components (Auto-imported)
# ═══════════════════════════════════════════════════

# Note: The framework components below are loaded from ~/.claude/
# They provide the behavioral instructions for SuperClaude features

# Core Framework
@FLAGS.md
@PRINCIPLES.md
@RULES.md