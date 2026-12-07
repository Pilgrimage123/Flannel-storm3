import type { DemoBeatId, DemoPanelId } from "../demoMovie";
import type { Localized } from "./types";

export const DEMO_SPEAKERS = {
  pavel: { en: "PETR PAVEL", cs: "PETR PAVEL", uk: "ПЕТР ПАВЕЛ" },
  eva: { en: "EVA PAVLOVA", cs: "EVA PAVLOVÁ", uk: "ЕВА ПАВЛОВА" },
  pilot: { en: "PILOT", cs: "PILOT", uk: "ПІЛОТ" },
} as const;

export const DEMO_DIALOGUE_TEXT: readonly Localized[] = [
  {
    en: "I HAVE TO DO SOMETHING ABOUT THIS.",
    cs: "S tím musím něco udělat.",
    uk: "Я маю щось із цим зробити.",
  },
  {
    en: "DON'T BE CRAZY, DAD, WE HAVE A RIGHT TO REST! THIS MONTH YOU ALREADY VOTED ONCE AND LAID TWO WREATHS.",
    cs: "Neblázni, táto, máme přece právo na odpočinek! Tenhle měsíc už jsi byl jednou u voleb a položil dva věnce.",
    uk: "Не дурій, тату, ми ж маємо право на відпочинок! Цього місяця ти вже раз голосував і поклав два вінки.",
  },
  {
    en: "TURN IT AROUND TO UKRAINE.",
    cs: "Otočte to na Ukrajinu.",
    uk: "Повертайте на Україну.",
  },
  {
    en: "ROGER THAT!",
    cs: "ROGER THAT!",
    uk: "ROGER THAT!",
  },
  {
    en: "SO NO SHOPPING IN PARIS AGAIN. ISN'T IT ENOUGH THAT I DO THIS TERRIBLE JOB WITH YOU FOR FREE?",
    cs: "Takže moje nákupy v Paříži zase nebudou. Nestačí, že s tebou dělám tuhle hroznou práci zadarmo?",
    uk: "Отже, мого шопінгу в Парижі знову не буде. Хіба мало того, що я роблю з тобою цю жахливу роботу безкоштовно?",
  },
  {
    en: "I’ll be back.",
    cs: "I’ll be back.",
    uk: "I’ll be back.",
  },
  {
    en: "Putin will pay for how he hurt the Czech nation.",
    cs: "Putin zaplatí za to, jak ublížil českému národu.",
    uk: "Путін заплатить за те, як він скривдив чеський народ.",
  },
];

