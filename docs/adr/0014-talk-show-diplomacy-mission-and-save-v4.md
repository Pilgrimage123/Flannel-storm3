---
status: accepted
---

# 0014: Talk Show Diplomacy (`M10`), 5-Floor Collapsing Skyscraper, and Save v4 Migration

## Context

We want to bring two major geopolitical parodies into _Operation: Flannel Storm_—Emmanuel Macron's marathon diplomatic phone calls with Putin and Tucker Carlson's Moscow interview (`862 AD` Rurik history lecture and Moscow supermarket coin-cart tour)—while preserving three established design constraints:

1. **No mechanical overlap with `Pán Dlouhého Stolu`**: `Zlatý mramorový sál · Kreml` already owns the rotating `430px` **Long White Table** and `"FAKE"` bubbles.
2. **Allied tone consistency**: General Pavel is a NATO/EU president fighting Kremlin invaders; turning Macron into a targetable enemy boss would clash with the satire.
3. **No Arsenal draft dilution**: The Arsenal already has 13 weapons and 9 passives; adding another level-up draft item would dilute builds.

## Decision

1. **Insert `M10: Talk Show Diplomacy` (`Talkshow diplomacie`) before `Pán Dlouhého Stolu`**:
   - Place `Talk Show Diplomacy` organically into Act II between `M9` (_TikTok Suburb_) and _Pán Dlouhého Stolu_, shifting _Pán Dlouhého Stolu_ from `M10` to **`M11`** via a `v3 → v4` `localStorage` save migration that remaps cleared `10 → 11`.
2. **Boss Identity & Allied-Nuisance Pattern**:
   - The targetable Mission Target is **Putin Body Double #8 ("Historian Vlad")**, preserving the running gag that the real Putin stays in his bunker until `M11`.
   - **Tucker Carlson** appears as an animated broadcast co-star and hazard rig (armchair set, sweeping yellow **Squinty-Confused Spotlight**, camera boom, and supermarket commentary).
   - **Emmanuel Macron** is strictly an **Allied/Neutral comic nuisance** at the perimeter (never harmed or killed): his **Marathon Hotline** slows Vlad while shielding him behind `"DON'T HUMILIATE HIM!"` reduction and `"DEEP CONCERN"` pushback rings until Pavel severs the call with an **Article 5 Ambush** (`"NEDIPLOMATICKÉ ŘEŠENÍ!"` / `CALL DROPPED!`) or redirects it onto a **Washing Machine Decoy** (`WHIRLPOOL SUMMIT!`).
3. **5-Floor Collapsing Skyscraper (`Kremlin Media Tower`, `media_tower`)**:
   - Drop the rotating table completely. Anchor the fight in a 5-story skyscraper whose floors collapse sequentially at four boss **Phase Gates** (`80%`, `60%`, `40%`, `20%` HP) via unified full-floor arcade drops (zero instant-death pit holes):
     - **Floor 5 (Top) — Penthouse Diplomatic Suite (`100%–80% HP`)**: Macron's **Marathon Hotline** (`"DEEP CONCERN"` rings, `WHIRLPOOL SUMMIT!`, `CALL DROPPED!`).
     - **Floor 4 — Imperial Map & Archive Room (`80%–60% HP`)**: Macron redials through the ceiling hole while **FSO Bodyguards** wheel out History Binder Carts as Vlad warms up his `862 AD` tangent.
     - **Floor 3 — Moscow Broadcast Studio (`60%–40% HP`)**: Tucker Carlson's live interview—sweeping **Squinty-Confused Spotlight** and contracting `862` → `1240` → `1654` → `1939` timeline rings.
     - **Floor 2 — Moscow Supermarket Atrium (`40%–20% HP`)**: Runaway Moscow **Grocery Carts** (`"COIN CART!"` / `"BREAD!"`) stampede down tiled aisles while Tucker marvels at the bread aisle.
     - **Floor 1 (Ground) — Propaganda Lobby & Teleprompter Vault (`<20% HP`)**: Vlad's bunker teleprompter fries, loose `862 AD` pages fly, Tucker's feed glitches, and Macron makes one frantic final redial from a smashed lobby payphone.
4. **One New Regular Hostile — `FSO Bodyguard` (`bodyguard`)**:
   - Add **FSO Bodyguard** as a Frontline Bruiser with VIP-intercept positioning (stepping in front of Generals, elites, and Mission Targets to block frontal fire with an armored briefcase) and a telegraphed Briefcase Shoulder-Check.
5. **Clear Reward — `Élysée Hotline` Pickup + Vanity Trophy**:
   - Clearing `M10` unlocks **`Élysée Hotline`** as a purely beneficial rare arena pickup across missions and Endless Patrol (slows and silences the nearest Boss/Elite, with a bonus `CALL DROPPED!` stun and critical window on Article 5 Ambush) plus the **`862 AD History Binder`** Vanity Trophy (`0%` combat effect).

## Considered Options

- **Post-M10 Bonus / Epilogue Slot**: Rejected in favor of organic Act II placement (`M10`) so the media-to-Kremlin escalation flows straight into `M11` _Pán Dlouhého Stolu_.
- **Targetable Hostile Macron Boss**: Rejected because fighting a NATO/EU ally breaks the game's parody framing.
- **Repeating the Long White Table**: Rejected to keep `M11`'s signature prop unique.
- **Mid-Fight Bottomless Pit Holes on Collapse**: Rejected in favor of unified full-floor arcade drops, avoiding unfair pit-fall deaths in a bullet-heaven arena.

## Consequences

- `src/game/save.ts` requires a `v3 → v4` migration remapping completed `M10` records to `M11`.
- Act II mission tabs, `Endless Patrol` (9 rotating major bosses), and `TerrainSystem.ts` expand for 11 missions and 5 floor presets inside `media_tower`.
- All `M10` briefing copy must remain qualitative and free of exact numbers per `ADR-0004`, floor collapses reuse `ADR-0007` Phase Gates (`1.0s` grace + bullet wipe), and Macron's hotline uses friendly visual language per `ADR-0013`.
