import type { PassiveId, WeaponId } from "../types";
import type { Localized } from "./types";

export const META_DESCRIPTION: Localized = {
  en: "General Pavel's one-button flannel ambush. A 16-bit bullet heaven.",
  cs: "Jednotlačítkový flanelový přepad generála Pavla. 16bitový bullet-heaven.",
  uk: "Однокнопкова фланелева засідка генерала Павела. 16-бітний bullet-heaven.",
};

export const HERO_COPY = {
  subtitle: {
    en: "GENERAL PAVEL VS. THE INVADERS",
    cs: "GENERÁL PAVEL VS. OKUPANTI",
    uk: "ГЕНЕРАЛ ПАВЕЛ ПРОТИ ОКУПАНТІВ",
  },
} as const;

export const DEMO_MODAL_COPY = {
  dialogAria: {
    en: "Operation: Flannel Storm Demo Movie",
    cs: "Operation: Flannel Storm · Ukázkový film",
    uk: "Operation: Flannel Storm · Демо-фільм",
  },
  closeAria: {
    en: "Close demo movie (Esc)",
    cs: "Zavřít ukázkový film (Esc)",
    uk: "Закрити демо-фільм (Esc)",
  },
  closeTitle: {
    en: "Close (Esc)",
    cs: "Zavřít (Esc)",
    uk: "Закрити (Esc)",
  },
  timelineAria: {
    en: "Movie timeline",
    cs: "Časová osa filmu",
    uk: "Шкала часу фільму",
  },
  chaptersAria: {
    en: "Story chapters",
    cs: "Kapitoly příběhu",
    uk: "Розділи історії",
  },
  playPauseTitle: {
    en: "Play / Pause (Space)",
    cs: "Přehrát / Pozastavit (Mezerník)",
    uk: "Відтворити / Пауза (Пробіл)",
  },
  play: { en: "PLAY", cs: "HRÁT", uk: "ГРАТИ" },
  pause: { en: "PAUSE", cs: "PAUZA", uk: "ПАУЗА" },
  replayTitle: {
    en: "Replay from start",
    cs: "Přehrát od začátku",
    uk: "Переграти з початку",
  },
  replay: { en: "REPLAY", cs: "ZNOVU", uk: "ЗНОВУ" },
  toggleAudioTitle: {
    en: "Toggle audio (M)",
    cs: "Přepnout zvuk (M)",
    uk: "Перемкнути звук (M)",
  },
  muted: { en: "MUTED", cs: "ZTLUMENO", uk: "БЕЗ ЗВУКУ" },
  audio: { en: "AUDIO", cs: "ZVUK", uk: "ЗВУК" },
  deployCta: {
    en: "PARACHUTE & DEPLOY · M1",
    cs: "SESKOK A NASAZENÍ · M1",
    uk: "ДЕСАНТ І ВИСАДКА · M1",
  },
  armingEngine: {
    en: "ARMING ENGINE...",
    cs: "PŘIPRAVUJI MOTOR...",
    uk: "ЗАПУСК РУШІЯ...",
  },
} as const;

export const CEREMONY_COPY = {
  popPhrases: {
    en: [
      "LEVEL UP!!",
      "1UP!!",
      "+CHARM!!",
      "SO COOL!!",
      "+FOLLOWERS!!",
      "MAX BEARD!!",
      "16-BIT SWAG!",
      "ZERO DMG!!",
      "TURBO RIZZ!!",
      "FLANNEL GOD!",
    ],
    cs: [
      "LEVEL UP!!",
      "1UP!!",
      "+ŠARM!!",
      "FRAJER!!",
      "+SLEDUJÍCÍ!!",
      "MAX VOUSY!!",
      "16BIT STYL!",
      "0 % ŠKODY!!",
      "TURBO RIZZ!!",
      "BŮH FLANELU!",
    ],
    uk: [
      "LEVEL UP!!",
      "1UP!!",
      "+ШАРМ!!",
      "КРУТО!!",
      "+ПІДПИСНИКИ!!",
      "МАКС БОРОДА!!",
      "16-БІТ СТИЛЬ!",
      "0% ШКОДИ!!",
      "ТУРБО РІЗЗ!!",
      "БОГ ФЛАНЕЛІ!",
    ],
  } satisfies Localized<readonly string[]>,
  dialogAria: {
    en: "Post-Mission Dog Tag Promotion Ceremony",
    cs: "Pomisní slavnostní povýšení za psí známky",
    uk: "Післямісійна церемонія підвищення за жетони",
  },
  kicker: {
    en: "★ M{id} DOG TAG AUDIT · {mode} · {fever} ★",
    cs: "★ M{id} AUDIT ZNÁMEK · {mode} · {fever} ★",
    uk: "★ M{id} АУДИТ ЖЕТОНІВ · {mode} · {fever} ★",
  },
  modeVictory: {
    en: "VICTORY x1.5 OVERDRIVE",
    cs: "VÍTĚZSTVÍ ×1,5 OVERDRIVE",
    uk: "ПЕРЕМОГА ×1,5 ФОРСАЖ",
  },
  modeSalvage: {
    en: "FIELD SALVAGE",
    cs: "POLNÍ KOŘIST",
    uk: "ПОЛЬОВИЙ ТРОФЕЙ",
  },
  portraitAlt: {
    en: "General Pavel smiling in flannel",
    cs: "Generál Pavel usmívající se ve flanelce",
    uk: "Генерал Павел усміхається у фланелі",
  },
  emblemAlt: {
    en: "{title} pixel rank emblem",
    cs: "Pixelový odznak hodnosti {title}",
    uk: "Піксельна емблема звання {title}",
  },
  rankHeld: {
    en: "RANK HELD:",
    cs: "HODNOST DRŽENA:",
    uk: "ЗВАННЯ ЗБЕРЕЖЕНО:",
  },
  zeroEffectInline: {
    en: "· 0% COMBAT EFFECT",
    cs: "· 0 % VLIV NA BOJ",
    uk: "· 0% ВПЛИВУ НА БІЙ",
  },
  vanityLevelEyebrow: {
    en: "VANITY LEVEL · 16-BIT ODOMETER",
    cs: "MÁRNIVOSTNÍ ÚROVEŇ · 16BIT POČÍTADLO",
    uk: "РІВЕНЬ ПАФОСУ · 16-БІТ ЛІЧИЛЬНИК",
  },
  lvPrefix: { en: "LV.", cs: "ÚR.", uk: "РВ." },
  tagsCashedIn: {
    en: "TAGS CASHED IN",
    cs: "Odevzdané známky",
    uk: "ЗДАНІ ЖЕТОНИ",
  },
  lvlDelta: {
    en: "+{count} LVL",
    cs: "+{count} ÚR.",
    uk: "+{count} РВ.",
  },
  tagsProgress: {
    en: "{done}/{total} TAGS",
    cs: "{done}/{total} ZNÁMEK",
    uk: "{done}/{total} ЖЕТОНІВ",
  },
  spoilsSuffix: {
    en: " (+{count} SPOILS)",
    cs: " (+{count} KOŘIST)",
    uk: " (+{count} ТРОФЕЇ)",
  },
  xpProgressAria: {
    en: "Vanity XP progress",
    cs: "Postup marnivostních XP",
    uk: "Прогрес XP пафосу",
  },
  overdriveXp: {
    en: "OVERDRIVE XP: {cur} / {need}",
    cs: "OVERDRIVE XP: {cur} / {need}",
    uk: "ФОРСАЖ XP: {cur} / {need}",
  },
  vanityXpTotal: {
    en: "+{xp} VANITY XP TOTAL",
    cs: "+{xp} MÁRNIVOSTNÍCH XP CELKEM",
    uk: "+{xp} XP ПАФОСУ РАЗОМ",
  },
  zeroStamp: {
    en: "★ 0.00% COMBAT EFFECT ★",
    cs: "★ 0,00 % VLIV NA BOJ ★",
    uk: "★ 0,00% ВПЛИВУ НА БІЙ ★",
  },
  skipBtn: {
    en: "SKIP ANIMATION (SPACE)",
    cs: "PŘESKOČIT ANIMACI (MEZERNÍK)",
    uk: "ПРОПУСТИТИ АНІМАЦІЮ (ПРОБІЛ)",
  },
  continueDone: {
    en: "CONTINUE TO DEBRIEF (SPACE)",
    cs: "POKRAČOVAT K HLÁŠENÍ (MEZERNÍK)",
    uk: "ДАЛІ ДО ЗВІТУ (ПРОБІЛ)",
  },
  continueFastForward: {
    en: "FAST-FORWARD TO DEBRIEF",
    cs: "PŘETOČIT K HLÁŠENÍ",
    uk: "ПРИСКОРИТИ ДО ЗВІТУ",
  },
  czechPopularityLabel: {
    en: "CZECH REPUBLIC POPULARITY",
    cs: "POPULARITA V ČR",
    uk: "ПОПУЛЯРНІСТЬ У ЧЕХІЇ",
  },
  czechPopularityBadge: {
    en: "LIVE POLL · STUCK 50/50",
    cs: "ŽIVÝ PRŮZKUM · ZASEKNUTO 50/50",
    uk: "ЖИВЕ ОПИТУВАННЯ · ЗАСТРЯГЛО 50/50",
  },
  czechPopularityFlavor: {
    en: "0% DMG · ±2% MARGIN OF ERROR · FOREVER 48–52%",
    cs: "0 % POŠK. · ODCHYLKA ±2 % · NAVŽDY 48–52 %",
    uk: "0% ШКОДИ · ПОХИБКА ±2% · НАВІКИ 48–52%",
  },
  czechPopularityAlt: {
    en: "Czech Republic Popularity pixel flag icon",
    cs: "Pixelová ikona české vlajky",
    uk: "Піксельна іконка прапора Чехії",
  },
  czechPopularityMarginTag: {
    en: "±2%",
    cs: "±2 %",
    uk: "±2%",
  },
  czechPopularityBoingPop: {
    en: "*BOING!*",
    cs: "*BOING!*",
    uk: "*БОЙНГ!*",
  },
  unlockBannerArsenal: {
    en: "NEW ARSENAL UNLOCKED!",
    cs: "NOVÝ ARZENÁL ODEMČEN!",
    uk: "НОВИЙ АРСЕНАЛ РОЗБЛОКОВАНО!",
  },
  unlockBannerHostiles: {
    en: "INCOMING HOSTILE INTEL!",
    cs: "HLÁŠENÍ O NOVÝCH NEPŘÁTELÍCH!",
    uk: "ДАНІ ПРО НОВИХ ВОРОГІВ!",
  },
  unlockNextMissionTag: {
    en: "OPERATION M{id} READY",
    cs: "OPERACE M{id} PŘIPRAVENA",
    uk: "ОПЕРАЦІЯ M{id} ГОТОВА",
  },
  unlockKindWeapon: {
    en: "WEAPON",
    cs: "ZBRAŇ",
    uk: "ЗБРОЯ",
  },
  unlockKindPassive: {
    en: "PASSIVE",
    cs: "PASIV",
    uk: "ПАСИВ",
  },
  unlockKindHostile: {
    en: "HOSTILE INTEL",
    cs: "NEPŘÁTELSKÁ JEDNOTKA",
    uk: "ВОРОЖА ОДИНИЦЯ",
  },
} as const;