export const DEMO_BEATS_COPY: Record<DemoBeatId, Localized<{ title: string; subtitle: string }>> = {
  cabin_headline: {
    en: {
      title: "PRESIDENTIAL JET · CABIN",
      subtitle: "HEADLINE: 'CZECHS ARE ALREADY TIRED OF THE WAR IN UKRAINE'",
    },
    cs: {
      title: "INTERIÉR SPECIÁLU · DEN",
      subtitle: "TITULEK: „ČEŠI JSOU UŽ UNAVENÍ Z VÁLKY NA UKRAJINĚ“",
    },
    uk: {
      title: "САЛОН БОРТУ №1 · ДЕНЬ",
      subtitle: "ЗАГОЛОВОК: «ЧЕХИ ВЖЕ ВТОМИЛИСЯ ВІД ВІЙНИ В УКРАЇНІ»",
    },
  },
  ekonomika: {
    en: {
      title: "ECONOMY · CALM 80 %",
      subtitle: "HIGH OIL & GAS PRICES — CYCLING TO THE COTTAGE THIS YEAR!",
    },
    cs: {
      title: "RUBRIKA EKONOMIKA · KLID 80 %",
      subtitle: "VYSOKÉ CENY ROPY A PLYNU – NA CHALUPU SE LETOS JEDE NA KOLE!",
    },
    uk: {
      title: "ЕКОНОМІКА · СПОКІЙ 80 %",
      subtitle: "ВИСОКІ ЦІНИ НА НАФТУ Й ГАЗ — НА ДАЧУ ЦЬОГО РОКУ ВЕЛОСИПЕДОМ!",
    },
  },
  hlas_lidu: {
    en: {
      title: "VOICE OF THE PEOPLE · CALM 40 %",
      subtitle: "MARTINA (31): BORING TV WAR! · TOMAS (48): STOLEN MUSHROOMS & GRILLS!",
    },
    cs: {
      title: "SLOUPEK HLAS LIDU · KLID 40 %",
      subtitle: "MARTINA (31): VÁLKA V TV JE NUDA! · TOMÁŠ (48): VYSBÍRANÉ HOUBY A GRILY!",
    },
    uk: {
      title: "ГОЛОС НАРОДУ · СПОКІЙ 40 %",
      subtitle: "МАРТИНА (31): ВІЙНА В ТБ НУДНА! · ТОМАШ (48): ЗІБРАНІ ГРИБИ Й ГРИЛІ!",
    },
  },
  gastro: {
    en: {
      title: "GASTRO · CALM 15 %",
      subtitle: "BORSCHT & VARENYKY INVADING! LUNCH MENUS REPORT SVICKOVA CRISIS.",
    },
    cs: {
      title: "RUBRIKA GASTRO · KLID 15 %",
      subtitle: "ČECHŮM UŽ SE BORŠČ A VARENIKY ZAJÍDAJÍ! KRIZE SVÍČKOVÉ.",
    },
    uk: {
      title: "ГАСТРО · СПОКІЙ 15 %",
      subtitle: "БОРЩ І ВАРЕНИКИ НАБРИДЛИ! ОБІДНІ МЕНЮ ЗВІТУЮТЬ ПРО КРИЗУ СВІЧКОВОЇ.",
    },
  },
  kultura_overload: {
    en: {
      title: "CULTURE · CRITICAL HIT! 0 %",
      subtitle: "SHOCK! POLINA DOMINATED SUPERSTAR & TOOK SPOTS FROM TRUE CZECH SLOVAKS!",
    },
    cs: {
      title: "RUBRIKA KULTURA · OVERLOAD 0 %",
      subtitle: "ŠOK! POLINA OVLÁDLA SUPERSTAR A ZABÍRÁ MÍSTO PRAVÝM ČESKÝM SLOVÁKŮM!",
    },
    uk: {
      title: "КУЛЬТУРА · OVERLOAD 0 %",
      subtitle: "ШОК! ПОЛІНА ПІДКОРИЛА SUPERSTAR І ЗАЙМАЄ МІСЦЕ СПРАВЖНІХ ЧЕСЬКИХ СЛОВАКІВ!",
    },
  },
  turn_ukraine: {
    en: {
      title: "TURN IT TO UKRAINE · 90°",
      subtitle: "PETR PAVEL: 'I’LL BE BACK.' · OPERATION: FLANNEL STORM",
    },
    cs: {
      title: "OTOČTE TO NA UKRAJINU · 90°",
      subtitle: "PETR PAVEL: „I’LL BE BACK.“ · OPERATION: FLANNEL STORM",
    },
    uk: {
      title: "ПОВЕРТАЙТЕ НА УКРАЇНУ · 90°",
      subtitle: "ПЕТР ПАВЕЛ: «I’LL BE BACK.» · OPERATION: FLANNEL STORM",
    },
  },
  armory_door: {
    en: {
      title: "NON-DIPLOMATIC SOLUTIONS",
      subtitle: "ARMORED BLAST DOOR · PŠŠŠT! · DIPLOMACY: 0 %",
    },
    cs: {
      title: "NEDIPLOMATICKÁ ŘEŠENÍ",
      subtitle: "PANCÉŘOVÉ DVEŘE · PŠŠŠT! · DIPLOMACIE: 0 %",
    },
    uk: {
      title: "НЕДИПЛОМАТИЧНІ РІШЕННЯ",
      subtitle: "БРОНЬОВАНІ ДВЕРІ · PŠŠŠT! · ДИПЛОМАТІЯ: 0 %",
    },
  },
  montage_workout: {
    en: {
      title: "WORKOUT · MAX LEVEL!",
      subtitle: "+10 STR · +25 STAMINA · MAX LEVEL!",
    },
    cs: {
      title: "POSILOVÁNÍ · MAX LEVEL!",
      subtitle: "+10 STR · +25 STAMINA · MAX LEVEL!",
    },
    uk: {
      title: "ТРЕНУВАННЯ · MAX LEVEL!",
      subtitle: "+10 STR · +25 STAMINA · MAX LEVEL!",
    },
  },
  montage_gear_arsenal: {
    en: {
      title: "GEAR UP & CZ BREN 2",
      subtitle: "LEGENDARY WEAPON ACQUIRED: CZ BREN 2 · ČK-ČAK!",
    },
    cs: {
      title: "PŘEVLÉKÁNÍ & CZ BREN 2",
      subtitle: "LEGENDARY WEAPON ACQUIRED: CZ BREN 2 · ČK-ČAK!",
    },
    uk: {
      title: "СПОРЯДЖЕННЯ & CZ BREN 2",
      subtitle: "LEGENDARY WEAPON ACQUIRED: CZ BREN 2 · ČK-ČAK!",
    },
  },
  ready_to_deploy: {
    en: {
      title: "READY TO DEPLOY!",
      subtitle: "KLAK! · READY TO DEPLOY!",
    },
    cs: {
      title: "READY TO DEPLOY!",
      subtitle: "KLAK! · READY TO DEPLOY!",
    },
    uk: {
      title: "READY TO DEPLOY!",
      subtitle: "KLAK! · READY TO DEPLOY!",
    },
  },
};

