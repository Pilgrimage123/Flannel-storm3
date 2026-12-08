import type { ArenaPickupKind } from "../arenaPickups";
import type { Localized } from "./types";

export const ARENA_PICKUP_COPY: Record<
  ArenaPickupKind,
  Localized<{ name: string; blurb: string }>
> = {
  flannel_shirt: {
    en: {
      name: "Freshly Pressed Flannel",
      blurb: "Refills stealth battery, maxes Article 5 stacks & widens decoy lure.",
    },
    cs: {
      name: "Čerstvá flanelka",
      blurb: "Dobije baterii maskování, naplní Článek 5 a rozšíří návnadu.",
    },
    uk: {
      name: "Свіжа фланелька",
      blurb: "Заряджає батарею, максимізує Статтю 5 і розширює приманку.",
    },
  },
  pickle_jar: {
    en: {
      name: "Kyiv Grandma's Pickle Jar",
      blurb: "Clears enemy fire, stuns anti-stealth hunters & slows squads.",
    },
    cs: {
      name: "Babiččina zavařenina",
      blurb: "Smaže palbu, omráčí lovce maskování a zpomalí nepřátele.",
    },
    uk: {
      name: "Банка огірків з балкона",
      blurb: "Збиває кулі, оглушує мисливців і сповільнює ворогів.",
    },
  },
  tractor_keys: {
    en: {
      name: "Allied Tractor Keys",
      blurb: "Summons a Blue-Yellow Tractor to smash armor & tug bosses.",
    },
    cs: {
      name: "Klíčky od traktoru",
      blurb: "Přivolá modro-žlutý traktor, který drtí pancíř a brzdí bosse.",
    },
    uk: {
      name: "Ключі від трактора",
      blurb: "Викликає синьо-жовтий трактор, що трощить броню й тягне босів.",
    },
  },
  elysee_hotline: {
    en: {
      name: "Elysee Hotline",
      blurb: "Macron's marathon call slows & silences a boss; Ambush cuts it for CRIT!",
    },
    cs: {
      name: "Elysejská linka",
      blurb: "Macronův maratonský hovor zpomalí a umlčí bosse; přepad ho utne za CRIT!",
    },
    uk: {
      name: "Єлисейська лінія",
      blurb: "Марафонський дзвінок Макрона гальмує й глушить боса; засідка б'є CRIT!",
    },
  },
  piggy_bank: {
    en: {
      name: "Golden Crowdfund Piggy Bank",
      blurb: "Unleashes a bouncing 155mm Czech artillery carnival barrage.",
    },
    cs: {
      name: "Zlaté prasátko · 800K",
      blurb: "Spustí karnevalovou baráž skákajících českých 155mm granátů.",
    },
    uk: {
      name: "Золота скарбничка · 800K",
      blurb: "Запускає карнавальний залп стрибучих 155мм снарядів.",
    },
  },
  bonk_squad: {
    en: {
      name: "NAFO Bonk-Squad",
      blurb: "Deploys 5 Shiba Fellas to flatten squads & shatter riot shields.",
    },
    cs: {
      name: "NAFO Bonk-četa",
      blurb: "Vysadí 5 Shiba Fellas, kteří rozplácnou davy a rozbijí štíty.",
    },
    uk: {
      name: "Загін Бонк NAFO",
      blurb: "Висаджує 5 бійців NAFO, що плющать натовп і трощать щити.",
    },
  },
  klid_megaphone: {
    en: {
      name: 'Presidential "KLID A ŘÁD!" Megaphone',
      blurb: "Silences squads in a rigid salute & rallies occupied flags.",
    },
    cs: {
      name: "Prezidentský megafon „KLID A ŘÁD!“",
      blurb: "Zmrazí vetřelce v pozoru a zrychlí osvobození vlajek.",
    },
    uk: {
      name: 'Президентський мегафон "KLID A ŘÁD!"',
      blurb: "Змушує ворогів завмерти струнко й прискорює підняття прапорів.",
    },
  },
};

export const FX_STAMPS = {
  loot: { en: "LOOT!", cs: "KOŘIST!", uk: "ЛУТ!" },
  sniff: { en: "SNIFF", cs: "ČICH!", uk: "НЮХ!" },
  panic: { en: "PANIC!", cs: "PANIKA!", uk: "ПАНІКА!" },
  fake: { en: "FAKE", cs: "FEJK", uk: "ФЕЙК" },
  crit: {
    en: "CRIT {dmg}!",
    cs: "KRIT {dmg}!",
    uk: "КРИТ {dmg}!",
  },
} as const;

export const TERRAIN_ZONE_COPY: Record<string, Localized<{ name: string; subtitle: string }>> = {
  imperial_city: {
    en: {
      name: "IMPERIAL PETROGRAD RUINS",
      subtitle: "BOMBED PLAZA · SUNFLOWER OUTSKIRTS · CARS-BOT ZONE",
    },
    cs: {
      name: "TROSKY CÍSAŘSKÉHO PETROHRADU",
      subtitle: "VYBOMBARDĚNÉ NÁMĚSTÍ · SLUNEČNICE · ZÓNA CARS-BOT",
    },
    uk: {
      name: "РУЇНИ ІМПЕРСЬКОГО ПЕТРОГРАДА",
      subtitle: "РОЗБИТА ПЛОЩА · СОНЯШНИКИ · ЗОНА CARS-BOT",
    },
  },
  tiktok_suburb: {
    en: {
      name: "ABANDONED SUBURB · TRAFFIC LIGHTS",
      subtitle: "EMPTY FLATS · ROAD SIGNS · ROSNEFT GAS STATIONS",
    },
    cs: {
      name: "OPUŠTĚNÉ PŘEDMĚSTÍ · SEMAFORY",
      subtitle: "PRÁZDNÉ PANELÁKY · DOPRAVNÍ ZNAČKY · ČERPACÍ STANICE ROSNĚFŤ",
    },
    uk: {
      name: "ПОКИНУТЕ ПЕРЕДМІСТЯ · СВІТЛОФОРИ",
      subtitle: "ПОРОЖНІ ПАНЕЛЬКИ · ДОРОЖНІ ЗНАКИ · ЗАПРАВКИ РОСНЄФТЬ",
    },
  },
  parade_ground: {
    en: {
      name: "RED SQUARE PARADE FIELD",
      subtitle: "PROPAGANDA STAGE · VICTORY CARPET · OMEGA ALERT ZONE",
    },
    cs: {
      name: "PŘEHLÍDKOVÉ POLE · RUDÉ NÁMĚSTÍ",
      subtitle: "PROPAGANDA PÓDIUM · VÍTĚZNÝ KOBEREC · ZÓNA OMEGA",
    },
    uk: {
      name: "ПАРАДНИЙ МАЙДАН · ЧЕРВОНА ПЛОЩА",
      subtitle: "СЦЕНА ПРОПАГАНДИ · ПАРАДНИЙ КИЛИМ · ЗОНА ОМЕГА",
    },
  },
  golden_hall: {
    en: {
      name: "GOLDEN MARBLE HALL · KREMLIN",
      subtitle: "LONG TABLE THRONE HALL · FINAL ARENA",
    },
    cs: {
      name: "ZLATÝ MRAMOROVÝ SÁL · KREML",
      subtitle: "TRŮNNÍ SÍŇ DLOUHÉHO STOLU · FINÁLNÍ ARÉNA",
    },
    uk: {
      name: "ЗОЛОТА МАРМУРОВА ЗАЛА · КРЕМЛЬ",
      subtitle: "ТРОННА ЗАЛА ДОВГОГО СТОЛУ · ФІНАЛЬНА АРЕНА",
    },
  },
  ural_bunker: {
    en: {
      name: "URAL PRESIDENTIAL BUNKER",
      subtitle: "REINFORCED VAULT · OBSERVATION BOOTH · CHAIR-FU DOJO",
    },
    cs: {
      name: "URALSKÝ PREZIDENTSKÝ BUNKR",
      subtitle: "PANCÉŘOVÝ TREZOR · POZOROVATELNA · ŽIDLO-FU DÓDŽÓ",
    },
    uk: {
      name: "УРАЛЬСЬКИЙ ПРЕЗИДЕНТСЬКИЙ БУНКЕР",
      subtitle: "БРОНЬОВАНИЙ БУНКЕР · ОГЛЯДОВА КАБІНА · СТІЛЬЦЕ-ФУ ДОДЗЬО",
    },
  },
  media_tower: {
    en: {
      name: "KREMLIN MEDIA TOWER",
      subtitle: "FIVE-FLOOR SUMMIT & LIVE BROADCAST DESCENT",
    },
    cs: {
      name: "KREMELSKÁ MEDIÁLNÍ VĚŽ",
      subtitle: "PĚTIPATROVÝ SUMMIT A ŽIVÉ VYSÍLÁNÍ",
    },
    uk: {
      name: "КРЕМЛІВСЬКА МЕДІАВЕЖА",
      subtitle: "П'ЯТИПОВЕРХОВИЙ САМІТ І ПРЯМИЙ ЕФІР",
    },
  },
  crossroads: {
    en: {
      name: "PAVEL'S FLANNEL CROSSROADS",
      subtitle: "CENTRAL STEPPE MUSTER POINT",
    },
    cs: {
      name: "PAVLOVA FLANELOVÁ KŘIŽOVATKA",
      subtitle: "STŘEDOVÉ SHROMAŽDIŠTĚ VE STEPI",
    },
    uk: {
      name: "ФЛАНЕЛЕВЕ ПЕРЕХРЕСТЯ ПАВЕЛА",
      subtitle: "ЦЕНТРАЛЬНИЙ ЗБІРНИЙ ПУНКТ СТЕПУ",
    },
  },
  birchwood_hollow: {
    en: {
      name: "HAUNTED BIRCHWOOD HOLLOW",
      subtitle: "TWILIGHT WITCH FOREST & LIVING LABYRINTH",
    },
    cs: {
      name: "PROKLETÁ BŘEZOVÁ KOTLINA",
      subtitle: "ŠERÝ ČARODĚJNICKÝ LES A ŽIVÝ LABYRINT",
    },
    uk: {
      name: "ПРОКЛЯТА БЕРЕЗОВА УЛОГОВИНА",
      subtitle: "СУТІНКОВИЙ ВІДЬМАЦЬКИЙ ЛІС І ЖИВИЙ ЛАБІРИНТ",
    },
  },
  sunflower_ridge: {
    en: {
      name: "GOLDEN SUNFLOWER COLLECTIVE",
      subtitle: "NORTHWEST TRACTOR BRIGADE FARMLANDS",
    },
    cs: {
      name: "ZLATÉ SLUNEČNICOVÉ DRUŽSTVO",
      subtitle: "SEVEROZÁPADNÍ POLE TRAKTOROVÉ BRIGÁDY",
    },
    uk: {
      name: "ЗОЛОТИЙ СОНЯШНИКОВИЙ КОЛГОСП",
      subtitle: "ПІВНІЧНО-ЗАХІДНІ ЛАНИ ТРАКТОРНОЇ БРИГАДИ",
    },
  },
  siverskyi_ford: {
    en: {
      name: "SIVERSKYI RIVER PONTOON FORD",
      subtitle: "NORTHEAST RIVERBANK & TIMBER CROSSING",
    },
    cs: {
      name: "PONTONOVÝ BROD SIVERSKÝ DONĚC",
      subtitle: "SEVEROVÝCHODNÍ BŘEH A DŘEVĚNÝ PŘECHOD",
    },
    uk: {
      name: "ПОНТОННИЙ БРІД СІВЕРСЬКОГО ДІНЦЯ",
      subtitle: "ПІВНІЧНО-СХІДНИЙ БЕРЕГ І ПЕРЕПРАВА",
    },
  },
  bakhmut_line: {
    en: {
      name: "FORTIFIED TRENCH & BUNKER LINE",
      subtitle: "SOUTHWEST ARTILLERY REDOUBT",
    },
    cs: {
      name: "OPEVNĚNÁ ZÁKOPOVÁ LINIE",
      subtitle: "JIHOZÁPADNÍ DĚLOSTŘELECKÁ PEVNOST",
    },
    uk: {
      name: "УКРІПЛЕНА ЛІНІЯ ОКОПІВ",
      subtitle: "ПІВДЕННО-ЗАХІДНИЙ АРТИЛЕРІЙСЬКИЙ РЕДУТ",
    },
  },
  radar_scrapyard: {
    en: {
      name: "COPE-CAGE & RADAR BONEYARD",
      subtitle: "SOUTHEAST CAPTURED ARMOR DEPOT",
    },
    cs: {
      name: "HŘBITOV RADARŮ A KLECÍ",
      subtitle: "JIHOVÝCHODNÍ SKLAD UKOŘISTĚNÉ TECHNIKY",
    },
    uk: {
      name: "КЛАДОВИЩЕ РАДАРІВ І МАНГАЛІВ",
      subtitle: "ПІВДЕННО-СХІДНИЙ СКЛАД ТРОФЕЙНОЇ ТЕХНІКИ",
    },
  },
};

