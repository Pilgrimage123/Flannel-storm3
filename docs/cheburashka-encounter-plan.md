# Implementation Plan: Čeburaška in an Orange Crate Encounter (`Čeburaška v bedně`)

> **Source brief:** [`public/assets/aistudio/Encounter_-__ebura_ka_1baa8255.md`](../public/assets/aistudio/Encounter_-__ebura_ka_1baa8255.md).  
> **Concept:** A punchy, humorous 5–10 second mini-encounter where General Pavel discovers and shatters an orange crate marked *"POMERANČE"*, freeing the legendary big-eared Soviet cartoon character Čeburaška—who sheds his oversized helmet, refuses to be a Russian frontline propaganda mascot, thanks Pavel, and flees to the West, leaving behind fresh tactical oranges, a morale-break shockwave, and a permanent Vanity Trophy.

---

## 1. Parody Context & Game Alignment

In the real world, Russian occupation forces notoriously attempted to co-opt the beloved Soviet cartoon icon Čeburaška as a bizarre combat mascot, plastering his image on military morale patches, checkpoints, and propaganda banners. 

In *Operation: Flannel Storm*, Čeburaška is an innocent, unwilling captive who just wanted to eat oranges and find his friend Crocodile Gena—only to end up trapped in a wooden shipping crate near the frontline wearing a dented, three-sizes-too-large Soviet SSh-68 helmet. Shattering his crate lets him defect to safety and the West, fitting the game's lighthearted satire and Pavel's diplomatic flannel aesthetic perfectly.

### Core Design Constraints (from Project Rules)
- **Zero Gameplay Interruption:** The encounter runs in live simulation time (`5–10 s`); no modal pauses, no frozen controls.
- **Zero-Allocation Hot Path:** Pre-allocated state objects for the crate, escaping sprite, and orange pickups.
- **Proactive Reward Loop:** Provides immediate in-run combat value (heals, speed, battery refund) + systemic future unlock + cosmetic vanity glory.
- **Qualitative Copy (ADR-0004):** Mission briefings mention the mysterious fruit cargo without exact timestamps or percentages.
- **Strict Typography:** All text and quotes strictly conform to the `Press Start 2P` font allowlist (ASCII + Czech/Ukrainian diacritics; no emojis).

---

## 2. Encounter Choreography (Beat-by-Beat)

```
[ Beat 1: Spawn & Knocking ] ──> [ Beat 2: Shatter & Oranges ] ──> [ Beat 3: Jump & Dialogue ] ──> [ Beat 4: Westward Run & Fear ] ──> [ Beat 5: Trophy & Buff ]
  Wooden crate with ears &         Explosion of splinters,           Arcade hop, drops helmet,        Runs west offscreen,             "Vitamin C Rush" active,
  knocking "THUMP!" SFX            5 rolling Tactical Oranges        waves paw, comic speech bubble   panics nearby enemy mobiks       Vanity Trophy recorded
```

### Beat 1: Spawn & Ambient Muffled Knocking (`0.0 s – 5.0 s`)
- **Visuals:** A weathered wooden fruit crate (`crate_oranges`, `56×48 px`, `hitRatio = 0.65`) stamped with stencil lettering **`"POMERANČE"`** (or **`"ORANGES"`** in English). Through a cracked wooden slat, two giant fuzzy brown ears peek out alongside the brim of an olive steel helmet.
- **Audio & Micro-FX:** Every `1.2 s`, the crate vibrates with a tiny dust puff and a procedural muffled knock (`synth.muffledKnock()`) accompanied by a faint squeak (`"Mmff!"`).
- **Durability:** The crate has `hp = 110 * pressure` (takes ~1.0–1.5 seconds of passive weapons fire, or an instant pop from an **Article 5 Ambush** or grenade blast).

### Beat 2: Break & Orange Scatter (`0.0 s`)
- When crate HP reaches 0:
  - Explodes in a cloud of wooden splinters (`debris` particle burst) and a satisfying wood-crack SFX (`synth.crateShatter()`).
  - Spawns **5 rolling Tactical Oranges** (`orange_fruit`, `24×24 px`) scattering outward in a bouncy radial arc (`speed = 140–190 px/s`, decaying via friction over `1.0 s`).
  - A dented olive helmet clatters to the ground (`cheburashka_helmet`, `32×24 px`), persisting as a harmless cosmetic prop before fading away.

