import type { BabaYagaAttackKind } from "../babaYagaBoss";
import type { CatherineAttackKind, CatherinePhase } from "../catherineBoss";
import type { KadyrovAttackKind, KadyrovPhase } from "../kadyrovBoss";
import type { VladimirPhase } from "../vladimirBoss";
import type { SeagalPhase } from "../seagalBoss";
import type { Localized } from "./types";

// ============================================================================
// M7: babaYagaBoss.ts
// ============================================================================

export const BABA_YAGA_QUOTES_I18N: Record<BabaYagaAttackKind, Localized<readonly string[]>> = {
  tree_maze_prison: {
    en: [
      "THE Z-FOREST AWAKENS! NO ESCAPE FROM THE MAZE, PAVEL!",
      "MY LIVING BIRCH MAZE WILL SWALLOW YOUR FLANNEL!",
      "RISE, CURSED ROOTS! NO EXIT FOR GENERAL PAVEL!",
    ],
    cs: [
      "Z-LES OŽÍVÁ! NEUTEČEŠ Z BLUDIŠTĚ, PAVLE!",
      "MŮJ ŽIVÝ BŘEZOVÝ LABYRINT POHLTÍ TVŮJ FLANEL!",
      "VSTAŇTE, PROKLETÉ KOŘENY! PRO PAVLA NENÍ ÚNIKU!",
    ],
    uk: [
      "Z-ЛІС ОЖИВАЄ! З ЛАБІРИНТУ НЕ ВТЕЧЕШ, ПАВЕЛЕ!",
      "МІЙ ЖИВИЙ БЕРЕЗОВИЙ ЛАБІРИНТ ПРОКОВТНЕ ТВОЮ ФЛАНЕЛЬ!",
      "ПІДІЙМАЙТЕСЬ, ПРОКЛЯТІ КОРЕНІ! ВИХОДУ НЕМАЄ!",
    ],
  },
  mortar_swoop: {
    en: [
      "FULL THROTTLE MORTAR! CATCH ME IF YOU CAN!",
      "SUPERSONIC MORTAR BLITZ! EAT BIRCH DUST!",
      "FLYING Z-WITCH COMING THROUGH! *CACKLE*",
    ],
    cs: [
      "HMOŽDÍŘ NA PLNÝ PLYN! CHYŤ MĚ, JESTLI TO DOKÁŽEŠ!",
      "NADZVUKOVÝ NÁLET HMOŽDÍŘE! ŽER BŘEZOVÝ PRACH!",
      "LETÍCÍ Z-ČARODĚJNICE JEDE! *CHECHOT*",
    ],
    uk: [
      "СТУПА НА ПОВНИЙ ГАЗ! СПРОБУЙ НАЗДОГНАТИ!",
      "НАДЗВУКОВИЙ НАЛІТ СТУПИ! КОВТАЙ БЕРЕЗОВИЙ ПИЛ!",
      "ЛЕТЮЧА Z-ВІДЬМА НА ПРОРИВ! *РЕГІТ*",
    ],
  },
  pestle_hex: {
    en: [
      "TASTE MY PESTLE HEX BOLTS, LUMBERJACK!",
      "CURSED TAIGA MAGIC! DODGE THIS VOLLEY!",
      "Z-RUNE HEXES! YOUR FLANNEL CANNOT SAVE YOU!",
    ],
    cs: [
      "OCHUTNEJ PROKLETÉ VÝBOJE TLOUKU, DŘEVORUBČE!",
      "TEMNÁ MAGIE TAJGY! UHNI TÉTO SALVĚ!",
      "Z-RUNOVÉ KLETBY! FLANEL TĚ NEZACHRÁNÍ!",
    ],
    uk: [
      "СКУШТУЙ ЗАКЛЯТИХ РОЗРЯДІВ ТОВКАЧА, ЛІСОРУБЕ!",
      "ПРОКЛЯТА МАГІЯ ТАЙГИ! УХИЛЯЙСЯ ВІД ЗАЛПУ!",
      "Z-РУНІЧНІ ПРОКЛЯТТЯ! ФЛАНЕЛЬ ТЕБЕ НЕ ВРЯТУЄ!",
    ],
  },
  hut_maze_crush: {
    en: [
      "IZBUSHKA MK-Z! SEAL THE LABYRINTH AROUND HIM!",
      "CHICKEN LEGS STOMP! LIVING WALLS CLOSE IN!",
      "CRUSH THE LUMBERJACK INSIDE MY ENCHANTED GROVE!",
    ],
    cs: [
      "IZBUŠKA MK-Z! UZAVŘETE KOLEM NĚJ BLUDIŠTĚ!",
      "DUPOT KUŘÍCH NOŽEK! ŽIVÉ STĚNY SE SVÍRAJÍ!",
      "ROZDRŤTE DŘEVORUBCE V MÉM ZAKLETÉM HÁJI!",
    ],
    uk: [
      "ІЗБУШКА MK-Z! ЗАМКНІТЬ ЛАБІРИНТ ДОВКОЛА НЬОГО!",
      "ТУПІТ КУРЯЧИХ НІЖОК! ЖИВІ СТІНИ СТИСКАЮТЬСЯ!",
      "РОЗЧАВІТЬ ЛІСОРУБА В МОЄМУ ЗАЧАРОВАНОМУ ГАЇ!",
    ],
  },
  chicken_stomp: {
    en: [
      "CHICKEN-LEG SHOCKWAVE! FEEL THE TALONS OF MK-Z!",
      "IZBUSHKA STOMP! TURN YOUR BACK TO THE WOODS!",
      "HEN-HOUSE SLAM! FLAT AS A PANCAKE, PAVEL!",
    ],
    cs: [
      "TLAKOVÁ VLNA KUŘÍCH PAŘÁTŮ MK-Z!",
      "IZBUŠKA DUPE! ZÁDY K LESU, PAVLE!",
      "KVOČNA SLAM! BUDEŠ PLACKA, PAVLE!",
    ],
    uk: [
      "УДАРНА ХВИЛЯ КУРЯЧИХ ПАЗУРІВ MK-Z!",
      "ІЗБУШКА ТУПАЄ! ПОВЕРНИСЬ ДО ЛІСУ ЗАДОМ!",
      "КУРЯЧИЙ ПРЕС! ЗРОБЛЮ З ТЕБЕ МЛИНЕЦЬ, ПАВЕЛЕ!",
    ],
  },
  chimney_barrage: {
    en: [
      "STOVE CHIMNEY MORTARS! ROAST HIM ALIVE!",
      "CURSED CAULDRON EMBERS FROM THE ROOFTOP!",
      "FIRE THE BRICK STOVE! BURN THE CLEARINGS!",
    ],
    cs: [
      "MINOMETY Z KOMÍNA PECE! UPEČTE HO ZAŽIVA!",
      "PROKLETÉ UHLÍKY Z KOTLE NA STŘEŠE!",
      "ZATOPTE V CIHLOVÉ PECI! SPALTE MÝTINU!",
    ],
    uk: [
      "МІНОМЕТИ З ДИМАРЯ ПЕЧІ! СПЕЧІТЬ ЙОГО ЖИВЦЕМ!",
      "ПРОКЛЯТИЙ ЖАР ІЗ КАЗАНА НА ДАХУ!",
      "РОЗПАЛЮЙТЕ ЦЕГЛЯНУ ПІЧ! СПАЛІТЬ ГАЛЯВИНУ!",
    ],
  },
  sapling_summon: {
    en: [
      "WAKE UP, MY LITTLE Z-SAPLINGS! HUNT HIM DOWN!",
      "UPROOT AND CHARGE! TEAR HIS FLANNEL TO SHREDS!",
      "MARCH, ENCHANTED BIRCHWOOD! SWARM THE GENERAL!",
    ],
    cs: [
      "PROBUĎTE SE, MOJE MALÉ Z-BŘÍZKY! ULOVTE HO!",
      "VYVRATIT KOŘENY A VPŘED! ROZTRHEJTE MU FLANEL!",
      "NA POCHOD, ZAKLETÝ HÁJI! ZAPRAVTE GENERÁLA!",
    ],
    uk: [
      "ПРОКИДАЙТЕСЬ, МОЇ Z-САДЖАНЦІ! ВПОЛЮЙТЕ ЙОГО!",
      "ВИРИВАЙТЕСЬ ІЗ ЗЕМЛІ! РОЗДЕРІТЬ ЙОГО ФЛАНЕЛЬ!",
      "УПЕРЕД, ЗАЧАРОВАНІ БЕРІЗКИ! ОТОЧУЙТЕ ГЕНЕРАЛА!",
    ],
  },
};

