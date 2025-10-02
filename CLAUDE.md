# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Vibe Coding Dungeon** is a pixel-art dungeon adventure game built with pure HTML5 Canvas and JavaScript. The game features a Mimic Boss battle system with complete combat mechanics, buff systems, and dynamic visual effects.

This is currently in active refactoring (`refactoring-v2` branch) to modernize the codebase with TypeScript and proper test coverage while maintaining the working game in `index.html`.

## Development Commands

### Running the Game
- **Main game**: Open `index.html` in browser (self-contained, ~130KB)
- **Test version**: Open `test.html` for modular version with external JS
- **Mobile testing**: Add `?mobile=true` to force mobile controls
- **Debug mode**: Add `?debug=true` to show debug information

### No Build System
This project intentionally has **no build process, no npm, no dependencies**. Everything runs directly in the browser. The modular JS files in `js/` are for development organization only.

## Architecture

### Core Game Systems

**GameEngine** (`js/game-engine.js`)
- Central game loop using `requestAnimationFrame` (60 FPS target)
- Entity management (players, bosses, projectiles, particles)
- Camera system with shake effects
- Input handling (keyboard + touch)
- Collision detection (AABB)
- Rendering pipeline with layered canvas drawing

**MimicBoss** (`js/mimicBoss.js`)
- State machine: `disguised → awakening → idle/moving/attacking → dying → dead`
- Three combat phases (100%-60%, 60%-30%, 30%-0% HP)
- AI decision system with distance-based attack selection
- Skills: bite, tongueWhip, jump, goldSpray, rageCombo
- Animation controller for sprite sequences
- Phase transitions with stat scaling

**Player System** (embedded in `index.html`)
- Health: 100 HP, Attack: 10 damage, Speed: 250 px/s
- Buff system with 4 random effects from gift boxes
- Movement: ←/→ keys, Jump: ↑, Attack: Space
- Touch controls auto-appear on mobile

**Particle System**
- Types: damage (red), gold (yellow), dust (brown)
- Physics-based with gravity and velocity
- Managed through object pooling in GameEngine

### File Structure Pattern

```
Main Game (Single-file):
  index.html          → Complete standalone game (all code embedded)

Modular Development:
  js/
    game-engine.js    → Core engine (camera, entities, collision, rendering)
    mimicBoss.js      → Boss AI, state machine, animations
    boss-ai.js        → Decision making and behavior
    resourceLoader.js → Sprite/animation loading
    particles.js      → Particle effects
    main.js           → Game initialization

Unity C# Reference (future porting):
  Assets/Scripts/
    Core/            → MimicController, StateMachine, Data
    AI/              → BehaviorTree, DecisionMaker, AI logic
    Combat/          → AttackSystem, DamageCalculator, Skills
    Animation/       → AnimationController, Events
    Optimization/    → ObjectPool, LOD
```

### Dual Codebase Strategy

**JavaScript Implementation** (`js/` and embedded in `index.html`)
- Production game code
- Procedurally generated player sprite (no image assets)
- Boss sprites loaded from `Assets/Boss/MimicBoss/Sprites/`

**Unity C# Implementation** (`Assets/Scripts/` and `MimicBoss/Source/Scripts/`)
- Reference architecture for potential Unity port
- More advanced systems: BehaviorTree, ObjectPool, LOD
- **Do not modify Unity scripts** unless explicitly working on Unity version

### Boss Animation System

Animations loaded from: `Assets/Boss/MimicBoss/Sprites/`
- **Transform**: 9 frames (awakening sequence)
- **Attack**: 7 frames (combat attacks)
- **Idle**: 1 frame (waiting state)

Animation controller in `MimicBoss.js:72-97` handles:
- Frame timing (150ms per frame)
- Loop behavior
- State transitions on animation complete

## Code Patterns

### State Machine Pattern
```javascript
// MimicBoss state flow
updateIdle(player) {
  if (inAttackRange && canAttack) performAttack()
  else if (inDetectionRange) state = 'moving'
}
```

### Entity Update Loop
```javascript
// GameEngine pattern
update(deltaTime) {
  entities.forEach(e => e.update(deltaTime, this))
  updateParticles()
  updateProjectiles()
  checkCollisions()
  updateUI()
}
```

### Collision Detection
```javascript
// AABB collision (GameEngine.js:296)
isColliding(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y
}
```

## Important Constraints

### What NOT to Do
1. **Never add build tools** - No webpack, parcel, vite, npm scripts
2. **Never add dependencies** - No libraries beyond Three.js (already included via CDN)
3. **No TypeScript compilation** - JS only (refactoring branch will handle TS separately)
4. **Don't break single-file game** - `index.html` must remain self-contained
5. **No server requirements** - Game must run by double-clicking HTML file

### Asset Naming (if adding resources)
Follow: `MimicBoss/Documents/AssetList_NamingConvention.md`
- Sprites: `mimicboss_[animation]_[frame].png`
- Audio: `mimicboss_sfx_[action].mp3`
- Lowercase, underscores, descriptive

## Testing

### Manual Testing
1. Open `index.html` in browser
2. Click "開始冒險" (Start Adventure)
3. Approach boss to trigger awakening
4. Test combat through three phases
5. Verify on mobile (landscape required)

### Debug Tools
- Press `D` to toggle debug panel (if implemented)
- Check browser console for state transitions
- Monitor FPS counter (target: 60)
- Use `?debug=true` URL parameter

### Performance Targets
- **FPS**: Stable 60
- **Particles**: < 500 active
- **Draw calls**: Minimize by batching
- **Load time**: < 2 seconds

## Git Workflow

Current branch: `refactoring-v2`
- Main game development happens here
- Deleted files in status are legacy/cleanup items
- Recent commits show TDD setup and unified engine work

## UI/UX Notes

### Mobile Handling
- Auto-detect via `navigator.userAgent`
- Force landscape orientation (show rotation prompt)
- Virtual buttons appear automatically
- Touch zones: Left (movement), Right (attack)

### Pixel Art Rendering
```javascript
ctx.imageSmoothingEnabled = false  // Preserve pixel clarity
```

### Responsive Canvas
Desktop: 800x400 fixed
Mobile: Dynamic scaling to fit screen

## Common Tasks

### Adding New Boss Attack
1. Add skill to `MimicBoss.skills` object with cooldown
2. Implement in `executeAttack()` switch case
3. Add selection logic in `selectAttackType()`
4. Update cooldown in `updateCooldowns()`
5. Create visual effects (particles/projectiles)

### Modifying Boss Stats
Edit in `MimicBoss` constructor (js/mimicBoss.js:10-15):
- `maxHealth`, `defense`, `speed`
- `attackRange`, `detectionRange`

### Adding Particle Effects
```javascript
// In GameEngine instance
gameEngine.addParticle(x, y, 'damage'|'gold'|'dust')
```

### Camera Shake
```javascript
// In GameEngine instance
gameEngine.shakeCamera(intensity, duration)
```

## Documentation References

**Game Design**: `MimicBoss/Documents/Design/MimicBoss_GDD.md`
**Animation Specs**: `MimicBoss/Documents/Animation/Animation_Specification.md`
**Art Style**: `MimicBoss/Documents/Art/ArtStyle_Guide.md`
**Technical Docs**: `MimicBoss/Documents/Technical/Technical_Implementation.md`

## Language Note

UI text and documentation are in Traditional Chinese (繁體中文). Code comments mix Chinese and English. When modifying UI strings, maintain Chinese unless explicitly asked to change.