export const DEMO_PANELS_COPY: Record<
  DemoPanelId,
  Localized<{
    section: string;
    headline: string;
    subtext: string;
    extraTitle?: string;
    extraQuote?: string;
  }>
> = {
  front_page: {
    en: {
      section: "FRONT PAGE · SPECIAL EDITION",
      headline: "“CZECHS ARE ALREADY TIRED OF THE WAR IN UKRAINE”",
      subtext: "ARCADE PRESS SCAN · PRESIDENTIAL CALM: 100 %",
    },
    cs: {
      section: "TITULNÍ STRANA · DENNÍ TISK",
      headline: "„ČEŠI JSOU UŽ UNAVENÍ Z VÁLKY NA UKRAJINĚ“",
      subtext: "ARKÁDOVÝ PŘEHLED TISKU · PREZIDENTSKÝ KLID: 100 %",
    },
    uk: {
      section: "ПЕРША ШПАЛЬТА · ЩОДЕННА ПРЕСА",
      headline: "«ЧЕХИ ВЖЕ ВТОМИЛИСЯ ВІД ВІЙНИ В УКРАЇНІ»",
      subtext: "АРКАДНИЙ ОГЛЯД ПРЕСИ · ПРЕЗИДЕНТСЬКИЙ СПОКІЙ: 100 %",
    },
  },
  ekonomika: {
    en: {
      section: "ECONOMY",
      headline:
        "“Czechs most troubled by high oil and gas prices – cycling to the cottage this year!”",
      subtext: "BIP! TUP! · FIRST PIXEL SWEAT DROP · CALM: 80 %",
    },
    cs: {
      section: "RUBRIKA: EKONOMIKA",
      headline:
        "„Čechy nejvíce trápí vysoké ceny ropy a plynu – na chalupu se letos jede na kole!“",
      subtext: "BIP! TUP! · PRVNÍ PIXELOVÁ KAPKA POTU · KLID: 80 %",
    },
    uk: {
      section: "РУБРИКА: ЕКОНОМІКА",
      headline:
        "«Чехів найбільше турбують високі ціни на нафту й газ — на дачу цього року велосипедом!»",
      subtext: "BIP! TUP! · ПЕРША ПІКСЕЛЬНА КРАПЛЯ ПОТУ · СПОКІЙ: 80 %",
    },
  },
  hlas_martina: {
    en: {
      section: "VOICE OF THE PEOPLE · MARTINA (31)",
      headline: "“This war on TV is boring already! Always the same tanks, where are good twists?”",
      subtext: "BIP! TUP! · PAVEL NARROWS HIS EYES · CALM: 60 %",
    },
    cs: {
      section: "HLAS LIDU · MARTINA (31)",
      headline:
        "„Ta válka v televizi je už nuda! Pořád samé tanky, kde jsou nějaké pořádné zvraty?“",
      subtext: "BIP! TUP! · PAVEL LEHCE PŘIVŘE OČI · KLID: 60 %",
    },
    uk: {
      section: "ГОЛОС НАРОДУ · МАРТИНА (31)",
      headline: "«Та війна по телевізору вже нудна! Постійно одні танки, де нормальні повороти?»",
      subtext: "BIP! TUP! · ПАВЕЛ ЗЛЕГКА ПРИМРУЖУЄ ОЧІ · СПОКІЙ: 60 %",
    },
  },
  hlas_tomas: {
    en: {
      section: "VOICE OF THE PEOPLE · TOMÁŠ (48)",
      headline:
        "“Ukrainians picked all my mushrooms and took all favorite grill spots! Can't even smoke a sausage in peace!”",
      subtext: "BIP! TUP! · PULSING FOREHEAD VEIN · CALM: 40 %",
    },
    cs: {
      section: "HLAS LIDU · TOMÁŠ (48)",
      headline:
        "„Ukrajinci mi vysbírali všechny houby a zabrali všechna oblíbená grilovací místa! Člověk si už ani nemůže v klidu zakouřit buřta!“",
      subtext: "BIP! TUP! · PULZUJÍCÍ PIXELOVÁ ŽILKA NA ČELE · KLID: 40 %",
    },
    uk: {
      section: "ГОЛОС НАРОДУ · ТОМАШ (48)",
      headline:
        "«Українці визбирали всі мої гриби й зайняли улюблені місця для гриля! Людина вже й шпикачку спокійно не посмажить!»",
      subtext: "BIP! TUP! · ПУЛЬСУЮЧА ЖИЛКА НА ЧОЛІ · СПОКІЙ: 40 %",
    },
  },
  gastro: {
    en: {
      section: "GASTRO · SPACE INVADERS",
      headline:
        "“Czechs are fed up with borscht and varenyky in restaurants! Lunch menus report svíčková crisis.”",
      subtext: "ŠUST! BIP! TUP! · RIGHT EYE TWITCHES · CALM: 15 %",
    },
    cs: {
      section: "RUBRIKA: GASTRO",
      headline:
        "„Čechům už se boršč a vareniky v restauracích zajídají! Polední meníčka hlásí krizi svíčkové.“",
      subtext: "ŠUST! BIP! TUP! · CUKNE PRAVÉ OKO · KLID: 15 %",
    },
    uk: {
      section: "РУБРИКА: ГАСТРО",
      headline:
        "«Чехам уже приїлися борщ і вареники в ресторанах! Обідні меню звітують про кризу свічкової.»",
      subtext: "ŠUST! BIP! TUP! · СМИКАЄТЬСЯ ПРАВЕ ОКО · СПОКІЙ: 15 %",
    },
  },
  kultura: {
    en: {
      section: "CULTURE · NEON SPECIAL",
      headline: "“SHOCK! Polina dominated SuperStar and takes spots from true Czech Slovaks!”",
      subtext: "BLING-BLING! · CRITICAL HIT! OVERLOAD! · CALM: 0 %",
    },
    cs: {
      section: "RUBRIKA: KULTURA",
      headline: "„ŠOK! Polina ovládla SuperStar a zabírá místo pravým českým Slovákům!“",
      subtext: "BLING-BLING! · CRITICAL HIT! OVERLOAD! · KLID: 0 %",
    },
    uk: {
      section: "РУБРИКА: КУЛЬТУРА",
      headline: "«ШОК! Поліна підкорила SuperStar і займає місце справжніх чеських словаків!»",
      subtext: "BLING-BLING! · CRITICAL HIT! OVERLOAD! · СПОКІЙ: 0 %",
    },
  },
};

