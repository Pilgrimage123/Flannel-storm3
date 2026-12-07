import type { BalloonTankAttackKind, BalloonTankStage } from "../balloonTankBoss";
import type { GeneralTargetIndex, S400VariantIndex } from "../campaignBosses";
import type { MechAttackKind } from "../mechBoss";
import type { VolokovAttackKind } from "../volokovBoss";
import type { Localized } from "./types";

// ============================================================================
// M1–M3: campaignBosses.ts
// ============================================================================

export const GENERAL_COPY: Record<
  GeneralTargetIndex,
  Localized<{
    codeName: string;
    titleTag: string;
    bossBarTitle: string;
    signatureQuote: string;
    quotes: readonly string[];
  }>
> = {
  1: {
    en: {
      codeName: "MAJ. GEN. BLYATOV",
      titleTag: "ARTILLERY BUROKRAT",
      bossBarTitle: "GEN. BLYATOV [1/3] · BUROKRAT",
      signatureQuote: "STAMP FORM 27-B FOR MORTAR GRID!",
      quotes: [
        "STAMP FORM 27-B FOR MORTAR GRID!",
        "BUREAUCRATIC BARRAGE APPROVED!",
        "FIVE-YEAR PLAN DEMANDS MORE SHELLS!",
      ],
    },
    cs: {
      codeName: "GENMAJ. BLJATOV",
      titleTag: "DĚLOSTŘELECKÝ BYROKRAT",
      bossBarTitle: "GEN. BLJATOV [1/3] · BYROKRAT",
      signatureQuote: "RAZÍTKO NA FORMULÁŘ 27-B PRO MINOMETY!",
      quotes: [
        "RAZÍTKO NA FORMULÁŘ 27-B PRO MINOMETY!",
        "BYROKRATICKÁ PALBA SCHVÁLENA!",
        "PĚTILETKA ŽÁDÁ VÍCE GRANÁTŮ!",
      ],
    },
    uk: {
      codeName: "ГЕН.-МАЙОР БЛЯТОВ",
      titleTag: "АРТИЛЕРІЙСЬКИЙ БЮРОКРАТ",
      bossBarTitle: "ГЕН. БЛЯТОВ [1/3] · БЮРОКРАТ",
      signatureQuote: "ШТАМП НА ФОРМУ 27-Б ДЛЯ МІНОМЕТІВ!",
      quotes: [
        "ШТАМП НА ФОРМУ 27-Б ДЛЯ МІНОМЕТІВ!",
        "БЮРОКРАТИЧНИЙ ЗАЛП ПОГОДЖЕНО!",
        "П'ЯТИРІЧКА ВИМАГАЄ БІЛЬШЕ СНАРЯДІВ!",
      ],
    },
  },
  2: {
    en: {
      codeName: "LT. GEN. KOPEMAX",
      titleTag: "COPE-ARMOR COMMANDER",
      bossBarTitle: "GEN. KOPEMAX [2/3] · COPE-CAGE",
      signatureQuote: "DEPLOY COPE-CAGE ESCORT WALL!",
      quotes: [
        "DEPLOY COPE-CAGE ESCORT WALL!",
        "MY PARADE MEDALS ARE BULLETPROOF!",
        "HOLD THE LINE FOR MY DACHA FUND!",
      ],
    },
    cs: {
      codeName: "GENPOR. KOPEMAX",
      titleTag: "VELITEL KLECOVÉHO PANCÍŘE",
      bossBarTitle: "GEN. KOPEMAX [2/3] · KLEC",
      signatureQuote: "VYSAĎTE KLECOVOU ESKORTU!",
      quotes: [
        "VYSAĎTE KLECOVOU ESKORTU!",
        "MOJE PŘEHLÍDKOVÉ METÁLY JSOU NEPRŮSTŘELNÉ!",
        "DRŽTE LINII PRO MŮJ FOND NA DAČU!",
      ],
    },
    uk: {
      codeName: "ГЕН.-ЛЕЙТ. КОПЕМАКС",
      titleTag: "КОМАНДИР МАНГАЛ-БРОНІ",
      bossBarTitle: "ГЕН. КОПЕМАКС [2/3] · МАНГАЛ",
      signatureQuote: "РОЗГОРНУТИ МАНГАЛЬНИЙ ЕСКОРТ!",
      quotes: [
        "РОЗГОРНУТИ МАНГАЛЬНИЙ ЕСКОРТ!",
        "МОЇ ПАРАДНІ МЕДАЛІ КУЛЕНЕПРОБИВНІ!",
        "ТРИМАЙТЕ ФРОНТ ЗАРАДИ МОЄЇ ДАЧІ!",
      ],
    },
  },
  3: {
    en: {
      codeName: "COL. GEN. WASHINGOV",
      titleTag: "APPLIANCE KLEPTOCRAT",
      bossBarTitle: "GEN. WASHINGOV [3/3] · LOOTER",
      signatureQuote: "IS THAT A SAMSUNG SPIN-CYCLE?!",
      quotes: [
        "IS THAT A SAMSUNG SPIN-CYCLE?!",
        "DIBS ON THAT WASHING MACHINE!",
        "LOAD THE APPLIANCE INTO MY UAZ!",
      ],
    },
    cs: {
      codeName: "GENPLK. VAŠINGOV",
      titleTag: "KLEPTOKRAT PŘES PRAČKY",
      bossBarTitle: "GEN. VAŠINGOV [3/3] · RABOVAČ",
      signatureQuote: "TO JE SAMSUNG S ODSTŘEĎOVÁNÍM?!",
      quotes: [
        "TO JE SAMSUNG S ODSTŘEĎOVÁNÍM?!",
        "ZAMLUVENO! TA PRAČKA JE MOJE!",
        "NALOŽTE TEN SPOTŘEBIČ DO UAZU!",
      ],
    },
    uk: {
      codeName: "ГЕН.-ПОЛК. ВАШІНГОВ",
      titleTag: "КЛЕПТОКРАТ ПОБУТОВОЇ ТЕХНІКИ",
      bossBarTitle: "ГЕН. ВАШІНГОВ [3/3] · МАРОДЕР",
      signatureQuote: "ЦЕ ЩО, SAMSUNG ІЗ ВІДЖИМОМ?!",
      quotes: [
        "ЦЕ ЩО, SAMSUNG ІЗ ВІДЖИМОМ?!",
        "ЧУР МОЯ! ЦЯ ПРАЛКА МОЯ!",
        "ВАНТАЖТЕ ПРАЛКУ В МІЙ УАЗ!",
      ],
    },
  },
};