export const RALLY_FLAG_NAMES: Record<string, Localized> = {
  flag_crossroads: {
    en: "CROSSROADS POST",
    cs: "STANOVIŠTĚ KŘIŽOVATKA",
    uk: "ПОСТ ПЕРЕХРЕСТЯ",
  },
  flag_sunflower: {
    en: "SUNFLOWER COLLECTIVE",
    cs: "SLUNEČNICOVÉ DRUŽSTVO",
    uk: "СОНЯШНИКОВИЙ КОЛГОСП",
  },
  flag_ford: {
    en: "SIVERSKYI FORD",
    cs: "SIVERSKÝ BROD",
    uk: "СІВЕРСЬКИЙ БРІД",
  },
  flag_bakhmut: {
    en: "FORTIFIED TRENCH",
    cs: "OPEVNĚNÝ ZÁKOP",
    uk: "УКРІПЛЕНИЙ ОКОП",
  },
  flag_radar: {
    en: "ARMOR BONEYARD",
    cs: "HŘBITOV TECHNIKY",
    uk: "КЛАДОВИЩЕ БРОНІ",
  },
};

export const LOOT_COPY = {
  pilsnerPickup: {
    en: "+ PILSNER RAGE! +25% HP & OVERDRIVE!",
    cs: "+ PLZEŇSKÝ AMOK! +25 % HP A PŘETÍŽENÍ!",
    uk: "+ ПЛЬЗЕНСЬКА ЛЮТЬ! +25% HP І ФОРСАЖ!",
  },
  fieldRationsBanner: {
    en: "FIELD RATIONS +35 HP & PILSNER RAGE!",
    cs: "POLNÍ DÁVKY +35 HP A PLZEŇSKÝ AMOK!",
    uk: "СУХПАЙОК +35 HP І ПЛЬЗЕНСЬКА ЛЮТЬ!",
  },
} as const;

