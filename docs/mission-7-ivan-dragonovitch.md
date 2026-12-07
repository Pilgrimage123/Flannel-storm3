# Future Expansion Brainstorm: Ivan Dragonovitch (`M8` Candidate, originally drafted for `M7`)

> **Status:** Deferred Expansion Brainstorm (**Note:** Mission 7 shipped as **M7 — Imperial Petrograd: Kateřina II. Veliká [CARS-BOT 3000]** in `src/game/catherineBoss.ts`; this proposal is retained as a candidate for **Mission 8 / `M8`**)
> **Working Title:** `M8 — SIBERIAN EXPRESS` (alt: `IF HE BLYATS, HE BLYATS`)
> **Boss Concept:** **Ivan Dragonovitch** — a state-sponsored, cyber-doped Soviet heavyweight super-boxer parodying **Ivan Drago** from _Rocky IV_

---

## 1. High Concept & Parody Hook

Across `M1`–`M6`, General Pavel has fought corrupt generals, inflatable decoys, zombie warlords, a cartoon wolf in a Katyusha truck, Putin Body Double #4 inside a bunker-Wi-Fi mech, and a forest witch. For **Mission 7**, the Kremlin pivots from rusted hardware to **"peak Soviet sports science"**: a towering, flat-top-blond, steroid-wired colossus built in a frozen Siberian sports laboratory to literally punch Pavel's flannel off.

The comedic contrast writes itself:

- **Ivan Dragonovitch** represents sterile, telemetry-obsessed, state-doped totalitarianism — hooked up to glowing neon-green IV tubes, EKG heart-rate cables, and a floating **"2,150 PSI" Punch-O-Meter** telemetry readout, while his handlers (**Prof. Koloff & Brigadier Ludmilla**) bark lab readouts over loudspeakers.
- **General Pavel** represents pure _Rocky IV_ Siberian training-montage grit — a bearded Czech lumberjack in flannel chopping birches, hauling logs, hiding in Living Sunflowers, and fueling up on **Pilsner Rage** and **Washing Machine Decoys**.

---

## 2. Mission Specification Proposal (`missions.ts`)

| Field                                  | Proposed Value                                                                         | Notes                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **Mission Code**                       | `M7`                                                                                   | Tier VII Finale / Super-Boss                          |
| **Title**                              | `SIBERIAN EXPRESS`                                                                     | Runner-up: `IRON DOPE RING`                           |
| **Threat Tier**                        | `TIER VII`                                                                             | Escalates past `M6` (`1.34` → `1.42` pressure)        |
| **Tactical Twist**                     | `DOPED HEAVYWEIGHT BLITZ`                                                              | High-speed chargers + arena ring traps                |
| **Deployment Sector**                  | `krasnoyarsk_arena` (`KRASNOYARSK ICE PALACE`)                                         | Frozen stadium perimeter on the steppe map            |
| **Boss Spawn Time**                    | `240s` (`04:00`)                                                                       | Matches `M5` & `M6` 4-minute buildup                  |
| **pressureMul / spawnRateMul / xpMul** | `1.42` / `1.30` / `1.30`                                                               | Fast leveling so Pavel reaches MK.V builds by `04:00` |
| **Unit Roster**                        | `ALL_REGULAR_HOSTILES` (+ optional `sparring_boxer` or `doping_cart`)                  | Combined arms + gym enforcers                         |
| **Preferred Squad Rushes**             | `bear_cavalry`, `riot_phalanx`, `turtle_squadron`, `general_assault`, `kamikaze_swarm` | Heavy frontline brawler pressure                      |

### Scripted Vanguard Squads (Pre-Boss Pacing)

1. **`01:35` (`95s`) — `OLYMPIC SPARRING GUARD`**:
   - `1× Enemy General` (`1.6× HP`, dressed as a Soviet boxing referee/trainer), `4× OMON Riot Shield Troopers`, `3× Cossack Bear Cavalry`.
   - Banner: `[!] VANGUARD SQUAD: OLYMPIC SPARRING GUARD!`
2. **`02:50` (`170s`) — `STATE DOPING CONVOY`**:
   - `1× Tsar-Mangal Barn Tank`, `2× MT-LB Franken-Tanks`, `2× UAZ-452 Bukhanka` (carrying glowing green steroid crates), `3× North Korean Ninjas`.
   - Banner: `[!] VANGUARD SQUAD: STATE DOPING CONVOY!`