// ============================================================================
// M8: catherineBoss.ts
// ============================================================================

export const CATHERINE_COPY = {
  bossName: {
    en: "CATHERINE II THE GREAT (CARS-BOT 3000)",
    cs: "KATEŘINA II. VELIKÁ (CARS-BOT 3000)",
    uk: "КАТЕРИНА II ВЕЛИКА (CARS-BOT 3000)",
  },
  phaseLabels: {
    phase1: {
      en: "PHASE I · DEFENSIVE IMPERIAL RAMPART",
      cs: "FÁZE I · DEFENZIVNÍ IMPERIÁLNÍ VAL",
      uk: "ФАЗА I · ОБОРОННИЙ ІМПЕРСЬКИЙ ВАЛ",
    },
    phase2: {
      en: "PHASE II · POTEMKIN MOBILIZATION",
      cs: "FÁZE II · POTĚMKINOVA MOBILIZACE",
      uk: "ФАЗА II · ПОТЬОМКІНСЬКА МОБІЛІЗАЦІЯ",
    },
    phase3: {
      en: "PHASE III · OVERDRIVE & ANNEXATION",
      cs: "FÁZE III · PŘETÍŽENÍ A ANEXE",
      uk: "ФАЗА III · ФОРСАЖ ТА АНЕКСІЯ",
    },
  } satisfies Record<CatherinePhase, Localized>,
  quotes: {
    royal_fan: {
      en: [
        "ROYAL FAN! KNEEL BEFORE CARS-BOT 3000!",
        "IMPERIAL ROCOCO SALVO! DANCE BETWEEN THE PEARLS!",
        "ROYAL COURT BULLET FAN! NO PEASANT ESCAPES!",
      ],
      cs: [
        "KRÁLOVSKÝ VĚJÍŘ! POKLEKNI PŘED CARS-BOTEM 3000!",
        "IMPERIÁLNÍ ROKOKOVÁ SALVA! TANČI MEZI PERLAMI!",
        "DVORSKÝ KULEČNÍK! ŽÁDNÝ NEVOLNÍK NEUNIKNE!",
      ],
      uk: [
        "КОРОЛІВСЬКЕ ВІЯЛО! НА КОЛІНА ПЕРЕД CARS-BOT 3000!",
        "ІМПЕРСЬКИЙ РОКОКО-ЗАЛП! ТАНЦЮЙ МІЖ ПЕРЛАМИ!",
        "ЦАРСЬКИЙ КУЛЬОВИЙ ВЕЄР! ЖОДЕН ХОЛОП НЕ ВТЕЧЕ!",
      ],
    },
    faberge_bombs: {
      en: [
        "FABERGÉ CLUSTER EGGS! JEWELS OF DOOM!",
        "GILDED FABERGÉ CLUSTER BOMBS! CATCH MY JEWELS!",
        "IMPERIAL EGG BARRAGE! WATCH THE SPIRAL BLOOM!",
      ],
      cs: [
        "FABERGÉHO KLASTROVÁ VEJCE! DRAHOKAMY SMRTI!",
        "POZLACENÉ KAZETOVÉ BOMBY! CHYTEJ ŠPERKY!",
        "SALVA CÍSAŘSKÝCH VAJEC! SLEDUJ SPIRÁLU!",
      ],
      uk: [
        "КАСЕТНІ ЯЙЦЯ ФАБЕРЖЕ! КОШТОВНОСТІ СМЕРТІ!",
        "ПОЗОЛОЧЕНІ КАСЕТНІ БОМБИ! ЛОВИ ДІАМАНТИ!",
        "ІМПЕРСЬКИЙ ЗАЛП ЯЄЦЬ! СТЕРЕЖИСЬ СПІРАЛІ!",
      ],
    },
    governor_laser: {
      en: [
        "GOVERNOR'S WRATH! THE LASER SCEPTER BURNS!",
        "SCEPTER BEAM LOCKED! FEEL IMPERIAL ABSOLUTISM!",
        "CRIMSON AUTOCRACY RAY! NOWHERE TO HIDE!",
      ],
      cs: [
        "GUBERNÁTORSKÝ HNĚV! LASEROVÉ ŽEZLO PÁLÍ!",
        "PAPRSK ŽEZLA ZAMĚŘEN! POZNEJ IMPERIÁLNÍ ABSOLUTISMUS!",
        "KARMÍNOVÝ PAPRSEK SAMODĚRŽAVÍ! NENÍ KAM SE SCHOVAT!",
      ],
      uk: [
        "ГНІВ ГУБЕРНАТОРА! ЛАЗЕРНИЙ СКІПЕТР ПАЛАЄ!",
        "ПРОМІНЬ СКІПЕТРА НАВЕДЕНО! ВІДЧУЙ АБСОЛЮТИЗМ!",
        "БАГРЯНИЙ ПРОМІНЬ САМОДЕРЖАВСТВА! СХОВАТИСЬ НІДЕ!",
      ],
    },
    imperial_artillery: {
      en: [
        "IMPERIAL ARTILLERY! SHELLS ON THE BOULEVARD!",
        "CARS-BOT MORTAR BATTERY! CLEAR THE AVENUE!",
        "BAROQUE BARRAGE! RAIN IRON ON THE PAVEMENT!",
      ],
      cs: [
        "IMPERIÁLNÍ DĚLOSTŘELECTVO! SALVA NA PETROHRAD!",
        "MINOMETNÁ BATERIE CARS-BOT! VYČISTĚTE BULVÁR!",
        "BAROKNÍ PALBA! ŽELEZNÝ DÉŠŤ NA DLAŽBU!",
      ],
      uk: [
        "ІМПЕРСЬКА АРТИЛЕРІЯ! ЗАЛП ПО ПЕТРОГРАДУ!",
        "МІНОМЕТНА БАТАРЕЯ CARS-BOT! ОЧИСТІТЬ БУЛЬВАР!",
        "БАРОКОВИЙ ШКВАЛ! ЗАЛІЗНИЙ ДОЩ НА БРУКІВКУ!",
      ],
    },
    crinoline_saw_rush: {
      en: [
        "CRINOLINE BUZZSAW! I WILL GRIND YOU TO DUST!",
        "ROCOCO BUZZSAW CHARGE! OUT OF THE BALLROOM!",
        "SPINNING STEEL SKIRT! CHOP THE REBELS!",
      ],
      cs: [
        "KRINOLÍNOVÁ CIRKULÁRKA! ROZDRTÍM TĚ NA PRACH!",
        "ROKOKOVÝ PILOVÝ VÝPAD! VEN ZE SÁLU!",
        "ROZTOČENÁ OCELOVÁ SUKNĚ! ROZSEKEJ REBELY!",
      ],
      uk: [
        "КРИНОЛІНОВА ЦИРКУЛЯРКА! ЗІТРУ НА ПОРОХ!",
        "РОКОКО-ТАРАН ПИЛКОЮ! ГЕТЬ ІЗ БАЛЬНОЇ ЗАЛИ!",
        "СТАЛЕВА СПІДНИЦЯ-ПИЛА! РУБАЙ ПОВСТАНЦІВ!",
      ],
    },
    potemkin_drop: {
      en: [
        "POTEMKIN VILLAGES FROM THE SKY! FAKE PALACES FORWARD!",
        "POTEMKIN MOBILIZATION! BEHOLD MY CARDBOARD FORTS!",
        "DROP THE FAKE VILLAGES! BOX HIM IN!",
      ],
      cs: [
        "POTĚMKINOVY VESNICE Z NEBE! FALEŠNÉ PALÁCE VPŘED!",
        "POTĚMKINOVA MOBILIZACE! HLEĎTE NA KARTONOVÉ PEVNOSTI!",
        "SHOĎTE KULISY! ZAVŘETE HO!",
      ],
      uk: [
        "ПОТЬОМКІНСЬКІ СЕЛА З НЕБА! ФАЛЬШИВІ ПАЛАЦИ ВПЕРЕД!",
        "ПОТЬОМКІНСЬКА МОБІЛІЗАЦІЯ! КАРТОННІ ФОРТЕЦІ!",
        "СКИДАЙТЕ ДЕКОРАЦІЇ! ЗАЖМІТЬ ЙОГО!",
      ],
    },
    absolute_autocracy: {
      en: [
        "ABSOLUTE AUTOCRACY! OVERDRIVE AND ANNEXATION!",
        "OVERDRIVE AUTOCRACY! GOLDEN RINGS & MONUMENTS!",
        "CARS-BOT 3000 MAXIMUM ANNEXATION! WITNESS MY STATUES!",
      ],
      cs: [
        "ABSOLUTNÍ SAMODĚRŽAVÍ! PŘETÍŽENÍ A ANEXE!",
        "PŘETÍŽENÉ SAMODĚRŽAVÍ! ZLATÉ VLNY A POMNÍKY!",
        "CARS-BOT 3000 MAXIMÁLNÍ ANEXE! SLEDUJ MÉ SOCHY!",
      ],
      uk: [
        "АБСОЛЮТНЕ САМОДЕРЖАВСТВО! ФОРСАЖ ТА АНЕКСІЯ!",
        "САМОДЕРЖАВНИЙ ФОРСАЖ! ЗОЛОТІ ХВИЛІ Й ПАМ'ЯТНИКИ!",
        "CARS-BOT 3000 МАКСИМАЛЬНА АНЕКСІЯ! ДИВИСЬ НА МОЇ СТАТУЇ!",
      ],
    },
  } satisfies Record<CatherineAttackKind, Localized<readonly string[]>>,
} as const;