export const GENERAL_BAR_TAGS = {
  laundryKo: {
    en: "WASHINGOV [{idx}/3] [LAUNDRY KO!]",
    cs: "VAŠINGOV [{idx}/3] [PRACÍ KO!]",
    uk: "ВАШІНГОВ [{idx}/3] [ПРАЛЬНИЙ КО!]",
  },
  paradeDisgrace: {
    en: "GEN. #{idx} [PARADE DISGRACE!]",
    cs: "GEN. #{idx} [OSTUDA PŘEHLÍDKY!]",
    uk: "ГЕН. №{idx} [ГАСІБНА ГАРАНТІЯ!]",
  },
} as const;

export const S400_COPY: Record<
  S400VariantIndex,
  Localized<{ name: string; bossBarTitle: string }>
> = {
  1: {
    en: { name: "INFLATABLE S-400 #1", bossBarTitle: "S-400 DECOY [1/3] · RADAR LOCK" },
    cs: { name: "NAFUKOVACÍ S-400 #1", bossBarTitle: "MAKETA S-400 [1/3] · RADAR" },
    uk: { name: "НАДУВНА S-400 №1", bossBarTitle: "МАКЕТ S-400 [1/3] · РАДАР" },
  },
  2: {
    en: { name: "INFLATABLE S-400 #2", bossBarTitle: "S-400 DECOY [2/3] · TWIN BLOWERS" },
    cs: { name: "NAFUKOVACÍ S-400 #2", bossBarTitle: "MAKETA S-400 [2/3] · KOMPRESORY" },
    uk: { name: "НАДУВНА S-400 №2", bossBarTitle: "МАКЕТ S-400 [2/3] · КОМПРЕСОРИ" },
  },
  3: {
    en: { name: "TSAR-BALLOON S-400 #3", bossBarTitle: "TSAR-BALLOON [3/3] · OVERINFLATED" },
    cs: { name: "CAR-BALÓN S-400 #3", bossBarTitle: "CAR-BALÓN [3/3] · PŘEFUK" },
    uk: { name: "ЦАР-КУЛЬКА S-400 №3", bossBarTitle: "ЦАР-КУЛЬКА [3/3] · ПЕРЕКАЧАНА" },
  },
};

export const S400_BAR_TAGS = {
  leak: {
    en: "S-400 [{idx}/3] [PSHHHHHT! LEAK!]",
    cs: "S-400 [{idx}/3] [PŠŠŠŠT! ÚNIK!]",
    uk: "S-400 [{idx}/3] [ПШШШШТ! ВИТІК!]",
  },
  hoseSevered: {
    en: "S-400 [{idx}/3] [HOSE SEVERED!]",
    cs: "S-400 [{idx}/3] [HADICE PŘEŘÍZNUTA!]",
    uk: "S-400 [{idx}/3] [ШЛАНГ ПЕРЕБИТО!]",
  },
  blowers: {
    en: "S-400 [{idx}/3] · BLOWERS:{count}",
    cs: "S-400 [{idx}/3] · FUKARY:{count}",
    uk: "S-400 [{idx}/3] · КОМПР.:{count}",
  },
} as const;

export const PRIGOZHIN_COPY = {
  phase1Quotes: {
    en: [
      "SHOIGU! GERASIMOV! WHERE IS THE AMMO?!",
      "WE ARE MARCHING ALL THE WAY TO MOSCOW!",
      "70% OF OUR SHELLS ARE MISSING!",
      "HOT DOG CART CONVOY, ADVANCE!",
      "WHO STOLE MY TACTICAL SLEDGEHAMMER?!",
    ],
    cs: [
      "ŠOJGU! GERASIMOVE! KDE JE MUNICE?!",
      "TÁHNEME AŽ DO MOSKVY!",
      "CHYBÍ NÁM 70 % GRANÁTŮ!",
      "KOLONA STÁNKŮ S PÁRKY VPŘED!",
      "KDO MI UKRADL TAKTICKOU PALICI?!",
    ],
    uk: [
      "ШОЙГУ! ГЕРАСИМОВ! ДЕ БОЄПРИПАСИ?!",
      "МИ ЙДЕМО АЖ НА МОСКВУ!",
      "НАМ БРАКУЄ 70% СНАРЯДІВ!",
      "КОЛОНА ХОТ-ДОГІВ, УПЕРЕД!",
      "ХТО ВКРАВ МОЮ ТАКТИЧНУ КУВАЛДУ?!",
    ],
  },
  phase2Quotes: {
    en: [
      "MARCH OF JUSTICE OVERDRIVE! NO BRAKES!",
      "SHOIGUUUU! GIVE ME MY SHELL CRATES!",
      "ROSTOV HQ IS OURS! LEAP SLAM!",
      "MY CATERING CONTRACT IS TERMINATED!",
    ],
    cs: [
      "POCHOD SPRAVEDLNOSTI NA PLNO! BEZ BRZD!",
      "ŠOJGUUUU! DEJ MI BEDNY S GRANÁTY!",
      "VELITELSTVÍ V ROSTOVĚ JE NAŠE! SKOK!",
      "MOJE CATERINGOVÁ SMLOUVA KONČÍ!",
    ],
    uk: [
      "МАРШ СПРАВЕДЛИВОСТІ НА ФОРСАЖІ! БЕЗ ГАЛЬМ!",
      "ШОЙГУУУУ! ВІДДАЙ ЯЩИКИ З БК!",
      "ШТАБ У РОСТОВІ НАШ! СТРИБОК!",
      "МІЙ КЕЙТЕРИНГ-КОНТРАКТ РОЗІРВАНО!",
    ],
  },
  barJammed: {
    en: "ZOMBIE PRIGOZHIN [HAMMER JAMMED!]",
    cs: "ZOMBIE PRIGOŽIN [KLADIVO ZASEKNUTO!]",
    uk: "ЗОМБІ-ПРИГОЖИН [КУВАЛДУ ЗАКЛИНИЛО!]",
  },
  barP2: {
    en: "ZOMBIE PRIGOZHIN · MUTINY P2",
    cs: "ZOMBIE PRIGOŽIN · VZPOURA F2",
    uk: "ЗОМБІ-ПРИГОЖИН · ЗАКОЛОТ Ф2",
  },
  barP1: {
    en: "ZOMBIE PRIGOZHIN · WARLORD P1",
    cs: "ZOMBIE PRIGOŽIN · VOJEVŮDCE F1",
    uk: "ЗОМБІ-ПРИГОЖИН · ВОЄВОДА Ф1",
  },
} as const;

