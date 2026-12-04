# Operation: Flannel Storm

> **General Pavel's one-button flannel ambush. A 16-bit bullet heaven.**

_Operation: Flannel Storm_ is a retro 16-bit parody bullet heaven action game built with **React 19**, **Phaser 3**, **TypeScript**, **Tailwind CSS v4**, and the **Web Audio API**.

---

## Features & Gameplay

- **4-Mission Liberation Campaign & Endless Patrol**:
  - **M1 — Decapitation Strike**: Eliminate 3 Enemy Generals deploying every 70s (`01:10`, `02:20`, `03:30`).
  - **M2 — Zombie Warlord**: Survive the 5-minute onslaught and defeat **Big Zombie Prigozhin Clone** when he deploys at `05:00` (exclusive to Mission 2).
  - **M3 — Balloon Buster**: Hunt down and puncture 3 **Inflatable S-400 Batteries** (`01:00`, `02:15`, `03:30`).
  - **M4 — Iron Kremlin**: Survive to `03:00` and destroy Putin's colossal **Mecha-Vlad MK-Z Battle Robot Mech**, armed with telegraphed multi-missile shoulder rocket salvos, laser-sighted rotary Vulcan cannon sweeps, armored escorts, and a `<55% HP` Overdrive phase.
  - **All Missions Unlocked + Endless Patrol**: Play any mission (`M1`–`M4`) right away from the campaign selector and continue into **Endless Patrol** after any mission victory.
- **One-Button Ambush & Flannel Fear**: Dodge, stealth recharge, tactical dash, and unleash devastating Article 5 ambushes that panic outer-ring invaders into dropping contraband dog tags and stampeding through enemy ranks.
- **Living Sunflowers & Ukrainian Rally Flags**: Take cover in golden sunflower patches (`-30%` stealth battery drain, `+25%` Article 5 charge) while Pocket Seeds sprout fresh sunflowers where invaders fall; capture occupied sector flagpoles across the multi-biome map (`TerrainSystem.ts`) for permanent global damage boosts and `+25%` fire-rate Rally Stand auras.
- **14 Hostile Parody Archetypes & Bosses**: Conscripts, TikTok brigades, Storm-Scooters, Golf Cart motorcades, UAZ-452 Bukhanka vans, MT-LB Franken-tanks, Turtle barn tanks, Riot Shield phalanxes, Kamikaze drones, K-9 recon hounds, Enemy Generals, Inflatable S-400 batteries, Big Zombie Prigozhin Clone, and Mecha-Vlad MK-Z.
- **Arsenal & Upgrades**: Authentic Czech military **CZ BREN 2 (5.56x45mm NATO)** modular assault rifle (Loud 3-prong flash hider & Stealth QD Rotex suppressor configurations), 155mm self-propelled artillery, FPV kamikaze drones, BMW GS motorcycle charges, RM-70 Vampire MLRS rockets, and passives (Lumberjack Flannel, Pilsner Urquell Rage, NAFO Shiba companion).
- **Procedural 16-Bit Pixel Art & FX**: Pure canvas-rendered caricature sprites (`HeroSpriteBuilder.ts`, `EnemySpriteBuilder.ts`, `K9SpriteBuilder.ts`) with directional upright stencils, `<50% HP` battle-damaged states, multi-style procedural explosions (`ExplosionTextures.ts`), floating combat text, and camera shake.
- **Retro Chiptune Audio & Panoramic UI**: Pure Web Audio API synthesized SFX and dynamic boss themes (`synth`), paired with a GPU-composited panoramic title screen (`HeroPanorama.tsx` + `heroPan.ts`), collapsible campaign drawer, Arsenal Intel codex, and Career telemetry bar.

---

## Controls

- **Desktop**:
  - `W A S D` / `Arrow Keys`: Move General Pavel (weapons fire automatically)
  - `Space`: Toggle **Going Flannel** stealth decoy / trigger **Article 5 Ambush** (also deploys from briefing)
  - `1` / `2` / `3`: Pick level-up upgrade card (`R` to trigger Tactical Reroll)
  - `P` / `Esc`: Pause / Resume (`Esc` also closes menus or exits post-run screens)
  - `M`: Toggle audio mute anywhere
