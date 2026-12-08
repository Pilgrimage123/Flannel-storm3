---
status: accepted
---

# 0013: Friendly vs. Hostile Visual Readability

## Context

In a bullet-heaven arena packed with hostile telegraphs, shockwaves, and projectiles, players read fast-moving or player-centered red/warning cues as incoming damage. Previously, two friendly mechanics triggered false-threat signals on General Pavel:

1. **Ghost of Kyiv** centered its diagonal AWACS telegraph corridor directly on Pavel, fired `ring_flannel` (red/gold dashed) shockwaves on Pavel and screen center, and applied heavy hitstop + camera shake on board clear.
2. **Temporary remote dog-tag collection** (`LootSystem.triggerVacuum`) accelerated all dog tags within `960px` straight toward Pavel at `680 px/s`, visually resembling an incoming projectile swarm.

## Decision

Friendly support abilities, buffs, and remote loot sweeps must remain visually distinct from hostile attacks:

1. **No hostile-style shockwaves or heavy impact hitstop on Pavel** from friendly air support (`Ghost of Kyiv` board clear uses only light rumble, jet flyby, contrails, and enemy-side sparks).
2. **Route friendly flyby telegraphs away from Pavel** (`computeGhostFlightCorridor` accepts `avoidance` to target off-center bosses/hostile clusters while enforcing a minimum perpendicular clearance of `160px` from Pavel).
3. **No high-speed inward loot streaks**: temporary remote dog-tag sweeps (`triggerVacuum`) collect tags in place in staggered sparkle waves rather than launching sprites at Pavel, while normal close-range walking magneting stays unchanged.