// ============================================================================
// M4: balloonTankBoss.ts
// ============================================================================

export const BALLOON_TANK_NAMES = {
  hype: {
    en: "SUPREME TSAR-TANK MK-9000",
    cs: "NEJVYŠŠÍ CAR-TANK MK-9000",
    uk: "ВЕРХОВНИЙ ЦАР-ТАНК MK-9000",
  },
  real: {
    en: "INFLATABLE TSAR-TANK (DOUBLE #7)",
    cs: "NAFUKOVACÍ CAR-TANK (DVOJNÍK #7)",
    uk: "НАДУВНИЙ ЦАР-ТАНК (ДВІЙНИК №7)",
  },
} as const;

export const BALLOON_TANK_HYPE_BANNERS: readonly Localized[] = [
  {
    en: "[KREMLIN BROADCAST] UNSTOPPABLE 200-TON ARMATA TSAR-TANK ENTERING SECTOR!",
    cs: "[KREMELSKÉ VYSÍLÁNÍ] NEZASTAVITELNÝ 200TUNOVÝ CAR-TANK ARMATA V SEKTORU!",
    uk: "[ЕФІР КРЕМЛЯ] НЕПЕРЕМОЖНИЙ 200-ТОННИЙ ЦАР-ТАНК АРМАТА ВХОДИТЬ У СЕКТОР!",
  },
  {
    en: "[OMEGA RADAR] MASSIVE HEAT SIGNATURE! (WAIT... IS THAT A LEAF BLOWER?!)",
    cs: "[OMEGA RADAR] OBŘÍ TEPELNÁ STOPA! (MOMENT... TO JE FUKAR NA LISTÍ?!)",
    uk: "[ОМЕГА-РАДАР] ВЕЛЕТЕНЬ-ТЕПЛОСЛІД! (СТРИВАЙТЕ... ЦЕ ПОВІТРОДУВКА?!)",
  },
  {
    en: "[!!! EPIC SUPER-BOSS IN 8s !!!] BEHOLD THE SUPREME LEADER'S INVINCIBLE TITAN!",
    cs: "[!!! EPICKÝ SUPER-BOSS ZA 8 S !!!] HLEĎTE NA NEPORAZITELNÉHO TITÁNA!",
    uk: "[!!! ЕПІЧНИЙ СУПЕРБОС ЗА 8 С !!!] ЗУСТРІЧАЙТЕ НЕЗДОЛАННОГО ТИТАНА!",
  },
];

export const BALLOON_TANK_HIT_COPY = {
  alreadySurrenderingFloater: {
    en: "WHITE FLAG!! DON'T SHOOT!!",
    cs: "BÍLÁ VLAJKA!! NESTŘÍLEJTE!!",
    uk: "БІЛИЙ ПРАПОР!! НЕ СТРІЛЯЙТЕ!!",
  },
  surrenderFloater: {
    en: "PSHHHHHHT!! WHITE FLAG!!",
    cs: "PŠŠŠŠŠT!! BÍLÁ VLAJKA!!",
    uk: "ПШШШШШТ!! БІЛИЙ ПРАПОР!!",
  },
  surrenderBanner: {
    en: "[WHITE FLAG!] BODY DOUBLE #7: 'IT'S A BALLOON! I WAS ONLY PAID 500 RUBLES FOR MORALE!'",
    cs: "[BÍLÁ VLAJKA!] DVOJNÍK #7: ‚JE TO BALÓN! DOSTAL JSEM JEN 500 RUBLŮ ZA MORÁLKU!‘",
    uk: "[БІЛИЙ ПРАПОР!] ДВІЙНИК №7: «ЦЕ КУЛЬКА! МЕНІ ЗАПЛАТИЛИ ЛИШЕ 500 РУБЛІВ ЗА БОЙОВИЙ ДУХ!»",
  },
  hit1NeedleFloater: {
    en: "NEEDLE POP!! PSHHHT!",
    cs: "PRASK JEHLOU!! PŠŠŠT!",
    uk: "ПРОКОЛ ГОЛКОЮ!! ПШШШТ!",
  },
  hit1SqueakFloater: {
    en: "SQUEAK?! RUBBER TANK!",
    cs: "KVÍK?! GUMOVÝ TANK!",
    uk: "ПИСК?! ГУМОВИЙ ТАНК!",
  },
  hit1Banner: {
    en: "[PRANK REVEALED!] WAIT A SECOND — THAT '200-TON TSAR-TANK' IS AN INFLATABLE BALLOON!",
    cs: "[NACHYTÁVKA ODHALENA!] MOMENT — TEN ‚200TUNOVÝ CAR-TANK‘ JE NAFUKOVACÍ BALÓN!",
    uk: "[РОЗІГРАШ ВИКРИТО!] ХВИЛИНКУ — ЦЕЙ «200-ТОННИЙ ЦАР-ТАНК» ЗВИЧАЙНА НАДУВНА КУЛЬКА!",
  },
  hit2Floater: {
    en: "PSHHHHT!! AIR LEAK!!",
    cs: "PŠŠŠŠT!! UNIKÁ VZDUCH!!",
    uk: "ПШШШШТ!! ВИТІК ПОВІТРЯ!!",
  },
  hit2Banner: {
    en: "[DOUBLE #7 PANICKING] 'STOP SHOOTING! THE ALIEXPRESS BLOWER IS UNPLUGGED!'",
    cs: "[DVOJNÍK #7 PANIKAŘÍ] ‚NESTŘÍLEJTE! VYPOJIL SE FUKAR Z ALIEXPRESSU!‘",
    uk: "[ДВІЙНИК №7 ПАНІКУЄ] «НЕ СТРІЛЯЙТЕ! ПОВІТРОДУВКА З ALIEXPRESS ВИМКНУЛАСЬ!»",
  },
  hit3Floater: {
    en: "SQUEEEAK!! ALMOST FLAT!!",
    cs: "PÍÍÍSK!! SKORO PLACKA!!",
    uk: "ПИИИСК!! МАЙЖЕ ПЛАСКИЙ!!",
  },
} as const;

