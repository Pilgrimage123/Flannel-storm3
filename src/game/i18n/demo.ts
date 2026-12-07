import type { DemoBeatId } from "../demoMovie";
import type { Localized } from "./types";

export const DEMO_SPEAKERS = {
  pavel: { en: "PETR PAVEL", cs: "PETR PAVEL", uk: "ПЕТР ПАВЕЛ" },
  eva: { en: "EVA PAVLOVA", cs: "EVA PAVLOVÁ", uk: "ЕВА ПАВЛОВА" },
} as const;

export const DEMO_DIALOGUE_TEXT: readonly Localized[] = [
  {
    en: "EVA, LOOK AT THIS! THEY ARE STEALING WASHING MACHINES IN UKRAINE!",
    cs: "EVO, PODÍVEJ SE NA TO! NA UKRAJINĚ KRADOU PRAČKY!",
    uk: "ЕВО, ПОДИВИСЬ НА ЦЕ! ВОНИ В УКРАЇНІ ПРАЛЬНІ МАШИНИ КРАДУТЬ!",
  },
  {
    en: "PETR, PUT THE PAPER DOWN. WE ARE FLYING TO A NATO SUMMIT IN BRUSSELS.",
    cs: "PETŘE, ODLOŽ TY NOVINY. LETÍME NA SUMMIT NATO DO BRUSELU.",
    uk: "ПЕТРЕ, ВІДКЛАДИ ГАЗЕТУ. МИ ЛЕТИМО НА САМІТ НАТО В БРЮССЕЛЬ.",
  },
  {
    en: "BRUSSELS HAS CROISSANTS. UKRAINE NEEDS 155MM SHELLS AND ONE FLANNEL SHIRT.",
    cs: "V BRUSELU MAJÍ CROISSANTY. UKRAJINA POTŘEBUJE 155MM GRANÁTY A FLANELKU.",
    uk: "У БРЮССЕЛІ Є КРУАСАНИ. УКРАЇНІ ПОТРІБНІ 155-ММ СНАРЯДИ І ФЛАНЕЛЕВА СОРОЧКА.",
  },
  {
    en: "YOU ARE THE PRESIDENT OF CZECHIA! YOU CANNOT JUMP OUT OF AIR FORCE ONE!",
    cs: "JSI PREZIDENT ČESKA! NEMŮŽEŠ VYSKOČIT Z PREZIDENTSKÉHO SPECIÁLU!",
    uk: "ТИ ПРЕЗИДЕНТ ЧЕХІЇ! ТИ НЕ МОЖЕШ ВИСТРИБНУТИ З БОРТУ №1!",
  },
  {
    en: "TECHNICALLY IT IS AN AIRBUS A319. AND I PACKED A VERY RELIABLE PARACHUTE.",
    cs: "TECHNICKY JE TO AIRBUS A319. A ZABALIL JSEM SI VELMI SPOLEHLIVÝ PADÁK.",
    uk: "ТЕХНІЧНО ЦЕ AIRBUS A319. І Я ВЗЯВ ДУЖЕ НАДІЙНИЙ ПАРАШУТ.",
  },
  {
    en: "YOU PROMISED A QUIET STATE VISIT! NO MOTORCYCLES, NO SKYDIVING, NO TANKS!",
    cs: "SLÍBIL JSI KLIDNOU STÁTNÍ NÁVŠTĚVU! ŽÁDNÉ MOTORKY, ŽÁDNÉ SESKOKY, ŽÁDNÉ TANKY!",
    uk: "ТИ ОБІЦЯВ СПОКІЙНИЙ ВІЗИТ! ЖОДНИХ МОТОЦИКЛІВ, СТРИБКІВ І ТАНКІВ!",
  },
  {
    en: "I LEFT THE BMW BIKE AT HOME! I ONLY BROUGHT MY CZ BREN 2 AND AVIATORS.",
    cs: "MOTORKU BMW JSEM NECHAL DOMA! VZAL JSEM JEN CZ BREN 2 A LETECKÉ BRÝLE.",
    uk: "Я ЛИШИВ МОТОЦИКЛ BMW ВДОМА! ВЗЯВ ЛИШЕ CZ BREN 2 І АВІАТОРИ.",
  },
  {
    en: "IS THAT WHY MY SUITCASE WAS FULL OF AMMO CRATES INSTEAD OF MY SHOES?!",
    cs: "PROTO BYL MŮJ KUFR PLNÝ BEDEN S MUNICÍ MÍSTO MÝCH BOT?!",
    uk: "ТО ЦЕ ТОМУ МОЯ ВАЛІЗА БУЛА ПОВНА ЯЩИКІВ ІЗ БК ЗАМІСТЬ ТУФЕЛЬ?!",
  },
  {
    en: "CZECH AMMUNITION INITIATIVE, DEAR. VERY TACTICAL CARRY-ON LUGGAGE.",
    cs: "ČESKÁ MUNIČNÍ INICIATIVA, DRAHÁ. VELMI TAKTICKÉ PŘÍRUČNÍ ZAVAZADLO.",
    uk: "ЧЕСЬКА СНАРЯДНА ІНІЦІАТИВА, КОХАНА. ДУЖЕ ТАКТИЧНА РУЧНА ПОКЛАЖА.",
  },
  {
    en: "PETR, BE SERIOUS! THERE ARE DRONES, ARTILLERY, AND GENERALS DOWN THERE!",
    cs: "PETŘE, NEBLÁZNI! DOLE JSOU DRONY, DĚLOSTŘELECTVO A GENERÁLOVÉ!",
    uk: "ПЕТРЕ, БУДЬ СЕРЙОЗНИМ! ТАМ УНИЗУ ДРОНИ, АРТИЛЕРІЯ І ГЕНЕРАЛИ!",
  },
  {
    en: "AND BRAVE UKRAINIANS HOLDING THE LINE FOR EUROPE. I CANNOT JUST WATCH.",
    cs: "A STATEČNÍ UKRAJINCI, KTEŘÍ DRŽÍ LINII ZA EVROPU. NEMŮŽU JEN PŘIHLÍŽET.",
    uk: "І ХОРОБРІ УКРАЇНЦІ, ЯКІ ТРИМАЮТЬ ФРОНТ ЗА ЄВРОПУ. Я НЕ МОЖУ ПРОСТО СПОСТЕРІГАТИ.",
  },
  {
    en: "SEND MORE HOWITZERS! DO NOT SEND MY HUSBAND OUT A HATCH AT 10,000 METERS!",
    cs: "POŠLETE VÍC HOUFNIC! NEPOSÍLEJTE MI MANŽELA Z DVEŘÍ V DESETI TISÍCÍCH METRECH!",
    uk: "ВІДПРАВЛЯЙТЕ БІЛЬШЕ ГАУБИЦЬ! НЕ ВИКИДАЙТЕ МОГО ЧОЛОВІКА В ЛЮК НА 10 000 МЕТРАХ!",
  },
  {
    en: "THEIR 3-DAY PLAN IS ON DAY 1,400. SOMEONE HAS TO FILE THE PAPERWORK.",
    cs: "JEJICH TŘÍDENNÍ PLÁN JE V 1 400. DNI. NĚKDO TO PAPÍROVÁNÍ MUSÍ UZAVŘÍT.",
    uk: "ЇХНІЙ 3-ДЕННИЙ ПЛАН ТРИВАЄ 1400-Й ДЕНЬ. ХТОСЬ МАЄ ЗАКРИТИ ВІДОМІСТЬ.",
  },
  {
    en: "WHAT ABOUT PROTOCOL?! WHAT WILL I TELL THE PRESS CORPS BACK IN PRAGUE?!",
    cs: "A CO PROTOKOL?! CO ŘEKNU NOVINÁŘŮM DOMA V PRAZE?!",
    uk: "А ЯК ЖЕ ПРОТОКОЛ?! ЩО Я СКАЖУ ПРЕСІ В ПРАЗІ?!",
  },
  {
    en: "TELL THEM THE PRESIDENT STEPPED OUT FOR FRESH AIR AND SUNFLOWERS.",
    cs: "ŘEKNI JIM, ŽE SI PREZIDENT ODSKOČIL NA ČERSTVÝ VZDUCH A SLUNEČNICE.",
    uk: "СКАЖИ, ЩО ПРЕЗИДЕНТ ВИЙШОВ ПОДИХАТИ СВІЖИМ ПОВІТРЯМ І ПО СОНЯШНИКИ.",
  },
  {
    en: "PETR PAVEL! IF YOU RUIN THAT SUIT, YOU ARE SLEEPING ON THE COUCH!",
    cs: "PETŘE PAVLE! JESTLI ZNIČÍŠ TEN OBLEK, SPÍŠ NA GAUČI!",
    uk: "ПЕТРЕ ПАВЛЕ! ЯКЩО ЗІПСУЄШ КОСТЮМ, СПАТИМЕШ НА ДИВАНІ!",
  },
  {
    en: "SMART THINKING, EVA. THAT IS WHY I AM CHANGING INTO THE RED FLANNEL.",
    cs: "CHYTRÉ, EVO. PROTO SE PRÁVĚ PŘEVLÉKÁM DO ČERVENÉ FLANELKY.",
    uk: "СЛУШНА ДУМКА, ЕВО. ТОМУ Я ПЕРЕВТЯГАЮСЬ У ЧЕРВОНУ ФЛАНЕЛЬ.",
  },
  {
    en: "OH BOZE... AT LEAST CALL ME WHEN YOU LAND. AND DON'T FORGET YOUR SCARF!",
    cs: "ACH BOŽE... ASPOŇ MI ZAVOLEJ, AŽ PŘISTANEŠ. A NEZAPOMEŇ SI ŠÁLU!",
    uk: "О БОЖЕ... ХОЧА Б ЗАТЕЛЕФОНУЙ, ЯК ПРИЗЕМЛИШСЯ. І НЕ ЗАБУДЬ ШАРФ!",
  },
];