export const SCENE_COPY = {
  endlessDeploy: {
    en: "ENDLESS PATROL! ALL 14 HOSTILES & ROTATING BOSSES UNLOCKED!",
    cs: "NEKONEČNÁ HLÍDKA! VŠICHNI NEPŘÁTELÉ A ROTUJÍCÍ BOSSOVÉ ODEMČENI!",
    uk: "НЕСКІНЧЕННИЙ ПАТРУЛЬ! УСІ ВОРОГИ ТА РОТАЦІЯ БОСІВ ВІДКРИТІ!",
  },
  haloDropFloater: {
    en: "GENERAL PAVEL HAS LANDED!",
    cs: "GENERÁL PAVEL PŘISTÁL!",
    uk: "ГЕНЕРАЛ ПАВЕЛ ВИСАДИВСЯ!",
  },
  enteredSectorBanner: {
    en: "[SECTOR] ENTERED {name}!",
    cs: "[SEKTOR] VSTUP DO: {name}!",
    uk: "[СЕКТОР] ВХІД У: {name}!",
  },
  munitionsCache: {
    en: "[!] MUNITIONS CACHE DETONATED!",
    cs: "[!] MUNIČNÍ SKLAD ODPÁLEN!",
    uk: "[!] СКЛАД БК ПІДІРВАНО!",
  },
  pilsnerCache: {
    en: "+ PILSNER BREWERY CACHE OPENED!",
    cs: "+ SKRÝŠ PLZEŇSKÉHO PIVOVARU OTEVŘENA!",
    uk: "+ СХОВАНКУ ПЛЬЗЕНСЬКОГО ПИВА ВІДКРИТО!",
  },
  washerCache: {
    en: "* WASHER CACHE! TAG MAGNET SURGE!",
    cs: "* SKRÝŠ S PRAČKOU! MAGNET NA ZNÁMKY!",
    uk: "* СХОВАНКА З ПРАЛКОЮ! МАГНІТ ЖЕТОНІВ!",
  },
  pocketSeedsBloomed: {
    en: "POCKET SEEDS BLOOMED! (+STEALTH COVER)",
    cs: "KAPESNÍ SEMÍNKA VYKVETLA! (+KRYTÍ)",
    uk: "НАСІННЯ З КИШЕНІ ПРОРОСЛО! (+УКРИТТЯ)",
  },
  wingedTridentFloater: {
    en: "WINGED TRIDENT!",
    cs: "OKŘÍDLENÝ TROJZUBEC!",
    uk: "КРИЛАТИЙ ТРИЗУБ!",
  },
  flannelDropFloater: {
    en: "FRESH FLANNEL!",
    cs: "ČERSTVÁ FLANELKA!",
    uk: "СВІЖА ФЛАНЕЛЬКА!",
  },
  flannelPickupFloater: {
    en: "ARTICLE 5 CHARGED! 8/8",
    cs: "ČLÁNEK 5 NABITÝ! 8/8",
    uk: "СТАТТЯ 5 ЗАРЯДЖЕНА! 8/8",
  },
  pickleDropFloater: {
    en: "PICKLE JAR!",
    cs: "ZAVAŘENINA!",
    uk: "БАНКА ОГІРКІВ!",
  },
  picklePickupFloater: {
    en: "DRONE DOWN! BRINE CLEAR!",
    cs: "DRON DOLE! LÁK ČISTÍ!",
    uk: "ДРОН ЗБИТО! РОЗСІЛ ЧИСТИТЬ!",
  },
  tractorKeysDropFloater: {
    en: "TRACTOR KEYS!",
    cs: "KLÍČKY OD TRAKTORU!",
    uk: "КЛЮЧІ ВІД ТРАКТОРА!",
  },
  tractorKeysPickupBanner: {
    en: "[TRACTOR BRIGADE] ALLIED TRACTOR SWEEPING THE LANE!",
    cs: "[TRAKTOROVÁ BRIGÁDA] SPOJENECKÝ TRAKTOR ČISTÍ PRUH!",
    uk: "[ТРАКТОРНА БРИГАДА] СОЮЗНИЙ ТРАКТОР ЗАЧИЩАЄ СМУГУ!",
  },
  elyseeHotlineDropFloater: {
    en: "ELYSEE HOTLINE!",
    cs: "ELYSEJSKÁ LINKA!",
    uk: "ЄЛИСЕЙСЬКА ЛІНІЯ!",
  },
  elyseeHotlinePickupBanner: {
    en: "[ELYSEE HOTLINE] MARATHON CALL STALLS THE TARGET! AMBUSH TO DROP CALL!",
    cs: "[ELYSEJSKÁ LINKA] MARATONSKÝ HOVOR BRZDÍ CÍL! PŘEPADNI PRO UKONČENÍ!",
    uk: "[ЄЛИСЕЙСЬКА ЛІНІЯ] МАРАФОНСЬКИЙ ДЗВІНОК ГАЛЬМУЄ ЦІЛЬ! ЗАСІДКА ЗРИВАЄ!",
  },
  tractorBossTugFloater: {
    en: "TOW TUG! -35% SPD",
    cs: "ODTAH! -35% RYCHL.",
    uk: "БУКСИР! -35% ШВИДК.",
  },
  piggyDropFloater: {
    en: "PIGGY BANK!",
    cs: "ZLATÉ PRASÁTKO!",
    uk: "ЗОЛОТА СКАРБНИЧКА!",
  },
  piggyPickupBanner: {
    en: "[PAID IN FULL] 800K CROWDFUND BARRAGE INBOUND!",
    cs: "[ZAPLACENO V HOTOVOSTI] BARÁŽ 800K ZE SBÍRKY!",
    uk: "[ОПЛАЧЕНО ПОВНІСТЮ] ЗАЛП 800K З НАРОДНОГО ЗБОРУ!",
  },
  piggyCrateStamp: {
    en: "PAID IN FULL!",
    cs: "ZAPLACENO!",
    uk: "ОПЛАЧЕНО!",
  },
  bonkDropFloater: {
    en: "NAFO BONK-SQUAD!",
    cs: "NAFO BONK-ČETA!",
    uk: "ЗАГІН БОНК NAFO!",
  },
  bonkPickupBanner: {
    en: "[BONK-SQUAD] 5 NAFO FELLAS DEPLOYED — BONK THE INVADERS!",
    cs: "[BONK-ČETA] 5 NAFO FELLAS NASAZENO — BONK NA VETŘELCE!",
    uk: "[БОНК-ЗАГІН] 5 БІЙЦІВ NAFO НА ПОЛІ — БОНК ОКУПАНТІВ!",
  },
  bonkHitFloater: {
    en: "BONK!",
    cs: "BONK!",
    uk: "БОНК!",
  },
  klidDropFloater: {
    en: "PRESIDENTIAL MEGAPHONE!",
    cs: "PREZIDENTSKÝ MEGAFON!",
    uk: "ПРЕЗИДЕНТСЬКИЙ МЕГАФОН!",
  },
  klidPickupBanner: {
    en: "[KLID A ŘÁD!] TOTAL BATTLEFIELD ORDER ENFORCED!",
    cs: "[KLID A ŘÁD!] NAŘÍZEN TOTÁLNÍ POŘÁDEK NA BOJIŠTI!",
    uk: "[KLID A ŘÁD!] НАВЕДЕНО ПОВНИЙ ПОРЯДОК НА ПОЛІ БОЮ!",
  },
  klidWaveA: {
    en: "KLID!",
    cs: "KLID!",
    uk: "ТИША!",
  },
  klidWaveB: {
    en: "A ŘÁD!",
    cs: "A ŘÁD!",
    uk: "І ПОРЯДОК!",
  },
  scrambleHealFloater: {
    en: "+{amt} HP · SCRAMBLE!",
    cs: "+{amt} HP · VZLET!",
    uk: "+{amt} HP · ЗЛІТ!",
  },
  ghostEmergencyHp: {
    en: "[LAST STAND] GHOST OF KYIV SCRAMBLED — EMERGENCY AIR SUPPORT!",
    cs: "[POSLEDNÍ ZÁCHRANA] DUCH KYJEVA STARTUJE — NOUZOVÁ PODPORA!",
    uk: "[ОСТАННІЙ РУБІЖ] ПРИВИД КИЄВА В НЕБІ — ЕКСТРЕНА ПІДТРИМКА!",
  },
  ghostEmergencySwarm: {
    en: "[SWARM INTERCEPT] GHOST OF KYIV CLEARING THE SECTOR!",
    cs: "[ZÁCHYT ROJE] DUCH KYJEVA ČISTÍ SEKTOR!",
    uk: "[ПЕРЕХОПЛЕННЯ] ПРИВИД КИЄВА ЗАЧИЩАЄ СЕКТОР!",
  },
  ghostTridentSortie: {
    en: "[WINGED TRIDENT] GHOST OF KYIV SUPERSONIC SORTIE!",
    cs: "[OKŘÍDLENÝ TROJZUBEC] NADZVUKOVÝ NÁLET DUCHA KYJEVA!",
    uk: "[КРИЛАТИЙ ТРИЗУБ] НАДЗВУКОВИЙ ВИЛІТ ПРИВИДА КИЄВА!",
  },
  ghostStandardSortie: {
    en: "[SKY CLEAR] GHOST OF KYIV INTERCEPT!",
    cs: "[ČISTÉ NEBE] ZÁSAH DUCHA KYJEVA!",
    uk: "[ЧИСТЕ НЕБО] ПЕРЕХОПЛЕННЯ ПРИВИДА КИЄВА!",
  },
  ghostBossStrike: {
    en: "GHOST STRIKE -{dmg}!",
    cs: "ÚDER DUCHA -{dmg}!",
    uk: "УДАР ПРИВИДА -{dmg}!",
  },
  ghostMorale: {
    en: "KYIV MORALE +{pct}%!",
    cs: "KYJEVSKÁ MORÁLKA +{pct}%!",
    uk: "БОЙОВИЙ ДУХ КИЄВА +{pct}%!",
  },
  sectorLiberatedFloater: {
    en: "SECTOR LIBERATED! (+5% DMG)",
    cs: "SEKTOR OSVOBOZEN! (+5 % ŠKODY)",
    uk: "СЕКТОР ЗВІЛЬНЕНО! (+5% ШКОДИ)",
  },
  sectorLiberatedBanner: {
    en: "SECTOR LIBERATED: {name}! ({count}/{total} FLAGS) +5% ALL WEAPONS!",
    cs: "SEKTOR OSVOBOZEN: {name}! ({count}/{total} VLAJEK) +5 % VŠEM ZBRANÍM!",
    uk: "СЕКТОР ЗВІЛЬНЕНО: {name}! ({count}/{total} ПРАПОРІВ) +5% УСІЙ ЗБРОЇ!",
  },
  incomingWarning: {
    en: "[!] {label} INCOMING IN 10s!",
    cs: "[!] {label} PŘICHÁZÍ ZA 10 S!",
    uk: "[!] {label} ПРИБУВАЄ ЗА 10 С!",
  },
  rearmingFloater: {
    en: "REARMING!",
    cs: "PŘEBÍJÍM!",
    uk: "ПЕРЕЗАРЯДКА!",
  },
  stealthDecoyBanner: {
    en: "FLANNEL STEALTH! DECOY DROPPED — HOLD STEALTH TO CHARGE ARTICLE 5!",
    cs: "FLANELOVÉ MASKOVÁNÍ! NÁVNADA VYHOZENA — DRŽ STEALTH PRO NABITÍ ČLÁNKU 5!",
    uk: "ФЛАНЕЛЕВИЙ СТЕЛС! ПРИМАНКУ СКИНУТО — ЗАРЯДЖАЙ СТАТТЮ 5!",
  },
  lureJackpotFloater: {
    en: "[!] LURE JACKPOT! {count} BAITED!",
    cs: "[!] JACKPOT NÁVNADY! {count} NALÁKÁNO!",
    uk: "[!] ДЖЕКПОТ ПРИМАНКИ! {count} ЗАМАНЕНО!",
  },
  flannelFearFloater: {
    en: "[!] FLANNEL FEAR! {count} ROUTED!",
    cs: "[!] FLANELOVÝ DĚS! {count} PRCHÁ!",
    uk: "[!] ФЛАНЕЛЕВИЙ ЖАХ! {count} ТІКАЮТЬ!",
  },
  ghostSortieTrim: {
    en: "-4s GHOST SORTIE",
    cs: "-4 s NÁLET DUCHA",
    uk: "-4с ВИЛІТ ПРИВИДА",
  },
  article5AmbushBanner: {
    en: "ARTICLE 5 AMBUSH!!",
    cs: "PŘEPAD ČLÁNKU 5!!",
    uk: "ЗАСІДКА СТАТТІ 5!!",
  },
  article5JackpotBanner: {
    en: "ARTICLE 5 AMBUSH!! LURE JACKPOT ({count} BAITED)!",
    cs: "PŘEPAD ČLÁNKU 5!! JACKPOT ({count} NALÁKÁNO)!",
    uk: "ЗАСІДКА СТАТТІ 5!! ДЖЕКПОТ ({count} ЗАМАНЕНО)!",
  },
  resistanceShieldAbsorb: {
    en: "RESISTANCE SHIELD! (ABSORBED!)",
    cs: "ODPOROVÝ ŠTÍT! (POHLCENO!)",
    uk: "ЩИТ СПРОТИВУ! (ПОГЛИНУТО!)",
  },
  endlessWaveBanner: {
    en: "ENDLESS PATROL · WAVE {wave}! ALL HOSTILE DIVISIONS ENGAGED!",
    cs: "NEKONEČNÁ HLÍDKA · VLNA {wave}! VŠECHNY DIVIZE V AKCI!",
    uk: "НЕСКІНЧЕННИЙ ПАТРУЛЬ · ХВИЛЯ {wave}! УСІ ДИВІЗІЇ В БОЮ!",
  },
  waveBanner: {
    en: "WAVE {wave}! PRESS THE FLANNEL ADVANTAGE!",
    cs: "VLNA {wave}! VYUŽIJ FLANELOVOU PŘEVAHU!",
    uk: "ХВИЛЯ {wave}! ТИСНИ ФЛАНЕЛЕВОЮ ПЕРЕВАГОЮ!",
  },
  rankUpFloater: {
    en: "RANK UP: {title}!",
    cs: "POVÝŠENÍ: {title}!",
    uk: "ПІДВИЩЕННЯ: {title}!",
  },
  flagProgress: {
    en: "+{pct}% FLAG!",
    cs: "+{pct}% VLAJKA!",
    uk: "+{pct}% ПРАПОР!",
  },
  combo10: {
    en: "* RAMPAGE! (10 KILLS)",
    cs: "* BĚSNĚNÍ! (10 ZABITÍ)",
    uk: "* ШАЛЕНСТВО! (10 ЗНИЩЕНО)",
  },
  combo25: {
    en: "! UNSTOPPABLE! (25 KILLS)",
    cs: "! NEZASTAVITELNÝ! (25 ZABITÍ)",
    uk: "! НЕСТРИМНИЙ! (25 ЗНИЩЕНО)",
  },
  combo50: {
    en: "* HOLY FLANNEL! (50 KILLS)",
    cs: "* SVATÝ FLANEL! (50 ZABITÍ)",
    uk: "* СВЯТА ФЛАНЕЛЬ! (50 ЗНИЩЕНО)",
  },
  combo100: {
    en: "[!!] NUCLEAR AMBUSH! (100 KILLS)",
    cs: "[!!] JADERNÝ PŘEPAD! (100 ZABITÍ)",
    uk: "[!!] ЯДЕРНА ЗАСІДКА! (100 ЗНИЩЕНО)",
  },
  comboGodlike: {
    en: "** GODLIKE PAVEL! ({combo} KILLS) **",
    cs: "** BOŽSKÝ PAVEL! ({combo} ZABITÍ) **",
    uk: "** БОЖЕСТВЕННИЙ ПАВЕЛ! ({combo} ЗНИЩЕНО) **",
  },
  airborneInsertion: {
    en: "AIRBORNE INSERTION · TOUCHDOWN IMMINENT!",
    cs: "VZDUŠNÝ VÝSADEK · PŘISTÁNÍ KAŽDOU CHVÍLÍ!",
    uk: "ПОВІТРЯНИЙ ДЕСАНТ · ПРИЗЕМЛЕННЯ ЗА МИТЬ!",
  },
  touchdown: {
    en: "TOUCHDOWN! SLAVA UKRAINI!",
    cs: "PŘISTÁNÍ! SLÁVA UKRAJINĚ!",
    uk: "ПРИЗЕМЛЕННЯ! СЛАВА УКРАЇНІ!",
  },
  endlessEngaged: {
    en: ">> ENDLESS SURVIVAL MODE ENGAGED! <<",
    cs: ">> NEKONEČNÝ REŽIM PŘEŽITÍ AKTIVNÍ! <<",
    uk: ">> НЕСКІНЧЕННИЙ РЕЖИМ ВИЖИВАННЯ УВІМКНЕНО! <<",
  },
  resistanceShieldGain: {
    en: "RESISTANCE SHIELD! ({charges}/{max})",
    cs: "ODPOROVÝ ŠTÍT! ({charges}/{max})",
    uk: "ЩИТ СПРОТИВУ! ({charges}/{max})",
  },
  sunflowerSeedGain: {
    en: "+SUNFLOWER SEED ({seeds}/{need})",
    cs: "+SLUNEČNICE ({seeds}/{need})",
    uk: "+НАСІННЯ ({seeds}/{need})",
  },
  ghostBannerSwarm: {
    en: "LAST STAND SCRAMBLE · GHOST OF KYIV!",
    cs: "POSLEDNÍ ZÁCHRANA · DUCH KYJEVA!",
    uk: "ОСТАННІЙ РУБІЖ · ПРИВИД КИЄВА!",
  },
  ghostBannerMayday: {
    en: "MAYDAY SCRAMBLE · GHOST OF KYIV!",
    cs: "NOUZOVÝ VZLET · DUCH KYJEVA!",
    uk: "ТРИВОЖНИЙ ЗЛІТ · ПРИВИД КИЄВА!",
  },
  ghostBannerPickup: {
    en: "WINGED TRIDENT · GHOST OF KYIV INBOUND!",
    cs: "OKŘÍDLENÝ TROJZUBEC · DUCH KYJEVA LETÍ!",
    uk: "КРИЛАТИЙ ТРИЗУБ · ПРИВИД КИЄВА ВЖЕ В НЕБІ!",
  },
  ghostBannerStandard: {
    en: "GHOST OF KYIV SORTIE INBOUND!",
    cs: "NÁLET DUCHA KYJEVA PŘILÉTÁ!",
    uk: "ВИЛІТ ПРИВИДА КИЄВА НА ПІДЛЬОТІ!",
  },
  ghostMoraleSpeed: {
    en: "KYIV MORALE +{pct}% SPD/ROF!",
    cs: "KYJEVSKÁ MORÁLKA +{pct}% RYCHLOST/PALBA!",
    uk: "БОЙОВИЙ ДУХ КИЄВА +{pct}% ШВИДК./ТЕМП!",
  },
  strongholdLiberatedBanner: {
    en: "UA STRONGHOLD LIBERATED: {name} ({count}/{total})",
    cs: "OPĚRNÝ BOD OSVOBOZEN: {name} ({count}/{total})",
    uk: "УКРІПРАЙОН ЗВІЛЬНЕНО: {name} ({count}/{total})",
  },
  stealthSunflower: {
    en: "FLANNEL CAMO IN SUNFLOWERS (-30% DRAIN)",
    cs: "FLANELOVÉ KRYTÍ VE SLUNEČNICÍCH (-30 % ODBĚR)",
    uk: "ФЛАНЕЛЕВЕ МАСКУВАННЯ В СОНЯШНИКАХ (-30% ВИТРАТ)",
  },
  stealthEngaged: {
    en: "FLANNEL STEALTH ENGAGED",
    cs: "FLANELOVÉ MASKOVÁNÍ AKTIVNÍ",
    uk: "ФЛАНЕЛЕВИЙ СТЕЛС УВІМКНЕНО",
  },
  ambushJackpotMul: {
    en: "ARTICLE 5 JACKPOT! x{mul} ({count} BAITED!)",
    cs: "JACKPOT ČLÁNKU 5! ×{mul} ({count} NALÁKÁNO!)",
    uk: "ДЖЕКПОТ СТАТТІ 5! ×{mul} ({count} ЗАМАНЕНО!)",
  },
  ambushMul: {
    en: "ARTICLE 5 AMBUSH! x{mul}",
    cs: "PŘEPAD ČLÁNKU 5! ×{mul}",
    uk: "ЗАСІДКА СТАТТІ 5! ×{mul}",
  },
  sectorCleared: {
    en: "* SECTOR CLEARED! *",
    cs: "* SEKTOR VYČIŠTĚN! *",
    uk: "* СЕКТОР ЗАЧИЩЕНО! *",
  },
} as const;