export const BALLOON_TANK_STAGE_COPY: Record<
  BalloonTankStage,
  Localized<{ title: string; crest: string; phaseLabel: string; quotes: readonly [string, string] }>
> = {
  inflated: {
    en: {
      title: "[OMEGA] SUPREME TSAR-TANK MK-9000",
      crest: "*** OMEGA SUPER-WEAPON · 999,999 HP (CLAIMED) ***",
      phaseLabel: "PHASE I OF III (?) · INVINCIBLE KREMLIN ARMATA",
      quotes: ["FEAR MY 200-TON ARMATA!!", "NO POKING THE ARMOR!!"],
    },
    cs: {
      title: "[OMEGA] NEJVYŠŠÍ CAR-TANK MK-9000",
      crest: "*** OMEGA SUPERZBRAŇ · 999 999 HP (ÚDAJNĚ) ***",
      phaseLabel: "FÁZE I ZE III (?) · NEPORAZITELNÁ ARMATA",
      quotes: ["BOJTE SE MÉ 200TUNOVÉ ARMATY!!", "NEPÍCHAT DO PANCÍŘE!!"],
    },
    uk: {
      title: "[ОМЕГА] ВЕРХОВНИЙ ЦАР-ТАНК MK-9000",
      crest: "*** ОМЕГА-СУПЕРЗБРОЯ · 999 999 HP (ЗАЯВЛЕНО) ***",
      phaseLabel: "ФАЗА I З III (?) · НЕЗДОЛАННА АРМАТА",
      quotes: ["БІЙТЕСЬ МОЄЇ 200-ТОННОЇ АРМАТИ!!", "НЕ ТИКАЙТЕ В БРОНЮ!!"],
    },
  },
  leaking: {
    en: {
      title: "[PSHHHT!] RUBBER TANK?! (DOUBLE #7)",
      crest: "* ALIEXPRESS PVC · BODY DOUBLE #7 ('MORALE VLAD') *",
      phaseLabel: "HOLD ON... IT'S A GIANT INFLATABLE MORALE PROP!",
      quotes: ["HEY! NO SHARP OBJECTS!!", "OUCH! GRADE-A POOL PVC!!"],
    },
    cs: {
      title: "[PŠŠŠT!] GUMOVÝ TANK?! (DVOJNÍK #7)",
      crest: "* ALIEXPRESS PVC · DVOJNÍK #7 (‚MORÁLNÍ VLÁĎA‘) *",
      phaseLabel: "POČKAT... JE TO OBŘÍ NAFUKOVACÍ REKVIZITA!",
      quotes: ["HEJ! ŽÁDNÉ OSTRÉ PŘEDMĚTY!!", "AU! BAZÉNOVÉ PVC PRVNÍ JAKOSTI!!"],
    },
    uk: {
      title: "[ПШШШТ!] ГУМОВИЙ ТАНК?! (ДВІЙНИК №7)",
      crest: "* ALIEXPRESS ПВХ · ДВІЙНИК №7 («БОЙОВИЙ ВЛАД») *",
      phaseLabel: "СТРИВАЙТЕ... ЦЕ ВЕЛЕТЕНСЬКИЙ НАДУВНИЙ МУЛЯЖ!",
      quotes: ["ГЕЙ! ЖОДНИХ ГОСТРИХ ПРЕДМЕТІВ!!", "АЙ! БАСЕЙННИЙ ПВХ НАЙВИЩОГО ҐАТУНКУ!!"],
    },
  },
  sagging: {
    en: {
      title: "[AIR LEAK!] DOUBLE #7 PANICKING!",
      crest: "* RAPID DEFLATION · DUCT TAPE FAILING! *",
      phaseLabel: "AIR PRESSURE CRITICAL · DOUBLE #7 SWEATING!",
      quotes: ["MORE BLUE ISOLENTA TAPE!!", "I'M JUST DOUBLE #7!!"],
    },
    cs: {
      title: "[ÚNIK!] DVOJNÍK #7 PANIKAŘÍ!",
      crest: "* RYCHLÉ VYFUKOVÁNÍ · LEPICÍ PÁSKA SELUŽE! *",
      phaseLabel: "TLAK VZDUCHU KRITICKÝ · DVOJNÍK #7 SE POTÍ!",
      quotes: ["VÍC MODRÉ IZOLEPY!!", "JÁ JSEM JEN DVOJNÍK #7!!"],
    },
    uk: {
      title: "[ВИТІК!] ДВІЙНИК №7 ПАНІКУЄ!",
      crest: "* СТРІМКА ДЕФЛЯЦІЯ · ІЗОСТРІЧКА РВЕТЬСЯ! *",
      phaseLabel: "ТИСК КРИТИЧНИЙ · ДВІЙНИК №7 У ХОЛОДНОМУ ПОТІ!",
      quotes: ["БІЛЬШЕ СИНЬОЇ ІЗОСТРІЧКИ!!", "Я ЛИШЕ ДВІЙНИК №7!!"],
    },
  },
  surrendering: {
    en: {
      title: "[WHITE FLAG!] DOUBLE #7 SURRENDERS!",
      crest: "* WHITE FLAG RAISED · MORALE SHATTERED! *",
      phaseLabel: "COMPLETELY DEFLATED · WAVING GIANT WHITE FLAG!",
      quotes: ["WHITE FLAG!! I SURRENDER!!", "DON'T SHOOT! TAKE MY PUMP!"],
    },
    cs: {
      title: "[BÍLÁ VLAJKA!] DVOJNÍK #7 SE VZDÁVÁ!",
      crest: "* BÍLÁ VLAJKA VZTYČENA · MORÁLKA V TROSKÁCH! *",
      phaseLabel: "ÚPLNĚ VYFOUKNUTÝ · MÁVÁ OBŘÍ BÍLOU VLAJKOU!",
      quotes: ["BÍLÁ VLAJKA!! VZDÁVÁM SE!!", "NESTŘÍLEJTE! VEZMĚTE SI PUMPIČKU!"],
    },
    uk: {
      title: "[БІЛИЙ ПРАПОР!] ДВІЙНИК №7 ЗДАЄТЬСЯ!",
      crest: "* БІЛИЙ ПРАПОР ПІДНЯТО · МОРАЛЬ ЗНИЩЕНО! *",
      phaseLabel: "ПОВНІСТЮ ЗДУТИЙ · МАХАЄ ВЕЛИЧЕЗНИМ БІЛИМ ПРАПОРОМ!",
      quotes: ["БІЛИЙ ПРАПОР!! Я ЗДАЮСЬ!!", "НЕ СТРІЛЯЙТЕ! ЗАБИРАЙТЕ НАСОС!"],
    },
  },
};