export const DEMO_BEATS_COPY: Record<DemoBeatId, Localized<{ title: string; subtitle: string }>> = {
  flight: {
    en: {
      title: "AIR FORCE ONE · CZECHIA",
      subtitle: "ALTITUDE 10,000 M · PRAGUE -> EASTERN FLANK",
    },
    cs: {
      title: "AIR FORCE ONE · ČESKO",
      subtitle: "VÝŠKA 10 000 M · PRAHA -> VÝCHODNÍ KŘÍDLO",
    },
    uk: {
      title: "БОРТ №1 · ЧЕХІЯ",
      subtitle: "ВИСОТА 10 000 М · ПРАГА -> СХІДНИЙ ФЛАНГ",
    },
  },
  newspaper: {
    en: {
      title: "MORNING BRIEFING",
      subtitle: "HEADLINE: 'WASHING MACHINES STOLEN AT THE FRONT!'",
    },
    cs: {
      title: "RANNÍ TISK",
      subtitle: "TITULEK: ‚NA FRONTĚ KRADOU PRAČKY!‘",
    },
    uk: {
      title: "РАНКОВЕ ЗВЕДЕННЯ",
      subtitle: "ЗАГОЛОВОК: «НА ФРОНТІ КРАДУТЬ ПРАЛЬНІ МАШИНИ!»",
    },
  },
  eva_dialogue: {
    en: {
      title: "EVA'S VETO (75S)",
      subtitle: "CABIN DEBATE · FIRST LADY EVA PAVLOVA VS. GENERAL PAVEL",
    },
    cs: {
      title: "EVINO VETO (75 S)",
      subtitle: "DEBATA V KABINĚ · PRVNÍ DÁMA EVA PAVLOVÁ VS. GENERÁL PAVEL",
    },
    uk: {
      title: "ВЕТО ЕВИ (75 С)",
      subtitle: "СУПЕРЕЧКА В САЛОНІ · ПЕРША ЛЕДІ ЕВА ПАВЛОВА VS. ГЕНЕРАЛ ПАВЕЛ",
    },
  },
  flannel_jump: {
    en: {
      title: "GOING FLANNEL",
      subtitle: "GENERAL PAVEL: 'HOLD MY PILSNER. TAKING THE SHORTCUT.'",
    },
    cs: {
      title: "NASAZENÍ FLANELU",
      subtitle: "GENERÁL PAVEL: ‚PODRŽ MI PLZEŇ. BERU TO ZKRATKOU.‘",
    },
    uk: {
      title: "ПЕРЕХІД У ФЛАНЕЛЬ",
      subtitle: "ГЕНЕРАЛ ПАВЕЛ: «ПОТРИМАЙ ПЛЬЗЕНЬ. ЗРІЖУ ДОРОГУ.»",
    },
  },
  parachute: {
    en: {
      title: "HALO DROP · UKRAINE",
      subtitle: "CHUTE DEPLOYED · TARGETING UKRAINIAN CROSSROADS",
    },
    cs: {
      title: "SESKOK HALO · UKRAJINA",
      subtitle: "PADÁK OTEVŘEN · CÍL UKRAJINSKÁ KŘIŽOVATKA",
    },
    uk: {
      title: "ДЕСАНТ HALO · УКРАЇНА",
      subtitle: "КУПОЛ РОЗКРИТО · КУРС НА УКРАЇНСЬКЕ ПЕРЕХРЕСТЯ",
    },
  },
  touchdown: {
    en: {
      title: "TOUCHDOWN",
      subtitle: "GENERAL PAVEL HAS LANDED · OPERATION: FLANNEL STORM",
    },
    cs: {
      title: "PŘISTÁNÍ",
      subtitle: "GENERÁL PAVEL PŘISTÁL · OPERATION: FLANNEL STORM",
    },
    uk: {
      title: "ПРИЗЕМЛЕННЯ",
      subtitle: "ГЕНЕРАЛ ПАВЕЛ ВИСАДИВСЯ · OPERATION: FLANNEL STORM",
    },
  },
};