export const ENEMY_COPY = {
  // getActiveBoss() labels
  vladimirStunnedBar: {
    en: "STUNNED! (+55% DMG · {sec}s)",
    cs: "OMRÁČEN! (+55 % ŠKODY · {sec} s)",
    uk: "ОГЛУШЕНО! (+55% ШКОДИ · {sec} с)",
  },
  balloonSurrenderBar: {
    en: "WHITE FLAG! DOUBLE #7 SURRENDERING!",
    cs: "BÍLÁ VLAJKA! DVOJNÍK #7 SE VZDÁVÁ!",
    uk: "БІЛИЙ ПРАПОР! ДВІЙНИК №7 ЗДАЄТЬСЯ!",
  },
  balloonSaggingBar: {
    en: "AIR LEAK CRITICAL! DEFLATING!",
    cs: "KRITICKÝ ÚNIK VZDUCHU! SPLASKÁVÁ!",
    uk: "КРИТИЧНИЙ ВИТІК ПОВІТРЯ! ЗДУВАЄТЬСЯ!",
  },
  kadyrovCybertruckBar: {
    en: "REMOTELY DISABLED BY MAKER (+65% DPS)",
    cs: "VZDÁLENĚ DEAKTIVOVÁNO VÝROBCEM (+65 % DPS)",
    uk: "ВІДКЛЮЧЕНО ВИРОБНИКОМ (+65% DPS)",
  },
  kadyrovPradaBar: {
    en: "PRADA BOOT SLIP (-5% HP · +45% DPS)",
    cs: "PRADA UKLOUZNUTÍ (-5 % HP · +45 % DPS)",
    uk: "ПІДСЛИЗНУВСЯ В PRADA (-5% HP · +45% DPS)",
  },
  kadyrovRetreatBar: {
    en: "STRATEGIC RETREAT!",
    cs: "STRATEGICKÝ ÚSTUP!",
    uk: "СТРАТЕГІЧНИЙ ВІДСТУП!",
  },
  babaStaggeredBar: {
    en: "[MORTAR SPIN-OUT +60% DMG!] BABA YAGA",
    cs: "[ROZTOČENÝ HMOŽDÍŘ +60 %!] BABA JAGA",
    uk: "[РОЗКРУЧЕНА СТУПА +60%!] БАБА ЯГА",
  },
  babaS2CritBar: {
    en: "[STAGE 2 · CRITICAL] BABA YAGA · IZBUSHKA MK-Z",
    cs: "[FÁZE 2 · KRITICKÁ] BABA JAGA · IZBUŠKA MK-Z",
    uk: "[ЕТАП 2 · КРИТИЧНИЙ] БАБА ЯГА · ІЗБУШКА MK-Z",
  },
  babaS2Bar: {
    en: "[STAGE 2] BABA YAGA · IZBUSHKA MK-Z (CHICKEN-LEGGED HUT)",
    cs: "[FÁZE 2] BABA JAGA · IZBUŠKA MK-Z (KUŘÍ CHALOUPKA)",
    uk: "[ЕТАП 2] БАБА ЯГА · ІЗБУШКА MK-Z (КУРЯЧА ХАТИНКА)",
  },
  babaS1OverBar: {
    en: "[STAGE 1 · OVERDRIVE] BABA YAGA (FLYING MORTAR)",
    cs: "[FÁZE 1 · PŘETÍŽENÍ] BABA JAGA (LÉTAJÍCÍ HMOŽDÍŘ)",
    uk: "[ЕТАП 1 · ФОРСАЖ] БАБА ЯГА (ЛЕТЮЧА СТУПА)",
  },
  babaS1Bar: {
    en: "[STAGE 1] BABA YAGA · FLYING MORTAR",
    cs: "[FÁZE 1] BABA JAGA · LÉTAJÍCÍ HMOŽDÍŘ",
    uk: "[ЕТАП 1] БАБА ЯГА · ЛЕТЮЧА СТУПА",
  },
  volokovStaggeredBar: {
    en: "[STAGGERED +50% DMG!] GEN. VOLOKOV",
    cs: "[OMRÁČEN +50 % ŠKODY!] GEN. VOLOKOV",
    uk: "[ОГЛУШЕНО +50% ШКОДИ!] ГЕН. ВОЛОКОВ",
  },
  volokovDismountBar: {
    en: "[ON FOOT] GEN. VOLOKOV (НУ, ПОГОДИ! WOLF CHASE)",
    cs: "[PĚŠKY] GEN. VOLOKOV (НУ, ПОГОДИ! VLČÍ HON)",
    uk: "[ПІШКИ] ГЕН. ВОЛОКОВ (НУ, ПОГОДИ! ВОВЧА ПОГОНЯ)",
  },
  volokovOverdriveBar: {
    en: "[!] GEN. VOLOKOV & KATYUSHA (CHAIN-SMOKING)",
    cs: "[!] GEN. VOLOKOV A KAŤUŠA (SILNÝ KUŘÁK)",
    uk: "[!] ГЕН. ВОЛОКОВ І КАТЮША (ДИМОВИЙ ФОРСАЖ)",
  },
  volokovNormalBar: {
    en: "GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)",
    cs: "GEN. VOLOKOV A KAŤUŠA (НУ, ПОГОДИ!)",
    uk: "ГЕН. ВОЛОКОВ І КАТЮША (НУ, ПОГОДИ!)",
  },
  mechTableTripBar: {
    en: "20M TABLE TRIP +50% DMG",
    cs: "20M STŮL PODRAŽEN +50 %",
    uk: "20-М СТІЛ ПІДСІЧЕНО +50%",
  },
  mechWifiJamBar: {
    en: "BUNKER WI-FI JAM +50% DMG",
    cs: "BUNKROVÁ WI-FI ZARUŠENA +50 %",
    uk: "БУНКЕРНИЙ WI-FI ЗАГЛУШЕНО +50%",
  },
  prigozhinHammerJamBar: {
    en: "SHOI-GUUU! HAMMER JAM +55% DMG",
    cs: "ŠOJ-GUUU! KLADIVO ZASEKNUTO +55 %",
    uk: "ШОЙ-ГУУУ! КУВАЛДУ ЗАКЛИНИЛО +55%",
  },

  // Combat & Boss Callouts
  mechTableTripFloater: {
    en: "[20M TABLE TRIP!] +50% DMG!",
    cs: "[20M STŮL PODRAŽEN!] +50 % ŠKODY!",
    uk: "[20-М СТІЛ ПІДСІЧЕНО!] +50% ШКОДИ!",
  },
  mechWifiJamFloater: {
    en: "[BUNKER WI-FI EMP JAM!] +50% DMG!",
    cs: "[EMP BUNKROVÉ WI-FI!] +50 % ŠKODY!",
    uk: "[РЕБ БУНКЕРНОГО WI-FI!] +50% ШКОДИ!",
  },
  genMortarGrid: {
    en: "[!] RED-TAPE MORTAR GRID!",
    cs: "[!] BYROKRATICKÁ MINOMETNÁ SÍŤ!",
    uk: "[!] БЮРОКРАТИЧНА МІНОМЕТНА СІТКА!",
  },
  genSidearmFan: {
    en: "[!] COPE-CAGE SIDEARM FAN!",
    cs: "[!] KLECOVÁ SALVA PISTOLÍ!",
    uk: "[!] МАНГАЛЬНЕ ВІЯЛО З ПІСТОЛЕТА!",
  },
  genLooterCharge: {
    en: ">> LOOTER SPRINT CHARGE!",
    cs: ">> RABOVACÍ SPRINT!",
    uk: ">> МАРОДЕРСЬКИЙ РИВОК!",
  },
  genLaundryKo: {
    en: "[LAUNDRY DAY KO!] +60% DMG!",
    cs: "[KO V DEN PRANÍ!] +60 % ŠKODY!",
    uk: "[ПРАЛЬНИЙ НОКАУТ!] +60% ШКОДИ!",
  },
  genParadeDisgrace: {
    en: "[PARADE DISGRACE!] +50% DMG!",
    cs: "[OSTUDA PŘEHLÍDKY!] +50 % ŠKODY!",
    uk: "[ГАСІБНА ГАРАНТІЯ!] +50% ШКОДИ!",
  },
  s400PopMines: {
    en: "[!] RUBBER POP-MINES DEPLOYED!",
    cs: "[!] GUMOVÉ PRASKACÍ MINY VYPUŠTĚNY!",
    uk: "[!] ГУМОВІ ПЛЕСКАЮЧІ МІНИ РОЗКИДАНО!",
  },
  s400SamSalvo: {
    en: "[!] {count}x SAM RADAR SALVO!",
    cs: "[!] {count}× RADAROVÁ SALVA PVO!",
    uk: "[!] {count}× РАДАРНИЙ ЗАЛП ППО!",
  },
  s400HoseSevered: {
    en: "[BLOWER HOSE SEVERED!] +45% DMG!",
    cs: "[HADICE KOMPRESORU PŘEŘÍZNUTA!] +45 %!",
    uk: "[ШЛАНГ КОМПРЕСОРА ПЕРЕБИТО!] +45%!",
  },
  s400AirLeak: {
    en: "[PSHHHHHT! AIR LEAK!] +35% DMG!",
    cs: "[PŠŠŠŠT! ÚNIK VZDUCHU!] +35 %!",
    uk: "[ПШШШШТ! ВИТІК ПОВІТРЯ!] +35%!",
  },
  prigSledgeWindup: {
    en: "[!] SLEDGEHAMMER SLAM! DODGE OR DECOY!",
    cs: "[!] ÚDER PALICÍ! UHNI NEBO NÁVNADA!",
    uk: "[!] УДАР КУВАЛДОЮ! УХИЛЯЙСЯ АБО ПРИМАНКА!",
  },
  prigLeapInbound: {
    en: "[!!] WAGNER LEAP SLAM INBOUND!",
    cs: "[!!] WAGNERŮV SKOK S PALICÍ!",
    uk: "[!!] ВАГНЕРІВСЬКИЙ СТРИБОК КУВАЛДОЮ!",
  },
  prigCrateVolley: {
    en: "[!] STOLEN SHELL CRATE VOLLEY!",
    cs: "[!] SALVA UKRADENÝCH BEDEN S MUNICÍ!",
    uk: "[!] ЗАЛП ВКРАДЕНИХ ЯЩИКІВ БК!",
  },
  prigShockGuard: {
    en: "[!] WAGNER SHOCK-GUARD BREACH!",
    cs: "[!] PRŮLOM ÚDERNÉ STRÁŽE!",
    uk: "[!] ПРОРИВ ШТУРМОВОЇ ГВАРДІЇ!",
  },
  prigMutinyMortar: {
    en: "[!!] ROSTOV MUTINY MORTAR BARRAGE!",
    cs: "[!!] ROSTOVSKÁ MINOMETNÁ VZPOURA!",
    uk: "[!!] РОСТОВСЬКИЙ МІНОМЕТНИЙ ЗАКОЛОТ!",
  },
  prigHammerJammed: {
    en: "[SHOI-GUUU! HAMMER JAMMED!] +55% DMG!",
    cs: "[ŠOJ-GUUU! KLADIVO ZASEKNUTO!] +55 %!",
    uk: "[ШОЙ-ГУУУ! КУВАЛДУ ЗАКЛИНИЛО!] +55%!",
  },
  volokovCarpet: {
    en: "[★ КАТЮША] ROLLING CARPET!",
    cs: "[★ КАТЮША] KOBERCOVÁ PALBA!",
    uk: "[★ КАТЮША] КИЛИМОВИЙ ЗАЛП!",
  },
  volokovSmoke: {
    en: "[SMOKE] BELOMORKANAL FOG WALL!",
    cs: "[KOUŘ] MLHA Z BĚLOMORKANALU!",
    uk: "[ДИМ] СТІНА БІЛОМОРКАНАЛУ!",
  },
  volokovDrift: {
    en: ">> BEEP BEEP! KATYUSHA DRIFT!",
    cs: ">> TŮTŮ! DRIFT KAŤUŠE!",
    uk: ">> БІ-БІП! ДРИФТ КАТЮШІ!",
  },
  volokovHurricane: {
    en: "[!!] НУ, ПОГОДИ! HURRICANE!",
    cs: "[!!] НУ, ПОГОДИ! HURIKÁN!",
    uk: "[!!] НУ, ПОГОДИ! УРАГАН!",
  },
  volokovCigarToss: {
    en: "[CIGAR] BELOMORKANAL TOSS!",
    cs: "[CIGARETA] HOD BĚLOMORKANALEM!",
    uk: "[ЦИГАРКА] КИДОК БІЛОМОРКАНАЛУ!",
  },
  volokovShoulderTube: {
    en: "[★] SHOULDER KATYUSHA TUBE!",
    cs: "[★] KAŤUŠA Z RAMENE!",
    uk: "[★] РУЧНА ТРУБА КАТЮШІ!",
  },
  volokovWolfPounce: {
    en: ">> НУ, ПОГОДИ! WOLF POUNCE!",
    cs: ">> НУ, ПОГОДИ! VLČÍ SKOK!",
    uk: ">> НУ, ПОГОДИ! ВОВЧИЙ СТРИБОК!",
  },
  auraSuppressed: {
    en: "[AURA SUPPRESSED!]",
    cs: "[AURA POTLAČENA!]",
    uk: "[АУРУ ПРИГЛУШЕНО!]",
  },
  barnArmorCracked: {
    en: "[BARN ARMOR CRACKED!]",
    cs: "[STODOLOVÝ PANCÍŘ PRASKL!]",
    uk: "[САРАЙНУ БРОНЮ ПРОБИТО!]",
  },
  shellCrateLooted: {
    en: "[SHELL CRATE LOOTED!]",
    cs: "[BEDNA S MUNICÍ VYBRÁNA!]",
    uk: "[ЯЩИК БК ЗАТРОФЕЄНО!]",
  },
  bunkerRelaySmashed: {
    en: "[BUNKER RELAY SMASHED!]",
    cs: "[BUNKROVÝ RETRANSLÁTOR ZNIČEN!]",
    uk: "[БУНКЕРНИЙ РЕТРАНСЛЯТОР ЗНИЩЕНО!]",
  },
  embersCleared: {
    en: "[EMBERS CLEARED!] {count}!",
    cs: "[UHLÍKY UHAŠENY!] {count}!",
    uk: "[ЖАРИНИ ЗГАШЕНО!] {count}!",
  },
  leafBlowerUnplugged: {
    en: "LEAF BLOWER UNPLUGGED!!",
    cs: "FUKAR VYPOJEN ZE ZÁSUVKY!!",
    uk: "ПОВІТРОДУВКУ ВИМКНЕНО!!",
  },
  washersDamaged: {
    en: "WASHING MACHINES DAMAGED!",
    cs: "PRAČKY POŠKOZENY!",
    uk: "ПРАЛЬНІ МАШИНИ ПОШКОДЖЕНО!",
  },
  windowSlammed: {
    en: "WINDOW SLAMMED SHUT!",
    cs: "OKNO ZABOUCHNUTO!",
    uk: "ВІКНО ЗАХЛОПНУТО!",
  },
  babaMortarSwoop: {
    en: ">> MORTAR BLITZ SWOOP!",
    cs: ">> NÁLET HMOŽDÍŘE!",
    uk: ">> НАЛІТ СТУПИ!",
  },
  babaPestleHex: {
    en: "[HEX] PESTLE CURSE VOLLEY!",
    cs: "[KLETBA] SALVA TLOUKU!",
    uk: "[ПРОКЛЯТТЯ] ЗАЛП ТОВКАЧА!",
  },
  babaChickenStomp: {
    en: "[!] CHICKEN-LEG TALON STOMP!",
    cs: "[!] DUPOT KUŘÍCH PAŘÁTŮ!",
    uk: "[!] ТУПІТ КУРЯЧИХ ПАЗУРІВ!",
  },
  babaChimneyEmbers: {
    en: "[FIRE] STOVE-CHIMNEY EMBER BARRAGE!",
    cs: "[OHEŇ] ŽHAVÉ UHLÍKY Z KOMÍNA!",
    uk: "[ВОГОНЬ] ЖАР ІЗ ДИМАРЯ ПЕЧІ!",
  },
  babaSaplingsUprooted: {
    en: "[!] WALKING BIRCH COVEN UPROOTED!",
    cs: "[!] BŘEZOVÝ SABAT VYRAŽIL!",
    uk: "[!] БЕРЕЗОВИЙ ШАБАШ ВИРВАВСЯ!",
  },
  potemkinMedkitSeed: {
    en: "+ MEDKIT & SUNFLOWER SEED!",
    cs: "+ LÉKÁRNIČKA A SLUNEČNICE!",
    uk: "+ АПТЕЧКА І НАСІННЯ!",
  },
  potemkinTrap: {
    en: "POTEMKIN TRAP! MATRYOSHKAS + SEED!",
    cs: "POTĚMKINOVA PAST! MATRJOŠKY + SEMÍNKO!",
    uk: "ПОТЬОМКІНСЬКА ПАСТКА! МАТРЬОШКИ + НАСІННЯ!",
  },
  catherineIntroFloater: {
    en: "* CATHERINE II · CARS-BOT 3000! *",
    cs: "* KATEŘINA II. · CARS-BOT 3000! *",
    uk: "* КАТЕРИНА II · CARS-BOT 3000! *",
  },
  catherineRoyalFan: {
    en: "ROYAL FAN!",
    cs: "KRÁLOVSKÝ VĚJÍŘ!",
    uk: "КОРОЛІВСЬКЕ ВІЯЛО!",
  },
  catherineFaberge: {
    en: "FABERGÉ CLUSTER BOMBS!",
    cs: "FABERGÉHO KLASTROVÉ BOMBY!",
    uk: "КАСЕТНІ БОМБИ ФАБЕРЖЕ!",
  },
  catherineLaser: {
    en: "[!] GOVERNOR'S WRATH! LASER!",
    cs: "[!] GUBERNÁTORSKÝ HNĚV! LASER!",
    uk: "[!] ГНІВ ГУБЕРНАТОРА! ЛАЗЕР!",
  },
  catherineArtillery: {
    en: "IMPERIAL ARTILLERY!",
    cs: "IMPERIÁLNÍ DĚLOSTŘELECTVO!",
    uk: "ІМПЕРСЬКА АРТИЛЕРІЯ!",
  },
  catherineBuzzsaw: {
    en: "CRINOLINE BUZZSAW!",
    cs: "CIRKULÁRNÍ KRINOLÍNA!",
    uk: "КРИНОЛІНОВА ЦИРКУЛЯРКА!",
  },
  catherinePotemkin: {
    en: "POTEMKIN VILLAGES!",
    cs: "POTĚMKINOVY VESNICE!",
    uk: "ПОТЬОМКІНСЬКІ СЕЛА!",
  },
  catherineAutocracy: {
    en: "★ ABSOLUTE AUTOCRACY! ★",
    cs: "★ ABSOLUTNÍ SAMODĚRŽAVÍ! ★",
    uk: "★ АБСОЛЮТНЕ САМОДЕРЖАВСТВО! ★",
  },
  cyberTractorHook: {
    en: "CYBER-TRACTOR HOOK! -60% SPEED + CRIT!",
    cs: "KYBER-TRAKTOR HÁK! -60 % RYCHLOST + KRIT!",
    uk: "КІБЕР-ТРАКТОР ГАК! -60% ШВИДКІСТЬ + КРИТ!",
  },
  washerGearStun: {
    en: "★ WHIRLPOOL GEAR JAM! 3s STUN! ★",
    cs: "★ PRAČKA V OZUBENÍ! 3s OMRÁČENÍ! ★",
    uk: "★ ПРАЛКА В ШЕСТЕРНЯХ! 3с ОГЛУШЕННЯ! ★",
  },
  catherineStunnedXp: {
    en: "★ STUNNED! 3s! +XP SHOWER! ★",
    cs: "★ OMRÁČENA! 3s! +SPRŠKA XP! ★",
    uk: "★ ОГЛУШЕНО! 3с! +ДОЩ XP! ★",
  },
  kadyrovHologramDon: {
    en: "HOLOGRAM: DON!!",
    cs: "HOLOGRAM: DON!!",
    uk: "ГОЛОГРАМА: ДОН!!",
  },
  kadyrovCybertruckMg: {
    en: "MG CYBERTRUCK!",
    cs: "CYBERTRUCK S KULOMETEM!",
    uk: "CYBERTRUCK ІЗ КУЛЕМЕТОМ!",
  },
  kadyrovEgoShield: {
    en: "+EGO SHIELD ({layers} LAYERS)!",
    cs: "+EGO ŠTÍT ({layers} VRSTEV)!",
    uk: "+ЕГО-ЩИТ ({layers} ШАРІВ)!",
  },
  kadyrovRemotelyDisabled: {
    en: "REMOTELY DISABLED!",
    cs: "VZDÁLENĚ DEAKTIVOVÁNO!",
    uk: "ВІДКЛЮЧЕНО ВИРОБНИКОМ!",
  },
  kadyrovRetreatFloater: {
    en: "STRATEGIC RETREAT! REAL DANGER!",
    cs: "STRATEGICKÝ ÚSTUP! REÁLNÉ NEBEZPEČÍ!",
    uk: "СТРАТЕГІЧНИЙ ВІДСТУП! СПРАВЖНЯ ЗАГРОЗА!",
  },
  kadyrovBrainRot: {
    en: "DON!! BRAIN-CELL LOSS! (2s)",
    cs: "DON!! ZTRÁTA MOZKOVÝCH BUNĚK! (2s)",
    uk: "ДОН!! ВТРАТА КЛІТИН МОЗКУ! (2с)",
  },
  kadyrovTrafficLightFall: {
    en: "FALLING TRAFFIC LIGHT!",
    cs: "PÁD SEMAFORU!",
    uk: "ПАДІННЯ СВІТЛОФОРА!",
  },
  balloonHurrah: {
    en: "HURRAH?!",
    cs: "HURÁ?!",
    uk: "УРА?!",
  },
  balloonFoamShot: {
    en: "POOF! (FOAM BALL!)",
    cs: "PUF! (PĚNOVÝ MÍČEK!)",
    uk: "ПУФ! (ПОРОЛОН!)",
  },
  balloonBoing: {
    en: "BOING! BOING!",
    cs: "HOP! HOP!",
    uk: "СТРИБ! СКОК!",
  },
  balloonRun: {
    en: "IT'S A BALLOON?! RUN!!",
    cs: "JE TO BALÓN?! UTÍKEJTE!!",
    uk: "ЦЕ КУЛЬКА?! ТІКАЙМО!!",
  },
  vladimirWasherDestroyed: {
    en: "WASHER DESTROYED!",
    cs: "PRAČKA ZNIČENA!",
    uk: "ПРАЛКУ ЗНИЩЕНО!",
  },
  vladimirRedLineFloater: {
    en: "RED LINE!",
    cs: "ČERVENÁ LINIE!",
    uk: "ЧЕРВОНА ЛІНІЯ!",
  },
  vladimirTractorOnWay: {
    en: "BLUE-YELLOW TRACTOR INBOUND! BAIT THE BEAR!",
    cs: "MODRO-ŽLUTÝ TRAKTOR NA CESTĚ! NALÁKEJ MEDVĚDA!",
    uk: "СИНЬО-ЖОВТИЙ ТРАКТОР ЇДЕ! ЗАМАНІТЬ ВЕДМЕДЯ!",
  },
  vladimirOpenWindowsWarn: {
    en: "WATCH OUT! OPEN WINDOWS!",
    cs: "POZOR! OTEVŘENÁ OKNA!",
    uk: "ОБЕРЕЖНО! ВІДЧИНЕНІ ВІКНА!",
  },
  vladimirGoldenChestLabel: {
    en: "GOLDEN CHEST!",
    cs: "ZLATÁ TRUHLA!",
    uk: "ЗОЛОТА СКРИНЯ!",
  },
  vladimirGoldenChestBanner: {
    en: "GOLDEN CHEST: {name} — {effect}",
    cs: "ZLATÁ TRUHLA: {name} — {effect}",
    uk: "ЗОЛОТА СКРИНЯ: {name} — {effect}",
  },
  vladimirNothingHappened: {
    en: "*NOTHING HAPPENED!*",
    cs: "*NIC SE NESTALO!*",
    uk: "*НІЧОГО НЕ СТАЛОСЯ!*",
  },
  vladimirTractorCrit: {
    en: "TRACTOR CRIT -{dmg}!",
    cs: "TRAKTOR KRIT -{dmg}!",
    uk: "ТРАКТОР КРИТ -{dmg}!",
  },
  vladimirOpenWindowFloater: {
    en: "OPEN WINDOW!",
    cs: "OTEVŘENÉ OKNO!",
    uk: "ВІДЧИНЕНЕ ВІКНО!",
  },
  generalHaltRally: {
    en: ">> HALT! RALLY ON ME!",
    cs: ">> STÁT! SHROMÁŽDĚNÍ KE MNĚ!",
    uk: ">> СТІЙ! РІВНЯННЯ НА МЕНЕ!",
  },
  generalRallied: {
    en: "RALLIED!",
    cs: "ZFORMOVÁNO!",
    uk: "ПЕРЕШИКОВАНО!",
  },
  nukeAtomicBlast: {
    en: "[NUKE] ATOMIC BLAST!",
    cs: "[NUKE] ATOMOVÝ VÝBUCH!",
    uk: "[ЯДЕРКА] АТОМНИЙ ВИБУХ!",
  },
  nukeFallout: {
    en: "[NUKE] FALLOUT!",
    cs: "[NUKE] RADIOAKTIVNÍ SPAD!",
    uk: "[ЯДЕРКА] РАДІАЦІЯ!",
  },
  smokeCough: {
    en: "*COUGH* BLINDING SMOKE!",
    cs: "*KUCK* OSLEPUJÍCÍ KOUŘ!",
    uk: "*КХЕ* ЇДКИЙ ДИМ!",
  },
  cauldronEmber: {
    en: "[FIRE] CAULDRON EMBER!",
    cs: "[OHEŇ] ŽHAVÝ UHLÍK!",
    uk: "[ВОГОНЬ] ЖАР ІЗ КАЗАНА!",
  },
  chickenLegSlam: {
    en: "[STOMP] CHICKEN-LEG SLAM!",
    cs: "[DUPOT] ÚDER KUŘÍ NOŽKOU!",
    uk: "[ТУПІТ] УДАР КУРЯЧОЮ ЛАПОЮ!",
  },
  redTapeMortar: {
    en: "[!] RED-TAPE MORTAR!",
    cs: "[!] BYROKRATICKÝ MINOMET!",
    uk: "[!] БЮРОКРАТИЧНИЙ МІНОМЕТ!",
  },
  rubberPopMine: {
    en: "[POP!] RUBBER DECOY MINE!",
    cs: "[PRASK!] GUMOVÁ MINA!",
    uk: "[ПЛЕСК!] ГУМОВА МІНА!",
  },
  mutinyMortar: {
    en: "[!!] MUTINY MORTAR!",
    cs: "[!!] MINOMET VZPOURY!",
    uk: "[!!] МІНОМЕТ ЗАКОЛОТУ!",
  },
  stampede: {
    en: "STAMPEDE!",
    cs: "PANICKÝ ÚPRK!",
    uk: "ТИСНЯВА!",
  },
  prigPhase2: {
    en: "[!!] PHASE 2: ROSTOV MUTINY OVERDRIVE!",
    cs: "[!!] FÁZE 2: ROSTOVSKÁ VZPOURA NA PLNO!",
    uk: "[!!] ФАЗА 2: РОСТОВСЬКИЙ ЗАКОЛОТ НА ФОРСАЖІ!",
  },
  prigSledgeSlam: {
    en: "[!] SLEDGEHAMMER SLAM!",
    cs: "[!] ÚDER PALICÍ!",
    uk: "[!] УДАР КУВАЛДОЮ!",
  },
  prigLeapSlam: {
    en: "[!!] WAGNER LEAP SLAM!",
    cs: "[!!] WAGNERŮV SKOK!",
    uk: "[!!] ВАГНЕРІВСЬКИЙ СТРИБОК!",
  },
  mechOverdrive: {
    en: "[!] DOUBLE #4 PANICKING! OVERDRIVE!",
    cs: "[!] DVOJNÍK #4 PANIKAŘÍ! PŘETÍŽENÍ!",
    uk: "[!] ДВІЙНИК №4 ПАНІКУЄ! ФОРСАЖ!",
  },
  mechSiliconeMask: {
    en: "SILICONE MASK SLIPPING! RED-LINE NOVA!",
    cs: "SILIKONOVÁ MASKA KLUZÁ! ČERVENÁ NOVA!",
    uk: "СИЛІКОНОВА МАСКА СПОЗЛА! ЧЕРВОНА НОВА!",
  },
  mechMeltdown: {
    en: "[NUKE] DOUBLE #4 REACTOR MELTDOWN!",
    cs: "[NUKE] TAVENÍ REAKTORU DVOJNÍKA #4!",
    uk: "[ЯДЕРКА] РОЗПЛАВЛЕННЯ РЕАКТОРА ДВІЙНИКА №4!",
  },
  mechPhoneDead: {
    en: "BUNKER PHONE DISCONNECTED! 5x MINI-NUKES!",
    cs: "BUNKROVÝ TELEFON ODPOJEN! 5× MINI-NUKES!",
    uk: "ТЕЛЕФОН БУНКЕРА ВІДКЛЮЧЕНО! 5× ЯДЕРОК!",
  },
  mechTableShockwave: {
    en: "[!] 20M TABLE SHOCKWAVE!",
    cs: "[!] TLAKOVÁ VLNA 20M STOLU!",
    uk: "[!] ХВИЛЯ 20-МЕТРОВОГО СТОЛУ!",
  },
  mechSarmatBarrage: {
    en: "[!] SARMAT BARRAGE!",
    cs: "[!] SALVA SARMAT!",
    uk: "[!] ЗАЛП САРМАТ!",
  },
  mechRedlineNova: {
    en: "[NUKE] RED-LINE NOVA!",
    cs: "[NUKE] NOVA ČERVENÉ LINIE!",
    uk: "[ЯДЕРКА] НОВА ЧЕРВОНОЇ ЛІНІЇ!",
  },
  mechKremlinGuard: {
    en: "[!] KREMLIN GUARD DEPLOYED!",
    cs: "[!] KREMELSKÁ STRÁŽ VYSAZENA!",
    uk: "[!] КРЕМЛІВСЬКУ ВАРТУ ВИСАДЖЕНО!",
  },
  volokovWrecked: {
    en: "[!!] KATYUSHA WRECKED! WOLF ON FOOT!",
    cs: "[!!] KAŤUŠA ZNIČENA! VLK PĚŠKY!",
    uk: "[!!] КАТЮШУ ЗНИЩЕНО! ВОВК ПІШКИ!",
  },
  volokovOverdrive: {
    en: "[!!] CHAIN-SMOKING KATYUSHA OVERDRIVE!",
    cs: "[!!] ZAKOUŘENÉ PŘETÍŽENÍ KAŤUŠE!",
    uk: "[!!] ДИМОВИЙ ФОРСАЖ КАТЮШІ!",
  },
  volokovWolfPack: {
    en: "[!] WOLF PACK ESCORT DEPLOYED!",
    cs: "[!] VLČÍ SMEČKA VYSAZENA!",
    uk: "[!] ВОВЧУ ЗГРАЮ ВИСАДЖЕНО!",
  },
  babaStage2Rises: {
    en: "[!!] STAGE 2: IZBUSHKA MK-Z RISES!",
    cs: "[!!] FÁZE 2: IZBUŠKA MK-Z POVSTÁVÁ!",
    uk: "[!!] ЕТАП 2: ІЗБУШКА MK-Z ПІДІЙМАЄТЬСЯ!",
  },
  catherineRusifikace: {
    en: "INDUSTRIAL RUSSIFICATION!",
    cs: "INDUSTRIÁLNÍ RUSIFIKACE!",
    uk: "ІНДУСТРІАЛЬНА РУСИФІКАЦІЯ!",
  },
  kadyrovExitedTruck: {
    en: "EXITED CYBERTRUCK!",
    cs: "VYLEZL Z CYBERTRUCKU!",
    uk: "ВИЛІЗ ІЗ CYBERTRUCK!",
  },
  vladimirNewWashers: {
    en: "NEW WASHING MACHINES ARRIVED!",
    cs: "NOVÉ PRAČKY DORAZILY!",
    uk: "НОВІ ПРАЛКИ ПРИБУЛИ!",
  },
  vladimirLongTableHit: {
    en: "LONG TABLE!",
    cs: "DLOUHÝ STŮL!",
    uk: "ДОВГИЙ СТІЛ!",
  },
  vladimirBearAttacks: {
    en: "MECHA-BEAR ATTACKS!",
    cs: "MECHA-MEDVĚD ÚTOČÍ!",
    uk: "МЕХА-ВЕДМІДЬ АТАКУЄ!",
  },
  vladimirBackingAway: {
    en: "BACKING AWAY! STAY BACK!",
    cs: "COUVÁ! NECHOĎ KE MNĚ!",
    uk: "ВІДСТУПАЄ! НЕ ПІДХОДЬ!",
  },
  bukhankaDeployed: {
    en: "BUKHANKA DEPLOYED!",
    cs: "BUCHANKA VYLOŽILA!",
    uk: "БУХАНКА РОЗВАНТАЖИЛАСЬ!",
  },
  selfieFlash: {
    en: "SELFIE FLASH!",
    cs: "SELFIE BLESK!",
    uk: "СЕЛФІ-СПАЛАХ!",
  },
  selfiePoseDodge: {
    en: "SELFIE POSE! DODGE!",
    cs: "SELFIE PÓZA! UHNI!",
    uk: "СЕЛФІ-ПОЗА! УХИЛЯЙСЯ!",
  },
  bearHoneyTrap: {
    en: "BEAR HONEY-TRAP!",
    cs: "MEDVĚDÍ PAST!",
    uk: "ВЕДМЕЖА ПАСТКА!",
  },
  generalProtectMedals: {
    en: "GUARDS! PROTECT MY MEDALS!",
    cs: "STRÁŽE! CHRAŇTE MOJE METÁLY!",
    uk: "ОХОРОНА! БЕРЕЖІТЬ МОЇ МЕДАЛІ!",
  },
  generalMyAppliance: {
    en: "MY APPLIANCE! CHARGE!",
    cs: "MOJE PRAČKA! ÚTOK!",
    uk: "МОЯ ПРАЛКА! УПЕРЕД!",
  },
  generalShoutWasher: {
    en: ">> THAT WASHER IS MINE!",
    cs: ">> TA PRAČKA JE MOJE!",
    uk: ">> ЦЯ ПРАЛКА МОЯ!",
  },
  generalShoutIgnore: {
    en: ">> IGNORE THE WASHER! CHARGE!",
    cs: ">> IGNORUJTE PRAČKU! ÚTOK!",
    uk: ">> НЕ ЗВЕРТАЙТЕ УВАГИ НА ПРАЛКУ! В АТАКУ!",
  },
  generalShoutForward: {
    en: ">> FORWARD! FASTER!",
    cs: ">> VPŘED! RYCHLEJI!",
    uk: ">> УПЕРЕД! ШВИДШЕ!",
  },
  generalShoutNoRetreat: {
    en: ">> NO RETREAT! ATTACK!",
    cs: ">> ŽÁDNÝ ÚSTUP! ÚTOK!",
    uk: ">> ЖОДНОГО ВІДСТУПУ! В АТАКУ!",
  },
  generalShoutBoots: {
    en: ">> MOVE THOSE BOOTS!",
    cs: ">> HÝBEJTE TĚMI BOTAMI!",
    uk: ">> ВОРУШІТЬ ЧОБІТЬМИ!",
  },
  flannelSabotage: {
    en: "* FLANNEL SABOTAGE! *",
    cs: "* FLANELOVÁ SABOTÁŽ! *",
    uk: "* ФЛАНЕЛЕВИЙ САБОТАЖ! *",
  },
  flannelStrike: {
    en: "* FLANNEL STRIKE! *",
    cs: "* FLANELOVÝ ÚDER! *",
    uk: "* ФЛАНЕЛЕВИЙ УДАР! *",
  },
  s400Punctured: {
    en: "S-400 PUNCTURED! (-35%)",
    cs: "S-400 PROPÍCHNUTA! (-35 %)",
    uk: "S-400 ПРОБИТО! (-35%)",
  },
  vladimirCloneHits: {
    en: "DOUBLE? ({hits})",
    cs: "DVOJNÍK? ({hits})",
    uk: "ДВІЙНИК? ({hits})",
  },
  kadyrovHologramFound: {
    en: "HOLOGRAM! FIND THE GAS STATION!",
    cs: "HOLOGRAM! NAJDI BENZÍNKU!",
    uk: "ГОЛОГРАМА! ШУКАЙ ЗАПРАВКУ!",
  },
  copeCageBreached: {
    en: "[!] COPE CAGE BREACHED!",
    cs: "[!] KLEC PRORAŽENA!",
    uk: "[!] МАНГАЛ ПРОБИТО!",
  },
  medalsScattered: {
    en: "* MEDALS SCATTERED!",
    cs: "* METÁLY ROZMETÁNY!",
    uk: "* МЕДАЛІ РОЗСИПАНІ!",
  },
  holdOnMisha: {
    en: "HOLD ON, MISHA!",
    cs: "DRŽ SE, MÍŠO!",
    uk: "ТРИМАЙСЯ, МІШО!",
  },
  balloonDefeated: {
    en: "* WHITE FLAG! PRANKED!! *",
    cs: "* BÍLÁ VLAJKA! NACHYTÁVKA!! *",
    uk: "* БІЛИЙ ПРАПОР! РОЗІГРАШ!! *",
  },
  kadyrovDefeated: {
    en: "* COL. GEN. 'DON' KADYROV DEFEATED! *",
    cs: "* GENPLK. ‚DON‘ KADYROV PORAŽEN! *",
    uk: "* ГЕН.-ПОЛК. «ДОН» КАДИРОВА ПОДОЛАНО! *",
  },
  catherineDefeated: {
    en: "* CARS-BOT 3000 DEMOLISHED! *",
    cs: "* CARS-BOT 3000 ZDEMOLOVÁN! *",
    uk: "* CARS-BOT 3000 РОЗТРОЩЕНО! *",
  },
  babaDefeated: {
    en: "* BABA YAGA & IZBUSHKA MK-Z BANISHED! *",
    cs: "* BABA JAGA A IZBUŠKA MK-Z VYHNÁNY! *",
    uk: "* БАБУ ЯГУ ТА ІЗБУШКУ MK-Z ВИГНАНО! *",
  },
  volokovDefeated: {
    en: "* НУ, ПОГОДИ! GEN. VOLOKOV & KATYUSHA SCRAPPED! *",
    cs: "* НУ, ПОГОДИ! GEN. VOLOKOV A KAŤUŠA SEŠROTOVÁNI! *",
    uk: "* НУ, ПОГОДИ! ГЕН. ВОЛОКОВ І КАТЮША В БРУХТІ! *",
  },
  mechDefeated: {
    en: "* DOUBLE #4 EJECTED! MECH SCRAPPED! *",
    cs: "* DVOJNÍK #4 KATAPULTOVÁN! MECH NA ŠROT! *",
    uk: "* ДВІЙНИКА №4 КАТАПУЛЬТОВАНО! МЕХА ЗНИЩЕНО! *",
  },
  prigDefeated: {
    en: "* BIG ZOMBIE PRIGOZHIN DEFEATED! *",
    cs: "* VELKÝ ZOMBIE PRIGOŽIN PORAŽEN! *",
    uk: "* ВЕЛИКОГО ЗОМБІ-ПРИГОЖИНА ПОДОЛАНО! *",
  },
  s400Defeated: {
    en: "* S-400 OBLITERATED! *",
    cs: "* S-400 ROZPRÁŠENA! *",
    uk: "* S-400 ЗНИЩЕНО! *",
  },
  bukhankaPinata: {
    en: "BUKHANKA PINATA! (+10 XP)",
    cs: "BUCHANKA PIŇATA! (+10 XP)",
    uk: "БУХАНКА-ПІНЬЯТА! (+10 XP)",
  },
  bukhankaUnloaded: {
    en: "BUKHANKA UNLOADED!",
    cs: "BUCHANKA VYLOŽENA!",
    uk: "БУХАНКА РОЗВАНТАЖИЛАСЬ!",
  },
  matryoshkaSplit: {
    en: "MATRYOSHKA SPLIT ×3!",
    cs: "MATRJOŠKA ROZPAD ×3!",
    uk: "МАТРЬОШКА РОЗКОЛ ×3!",
  },
  retreatFloater: {
    en: "RETREAT!",
    cs: "ÚSTUP!",
    uk: "ВІДСТУП!",
  },
  popArticle5Combo: {
    en: "POP! ARTICLE 5 COMBO!",
    cs: "PRÁSK! KOMBO ČLÁNKU 5!",
    uk: "ЛУСЬ! КОМБО СТАТТІ 5!",
  },
} as const;
