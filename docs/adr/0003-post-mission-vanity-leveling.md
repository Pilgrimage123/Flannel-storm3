# 0003: Post-Mission Dog-Tag Vanity Leveling and Zero-Effect Fake Stats

- **Status**: accepted

After each mission ends (always on victory, or on defeat whenever General Pavel collected at least one dog tag), collected dog tags trigger an absurdly fast post-mission level-up cascade (`src/game/vanityProgression.ts` + `src/components/flannel/PostMissionLevelUp.tsx`) that increments Pavel's **Vanity Level** and six completely cosmetic **Fake Stats** (`Manly Charm`, `Coolness`, `Instagram Followers`, `Beard Density`, `Flannel Swag`, and `Pilsner Tolerance`) with zero effect on combat math.

## Considered Options

- **Integrating vanity stats into combat formulas**: Letting post-mission meta-stats buff HP, fire rate, or damage would break the delicate arcade mission balance calibrated across `M1`–`M7` and undermine the one-button ambush tension. Isolating `VanityProfile` strictly inside `save.ts`, `vanityProgression.ts`, and React UI guarantees zero gameplay power creep.
- **Reusing the Phaser victory screen vs. a dedicated React + Canvas 2D ceremony**: Rendering the celebration inside Phaser would require unpausing physics and rebuilding complex grid typography on Canvas. Using a dedicated React dialog (`PostMissionLevelUp.tsx`) backed by a decoupled Canvas 2D celebration layer (`requestAnimationFrame` sunburst rays, launched pixel dog tags, and spark particles) preserves the paused Phaser scene, respects `prefers-reduced-motion`, and shares pure `interpolateVanityFrame` math testable in Vitest.

## Consequences

- `LootSystem.ts` maintains exact collected `dogTags` counts even when ground dog tags consolidate under high density (`c` data count) or when the pool saturates, and vacuums/sweeps remaining field tags during victory fireworks.
- `GameScene.ts` emits `dogTagsDelta` alongside `killsDelta` so continuing into **Endless Patrol** never double-counts dog tags earned prior to victory.
- `SaveData` stores sanitized `vanity` data with backward compatibility for existing `version: 2` saves lacking the `vanity` field.