// ============================================================================
// M9: kadyrovBoss.ts (Keep "DON!" authentic)
// ============================================================================

export const KADYROV_COPY = {
  bossName: {
    en: "COL. GEN. RAMZAN 'DON' KADYROV · TRAFFIC LIGHT DESTROYER",
    cs: "GENPLK. RAMZAN ‚DON‘ KADYROV · NIČITEL SEMAFORŮ",
    uk: "ГЕН.-ПОЛК. РАМЗАН «ДОН» КАДИРОВ · НИЩИТЕЛЬ СВІТЛОФОРІВ",
  },
  shortName: {
    en: "COL. GEN. RAMZAN 'DON' KADYROV",
    cs: "GENPLK. RAMZAN ‚DON‘ KADYROV",
    uk: "ГЕН.-ПОЛК. РАМЗАН «ДОН» КАДИРОВ",
  },
  stationLabels: [
    { en: "NW ROSNEFT STATION", cs: "SZ STANICE ROSNĚFŤ", uk: "ПнЗ ЗАПРАВКА РОСНЄФТЬ" },
    { en: "NE ROSNEFT STATION", cs: "SV STANICE ROSNĚFŤ", uk: "ПнС ЗАПРАВКА РОСНЄФТЬ" },
    { en: "SE ROSNEFT STATION", cs: "JV STANICE ROSNĚFŤ", uk: "ПдС ЗАПРАВКА РОСНЄФТЬ" },
    { en: "SW ROSNEFT STATION", cs: "JZ STANICE ROSNĚFŤ", uk: "ПдЗ ЗАПРАВКА РОСНЄФТЬ" },
  ] as readonly Localized[],
  phaseLabels: {
    phase1: {
      en: "PHASE I · TIKTOK OFFENSIVE (TRAFFIC LIGHT DESTROYER)",
      cs: "FÁZE I · TIKTOKOVÁ OFENZÍVA (NIČITEL SEMAFORŮ)",
      uk: "ФАЗА I · ТІКТОК-НАСТУП (НИЩИТЕЛЬ СВІТЛОФОРІВ)",
    },
    phase2: {
      en: "PHASE II · TACTICAL PUSHUPS & MG CYBERTRUCK",
      cs: "FÁZE II · TAKTICKÉ KLIKY & CYBERTRUCK S KULOMETEM",
      uk: "ФАЗА II · ТАКТИЧНІ ВІДЖИМАННЯ ТА CYBERTRUCK MG",
    },
    phase3: {
      en: "PHASE III · GREEN SCREEN & ROSNEFT GAS STATION",
      cs: "FÁZE III · ZELENÉ PLÁTNO & ČERPACÍ STANICE ROSNĚFŤ",
      uk: "ФАЗА III · ХРОМАКЕЙ ТА ЗАПРАВКА РОСНЄФТЬ",
    },
  } satisfies Record<KadyrovPhase, Localized>,
  barTitles: {
    cybertruckTrapped: {
      en: "[REMOTELY DISABLED!] DON KADYROV",
      cs: "[DEAKTIVOVÁNO VÝROBCEM!] DON KADYROV",
      uk: "[ВІДКЛЮЧЕНО ВИРОБНИКОМ!] ДОН КАДИРОВ",
    },
    pradaSlip: {
      en: "[PRADA BOOT SLIP -5%!] DON KADYROV",
      cs: "[PRADA UKLOUZNUTÍ -5%!] DON KADYROV",
      uk: "[ПІДСЛИЗНУВСЯ В PRADA -5%!] ДОН",
    },
    retreat: {
      en: "[STRATEGIC RETREAT!] DON KADYROV",
      cs: "[STRATEGICKÝ ÚSTUP!] DON KADYROV",
      uk: "[СТРАТЕГІЧНИЙ ВІДСТУП!] ДОН КАДИРОВ",
    },
    cybertruckActive: {
      en: "RAMZAN 'DON' KADYROV · CYBERTRUCK MG",
      cs: "RAMZAN ‚DON‘ KADYROV · CYBERTRUCK MG",
      uk: "РАМЗАН «ДОН» КАДИРОВ · CYBERTRUCK MG",
    },
    hologram: {
      en: "[GREEN SCREEN] FIND THE GAS STATION!",
      cs: "[ZELENÉ PLÁTNO] HLEDEJ BENZÍNKU!",
      uk: "[ХРОМАКЕЙ] ШУКАЙ ЗАПРАВКУ!",
    },
    phase3: {
      en: "[GOLDEN PANIC AT ROSNEFT] DON",
      cs: "[ZLATÁ PANIKA U ROSNĚFTI] DON",
      uk: "[ЗОЛОТА ПАНІКА БІЛЯ РОСНЄФТІ] ДОН",
    },
    phase2: {
      en: "COL. GEN. RAMZAN 'DON' KADYROV (P2)",
      cs: "GENPLK. RAMZAN ‚DON‘ KADYROV (FÁZE II)",
      uk: "ГЕН.-ПОЛК. РАМЗАН «ДОН» КАДИРОВ (Ф2)",
    },
    phase1: {
      en: "COL. GEN. 'DON' KADYROV · LIGHTS",
      cs: "GENPLK. ‚DON‘ KADYROV · SEMAFORY",
      uk: "ГЕН.-ПОЛК. «ДОН» КАДИРОВ · СВІТЛОФОРИ",
    },
  },
  attacks: {
    empty_barrage: {
      en: {
        floaterText: "[FIRING AT VOID!] WATCH TRAFFIC LIGHTS!",
        bannerText:
          "[FIRING INTO THE VOID] KADYROV IS SHOOTING TRAFFIC LIGHTS & BUSHES — WATCH RICOCHETS!",
        quotes: [
          "THAT TRAFFIC LIGHT LOOKED AT ME FUNNY, DON! SHOOT THE BUSHES!",
          "FILM ME FROM MY GOOD PROFILE, DON! THOSE EMPTY FLATS ARE SURRENDERING!",
        ],
      },
      cs: {
        floaterText: "[PALBA DO PRÁZDNA!] POZOR NA SEMAFORY!",
        bannerText:
          "[PALBA DO PRÁZDNA] KADYROV STŘÍLÍ DO SEMAFORŮ A KEŘŮ — POZOR NA ODRAŽENÉ KULKY!",
        quotes: [
          "TEN SEMAFOR SE NA MĚ ŠPATNĚ PODÍVAL, DON! PALTE DO KEŘŮ!",
          "NATÁČEJTE MĚ Z PROFILU, DON! TY PRÁZDNÉ PANELÁKY SE VZDAJÍ!",
        ],
      },
      uk: {
        floaterText: "[ВОГОНЬ У ПУСТОТУ!] БЕРЕЖИСЬ СВІТЛОФОРІВ!",
        bannerText:
          "[ВОГОНЬ У ПУСТОТУ] КАДИРОВ РОЗСТРІЛЮЄ СВІТЛОФОРИ ТА КУЩІ — СТЕРЕЖІТЬСЯ РИКОШЕТІВ!",
        quotes: [
          "ЦЕЙ СВІТЛОФОР КРИВО НА МЕНЕ ПОДИВИВСЯ, ДОН! ВОГОНЬ ПО КУЩАХ!",
          "ЗНІМАЙТЕ МЕНЕ В ПРОФІЛЬ, ДОН! ПОРОЖНІ ПАНЕЛЬКИ ВЖЕ ЗДАЮТЬСЯ!",
        ],
      },
    },
    don_shout: {
      en: {
        floaterText: "[SHOUT: DON!!] BRAIN-CELL LOSS!",
        bannerText: "[DON! SOUNDWAVE] HIT REVERSES MOVEMENT CONTROLS FOR 2 SECONDS!",
        quotes: ["DON! EVERYBODY LISTEN UP, DON! DON!!", "DON! I AM THE TOP TIKTOKER HERE, DON!"],
      },
      cs: {
        floaterText: "[KŘIK: DON!!] ZTRÁTA MOZKOVÝCH BUNĚK!",
        bannerText: "[DON! ZVUKOVÁ VLNA] ZÁSAH OBRÁTÍ OVLÁDÁNÍ POHYBU NA 2 SEKUNDY!",
        quotes: ["DON! VŠICHNI POSLOUCHEJTE, DON! DON!!", "DON! JÁ JSEM HLAVNÍ TIKTOKER, DON!"],
      },
      uk: {
        floaterText: "[КРИК: ДОН!!] ВТРАТА КЛІТИН МОЗКУ!",
        bannerText: "[ДОН! ЗВУКОВА ХВИЛЯ] ВЛУЧАННЯ ІНВЕРТУЄ КЕРУВАННЯ РУХОМ НА 2 СЕКУНДИ!",
        quotes: ["ДОН! УСІ СЛУХАЙТЕ МЕНЕ, ДОН! ДОН!!", "ДОН! Я ГОЛОВНИЙ ТІКТОКЕР, ДОН!"],
      },
    },
    tiktok_summon: {
      en: {
        floaterText: "[TIKTOK BATTALION!] SELFIE FLASHES!",
        bannerText: "[TIKTOK BATTALION] ALLIES POSE MID-ARENA AND BLIND YOU WITH SELFIE FLASHES!",
        quotes: [
          "TIKTOK BATTALION, LINE UP CENTER AND TURN ON FLASHES, DON!",
          "NO REAL SHOOTING, JUST POSE WITH THE ROCKET LAUNCHER FOR REELS, DON!",
        ],
      },
      cs: {
        floaterText: "[TIKTOK PRAPOR!] SELFIE BLESKY!",
        bannerText:
          "[TIKTOK PRAPOR] SPOJENCI PÓZUJÍ UPROSTŘED OBRAZOVKY A OSLEPUJÍ BLESKY ZE SELFÍČEK!",
        quotes: [
          "TIKTOK PRAPORE, NASTOUPIT DO STŘEDU A ZAPNOUT BLESKY, DON!",
          "ŽÁDNÁ STŘELBA, HLAVNĚ PÓZOVAT S GRANÁTOMETEM PRO REELS, DON!",
        ],
      },
      uk: {
        floaterText: "[ТІКТОК-БАТАЛЬЙОН!] СЕЛФІ-СПАЛАХИ!",
        bannerText: "[ТІКТОК-БАТАЛЬЙОН] ПОЗУЮТЬ ПОСЕРЕД ПЛОЩІ ТА ОСЛІПЛЮЮТЬ СПАЛАХАМИ СЕЛФІ!",
        quotes: [
          "ТІКТОК-БАТАЛЬЙОН, ШИКУЙСЬ ПО ЦЕНТРУ І ВМИКАЙТЕ СПАЛАХИ, ДОН!",
          "БЕЗ СТРІЛЯНИНИ, ГОЛОВНЕ ПОЗУВАТИ З ГРАНАТОМЕТОМ ДЛЯ РІЛЗІВ, ДОН!",
        ],
      },
    },
    cybertruck_charge: {
      en: {
        floaterText: "[MG CYBERTRUCK!] 8s RIDE!",
        bannerText: "[CYBERTRUCK] REMOTELY BRICKED BY MAKER AFTER 8s (5s MAX-DPS WINDOW)!",
        quotes: [
          "ELON SENT ME A CYBERTRUCK WITH AN MG, DON! (HOPE HE DOESN'T BRICK IT!)",
          "CHECK OUT THIS STAINLESS ARMOR, DON! LET'S CRUISE!",
        ],
      },
      cs: {
        floaterText: "[CYBERTRUCK S KULOMETEM!] 8s JÍZDA!",
        bannerText: "[CYBERTRUCK] PO 8s SE VZDÁLENĚ DEAKTIVUJE VÝROBCEM (5s OKNO PRO MAX DPS)!",
        quotes: [
          "ELON MI POSLAL CYBERTRUCK S KULOMETEM, DON! (SNAD HO NEVYPNE!)",
          "KOUKEJTE NA TEN NEREZOVÝ PANCÍŘ, DON! JEDEME NA PLAVBU!",
        ],
      },
      uk: {
        floaterText: "[CYBERTRUCK ІЗ КУЛЕМЕТОМ!] 8с ЗАЇЗД!",
        bannerText: "[CYBERTRUCK] ЗА 8с ВИРОБНИК ДИСТАНЦІЙНО ВИМКНЕ ЙОГО (5с ВІКНО МАКС. DPS)!",
        quotes: [
          "ІЛОН ПРИСЛАВ МЕНІ CYBERTRUCK ІЗ КУЛЕМЕТОМ, ДОН! (ТІЛЬКИ Б НЕ ВИМКНУВ!)",
          "ДИВІТЬСЯ НА ЦЮ НЕРЖАВІЮЧУ БРОНЮ, ДОН! ПОГНАЛИ!",
        ],
      },
    },
    tactical_pushups: {
      en: {
        floaterText: "[3CM TACTICAL PUSHUPS!] +EGO SHIELD!",
        bannerText: "[TACTICAL PUSHUPS] SHALLOW 3CM PUSHUPS GRANT EGO SHIELD — BREAKS IN 1 HIT!",
        quotes: [
          "ONE... TWO... THREE WHOLE CENTIMETERS, DON! WORLD RECORD!",
          "MY EGO GROWS WITH EVERY THREE-CENTIMETER PUSHUP, DON!",
        ],
      },
      cs: {
        floaterText: "[TAKTICKÉ KLIKY 3 CM!] +EGO ŠTÍT!",
        bannerText: "[TAKTICKÉ KLIKY] MĚLKÉ 3CM KLIKY PŘIDÁVAJÍ EGO ŠTÍT — PRASKNE PO 1 ZÁSAHU!",
        quotes: [
          "JEDEN... DVA... TŘI CELÉ CENTIMETRY, DON! SVĚTOVÝ REKORD!",
          "MOJE EGO ROSTE S KAŽDÝM TŘÍCENTIMETROVÝM KLIKEM, DON!",
        ],
      },
      uk: {
        floaterText: "[ТАКТИЧНІ ВІДЖИМАННЯ 3 СМ!] +ЕГО-ЩИТ!",
        bannerText: "[ТАКТИЧНІ ВІДЖИМАННЯ] ВІДЖИМАННЯ НА 3 СМ ДАЮТЬ ЕГО-ЩИТ — ЛУСКАЄ ВІД 1 УДАРУ!",
        quotes: [
          "РАЗ... ДВА... ЦІЛИХ ТРИ САНТИМЕТРИ, ДОН! СВІТОВИЙ РЕКОРД!",
          "МОЄ ЕГО РОСТЕ З КОЖНИМ 3-САНТИМЕТРОВИМ ВІДЖИМАННЯМ, ДОН!",
        ],
      },
    },
    frontline_hologram: {
      en: {
        floaterText: "[FRONTLINE HOLOGRAM!] CHECK ROSNEFT!",
        bannerText:
          "[GREEN SCREEN] CENTER HOLOGRAM IS FAKE — FIND KADYROV AT THE CORNER ROSNEFT STATION!",
        quotes: [
          "WE ARE RIGHT ON THE FRONTLINE NEAR BERLIN, DON! (IGNORE THAT ROSNEFT LOGO!)",
          "IN THREE DAYS WE ARE IN WARSAW, DON! THE GREEN SCREEN HOLDS!",
        ],
      },
      cs: {
        floaterText: "[FRONTOVÝ HOLOGRAM!] HLEDEJ ROSNĚFŤ!",
        bannerText:
          "[ZELENÉ PLÁTNO] HOLOGRAM UPROSTŘED JE FALEŠNÝ — NAJDI KADYROVA U BENZÍNKY ROSNĚFŤ V ROHU!",
        quotes: [
          "JSME PŘÍMO V PRVNÍ LINII U BERLÍNA, DON! (NEKOUKEJTE NA TO LOGO ROSNĚFŤ!)",
          "DO TŘÍ DNŮ JSME VE VARŠAVĚ, DON! ZELENÉ PLÁTNO DRŽÍ!",
        ],
      },
      uk: {
        floaterText: "[ФРОНТОВА ГОЛОГРАМА!] ШУКАЙ РОСНЄФТЬ!",
        bannerText:
          "[ХРОМАКЕЙ] ГОЛОГРАМА В ЦЕНТРІ ФЕЙКОВА — ЗНАЙДИ КАДИРОВА НА ЗАПРАВЦІ РОСНЄФТЬ У КУТКУ!",
        quotes: [
          "МИ ПРЯМО НА ПЕРЕДОВІЙ ПІД БЕРЛІНОМ, ДОН! (НЕ ДИВІТЬСЯ НА ЛОГО РОСНЄФТІ!)",
          "ЗА ТРИ ДНІ БУДЕМО У ВАРШАВІ, ДОН! ХРОМАКЕЙ ТРИМАЄТЬСЯ!",
        ],
      },
    },
    golden_panic: {
      en: {
        floaterText: "[GOLDEN PANIC!] ROLEXES, IPHONES & GOLD PISTOLS!",
        bannerText:
          "[GOLDEN PANIC] KADYROV EXPOSED AT THE GAS STATION — FLINGING LUXURY BRIBES EVERYWHERE!",
        quotes: [
          "STAY AWAY FROM THAT GAS STATION, DON! HERE ARE GOLD ROLEXES AND IPHONE PRO MAXES!",
          "TAKE MY GOLDEN PISTOL, JUST DON'T SCUFF MY PRADA BOOTS, DON!",
        ],
      },
      cs: {
        floaterText: "[ZLATÁ PANIKA!] ROLEXKY, IPHONY & ZLATÉ PISTOLE!",
        bannerText:
          "[ZLATÁ PANIKA] KADYROV BYL ODHALEN U BENZÍNKY A HÁZÍ KOLEM SEBE LUXUSNÍ ÚPLATKY!",
        quotes: [
          "NECHOĎTE K TÉ BENZÍNCE, DON! TADY MÁTE ZLATÉ ROLEXKY A IPHONE PRO MAX!",
          "VEZMĚTE SI MOJI ZLATOU PISTOLI, JEN MI NEŠPIŇTE PRADA BOTY, DON!",
        ],
      },
      uk: {
        floaterText: "[ЗОЛОТА ПАНІКА!] РОЛЕКСИ, АЙФОНИ Й ЗОЛОТІ ПІСТОЛЕТИ!",
        bannerText: "[ЗОЛОТА ПАНІКА] КАДИРОВА ВИКРИТО НА ЗАПРАВЦІ — РОЗКИДАЄ ЛЮКСОВІ ХАБАРІ!",
        quotes: [
          "НЕ ПІДХОДЬТЕ ДО ЗАПРАВКИ, ДОН! ОСЬ ВАМ ЗОЛОТІ РОЛЕКСИ Й IPHONE PRO MAX!",
          "ЗАБИРАЙТЕ МІЙ ЗОЛОТИЙ ПІСТОЛЕТ, ТІЛЬКИ НЕ ЗАБРУДНІТЬ ЧОБОТИ PRADA, ДОН!",
        ],
      },
    },
  } satisfies Record<
    KadyrovAttackKind,
    Localized<{ floaterText: string; bannerText: string; quotes: readonly [string, string] }>
  >,
} as const;