export const BALLOON_TANK_ATTACK_COPY: Record<
  BalloonTankAttackKind,
  Localized<{ floaterText: string; bannerText: string }>
> = {
  morale_speech: {
    en: {
      floaterText: "MEGAPHONE PEP-TALK!",
      bannerText: "[MORALE BOOST] DOUBLE #7: 'BEHOLD OUR MIGHTY TANK, COMRADES! (DO NOT POKE IT!)'",
    },
    cs: {
      floaterText: "PROSLOV MEGÁFONEM!",
      bannerText: "[MORÁLNÍ VZPURA] DVOJNÍK #7: ‚HLEĎTE NA NÁŠ MOCNÝ TANK! (NEPÍCHEJTE DO NĚJ!)‘",
    },
    uk: {
      floaterText: "ПРОМОВА В МЕГАФОН!",
      bannerText: "[ПІДНЯТТЯ ДУХУ] ДВІЙНИК №7: «ДИВІТЬСЯ НА ПОТУЖНИЙ ТАНК! (ТІЛЬКИ НЕ ТИКАЙТЕ!)»",
    },
  },
  foam_cannon: {
    en: {
      floaterText: "CHARGING OMEGA CANNON?!",
      bannerText: "[OMEGA CANNON WINDUP?!] WATCH OUT FOR THE... FOAM NERF BALL?!",
    },
    cs: {
      floaterText: "NABÍJÍM OMEGA DĚLO?!",
      bannerText: "[NABÍJENÍ OMEGA DĚLA?!] POZOR NA... PĚNOVÝ MÍČEK?!",
    },
    uk: {
      floaterText: "ЗАРЯДЖАЮ ОМЕГА-ГАРМАТУ?!",
      bannerText: "[ОМЕГА-ГАРМАТА?!] СТЕРЕЖІТЬСЯ... ПОРОЛОНОВОЇ КУЛЬКИ?!",
    },
  },
  bouncy_parade: {
    en: {
      floaterText: "BOING! BOING!",
      bannerText: "[PARADE BOUNCE] THE 200-TON SUPER-TANK IS... BOUNCING IN THE WIND?!",
    },
    cs: {
      floaterText: "HOP! HOP!",
      bannerText: "[PŘEHLÍDKOVÝ POSKOK] 200TUNOVÝ SUPERTANK SE... HOUPÁ VE VĚTRU?!",
    },
    uk: {
      floaterText: "СТРИБ! СКОК!",
      bannerText: "[ПАРАДНИЙ ПІДСКОК] 200-ТОННИЙ СУПЕРТАНК... ПІДСТРИБУЄ НА ВІТРІ?!",
    },
  },
};

// ============================================================================
// M5: volokovBoss.ts (Keep "НУ, ПОГОДИ!" authentic)
// ============================================================================