---

## 3. Deployment Sector: Krasnoyarsk Ice Palace (`TerrainSystem.ts`)

To make `M7` visually distinct from `M6`'s teal Haunted Birchwood Hollow without breaking the continuous `3600×3600` world:

- **Atmosphere Tint**: Crisp floodlight ice-blue (`0x60a5fa`, alpha `0.11`) evoking cold Siberian arena spotlights cutting through frost.
- **Arena Landmark (`spawnX: 1800, spawnY: 2680` or dedicated stadium zone)**:
  - Stamped concrete arena floor decal with a faded red Soviet star & boxing ring chalk lines.
  - **Frozen Ice Slicks** (re-skinned/tinted low-traction patches contrasting `M3` Rasputitsa mud: stepping on ice gives Pavel `+22%` slide momentum but slightly looser turning — fun _Rocky IV_ snow-training footwork!).
  - **Extra Crates**: `pilsner_cache` (`5×`) & `washer_cache` (`2×`) so Washing Machine baiting and Pilsner Rage stay front-and-center.
  - **Living Sunflowers**: Frost-dusted golden sunflowers still sprout via **Pocket Seeds** (symbolizing Ukrainian resilience blooming even inside a frozen Russian sports complex).

---

## 4. Boss Design: Ivan Dragonovitch (`dragoBoss.ts`)

Like **General Volokov** (`M4`) and **Baba Yaga** (`M6`), **Ivan Dragonovitch** is a **2-stage, 3-phase** boss with signature **Washing Machine Decoy counterplay**.

### Display & Hitbox Proportions

- **Stage 1 (`Lab Machine`, `100%` → `45%` HP)**: `~224px` display height (`0.43` hitbox ratio) — towering robed heavyweight dragging an EKG telemetry cart / glowing green IV rack behind him.
- **Stage 2 (`NO PAIN!`, `<= 45%` HP)**: `~206px` display height (`0.42` hitbox ratio) — rips off robe and steroid cables, faster movement speed (`+28%`), glowing crimson/magenta rage aura, cut eyebrow pixel detail.
- **Phases**: `normal` (`>55% HP`), `overdrive` (`55%–25% HP`), `critical` (`<=25% HP`).

---

### Stage 1: "The 2,150-PSI Lab Machine" (`100%` → `45%` HP)

1. **`haymaker_lunge` — 2,150-PSI Haymaker Lunge** _(Signature Dash)_
   - **Telegraph**: Dragonovitch plants his back foot, a crisp crimson boxing-lane corridor locks onto Pavel's bearing (`0.72s` windup), and a floating `"2,150 PSI!"` meter spikes to red.
   - **Execution**: Blistering straight-line dash punch across `~420px`. On impact or at the end of the lunge, unleashes a forward sonic-boom shockwave cone (`3` fast shockwave bolts).
   - **Counterplay Hook**: Eligible for **Whirlpool Glove Jam** stagger if it slams into a **Washing Machine Decoy**!

