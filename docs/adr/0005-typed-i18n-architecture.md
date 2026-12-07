---
status: accepted
---

# 0005: Zero-Dependency Typed i18n Architecture (`en` / `cs` / `uk`)

## Context

Operation: Flannel Storm originally mixed English (`M1`–`M7`, UI chrome, weapons, upgrades, post-mission vanity progression) with Czech (`M8`–`M10` boss names, phase plaques, Red Line bluffs, `Odporový štít`) and intentional Ukrainian/Russian parody Easter eggs. Player-facing strings live across three tightly coupled runtimes:

1. **React 19 UI** (`src/components/flannel/`): menus, mission briefings, Field Manual, Arsenal, HUD, Pause, Dog Tag Audit, Debrief, and Demo Movie modal.
2. **Pure Game & Boss Modules** (`src/game/*.ts`): campaign missions, catalog offers, rank titles, Fake Stats, and 9 boss state machines tested under Node/Vitest.
3. **Phaser 3.88+ Canvas** (`GameScene.ts`, `EnemySystem.ts`, `FxSystem.ts`, `SpriteFactory.ts`, `demoMovieRenderer.ts`): floating combat popups, boss speech bubbles, world labels, and sprite-baked canvas stamps (`LOOT!`, `SNIFF`, `PANIC!`, `FAKE`).

Adding an external runtime i18n library (such as `i18next`) would introduce runtime bundle weight, stringly-typed keys that fail only at runtime, and extra React-specific bindings that do not fit pure `src/game/` modules or zero-allocation Phaser `update()` loops.

## Decision

1. **Zero-dependency compile-time-typed `src/game/i18n/` module**:
   - Define `Locale = "en" | "cs" | "uk"` and `Localized<T> = Record<Locale, T>` in `src/game/i18n/types.ts` with zero imports from other `src/game/` modules to avoid circular dependencies.
   - All translation dictionaries use `Record<Locale, ...>` so any missing key in English, Czech, or Ukrainian fails `tsc --noEmit` at compile time.
   - Include pure, deterministic `plural(locale, count, forms)` (3-form Slavic rules for `cs` and `uk`; 2-form for `en`), `formatNumber(locale, value)`, `detectBrowserLocale()`, `parseLocaleParam()`, and `resolveInitialLocale()`.
2. **Shared module state + `EventBus` live sync**:
   - React subscribes via `useLocale()` (`useSyncExternalStore`).
   - Switching locale (`EN | CS | UK` in Main Menu, Pause Menu, or Settings) persists `SaveData.locale` (backwards-compatible on `SaveData` v3), updates `document.documentElement.lang`, and emits `bus.emit("set-locale", locale)` so `GameScene` refreshes live world labels and re-emits `stats-update` even while paused, without restarting the active run.
   - Phaser `update()` loops remain zero-allocation: `t()` / `pick()` are only called when emitting banners, floaters, speech bubbles, or `stats-update` snapshots.
   - Sprite-baked canvas stamps (`LOOT!`, `SNIFF`, `PANIC!` in `FxSystem.ts`, `FAKE` in `SpriteFactory.ts`) are pre-rendered once per locale at scene startup (`${key}_${locale}`) so runtime switching requires zero canvas rebuilds.
3. **Scope & Branding Boundaries**:
   - **Brand title stays English**: `Operation: Flannel Storm` remains in English across all three locales (HeroPanorama, `<title>`, Demo Movie touchdown stamp).
   - **Pure per-locale copy**: All 10 missions and boss modules are 100% pure in each target locale, using idiomatic parody transcreation while preserving iconic hardware/brand proper nouns (`CZ BREN 2`, `RM-70`, `S-400`, `NAFO`, `Cybertruck`, `Prada`, `Pilsner`) and intentional Easter eggs (`"Слава Україні! Героям слава."`, `"DON!"`, `"НУ, ПОГОДИ!"`, enemy graffiti stencils).
   - **ADR 0004 enforced across all locales**: Mission briefing strings (`description`, `shortObjective`, `tacticalTwist`, `deployBanner`, `newlyDeployedUnits`) remain qualitative and free of raw digits in `en`, `cs`, and `uk`.
   - **Dev-only surfaces stay English**: `DevLab.tsx`, `devLabCatalog.ts`, and `window.__flannel` debug probes remain English-only.

## Consequences

- Missing translations or mismatched `{placeholder}` tokens are caught by TypeScript (`npm run typecheck`) and `src/game/i18n/i18n.test.ts` (`npm test`).
- Pure `src/game/` functions accept an optional `locale: Locale = getLocale()` parameter so unit tests can assert deterministic `en`, `cs`, or `uk` outputs independently of global state.
- `public/fonts/PressStart2P.ttf` already covers 100% of Czech diacritics and Ukrainian Cyrillic (`ґ`, `є`, `і`, `ї`), so no font asset changes are required.