export const VOLOKOV_QUOTES_I18N: Record<VolokovAttackKind, Localized<readonly string[]>> = {
  katyusha_barrage: {
    en: [
      "НУ, ПОГОДИ! JUST YOU WAIT! KATYUSHA, FIRE!",
      "STALIN'S ORGAN PLAYS FOR YOU, FLANNEL HARE!",
      "ROLLING KATYUSHA CARPET! НУ, ПАВЕЛ, ПОГОДИ!",
    ],
    cs: [
      "НУ, ПОГОДИ! JEN POČKEJ, ZAJÍCI! KAŤUŠA, PAL!",
      "STALINOVY VARHANY HRAJÍ PRO TEBE, ZAJÍCI!",
      "KOBERCOVÁ SALVA KAŤUŠE! НУ, ПАВЕЛ, ПОГОДИ!",
    ],
    uk: [
      "НУ, ПОГОДИ! КАТЮША, ВОГОНЬ!",
      "СТАЛІНСЬКИЙ ОРГАН ГРАЄ ДЛЯ ТЕБЕ, ЗАЙЦЮ!",
      "КИЛИМОВИЙ ЗАЛП КАТЮШІ! НУ, ПАВЕЛ, ПОГОДИ!",
    ],
  },
  blinding_smoke: {
    en: [
      "*PUFF* CHOKE ON SOVIET BELOMORKANAL SMOKE!",
      "WHERE ARE YOUR GLASSES NOW, HARE?! *COUGH*",
      "SMOKESCREEN! TRY DODGING THROUGH MY TOBACCO FOG!",
    ],
    cs: [
      "*PUFF* UDUS SE KOUŘEM Z BĚLOMORKANALU!",
      "KDE MÁŠ TEĎ BRÝLE, ZAJÍCI?! *KUCK*",
      "KOUŘOVÁ CLONA! ZATOČ V TABÁKOVÉ MLZE!",
    ],
    uk: [
      "*ПИХ* ЗАДИХНИСЬ ДИМОМ БІЛОМОРКАНАЛУ!",
      "ДЕ ТВОЇ ОКУЛЯРИ ТЕПЕР, ЗАЙЦЮ?! *КХЕ*",
      "ДИМОВА ЗАВІСА! СПРОБУЙ УХИЛИТИСЬ У ТЮТЮНОВІЙ ІМЛІ!",
    ],
  },
  wolf_dash_salvo: {
    en: [
      "6x6 KATYUSHA DRIFT! OUT OF MY WAY, HARE!",
      "FULL THROTTLE! NO HARE OUTRUNS GENERAL VOLOKOV!",
      "BEEP BEEP! SOVIET CARTOON EXPRESS COMING THROUGH!",
    ],
    cs: [
      "ŠESTIKOLOVÝ DRIFT KAŤUŠE! Z CESTY, ZAJÍCI!",
      "PLNÝ PLYN! ŽÁDNÝ ZAJÍC NEUTEČE VOLOKOVOVI!",
      "TŮTŮ! SOVĚTSKÝ KRESLENÝ EXPRES JEDE!",
    ],
    uk: [
      "ДРИФТ 6×6 КАТЮШІ! ГЕТЬ ІЗ ДОРОГИ, ЗАЙЦЮ!",
      "ПОВНИЙ ГАЗ! ЖОДЕН ЗАЄЦЬ НЕ ВТЕЧЕ ВІД ВОЛОКОВА!",
      "БІ-БІП! РАДЯНСЬКИЙ МУЛЬТЕКСПРЕС МЧИТЬ!",
    ],
  },
  nu_pogodi_hurricane: {
    en: [
      "НУ, ПОГОДИИИ!! ALL RAILS FIRE AT ONCE!",
      "360° KATYUSHA HURRICANE & DOUBLE CIGARETTE OVERDRIVE!",
      "THIS EPISODE ENDS WITH BOOM, HARE!",
    ],
    cs: [
      "НУ, ПОГОДИИИ!! VŠECHNY KOLEJNICE PALTE!",
      "360° HURIKÁN KAŤUŠE A DVOJITÁ CIGARETA!",
      "TENTO DÍL KONČÍ VÝBUCHEM, ZAJÍCI!",
    ],
    uk: [
      "НУ, ПОГОДИИИ!! УСІ НАПРЯМНІ — ВОГОНЬ!",
      "360° УРАГАН КАТЮШІ І ПОДВІЙНИЙ ЦИГАРКОВИЙ ФОРСАЖ!",
      "ЦЯ СЕРІЯ ЗАКІНЧИТЬСЯ ВИБУХОМ, ЗАЙЦЮ!",
    ],
  },
  cigar_toss: {
    en: [
      "*PUFF* CATCH MY BELOMORKANAL CIGARS, HARE!",
      "NO TRUCK? NO PROBLEM — EAT LIT TOBACCO BOMBS!",
      "SMOKING SECTION ONLY! *COUGH* НУ, ПОГОДИ!",
    ],
    cs: {
      0: "*PUFF* CHYTEJ HOŘÍCÍ BĚLOMORKANALY, ZAJÍCI!",
      1: "BEZ NÁKLAĎÁKU? NEVADÍ — ŽER TABÁKOVÉ BOMBY!",
      2: "POUZE PRO KUŘÁKY! *KUCK* НУ, ПОГОДИ!",
    } as unknown as readonly string[],
    uk: [
      "*ПИХ* ЛОВИ ЦИГАРКИ БІЛОМОРКАНАЛ, ЗАЙЦЮ!",
      "НЕМА ВАНТАЖІВКИ? ЇЖ ЗАПАЛЕНІ ТЮТЮНОВІ БОМБИ!",
      "ТІЛЬКИ ДЛЯ КУРЦІВ! *КХЕ* НУ, ПОГОДИ!",
    ],
  },
  shoulder_tube: {
    en: [
      "SHOULDER-FIRED KATYUSHA TUBE! HOLD STILL, HARE!",
      "PORTABLE STALIN'S ORGAN! THREE RAILS TO YOUR FACE!",
      "JUST YOU WAIT, HARE! DIRECT ROCKET SALVO!",
    ],
    cs: [
      "KAŤUŠA Z RAMENE! STŮJ KLIDNĚ, ZAJÍCI!",
      "PŘENOSNÉ STALINOVY VARHANY! TŘI RAKETY!",
      "JEN POČKEJ, ZAJÍCI! PŘÍMÁ SALVA!",
    ],
    uk: [
      "РУЧНА ТРУБА КАТЮШІ З ПЛЕЧА! СТІЙ РІВНО, ЗАЙЦЮ!",
      "ПОРТАТИВНИЙ ОРГАН СТАЛІНА! ТРИ РАКЕТИ В ЛОБ!",
      "НУ ПОСТРИВАЙ, ЗАЙЦЮ! ПРЯМИЙ ЗАЛП!",
    ],
  },
  wolf_pounce: {
    en: [
      "НУ, ПОГОДИИИ! WOLF POUNCE EXPRESS!",
      "I'LL CATCH YOU ON FOOT, FLANNEL HARE!",
      "GRRR! NO WASHING MACHINE CAN STOP ME!",
    ],
    cs: [
      "НУ, ПОГОДИИИ! VLČÍ SKOK EXPRES!",
      "CHYTÍM TĚ I PĚŠKY, FLANELOVÝ ZAJÍCI!",
      "GRRR! ŽÁDNÁ PRAČKA MĚ NEZASTAVÍ!",
    ],
    uk: [
      "НУ, ПОГОДИИИ! ВОВЧИЙ СТРИБОК-ЕКСПРЕС!",
      "Я ТЕБЕ І ПІШКИ НАЗДОЖЕНУ, ФЛАНЕЛЕВИЙ ЗАЙЦЮ!",
      "ГРРР! ЖОДНА ПРАЛКА МЕНЕ НЕ ЗУПИНИТЬ!",
    ],
  },
};

// Fix array type on cigar_toss.cs cleanly:
(VOLOKOV_QUOTES_I18N.cigar_toss as Record<"cs", readonly string[]>).cs = [
  "*PUFF* CHYTEJ HOŘÍCÍ BĚLOMORKANALY, ZAJÍCI!",
  "BEZ NÁKLAĎÁKU? NEVADÍ — ŽER TABÁKOVÉ BOMBY!",
  "POUZE PRO KUŘÁKY! *KUCK* НУ, ПОГОДИ!",
];

// ============================================================================
// M6: mechBoss.ts
// ============================================================================