2. **`ring_ropes` — Soviet Boxing Ring Trap** _(Arena Control — Evolves M6's Maze)_
   - **Telegraph**: `"TOUCH GLOVES! NO RUNNING!"` (`0.75s` windup).
   - **Execution**: Drops **4 destructible Soviet Corner Turnbuckles** (`HP` scales with pressure) forming a **square boxing ring** (`~340×340px` around Pavel) connected by glowing red-white-blue **Electrified Ring Ropes**.
   - **Interaction**:
     - Touching an active rope bounces Pavel inward with minor shock damage (`12` dmg) and a loud _BOING!_ ring-rope twang — trapping him inside the ring with Dragonovitch!
     - **Escape Options**:
       1. Shoot/destroy any **Corner Turnbuckle** (which collapses the two adjacent ropes; **Lumberjack Physique** grants `+35%` per-rank wrecking damage).
       2. Detonate an **Article 5 Ambush** inside the ring for an instant **`ROPE BREACH!`** shattering all nearby turnbuckles and knocking Dragonovitch back.

3. **`steroid_barrage` — State Doping Lab Volley** _(Area Denial)_
   - **Telegraph**: Prof. Koloff yells _"INCREASE DOSAGE!"_; Dragonovitch hurls glowing neon-green **Vial Crates** and syringes along Pavel's escape vector (`4` in normal, `6` in overdrive).
   - **Execution**: Explodes into lingering **Toxic Doping Puddles** (`5.5s` duration). Invaders stepping inside turn neon-green and gain `+35%` move speed ("ROIDED MOBIKS!"), while Pavel takes light DoT and `-15%` move speed inside puddles unless cleansed by an **Article 5 Ambush** blast!

4. **`punch_shockwave` — Iron-Fist Floor Slam** _(Bullet-Heaven Ring Weave)_
   - **Telegraph**: Raises both giant red-gloved fists (`0.78s` windup) with twin concentric warning circles.
   - **Execution**: Launches two staggered expanding shockwave rings (`110px` inner / `210px` outer) plus `8` radial sweat-and-chalk bursts.

---

### Stage 2: "NO PAIN! NO PAIN!" (`<= 45%` HP)

At `45% HP`, Dragonovitch triggers a dramatic mid-fight transition:

- **Transition Banner**: `"[!] DRAGONOVITCH: 'NO PAIN!' — RIPS OFF TELEMETRY CABLES!"`
- Sparks burst off his back as the EKG machine explodes in a small non-damaging firework, revealing his shirtless, scarred heavyweight sprite.
- **Boss Bar Title** shifts from `IVAN DRAGONOVITCH (2,150 PSI)` → `[!] DRAGONOVITCH (UNWIRED)` → `[KO] DRAGONOVITCH (NO PAIN!)` below `25% HP`.

#### Stage 2 Attacks

5. **`apollo_breaker` — Corner-to-Corner Bull Rush**
   - Chains **2** (or **3** in `critical`) rapid directional haymaker dashes back-to-back with short `0.42s` pivot telegraphs, leaving burning canvas skid marks. Every dash segment is staggerable via Decoy bait!

6. **`steel_uppercut` — Heart-of-Steel Uppercut Nova**
   - Spins and fires a rotating spiral volley of giant flying red boxing-glove projectiles (`10` → `14` → `18` across phases) that bounce once if they strike an active **Ring Rope**.

7. **`sparring_rush` — Ringside Cornermen Swarm**
   - Blows a brass referee whistle, summoning a tight wedge of **OMON Riot Guards** + **2 Cossack Bears** from the arena corners while Dragonovitch closes distance.

---

## 5. Signature Counterplay: "Whirlpool Glove Jam" (`Decoy Bait`)

Every modern _Flannel Storm_ boss rewards **Flannel Stealth** skill expression (`M2` S-400 Stealth Puncture, `M4` `Decoy Drift Crash`, `M6` `Mortar Spin-Out`). Mission 7's signature trick is **`WHIRLPOOL GLOVE JAM!`**:

- **Trigger**: Bait Dragonovitch's `haymaker_lunge` or `apollo_breaker` straight through an active **Washing Machine Decoy** (or detonate an **Article 5 Ambush** directly in his dash lane).
- **Result**:
  - Dragonovitch's giant red boxing glove punches **straight through the Whirlpool drum** and gets wedged onto his fist!
  - **Stagger Window**: `2.6s` stun (`7.5s` internal cooldown), **`+65%` weakpoint damage taken**, `+40%` stealth battery refund, and an instant **Golden Eyebrow Cut** particle burst.
  - **Banner & Rocky IV Reference**: `"[KO] WHIRLPOOL GLOVE JAM! 'HE'S CUT! HE'S HUMAN!'"`
  - **Special Humor**: While staggered, his sprite shakes furiously trying to pull the spinning washing machine off his right hand (`"STUPID CZECH APPLIANCE! LET GO OF MY FIST!"`).

---

## 6. Parody Quotes & Voice Bark Table

- **Spawn**: `"I MUST BREAK YOUR FLANNEL."` / `"IVAN DRAGONOVITCH ENTERING THE RING — 2,150 PSI!"`
- **Haymaker**: `"WHATEVER HE HITS, HE DESTROYS!"` / `"2,150 PSI DIRECT TO YOUR BEARD!"`
- **Ring Trap**: `"NO ESCAPE FROM THE SOVIET RING, LUMBERJACK!"` / `"TOUCH GLOVES! FIGHT TO THE BELL!"`
- **Doping Barrage**: `"PURE STATE CHEMISTRY! ZERO SIDE EFFECTS!"` / `"MY LAB SAYS YOU ARE ALREADY DEAD!"`
- **Stage 2 Transition**: `"NO PAIN! NO PAIN! TURN OFF THE SENSORS!"`
- **Whirlpool Stagger**: `"AAARGH! MY GLOVE IS STUCK IN WHIRLPOOL!"` / `"HE'S NOT A MACHINE! HE'S CUT!"`
- **Player Enters Pilsner Rage**: `"WAIT... IS THAT CZECH LAGER?! ILLEGAL ENHANCEMENT!"`
- **Defeat**: `"IF HE BLYATS... HE BLYATS."` / `"TO THE END! DRAGONOVITCH DOWN FOR THE 10-COUNT!"`

---

## 7. Procedural Art & Web Audio Design

### 16-Bit Pixel Sprite (`EnemySpriteBuilder.ts` + `parodyPalettes.ts`)

- **Kind**: `"drago"` (`codeName: "Ivan Dragonovitch"`), `insignia: "СССР 2150"`, `primaryColor: "#dc2626"` (Soviet boxing crimson), `accentColor: "#facc15"` (gold trim & PSI readout).
- **Caricature Silhouette**:
  - Oversized blocky square jaw, razor-flat blond flattop haircut, deadpan heavy brow, huge red leather boxing gloves (`40%` of arm width!).
  - **Stage 1**: Red-and-gold satin Soviet warm-up robe + `СССР` trunks, blinking green EKG wire running to a tiny wheeled cart/backpack, glowing syringe bandolier.
  - **Stage 2 / `<50% HP` Damaged**: Robe torn off, bare muscular torso with glowing overheated chest veins, bruised cheek + split eyebrow pixel streak, dangling snapped EKG wires sparking cyan.
  - **Directional Frames**: Pre-baked `_r_0`, `_r_1`, `_l_0`, `_l_1` + `_dmg_*` frames with bob-and-weave boxing guard animation (`9 fps`), ensuring `СССР` chest text stays upright and un-mirrored.

### Web Audio (`audio.ts`)

- **Bell Cue**: Metallic FM chime _DING-DING-DING!_ on spawn, Ring Trap activation, and final KO 10-count.
- **Boss Theme Cue**: Punchy 16-bit 80s training-montage synth bassline + brassy square-wave fifths (`132 BPM`) shifting up a semitone in Stage 2 (`NO PAIN!`).
- **SFX**: Heavy leather punch _THWACK_, rubber ring-rope _BOING_, glass vial _SHATTER_, and an EKG _BEEEEP_ flatline on victory!

---

## 8. Brainstorm Variations & Optional Additions

1. **Optional New Regular Hostile — `sparring` ("Vatnik Boxer" / "Doping Sparring Dummy")**:
   - Fast footwork brawler wearing oversized red gloves and a cracked Soviet leather headgear (`SSh-68` taped underneath); weaves slightly side-to-side while closing in and dashes the last `90px` with a jab.
   - _Trade-off_: Adding 1 new regular unit keeps `M7` feeling fresh like `M6` did with `sapling`, though keeping `M7` focused purely on `ALL_REGULAR_HOSTILES` + Dragonovitch is faster to ship.
2. **Optional Arena Modifier — "Round Timer Bell" (`30s` Cycles)**:
   - Every `30s` during the boss fight, an arena bell rings for a **5-second Championship Round Surge**: spotlight beams brighten, Pavel gains `+15%` fire rate ("SECOND WIND!"), and Dragonovitch triggers one aggressive `haymaker_lunge`.
3. **Campaign Placement**:
   - **Option A (Recommended)**: Make `M7` the new **Grand Campaign Finale** (`7/7` Campaign Cleared badge, unlocking Endless Rotation with `drago` as the 6th Endless Boss).
   - **Option B**: Position `M7` as a **"BONUS CHAMPIONSHIP BOUT"** unlocked alongside `M1`–`M6` (keeps `M1`–`M6` completion count intact while rewarding players with a Rocky IV super-boss).