### Beat 3: Jump, Helmet Shed & Comic Speech Bubble (`0.0 s – 2.0 s`)
- **Emergence:** Čeburaška pops out of the splinter pile with an upward arcade leap (`vy = -210 px/s`, landing after `0.45 s`).
- **Action:** Lands on his feet, shakes his head, turns toward General Pavel, and gives a friendly double paw-wave.
- **Dialogue Bubble:** A comic speech bubble pops over Čeburaška's head for `3.5 s` (rendered via `Press Start 2P` 9px font with high-contrast dark border) picking randomly from the canonical quotes:
  1. *„Díky, pane prezidente! Já se jen schoval do špatné bedny.“*  
     *(“Thanks, Mr. President! I just hid in the wrong crate.”)*
  2. *„Děkuju za záchranu! Slibuju, že už nebudu dělat maskota.“*  
     *(“Thank you for the rescue! I promise I won't be a mascot anymore.”)*
  3. *„Konečně venku! Já jsem jen hledal Genu a najednou jsem v první linii.“*  
     *(“Finally out! I was just looking for Gena and suddenly I'm on the front line.”)*
- **Petr Pavel's Response:** Displayed as a floating cyan hero banner:
  - *„V pořádku. A teď rychle do bezpečí.“* / *„Klid. Takhle velké uši patří do diplomacie, ne do zákopu.“*
  - *(“You're safe now. Quickly to safety.” / “Calm down. Ears this big belong in diplomacy, not in a trench.”)*

### Beat 4: Westward Escape & Enemy Morale Break (`2.0 s – 6.0 s`)
- **Escape Sprint:** Čeburaška turns facing left (West) and happily hops/sprints offscreen (`vx = -175 px/s`, bouncing 2-frame ear-flap run animation). Upon exiting the camera viewport, he despawns cleanly.
- **Morale Shockwave (`ČEBURAŠKA ZDRHÁ NA ZÁPAD!`):**
  - Seeing the Soviet cartoon idol flee to the West shatters the resolve of nearby regular Russian troops.
  - Triggers a localized **Flannel Fear** radial pulse (`radius = 280 px`):
    - Conscripts and mobiks within range drop weapons, stop firing, and panic for `2.2 s` (`[!] MORÁLKA NA NULE!`).
    - Panicked troops drop contraband dog tags (`+1 tag` per affected enemy).

---

## 3. Reward Structure: Fitting to Game & Multi-Tiered

To reward the player smartly across multiple layers of gameplay, the encounter delivers three synchronized rewards:

### Tier 1: Immediate In-Run Tactical Juice (Combat Value)
- **Taktické pomeranče (Tactical Oranges × 5):**
  - Picking up each orange:
    - **Instant Healing:** **`+18 HP`** direct heal (collecting all 5 restores up to **`+90 HP`**, functioning like an earned mega-medkit).
    - **Stealth Battery Refund:** **`+1.0 s` stealth battery** refill per orange.
    - **"Vitaminová diplomacie" (Vitamin C Rush Buff):** Collecting at least one orange activates an **`8.0 s` temporary combat surge**:
      - **`+15%` Movement Speed**.
      - **`+25%` Dog-Tag & Magnet Collection Radius**.
      - **Vibrant Citrus Stride Puffs:** Leaves sunny orange dust puffs behind Pavel's boots while active.

### Tier 2: Systemic Unlock — Tactical Arena Pickup (`arenaPickups.ts`)
- Rescuing Čeburaška for the first time unlocks a brand-new **Tactical Pickup**:  
  **`bedna_pomerancu` (Oranžová bedna záchrany / Crate of Tactical Oranges)**.
- Added to the Tactical Arena Pickup pool alongside *Freshly Pressed Flannel*, *Kyiv Grandma's Pickle Jar*, *Allied Tractor Keys*, and *Élysée Hotline*.
- When rolled during battle (via Tactical drop channel, `cooldown = 20 s`):
  - An airdropped orange crate thuds into the arena, providing an on-demand cache of 5 healing oranges and a localized morale-break pulse upon impact.

### Tier 3: Permanent Career Glory — Vanity Trophy (`SaveData.vanity`)
- Recorded permanently in `SaveData.vanity.trophies`:  
  **`"Zahozená helma z bedny od pomerančů"`** *(Cheburashka's Discarded Helmet from the Orange Crate)*.
- **Debrief Ceremony Card (Dog Tag Audit):**
  - Displayed on the post-mission summary screen alongside the *862 AD History Binder*, *Červené tlačítko (bez baterek)*, and *Seagal's Signed Passport*:
  - **Trophy Stats:**
    ```text
    ★ NOVÁ TROFEJ: ZAHOZENÁ HELMA Z BEDNY OD POMERANČŮ
    ÚČINEK: +100 % DĚTSKÁ NOSTALGIE · +50 % VITAMÍN C · 0 % BOJOVÝ EFEKT
    LORE: „Velké uši patří do diplomacie, ne do zákopu.
          Čeburaška bezpečně uprchl na západ a odmítl dělat maskota invaze.“
    ```

---

## 4. Spawn Rules & Placement Strategy

1. **Campaign Guaranteed Appearance:**
   - Appears guaranteed in **Mission 2 (`Radar Boneyard`)** at **`01:35`** (or **Mission 5 `Siverskyi Ford`** at **`01:40`**), positioned within `260–340 px` of the player along the forward march path.
   - Fits the lore of the Radar Boneyard / Siverskyi Ford convoy cargo.
2. **Endless Patrol & Elite Mode Replay:**
   - In Endless Patrol: rolls once per run between `01:30` and `03:00` with an **`80%` trigger probability**.
   - In Elite Mode: guarantees a crate drop as a welcome tactical breather before the final boss.
3. **Flannel Stealth Synergy:**
   - Detonating an **Article 5 Ambush** near the crate instantly shatters it without firing a bullet, granting a **`"FLANNEL CITRUS JACKPOT!"`** bonus (+2 extra oranges and instant max battery).

---

## 5. Technical Architecture & Data Models

### Pure Logic Module (`src/game/cheburashkaEncounter.ts`)
```ts
export type CheburashkaState = "dormant" | "crate" | "emerging" | "thanking" | "escaping" | "escaped";

export interface CheburashkaConfig {
  crateHp: number;
  orangeCount: number;
  orangeHealHp: number;
  batteryRefundSec: number;
  vitaminBuffDurationSec: number;
  vitaminSpeedMul: number;
  vitaminMagnetMul: number;
  moraleFearRadiusPx: number;
  moraleFearDurationSec: number;
  escapeSpeedPx: number;
}

export const CHEBURASHKA_DEFAULT_CONFIG: CheburashkaConfig = {
  crateHp: 110,
  orangeCount: 5,
  orangeHealHp: 18,
  batteryRefundSec: 1.0,
  vitaminBuffDurationSec: 8.0,
  vitaminSpeedMul: 1.15,
  vitaminMagnetMul: 1.25,
  moraleFearRadiusPx: 280,
  moraleFearDurationSec: 2.2,
  escapeSpeedPx: 175,
};

export interface OrangeDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Pure, zero-allocation radial scatter generator for 5 oranges */
export function computeOrangeScatter(cx: number, cy: number, count = 5): OrangeDrop[];

/** Deterministic hop arc calculator */
export function computeCheburashkaHopY(startY: number, elapsedSec: number): { y: number; onGround: boolean };

/** Dialogue selector respecting active locale */
export function getCheburashkaDialogue(index: number, locale: Locale): { text: string; pavelReply: string };

/** Trophy specification for VanityProfile */
export function getCheburashkaTrophy(locale: Locale): { name: string; effect: string; lore: string };
```

### Visual Assets & Procedural Rendering
1. **`crate_oranges` (`SpriteFactory.ts` / `TerrainSystem.ts`):**  
   `56×48 px` wooden slat box with dark ink outline, stenciled orange citrus emblem, two big fuzzy brown ears poking through a crack, and an askew green SSh-68 helmet.
2. **`cheburashka` (`SpriteFactory.ts`):**  
   `44×40 px` 16-bit caricature sprite with enormous round fuzzy ears, gentle cartoon eyes, orange chest bib, and 2-frame hop/waving animation.
3. **`orange_fruit` (`SpriteFactory.ts`):**  
   `20×20 px` bright circular orange with 1px dark border, glossy white specular pip, and a tiny green leaf on top.
4. **`cheburashka_helmet` (`SpriteFactory.ts`):**  
   `26×18 px` dented Soviet helmet resting on its side in the grass.

### Procedural Audio (`src/game/audio.ts`)
- `muffledKnock()`: Wood-block click with lowpass filter (`freq: 240Hz → 120Hz`).
- `crateShatter()`: Crisp wood splinter crunch + citrus splash.
- `cheburashkaThanks()`: Cheerful ascending chiptune chirp (`C5 → G5 → C6` arpeggio).
- `orangeChomp()`: Bright chime + bubble pop (`E5 → B5`).

---

## 6. Typed Localization (`en`, `cs`, `uk`)

Integrated into `src/game/i18n/gameplay.ts` and `roster.ts`:

```ts
export const CHEBURASHKA_COPY: Record<string, Localized> = {
  crateName: {
    en: "Crate of Tactical Oranges",
    cs: "Bedna taktických pomerančů",
    uk: "Ящик тактичних апельсинів",
  },
  quote1: {
    en: "Thanks, Mr. President! I just hid in the wrong crate.",
    cs: "Díky, pane prezidente! Já se jen schoval do špatné bedny.",
    uk: "Дякую, пане президенте! Я просто сховався не в той ящик.",
  },
  quote2: {
    en: "Thank you for the rescue! I promise I won't be a mascot anymore.",
    cs: "Děkuju za záchranu! Slibuju, že už nebudu dělat maskota.",
    uk: "Дякую за порятунок! Обіцяю, що більше не буду маскотом.",
  },
  quote3: {
    en: "Finally out! I was just looking for Gena and ended up on the frontline.",
    cs: "Konečně venku! Já jsem jen hledal Genu a najednou jsem v první linii.",
    uk: "Нарешті на волі! Я просто шукав Гену і раптом опинився на передовій.",
  },
  pavelReply1: {
    en: "You're safe now. Quickly to the West!",
    cs: "V pořádku. A teď rychle do bezpečí!",
    uk: "Все гаразд. А тепер швидко в безпечне місце!",
  },
  pavelReply2: {
    en: "Calm down. Ears this big belong in diplomacy, not in a trench.",
    cs: "Klid. Takhle velké uši patří do diplomacie, ne do zákopu.",
    uk: "Спокійно. Такі великі вуха пасують дипломатії, а не окопу.",
  },
  buffName: {
    en: "VITAMIN C RUSH (+15% SPEED)",
    cs: "VITAMÍNOVÁ DIPLOMACIE (+15 % RYCHLOST)",
    uk: "ВІТАМІННИЙ РИВОК (+15% ШВИДКІСТЬ)",
  },
  moraleBreak: {
    en: "CHEBURASHKA DEFECTS TO THE WEST! ENEMY MORALE SHATTERED!",
    cs: "ČEBURAŠKA ZDRHÁ NA ZÁPAD! MORÁLKA ZLOMENA!",
    uk: "ЧЕБУРАШКА ТІКАЄ НА ЗАХІД! МОРАЛЬ ЗЛАМАНА!",
  },
  trophyName: {
    en: "Discarded Helmet from the Orange Crate",
    cs: "Zahozená helma z bedny od pomerančů",
    uk: "Покинутий шолом з ящика апельсинів",
  },
  trophyEffect: {
    en: "+100% CHILDHOOD NOSTALGIA · +50% VITAMIN C · 0% COMBAT EFFECT",
    cs: "+100 % DĚTSKÁ NOSTALGIE · +50 % VITAMÍN C · 0 % BOJOVÝ EFEKT",
    uk: "+100% ДИТЯЧА НОСТАЛЬГІЯ · +50% ВІТАМІН C · 0% БОЙОВИЙ ЕФЕКТ",
  },
};
```

---

## 7. File-by-File Build Order

1. **Pure Logic & Unit Tests (`src/game/cheburashkaEncounter.ts`, `.test.ts`)**
   - Write state machine transitions, orange scatter geometry, hop formulas, and quote selectors.
   - Test every transition: crate damage → shatter → hop → speech bubble → escape → despawn.
2. **Procedural Graphics (`SpriteFactory.ts`, `devLabCatalog.ts`)**
   - Implement `crate_oranges`, `cheburashka`, `orange_fruit`, and `cheburashka_helmet`.
   - Add to `devLabCatalog.ts` under `"Pickup & Cache"` and `"Decoy & Ally"` for DevLab inspection.
3. **Simulation Wiring (`GameScene.ts`, `LootSystem.ts`, `audio.ts`)**
   - Add `cheburashkaCrate` sprite to `GameScene.ts` in M2/M5 and Endless Patrol.
   - Wire bullet/weapon collision, Article 5 Ambush instant-break hook, orange fruit drops, and "Vitamin C Rush" buff timer.
   - Add sound effects to `src/game/audio.ts`.
4. **Progression & Vanity (`save.ts`, `vanityProgression.ts`, `arenaPickups.ts`, `PostMissionLevelUp.tsx`)**
   - Record `cheburashkaRescued: true` in `SaveData`.
   - Add `bedna_pomerancu` to `arenaPickups.ts`.
   - Show the trophy in Beat 3 of Dog Tag Audit on first-time rescue.
5. **Testing & Verification**
   - Add `window.__flannel.spawnCheburashkaCrate()` and `getCheburashkaState()` probes.
   - Run full verification suite: `npm test && npm run typecheck && npm run lint && npx prettier --check . && npm run build`.