export const MECH_COPY = {
  barEmpJam: {
    en: "MECHA-VLAD [BUNKER WI-FI JAMMED!]",
    cs: "MECHA-VLAD [BUNKROVÁ WI-FI ZARUŠENA!]",
    uk: "МЕХА-ВЛАД [БУНКЕРНИЙ WI-FI ЗАГЛУШЕНО!]",
  },
  barTableTrip: {
    en: "MECHA-VLAD [20M TABLE TRIPPED!]",
    cs: "MECHA-VLAD [20M STŮL PODRAŽEN!]",
    uk: "МЕХА-ВЛАД [20-М СТІЛ ПІДСІЧЕНО!]",
  },
  barP3: {
    en: "[NUKE] MECHA-VLAD (DOUBLE #4 P3)",
    cs: "[NUKE] MECHA-VLAD (DVOJNÍK #4 F3)",
    uk: "[ЯДЕРКА] МЕХА-ВЛАД (ДВІЙНИК №4 Ф3)",
  },
  barP2: {
    en: "[!] MECHA-VLAD (DOUBLE #4 P2)",
    cs: "[!] MECHA-VLAD (DVOJNÍK #4 F2)",
    uk: "[!] МЕХА-ВЛАД (ДВІЙНИК №4 Ф2)",
  },
  barP1: {
    en: "MECHA-VLAD MK-Z (PUTIN DOUBLE #4)",
    cs: "MECHA-VLAD MK-Z (PUTINŮV DVOJNÍK #4)",
    uk: "МЕХА-ВЛАД MK-Z (ДВІЙНИК ПУТІНА №4)",
  },
  banners: {
    mini_nuke: {
      en: "[NUKE] MINI-NUKE RED BUTTON PRESSED! EVADE YELLOW FALLOUT ZONES!",
      cs: "[NUKE] ČERVENÉ TLAČÍTKO STISKNUTO! VYHNĚTE SE ŽLUTÝM ZÓNÁM SPADU!",
      uk: "[ЯДЕРКА] ЧЕРВОНУ КНОПКУ НАТИСНУТО! УНИКАЙТЕ ЖОВТИХ ЗОН ОПАДІВ!",
    },
    table_slam: {
      en: "[!] 20-METER KREMLIN TABLE STOMP! CLEAR THE SHOCKWAVE!",
      cs: "[!] DUPNUTÍ 20M KREMELSKÝM STOLEM! Z DOSAHU VLNY!",
      uk: "[!] УДАР 20-МЕТРОВИМ КРЕМЛІВСЬКИМ СТОЛОМ! ГЕТЬ ВІД ХВИЛІ!",
    },
    rocket_salvo: {
      en: "[!] SARMAT SHOULDER ROCKET BARRAGE LOCKED!",
      cs: "[!] RAMENNÍ SALVA RAKET SARMAT ZAMĚŘENA!",
      uk: "[!] ПЛЕЧОВИЙ ЗАЛП РАКЕТ САРМАТ НАВЕДЕНО!",
    },
    vulcan_sweep: {
      en: "[!] ROTARY VULCAN LASER SWEEP!",
      cs: "[!] ROTAČNÍ LASEROVÁ VLNA VULKAN!",
      uk: "[!] РОТАЦІЙНИЙ ЛАЗЕРНИЙ ПРОМІНЬ ВУЛКАН!",
    },
    redline_nova: {
      en: "[NUKE] REACTOR TANTRUM NOVA! WEAVE THROUGH WARHEAD RING!",
      cs: "[NUKE] ZÁCHVAT REAKTORU! PROKLIČKUJ KRUHEM HLAVIC!",
      uk: "[ЯДЕРКА] ІСТЕРИКА РЕАКТОРА! ЛАВІРУЙ МІЖ БОЄГОЛОВКАМИ!",
    },
  } satisfies Record<MechAttackKind, Localized>,
  floaters: {
    mini_nuke: {
      en: "[NUKE] RED LINE! MINI-NUKES!",
      cs: "[NUKE] ČERVENÁ LINIE! MINI-NUKES!",
      uk: "[ЯДЕРКА] ЧЕРВОНА ЛІНІЯ! ЯДЕРКИ!",
    },
    table_slam: {
      en: "[!] 20M TABLE STOMP!",
      cs: "[!] 20M DUPNUTÍ STOLEM!",
      uk: "[!] 20-М УДАР СТОЛОМ!",
    },
    rocket_salvo: {
      en: "[!] SARMAT SALVO!",
      cs: "[!] SALVA SARMAT!",
      uk: "[!] ЗАЛП САРМАТ!",
    },
    vulcan_sweep: {
      en: "[!] VULCAN SPIN-UP!",
      cs: "[!] ROZTOČENÍ VULKANU!",
      uk: "[!] РОЗКРУТКА ВУЛКАНА!",
    },
    redline_nova: {
      en: "[NUKE] NUCLEAR TANTRUM!",
      cs: "[NUKE] JADERNÝ ZÁCHVAT!",
      uk: "[ЯДЕРКА] ЯДЕРНА ІСТЕРИКА!",
    },
  } satisfies Record<MechAttackKind, Localized>,
  quotes: {
    mini_nuke: {
      en: [
        "RED LINE #47 CROSSED! MINI-NUKES!",
        "REAL PUTIN ORDERED THIS FROM HIS BUNKER!",
        "DOUBLE #4 PRESSING THE RED BUTTON!",
        "SPECIAL NUCLEAR OPERATION!",
      ],
      cs: [
        "ČERVENÁ LINIE #47 PŘEKROČENA! MINI-NUKES!",
        "PRAVÝ PUTIN TO NAŘÍDIL Z BUNKRU!",
        "DVOJNÍK #4 MAČKÁ ČERVENÉ TLAČÍTKO!",
        "SPECIÁLNÍ JADERNÁ OPERACE!",
      ],
      uk: [
        "ЧЕРВОНУ ЛІНІЮ №47 ПЕРЕЙДЕНО! МІНІ-ЯДЕРКИ!",
        "СПРАВЖНІЙ ПУТІН НАКАЗАВ ЦЕ З БУНКЕРА!",
        "ДВІЙНИК №4 ТИСНЕ ЧЕРВОНУ КНОПКУ!",
        "СПЕЦІАЛЬНА ЯДЕРНА ОПЕРАЦІЯ!",
      ],
    },
    table_slam: {
      en: [
        "STAY 20 METERS FROM THE BUNKER!",
        "KREMLIN HYDRAULIC TABLE STOMP!",
        "REAL BOSS STILL LOCKED UNDERGROUND!",
      ],
      cs: [
        "DRŽTE SI ODSTUP 20 METRŮ OD BUNKRU!",
        "HYDRAULICKÉ DUPNUTÍ KREMELSKÝM STOLEM!",
        "PRAVÝ ŠÉF JE STÁLE ZAMČENÝ V PODZEMÍ!",
      ],
      uk: [
        "ТРИМАЙТЕСЬ ЗА 20 МЕТРІВ ВІД БУНКЕРА!",
        "ГІДРАВЛІЧНИЙ УДАР КРЕМЛІВСЬКИМ СТОЛОМ!",
        "СПРАВЖНІЙ БОС ДОСІ ЗАМКНЕНИЙ ПІД ЗЕМЛЕЮ!",
      ],
    },
    rocket_salvo: {
      en: [
        "SARMAT ROCKETS LOCKED!",
        "BUNKER WI-FI AT 1 BAR! FIRING ALL PODS!",
        "DOUBLE #4 DOES THE DIRTY WORK!",
      ],
      cs: [
        "RAKETY SARMAT ZAMĚŘENY!",
        "BUNKROVÁ WI-FI MÁ 1 ČÁRKU! PÁLÍM VŠE!",
        "ŠPINAVOU PRÁCI DĚLÁ DVOJNÍK #4!",
      ],
      uk: [
        "РАКЕТИ САРМАТ НАВЕДЕНО!",
        "БУНКЕРНИЙ WI-FI — 1 ПОДІЛКА! ПУСК УСІХ БЛОКІВ!",
        "БРУДНУ РОБОТУ РОБИТЬ ДВІЙНИК №4!",
      ],
    },
    vulcan_sweep: {
      en: [
        "ROTARY VULCANS SPINNING UP!",
        "PAID EXTRA RUBLES FOR FRONTLINE DUTY!",
        "UNLIMITED SOVIET BRASS!",
      ],
      cs: [
        "ROTAČNÍ KULOMETY SE ROZTÁČEJÍ!",
        "DOSTAL JSEM PŘÍPLATEK V RUBLECH ZA FRONTU!",
        "NEOMEZENÁ SOVĚTSKÁ MOSAZ!",
      ],
      uk: [
        "РОТОРНІ ГАРМАТИ РОЗКРУЧУЮТЬСЯ!",
        "ДОПЛАТИЛИ РУБЛЯМИ ЗА ФРОНТОВУ ЗМІНУ!",
        "НЕВИЧЕРПНА РАДЯНСЬКА ЛАТУНЬ!",
      ],
    },
    redline_nova: {
      en: [
        "REACTOR CRITICAL! BUNKER PHONE DEAD!",
        "FEEL DOUBLE #4'S MELTDOWN!",
        "TOO SCARED TO COME HIMSELF—SO I NUKE!",
      ],
      cs: [
        "REAKTOR KRITICKÝ! BUNKROVÝ TELEFON HLUCHÝ!",
        "OCHUTNEJ ZHROUCENÍ DVOJNÍKA #4!",
        "BÁL SE PŘIJÍT SÁM — TAK HÁŽU ATOM!",
      ],
      uk: [
        "РЕАКТОР КРИТИЧНИЙ! ТЕЛЕФОН БУНКЕРА МОВЧИТЬ!",
        "ВІДЧУЙ РОЗПЛАВЛЕННЯ ДВІЙНИКА №4!",
        "ЗЛЯКАВСЯ ПРИЙТИ САМ — ТОМУ ЯДЕРЮ Я!",
      ],
    },
  } satisfies Record<MechAttackKind, Localized<readonly string[]>>,
  idleTaunts: {
    en: [
      "REAL PUTIN WAS TOO COWARDLY TO LEAVE HIS BUNKER!",
      "I AM ONLY PUTIN DOUBLE #4! STOP SHOOTING THE GLASS!",
      "REAL BOSS WATCHING FROM 100M UNDER RUSSIA!",
      "BUNKER SIGNAL WEAK! DEPLOYING MINI-NUKES ANYWAY!",
      "BANQUET VLAD DOES NOT GET HAZARD PAY FOR THIS!",
    ],
    cs: [
      "PRAVÝ PUTIN BYL MOC ZBABĚLÝ OPUSTIT BUNKR!",
      "JSEM JEN DVOJNÍK #4! NESTŘÍLEJTE DO SKLA!",
      "PRAVÝ ŠÉF SE DÍVÁ ZE 100 M POD RUSKEM!",
      "SIGNÁL Z BUNKRU SLABÝ! STEJNĚ HÁŽU MINI-NUKES!",
      "BANKETNÍ VLÁĎA NEMÁ ZA TOHLE RIZIKOVÝ PŘÍPLATEK!",
    ],
    uk: [
      "СПРАВЖНІЙ ПУТІН ПОБОЯВСЯ ВИЙТИ З БУНКЕРА!",
      "Я ЛИШЕ ДВІЙНИК №4! НЕ СТРІЛЯЙТЕ В СКЛО!",
      "СПРАВЖНІЙ БОС ДИВИТЬСЯ ЗІ 100 М ПІД ЗЕМЛЕЮ!",
      "СИГНАЛ БУНКЕРА СЛАБКИЙ! ВСЕ ОДНО ПУСКАЮ ЯДЕРКИ!",
      "БАНКЕТНОМУ ВЛАДУ ЗА ЦЕ НЕ ДОПЛАЧУЮТЬ!",
    ],
  },
  defeatCallouts: {
    en: [
      "BODY DOUBLE #4 EJECTED! REAL PUTIN STILL COWARDING IN HIS RUSSIAN BUNKER!",
      "SILICONE MASK PEELED OFF: JUST DOUBLE #4! REAL BOSS REFUSES TO LEAVE BUNKER!",
      "DECOY #4 SCRAPPED! REAL PUTIN TOO SCARED TO STEP OUTSIDE RUSSIA!",
    ],
    cs: [
      "DVOJNÍK #4 KATAPULTOVÁN! PRAVÝ PUTIN SE DÁL KRČÍ V RUSKÉM BUNKRU!",
      "SILIKONOVÁ MASKA STRŽENA: JEN DVOJNÍK #4! PRAVÝ ŠÉF NEVYLEZE Z BUNKRU!",
      "NÁVNADA #4 SEŠROTOVÁNA! PRAVÝ PUTIN SE BOJÍ VYTÁHNOUT PATY Z RUSKA!",
    ],
    uk: [
      "ДВІЙНИКА №4 КАТАПУЛЬТОВАНО! СПРАВЖНІЙ ПУТІН ДОСІ ТРЕМТИТЬ У БУНКЕРІ!",
      "СИЛІКОНОВУ МАСКУ ЗІРВАНО: ЦЕ ЛИШЕ ДВІЙНИК №4! БОС НЕ ВИХОДИТЬ ІЗ БУНКЕРА!",
      "ПРИМАНКУ №4 РОЗБИТО! СПРАВЖНІЙ ПУТІН БОЇТЬСЯ ВИСУНУТИСЬ ІЗ РОСІЇ!",
    ],
  },
} as const;
