---
status: accepted
---

# 0010: In-Arena Upgrade Balance Model (Horizontal Sidegrades & Utility-Tax Role Matrix)

> **Update:** the roster has since grown from 8 to 13 weapons (and 9 passives), unlocking across `M1`–`M10`; the sidegrade principle below applies to the full roster. See `MISSION_ARSENAL_UNLOCKS` in `src/game/unlocks.ts`. Modeled-vs-real DPS verification is tracked in `docs/backlog.md`.

## Context

An audit of General Pavel's in-arena upgrade math revealed severe power skew and scaling defects across weapons, passives, and overflow requisitions:

- **Extreme weapon outliers**: `CZ BREN 2` MK.III–V eclipsed the rest of the arsenal (`~684` sustained single-target DPS at range, `~1,828` point-blank), while `BMW R1250 GS` (`~12–37` single-target DPS) and loud `Throwing Rambo Knife` (`~108` single-blade DPS) trailed far behind, and `Spy Special Move` jumped `+200%` in a single step at Rank 5 (`1 → 3` targets).
- **Dead passive ranks & uncapped stacking**: `Ghost of Kyiv` clamped at Rank 3 despite `PASSIVE_MAX_RANK = 5`, `NAFO Fella` hit its brick cooldown floor at Rank 4 and stopped scaling pierce/AoE after Rank 3, `Czech Optics` (`+50–63%` DPS) and `Field Logistics` (`+45%` rate) outperformed utility passives, and `Pilsner Hydration` enabled uncapped `Article 5 Overcharge` stacking inside `Living Sunflowers`.
- **Dead overflow offers**: `Overclocked Loader` (`vet_loader`) capped at `+50%` (10 picks) while remaining in the Endless Patrol requisition draft pool.

## Decision

1. **Horizontal Sidegrade Target & Mid-Pack Power Anchor**:
   - Normalize all 8 weapons as horizontal sidegrades of comparable value per rank rather than vertical power creep across `M1`–`M6` unlocks, anchored to the existing mid-pack (`~45–65` baseline single-target DPS at Rank 1, scaling `~4.5×–5.5×` by Rank 5 before global multipliers) so campaign pacing and `bossDurability.ts` soft-caps stay intact.
   - Enforce smooth monotonic progression (`+35–45%` per rank across Ranks 1–4) with a `+50–65%` MK.V capstone spike.

2. **Utility-Tax Role Matrix & Three Canonical Benchmarks**:
   - Price every weapon across three fixed benchmarks — **Early Skirmish** (Rank 1, 1–3 targets), **Mid-Mission Swarm** (Rank 3, 6 clustered targets), and **Late Mission Target** (Rank 5, single large hitbox) — across both Loud and Flannel Stealth / Article 5 Ambush uptime.
   - Apply explicit DPS taxes for non-DPS utility (`Covert Weapon` stealth firing, 100% homing, wide AoE/cleave, knockback/stun, and `BMW R1250 GS`'s `1.35s` invulnerable Ambush dash).

3. **Passive Parity (`~30–35%` Rank 5 Target), Article 5 Cap, & Overflow Filtering**:
   - Cap `Article 5 Overcharge` at **8 stacks** (`ARTICLE5_MAX_STACKS = 8`) and make `Pilsner Hydration` recharge scale linearly (`+20%` of base recharge per rank) so stealth builds reward active ambush cycling rather than passive stacking.
   - Trim `Czech Optics` (`+5%` crit / `+10%` crit damage per rank) and `Field Logistics` (`+7%` fire rate per rank), add `-5%` incoming damage reduction per rank to `Lumberjack Physique`, give `Ghost of Kyiv` full 5-rank scaling (`R1`–`R5`), and give `NAFO Fella` full 5-rank brick scaling.
   - Exclude `vet_loader` from `rollUpgradeOffers` / `canRerollUpgradeOffers` once it reaches its 10-pick (`+50%`) cap, and buff `vet_vest` (`+18` Max HP) and `vet_rations` (`40%` Max HP heal + `4.0s` Pilsner Rage).

4. **Single Pure Balance Module & Automated Invariants**:
   - Centralize all weapon, passive, and requisition curves in `src/game/upgradeBalance.ts`, consumed by `WeaponSystem`, `LootSystem`, `ghostOfKyiv`, `rules`, and `GameScene`, and verified by `src/game/upgradeBalance.test.ts`.

## Alternatives Considered

- **Unlock-order vertical scaling**: Making `M3`–`M6` unlocks strictly stronger than starter gear would obsolete `CZ BREN 2`, `800,000 Shells`, and `Throwing Rambo Knife` in Act II and trivialize late missions.
- **Rebalancing enemies & boss durability simultaneously**: Changing enemy HP or `bossDurability.ts` caps at the same time would obscure upgrade balance changes and risk breaking existing mission pacing.

## Consequences

- Every weapon and passive has a clear tactical identity, zero dead ranks, and predictable Rank 1→5 scaling.
- `upgradeBalance.test.ts` catches future regressions (dead ranks, single-rank cliffs, or DPS envelope outliers) at unit-test time.