export const DEMO_EXTRA_COPY = {
  calmMeterLabel: {
    en: "PRESIDENTIAL CALM",
    cs: "PREZIDENTSKÝ KLID",
    uk: "ПРЕЗИДЕНТСЬКИЙ СПОКІЙ",
  },
  calmOverloadText: {
    en: "CRITICAL HIT! OVERLOAD!",
    cs: "CRITICAL HIT! OVERLOAD!",
    uk: "CRITICAL HIT! OVERLOAD!",
  },
  damagePop: {
    en: "BIP! TUP!",
    cs: "BIP! TUP!",
    uk: "BIP! TUP!",
  },
  pageTurnPop: {
    en: "ŠUST!",
    cs: "ŠUST!",
    uk: "ŠUST!",
  },
  foldPaperPop: {
    en: "ŠUST-BUM!",
    cs: "ŠUST-BUM!",
    uk: "ŠUST-BUM!",
  },
  mustacheGlintPop: {
    en: "CINK!",
    cs: "CINK!",
    uk: "CINK!",
  },
  blingPop: {
    en: "BLING-BLING!",
    cs: "BLING-BLING!",
    uk: "BLING-BLING!",
  },
  parisCatalog: {
    en: "PARIS BOUTIQUES",
    cs: "PAŘÍŽSKÉ BUTIKY",
    uk: "ПАРИЗЬКІ БУТИКИ",
  },
  paperMasthead: {
    en: "DENNÍ TISK · PRAHA",
    cs: "DENNÍ TISK · PRAHA",
    uk: "ЩОДЕННА ПРЕСА · ПРАГА",
  },
  paperEdition: {
    en: "SCENE 1 · SPECIAL",
    cs: "SCÉNA 1 · SPECIÁL",
    uk: "СЦЕНА 1 · СПЕЦВИПУСК",
  },
  dialogueSubtitle: {
    en: "{speaker} ({line}/{total}) · PRESIDENTIAL SPECIAL",
    cs: "{speaker} ({line}/{total}) · PREZIDENTSKÝ SPECIÁL",
    uk: "{speaker} ({line}/{total}) · ПРЕЗИДЕНТСЬКИЙ БОРТ",
  },
  cockpitLabel: {
    en: "COCKPIT",
    cs: "KOKPIT",
    uk: "КАБІНА",
  },
  neonDoorSign: {
    en: "NON-DIPLOMATIC SOLUTIONS",
    cs: "NEDIPLOMATICKÁ ŘEŠENÍ",
    uk: "НЕДИПЛОМАТИЧНІ РІШЕННЯ",
  },
  diplomacyLabel: {
    en: "DIPLOMACY",
    cs: "DIPLOMACIE",
    uk: "ДИПЛОМАТІЯ",
  },
  tacticalModeLabel: {
    en: "TACTICAL MODE",
    cs: "TAKTICKÝ REŽIM",
    uk: "ТАКТИЧНИЙ РЕЖИМ",
  },
  act2DialogueSubtitle: {
    en: "{speaker} · NON-DIPLOMATIC SOLUTIONS",
    cs: "{speaker} · NEDIPLOMATICKÁ ŘEŠENÍ",
    uk: "{speaker} · НЕДИПЛОМАТИЧНІ РІШЕННЯ",
  },
} as const;
