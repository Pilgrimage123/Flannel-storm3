---
status: accepted
---

# 0011: Covert Weapons in Flannel Stealth

> **Update:** `Throwing Rambo Knife`, `Spy Special Move` and `CZ 75 "Shadow"` were later added to the Covert Weapon set (`covert: true` in `src/game/catalog.ts`). The decision and the loud-only heavy ordnance rule below still stand.

Disabling all weapons during Flannel Stealth turned sustained stealth (`2–4s`) into dead DPS time and left General Pavel defenseless against anti-stealth hunters, pushing players toward brief panic-flicks instead of real stealth play. We decided to designate **CZ BREN 2** and **FPV Drone Swarm** as **Covert Weapons** that continue firing during Flannel Stealth with precision priority targeting (`K-9 Recon Hound` / `North Korean Ninja` → `Enemy General` → `Mission Target` → nearest), while keeping heavy ordnance (`800,000 Shells`, `BMW R1250 GS`, `RM-70 Vampire`) loud-only so Loud Mode and **Article 5 Ambush** remain the primary crowd-clearing engines.

## Considered Options

- **Pacifist stealth with bigger Ambush payoff**: Kept stealth feeling passive and left Pavel unable to answer K-9 Recon Hounds or North Korean Ninjas without breaking stealth.
- **Full-arsenal firing in stealth**: Collapsed the contrast between Flannel Stealth and Loud Mode, turning stealth into a strictly superior invulnerable firing stance.
- **Covert Weapons subset (chosen)**: Gives every player baseline stealth offense from second 0 (`CZ BREN 2` suppressed) plus a stealth-synergy draft (`FPV Drone Swarm`), while preserving the one-button rhythm of covert setup → loud ambush.

## Consequences

- **Asymmetric covert profiles**: `CZ BREN 2` switches in stealth to a much slower silenced marksman cadence (`~0.95s` base, single shot, `~2.0×` damage, `35%` crit, bypasses frontal Riot Shields, no fan/explosive AoE); `FPV Drone Swarm` keeps its normal cadence/count/splash in stealth with covert priority targeting, balanced by a `15–20%` general drone damage trim across both loud and stealth.
- **Resource & aggro boundaries**: Covert fire does not break stealth, drain extra battery, pause Ambush stacking, or pull regular enemy aggro off the **Washing Machine Decoy**. Covert kills increment **Combo** and bloom **Pocket Seeds** on heavy/commander/boss kills, but kill-battery refunds (`0`) and regular 4th-kill sunflower blooms remain loud/ambush-only so battery stays a hard cap on stealth uptime.
- **Escalating anti-stealth counterplay**: **North Korean Ninjas** join `M3`–`M7` and **Endless Patrol** alongside **K-9 Recon Hounds** as stealth-detecting hunters (immune to **Flannel Fear** and **Enemy General** command auras, with stealth-piercing crimson shurikens), keeping stealth active and dangerous rather than a free safe zone.