export const DEMO_EXTRA_COPY = {
  debateSubtitle: {
    en: "{speaker} ({line}/{total}) · CABIN DEBATE OVER UKRAINE",
    cs: "{speaker} ({line}/{total}) · DEBATA NAD UKRAJINOU",
    uk: "{speaker} ({line}/{total}) · ДЕБАТИ НАД УКРАЇНОЮ",
  },
  bubbleWashers: {
    en: "WASHING MACHINES?! NOT ON MY WATCH.",
    cs: "PRAČKY?! PŘES MOU MRTVOLU.",
    uk: "ПРАЛЬНІ МАШИНИ?! ТІЛЬКИ ЧЕРЕЗ МІЙ ТРУП.",
  },
  bubbleShortcut: {
    en: "HOLD MY PILSNER, EVA! TAKING THE SHORTCUT!",
    cs: "PODRŽ MI PLZEŇ, EVO! BERU TO ZKRATKOU!",
    uk: "ПОТРИМАЙ ПЛЬЗЕНЬ, ЕВО! ЗРІЗАЮ ДОРОГУ!",
  },
  bubbleAirmail: {
    en: "ARTICLE 5 AIRMAIL. SLAVA UKRAINI!",
    cs: "LETECKÁ POŠTA ČLÁNKU 5. SLÁVA UKRAJINĚ!",
    uk: "АВІАПОШТА СТАТТІ 5. СЛАВА УКРАЇНІ!",
  },
  jetLabel: {
    en: "OK-BYR · AIR FORCE ONE CZ",
    cs: "OK-BYR · PREZIDENTSKÝ SPECIÁL ČR",
    uk: "OK-BYR · БОРТ №1 ЧЕХІЇ",
  },
  doorJump: {
    en: "JUMP! EXIT",
    cs: "SKOK! VÝSTUP",
    uk: "СТРИБОК! ВИХІД",
  },
  doorLock: {
    en: "CABIN LOCK",
    cs: "DVEŘE ZAVŘENY",
    uk: "ЛЮК ЗАМКНЕНО",
  },
  paperMasthead: {
    en: "DENNI TISK · PRAHA",
    cs: "DENNÍ TISK · PRAHA",
    uk: "ЩОДЕННА ПРЕСА · ПРАГА",
  },
  paperEdition: {
    en: "SPECIAL EDITION",
    cs: "ZVLÁŠTNÍ VYDÁNÍ",
    uk: "СПЕЦВИПУСК",
  },
  paperHeadline: {
    en: "WASHING MACHINES STOLEN!",
    cs: "NA FRONTĚ KRADOU PRAČKY!",
    uk: "ВИКРАДЕНО ПРАЛЬНІ МАШИНИ!",
  },
  paperFrontAlert: {
    en: "FRONT ALERT:",
    cs: "HLÁŠENÍ Z FRONTY:",
    uk: "ТРИВОГА НА ФРОНТІ:",
  },
  paperBody: {
    en: "INVADERS LOOTING INDESIT UNITS IN UKRAINIAN SECTOR 01.",
    cs: "OKUPANTI RABUJÍ PRAČKY INDESIT V UKRAJINSKÉM SEKTORU 01.",
    uk: "ОКУПАНТИ МАРОДЕРЯТЬ ПРАЛКИ INDESIT В УКРАЇНСЬКОМУ СЕКТОРІ 01.",
  },
  paperKremlin: {
    en: "KREMLIN UPDATE:",
    cs: "ZPRÁVA Z KREMLU:",
    uk: "ЗВЕДЕННЯ КРЕМЛЯ:",
  },
  paperPlan: {
    en: "3-DAY PLAN: DAY 1,400",
    cs: "3DENNÍ PLÁN: DEN 1 400",
    uk: "3-ДЕННИЙ ПЛАН: ДЕНЬ 1400",
  },
  paperStatus: {
    en: "STATUS: NEED PAVEL.",
    cs: "STAV: NUTNÝ PAVEL.",
    uk: "СТАТУС: ПОТРІБЕН ПАВЕЛ.",
  },
  altitudeLabel: {
    en: "ALT {meters}M",
    cs: "VÝŠKA {meters} M",
    uk: "ВИСОТА {meters} М",
  },
  touchdownHeadline: {
    en: "GENERAL PAVEL HAS LANDED",
    cs: "GENERÁL PAVEL PŘISTÁL",
    uk: "ГЕНЕРАЛ ПАВЕЛ ВИСАДИВСЯ",
  },
  touchdownSubtitle: {
    en: "OPERATION: FLANNEL STORM · READY TO DEPLOY",
    cs: "OPERATION: FLANNEL STORM · PŘIPRAVEN K NASAZENÍ",
    uk: "OPERATION: FLANNEL STORM · ГОТОВИЙ ДО БОЮ",
  },
} as const;