// ============================================================================
// M10: historianBoss.ts
// ============================================================================

export type HistorianFloorLocale = 5 | 4 | 3 | 2 | 1;

export const HISTORIAN_COPY = {
  defeatBanner: {
    en: "READ PAGE 412! HISTORIAN VLAD FLEES BEHIND THE CURTAIN!",
    cs: "PŘEČTI SI STRANU 412! HISTORIK VLAD PRCHÁ ZA OPONU!",
    uk: "ПРОЧИТАЙ СТОРІНКУ 412! ІСТОРИК ВЛАД ТІКАЄ ЗА ЗАВІСУ!",
  },
  trophyName: {
    en: "862 AD HISTORY BINDER",
    cs: "ŠANON DĚJIN 862 N. L.",
    uk: "ТЕКА ІСТОРІЇ 862 Р. Н. Е.",
  },
  trophyEffect: {
    en: "+100% BOREDOM · DOES ABSOLUTELY NOTHING",
    cs: "+100 % NUDY · NEDĚLÁ VŮBEC NIC",
    uk: "+100% НУДЬГИ · НЕ РОБИТЬ ВЗАГАЛІ НІЧОГО",
  },
  trophyFullLore: {
    en: "862 AD History Binder — +100% boredom, does absolutely nothing",
    cs: "Šanon dějin 862 n. l. — +100 % nudy, nedělá vůbec nic",
    uk: "Тека історії 862 р. н. е. — +100% нудьги, не робить взагалі нічого",
  },
  barTitles: {
    whirlpool: {
      en: "HISTORIAN VLAD · WHIRLPOOL SUMMIT!",
      cs: "HISTORIK VLAD · PRAČNÍ SUMMIT!",
      uk: "ІСТОРИК ВЛАД · ПРАЛЬНИЙ САМІТ!",
    },
    callDropped: {
      en: "HISTORIAN VLAD · CALL DROPPED!",
      cs: "HISTORIK VLAD · HOVOR UKONČEN!",
      uk: "ІСТОРИК ВЛАД · ДЗВІНОК СКИНУТО!",
    },
    hotline: {
      en: "HISTORIAN VLAD · ON THE PHONE!",
      cs: "HISTORIK VLAD · NA DRÁTĚ!",
      uk: "ІСТОРИК ВЛАД · НА ЛІНІЇ!",
    },
    floor: {
      en: "HISTORIAN VLAD · FLOOR {n}/5",
      cs: "HISTORIK VLAD · PATRO {n}/5",
      uk: "ІСТОРИК ВЛАД · ПОВЕРХ {n}/5",
    },
  },
  floorLabels: {
    5: {
      en: "FLOOR 5 · PENTHOUSE DIPLOMATIC SUITE",
      cs: "5. PATRO · PENTHOUSE DIPLOMATICKÉ APARTMÁ",
      uk: "5 ПОВЕРХ · ПЕНТХАУС ДИПЛОМАТИЧНИЙ ЛЮКС",
    },
    4: {
      en: "FLOOR 4 · IMPERIAL MAP & ARCHIVE ROOM",
      cs: "4. PATRO · CÍSAŘSKÝ ARCHIV A MAPY",
      uk: "4 ПОВЕРХ · ІМПЕРСЬКИЙ АРХІВ ТА МАПИ",
    },
    3: {
      en: "FLOOR 3 · MOSCOW BROADCAST STUDIO",
      cs: "3. PATRO · MOSKEVSKÉ VYSÍLACÍ STUDIO",
      uk: "3 ПОВЕРХ · МОСКОВСЬКА ТЕЛЕСТУДІЯ",
    },
    2: {
      en: "FLOOR 2 · MOSCOW SUPERMARKET ATRIUM",
      cs: "2. PATRO · MOSKEVSKÝ SUPERMARKET",
      uk: "2 ПОВЕРХ · МОСКОВСЬКИЙ СУПЕРМАРКЕТ",
    },
    1: {
      en: "FLOOR 1 · PROPAGANDA LOBBY & TELEPROMPTER",
      cs: "1. PATRO · PROPAGANDA LOBBY A ČTECÍ ZAŘÍZENÍ",
      uk: "1 ПОВЕРХ · ПРОПАГАНДИСТСЬКЕ ЛОБІ",
    },
  } satisfies Record<HistorianFloorLocale, Localized>,
  floorCollapseBanners: {
    4: {
      en: "FLOOR COLLAPSE! CRASHING INTO THE IMPERIAL ARCHIVE!",
      cs: "PROPAD PATRA! PÁD DO CÍSAŘSKÉHO ARCHIVU!",
      uk: "ОБВАЛ ПОВЕРХУ! ПАДІННЯ В ІМПЕРСЬКИЙ АРХІВ!",
    },
    3: {
      en: "FLOOR COLLAPSE! STRAIGHT ONTO THE LIVE BROADCAST SET!",
      cs: "PROPAD PATRA! PŘÍMO DO ŽIVÉHO VYSÍLÁNÍ!",
      uk: "ОБВАЛ ПОВЕРХУ! ПРЯМО В ПРЯМИЙ ЕФІР!",
    },
    2: {
      en: "FLOOR COLLAPSE! SMASHING INTO THE SUPERMARKET AISLE!",
      cs: "PROPAD PATRA! PŘISTÁNÍ MEZI REGÁLY SUPERMARKETU!",
      uk: "ОБВАЛ ПОВЕРХУ! ПАДІННЯ В СУПЕРМАРКЕТ!",
    },
    1: {
      en: "FLOOR COLLAPSE! GROUND LOBBY TELEPROMPTER MELTDOWN!",
      cs: "PROPAD PATRA! ZÁVĚREČNÝ ZKRAT V PŘÍZEMNÍM LOBBY!",
      uk: "ОБВАЛ ПОВЕРХУ! КРАХ ТЕЛЕСУФЛЕРА НА 1 ПОВЕРСІ!",
    },
  } satisfies Record<4 | 3 | 2 | 1, Localized>,
  whirlpoolBanner: {
    en: "WHIRLPOOL SUMMIT! MACRON NEGOTIATES WITH THE WASHING MACHINE!",
    cs: "PRAČNÍ SUMMIT! MACRON VYJEDNÁVÁ S PRAČKOU!",
    uk: "ПРАЛЬНИЙ САМІТ! МАКРОН ВЕДЕ ПЕРЕГОВОРИ З ПРАЛКОЮ!",
  },
  callDroppedBanner: {
    en: "NON-DIPLOMATIC SOLUTION! CALL DROPPED!",
    cs: "NEDIPLOMATICKÉ ŘEŠENÍ! HOVOR PŘERUŠEN!",
    uk: "НЕДИПЛОМАТИЧНЕ РІШЕННЯ! ДЗВІНОК СКИНУТО!",
  },
  macronQuotes: {
    en: [
      "ALLO, VLADIMIR? LET'S TALK A FEW MORE HOURS!",
      "DO NOT HUMILIATE HIM!",
      "MONSIEUR WHIRLPOOL, PLEASE DE-ESCALATE!",
      "WE MUST KEEP THE PHONE LINE OPEN!",
    ],
    cs: [
      "ALLÔ, VLADIMÍRE? POJĎME SI JEŠTĚ PÁR HODIN POVÍDAT!",
      "NESMÍME HO PONÍŽIT!",
      "MONSIEUR WHIRLPOOL, PROSÍM O DEESKALACI!",
      "MUSÍME UDRŽET TELEFONNÍ LINKU OTEVŘENOU!",
    ],
    uk: [
      "АЛЛО, ВОЛОДИМИРЕ? ПОГОВОРІМО ЩЕ КІЛЬКА ГОДИН!",
      "НЕ МОЖНА ЙОГО ПРИНИЖУВАТИ!",
      "МЕСЬЄ ВІРПУЛ, ПРОШУ ДО ДЕЕСКАЛАЦІЇ!",
      "ТРЕБА ТРИМАТИ ТЕЛЕФОННУ ЛІНІЮ ВІДКРИТОЮ!",
    ],
  },
  tuckerQuotes: {
    en: [
      "WAIT... IS THIS NORMAL?!",
      "862 AD?! CAN WE GET BACK TO TODAY?",
      "LOOK AT THIS BREAD! THIS WILL RADICALIZE YOU!",
      "ARE WE STILL LIVE?!",
    ],
    cs: [
      "POČKAT... TOHLE JE NORMÁLNÍ?!",
      "ROK 862?! MŮŽEME SE VRÁTIT DO DNEŠKA?",
      "PODÍVEJTE SE NA TEN CHLEBA! TO VÁS ZRADIKALIZUJE!",
      "JSME POŘÁD ŽIVĚ?!",
    ],
    uk: [
      "СТІЙТЕ... ЦЕ НОРМАЛЬНО?!",
      "862 РІК?! МОЖНА ПОВЕРНУТИСЬ У СЬОГОДЕННЯ?",
      "ПОГЛЯНЬТЕ НА ЦЕЙ ХЛІБ! ЦЕ ВАС РАДИКАЛІЗУЄ!",
      "МИ ЩЕ В ПРЯМОМУ ЕФІРІ?!",
    ],
  },
  vladQuotes: {
    en: [
      "FIRST, LET ME GIVE YOU A BRIEF 30-SECOND HISTORY FROM 862 AD...",
      "DO NOT HANG UP! WE WERE JUST AT THE RURIK DYNASTY!",
      "MY TELEPROMPTER IS ON FIRE! READ PAGE 412!",
      "BODYGUARDS! STOP THAT FLANNEL MAN!",
    ],
    cs: [
      "NEJPRVE KRÁTKÁ TŘICETIVTEŘINOVÁ HISTORIE OD ROKU 862...",
      "NEZAVĚŠUJTE! BYLI JSME TEPRVE U RURIKOVCŮ!",
      "ČTECÍ ZAŘÍZENÍ HOŘÍ! PŘEČTI SI STRANU 412!",
      "OCHRANKO! ZASTAVTE TOHO MUŽE VE FLANELCE!",
    ],
    uk: [
      "СПОЧАТКУ КОРОТКА 30-СЕКУНДНА ІСТОРІЯ З 862 РОКУ...",
      "НЕ КЛАДІТЬ СЛУХАВКУ! МИ ЩЕ НА РЮРИКОВИЧАХ!",
      "ТЕЛЕСУФЛЕР ГОРИТЬ! ЧИТАЙ СТОРІНКУ 412!",
      "ОХОРОНА! ЗУПИНІТЬ ЦЬОГО ЧОЛОВІКА У ФЛАНЕЛІ!",
    ],
  },
} as const;

