---
status: accepted
---

# 0007: Boss Visibility Gates, Entrance Grace, Phase Gates, and Counterplay-Rewarded Burst Dampening

## Context

In playtesting Missions 1 (`Decapitation Strike`) and 5 (`Nu, Pogodi! Katyusha`), players reported that Mission Targets frequently died before being seen or within a few seconds of arrival:

- `M1`–`M3` bosses spawned off-screen (`~924–1,031 px` away at 1080p), while unbounded homing/artillery weapons (`FPV Drone Swarm` at `1,140 px`, Lv3+ `800,000 Shells` map-wide, `Ghost of Kyiv` at `880 px`) could lock onto and kill them off-camera.
- Bosses had zero arrival grace and took full damage on frame 1.
- Stacked late-mission player multipliers (`Combo × Ambush × Pilsner Rage × Rally Stand`) pushed sustained DPS to `2,000–8,000+`, melting `M1` Generals (`1.4k–4.2k HP`) and `M5` Volokov (`15.7k HP`, zero damage reduction or stage gates) in seconds and skipping multi-stage transitions.

## Decision

Apply a layered, boss-only visibility and pacing system across all non-prank Mission Targets (`M1`–`M3`, `M5`–`M10`), while leaving `M4` (`Supreme Tsar-Tank MK-9000`) untouched as an intentional 3–4 hit prank:

1. **On-Screen Spawns (`M1`–`M3`)**: Align `M1` Generals, `M2` S-400s, and `M3` Prigozhin with `M4`–`M10` (`<= 420 px` clamped to viewport, `300 px` minimum standoff).
2. **`1.5 s` Mutual Entrance Grace**: On spawn, non-prank Mission Targets are briefly invulnerable and deal no contact/attack damage so their banner, sprite, and arrival cue register clearly.
3. **`+40 px` Off-Screen Sightline Gate**: Unbounded targeting skips off-screen non-prank Mission Targets, and stray off-screen hits deal `0` damage (`window.__flannel` debug probes pass `{ bypassGates: true }` for deterministic headless testing).
4. **Hard Phase Gates (`1.0 s` Transition Invulnerability + Bullet Clear)**: Multi-phase bosses (`M3`, `M5`–`M10`) clamp incoming damage at each stage/phase threshold so a single burst cannot skip an entire phase.
5. **Rolling `1.0 s` DPS Soft-Cap with `2×` Counterplay Bypass + 4× Extended Fight HP Scaling**: Normal sustained damage up to `2% max HP/s` (`M1`/`M2` multi-target) or `1% max HP/s` (major bosses) applies at `100%`; excess burst above the cap is compressed to `25%` efficiency. Any signature **Flannel Stealth / Decoy / Ambush counterplay stagger or exposed weakspot** doubles (`2×`) the DPS ceiling. Base HP across all non-prank Mission Targets (`M1`–`M3`, `M5`–`M10`) is scaled `4×` on top of the initial survivability pass so both standard and high-DPS builds enjoy extended, multi-phase boss fights.

## Alternatives Considered

- **Pure HP inflation**: Would turn weak/unlucky builds into tedious slogs while max-combo builds would still skip boss phases in one burst.
- **Global player DPS nerf**: Would slow down regular wave clearing and hurt the core bullet-heaven power fantasy.

## Consequences

- Every non-prank Mission Target is guaranteed to appear on-screen, survive long enough to showcase its signature attacks and phases, and reward active Flannel counterplay with `2×` burst headroom.
- Regular wave-clear pacing and `M4`'s comedy prank remain completely unaffected.