- **Mobile (Landscape)**: Left virtual thumbstick + right **FLANNEL** action button.

---

## Architecture Overview

The codebase follows a clean decoupled architecture between Phaser simulation, pure rules, procedural graphics, and React HUD chrome:

```text
src/
├── components/flannel/
│   ├── GameApp.tsx               # React HUD, campaign selector, Arsenal codex, modals, hotkeys
│   └── HeroPanorama.tsx          # ResizeObserver-backed full-width panoramic hero banner
├── game/
│   ├── GameScene.ts              # Lean Phaser scene orchestrator (input, camera, physics, probes)
│   ├── audio.ts                  # Web Audio API procedural sound synthesizer (Synth)
│   ├── catalog.ts                # Definitions for weapons, passives, and upgrade rarity offers
│   ├── createGame.ts             # Phaser game instance lifecycle bootstrapper
│   ├── eventBus.ts               # Strongly typed event bus connecting Phaser to React UI
│   ├── heroPan.ts / .test.ts     # Panoramic hero sizing/pan math and Vitest unit tests
│   ├── missions.ts / .test.ts    # 4-mission campaign specs, exclusivity rules, HUD cues & tests
│   ├── rules.ts / .test.ts       # Pure XP curves, pressure, Flannel Fear, rally & ambush logic
│   ├── save.ts / .test.ts        # LocalStorage persistence with defensive sanitization
│   ├── types.ts                  # Shared TypeScript type definitions
│   ├── fx/
│   │   ├── ExplosionTextures.ts  # Procedural pixel explosion texture sheets
│   │   └── explosionProfiles.ts  # Per-weapon/enemy explosion palette & scale profiles (+ tests)
│   ├── graphics/
│   │   ├── EnemySpriteBuilder.ts # Caricature big-head enemy & boss/mech builders (+ .test.ts)
│   │   ├── HeroSpriteBuilder.ts  # Pavel & CZ BREN 2 dual-mode weapon pixel builders
│   │   ├── K9SpriteBuilder.ts    # Caricature K-9 attack dog sprite builder (+ .test.ts)
│   │   ├── PixelArt.ts           # Pixel grid & canvas rendering helpers (+ .test.ts)
│   │   ├── SpriteFactory.ts      # Atlas/texture registration & mirrored silhouette helpers
│   │   ├── heroAnim.ts           # Locomotion, muzzle flash & BREN recoil math (+ .test.ts)
│   │   └── parodyPalettes.ts     # Visual specs, metadata & thumbnails for all 14 hostiles
│   ├── spatial/
│   │   └── SpatialGrid.ts        # O(N) 2D spatial hash grid for separation (+ .test.ts)
│   └── systems/
│       ├── EnemySystem.ts        # Enemy/boss/mech AI, wave pacing, shields, campaign targets
│       ├── FxSystem.ts           # Pooled explosions, sparks & floating damage numbers
│       ├── LootSystem.ts         # Dog tags, pilsner kegs, magnet sweep & NAFO Shiba AI
│       ├── TerrainSystem.ts      # Procedural multi-biome steppe map, river, mud & flagpoles
│       └── WeaponSystem.ts       # Cooldowns, projectiles, shells, drones & pause-safe flames
└── styles.css                    # Tailwind CSS v4 styling & retro arcade layout rules
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (recommended 22+)
- **npm** 10+

### Installation

```bash
npm install
```

### Development

Start the local development server at `http://localhost:3000`:

```bash
npm run dev
```

### Testing & Verification

Run the Vitest unit suite, TypeScript compiler, ESLint, and Prettier:

```bash
npm test              # Run all unit tests once
npm run test:watch    # Watch mode
npm run typecheck     # TypeScript strict check
npm run lint          # ESLint check
npm run format        # Format codebase with Prettier
npx prettier --check .
```

### Production Build

Compile TypeScript and bundle optimized assets into `dist/`:

```bash
npm run build
npm run preview       # Preview production build locally
```

---

## License

MIT License.