// ============================================================================
// M11: vladimirBoss.ts
// ============================================================================

export const VLADIMIR_COPY = {
  defeatBanner: {
    en: "SUCCESSFUL REPOSITIONING TO MORE FAVORABLE POSITIONS!",
    cs: "ÚSPĚŠNÝ PŘESUN NA VÝHODNĚJŠÍ POZICE!",
    uk: "УСПІШНЕ ПЕРЕГРУПУВАННЯ НА ВИГІДНІШІ ПОЗИЦІЇ!",
  },
  chestItemName: {
    en: "RED BUTTON (NO BATTERIES)",
    cs: "ČERVENÉ TLAČÍTKO (BEZ BATEREK)",
    uk: "ЧЕРВОНА КНОПКА (БЕЗ БАТАРЕЙОК)",
  },
  chestItemEffect: {
    en: "+50% INTIMIDATION · DOES ABSOLUTELY NOTHING",
    cs: "+50 % ZASTRAŠOVÁNÍ · NEDĚLÁ VŮBEC NIC",
    uk: "+50% ЗАЛЯКУВАННЯ · НЕ РОБИТЬ ВЗАГАЛІ НІЧОГО",
  },
  chestFullLore: {
    en: "Red Button (No Batteries) — +50% intimidation, does absolutely nothing",
    cs: "Červené tlačítko (bez baterek) — +50 % zastrašování, nedělá vůbec nic",
    uk: "Червона кнопка (без батарейок) — +50% залякування, не робить взагалі нічого",
  },
  barTitles: {
    escaping: {
      en: "VLADIMIR · TACTICAL RETREAT!",
      cs: "VLADIMÍR · TAKTICKÝ PŘESUN!",
      uk: "ВОЛОДИМИР · ТАКТИЧНИЙ ВІДСТУП!",
    },
    phase3: {
      en: "VLADIMIR · BUNKER & DOUBLES",
      cs: "VLADIMÍR · BUNKR A DVOJNÍCI",
      uk: "ВОЛОДИМИР · БУНКЕР І ДВІЙНИКИ",
    },
    phase2: {
      en: "VLADIMIR · MECHA-BEAR",
      cs: "VLADIMÍR · MECHA-MEDVĚD",
      uk: "ВОЛОДИМИР · МЕХА-ВЕДМІДЬ",
    },
    phase1: {
      en: "VLADIMIR, LORD OF THE LONG TABLE",
      cs: "VLADIMÍR, PÁN DLOUHÉHO STOLU",
      uk: "ВОЛОДИМИР, ВОЛОДАР ДОВГОГО СТОЛУ",
    },
  },
  phaseLabels: {
    1: {
      en: "PHASE I · ENDLESS TABLE & RED LINES",
      cs: "FÁZE I · NEKONEČNÝ STŮL A ČERVENÉ LINIE",
      uk: "ФАЗА I · НЕСКІНЧЕННИЙ СТІЛ І ЧЕРВОНІ ЛІНІЇ",
    },
    2: {
      en: "PHASE II · THREE-DAY OPERATION & MECHA-BEAR",
      cs: "FÁZE II · TŘÍDENNÍ OPERACE & MECHA-MEDVĚD",
      uk: "ФАЗА II · ТРИДЕННА ОПЕРАЦІЯ І МЕХА-ВЕДМІДЬ",
    },
    3: {
      en: "PHASE III · BUNKER, DOUBLES & OPEN WINDOWS",
      cs: "FÁZE III · BUNKR, DVOJNÍCI A OTEVŘENÁ OKNA",
      uk: "ФАЗА III · БУНКЕР, ДВІЙНИКИ І ВІДЧИНЕНІ ВІКНА",
    },
  } satisfies Record<VladimirPhase, Localized>,
  phaseTransitions: {
    2: {
      en: "PHASE II: THREE-DAY OPERATION! VLADIMIR MOUNTS MECHA-BEAR!",
      cs: "FÁZE II: TŘÍDENNÍ OPERACE! VLADIMÍR PŘESEDÁ NA MECHA-MEDVĚDA!",
      uk: "ФАЗА II: ТРИДЕННА ОПЕРАЦІЯ! ВОЛОДИМИР СІДАЄ НА МЕХА-ВЕДМЕДЯ!",
    },
    3: {
      en: "PHASE III: BUNKER & 5 DOUBLES! FIND THE REAL ONE — HE BACKS AWAY IN PANIC!",
      cs: "FÁZE III: BUNKR A 5 DVOJNÍKŮ! NAJDI PRAVÉHO — TEN PANICKY COUVÁ!",
      uk: "ФАЗА III: БУНКЕР І 5 ДВІЙНИКІВ! ЗНАЙДИ СПРАВЖНЬОГО — ВІН ПАНИЧНО ВІДСТУПАЄ!",
    },
  },
  redLineLabels: [
    { en: "FINAL WARNING!", cs: "POSLEDNÍ VAROVÁNÍ!", uk: "ОСТАННЄ ПОПЕРЕДЖЕННЯ!" },
    { en: "NOW REALLY THE LAST ONE!", cs: "TEĎ UŽ OPRAVDU POSLEDNÍ!", uk: "ТЕПЕР ТОЧНО ОСТАННЄ!" },
    { en: "OK FINE, NEXT TIME!", cs: "NO DOBŘE, TAK PŘÍŠTĚ!", uk: "НУ ДОБРЕ, НАСТУПНОГО РАЗУ!" },
  ] as readonly Localized[],
  countdownPrefix: {
    en: "LEFT:",
    cs: "ZBÝVÁ:",
    uk: "ЛИШИЛОСЬ:",
  },
  dayForms: {
    en: { one: "DAY", many: "DAYS" },
    cs: { one: "DEN", few: "DNY", many: "DNÍ" },
    uk: { one: "ДЕНЬ", few: "ДНІ", many: "ДНІВ" },
  },
  tractorBanner: {
    en: "BLUE-YELLOW TRACTOR! MECHA-BEAR STUNNED FOR 3s!",
    cs: "MODRO-ŽLUTÝ TRAKTOR! MECHA-MEDVĚD OMRÁČEN NA 3s!",
    uk: "СИНЬО-ЖОВТИЙ ТРАКТОР! МЕХА-ВЕДМЕДЯ ОГЛУШЕНО НА 3с!",
  },
  quotes: {
    1: {
      en: [
        "SIT AT THE FAR END OF THE TABLE!",
        "THIS IS THE FINAL RED LINE!",
        "EVERYTHING IS FAKE NEWS!",
        "MY WASHING MACHINES ARE BULLETPROOF!",
      ],
      cs: [
        "SEDNI SI NA KONEC STOLU!",
        "TOHLE JE POSLEDNÍ ČERVENÁ LINIE!",
        "VŠECHNO JE FAKE NEWS!",
        "MOJE PRAČKY JSOU NEPRŮSTŘELNÉ!",
      ],
      uk: [
        "СЯДЬ НА КРАЙ СТОЛУ!",
        "ЦЕ ОСТАННЯ ЧЕРВОНА ЛІНІЯ!",
        "УСЕ ЦЕ ФЕЙК-НЬЮЗ!",
        "МОЇ ПРАЛЬНІ МАШИНИ КУЛЕНЕПРОБИВНІ!",
      ],
    },
    2: {
      en: [
        "THREE-DAY OPERATION GOING TO PLAN!",
        "MECHA-BEAR FORWARD! WE HAVE DIESEL!",
        "WATCH OUT, SOMEONE IS DRIVING A TRACTOR?!",
        "ONLY THREE DAYS LEFT! AGAIN!",
      ],
      cs: [
        "TŘÍDENNÍ OPERACE JDE PODLE PLÁNU!",
        "MECHA-MEDVĚD VPŘED! NAFTU MÁME!",
        "POZOR, NĚKDO JEDE TRAKTOREM?!",
        "ZBÝVAJÍ UŽ JEN TŘI DNY! OPĚT!",
      ],
      uk: [
        "ТРИДЕННА ОПЕРАЦІЯ ЙДЕ ЗА ПЛАНОМ!",
        "МЕХА-ВЕДМІДЬ УПЕРЕД! СОЛЯРКА Є!",
        "ОБЕРЕЖНО, ХТОСЬ ЇДЕ ТРАКТОРОМ?!",
        "ЛИШИЛОСЯ ВСЬОГО ТРИ ДНІ! ЗНОВУ!",
      ],
    },
    3: {
      en: [
        "STAY BACK! THAT'S NOT ME!",
        "SOMEBODY CLOSE THAT WINDOW!!",
        "BODY DOUBLES, COVER ME!",
        "CALLING THE BUNKER! DROP THE LADDER!",
      ],
      cs: [
        "NECHOĎ KE MNĚ! TO JÁ NEJSEM!",
        "ZAVŘETE NĚKDO TO OKNO!!",
        "DVOJNÍCI, KRYJTE MĚ!",
        "VOLÁM BUNKR! VYTAHUJTE ŽEBŘÍK!",
      ],
      uk: [
        "НЕ ПІДХОДЬ! ЦЕ НЕ Я!",
        "ХТОСЬ ЗАЧИНІТЬ ТЕ ВІКНО!!",
        "ДВІЙНИКИ, ПРИКРИВАЙТЕ МЕНЕ!",
        "ТЕЛЕФОНУЮ В БУНКЕР! СПУСКАЙТЕ ДРАБИНУ!",
      ],
    },
  } satisfies Record<VladimirPhase, Localized<readonly string[]>>,
} as const;