export const APP_UI_COPY = {
  // Toasts & Global
  audioMutedToast: {
    en: "AUDIO MUTED (M)",
    cs: "ZVUK ZTLUMEN (M)",
    uk: "ЗВУК ВИМКНЕНО (M)",
  },
  audioOnToast: {
    en: "AUDIO ON (M)",
    cs: "ZVUK ZAPNUT (M)",
    uk: "ЗВУК УВІМКНЕНО (M)",
  },
  fullscreenBlocked: {
    en: "Fullscreen is blocked in this view.",
    cs: "Celá obrazovka je v tomto zobrazení blokována.",
    uk: "Повноекранний режим заблоковано в цьому вікні.",
  },
  rotatePhone: {
    en: "ROTATE PHONE TO HORIZONTAL MODE TO DEPLOY GENERAL PAVEL",
    cs: "OTOČ TELEFON NA ŠÍŘKU PRO NASAZENÍ GENERÁLA PAVLA",
    uk: "ПОВЕРНІТЬ ТЕЛЕФОН ГОРИЗОНТАЛЬНО ДЛЯ ВИСАДКИ ГЕНЕРАЛА ПАВЕЛА",
  },
  playAnyway: {
    en: "PLAY ANYWAY",
    cs: "HRÁT I TAK",
    uk: "ГРАТИ ВСЕ ОДНО",
  },
  briefingBtn: {
    en: "BRIEFING",
    cs: "VELITELSTVÍ",
    uk: "БРИФІНГ",
  },

  // Main Menu
  heroAlt: {
    en: "General Pavel firing CZ BREN 2 behind a washing machine on the front line",
    cs: "Generál Pavel pálící z CZ BREN 2 za pračkou na frontové linii",
    uk: "Генерал Павел веде вогонь із CZ BREN 2 за пральною машиною на передовій",
  },
  campaignAria: {
    en: "Campaign missions",
    cs: "Mise kampaně",
    uk: "Місії кампанії",
  },
  campaignCleared: {
    en: "CAMPAIGN CLEARED",
    cs: "KAMPAŇ SPLNĚNA",
    uk: "КАМПАНІЮ ПРОЙДЕНО",
  },
  campaignHeader: {
    en: "CAMPAIGN",
    cs: "KAMPAŇ",
    uk: "КАМПАНІЯ",
  },
  clearedCount: {
    en: "{done}/{total} CLEARED",
    cs: "{done}/{total} SPLNĚNO",
    uk: "{done}/{total} ПРОЙДЕНО",
  },
  selectMissionAria: {
    en: "Select mission",
    cs: "Vybrat misi",
    uk: "Обрати місію",
  },
  missionHeader: {
    en: "MISSION {id} · {title}",
    cs: "MISE {id} · {title}",
    uk: "МІСІЯ {id} · {title}",
  },
  newUnitsLabel: {
    en: "NEW:",
    cs: "NOVĚ:",
    uk: "НОВЕ:",
  },
  missionLockedBadge: {
    en: "LOCKED · CLEAR M{req}",
    cs: "ZAMČENO · SPLŇ M{req}",
    uk: "ЗАБЛОКОВАНО · ПРОЙДІТЬ M{req}",
  },
  arsenalLockedBadge: {
    en: "LOCKED · CLEAR M{req}",
    cs: "ZAMČENO · SPLŇ M{req}",
    uk: "ЗАБЛОКОВАНО · ПРОЙДІТЬ M{req}",
  },
  arsenalClassifiedTitle: {
    en: "CLASSIFIED PROTOTYPE",
    cs: "TAJNÝ PROTOTYP",
    uk: "ЗАСЕКРЕЧЕНИЙ ПРОТОТИП",
  },
  arsenalLockedDesc: {
    en: "Complete Operation M{req} to unlock this item for in-run level-up drafts.",
    cs: "Dokonči operaci M{req} a odemkni tuto výbavu do výběru vylepšení.",
    uk: "Завершіть операцію M{req}, щоб розблокувати це спорядження в грі.",
  },
  spotlights: {
    volokovAlt: {
      en: "General Volokov riding the Katyusha rocket truck",
      cs: "Generál Volokov na raketometu Kaťuša",
      uk: "Генерал Волоков на реактивній вантажівці Катюша",
    },
    volokovTag1: {
      en: "★ КАТЮША ROCKET SALVOS",
      cs: "★ RAKETOVÉ SALVY КАТЮША",
      uk: "★ РАКЕТНІ ЗАЛПИ КАТЮША",
    },
    volokovTag2: {
      en: "НУ, ПОГОДИ! BLINDING SMOKE",
      cs: "НУ, ПОГОДИ! OSLEPUJÍCÍ KOUŘ",
      uk: "НУ, ПОГОДИ! ЇДКИЙ ДИМ",
    },
    babaAlt: {
      en: "Baba Yaga flying in her mortar with a forehead Z tattoo",
      cs: "Baba Jaga letící v hmoždíři s tetováním Z na čele",
      uk: "Баба Яга в летючій ступі з тату Z на лобі",
    },
    babaTag1: {
      en: "★ LIVING TREE MAZE · A5 TIMBER BREACH",
      cs: "★ ŽIVÝ LESNÍ LABYRINT · PRŮRAZ Č5",
      uk: "★ ЖИВИЙ ЛАБІРИНТ · ПРОРИВ СТ. 5",
    },
    babaTag2: {
      en: "MULTI-STAGE: FLYING MORTAR → IZBUSHKA MK-Z",
      cs: "VÍCEETAPOVÝ: LÉTAJÍCÍ HMOŽDÍŘ → IZBUŠKA MK-Z",
      uk: "БАГАТОЕТАПНИЙ: ЛЕТЮЧА СТУПА → ІЗБУШКА MK-Z",
    },
    catherineAlt: {
      en: "Catherine II the Great (CARS-BOT 3000)",
      cs: "Kateřina II. Veliká (CARS-BOT 3000)",
      uk: "Катерина II Велика (CARS-BOT 3000)",
    },
    catherineTag1: {
      en: "★ CATHERINE II THE GREAT (CARS-BOT 3000)",
      cs: "★ KATEŘINA II. VELIKÁ (CARS-BOT 3000)",
      uk: "★ КАТЕРИНА II ВЕЛИКА (CARS-BOT 3000)",
    },
    catherineTag2: {
      en: "MULTI-PHASE · FABERGÉ BOMBS · CYBER-TRACTOR",
      cs: "VÍCEFÁZOVÁ · FABERGÉHO BOMBY · KYBER-TRAKTOR",
      uk: "БАГАТОФАЗНА · БОМБИ ФАБЕРЖЕ · КІБЕР-ТРАКТОР",
    },
    kadyrovAlt: {
      en: "Col. Gen. Ramzan 'Don' Kadyrov, Traffic Light Destroyer",
      cs: "Generálplukovník Ramzan ‚Don‘ Kadyrov, Ničitel semaforů",
      uk: "Ген.-полк. Рамзан «Дон» Кадиров, Нищитель світлофорів",
    },
    kadyrovTag1: {
      en: "★ COL. GEN. RAMZAN 'DON' KADYROV · TRAFFIC LIGHT DESTROYER",
      cs: "★ GENPLK. RAMZAN ‚DON‘ KADYROV · NIČITEL SEMAFORŮ",
      uk: "★ ГЕН.-ПОЛК. РАМЗАН «ДОН» КАДИРОВ · НИЩИТЕЛЬ СВІТЛОФОРІВ",
    },
    kadyrovTag2: {
      en: "ESCALATING PHASES · CYBERTRUCK · GREEN SCREEN & ROSNEFT",
      cs: "ESKALUJÍCÍ FÁZE · CYBERTRUCK · ZELENÉ PLÁTNO & ROSNĚFŤ",
      uk: "ЕСКАЛАЦІЯ ФАЗ · CYBERTRUCK · ХРОМАКЕЙ І РОСНЄФТЬ",
    },
    balloonAlt: {
      en: "Supreme Tsar-Tank MK-9000 classified OMEGA super-weapon",
      cs: "Nejvyšší Car-Tank MK-9000 tajná superzbraň OMEGA",
      uk: "Верховний Цар-Танк MK-9000 засекречена суперзброя ОМЕГА",
    },
    balloonTag1: {
      en: "★ OMEGA BOSS: SUPREME TSAR-TANK MK-9000",
      cs: "★ OMEGA BOSS: NEJVYŠŠÍ CAR-TANK MK-9000",
      uk: "★ ОМЕГА БОС: ВЕРХОВНИЙ ЦАР-ТАНК MK-9000",
    },
    balloonTag2: {
      en: "CLASSIFIED SUPER-HEAVY ARMATA · INCOMING",
      cs: "TAJNÁ SUPERTĚŽKÁ ARMATA · PŘICHÁZÍ",
      uk: "СЕКРЕТНА НАДВАЖКА АРМАТА · НАБЛИЖАЄТЬСЯ",
    },
    vladimirAlt: {
      en: "Vladimir, Lord of the Long Table",
      cs: "Vladimír, Pán Dlouhého Stolu",
      uk: "Володимир, Володар Довгого Столу",
    },
    vladimirTag1: {
      en: "★ FINAL BOSS: VLADIMIR, LORD OF THE LONG TABLE",
      cs: "★ FINÁLNÍ BOSS: VLADIMÍR, PÁN DLOUHÉHO STOLU",
      uk: "★ ФІНАЛЬНИЙ БОС: ВОЛОДИМИР, ВОЛОДАР ДОВГОГО СТОЛУ",
    },
    vladimirTag2: {
      en: "ESCALATING PHASES · LONG TABLE · MECHA-BEAR · BUNKER & DOUBLES",
      cs: "ESKALUJÍCÍ FÁZE · DLOUHÝ STŮL · MECHA-MEDVĚD · BUNKR & DVOJNÍCI",
      uk: "ЕСКАЛАЦІЯ ФАЗ · ДОВГИЙ СТІЛ · МЕХА-ВЕДМІДЬ · БУНКЕР І ДВІЙНИКИ",
    },
    seagalAlt: {
      en: "Grandmaster Steven Seagal",
      cs: "Velmistr Steven Seagal",
      uk: "Грандмайстер Стівен Сігал",
    },
    seagalTag1: {
      en: "★ TRUE FINAL BOSS: GRANDMASTER STEVEN SEAGAL",
      cs: "★ PRAVÝ FINÁLNÍ BOSS: VELMISTR STEVEN SEAGAL",
      uk: "★ СПРАВЖНІЙ ФІНАЛЬНИЙ БОС: ГРАНДМАЙСТЕР СТІВЕН СІГАЛ",
    },
    seagalTag2: {
      en: "CHAIR-FU DOJO · NK KUNOICHI · BUNKER LASERS · PASSPORT SHIELDS",
      cs: "ŽIDLO-FU DÓDŽÓ · KLDR KUNOICHI · BUNKROVÉ LASERY · PASOVÉ ŠTÍTY",
      uk: "СТІЛЬЦЕ-ФУ ДОДЗЬО · КНДР КУНОЇЧІ · БУНКЕРНІ ЛАЗЕРИ · ПАСПОРТНІ ЩИТИ",
    },
    historianAlt: {
      en: 'Body Double #8 ("Historian Vlad")',
      cs: 'Dvojník #8 ("Historik Vlad")',
      uk: 'Двійник #8 ("Історик Влад")',
    },
    historianTag1: {
      en: "★ SUMMIT & LIVE INTERVIEW: HISTORIAN VLAD",
      cs: "★ SUMMIT & ŽIVÝ ROZHOVOR: HISTORIK VLAD",
      uk: "★ САМІТ І ПРЯМИЙ ЕФІР: ІСТОРИК ВЛАД",
    },
    historianTag2: {
      en: "MARATHON HOTLINE · COLLAPSING TOWER · HISTORY LECTURE & CART RUSH",
      cs: "MARATONSKÁ LINKA · PROPADAJÍCÍ VĚŽ · PŘEDNÁŠKA & NÁKUPNÍ VOZÍKY",
      uk: "МАРАФОНСЬКА ЛІНІЯ · ВЕЖА ОБВАЛІВ · ЛЕКЦІЯ І ВІЗКИ",
    },
  },
  deployBtn: {
    en: "DEPLOY · {code}",
    cs: "NASADIT · {code}",
    uk: "ВИСАДКА · {code}",
  },
  armingBtn: {
    en: "ARMING...",
    cs: "PŘÍPRAVA...",
    uk: "ЗАРЯДЖАННЯ...",
  },
  demoMovieBtn: {
    en: "DEMO MOVIE · AIR DROP",
    cs: "UKÁZKOVÝ FILM · VÝSADEK",
    uk: "ДЕМО-ФІЛЬМ · ДЕСАНТ",
  },
  menuBtn: { en: "MENU", cs: "MENU", uk: "МЕНЮ" },
  arsenalTitle: { en: "ARSENAL", cs: "ARZENÁL", uk: "АРСЕНАЛ" },
  arsenalSub: { en: "WEAPONS AND PASSIVES", cs: "ZBRANĚ A PASIVY", uk: "ЗБРОЯ ТА ПАСИВИ" },
  manualTitle: { en: "FIELD MANUAL", cs: "POLNÍ PŘÍRUČKA", uk: "ПОЛЬОВИЙ СТАТУТ" },
  manualSub: { en: "HOW TO PLAY", cs: "JAK HRÁT", uk: "ЯК ГРАТИ" },
  settingsTitle: { en: "SETTINGS", cs: "NASTAVENÍ", uk: "НАЛАШТУВАННЯ" },
  settingsSub: { en: "AUDIO AND FEEL", cs: "ZVUK A JAZYK", uk: "ЗВУК І МОВА" },
  quitTitle: { en: "QUIT GAME", cs: "UKONČIT HRU", uk: "ВИЙТИ З ГРИ" },
  quitSub: { en: "THE FRONT DISAGREES", cs: "FRONTA NESOUHLASÍ", uk: "ФРОНТ НЕ ПОГОДЖУЄТЬСЯ" },
  statsToggle: { en: "STATS", cs: "STATISTIKY", uk: "СТАТИСТИКА" },
  bestRun: { en: "BEST RUN", cs: "NEJLEPŠÍ ČAS", uk: "НАЙКРАЩИЙ ЧАС" },
  totalKills: { en: "TOTAL KILLS", cs: "CELKEM ZABITÍ", uk: "УСЬОГО ЗНИЩЕНО" },
  highestLevel: { en: "HIGHEST LEVEL", cs: "NEJVYŠŠÍ ÚROVEŇ", uk: "МАКС. РІВЕНЬ" },
  lvShort: { en: "LV.", cs: "ÚR.", uk: "РВ." },
  longestWave: { en: "LONGEST WAVE", cs: "NEJDELŠÍ VLNA", uk: "НАЙДОВША ХВИЛЯ" },
  waveLabel: { en: "WAVE {n}", cs: "VLNA {n}", uk: "ХВИЛЯ {n}" },
  bestCombo: { en: "BEST COMBO", cs: "NEJLEPŠÍ KOMBO", uk: "НАЙКРАЩЕ КОМБО" },
  streakLabel: { en: "{n} STREAK", cs: "{n} V ŘADĚ", uk: "{n} ПОСПІЛЬ" },
  vanityLv: { en: "VANITY LV.", cs: "MÁRNIVOST", uk: "ПАФОС РВ." },
  igFollowers: { en: "IG FOLLOWERS", cs: "SLEDUJÍCÍ IG", uk: "ПІДПИСНИКИ IG" },
  audioOff: { en: "AUDIO OFF", cs: "ZVUK VYP.", uk: "ЗВУК ВИМК." },
  audioOn: { en: "AUDIO ON", cs: "ZVUK ZAP.", uk: "ЗВУК УВІМК." },
  toggleMuteTitle: { en: "Toggle mute (M)", cs: "Ztlumit zvuk (M)", uk: "Вимкнути звук (M)" },
  slavaBtn: { en: "SLAVA UKRAINI", cs: "SLÁVA UKRAJINĚ", uk: "СЛАВА УКРАЇНІ" },
  fullscreenBtn: { en: "FULLSCREEN", cs: "CELÁ OBRAZOVKA", uk: "НА ВЕСЬ ЕКРАН" },
  quitJokeTitle: {
    en: "RETIREMENT DENIED",
    cs: "ODCHOD DO VÝSLUŽBY ZAMÍTNUT",
    uk: "ВІДСТАВКУ ВІДХИЛЕНО",
  },
  quitJokeBody: {
    en: "The washing machine is already spinning. Generals do not quit. They go flannel.",
    cs: "Pračka už odstřeďuje. Generálové se nevzdávají. Oblékají flanel.",
    uk: "Пральна машина вже крутиться. Генерали не здаються — вони вдягають фланель.",
  },
  backToBriefing: {
    en: "BACK TO BRIEFING",
    cs: "ZPĚT NA VELITELSTVÍ",
    uk: "НАЗАД ДО БРИФІНГУ",
  },

  // Arsenal
  arsenalHeading: {
    en: "ARSENAL & INVADER INTEL",
    cs: "ARZENÁL A ROZVĚDKA NEPŘÁTEL",
    uk: "АРСЕНАЛ І РОЗВІДКА ВОРОГА",
  },
  covertBadge: { en: "COVERT", cs: "KRYTÁ", uk: "СКРИТА" },
  airSupBadge: { en: "AIR SUPERIORITY", cs: "VZDUŠNÁ PŘEVAHA", uk: "ПЕРЕВАГА В НЕБІ" },
  brenLoudSpec: {
    en: "5.56×45mm NATO · 3-PRONG FLASH HIDER",
    cs: "5,56×45 mm NATO · TŘÍZUBÝ TLUMIČ PLAMENE",
    uk: "5,56×45 мм NATO · ПОЛУМ'ЯГАСНИК",
  },
  brenStealthSpec: {
    en: "QD ROTEX SUPPRESSOR · MEORED OPTIC",
    cs: "TLUMIČ QD ROTEX · KOLIMÁTOR MEORED",
    uk: "ГЛУШНИК QD ROTEX · ОПТИКА MEORED",
  },
  ghostJetSpec: {
    en: "SPECTRAL MiG-29 · SONIC BOARD CLEAR",
    cs: "PŘÍZRAČNÝ MiG-29 · NADZVUKOVÉ ČIŠTĚNÍ",
    uk: "ПРИМАРНИЙ МіГ-29 · НАДЗВУКОВА ЗАЧИСТКА",
  },
  ghostTridentSpec: {
    en: "WINGED TRIDENT · RARE FIELD DROP",
    cs: "OKŘÍDLENÝ TROJZUBEC · VZÁCNÝ NÁLEZ",
    uk: "КРИЛАТИЙ ТРИЗУБ · РІДКІСНА ЗНАХІДКА",
  },
  weaponSummary: {
    en: "Loud: {loud} Ambush: {ambush}",
    cs: "Hlasitá: {loud} Přepad: {ambush}",
    uk: "Гучний: {loud} Засідка: {ambush}",
  },
  weaponStealthSummary: {
    en: " Stealth: {stealth}",
    cs: " Maskování: {stealth}",
    uk: " Стелс: {stealth}",
  },
  rosterHeading: {
    en: "HOSTILE PARODY ROSTER",
    cs: "KATALOG NEPŘÁTELSKÝCH PARODIÍ",
    uk: "РЕЄСТР ВОРОЖИХ КАРИКАТУР",
  },
  balloonClassifiedName: {
    en: "Supreme Tsar-Tank MK-9000",
    cs: "Nejvyšší Car-Tank MK-9000",
    uk: "Верховний Цар-Танк MK-9000",
  },
  balloonClassifiedSummary: {
    en: "CLASSIFIED OMEGA INTEL: Kremlin Propaganda Command claims this unstoppable Super-Heavy Armata flagship rolls onto Red Square Parade Field in Mission 4.",
    cs: "TAJNÉ INFO OMEGA: Kremelská propaganda tvrdí, že tato neporazitelná supertěžká vlajková Armata vyjíždí na Rudé náměstí v Misi 4.",
    uk: "СЕКРЕТНО ОМЕГА: Кремлівська пропаганда заявляє, що цей непереможний надважкий флагман Армата виходить на Червону площу в Місії 4.",
  },
  closeArsenal: { en: "CLOSE ARSENAL", cs: "ZAVŘÍT ARZENÁL", uk: "ЗАКРИТИ АРСЕНАЛ" },

  // Settings
  settingsHeading: { en: "SETTINGS", cs: "NASTAVENÍ", uk: "НАЛАШТУВАННЯ" },
  languageLabel: { en: "LANGUAGE", cs: "JAZYK", uk: "МОВА" },
  unmuteBtn: { en: "UNMUTE", cs: "ZAPNOUT ZVUK", uk: "УВІМК. ЗВУК" },
  muteBtn: { en: "MUTE", cs: "ZTLUMIT", uk: "ВИМК. ЗВУК" },
  shakeOnBtn: { en: "SHAKE ON", cs: "OTŘESY ZAP.", uk: "ТРЯСКА УВІМК." },
  shakeOffBtn: { en: "SHAKE OFF", cs: "OTŘESY VYP.", uk: "ТРЯСКА ВИМК." },
  settingsNote: {
    en: "Desktop: WASD/Arrows move, Space triggers flannel ambush, P or Esc pauses, and M toggles audio. Phone: landscape only, left stick plus the flannel button.",
    cs: "Počítač: WASD/Šipky pohyb, Mezerník flanelový přepad, P nebo Esc pauza, M ztlumení. Mobil: pouze na šířku, levá páčka a flanelové tlačítko.",
    uk: "ПК: WASD/Стрілки — рух, Пробіл — фланелева засідка, P або Esc — пауза, M — звук. Телефон: горизонтально, лівий стік і кнопка фланелі.",
  },
  closeEsc: { en: "CLOSE (ESC)", cs: "ZAVŘÍT (ESC)", uk: "ЗАКРИТИ (ESC)" },

  // Field Manual
  manualHeading: { en: "FIELD MANUAL", cs: "POLNÍ PŘÍRUČKA", uk: "ПОЛЬОВИЙ СТАТУТ" },
  closeManual: { en: "CLOSE MANUAL", cs: "ZAVŘÍT PŘÍRUČKU", uk: "ЗАКРИТИ СТАТУТ" },
  manualSteps: {
    en: [
      {
        title: "1. MOVE",
        body: "WASD or arrows on a keyboard. On a phone, drag the left stick. Weapons fire on their own.",
      },
      {
        title: "2. GOING FLANNEL",
        body: "Space, or the red button. Pavel swaps his olive helmet for red flannel, drops a washing machine decoy that baits bullets and rockets, pauses combo decay, and dodges regular hits, drones, and slams (watch out for K-9 Recon Hounds and North Korean Ninjas!). Covert Weapons (suppressed CZ BREN 2 & FPV Drone Swarm) keep firing precision pick-offs in stealth without pulling decoy aggro. Loud kills actively recharge your battery; exiting triggers a snappy 0.65s rearm cooldown.",
      },
      {
        title: "3. THEY WANT THE LOOT",
        body: "Every invader sprints to the machine. Hold stealth to stack Article 5 overcharge. Bait 4+ invaders onto the decoy before detonating for a LURE JACKPOT (bonus blast damage, combo surge, and battery refund)!",
      },
      {
        title: "4. THE AMBUSH",
        body: "Press again. The machine explodes, grants brief exit invulnerability, boosts crit rate to 38%, and every weapon dumps its bonus attack. Longer stealth, bigger boom.",
      },
      {
        title: "5. DOG TAGS & PILSNER",
        body: "Walk over blue-yellow tags to level up mid-combat. Every collected dog tag also triggers Pavel's absurdly fast Post-Mission Vanity Promotion, sky-rocketing completely cosmetic stats like Manly Charm, Coolness, and Instagram Followers (0% gameplay effect). Pilsner kegs heal 25% HP, recharge 60% battery, and trigger 5.5s of +65% fire rage with 35% damage resistance. Smash roadside caches for XP bursts, kegs, and tag-magnet surges!",
      },
      {
        title: "6. CAMPAIGN MISSIONS & UNIVERSAL BOSS COUNTERPLAY",
        bodyLocked:
          "Mission 1 (Decapitation Strike): Eliminate 3 distinct Oligarch Generals (01:00 Maj. Gen. Blyatov's Red-Tape Mortar Grid, 02:00 Lt. Gen. Kopemax's Cope-Cage Sidearm Fan & Escorts, 03:00 Col. Gen. Washingov's Looter Sprint Charge — detonate Ambush for PARADE DISGRACE! or bait Washingov into your Decoy for LAUNDRY DAY KO!). Mission 2 (Balloon Buster): Pop 3 escalating Inflatable S-400 decoys at 00:55, 01:55, and 02:55 — break sweeping radar lock in Flannel Stealth, ram in stealth for a 35% puncture stagger, and sever Air-Compressor Blower hoses! Mission 3 (Zombie Warlord): Defeat 2-phase Big Zombie Prigozhin Clone at 03:30 — detonate Ambush during his hammer windup for HAMMER JAMMED! and smash Stolen Shell Crates for XP bursts! Mission 4 (Tsar-Tank Apocalypse · OMEGA FINALE): Brace for the Kremlin's ultimate apocalyptic weapon rolling onto Red Square Parade Field at 00:40 — survive the parade barrage and shatter the Supreme Tsar-Tank MK-9000!",
        bodyUnlocked:
          "Mission 1 (Decapitation Strike): Eliminate 3 distinct Oligarch Generals (Blyatov, Kopemax, Washingov) — Ambush for PARADE DISGRACE! or bait Washingov into Decoy for LAUNDRY DAY KO!. Mission 2 (Balloon Buster): Pop 3 escalating Inflatable S-400 decoys — ram in stealth for puncture stagger and sever Blower hoses! Mission 3 (Zombie Warlord): Defeat 2-phase Big Zombie Prigozhin Clone at 03:30 — Ambush during hammer windup for HAMMER JAMMED!. Mission 4 (Tsar-Tank Apocalypse): Pop Body Double #7's giant inflatable morale tank at 00:40! Mission 5 (Nu, Pogodi! Katyusha): Bait General Volokov's drift charge into your Decoy and escape cigarette smoke clouds! Mission 6 (Iron Kremlin): Scrap Body Double #4's Mecha-Vlad MK-Z at 04:00 — jam Bunker Wi-Fi or trip his 20m table stomp with Ambush, clear fallout pools, and smash Relay Pylons! Mission 7 (Baba Yaga's Labyrinth): Spin out her Flying Mortar with your Decoy, shatter Living Tree Mazes, and extinguish Izbushka MK-Z embers with Ambush! Mission 8 (Imperial Petrograd): Confront Catherine II the Great (CARS-BOT 3000) at 03:00 — jam her Crinoline Buzzsaw with your Decoy, sabotage exposed gears, and hook the Allied Cyber-Tractor! Mission 9 (TikTok Suburb): Confront Col. Gen. Ramzan 'Don' Kadyrov at 03:00 — dodge DON! brain-rot waves, punish his remotely disabled Cybertruck (+65% DPS), lure his Prada boots over curbs/mud, and expose him at the Rosneft gas station! Mission 10 (Lord of the Long Table · Final Boss): Storm the Golden Marble Hall at 03:00 — shatter Vladimir's 3 washing machines, laugh off Red Lines, lure Phase 2 Mecha-Bear into the friendly Blue-Yellow Tractor, hunt the panicking real Vladimir among 4 bunker doubles while slamming Open Windows with Article 5 Ambush, and claim his Golden Chest!",
      },
      {
        title: "7. SIX TACTICAL INVADER ROLES & FORMATIONS",
        body: "Hostiles coordinate via 6 tactical roles and formation squad rushes: Swarm & Skirmishers (Mobiks, root-hopping Birch Saplings, and splitting Matryoshkas), Troop Carriers & Mobile Cover (Bukhanka troop drops and Tsar-Mangal Barn Tanks whose frontal armor cracks from Ambush blasts), Frontline Bruisers & Shield Phalanxes (OMON Riot Shields, charging Cossack Bears, and saber-lunging Steam Cossacks), Ranged Disruptors & Force Multipliers (TikTok volleys, MT-LB laser bursts, and Field Generals), Velocity Flankers & Explosive Threats (Storm-Scooters, Golf Carts, Geran-2 Drones), and Anti-Stealth Hunters (K-9 Hounds and NK Ninjas).",
      },
      {
        title: "8. FLANNEL FEAR & STAMPEDE ROUT",
        body: "Detonating an Article 5 Ambush or destroying a tank/boss unleashes a Flannel Fear shockwave! Outer-ring infantry, scooters, golf carts, and riot police rout in terror (PANIC!), drop stolen dog tags, lower Riot Shields, take +35% rout damage, and bowl into incoming enemy formations!",
      },
      {
        title: "9. LIVING SUNFLOWERS & POCKET SEEDS",
        body: "Stand inside golden sunflower patches for Flannel Camouflage (-30% stealth battery drain, +35% loud recharge, +25% Article 5 charge rate). Article 5 Ambush kills, heavy vehicle takedowns, and every 4th loud kill sprout fresh sunflowers across the steppe!",
      },
      {
        title: "10. UKRAINIAN RALLY FLAGS & STRONGHOLDS",
        body: "All 5 sector flagpoles start flying the Russian tricolor. Hold the perimeter (or detonate Article 5 Ambush for a +55% surge) to replace each Russian flag with the Ukrainian blue-and-gold banner, bloom sunflowers, drop a Pilsner keg, trigger Flannel Fear, and gain +5% global damage. Fighting inside any liberated Rally Aura grants +25% fire rate and +15% damage!",
      },
      {
        title: "11. GHOST OF KYIV & WINGED TRIDENTS",
        body: "Draft the Ghost of Kyiv passive for periodic supersonic MiG-29 sorties (faster with Article 5 Ambushes) plus a Last Stand emergency scramble below 25% HP or against massive swarms—or grab rare glowing Winged Trident drops from supply caches and downed armor. Each pass erases hostile fire, vaporizes standard foes, chunks bosses, vacuums dog tags, leaves burning blue-gold contrails, and fuels an 8s Kyiv Morale speed & fire-rate surge!",
      },
    ],
    cs: [
      {
        title: "1. POHYB",
        body: "WASD nebo šipky na klávesnici. Na mobilu táhni levou páčku. Zbraně střílejí automaticky.",
      },
      {
        title: "2. FLANELOVÉ MASKOVÁNÍ",
        body: "Mezerník nebo červené tlačítko. Pavel vymění přilbu za červenou flanelku, shodí návnadu s pračkou, která láká střely i rakety, pozastaví úbytek komba a vyhýbá se běžným zásahům (pozor na psy K-9 a severokorejské nindži!). Kryté zbraně (CZ BREN 2 a FPV drony) pálí i ve stealthu. Hlasitá zabití dobíjejí baterii.",
      },
      {
        title: "3. CHTĚJÍ KOŘIST",
        body: "Každý okupant sprintuje k pračce. Drž stealth a nabíjej přetížení Článku 5. Nalákej 4+ nepřátel k návnadě před odpálením pro JACKPOT NÁVNADY (bonusové poškození, kombo a vrácení baterie)!",
      },
      {
        title: "4. PŘEPAD",
        body: "Stiskni znovu. Pračka vybuchne, poskytne krátkou nezranitelnost, zvedne šanci na krit na 38 % a každá zbraň spustí bonusový útok. Delší stealth = větší výbuch.",
      },
      {
        title: "5. PSÍ ZNÁMKY A PLZEŇ",
        body: "Sbírej modro-žluté známky pro postup v boji i absurdně rychlé pomisní Marnivostní povyšování (0 % vliv na boj!). Sudy Plzně léčí 25 % HP, dobijí 60 % baterie a spustí 5,5 s amoku (+65 % kadence, 35 % odolnost). Rozbíjej skrýše u cesty!",
      },
      {
        title: "6. MISE KAMPANĚ A PROTIHRA NA BOSSY",
        bodyLocked:
          "Mise 1 (Dekapitační úder): Vyřaď 3 oligarchické generály (Bljatov, Kopemax, Vašingov) — Přepad spustí OSTUDU PŘEHLÍDKY! a nalákání Vašingova na pračku KO V DEN PRANÍ!. Mise 2 (Ničitel balónů): Propíchni 3 nafukovací S-400 v 00:55, 01:55 a 02:55 — narážej ve stealthu a nič kompresory! Mise 3 (Zombie vojevůdce): Poraz dvoufázového Zombie Prigožina v 03:30 — Přepad při nápřahu zasekne jeho palici! Mise 4 (Apokalypsa Car-Tanku · OMEGA FINÁLE): Připrav se na nejmocnější kremelskou zbraň na Rudém náměstí v 00:40 — přežij přehlídku a znič Nejvyšší Car-Tank MK-9000!",
        bodyUnlocked:
          "Mise 1 (Dekapitační úder): Vyřaď 3 generály (Bljatov, Kopemax, Vašingov). Mise 2 (Ničitel balónů): Propíchni 3 nafukovací S-400 a nič kompresory. Mise 3 (Zombie vojevůdce): Poraz Prigožina v 03:30 — Přepad zasekne jeho palici! Mise 4 (Apokalypsa Car-Tanku): Praskni nafukovací balón dvojníka #7 v 00:40! Mise 5 (Nu, Pogodi! Kaťuša): Nalákej Volokovův drift do pračky! Mise 6 (Železný Kreml): Sešrotuj Mecha-Vlada MK-Z v 04:00 — zaruš bunkrovou Wi-Fi a podraz 20m stůl! Mise 7 (Labyrint Baby Jagy): Roztoč její hmoždíř o pračku a probij živý les! Mise 8 (Císařský Petrohrad): Zaseknutím cirkulárky o pračku a Kyber-Traktorem poraz Kateřinu II. (CARS-BOT 3000)! Mise 9 (TikTokové předměstí): Poraz genplk. Kadyrova — vyhni se vlnám DON!, využij vypnutý Cybertruck a najdi ho u Rosněfti! Mise 10 (Pán Dlouhého Stolu): Rozbij 3 pračky kolem stolu, nalákej Mecha-Medvěda pod Modro-žlutý traktor a dopadni pravého Vladimíra u Otevřených oken!",
      },
      {
        title: "7. ŠEST TAKTICKÝCH ROLÍ NEPŘÁTEL",
        body: "Okupanti útočí v organizovaných rolích: Roj a harcovníci (Mobici, Břízky, Matrjošky), Transportéry (Buchanky, Želví tanky), Těžkooděnci (OMON štíty, Medvědí jízda, Parní kozáci), Střelci a velitelé (TikTok, MT-LB, Generálové), Rychlí flankeři (Koloběžky, Golfové vozíky, Drony Geraň-2) a Lovci stealthu (Psi K-9 a KLDR nindžové).",
      },
      {
        title: "8. FLANELOVÝ DĚS A PANIKA",
        body: "Odpálení Přepadu Článku 5 nebo zničení tanku/bosse vyšle vlnu Flanelového děsu! Pěchota a lehká vozidla prchají v panice (PANIKA!), upouštějí známky, sklápějí štíty, berou +35 % poškození a srážejí ostatní.",
      },
      {
        title: "9. ŽIVÉ SLUNEČNICE A KAPESNÍ SEMÍNKA",
        body: "V záhonech slunečnic získáš Flanelové krytí (-30 % odběr baterie, +35 % dobíjení, +25 % nabíjení Článku 5). Zabití přepadem, těžké techniky a každé 4. hlasité zabití vysadí nové slunečnice!",
      },
      {
        title: "10. UKRAJINSKÉ VLAJKY A OPĚRNÉ BODY",
        body: "Všech 5 stožárů začíná obsazených. Udržuj perimetr (nebo odpal Přepad Článku 5 pro +55 % postup), vztyč modro-žlutou vlajku a získej +5 % poškození globálně. V auře vlajky máš +25 % kadence a +15 % poškození!",
      },
      {
        title: "11. DUCH KYJEVA A OKŘÍDLENÝ TROJZUBEC",
        body: "Pasiv Duch Kyjeva vysílá nadzvukové MiG-29 (rychleji s Přepady Článku 5) a nouzový vzlet pod 25 % HP. Každý průlet vymaže střely i řadové nepřátele, zasáhne bossy a spustí 8s Kyjevskou morálku!",
      },
    ],
    uk: [
      {
        title: "1. РУХ",
        body: "WASD або стрілки на клавіатурі. На телефоні — лівий стік. Зброя стріляє автоматично.",
      },
      {
        title: "2. ФЛАНЕЛЕВИЙ СТЕЛС",
        body: "Пробіл або червона кнопка. Павел міняє шолом на червону фланель, скидає пралку-приманку, що відволікає кулі й ракети, зупиняє спад комбо та ухиляється від звичайних ударів (стережіться K-9 і ніндзя КНДР!). Скрита зброя (CZ BREN 2 та FPV-дрони) б'є навіть у стелсі.",
      },
      {
        title: "3. ВОНИ ХОЧУТЬ ЗДОБИЧ",
        body: "Окупанти біжать до пралки. Тримай стелс, щоб накопичити заряд Статті 5. Заманіть 4+ ворогів до приманки перед підривом для ДЖЕКПОТУ ПРИМАНКИ (бонус вибуху, комбо і повернення батареї)!",
      },
      {
        title: "4. ЗАСІДКА",
        body: "Натисни ще раз. Пралка вибухає, дає коротку невразливість, піднімає шанс криту до 38%, і кожна зброя завдає бонусного удару. Довший стелс — сильніший вибух.",
      },
      {
        title: "5. ЖЕТОНИ І ПЛЬЗЕНЬ",
        body: "Збирай синьо-жовті жетони для бойових апгрейдів і шалено швидкого Післямісійного підвищення пафосу (0% впливу на бій!). Діжки Пльзеня лікують 25% HP, заряджають 60% батареї та дають 5,5 с люті (+65% швидкості вогню, 35% захисту).",
      },
      {
        title: "6. МІСІЇ КАМПАНІЇ ТА КОНТРГРА БОСІВ",
        bodyLocked:
          "Місія 1 (Удар по штабу): Знищ 3 іменних генералів (Блятов, Копемакс, Вашінгов) — Засідка дає ГАСІБНУ ГАРАНТІЮ!, а пралка проти Вашінгова — ПРАЛЬНИЙ НОКАУТ!. Місія 2 (Мисливець на кульки): Лусни 3 надувні S-400 у 00:55, 01:55, 02:55 — тарань у стелсі й трощ компресори! Місія 3 (Зомбі-воєвода): Здолай Зомбі-Пригожина на 03:30 — Засідка заклинить його кувалду! Місія 4 (Апокаліпсис Цар-Танка · ОМЕГА ФІНАЛ): Готуйся до фінальної суперзброї Кремля на Червоній площі о 00:40 — знищ Верховний Цар-Танк MK-9000!",
        bodyUnlocked:
          "Місія 1 (Удар по штабу): Знищ 3 генералів (Блятов, Копемакс, Вашінгов). Місія 2 (Мисливець на кульки): Лусни 3 надувні S-400 і трощ компресори. Місія 3 (Зомбі-воєвода): Здолай Пригожина на 03:30 — Засідка заклинить кувалду! Місія 4 (Апокаліпсис Цар-Танка): Здуй надувну кульку Двійника №7 на 00:40! Місія 5 (Ну, погоди! Катюша): Заманіть дрифт Волокова у пралку! Місія 6 (Залізний Кремль): Перетвори на брухт Меха-Влада MK-Z на 04:00 — глуши бункерний Wi-Fi! Місія 7 (Лабіринт Баби Яги): Закрути її ступу пралкою й рубай живий ліс! Місія 8 (Імперський Петроград): Застопори пилу Катерини II пралкою і лови Кібер-Трактор! Місія 9 (ТікТок-передмістя): Долай Кадирова — уникай хвиль DON!, бий відключений Cybertruck і знайди його на Роснєфті! Місія 10 (Володар Довгого Столу): Розбий 3 пралки, заманіть Меха-Ведмедя під Синьо-жовтий трактор і впіймай справжнього Володимира біля Відчинених вікон!",
      },
      {
        title: "7. ШІСТЬ ТАКТИЧНИХ РОЛЕЙ ВОРОГА",
        body: "Вороги діють у 6 ролях: Рій (мобіки, саджанці, матрьошки), Транспортери (Буханки, Танки-черепахи), Штурмовики (ОМОН-щити, ведмеді, парові козаки), Далекобійні (ТікТокери, МТ-ЛБ, генерали), Фланкери (самокати, гольф-кари, дрони «Герань-2») та Анти-стелс мисливці (пси K-9 і ніндзя КНДР).",
      },
      {
        title: "8. ФЛАНЕЛЕВИЙ ЖАХ І ТИСНЯВА",
        body: "Засідка Статті 5 або знищення танка/боса запускає хвилю Фланелевого жаху! Піхота й легка техніка тікають у паніці (ПАНІКА!), гублять жетони, опускають щити, отримують +35% шкоди й збивають сусідів.",
      },
      {
        title: "9. ЖИВІ СОНЯШНИКИ ТА НАСІННЯ",
        body: "У соняшниках діє Фланелеве маскування (-30% витрат батареї, +35% заряду, +25% накопичення Статті 5). Вбивства із засідки, важкої техніки та кожне 4-те гучне вбивство саджають нові соняшники!",
      },
      {
        title: "10. УКРАЇНСЬКІ ПРАПОРИ І УКРІПРАЙОНИ",
        body: "Усі 5 флагштоків спершу зайняті ворогом. Тримай периметр (або підірви Статтю 5 для +55%), підніми синьо-жовтий стяг і отримай +5% шкоди назавжди. В аурі прапора +25% швидкострільності й +15% шкоди!",
      },
      {
        title: "11. ПРИВИД КИЄВА І КРИЛАТІ ТРИЗУБИ",
        body: "Пасив «Привид Києва» викликає надзвукові МіГ-29 (швидше із Засідками Статті 5) та екстрений виліт при <25% HP. Кожен проліт стирає ворожі кулі й піхоту, б'є по босах і дає 8 с Бойового духу Києва!",
      },
    ],
  },

  // In-game HUD
  hudStealthMode: { en: "FLANNEL STEALTH", cs: "FLANELOVÉ MASKOVÁNÍ", uk: "ФЛАНЕЛЕВИЙ СТЕЛС" },
  hudAmbushMode: { en: "AMBUSH OVERDRIVE", cs: "PŘEPAD OVERDRIVE", uk: "ФОРСАЖ ЗАСІДКИ" },
  hudGeneralPavel: { en: "GENERAL PAVEL", cs: "GENERÁL PAVEL", uk: "ГЕНЕРАЛ ПАВЕЛ" },
  hudPortraitAlt: {
    en: "General Pavel portrait",
    cs: "Portrét generála Pavla",
    uk: "Портрет генерала Павела",
  },
  hudShield: { en: "SHIELD", cs: "ŠTÍT", uk: "ЩИТ" },
  hudEndless: { en: "ENDLESS", cs: "NEKONEČNÁ", uk: "НЕСКІНЧЕННИЙ" },
  hudWaveFull: { en: "WAVE ", cs: "VLNA ", uk: "ХВИЛЯ " },
  hudWaveShort: { en: "W", cs: "V", uk: "Х" },
  hudPatrolSurvival: { en: "PATROL SURVIVAL", cs: "HLÍDKA PŘEŽITÍ", uk: "ВИЖИВАННЯ" },
  hudBossActive: {
    general: { en: "GEN ACTIVE!", cs: "GEN AKTIVNÍ!", uk: "ГЕНЕРАЛ НА ПОЛІ!" },
    mech: { en: "MECH BOSS!", cs: "MECH BOSS!", uk: "МЕХ-БОС!" },
    volokov: { en: "★ КАТЮША!", cs: "★ КАТЮША!", uk: "★ КАТЮША!" },
    babayagaHut: { en: "★ IZBUSHKA!", cs: "★ IZBUŠKA!", uk: "★ ІЗБУШКА!" },
    babayaga: { en: "★ BABA YAGA!", cs: "★ BABA JAGA!", uk: "★ БАБА ЯГА!" },
    catherine: { en: "★ CARS-BOT!", cs: "★ CARS-BOT!", uk: "★ CARS-BOT!" },
    kadyrov: { en: "★ KADYROV!", cs: "★ KADYROV!", uk: "★ КАДИРОВ!" },
    historian_vlad: { en: "★ ON AIR!", cs: "★ ŽIVĚ!", uk: "★ В ЕФІРІ!" },
    balloonSurrender: { en: "★ SURRENDER!", cs: "★ KAPITULACE!", uk: "★ КАПІТУЛЯЦІЯ!" },
    balloon: { en: "★ TSAR-TANK!", cs: "★ CAR-TANK!", uk: "★ ЦАР-ТАНК!" },
    vladimir: { en: "★ VLADIMIR!", cs: "★ VLADIMÍR!", uk: "★ ВОЛОДИМИР!" },
    seagal: { en: "★ SEAGAL!", cs: "★ SEAGAL!", uk: "★ СІГАЛ!" },
    default: { en: "BOSS!", cs: "BOSS!", uk: "БОС!" },
  },
  hudNextBoss: { en: "NEXT BOSS", cs: "DALŠÍ BOSS", uk: "НАСТ. БОС" },
  hudNextTarget: { en: "NEXT TARGET", cs: "DALŠÍ CÍL", uk: "НАСТ. ЦІЛЬ" },
  hudNextShort: { en: "NEXT ", cs: "DALŠÍ ", uk: "ДАЛІ " },
  hudFinalTarget: { en: "FINAL TARGET", cs: "FINÁLNÍ CÍL", uk: "ФІНАЛЬНА ЦІЛЬ" },
  hudFlagsFull: { en: "FLAGS ", cs: "VLAJKY ", uk: "ПРАПОРИ " },
  hudFlagsShort: { en: "FLG ", cs: "VLJ ", uk: "ПРП " },
  hudRally: { en: "RALLY", cs: "ZÁKLADNA", uk: "РУБІЖ" },
  hudDmgSuffix: { en: "DMG", cs: "ŠKODA", uk: "ШКОДА" },
  hudRallyBuff: {
    en: "+25% ROF / +15% DMG",
    cs: "+25 % KADENCE / +15 % ŠKODA",
    uk: "+25% ТЕМП / +15% ШКОДА",
  },
  hudKills: { en: "KILLS", cs: "ZABITÍ", uk: "ЗНИЩЕНО" },
  hudBatteryFull: { en: "STEALTH BATTERY", cs: "STEALTH BATERIE", uk: "БАТАРЕЯ СТЕЛСУ" },
  hudBatteryShort: { en: "BATTERY", cs: "BATERIE", uk: "БАТАРЕЯ" },
  hudArticle5Full: { en: "ARTICLE 5", cs: "ČLÁNEK 5", uk: "СТАТТЯ 5" },
  hudArticle5Short: { en: "ART. 5", cs: "ČL. 5", uk: "СТ. 5" },
  hudMuteAria: { en: "Mute (M)", cs: "Ztlumit (M)", uk: "Вимкнути звук (M)" },
  hudUnmuteAria: { en: "Unmute (M)", cs: "Zapnout zvuk (M)", uk: "Увімкнути звук (M)" },
  hudPauseAria: { en: "Pause (P / Esc)", cs: "Pauza (P / Esc)", uk: "Пауза (P / Esc)" },
  hudResumeAria: { en: "Resume (P / Esc)", cs: "Pokračovat (P / Esc)", uk: "Продовжити (P / Esc)" },
  hudSpecOpKicker: {
    en: "★ SPECIAL OPERATION ★",
    cs: "★ SPECIÁLNÍ OPERACE ★",
    uk: "★ СПЕЦОПЕРАЦІЯ ★",
  },
  hudSpecOpDefault: { en: "LEFT: 3 DAYS", cs: "ZBÝVÁ: 3 DNY", uk: "ЛИШИЛОСЬ: 3 ДНІ" },
  hudComboLabels: {
    nuclear: { en: "NUCLEAR", cs: "JADERNÉ", uk: "ЯДЕРНЕ" },
    holy: { en: "HOLY FLANNEL", cs: "SVATÝ FLANEL", uk: "СВЯТА ФЛАНЕЛЬ" },
    unstoppable: { en: "UNSTOPPABLE", cs: "NEZASTAVITELNÝ", uk: "НЕСТРИМНИЙ" },
    rampage: { en: "RAMPAGE", cs: "BĚSNĚNÍ", uk: "ШАЛЕНСТВО" },
    streak: { en: "STREAK", cs: "SÉRIE", uk: "СЕРІЯ" },
    kills: { en: "{n} KILLS", cs: "{n} ZABITÍ", uk: "{n} ВБИВСТВ" },
  },
  hudFear: { en: "FEAR", cs: "DĚS", uk: "ЖАХ" },
  hudRouted: { en: "{n} ROUTED", cs: "{n} PRCHÁ", uk: "{n} ТІКАЮТЬ" },
  hudBrainRot: {
    en: "DON! REVERSED CTRL",
    cs: "DON! OBRÁCENÉ OVL.",
    uk: "ДОН! РЕВЕРС РУХУ",
  },
  hudSelfieFlash: {
    en: "TIKTOK SELFIE FLASH",
    cs: "TIKTOK SELFIE BLESK",
    uk: "ТІКТОК СЕЛФІ-СПАЛАХ",
  },
  hudVolokovSmoke: {
    en: "НУ, ПОГОДИ! SMOKE",
    cs: "НУ, ПОГОДИ! KOUŘ",
    uk: "НУ, ПОГОДИ! ДИМ",
  },
  hudClearsA5: { en: "{pct}% · A5 CLEARS", cs: "{pct}% · Č5 ROZPUSTÍ", uk: "{pct}% · СТ.5 РОЗВІЄ" },
  hudMaze: { en: "MAZE", cs: "LABYRINT", uk: "ЛАБІРИНТ" },
  hudMazeTrees: { en: "{n} TREES · A5", cs: "{n} STROMŮ · Č5", uk: "{n} ДЕРЕВ · СТ.5" },
  hudCyberTractor: { en: "CYBER-TRACTOR", cs: "KYBER-TRAKTOR", uk: "КІБЕР-ТРАКТОР" },
  hudBossSpd: { en: "-60% BOSS SPD", cs: "-60 % RYCHL. BOSSE", uk: "-60% ШВИДК. БОСА" },
  hudSunflower: { en: "SUNFLOWER", cs: "SLUNEČNICE", uk: "СОНЯШНИК" },
  hudSunflowerBuff: {
    en: "-30% DRAIN / +25% A5",
    cs: "-30 % ODBĚR / +25 % Č5",
    uk: "-30% БАТ. / +25% СТ.5",
  },
  hudFlag: { en: "FLAG", cs: "VLAJKA", uk: "ПРАПОР" },
  hudRage: { en: "RAGE", cs: "AMOK", uk: "ЛЮТЬ" },
  hudGhostName: { en: "GHOST OF KYIV", cs: "DUCH KYJEVA", uk: "ПРИВИД КИЄВА" },
  hudInbound: { en: "INBOUND!", cs: "PŘILÉTÁ!", uk: "ПІДЛЬОТ!" },
  hudSortieCd: {
    en: "SORTIE {sec}s",
    cs: "NÁLET {sec}s",
    uk: "ВИЛІТ {sec}с",
  },
  hudReadySuffix: { en: " · READY", cs: " · PŘIPRAVEN", uk: " · ГОТОВИЙ" },
  hudKyivMorale: { en: "KYIV MORALE", cs: "KYJEVSKÁ MORÁLKA", uk: "ДУХ КИЄВА" },

  // Boss Bar Crests & Phase Rows
  bossCrestCatherine: {
    en: "* IMPERIAL ROCOCO AUTOMATON · CARS-BOT 3000 *",
    cs: "* IMPERIÁLNÍ ROKOKOVÝ AUTOMAT · CARS-BOT 3000 *",
    uk: "* ІМПЕРСЬКИЙ РОКОКО-АВТОМАТ · CARS-BOT 3000 *",
  },
  bossCrestKadyrov: {
    en: "★ TRAFFIC LIGHT DESTROYER · RING-LIGHT LIVE STREAM (DON!) ★",
    cs: "★ NIČITEL SEMAFORŮ · RING-LIGHT LIVE STREAM (DON!) ★",
    uk: "★ НИЩИТЕЛЬ СВІТЛОФОРІВ · СТРІМ ІЗ ПІДСВІТКОЮ (ДОН!) ★",
  },
  bossCrestVladimir: {
    en: "★ GOLDEN MARBLE HALL · CAMPAIGN FINAL BOSS ★",
    cs: "★ ZLATÝ MRAMOROVÝ SÁL · FINÁLNÍ BOSS KAMPANĚ ★",
    uk: "★ ЗОЛОТА МАРМУРОВА ЗАЛА · ФІНАЛЬНИЙ БОС КАМПАНІЇ ★",
  },
  bossCrestSeagal: {
    en: "★ URAL PRESIDENTIAL BUNKER · TRUE FINAL BOSS ★",
    cs: "★ URALSKÝ PREZIDENTSKÝ BUNKR · PRAVÝ FINÁLNÍ BOSS ★",
    uk: "★ УРАЛЬСЬКИЙ ПРЕЗИДЕНТСЬКИЙ БУНКЕР · СПРАВЖНІЙ ФІНАЛЬНИЙ БОС ★",
  },
  bossCrestHistorian: {
    en: "★ KREMLIN MEDIA TOWER · LIVE BROADCAST ★",
    cs: "★ KREMELSKÁ MEDIÁLNÍ VĚŽ · ŽIVÝ PŘENOS ★",
    uk: "★ КРЕМЛІВСЬКА МЕДІАВЕЖА · ПРЯМИЙ ЕФІР ★",
  },
  historianHotlineTag: {
    en: "ALLO! CALL {s}s (-40% DMG)",
    cs: "ALLÔ! HOVOR {s}s (-40% ŠKODY)",
    uk: "АЛЛО! ДЗВІНОК {s}с (-40% ШКОДИ)",
  },
  historianWhirlpoolTag: {
    en: "WHIRLPOOL SUMMIT! +55% DMG",
    cs: "PRAČNÍ SUMMIT! +55% ŠKODY",
    uk: "ПРАЛЬНИЙ САМІТ! +55% ШКОДИ",
  },
  historianSpotlightTag: {
    en: "ON AIR · SQUINTY SPOTLIGHT",
    cs: "ŽIVĚ · ZMATENÝ REFLEKTOR",
    uk: "В ЕФІРІ · ЗБЕНТЕЖЕНИЙ ПРОЖЕКТОР",
  },
  historianCollapsingTag: {
    en: "FLOOR COLLAPSING!",
    cs: "PATRO SE PROPADA!",
    uk: "ПОВЕРХ ПРОВАЛЮЄТЬСЯ!",
  },
  bossExtraMore: {
    en: " (+{count} MORE)",
    cs: " (+{count} DALŠÍ)",
    uk: " (+{count} ЩЕ)",
  },
  vladimirRetreatTag: {
    en: "★ TACTICAL RETREAT!",
    cs: "★ TAKTICKÝ PŘESUN!",
    uk: "★ ТАКТИЧНИЙ ВІДСТУП!",
  },
  vladimirWashersTag: {
    en: "WASHER SHIELDS: {n}/3",
    cs: "PRAČKY ŠTÍT: {n}/3",
    uk: "ПРАЛКИ-ЩИТИ: {n}/3",
  },
  vladimirTractorTag: { en: "★ TRACTOR INBOUND!", cs: "★ TRAKTOR NA CESTĚ!", uk: "★ ТРАКТОР ЇДЕ!" },
  vladimirDoublesTag: { en: "DOUBLES: {n}", cs: "DVOJNÍCI: {n}", uk: "ДВІЙНИКИ: {n}" },
  vladimirWindowsTag: {
    en: "OPEN WINDOWS: {n}",
    cs: "OTEVŘENÁ OKNA: {n}",
    uk: "ВІДЧИНЕНІ ВІКНА: {n}",
  },
  vladimirStunnedTag: {
    en: "STUNNED! +55% DMG",
    cs: "OMRÁČEN! +55 % ŠKODY",
    uk: "ОГЛУШЕНО! +55% ШКОДИ",
  },
  catherineStunTag: { en: "★ STUNNED!", cs: "★ OMRÁČENA!", uk: "★ ОГЛУШЕНО!" },
  catherineGearsTag: {
    en: "★ GEARS EXPOSED — CRIT!",
    cs: "★ OZUBENÍ ODHALENO — KRIT!",
    uk: "★ ШЕСТЕРНІ ВІДКРИТО — КРИТ!",
  },
  catherineTractorTag: {
    en: "CYBER-TRACTOR -60%",
    cs: "KYBER-TRAKTOR -60 %",
    uk: "КІБЕР-ТРАКТОР -60%",
  },
  kadyrovEgoTag: {
    en: "EGO SHIELD ×{n} (1 HIT!)",
    cs: "EGO ŠTÍT ×{n} (1 ZÁSAH!)",
    uk: "ЕГО-ЩИТ ×{n} (1 УДАР!)",
  },
  kadyrovMedalsTag: {
    en: "+{n} MEDALS (+{pct}% HITBOX)",
    cs: "+{n} ŘÁDŮ (+{pct} % HITBOX)",
    uk: "+{n} МЕДАЛЕЙ (+{pct}% ХІТБОКС)",
  },
  kadyrovDisabledTag: {
    en: "REMOTELY DISABLED (+65% DPS)",
    cs: "DEAKTIVOVÁNO VÝROBCEM (+65 % DPS)",
    uk: "ВІДКЛЮЧЕНО ВИРОБНИКОМ (+65% DPS)",
  },
  kadyrovPradaTag: {
    en: "PRADA SLIP (-5% HP)",
    cs: "PRADA UKLOUZNUTÍ (-5 % HP)",
    uk: "ПІДСЛИЗНУВСЯ В PRADA (-5% HP)",
  },
  kadyrovRetreatTag: {
    en: "STRATEGIC RETREAT!",
    cs: "STRATEGICKÝ ÚSTUP!",
    uk: "СТРАТЕГІЧНИЙ ВІДСТУП!",
  },
  kadyrovHoloTag: {
    en: "GREEN SCREEN · FIND ROSNEFT!",
    cs: "ZELENÉ PLÁTNO · NAJDI ROSNĚFŤ!",
    uk: "ХРОМАКЕЙ · ШУКАЙ РОСНЄФТЬ!",
  },
  balloonSurrenderTag: {
    en: "★ WHITE FLAG SURRENDER!",
    cs: "★ BÍLÁ VLAJKA!",
    uk: "★ БІЛИЙ ПРАПОР!",
  },
  balloonDeflatingTag: {
    en: "DEFLATING! ({n} HITS)",
    cs: "VYFUKUJE SE! ({n} ZÁSAHY)",
    uk: "ЗДУВАЄТЬСЯ! ({n} ВЛУЧАНЬ)",
  },
  balloonThreatTag: { en: "OMEGA THREAT (?)", cs: "OMEGA HROZBA (?)", uk: "ОМЕГА ЗАГРОЗА (?)" },

  // Flannel button
  flannelBtnAmbush: { en: "ARTICLE 5!", cs: "ČLÁNEK 5!", uk: "СТАТТЯ 5!" },
  flannelBtnRearm: { en: "REARM {sec}s", cs: "NABÍJÍM {sec}s", uk: "ПЕРЕЗАР. {sec}с" },
  flannelBtnReady: { en: "FLANNEL", cs: "FLANEL", uk: "ФЛАНЕЛЬ" },
  spaceKey: { en: "SPACE", cs: "MEZERNÍK", uk: "ПРОБІЛ" },

  // Level Up Modal
  levelUpHeading: {
    en: "LEVEL UP - SELECT TACTICAL ARSENAL",
    cs: "POSTUP NA ÚROVEŇ - VYBER TAKTICKÝ ARZENÁL",
    uk: "НОВИЙ РІВЕНЬ — ОБЕРИ ТАКТИЧНЕ ОЗБРОЄННЯ",
  },
  rarityLegendary: { en: "OVERCLOCKED", cs: "PŘETAKTOVANÉ", uk: "РОЗІГНАНЕ" },
  rarityElite: { en: "ELITE", cs: "ELITNÍ", uk: "ЕЛІТНЕ" },
  rarityTactical: { en: "TACTICAL", cs: "TAKTICKÉ", uk: "ТАКТИЧНЕ" },
  stealthBracket: {
    en: " [Stealth: {stealth}]",
    cs: " [Maskování: {stealth}]",
    uk: " [Стелс: {stealth}]",
  },
  rerollBtn: {
    en: "TACTICAL REROLL ({n} REMAINING)",
    cs: "TAKTICKÉ PŘEHOZENÍ (ZBÝVÁ {n})",
    uk: "ТАКТИЧНИЙ РЕРОЛ (ЛИШИЛОСЬ {n})",
  },

  // Pause
  pauseHeading: { en: "HOLDING FIRE", cs: "PALBA POZASTAVENA", uk: "ВОГОНЬ ПРИПИНЕНО" },
  pauseNote: {
    en: "The front waits. WASD moves, Space triggers flannel ambush, P/Esc resumes, and M mutes.",
    cs: "Fronta čeká. WASD pohyb, Mezerník přepad, P/Esc pokračování, M ztlumení.",
    uk: "Фронт чекає. WASD — рух, Пробіл — засідка, P/Esc — далі, M — звук.",
  },
  resumeBtn: { en: "RESUME (P)", cs: "POKRAČOVAT (P)", uk: "ПРОДОВЖИТИ (P)" },
  abortBtn: { en: "ABORT TO BRIEFING", cs: "NÁVRAT NA VELITELSTVÍ", uk: "ПЕРЕРВАТИ ДО БРИФІНГУ" },

  // M4 Fake Finale & Plot Twist
  fakeVictoryBadge: {
    en: "4/4 ACT COMPLETE · SUPREME VICTORY!",
    cs: "4/4 AKT SPLNĚN · NEJVYŠŠÍ VÍTĚZSTVÍ!",
    uk: "4/4 АКТ ЗАВЕРШЕНО · АБСОЛЮТНА ПЕРЕМОГА!",
  },
  fakeVictoryTitle: {
    en: "FINAL CAMPAIGN CLEARED!",
    cs: "FINÁLNÍ KAMPAŇ DOKONČENA!",
    uk: "ФІНАЛЬНУ КАМПАНІЮ ЗАВЕРШЕНО!",
  },
  fakeVictoryBody: {
    en: 'The Kremlin\'s hyped "200-ton Armata Tsar-Tank" crumpled like an AliExpress pool toy! Clearly the entire war is over and General Pavel can finally retire in flannel glory... right?',
    cs: "Kremlem vychvalovaný ‚200tunový Car-Tank Armata‘ se složil jako nafukovací hračka z AliExpressu! Válka je zjevně u konce a generál Pavel může odejít do flanelového důchodu... že jo?",
    uk: "Розхвалений Кремлем «200-тонний Цар-Танк Армата» здувся як батут із AliExpress! Війна явно закінчена, і генерал Павел може нарешті відпочити у фланелі... правда ж?",
  },
  fakeVictoryDeflated: { en: "1 / 1 DEFLATED", cs: "1 / 1 VYFOUKNUTO", uk: "1 / 1 ЗДУТО" },
  fakeVictoryProgress: { en: "CAMPAIGN PROGRESS", cs: "POSTUP KAMPANĚ", uk: "ПРОГРЕС КАМПАНІЇ" },
  fakeVictoryCleared4: { en: "4 / 4 CLEARED", cs: "4 / 4 SPLNĚNO", uk: "4 / 4 ПРОЙДЕНО" },
  claimFakeVictoryBtn: {
    en: "CLAIM FINAL VICTORY",
    cs: "VYZVEDNOUT FINÁLNÍ VÍTĚZSTVÍ",
    uk: "ЗАБРАТИ ФІНАЛЬНУ ПЕРЕМОГУ",
  },
  plotTwistBadge: {
    en: "INTERCEPTED BUNKER TRANSMISSION · PLOT TWIST!",
    cs: "ZACHYCENÉ VYSÍLÁNÍ Z BUNKRU · ZVRAT!",
    uk: "ПЕРЕХОПЛЕННЯ З БУНКЕРА · ПОВОРОТ СЮЖЕТУ!",
  },
  plotTwistTitlePre: {
    en: "THAT WAS A $19 POOL FLOAT! ",
    cs: "TO BYLO NAFUKOVADLO ZA 400 KČ! ",
    uk: "ЦЕ БУЛА КУЛЬКА ЗА $19! ",
  },
  plotTwistTitleSpan: {
    en: "MISSIONS 5–10",
    cs: "MISE 5–10",
    uk: "МІСІЇ 5–10",
  },
  plotTwistTitlePost: {
    en: " UNLOCKED!",
    cs: " ODEMČENY!",
    uk: " ВІДКРИТО!",
  },
  plotTwistBody: {
    en: "Putin Body Double #7 waved a white flag from a PVC balloon while 6 real Kremlin bosses launched behind him! Your campaign map just expanded from 4 to 10 liberation sectors ({done}/10 CLEARED).",
    cs: "Putinův dvojník č. 7 mával bílou vlajkou z PVC balónu, zatímco za ním vyrazilo 6 skutečných kremelských bossů! Mapa kampaně se právě rozšířila ze 4 na 10 osvobozovacích sektorů ({done}/10 SPLNĚNO).",
    uk: "Двійник Путіна №7 махав білим прапором із ПВХ-кульки, поки за ним вийшли 6 справжніх кремлівських босів! Мапа кампанії розширилася з 4 до 10 секторів ({done}/10 ПРОЙДЕНО).",
  },
  nextMissionM5: { en: "NEXT MISSION (M5)", cs: "DALŠÍ MISE (M5)", uk: "НАСТУПНА МІСІЯ (M5)" },

  // Debrief & M10 Golden Chest
  rankHeroDefault: { en: "HERO OF UKRAINE", cs: "HRDINA UKRAJINY", uk: "ГЕРОЙ УКРАЇНИ" },
  rankWarriorDefault: { en: "FRONT-LINE WARRIOR", cs: "FRONTOVÝ BOJOVNÍK", uk: "ФРОНТОВИЙ БОЄЦЬ" },
  pavelDownTitle: { en: "PAVEL IS DOWN", cs: "PAVEL PADL", uk: "ПАВЕЛ УПАВ" },
  pavelDownEndlessNote: {
    en: "Mission {id} cleared — General Pavel finally fell in Endless Patrol.",
    cs: "Mise {id} splněna — generál Pavel nakonec padl v Nekonečné hlídce.",
    uk: "Місія {id} виконана — генерал Павел упав у Нескінченному патрулі.",
  },
  pavelDownNote: {
    en: "The washing machine outlasted the general. Barely.",
    cs: "Pračka přežila generála. Těsně.",
    uk: "Пральна машина пережила генерала. Ледве-ледве.",
  },
  goldenChestOpened: {
    en: "★ GOLDEN CHEST OPENED ★",
    cs: "★ ZLATÁ TRUHLA OTEVŘENA ★",
    uk: "★ ЗОЛОТА СКРИНЯ ВІДКРИТА ★",
  },
  pressRedButton: {
    en: "[ PRESS THE RED BUTTON ]",
    cs: "[ STISKNOUT ČERVENÉ TLAČÍTKO ]",
    uk: "[ НАТИСНУТИ ЧЕРВОНУ КНОПКУ ]",
  },
  batteriesMissing: {
    en: "[BATTERIES: 0/2 AA]",
    cs: "[BATERKY: 0/2 AA]",
    uk: "[БАТАРЕЙКИ: 0/2 AA]",
  },
  redButtonGagLines: {
    en: [
      "CLICK! ...NOTHING HAPPENED. (BATTERY SLOT: 0/2 AA)",
      "CLICK! STILL NOTHING. BATTERIES (2x AA) NOT INCLUDED.",
      "CLICK! +50% INTIMIDATION ACTIVATED (PURELY PSYCHOLOGICAL).",
      "CLICK! KREMLIN REPORTS: BUTTON WORKING ON SCHEDULE!",
      "CLICK! ERROR 404: DETERRENT EFFECT NOT FOUND.",
    ],
    cs: [
      "CVAK! ...NIC SE NESTALO. (SLOT NA BATERKY: 0/2 AA)",
      "CVAK! STÁLE NIC. BATERKY (2x AA) NEJSOU SOUČÁSTÍ BALENÍ.",
      "CVAK! +50 % ZASTRAŠOVÁNÍ AKTIVOVÁNO (POUZE PSYCHOLOGICKY).",
      "CVAK! KREML HLÁSÍ: TLAČÍTKO PRACUJE PODLE HARMONOGRAMU!",
      "CVAK! CHYBA 404: ODSTRAŠUJÍCÍ EFEKT NENALEZEN.",
    ],
    uk: [
      "КЛАЦ! ...НІЧОГО НЕ СТАЛОСЯ. (СЛОТ БАТАРЕЙОК: 0/2 AA)",
      "КЛАЦ! ДОСІ НІЧОГО. БАТАРЕЙКИ (2×AA) НЕ ВХОДЯТЬ ДО КОМПЛЕКТУ.",
      "КЛАЦ! +50% ЗАЛЯКУВАННЯ АКТИВОВАНО (СУТО ПСИХОЛОГІЧНО).",
      "КЛАЦ! КРЕМЛЬ ПОВІДОМЛЯЄ: КНОПКА ПРАЦЮЄ ЗА ГРАФІКОМ!",
      "КЛАЦ! ПОМИЛКА 404: ЕФЕКТ СТРИМУВАННЯ НЕ ЗНАЙДЕНО.",
    ],
  } satisfies Localized<readonly string[]>,
  clearedEndlessStat: {
    en: "M{id} CLEARED · ENDLESS",
    cs: "M{id} SPLNĚNA · NEKONEČNÁ",
    uk: "M{id} ПРОЙДЕНО · НЕСКІНЧЕННИЙ",
  },
  timeLabel: { en: "TIME", cs: "ČAS", uk: "ЧАС" },
  killsLabel: { en: "KILLS", cs: "ZABITÍ", uk: "ЗНИЩЕНО" },
  maxComboLabel: { en: "MAX COMBO", cs: "MAX KOMBO", uk: "МАКС КОМБО" },
  combatLvWave: { en: "COMBAT LV. / WAVE", cs: "BOJOVÁ ÚR. / VLNA", uk: "БОЙОВИЙ РВ. / ХВИЛЯ" },
  dogTagsVanity: { en: "DOG TAGS / VANITY", cs: "ZNÁMKY / MÁRNIVOST", uk: "ЖЕТОНИ / ПАФОС" },
  tagsCount: { en: "{n} TAGS", cs: "{n} ZNÁMEK", uk: "{n} ЖЕТОНІВ" },
  debriefVanityLine: {
    en: "CHARM {charm} · COOLNESS {cool}°C · IG {ig} · 0% COMBAT EFFECT",
    cs: "ŠARM {charm} · FRAJEŘINA {cool}°C · IG {ig} · 0 % VLIV NA BOJ",
    uk: "ШАРМ {charm} · КРУТІСТЬ {cool}°C · IG {ig} · 0% ВПЛИВУ НА БІЙ",
  },
  nextMissionBtn: {
    en: "NEXT MISSION (M{id})",
    cs: "DALŠÍ MISE (M{id})",
    uk: "НАСТУПНА МІСІЯ (M{id})",
  },
  continueEndlessBtn: {
    en: "CONTINUE PATROL (ENDLESS)",
    cs: "POKRAČOVAT V HLÍDCE (NEKONEČNÁ)",
    uk: "ПРОДОВЖИТИ ПАТРУЛЬ (НЕСКІНЧЕННИЙ)",
  },
  deployAgainBtn: { en: "DEPLOY AGAIN", cs: "NASADIT ZNOVU", uk: "ВИСАДИТИСЬ ЗНОВУ" },
  replayCeremonyBtn: {
    en: "REPLAY PROMOTION",
    cs: "ZOPAKOVAT POVÝŠENÍ",
    uk: "ПОВТОРИТИ ПІДВИЩЕННЯ",
  },

  // LoadoutDock
  loadoutAria: {
    en: "Active arsenal loadout",
    cs: "Aktivní výzbroj",
    uk: "Активне спорядження",
  },
  weaponShort: {
    bren: { en: "BREN 2", cs: "BREN 2", uk: "BREN 2" },
    artillery: { en: "155MM", cs: "155MM", uk: "155ММ" },
    drone: { en: "FPV", cs: "FPV", uk: "FPV" },
    moto: { en: "BMW GS", cs: "BMW GS", uk: "BMW GS" },
    mlrs: { en: "RM-70", cs: "RM-70", uk: "RM-70" },
    knife: { en: "RAMBO", cs: "RAMBO", uk: "РЕМБО" },
    spy: { en: "SPY", cs: "ŠPION", uk: "ШПИГУН" },
    flagpole: { en: "FLAG", cs: "ŽERĎ", uk: "ШТАНД" },
    cz75: { en: "CZ 75", cs: "CZ 75", uk: "CZ 75" },
    viktor: { en: "VIKTOR", cs: "VIKTOR", uk: "ВІКТОР" },
    lasereyes: { en: "LASER", cs: "LASER", uk: "ЛАЗЕР" },
    vortex: { en: "VORTEX", cs: "VÍR", uk: "ВИР" },
    kegs: { en: "KEGS", cs: "SUDY", uk: "КЕГИ" },
  } satisfies Record<WeaponId, Localized>,
  passiveShort: {
    lumberjack: { en: "HP+", cs: "HP+", uk: "HP+" },
    pilsner: { en: "BAT+", cs: "BAT+", uk: "БАТ+" },
    nafo: { en: "SHIBA", cs: "ŠIBA", uk: "ШІБА" },
    ghost: { en: "GHOST", cs: "DUCH", uk: "ПРИВИД" },
    optics: { en: "OPTICS", cs: "OPTIKA", uk: "ОПТИКА" },
    logistics: { en: "LOGIST", cs: "LOGIST", uk: "ЛОГІСТ" },
    vera: { en: "VERA", cs: "VERA", uk: "ВЕРА" },
    sunflower: { en: "FLORA", cs: "KVĚT", uk: "СОНЯХ" },
    sandals: { en: "SOCKS", cs: "SANDÁL", uk: "САНДАЛ" },
  } satisfies Record<PassiveId, Localized>,
  passiveTierPrefix: { en: "T", cs: "Ú", uk: "Р" },

  // Elite Mode & Progressive Pickup Unlocks
  eliteModeBtn: {
    en: "ELITE MODE",
    cs: "ELITNÍ REŽIM",
    uk: "ЕЛІТНИЙ РЕЖИМ",
  },
  eliteModeActive: {
    en: "★ ELITE MODE ON",
    cs: "★ ELITNÍ REŽIM ZAP.",
    uk: "★ ЕЛІТНИЙ РЕЖИМ УВІМК.",
  },
  eliteModeLockedHint: {
    en: "Clear mission once to unlock Elite Mode",
    cs: "Dokonči misi pro odemčení Elitního režimu",
    uk: "Пройди місію раз, щоб відкрити Елітний режим",
  },
  eliteModeDesc: {
    en: "Fiercer hostiles, denser waves & faster boss cadence",
    cs: "Tvrdší nepřátelé, hustší vlny a rychlejší bossové",
    uk: "Сильніші вороги, щільніші хвилі та швидші боси",
  },
  eliteHudBadge: {
    en: "★ ELITE",
    cs: "★ ELITA",
    uk: "★ ЕЛІТА",
  },
  eliteInflatableBadge: {
    en: "★ ELITE INFLATABLE",
    cs: "★ ELITNÍ NAFUKOVAČKA",
    uk: "★ ЕЛІТНА НАДУВНА",
  },
  eliteClearBadge: {
    en: "★ ELITE CLEAR ★",
    cs: "★ ELITNÍ VÍTĚZSTVÍ ★",
    uk: "★ ЕЛІТНА ПЕРЕМОГА ★",
  },
  unlockPickupsTitle: {
    en: "ARENA PICKUPS UNLOCKED",
    cs: "ODEMČENÉ SBÍRKY V ARÉNĚ",
    uk: "ВІДКРИТІ ЗНАХІДКИ АРЕНИ",
  },
  pickupTierTactical: {
    en: "TACTICAL PICKUP",
    cs: "TAKTICKÝ PŘEDMĚT",
    uk: "ТАКТИЧНА ЗНАХІДКА",
  },
  pickupTierJackpot: {
    en: "★ JACKPOT PICKUP",
    cs: "★ JACKPOT PŘEDMĚT",
    uk: "★ ДЖЕКПОТ-ЗНАХІДКА",
  },
  normalRewardHint: {
    en: "Normal clear: new Arsenal & Tactical Pickups",
    cs: "Normální výhra: nová výzbroj a taktické sbírky",
    uk: "Звичайна перемога: нове озброєння та знахідки",
  },
  eliteRewardHint: {
    en: "Elite clear: bonus Arsenal & rare Jackpot Pickups",
    cs: "Elitní výhra: bonusová výzbroj a vzácné Jackpoty",
    uk: "Елітна перемога: бонусна зброя та рідкісні Джекпоти",
  },
  eliteEncoreHint: {
    en: "Elite encore: comedy parade challenge",
    cs: "Elitní přídavek: komediální přehlídková výzva",
    uk: "Елітний біс: комедійний парадний виклик",
  },
} as const;