export const SEAGAL_COPY = {
  defeatBanner: {
    en: "MY BACK! CALL MY AGENT! · PUTIN: TACTICAL BATHROOM REDEPLOYMENT!",
    cs: "MOJE ZÁDA! ZAVOLEJTE AGENTA! · PUTIN: TAKTICKÝ PŘESUN NA ZÁCHOD!",
    uk: "МОЯ СПИНА! КЛИЧТЕ АГЕНТА! · ПУТІН: ТАКТИЧНЕ ПЕРЕГРУПУВАННЯ В ТУАЛЕТ!",
  },
  chestItemName: {
    en: "SEAGAL'S PASSPORT & HALF-EATEN CARROT",
    cs: "SEAGALŮV PAS A NAKOUSNUTÁ MRKEV",
    uk: "ПАСПОРТ СІГАЛА Й НАДКУШЕНА МОРКВА",
  },
  chestItemEffect: {
    en: "+100% BULLSHIDO IMMUNITY · 0% COMBAT EFFECT",
    cs: "+100 % IMUNITA PROTI BULLSHIDU · 0 % VLIV NA BOJ",
    uk: "+100% ІМУНІТЕТ ДО БУЛШИДО · 0% ВПЛИВУ НА БІЙ",
  },
  chestFullLore: {
    en: "Seagal's Signed Russian Passport & Half-Eaten Carrot — +100% Bullshido immunity, 0% combat effect",
    cs: "Seagalův podepsaný ruský pas a nakousnutá mrkev — +100 % imunita proti Bullshidu, 0 % vliv na boj",
    uk: "Підписаний російський паспорт Сігала й надкушена морква — +100% імунітет до Булшидо, 0% впливу на бій",
  },
  barTitles: {
    defeated: {
      en: "GRANDMASTER SEAGAL · BACK OUT!",
      cs: "VELMISTR SEAGAL · ZÁDA V HÁJI!",
      uk: "ГРАНДМАЙСТЕР СІГАЛ · СПИНА!",
    },
    phase3: {
      en: "SEAGAL · HE ACTUALLY STOOD UP!",
      cs: "SEAGAL · ON FAKT VSTAL!",
      uk: "СІГАЛ · ВІН РЕАЛЬНО ВСТАВ!",
    },
    phase2: {
      en: "SEAGAL · DIRECT-TO-DVD ACTION",
      cs: "SEAGAL · AKČNÍ HVĚZDA NA DVD",
      uk: "СІГАЛ · ЗІРКА DIRECT-TO-DVD",
    },
    phase1: {
      en: "GRANDMASTER STEVEN SEAGAL",
      cs: "VELMISTR STEVEN SEAGAL",
      uk: "ГРАНДМАЙСТЕР СТІВЕН СІГАЛ",
    },
  },
  phaseLabels: {
    1: {
      en: "PHASE I · CHAIR-FU DOJO",
      cs: "FÁZE I · ŽIDLO-FU DÓDŽÓ",
      uk: "ФАЗА I · СТІЛЬЦЕ-ФУ ДОДЗЬО",
    },
    2: {
      en: "PHASE II · DIRECT-TO-DVD ACTION STAR",
      cs: "FÁZE II · AKČNÍ HVĚZDA NA DVD",
      uk: "ФАЗА II · ЗІРКА DIRECT-TO-DVD",
    },
    3: {
      en: "PHASE III · FULL BULLSHIDO OVERDRIVE",
      cs: "FÁZE III · PLNÝ BULLSHIDO OVERDRIVE",
      uk: "ФАЗА III · ПОВНИЙ БУЛШИДО ОВЕРДРАЙВ",
    },
  } satisfies Record<SeagalPhase, Localized>,
  phaseTransitions: {
    2: {
      en: "PHASE II: CHAIR WHEELS SPARKING! PROP KATANA & KUNOICHI SQUAD DEPLOYED!",
      cs: "FÁZE II: KOLEČKA ŽIDLE JISKŘÍ! REKVIZITNÍ KATANA A KUNOICHI V AKCI!",
      uk: "ФАЗА II: КОЛІЩАТА ІСКРЯТЬ! БУТАФОРСЬКА КАТАНА ТА КУНОЇЧІ В БОЮ!",
    },
    3: {
      en: "PHASE III: CHAIR COLLAPSED! HE ACTUALLY STOOD UP!! FULL BULLSHIDO OVERDRIVE!",
      cs: "FÁZE III: ŽIDLE SE ROZPADLA! ON FAKT VSTAL!! PLNÝ BULLSHIDO OVERDRIVE!",
      uk: "ФАЗА III: КРІСЛО ЗЛАМАЛОСЬ! ВІН РЕАЛЬНО ВСТАВ!! ПОВНИЙ БУЛШИДО ОВЕРДРАЙВ!",
    },
  },
  staggerBanners: {
    decoy: {
      en: "BULLSHIDO SELF-THROW! CHAIR TIPPED — 3s STUN (+60% DMG)!",
      cs: "AIKIDO PŘES PRAČKU! ŽIDLE PŘEVRÁCENA — OMRÁČEN 3s (+60 % DMG)!",
      uk: "БУЛШИДО-КИДОК ОБ ПРАЛКУ! КРІСЛО ПЕРЕКИНУТО — 3с СТАН (+60% ШКОДИ)!",
    },
    ambush: {
      en: "CUT! SCENE OVER! SHIELDS & LASERS SHATTERED!",
      cs: "STŘIH! SCÉNA KONČÍ! ŠTÍTY A LASERY ZNIČENY!",
      uk: "ЗНЯТО! СЦЕНУ ЗАКРИТО! ЩИТИ Й ЛАЗЕРИ ЗНИЩЕНО!",
    },
  },
  quotes: {
    1: {
      en: [
        "I HAVE BEEN DOING AIKIDO FOR 87 YEARS!",
        "WHY STAND UP WHEN THIS CHAIR HAS WHEELS?",
        "LUKASHENKO GAVE ME THIS CARROT HIMSELF!",
        "FEEL MY NO-TOUCH CHI WAVE!",
      ],
      cs: [
        "AIKIDO DĚLÁM UŽ 87 LET!",
        "PROČ VSTÁVAT, KDYŽ MÁ ŽIDLE KOLEČKA?",
        "TUHLE MRKEV MI DAL OSOBNĚ LUKAŠENKO!",
        "POZNEJ MOU BEZDOTYKOVOU ČCHI VLNU!",
      ],
      uk: [
        "Я ЗАЙМАЮСЬ АЙКІДО ВЖЕ 87 РОКІВ!",
        "НАВІЩО ВСТАВАТИ, ЯКЩО В КРІСЛА Є КОЛІЩАТА?",
        "ЦЮ МОРКВУ МЕНІ ОСОБИСТО ДАВ ЛУКАШЕНКО!",
        "ВІДЧУЙ МОЮ БЕЗКОНТАКТНУ ХВИЛЮ ЦІ!",
      ],
    },
    2: {
      en: [
        "THAT WAS A STUNT DOUBLE! ROLL CAMERAS!",
        "KUNOICHI! MAKE ME LOOK COOL ON CAMERA!",
        "BOSS! STOP MASHING THE LASER BUTTONS!",
        "INFINITE AMMO PROP PISTOL — PURE CINEMA!",
      ],
      cs: [
        "TO BYL KASKADÉR! KAMERY JEDOU!",
        "KUNOICHI! AŤ NA KAMEŘE VYPADÁM DRSDNĚ!",
        "ŠÉFE! PŘESTAŇ MAČKAT TY LASEROVÉ ČUDLÍKY!",
        "REKVIZITNÍ PISTOLE S NEKONEČNEM NÁBOJŮ!",
      ],
      uk: [
        "ТО БУВ КАСКАДЕР! КАМЕРИ, МОТОР!",
        "КУНОЇЧІ! ЗРОБІТЬ ТАК, ЩОБ Я ВИГЛЯДАВ КРУТО!",
        "ШЕФЕ! ПРИПИНИ ТИСНУТИ КНОПКИ ЛАЗЕРІВ!",
        "БУТАФОРСЬКИЙ ПІСТОЛЕТ ІЗ НЕСКІНЧЕННИМИ НАБОЯМИ!",
      ],
    },
    3: {
      en: [
        "YOU BROKE MY LEATHER CHAIR!! NOW I STAND!!",
        "DIPLOMATIC IMMUNITY! BEHOLD MY RUSSIAN PASSPORT!",
        "MY KNEES HURT! STAY IN SLOW MOTION!",
        "PUTIN! LOCK THE BUNKER! DON'T LEAVE ME HERE!",
      ],
      cs: [
        "ROZBIL JSI MI KOŽENOU ŽIDLI!! TEĎ VSTÁVÁM!!",
        "DIPLOMATICKÁ IMUNITA! HLEĎ NA MŮJ RUSKÝ PAS!",
        "BOLÍ MĚ KOLENA! ZŮSTAŇ VE ZPOMALENÉM ZÁBĚRU!",
        "PUTINE! ZAMKNI BUNKR! NENECHÁVEJ MĚ TU!",
      ],
      uk: [
        "ТИ ЗЛАМАВ МОЄ ШКІРЯНЕ КРІСЛО!! ТЕПЕР Я ВСТАЮ!!",
        "ДИПЛОМАТИЧНИЙ ІМУНІТЕТ! ОСЬ МІЙ РОСІЙСЬКИЙ ПАСПОРТ!",
        "МОЇ КОЛІНА БОЛЯТЬ! ЗАЛИШАЙСЯ В СЛОУ-МО!",
        "ПУТІНЕ! ЗАЧИНЯЙ БУНКЕР! НЕ КИДАЙ МЕНЕ ТУТ!",
      ],
    },
  } satisfies Record<SeagalPhase, Localized<readonly string[]>>,
} as const;
