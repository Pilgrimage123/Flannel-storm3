import type { MissionId, MissionObjectiveKind } from "../missions";
import type { Localized } from "./types";

export interface LocalizedMissionCopy {
  title: string;
  shortObjective: string;
  description: string;
  objectiveLabel: string;
  targetNames: readonly string[];
  deployBanner: string;
  victoryTitle: string;
  victoryNote: string;
  threatTier: string;
  tacticalTwist: string;
  newlyDeployedUnits: readonly string[];
  vanguardSquads: readonly { name: string; banner: string }[];
  sectorName: string;
}

export const MISSION_COPY: Record<MissionId, Localized<LocalizedMissionCopy>> = {
  1: {
    en: {
      title: "DECAPITATION STRIKE",
      shortObjective: "DEFEAT THE ENEMY GENERALS",
      description:
        "Several distinct Enemy Generals deploy in staggered waves: Artillery Bureaucrat Blyatov, Cope-Cage Kopemax, and Appliance Kleptocrat Washingov. Ambush them for PARADE DISGRACE! or bait Washingov into a Washing Machine Decoy for LAUNDRY DAY KO!",
      objectiveLabel: "GENERALS",
      targetNames: [
        "MAJ. GEN. BLYATOV (1/3)",
        "LT. GEN. KOPEMAX (2/3)",
        "COL. GEN. WASHINGOV (3/3)",
      ],
      deployBanner: "MISSION 1: DEFEAT THE ENEMY GENERALS!",
      victoryTitle: "MISSION 1 COMPLETE!",
      victoryNote: "All 3 Enemy Generals neutralized! Ready for Mission 2: Balloon Buster.",
      threatTier: "TIER I",
      tacticalTwist: "SPECIALIST COMMAND TRIO",
      newlyDeployedUnits: ["INFANTRY", "SCOOTERS", "RIOT SHIELDS"],
      vanguardSquads: [
        {
          name: "CHECKPOINT PATROL",
          banner: "[!] VANGUARD SQUAD: CROSSROADS CHECKPOINT PATROL!",
        },
      ],
      sectorName: "PAVEL'S FLANNEL CROSSROADS",
    },
    cs: {
      title: "DEKAPITAČNÍ ÚDER",
      shortObjective: "PORAZ NEPŘÁTELSKÉ GENERÁLY",
      description:
        "V postupných vlnách nastupuje několik nepřátelských generálů: dělostřelecký byrokrat Bljatov, klecový Kopemax a kleptokrat přes pračky Vašingov. Přepadni je pro PŘEHLÍDKOVOU OSTUDU! nebo nalákej Vašingova do Návnady s pračkou pro KO V DEN PRANÍ!",
      objectiveLabel: "GENERÁLOVÉ",
      targetNames: ["GENMAJ. BLJATOV (1/3)", "GENPOR. KOPEMAX (2/3)", "GENPLK. VAŠINGOV (3/3)"],
      deployBanner: "MISE 1: PORAZ NEPŘÁTELSKÉ GENERÁLY!",
      victoryTitle: "MISE 1 SPLNĚNA!",
      victoryNote: "Všichni 3 generálové vyřazeni! Připraven na Misi 2: Ničitel balónů.",
      threatTier: "STUPEŇ I",
      tacticalTwist: "VELITELSKÉ TRIO SPECIALISTŮ",
      newlyDeployedUnits: ["PĚCHOTA", "KOLOBĚŽKY", "POŘÁDKOVÉ ŠTÍTY"],
      vanguardSquads: [
        {
          name: "HLÍDKA U KŘIŽOVATKY",
          banner: "[!] PŘEDVOJ: HLÍDKA U KŘIŽOVATKY!",
        },
      ],
      sectorName: "PAVLOVA FLANELOVÁ KŘIŽOVATKA",
    },
    uk: {
      title: "УДАР ПО ШТАБУ",
      shortObjective: "ЗНИЩ ВОРОЖИХ ГЕНЕРАЛІВ",
      description:
        "Хвилями виходять кілька ворожих генералів: артилерійський бюрократ Блятов, мангальний Копемакс і прально-клептократ Вашінгов. Влаштуй їм ГАСІБНУ ГАРАНТІЮ! або заманіть Вашінгова в Приманку-пралку для ПРАЛЬНОГО НОКАУТУ!",
      objectiveLabel: "ГЕНЕРАЛИ",
      targetNames: [
        "ГЕН.-МАЙОР БЛЯТОВ (1/3)",
        "ГЕН.-ЛЕЙТ. КОПЕМАКС (2/3)",
        "ГЕН.-ПОЛК. ВАШІНГОВ (3/3)",
      ],
      deployBanner: "МІСІЯ 1: ЗНИЩ ВОРОЖИХ ГЕНЕРАЛІВ!",
      victoryTitle: "МІСІЯ 1 ВИКОНАНА!",
      victoryNote: "Усіх 3 генералів ліквідовано! Готовий до Місії 2: Мисливець на кульки.",
      threatTier: "РІВЕНЬ I",
      tacticalTwist: "КОМАНДНЕ ТРІО СПЕЦІАЛІСТІВ",
      newlyDeployedUnits: ["ПІХОТА", "САМОКАТИ", "ЩИТОВИКИ ОМОН"],
      vanguardSquads: [
        {
          name: "БЛОКПОСТ-ПАТРУЛЬ",
          banner: "[!] АВАНГАРД: ПАТРУЛЬ НА ПЕРЕХРЕСТІ!",
        },
      ],
      sectorName: "ФЛАНЕЛЕВЕ ПЕРЕХРЕСТЯ ПАВЕЛА",
    },
  },
  2: {
    en: {
      title: "BALLOON BUSTER",
      shortObjective: "POP THE INFLATABLE S-400s",
      description:
        "Locate and puncture escalating Inflatable S-400 Batteries deploying in staggered waves. Break cyan Radar Lock Cones with Flannel Stealth, smash linked Air-Compressor Blowers, and detonate Article 5 Ambush for PSHHHHHT! AIR LEAK!",
      objectiveLabel: "S-400s",
      targetNames: ["INFLATABLE S-400 #1", "INFLATABLE S-400 #2", "INFLATABLE S-400 #3"],
      deployBanner: "MISSION 2: POP THE INFLATABLE S-400 BATTERIES!",
      victoryTitle: "MISSION 2 COMPLETE!",
      victoryNote: "All 3 Inflatable S-400 batteries popped! Ready for Mission 3: Zombie Warlord.",
      threatTier: "TIER II",
      tacticalTwist: "RADAR LOCK & BLOWER HOSES",
      newlyDeployedUnits: ["K-9 HOUND", "KAMIKAZE DRONE"],
      vanguardSquads: [
        {
          name: "RADAR JAMMER SCREEN",
          banner: "[!] VANGUARD SQUAD: RADAR BONEYARD JAMMER SCREEN!",
        },
      ],
      sectorName: "COPE-CAGE & RADAR BONEYARD",
    },
    cs: {
      title: "NIČITEL BALÓNŮ",
      shortObjective: "PROPÍCHNI NAFUKOVACÍ S-400",
      description:
        "Najdi a propíchni sílící nafukovací baterie S-400 v postupných vlnách. Přeruš azurové radarové kužely Flanelovým maskováním, rozbij připojené kompresory a odpal Přepad Článku 5 pro PŠŠŠŠT! ÚNIK VZDUCHU!",
      objectiveLabel: "S-400",
      targetNames: ["NAFUKOVACÍ S-400 #1", "NAFUKOVACÍ S-400 #2", "NAFUKOVACÍ S-400 #3"],
      deployBanner: "MISE 2: PROPÍCHNI NAFUKOVACÍ BATERIE S-400!",
      victoryTitle: "MISE 2 SPLNĚNA!",
      victoryNote: "Všechny 3 nafukovací S-400 praskly! Připraven na Misi 3: Zombie vojevůdce.",
      threatTier: "STUPEŇ II",
      tacticalTwist: "RADAROVÝ ZÁMEK A HADICE",
      newlyDeployedUnits: ["PRŮZKUMNÝ PES K-9", "KAMIKADZE DRON"],
      vanguardSquads: [
        {
          name: "RADAROVÁ CLONA",
          banner: "[!] PŘEDVOJ: RUŠICÍ CLONA NA RADAROVÉM HŘBITOVĚ!",
        },
      ],
      sectorName: "HŘBITOV RADARŮ A KLECÍ",
    },
    uk: {
      title: "МИСЛИВЕЦЬ НА КУЛЬКИ",
      shortObjective: "ЛУСНИ НАДУВНІ С-400",
      description:
        "Знайди й проколи дедалі грізніші надувні батареї S-400, що виходять хвилями. Збивай бірюзові промені радара Фланелевою невидимістю, трощ компресори й підривай Засідку Статті 5 для ПШШШШТ! ВИТІК ПОВІТРЯ!",
      objectiveLabel: "S-400",
      targetNames: ["НАДУВНА S-400 №1", "НАДУВНА S-400 №2", "НАДУВНА S-400 №3"],
      deployBanner: "МІСІЯ 2: ЛУСНИ НАДУВНІ БАТАРЕЇ S-400!",
      victoryTitle: "МІСІЯ 2 ВИКОНАНА!",
      victoryNote: "Усі 3 надувні S-400 здулися! Готовий до Місії 3: Зомбі-воєвода.",
      threatTier: "РІВЕНЬ II",
      tacticalTwist: "РАДАРНИЙ ПРОМІНЬ І КОМПРЕСОРИ",
      newlyDeployedUnits: ["ПЕС-РОЗВІДНИК K-9", "ДРОН-КАМІКАДЗЕ"],
      vanguardSquads: [
        {
          name: "ЗАСЛІН РЕБ",
          banner: "[!] АВАНГАРД: ЗАСЛІН РЕБ НА КЛАДОВИЩІ РАДАРІВ!",
        },
      ],
      sectorName: "КЛАДОВИЩЕ РАДАРІВ І МАНГАЛІВ",
    },
  },
  3: {
    en: {
      title: "ZOMBIE WARLORD",
      shortObjective: "DEFEAT ZOMBIE PRIGOZHIN",
      description:
        "Hold the trench line against Bear Cavalry and defeat the evolving Big Zombie Prigozhin Clone. Bait his Sledgehammer Slam into a Washing Machine Decoy or Article 5 Ambush for SHOI-GUUU! HAMMER JAMMED! and smash Stolen Shell Crates for Ammo Boosts!",
      objectiveLabel: "WARLORD",
      targetNames: ["BIG ZOMBIE PRIGOZHIN CLONE"],
      deployBanner: "MISSION 3: HOLD THE TRENCHES & DEFEAT ZOMBIE PRIGOZHIN!",
      victoryTitle: "MISSION 3 COMPLETE!",
      victoryNote:
        "Big Zombie Prigozhin defeated! Brace yourself for Mission 4: TSAR-TANK APOCALYPSE — the Kremlin's ultimate finale!",
      threatTier: "TIER III",
      tacticalTwist: "ESCALATING SLEDGEHAMMER MUTINY",
      newlyDeployedUnits: ["BEAR CAVALRY", "FIELD GENERALS", "NK NINJA"],
      vanguardSquads: [
        {
          name: "WAGNER SHOCK VANGUARD",
          banner: "[!] VANGUARD SQUAD: WAGNER SHOCK COLUMN!",
        },
        {
          name: "MUTINY BREACH TEAM",
          banner: "[!] VANGUARD SQUAD: ROSTOV MUTINY BREACH TEAM!",
        },
      ],
      sectorName: "FORTIFIED TRENCH & BUNKER LINE",
    },
    cs: {
      title: "ZOMBIE VOJEVŮDCE",
      shortObjective: "PORAZ ZOMBIE PRIGOŽINA",
      description:
        "Udrž zákopovou linii proti medvědí jízdě a poraz vyvíjejícího se Velkého zombie klona Prigožina. Nalákej jeho úder palicí do Návnady s pračkou nebo Přepadu Článku 5 pro ŠOJ-GUUU! KLADIVO ZASEKNUTO! a rozbíjej ukradené bedny s municí!",
      objectiveLabel: "VOJEVŮDCE",
      targetNames: ["VELKÝ ZOMBIE KLON PRIGOŽINA"],
      deployBanner: "MISE 3: UDRŽ ZÁKOPY A PORAZ ZOMBIE PRIGOŽINA!",
      victoryTitle: "MISE 3 SPLNĚNA!",
      victoryNote:
        "Velký zombie Prigožin poražen! Připrav se na Misi 4: APOKALYPSA CAR-TANKU — konečné finále Kremlu!",
      threatTier: "STUPEŇ III",
      tacticalTwist: "ESKALUJÍCÍ VZPOURA S PALICÍ",
      newlyDeployedUnits: ["MEDVĚDÍ JÍZDA", "POLNÍ GENERÁLOVÉ", "KLDR NINDŽA"],
      vanguardSquads: [
        {
          name: "WAGNER ÚDERNÝ PŘEDVOJ",
          banner: "[!] PŘEDVOJ: WAGNEROVA ÚDERNÁ KOLONA!",
        },
        {
          name: "PRŮLOMOVÝ TÝM VZPOURY",
          banner: "[!] PŘEDVOJ: ROSTOVSKÝ PRŮLOMOVÝ TÝM!",
        },
      ],
      sectorName: "OPEVNĚNÁ ZÁKOPOVÁ LINIE",
    },
    uk: {
      title: "ЗОМБІ-ВОЄВОДА",
      shortObjective: "ЗДОЛАЙ ЗОМБІ-ПРИГОЖИНА",
      description:
        "Утримай окопи проти ведмежої кавалерії та здолай Великого Зомбі-клона Пригожина. Заманіть його замах кувалдою в Приманку-пралку чи Засідку Статті 5 для ШОЙ-ГУУУ! КУВАЛДУ ЗАКЛИНИЛО! і трощ вкрадені ящики БК!",
      objectiveLabel: "ВОЄВОДА",
      targetNames: ["ВЕЛИКИЙ ЗОМБІ-КЛОН ПРИГОЖИНА"],
      deployBanner: "МІСІЯ 3: ТРИМАЙ ОКОПИ ТА ЗДОЛАЙ ЗОМБІ-ПРИГОЖИНА!",
      victoryTitle: "МІСІЯ 3 ВИКОНАНА!",
      victoryNote:
        "Великого Зомбі-Пригожина подолано! Готуйся до Місії 4: АПОКАЛІПСИС ЦАР-ТАНКА — головного фіналу Кремля!",
      threatTier: "РІВЕНЬ III",
      tacticalTwist: "ЗАКОЛОТ ІЗ КУВАЛДОЮ",
      newlyDeployedUnits: ["ВЕДМЕЖА КАВАЛЕРІЯ", "ПОЛЬОВІ ГЕНЕРАЛИ", "НІНДЗЯ КНДР"],
      vanguardSquads: [
        {
          name: "ШТУРМОВИЙ АВАНГАРД",
          banner: "[!] АВАНГАРД: ШТУРМОВА КОЛОНА ВАГНЕРА!",
        },
        {
          name: "ГРУПА РОСТОВСЬКОГО ЗАКОЛОТУ",
          banner: "[!] АВАНГАРД: РОСТОВСЬКА ШТУРМОВА ГРУПА!",
        },
      ],
      sectorName: "УКРІПЛЕНА ЛІНІЯ ОКОПІВ",
    },
  },
  4: {
    en: {
      title: "TSAR-TANK APOCALYPSE",
      shortObjective: "SURVIVE THE SUPREME TSAR-TANK",
      description:
        "CRITICAL OMEGA RED ALERT! Kremlin Propaganda Command claims the 'Supreme Leader' himself is rolling onto Red Square Parade Field inside an invincible Super-Heavy Armata Tsar-Tank to end the war! Brace for the ultimate apocalyptic final battle!",
      objectiveLabel: "TSAR-TANK",
      targetNames: ["SUPREME TSAR-TANK MK-9000"],
      deployBanner:
        "MISSION 4: [OMEGA FINALE] SUPREME TSAR-TANK MK-9000 APPROACHES — BRACE FOR THE FINAL BATTLE!",
      victoryTitle: "MISSION 4 COMPLETE! (PRANKED!)",
      victoryNote:
        "The 'invincible 200-ton Tsar-Tank' was a giant AliExpress inflatable balloon piloted by Putin Body Double #7! Wait... intercepted radio chatter confirms 6 MORE real Kremlin bosses just launched behind him!",
      threatTier: "OMEGA FINALE",
      tacticalTwist: "SUPREME MORALE SUPER-WEAPON",
      newlyDeployedUnits: ["TSAR-TANK MK-9000", "MORALE GUARD", "CLASSIFIED"],
      vanguardSquads: [
        {
          name: "PARADE CHEER SQUAD",
          banner: "[!] PARADE MORALE SQUAD: CHEERING FOR THE 'INVINCIBLE' TSAR-TANK!",
        },
      ],
      sectorName: "RED SQUARE PARADE FIELD",
    },
    cs: {
      title: "APOKALYPSA CAR-TANKU",
      shortObjective: "PŘEŽIJ NEJVYŠŠÍ CAR-TANK",
      description:
        "KRITICKÝ RUDÝ POPLACH OMEGA! Kremelská propaganda hlásí, že na přehlídku na Rudém náměstí vyjíždí sám ‚Nejvyšší vůdce‘ v neporazitelném supertěžkém Car-Tanku Armata! Připrav se na konečnou apokalyptickou bitvu!",
      objectiveLabel: "CAR-TANK",
      targetNames: ["NEJVYŠŠÍ CAR-TANK MK-9000"],
      deployBanner:
        "MISE 4: [OMEGA FINÁLE] NEJVYŠŠÍ CAR-TANK MK-9000 SE BLÍŽÍ — PŘIPRAV SE NA POSLEDNÍ BITVU!",
      victoryTitle: "MISE 4 SPLNĚNA! (NACHYTÁVKA!)",
      victoryNote:
        "‚Neporazitelný 200tunový Car-Tank‘ byl obří nafukovací balón z AliExpressu řízený Putinovým dvojníkem č. 7! Moment... zachycená vysílačka hlásí dalších 6 skutečných kremelských bossů!",
      threatTier: "OMEGA FINÁLE",
      tacticalTwist: "NEJVYŠŠÍ MORÁLNÍ SUPERZBRAŇ",
      newlyDeployedUnits: ["CAR-TANK MK-9000", "PŘEHLÍDKOVÁ STRÁŽ", "TAJNÉ"],
      vanguardSquads: [
        {
          name: "PŘEHLÍDKOVÝ FANKLUB",
          banner: "[!] MORÁLNÍ ČETA: FANDÍ ‚NEPORAZITELNÉMU‘ CAR-TANKU!",
        },
      ],
      sectorName: "PŘEHLÍDKOVÉ POLE · RUDÉ NÁMĚSTÍ",
    },
    uk: {
      title: "АПОКАЛІПСИС ЦАР-ТАНКА",
      shortObjective: "ПЕРЕЖИВИ НАЙВИЩИЙ ЦАР-ТАНК",
      description:
        "КРИТИЧНА ЧЕРВОНА ТРИВОГА ОМЕГА! Пропаганда Кремля заявляє, що на парад на Червоній площі виїжджає сам «Верховний Лідер» у непереможному надважкому Цар-Танку Армата! Готуйся до фінальної апокаліптичної битви!",
      objectiveLabel: "ЦАР-ТАНК",
      targetNames: ["ВЕРХОВНИЙ ЦАР-ТАНК MK-9000"],
      deployBanner:
        "МІСІЯ 4: [ОМЕГА ФІНАЛ] ВЕРХОВНИЙ ЦАР-ТАНК MK-9000 НАБЛИЖАЄТЬСЯ — ГОТУЙСЯ ДО ОСТАННЬОГО БОЮ!",
      victoryTitle: "МІСІЯ 4 ВИКОНАНА! (РОЗІГРАШ!)",
      victoryNote:
        "«Непереможний 200-тонний Цар-Танк» виявився гігантською надувною кулькою з AliExpress під керуванням Двійника №7! Стривайте... перехоплення свідчить про ще 6 справжніх босів Кремля позаду!",
      threatTier: "ОМЕГА ФІНАЛ",
      tacticalTwist: "СУПЕРЗБРОЯ МОРАЛІ",
      newlyDeployedUnits: ["ЦАР-ТАНК MK-9000", "ПАРАДНА ВАРТА", "ТАЄМНО"],
      vanguardSquads: [
        {
          name: "ПАРАДНА ГРУПА ПІДТРИМКИ",
          banner: "[!] ПАРАДНИЙ ЗАГІН: ВБОЛІВАЄ ЗА «НЕПЕРЕМОЖНИЙ» ЦАР-ТАНК!",
        },
      ],
      sectorName: "ПАРАДНИЙ МАЙДАН · ЧЕРВОНА ПЛОЩА",
    },
  },
  5: {
    en: {
      title: "NU, POGODI! KATYUSHA",
      shortObjective: "DEFEAT GEN. VOLOKOV & KATYUSHA",
      description:
        "Ну, погоди! (Just you wait!) Survive the mechanized river blitz and defeat Wolf General Volokov riding his heavy multi-axle Katyusha rocket truck.",
      objectiveLabel: "VOLOKOV",
      targetNames: ["GEN. VOLOKOV & KATYUSHA (НУ, ПОГОДИ!)"],
      deployBanner: "MISSION 5: НУ, ПОГОДИ! DEFEAT GEN. VOLOKOV & HIS KATYUSHA TRUCK!",
      victoryTitle: "MISSION 5 COMPLETE!",
      victoryNote:
        "General Volokov's Katyusha rocket launcher is toast and his cigarette is out! Ready for Mission 6: Iron Kremlin.",
      threatTier: "TIER V",
      tacticalTwist: "MECHANIZED RIVER BLITZ",
      newlyDeployedUnits: ["MT-LB FRANKEN-TANK"],
      vanguardSquads: [
        {
          name: "MOTORIZED CONVOY AMBUSH",
          banner: "[!] VANGUARD SQUAD: MOTORIZED MT-LB CONVOY!",
        },
        {
          name: "PONTOON BRIDGE ASSAULT",
          banner: "[!] VANGUARD SQUAD: SIVERSKYI PONTOON ASSAULT!",
        },
      ],
      sectorName: "SIVERSKYI RIVER PONTOON FORD",
    },
    cs: {
      title: "NU, POGODI! KAŤUŠA",
      shortObjective: "PORAZ GEN. VOLOKOVA A KAŤUŠU",
      description:
        "Ну, погоди! (Jen počkej, zajíci!) Přežij mechanizovaný říční bleskový útok a poraz vlčího generála Volokova na jeho těžkém raketovém náklaďáku Kaťuša.",
      objectiveLabel: "VOLOKOV",
      targetNames: ["GEN. VOLOKOV A KAŤUŠA (НУ, ПОГОДИ!)"],
      deployBanner: "MISE 5: НУ, ПОГОДИ! PORAZ GEN. VOLOKOVA A JEHO KAŤUŠU!",
      victoryTitle: "MISE 5 SPLNĚNA!",
      victoryNote:
        "Kaťuša generála Volokova je na šrot a cigareta mu dohořela! Připraven na Misi 6: Železný Kreml.",
      threatTier: "STUPEŇ V",
      tacticalTwist: "MECHANIZOVANÝ ŘÍČNÍ BLITZ",
      newlyDeployedUnits: ["MT-LB FRANKEN-TANK"],
      vanguardSquads: [
        {
          name: "MOTORIZOVANÝ KONVOJ",
          banner: "[!] PŘEDVOJ: MOTORIZOVANÝ KONVOJ MT-LB!",
        },
        {
          name: "ÚTOK NA PONTONOVÝ BROD",
          banner: "[!] PŘEDVOJ: PONTONOVÝ ÚTOK NA SIVERSKÉM DONCI!",
        },
      ],
      sectorName: "PONTONOVÝ BROD SIVERSKÝ DONĚC",
    },
    uk: {
      title: "НУ, ПОГОДИ! КАТЮША",
      shortObjective: "ЗДОЛАЙ ГЕН. ВОЛОКОВА І КАТЮШУ",
      description:
        "Ну, погоди! Переживи механізований річковий бліц і здолай генерала-вовка Волокова на його важкій реактивній вантажівці Катюша.",
      objectiveLabel: "ВОЛОКОВ",
      targetNames: ["ГЕН. ВОЛОКОВ І КАТЮША (НУ, ПОГОДИ!)"],
      deployBanner: "МІСІЯ 5: НУ, ПОГОДИ! ЗДОЛАЙ ГЕН. ВОЛОКОВА ТА ЙОГО КАТЮШУ!",
      victoryTitle: "МІСІЯ 5 ВИКОНАНА!",
      victoryNote:
        "Катюшу генерала Волокова спалено, а його цигарка згасла! Готовий до Місії 6: Залізний Кремль.",
      threatTier: "РІВЕНЬ V",
      tacticalTwist: "МЕХАНІЗОВАНИЙ РІЧКОВИЙ БЛІЦ",
      newlyDeployedUnits: ["МТ-ЛБ ФРАНКЕН-ТАНК"],
      vanguardSquads: [
        {
          name: "МОТОРИЗОВАНА КОЛОНА",
          banner: "[!] АВАНГАРД: МОТОРИЗОВАНА КОЛОНА МТ-ЛБ!",
        },
        {
          name: "ШТУРМ ПОНТОННОГО БРОДУ",
          banner: "[!] АВАНГАРД: ПОНТОННИЙ ШТУРМ НА СІВЕРСЬКОМУ ДІНЦІ!",
        },
      ],
      sectorName: "ПОНТОННИЙ БРІД СІВЕРСЬКОГО ДІНЦЯ",
    },
  },
  6: {
    en: {
      title: "IRON KREMLIN",
      shortObjective: "SCRAP PUTIN DOUBLE MECH",
      description:
        "Real Putin is too cowardly to leave his Russian bunker, so he sent a Body Double welded inside Mecha-Vlad MK-Z! Survive combined arms until the mech drops, jam his Bunker Wi-Fi uplink with Article 5 Ambush, trip his sweeping Table Stomp on a Decoy, and smash Relay Pylons!",
      objectiveLabel: "MECH",
      targetNames: ["MECHA-VLAD MK-Z (PUTIN DOUBLE)"],
      deployBanner: "MISSION 6: REAL PUTIN HID IN HIS BUNKER — SCRAP HIS BODY DOUBLE'S MECH!",
      victoryTitle: "MISSION 6 COMPLETE!",
      victoryNote:
        "Mecha-Vlad MK-Z scrapped and Body Double #4 exposed! Real Putin is still hiding under a Russian bunker. Ready for Mission 7: Baba Yaga's Labyrinth.",
      threatTier: "TIER VI",
      tacticalTwist: "BUNKER WI-FI EMP & COMBINED ARMS",
      newlyDeployedUnits: ["TURTLE TANK", "COMBINED ARMS"],
      vanguardSquads: [
        {
          name: "ARMORED PHALANX",
          banner: "[!] VANGUARD SQUAD: ARMORED TURTLE PHALANX!",
        },
        {
          name: "KREMLIN GUARD COMMAND",
          banner: "[!] VANGUARD SQUAD: KREMLIN GUARD COMMAND!",
        },
      ],
      sectorName: "GOLDEN SUNFLOWER COLLECTIVE",
    },
    cs: {
      title: "ŽELEZNÝ KREML",
      shortObjective: "SEŠROTUJ MECHA DVOJNÍKA",
      description:
        "Pravý Putin je příliš zbabělý opustit ruský bunkr, tak poslal dvojníka zavařeného v Mecha-Vladovi MK-Z! Přežij kombinovaný útok, zaruš bunkrovou Wi-Fi Přepadem Článku 5, podraz mu Stolní dupnutí o Návnadu a znič reléové pylony!",
      objectiveLabel: "MECH",
      targetNames: ["MECHA-VLAD MK-Z (PUTINŮV DVOJNÍK)"],
      deployBanner: "MISE 6: PRAVÝ PUTIN SE SCHOVAL V BUNKRU — SEŠROTUJ MECHA JEHO DVOJNÍKA!",
      victoryTitle: "MISE 6 SPLNĚNA!",
      victoryNote:
        "Mecha-Vlad MK-Z je na šrot a dvojník č. 4 odhalen! Pravý Putin se dál krčí v ruském bunkru. Připraven na Misi 7: Labyrint Baby Jagy.",
      threatTier: "STUPEŇ VI",
      tacticalTwist: "EMP BUNKROVÉ WI-FI A VŠEVOJSKOVÝ BOJ",
      newlyDeployedUnits: ["ŽELVÍ TANK", "KOMBINOVANÉ ZBRANĚ"],
      vanguardSquads: [
        {
          name: "OBRNĚNÁ FALANGA",
          banner: "[!] PŘEDVOJ: OBRNĚNÁ ŽELVÍ FALANGA!",
        },
        {
          name: "VELITELSTVÍ KREMELSKÉ STRÁŽE",
          banner: "[!] PŘEDVOJ: VELITELSTVÍ KREMELSKÉ STRÁŽE!",
        },
      ],
      sectorName: "ZLATÉ SLUNEČNICOVÉ DRUŽSTVO",
    },
    uk: {
      title: "ЗАЛІЗНИЙ КРЕМЛЬ",
      shortObjective: "ЗНИЩ МЕХА ДВІЙНИКА ПУТІНА",
      description:
        "Справжній Путін занадто боягузливий, щоб вийти з бункера, тож прислав двійника всередині Меха-Влада MK-Z! Переживи загальновійськовий штурм, заглуши бункерний Wi-Fi Засідкою Статті 5, підстав Приманку під удар столу та трощ ретранслятори!",
      objectiveLabel: "МЕХ",
      targetNames: ["МЕХА-ВЛАД MK-Z (ДВІЙНИК ПУТІНА)"],
      deployBanner: "МІСІЯ 6: СПРАВЖНІЙ ПУТІН СХОВАВСЯ В БУНКЕРІ — ЗНИЩ МЕХА ЙОГО ДВІЙНИКА!",
      victoryTitle: "МІСІЯ 6 ВИКОНАНА!",
      victoryNote:
        "Меха-Влада MK-Z перетворено на брухт, а Двійника №4 викрито! Справжній Путін досі тремтить у бункері. Готовий до Місії 7: Лабіринт Баби Яги.",
      threatTier: "РІВЕНЬ VI",
      tacticalTwist: "РЕБ БУНКЕРНОГО WI-FI",
      newlyDeployedUnits: ["ТАНК-ЧЕРЕПАХА", "КОМБІНОВАНІ СИЛИ"],
      vanguardSquads: [
        {
          name: "БРОНЬОВАНА ФАЛАНГА",
          banner: "[!] АВАНГАРД: БРОНЬОВАНА ЧЕРЕПАША ФАЛАНГА!",
        },
        {
          name: "ШТАБ КРЕМЛІВСЬКОЇ ГВАРДІЇ",
          banner: "[!] АВАНГАРД: ШТАБ КРЕМЛІВСЬКОЇ ГВАРДІЇ!",
        },
      ],
      sectorName: "ЗОЛОТИЙ СОНЯШНИКОВИЙ КОЛГОСП",
    },
  },
  7: {
    en: {
      title: "BABA YAGA'S LABYRINTH",
      shortObjective: "DEFEAT BABA YAGA (MULTI-STAGE)",
      description:
        "Survive the Haunted Birch Forest against Walking Tree Saplings, blast out of Z-tattooed Baba Yaga's Living Tree Maze, and scrap her Flying Mortar & Chicken-Legged Hut Mech!",
      objectiveLabel: "BABA YAGA",
      targetNames: ["BABA YAGA (FLYING MORTAR → IZBUSHKA MK-Z)"],
      deployBanner: "MISSION 7: SURVIVE THE HAUNTED BIRCH FOREST & DEFEAT BABA YAGA!",
      victoryTitle: "MISSION 7 COMPLETE!",
      victoryNote:
        "Baba Yaga's Flying Mortar and Chicken-Legged Izbushka MK-Z are firewood! Ready for Mission 8: Imperial Petrograd.",
      threatTier: "TIER VII",
      tacticalTwist: "LIVING TREE LABYRINTH",
      newlyDeployedUnits: ["WALKING SAPLING", "LIVING TREE MAZE"],
      vanguardSquads: [
        {
          name: "ENCHANTED SAPWOOD COVEN",
          banner: "[!] VANGUARD SQUAD: ENCHANTED SAPWOOD COVEN!",
        },
        {
          name: "TWILIGHT WITCH-GUARD PHALANX",
          banner: "[!] VANGUARD SQUAD: TWILIGHT WITCH-GUARD PHALANX!",
        },
      ],
      sectorName: "HAUNTED BIRCHWOOD HOLLOW",
    },
    cs: {
      title: "LABYRINT BABY JAGY",
      shortObjective: "PORAZ BABU JAGU (VÍCEFÁZOVĚ)",
      description:
        "Přežij strašidelný březový les plný chodících stromků, probij se z Živého stromového labyrintu potetované Baby Jagy a sešrotuj její Létající hmoždíř i Chaloupku na kuřích nožkách!",
      objectiveLabel: "BABA JAGA",
      targetNames: ["BABA JAGA (LÉTAJÍCÍ HMOŽDÍŘ → IZBUŠKA MK-Z)"],
      deployBanner: "MISE 7: PŘEŽIJ STRAŠIDELNÝ BŘEZOVÝ LES A PORAZ BABU JAGU!",
      victoryTitle: "MISE 7 SPLNĚNA!",
      victoryNote:
        "Létající hmoždíř Baby Jagy i kuří Izbuška MK-Z jsou na třísky! Připraven na Misi 8: Císařský Petrohrad.",
      threatTier: "STUPEŇ VII",
      tacticalTwist: "LABYRINT ŽIVÝCH STROMŮ",
      newlyDeployedUnits: ["CHODÍCÍ BŘEZOVÝ STROMEK", "ŽIVÝ LABYRINT"],
      vanguardSquads: [
        {
          name: "ZAKLETÝ BŘEZOVÝ SABAT",
          banner: "[!] PŘEDVOJ: ZAKLETÝ BŘEZOVÝ SABAT!",
        },
        {
          name: "ŠERÁ ČARODĚJNICKÁ FALANGA",
          banner: "[!] PŘEDVOJ: ŠERÁ ČARODĚJNICKÁ FALANGA!",
        },
      ],
      sectorName: "PROKLETÁ BŘEZOVÁ KOTLINA",
    },
    uk: {
      title: "ЛАБІРИНТ БАБИ ЯГИ",
      shortObjective: "ЗДОЛАЙ БАБУ ЯГУ (БАГАТОЕТАПНИЙ БІЙ)",
      description:
        "Виживи в зачарованому березовому лісі серед ходячих саджанців, прорвися з Живого деревного лабіринту Баби Яги та перетвори на дрова її Летючу ступу й Хатинку на курячих ніжках!",
      objectiveLabel: "БАБА ЯГА",
      targetNames: ["БАБА ЯГА (ЛЕТЮЧА СТУПА → ІЗБУШКА MK-Z)"],
      deployBanner: "МІСІЯ 7: ПЕРЕЖИВИ ЗАЧАРОВАНИЙ ЛІС І ЗДОЛАЙ БАБУ ЯГУ!",
      victoryTitle: "МІСІЯ 7 ВИКОНАНА!",
      victoryNote:
        "Летюча ступа Баби Яги та Ізбушка MK-Z пішли на дрова! Готовий до Місії 8: Імперський Петроград.",
      threatTier: "РІВЕНЬ VII",
      tacticalTwist: "ЛАБІРИНТ ЖИВИХ ДЕРЕВ",
      newlyDeployedUnits: ["ХОДЯЧИЙ САДЖАНЕЦЬ", "ЖИВИЙ ЛАБІРИНТ"],
      vanguardSquads: [
        {
          name: "ЗАЧАРОВАНИЙ ШАБАШ",
          banner: "[!] АВАНГАРД: ЗАЧАРОВАНИЙ БЕРЕЗОВИЙ ШАБАШ!",
        },
        {
          name: "СУТІНКОВА ВАРТА ВІДЬМИ",
          banner: "[!] АВАНГАРД: СУТІНКОВА ВАРТА ВІДЬМИ!",
        },
      ],
      sectorName: "ПРОКЛЯТА БЕРЕЗОВА УЛОГОВИНА",
    },
  },
  8: {
    en: {
      title: "IMPERIAL PETROGRAD",
      shortObjective: "DEFEAT CATHERINE II (CARS-BOT 3000)",
      description:
        "Storm the ruined Russian imperial boulevard ringed with sunflowers! Collect sunflower seeds to charge your Resistance Shield, sabotage CARS-BOT 3000's exposed gears for a crippling stun, and ride the Allied Cyber-Tractor slow through her escalating phases!",
      objectiveLabel: "CARS-BOT 3000",
      targetNames: ["CATHERINE II THE GREAT (CARS-BOT 3000)"],
      deployBanner:
        "MISSION 8: RUINED IMPERIAL CITY! COLLECT SUNFLOWER SEEDS & SCRAP CARS-BOT 3000!",
      victoryTitle: "MISSION 8 COMPLETE!",
      victoryNote:
        "Catherine II (CARS-BOT 3000) collapsed in a shower of Fabergé scrap! Ready for Mission 9: TikTok Suburb.",
      threatTier: "TIER VIII",
      tacticalTwist: "MULTI-PHASE BULLET HELL",
      newlyDeployedUnits: ["STEAM COSSACK", "MATRYOSHKA", "CARS-BOT 3000"],
      vanguardSquads: [
        {
          name: "IMPERIAL STEAM GUARD",
          banner: "[!] VANGUARD SQUAD: STEAM COSSACKS & MATRYOSHKAS!",
        },
      ],
      sectorName: "IMPERIAL PETROGRAD RUINS",
    },
    cs: {
      title: "CÍSAŘSKÝ PETROHRAD",
      shortObjective: "PORAZ KATEŘINU II. (CARS-BOT 3000)",
      description:
        "Vtrhni na zničený ruský císařský bulvár obklopený slunečnicemi! Sbírej slunečnicová semínka pro Odporový štít, sabotuj odhalená ozubená kola CARS-BOT 3000 pro drtivé omráčení a využij zpomalení Spojeneckým Kyber-Traktorem!",
      objectiveLabel: "CARS-BOT 3000",
      targetNames: ["KATEŘINA II. VELIKÁ (CARS-BOT 3000)"],
      deployBanner: "MISE 8: ROZBOŘENÝ PETROHRAD! SBÍREJ SEMÍNKA A SEŠROTUJ CARS-BOT 3000!",
      victoryTitle: "MISE 8 SPLNĚNA!",
      victoryNote:
        "Kateřina II. Veliká (CARS-BOT 3000) se zhroutila v dešti Fabergého šrotu! Připraven na Misi 9: TikTokové předměstí.",
      threatTier: "STUPEŇ VIII",
      tacticalTwist: "VÍCEFÁZOVÉ KULKOVÉ PEKLO",
      newlyDeployedUnits: ["PARNÍ KOZÁK", "MATRJOŠKA", "CARS-BOT 3000"],
      vanguardSquads: [
        {
          name: "CÍSAŘSKÁ PARNÍ GARDA",
          banner: "[!] PŘEDVOJ: PARNÍ KOZÁCI A MATRJOŠKY!",
        },
      ],
      sectorName: "TROSKY CÍSAŘSKÉHO PETROHRADU",
    },
    uk: {
      title: "ІМПЕРСЬКИЙ ПЕТРОГРАД",
      shortObjective: "ЗДОЛАЙ КАТЕРИНУ II (CARS-BOT 3000)",
      description:
        "Штурмуй зруйнований імперський бульвар у кільці соняшників! Збирай насіння для Щита Спротиву, саботуй відкриті шестерні CARS-BOT 3000 для жорсткого оглушення й лови Союзний Кібер-Трактор крізь її фази!",
      objectiveLabel: "CARS-BOT 3000",
      targetNames: ["КАТЕРИНА II ВЕЛИКА (CARS-BOT 3000)"],
      deployBanner: "МІСІЯ 8: ІМПЕРСЬКІ РУЇНИ! ЗБИРАЙ НАСІННЯ ТА РОЗНЕСИ CARS-BOT 3000!",
      victoryTitle: "МІСІЯ 8 ВИКОНАНА!",
      victoryNote:
        "Катерина II Велика (CARS-BOT 3000) розсипалася градом уламків Фаберже! Готовий до Місії 9: ТікТок-передмістя.",
      threatTier: "РІВЕНЬ VIII",
      tacticalTwist: "БАГАТОФАЗНЕ КУЛЬОВЕ ПЕКЛО",
      newlyDeployedUnits: ["ПАРОВИЙ КОЗАК", "МАТРЬОШКА", "CARS-BOT 3000"],
      vanguardSquads: [
        {
          name: "ІМПЕРСЬКА ПАРОВА ГВАРДІЯ",
          banner: "[!] АВАНГАРД: ПАРОВІ КОЗАКИ ТА МАТРЬОШКИ!",
        },
      ],
      sectorName: "РУЇНИ ІМПЕРСЬКОГО ПЕТРОГРАДА",
    },
  },
  9: {
    en: {
      title: "TIKTOK SUBURB",
      shortObjective: "DEFEAT COL. GEN. 'DON' KADYROV",
      description:
        "Storm the abandoned prefab suburb of decorative traffic lights and Rosneft gas stations! Outlast the garrison to confront Col. Gen. Ramzan 'Don' Kadyrov: dodge DON! brain-rot waves & selfie flashes, exploit his Remotely Disabled Cybertruck, lure his Prada boots across curbs and mud, and expose him behind the Green-Screen Hologram!",
      objectiveLabel: "DON KADYROV",
      targetNames: ["COL. GEN. RAMZAN 'DON' KADYROV · TRAFFIC LIGHT DESTROYER"],
      deployBanner: "MISSION 9: ABANDONED SUBURB! DEFEAT COL. GEN. RAMZAN 'DON' KADYROV!",
      victoryTitle: "MISSION 9 COMPLETE!",
      victoryNote:
        "Ramzan 'Don' Kadyrov slipped on his Prada boots outside Rosneft and his Cybertruck is remotely bricked! Only the Golden Marble Hall remains — brace for Mission 10: Vladimir, Lord of the Long Table!",
      threatTier: "TIER IX",
      tacticalTwist: "CYBERTRUCK & GREEN-SCREEN",
      newlyDeployedUnits: ["TIKTOK BATTALION", "CYBERTRUCK MG", "ROSNEFT HOLOGRAM"],
      vanguardSquads: [
        {
          name: "TIKTOK RING-LIGHT BATTALION",
          banner: "[!] VANGUARD SQUAD: TIKTOK BATTALION & SELFIE COMMANDO!",
        },
      ],
      sectorName: "ABANDONED SUBURB · TRAFFIC LIGHTS & ROSNEFT",
    },
    cs: {
      title: "TIKTOKOVÉ PŘEDMĚSTÍ",
      shortObjective: "PORAZ GENPLK. ‚DON‘ KADYROVA",
      description:
        "Vtrhni na opuštěné panelákové předměstí plné dekorativních semaforů a čerpacích stanic Rosněfť! Vydrž nápor posádky a střetni se s genplk. Ramzanem ‚Don‘ Kadyrovem: vyhýbej se vlnám DON!, využij vzdáleně zablokovaný Cybertruck, nalákej jeho boty Prada na obrubníky a odhal ho za zeleným plátnem!",
      objectiveLabel: "DON KADYROV",
      targetNames: ["GENPLK. RAMZAN ‚DON‘ KADYROV · NIČITEL SEMAFORŮ"],
      deployBanner: "MISE 9: OPUŠTĚNÉ PŘEDMĚSTÍ! PORAZ GENPLK. RAMZANA ‚DON‘ KADYROVA!",
      victoryTitle: "MISE 9 SPLNĚNA!",
      victoryNote:
        "Ramzan ‚Don‘ Kadyrov uklouzl na botách Prada před Rosněftí a Cybertruck je na dálku zablokovaný! Zbývá už jen Zlatý mramorový sál — Mise 10: Vladimír, Pán Dlouhého Stolu!",
      threatTier: "STUPEŇ IX",
      tacticalTwist: "CYBERTRUCK A ZELENÉ PLÁTNO",
      newlyDeployedUnits: ["TIKTOK PRAPOR", "CYBERTRUCK MG", "ROSNĚFŤ HOLOGRAM"],
      vanguardSquads: [
        {
          name: "TIKTOKOVÝ PRAPOR SVĚTEL",
          banner: "[!] PŘEDVOJ: TIKTOK PRAPOR A SELFIE KOMANDO!",
        },
      ],
      sectorName: "OPUŠTĚNÉ PŘEDMĚSTÍ · SEMAFORY A ROSNĚFŤ",
    },
    uk: {
      title: "ТІКТОК-ПЕРЕДМІСТЯ",
      shortObjective: "ЗДОЛАЙ ГЕН.-ПОЛК. «ДОН» КАДИРОВА",
      description:
        "Штурмуй покинуте панельне передмістя декоративних світлофорів і заправок Роснєфть! Переживи гарнізон і зустрінь ген.-полк. Рамзана «Дон» Кадирова: ухиляйся від хвиль DON! та селфі-спалахів, скористайся дистанційно заблокованим Cybertruck, заманіть його чоботи Prada на бордюри й викрий за хромакеєм!",
      objectiveLabel: "ДОН КАДИРОВ",
      targetNames: ["ГЕН.-ПОЛК. РАМЗАН «ДОН» КАДИРОВ · НИЩИТЕЛЬ СВІТЛОФОРІВ"],
      deployBanner: "МІСІЯ 9: ПОКИНУТЕ ПЕРЕДМІСТЯ! ЗДОЛАЙ ГЕН.-ПОЛК. РАМЗАНА «ДОН» КАДИРОВА!",
      victoryTitle: "МІСІЯ 9 ВИКОНАНА!",
      victoryNote:
        "Рамзан «Дон» Кадиров послизнувся в чоботах Prada біля Роснєфті, а його Cybertruck заблоковано виробником! Попереду лише Золота мармурова зала — Місія 10: Володимир, Володар Довгого Столу!",
      threatTier: "РІВЕНЬ IX",
      tacticalTwist: "CYBERTRUCK І ХРОМАКЕЙ",
      newlyDeployedUnits: ["ТІКТОК-БАТАЛЬЙОН", "CYBERTRUCK MG", "ГОЛОГРАМА РОСНЄФТІ"],
      vanguardSquads: [
        {
          name: "ТІКТОК-БАТАЛЬЙОН З ПІДСВІТКОЮ",
          banner: "[!] АВАНГАРД: ТІКТОК-БАТАЛЬЙОН І СЕЛФІ-КОМАНДОС!",
        },
      ],
      sectorName: "ПОКИНУТЕ ПЕРЕДМІСТЯ · СВІТЛОФОРИ Й РОСНЄФТЬ",
    },
  },
  10: {
    en: {
      title: "TALK SHOW DIPLOMACY",
      shortObjective: "CRASH THE SUMMIT & LIVE INTERVIEW",
      description:
        "Storm the Kremlin Media Tower from the top-floor Penthouse down! Intercept Macron's Marathon Hotline with a Washing Machine Decoy for WHIRLPOOL SUMMIT! or cut the line with Article 5 Ambush, survive collapsing floors through the Rurik history interview and Moscow supermarket aisles, and dodge FSO Bodyguards!",
      objectiveLabel: "HISTORIAN VLAD",
      targetNames: ['BODY DOUBLE #8 ("HISTORIAN VLAD")'],
      deployBanner: "MISSION 10: KREMLIN MEDIA TOWER! CRASH THE MARATHON CALL & LIVE INTERVIEW!",
      victoryTitle: "BROADCAST OFF THE AIR!",
      victoryNote:
        "Historian Vlad fled behind the curtain! Ready for Mission 11: Lord of the Long Table.",
      threatTier: "TIER X",
      tacticalTwist: "COLLAPSING TOWER & MARATHON CALL",
      newlyDeployedUnits: ["FSO BODYGUARD", "MARATHON HOTLINE", "COLLAPSING FLOORS"],
      vanguardSquads: [
        {
          name: "VIP PRESS ESCORT",
          banner: "[!] VANGUARD SQUAD: FSO BODYGUARD & PRESS ESCORT!",
        },
        {
          name: "ARCHIVE SECURITY DETAIL",
          banner: "[!] VANGUARD SQUAD: IMPERIAL ARCHIVE SECURITY DETAIL!",
        },
      ],
      sectorName: "KREMLIN MEDIA TOWER · PENTHOUSE",
    },
    cs: {
      title: "TALKSHOW DIPLOMACIE",
      shortObjective: "PŘEKAZ SUMMIT A ŽIVÝ ROZHOVOR",
      description:
        "Vtrhni do Kremelské mediální věže od nejvyššího Penthouse! Přeruš Macronovu Maratonskou linku Návnadou s pračkou pro PRAČNÍ SUMMIT! nebo přepadni Article 5, přežij propadající se patra přes přednášku o Rurikovcích i uličky moskevského supermarketu a uhýbej FSO Ochrance!",
      objectiveLabel: "HISTORIK VLAD",
      targetNames: ['DVOJNÍK #8 ("HISTORIK VLAD")'],
      deployBanner: "MISE 10: KREMELSKÁ MEDIÁLNÍ VĚŽ! PŘEKAZ MARATONSKÝ HOVOR A ŽIVÝ ROZHOVOR!",
      victoryTitle: "VYSÍLÁNÍ UKONČENO!",
      victoryNote: "Historik Vlad uprchl za oponu! Připraven na Misi 11: Pán Dlouhého Stolu.",
      threatTier: "STUPEŇ X",
      tacticalTwist: "PROPADAJÍCÍ SE PATRA & MARATONSKÝ HOVOR",
      newlyDeployedUnits: ["FSO OCHRANKA", "MARATONSKÁ LINKA", "PROPADAJÍCÍ PATRA"],
      vanguardSquads: [
        {
          name: "VIP TISKOVÝ DOPROVOD",
          banner: "[!] PŘEDVOJ: FSO OCHRANKA A TISKOVÝ DOPROVOD!",
        },
        {
          name: "ARCHIVNÍ BEZPEČNOSTNÍ ESKORTA",
          banner: "[!] PŘEDVOJ: BEZPEČNOSTNÍ ESKORTA ARCHIVU!",
        },
      ],
      sectorName: "KREMELSKÁ MEDIÁLNÍ VĚŽ · PENTHOUSE",
    },
    uk: {
      title: "ТОК-ШОУ ДИПЛОМАТІЯ",
      shortObjective: "ЗІРВИ САМІТ І ПРЯМИЙ ЕФІР",
      description:
        "Штурмуй Кремлівську медіавежу з верхнього пентхауса! Перехопи Марафонську лінію Макрона Приманкою-пралкою для ПРАЛЬНОГО САМІТУ! або обірви дзвінок за Article 5, переживи обвали поверхів крізь історичну лекцію про Рюриковичів та московський супермаркет і стережися Охорони ФСО!",
      objectiveLabel: "ІСТОРИК ВЛАД",
      targetNames: ['ДВІЙНИК #8 ("ІСТОРИК ВЛАД")'],
      deployBanner: "МІСІЯ 10: КРЕМЛІВСЬКА МЕДІАВЕЖА! ЗІРВИ МАРАФОНСЬКИЙ ДЗВІНОК І ЕФІР!",
      victoryTitle: "ЕФІР ЗІРВАНО!",
      victoryNote: "Історик Влад утік за завісу! Готовий до Місії 11: Володар Довгого Столу.",
      threatTier: "РІВЕНЬ X",
      tacticalTwist: "ОБВАЛ ПОВЕРХІВ І МАРАФОНСЬКИЙ ДЗВІНОК",
      newlyDeployedUnits: ["ОХОРОНА ФСО", "МАРАФОНСЬКА ЛІНІЯ", "ОБВАЛ ПОВЕРХІВ"],
      vanguardSquads: [
        {
          name: "VIP ПРЕС-ЕСКОРТ",
          banner: "[!] АВАНГАРД: ОХОРОНА ФСО ТА ПРЕС-ЕСКОРТ!",
        },
        {
          name: "АРХІВНА ОХОРОНА",
          banner: "[!] АВАНГАРД: ОХОРОНА ІМПЕРСЬКОГО АРХІВУ!",
        },
      ],
      sectorName: "КРЕМЛІВСЬКА МЕДІАВЕЖА · ПЕНТХАУС",
    },
  },
  11: {
    en: {
      title: "LORD OF THE LONG TABLE",
      shortObjective: "DEFEAT VLADIMIR IN THE GOLDEN HALL",
      description:
        "Breach the Kremlin's Golden Marble Hall for the true multi-phase final showdown! Orbit Vladimir's rotating Endless Table, shatter his orbiting Washing Machine shields, and laugh off shifting Red Lines & FAKE bubbles. Survive the looping Special Operation countdown and bait Mecha-Bear into the friendly Blue-Yellow Tractor for a heavy stun! Resist Open Windows and hunt down the real panicking Vladimir hiding among his decoy body doubles!",
      objectiveLabel: "VLADIMIR",
      targetNames: ["VLADIMIR, LORD OF THE LONG TABLE"],
      deployBanner: "MISSION 11: GOLDEN MARBLE HALL! FINAL BOSS VLADIMIR, LORD OF THE LONG TABLE!",
      victoryTitle: "MISSION 11 COMPLETE!",
      victoryNote:
        "Successful repositioning to more favorable positions! Vladimir rocketed straight through the Kremlin roof and dropped a Golden Chest containing the Red Button (No Batteries) — WAIT! Radar just tracked his rocket straight to the Ural Presidential Bunker! One final guard remains!",
      threatTier: "FINAL TIER XI",
      tacticalTwist: "MULTI-PHASE GOLDEN HALL FINALE",
      newlyDeployedUnits: ["LONG TABLE", "MECHA-BEAR", "DOUBLES & WINDOWS"],
      vanguardSquads: [
        {
          name: "KREMLIN PRAETORIAN GUARD",
          banner: "[!] VANGUARD SQUAD: KREMLIN GOLDEN HALL PRAETORIAN GUARD!",
        },
        {
          name: "BUNKER DOUBLE ESCORT",
          banner: "[!] VANGUARD SQUAD: BUNKER DOUBLE ARMORED ESCORT!",
        },
      ],
      sectorName: "GOLDEN MARBLE HALL · KREMLIN",
    },
    cs: {
      title: "PÁN DLOUHÉHO STOLU",
      shortObjective: "PORAZ VLADIMÍRA VE ZLATÉM SÁLE",
      description:
        "Vtrhni do Zlatého mramorového sálu v Kremlu na skutečné vícefázové finále! Obíhej Vladimírův otáčející se Nekonečný stůl, rozbíjej obíhající štíty z praček a vysměj se uhýbajícím Červeným liniím i bublinám FAKE. Přežij nekonečný odpočet Speciální operace a nalákej Mecha-Medvěda do přátelského Modro-žlutého traktoru! Odolej Otevřeným oknům a dopadni pravého panikařícího Vladimíra mezi dvojníky!",
      objectiveLabel: "VLADIMÍR",
      targetNames: ["VLADIMÍR, PÁN DLOUHÉHO STOLU"],
      deployBanner: "MISE 11: ZLATÝ MRAMOROVÝ SÁL! FINÁLNÍ BOSS VLADIMÍR, PÁN DLOUHÉHO STOLU!",
      victoryTitle: "MISE 11 SPLNĚNA!",
      victoryNote:
        "Úspěšný přesun na výhodnější pozice! Vladimír vyletěl raketou skrz střechu Kremlu a zanechal Zlatou truhlu s Červeným tlačítkem (bez baterek) — POZOR! Radar vystopoval jeho raketu až k Uralskému bunkru! Čeká poslední strážce!",
      threatTier: "FINÁLE STUPEŇ XI",
      tacticalTwist: "VÍCEFÁZOVÉ FINÁLE ZLATÉHO SÁLU",
      newlyDeployedUnits: ["DLOUHÝ STŮL", "MECHA-MEDVĚD", "DVOJNÍCI A OKNA"],
      vanguardSquads: [
        {
          name: "KREMELSKÁ PRETORIÁNSKÁ GARDA",
          banner: "[!] PŘEDVOJ: KREMELSKÁ PRETORIÁNSKÁ GARDA!",
        },
        {
          name: "ESKORTA BUNKROVÝCH DVOJNÍKŮ",
          banner: "[!] PŘEDVOJ: OBRNĚNÁ ESKORTA DVOJNÍKŮ!",
        },
      ],
      sectorName: "ZLATÝ MRAMOROVÝ SÁL · KREML",
    },
    uk: {
      title: "ВОЛОДАР ДОВГОГО СТОЛУ",
      shortObjective: "ЗДОЛАЙ ВОЛОДИМИРА В ЗОЛОТІЙ ЗАЛІ",
      description:
        "Прорвися до Золотої мармурової зали Кремля на справжній багатофазний фінал! Кружляй довкола Нескінченного столу Володимира, розбивай орбітальні пралки-щити й смійся з Червоних ліній та бульбашок ФЕЙК. Переживи циклічний відлік Спецоперації та заманіть Меха-Ведмедя під синьо-жовтий трактор! Втримайся від Відчинених вікон і впіймай справжнього панікуючого Володимира серед двійників!",
      objectiveLabel: "ВОЛОДИМИР",
      targetNames: ["ВОЛОДИМИР, ВОЛОДАР ДОВГОГО СТОЛУ"],
      deployBanner:
        "МІСІЯ 11: ЗОЛОТА МАРМУРОВА ЗАЛА! ФІНАЛЬНИЙ БОС ВОЛОДИМИР, ВОЛОДАР ДОВГОГО СТОЛУ!",
      victoryTitle: "МІСІЯ 11 ВИКОНАНА!",
      victoryNote:
        "Успішний відступ на вигідніші позиції! Володимир вилетів ракетою крізь дах Кремля, лишивши Золоту скриню з Червоною кнопкою (без батарейок) — УВАГА! Радар засік його ракету в Уральському бункері! Лишився останній охоронець!",
      threatTier: "ФІНАЛ РІВЕНЬ XI",
      tacticalTwist: "БАГАТОФАЗНИЙ ФІНАЛ У ЗОЛОТІЙ ЗАЛІ",
      newlyDeployedUnits: ["ДОВГИЙ СТІЛ", "МЕХА-ВЕДМІДЬ", "ДВІЙНИКИ І ВІКНА"],
      vanguardSquads: [
        {
          name: "КРЕМЛІВСЬКА ПРЕТОРІАНСЬКА ГВАРДІЯ",
          banner: "[!] АВАНГАРД: ПРЕТОРІАНСЬКА ГВАРДІЯ ЗОЛОТОЇ ЗАЛИ!",
        },
        {
          name: "БРОНЬОВАНИЙ ЕСКОРТ ДВІЙНИКІВ",
          banner: "[!] АВАНГАРД: БРОНЬОВАНИЙ ЕСКОРТ БУНКЕРНИХ ДВІЙНИКІВ!",
        },
      ],
      sectorName: "ЗОЛОТА МАРМУРОВА ЗАЛА · КРЕМЛЬ",
    },
  },
  12: {
    en: {
      title: "UNDER SIEGE: BUNKER FINALE",
      shortObjective: "DEFEAT GRANDMASTER STEVEN SEAGAL",
      description:
        "Infiltrate the deep Ural Presidential Bunker solo where the real Putin cowers behind reinforced observation glass! Dodge agile North Korean Kunoichi flankers and confront his final protector: Grandmaster Steven Seagal in his rolling executive chair. Bait his Chair-Fu Glide Charge into a Washing Machine Decoy for BULLSHIDO SELF-THROW, and detonate Article 5 Ambush to interrupt his Carrot Crunch, clear bunker security lasers, and shatter his Russian Passport shields!",
      objectiveLabel: "SEAGAL",
      targetNames: ["GRANDMASTER STEVEN SEAGAL"],
      deployBanner:
        "MISSION 12: URAL PRESIDENTIAL BUNKER! REAL FINAL BOSS GRANDMASTER STEVEN SEAGAL!",
      victoryTitle: "TRUE CAMPAIGN VICTORY!",
      victoryNote:
        "Grandmaster Steven Seagal's back finally gave out and Putin panicked into Tactical Bathroom Redeployment! Pavel claimed Seagal's Signed Russian Passport & Half-Eaten Carrot — THE BUNKER HAS FALLEN!",
      threatTier: "TRUE FINALE XII",
      tacticalTwist: "CHAIR-FU BUNKER SHOWDOWN",
      newlyDeployedUnits: ["NK KUNOICHI", "BUNKER LASERS", "GRANDMASTER SEAGAL"],
      vanguardSquads: [
        {
          name: "BUNKER KUNOICHI DETAIL",
          banner: "[!] VANGUARD SQUAD: NORTH KOREAN KUNOICHI DETAIL!",
        },
        {
          name: "VAULT FSO PRAETORIANS",
          banner: "[!] VANGUARD SQUAD: BUNKER VAULT FSO PRAETORIANS!",
        },
      ],
      sectorName: "URAL PRESIDENTIAL BUNKER",
    },
    cs: {
      title: "PŘEPADENÍ V BUNKRU",
      shortObjective: "PORAZ VELMISTRA STEVENA SEAGALA",
      description:
        "Pronikni sólo do hlubokého Uralského prezidentského bunkru, kde se pravý Putin krčí za pancéřovým sklem! Uhýbej hbitým severokorejským Kunoichi a postav se jeho poslednímu strážci: Velmistru Stevenu Seagalovi v pojízdném křesle. Nalákej jeho Židlo-Fu výpad na Pračkovou návnadu pro AIKIDO PŘES PRAČKU a odpal Článek 5 k přerušení Chroupání mrkve, vyčištění laserů a rozbití pasových štítů!",
      objectiveLabel: "SEAGAL",
      targetNames: ["VELMISTR STEVEN SEAGAL"],
      deployBanner:
        "MISE 12: URALSKÝ PREZIDENTSKÝ BUNKR! SKUTEČNÝ FINÁLNÍ BOSS VELMISTR STEVEN SEAGAL!",
      victoryTitle: "SKUTEČNÉ VÍTĚZSTVÍ KAMPANĚ!",
      victoryNote:
        "Velmistru Stevenu Seagalovi ruplo v zádech a Putin panicky provedl Taktický přesun na záchod! Pavel získal Seagalův podepsaný ruský pas a nakousnutou mrkev — BUNKR PADL!",
      threatTier: "PRAVÉ FINÁLE XII",
      tacticalTwist: "ŽIDLO-FU FINÁLE V BUNKRU",
      newlyDeployedUnits: ["KLDR KUNOICHI", "BUNKROVÉ LASERY", "VELMISTR SEAGAL"],
      vanguardSquads: [
        {
          name: "BUNKROVÉ KOMANDO KUNOICHI",
          banner: "[!] PŘEDVOJ: SEVEROKOREJSKÉ KOMANDO KUNOICHI!",
        },
        {
          name: "TREZOROVÁ OCHRANKA FSO",
          banner: "[!] PŘEDVOJ: TREZOROVÁ OCHRANKA FSO!",
        },
      ],
      sectorName: "URALSKÝ PREZIDENTSKÝ BUNKR",
    },
    uk: {
      title: "ОБЛОГА БУНКЕРА",
      shortObjective: "ЗДОЛАЙ ГРАНДМАЙСТРА СТІВЕНА СІГАЛА",
      description:
        "Прорвися соло в глибокий Уральський президентський бункер, де справжній Путін ховається за броньованим склом! Ухиляйся від швидких північнокорейських Куноїчі та зійдися з його останнім охоронцем: Грандмайстром Стівеном Сігалом у кріслі на коліщатах. Замань його ривок на Пралку-приманку для БУЛШИДО-КИДКА і підірви Засідку Статті 5, щоб перервати Хрускіт моркви, прибрати лазери й розбити паспортні щити!",
      objectiveLabel: "СІГАЛ",
      targetNames: ["ГРАНДМАЙСТЕР СТІВЕН СІГАЛ"],
      deployBanner:
        "МІСІЯ 12: УРАЛЬСЬКИЙ ПРЕЗИДЕНТСЬКИЙ БУНКЕР! СПРАВЖНІЙ ФІНАЛЬНИЙ БОС СТІВЕН СІГАЛ!",
      victoryTitle: "СПРАВЖНЯ ПЕРЕМОГА КАМПАНІЇ!",
      victoryNote:
        "У Грандмайстра Стівена Сігала схопило спину, а Путін панічно замкнувся у бункерному туалеті! Павел забрав Підписаний паспорт Сігала й надкушену моркву — БУНКЕР ВПАВ!",
      threatTier: "СПРАВЖНІЙ ФІНАЛ XII",
      tacticalTwist: "СТІЛЬЦЕ-ФУ РОЗПРАВА В БУНКЕРІ",
      newlyDeployedUnits: ["КНДР КУНОЇЧІ", "БУНКЕРНІ ЛАЗЕРИ", "ГРАНДМАЙСТЕР СІГАЛ"],
      vanguardSquads: [
        {
          name: "БУНКЕРНИЙ ЗАГІН КУНОЇЧІ",
          banner: "[!] АВАНГАРД: ПІВНІЧНОКОРЕЙСЬКИЙ ЗАГІН КУНОЇЧІ!",
        },
        {
          name: "ПРЕТОРІАНЦІ ФСО СХОВИЩА",
          banner: "[!] АВАНГАРД: ПРЕТОРІАНЦІ ФСО БУНКЕРА!",
        },
      ],
      sectorName: "УРАЛЬСЬКИЙ ПРЕЗИДЕНТСЬКИЙ БУНКЕР",
    },
  },
};

export const HUD_CUE_LABELS = {
  nextBoss: { en: "NEXT BOSS", cs: "DALŠÍ BOSS", uk: "НАСТУПНИЙ БОС" },
  finalTargetOut: { en: "FINAL TARGET OUT", cs: "FINÁLNÍ CÍL VENKU", uk: "ФІНАЛЬНА ЦІЛЬ НА ПОЛІ" },
} as const;

export const HUD_OBJECTIVE_CUE_LABELS: Record<MissionObjectiveKind, Localized> = {
  generals: { en: "NEXT GEN", cs: "DALŠÍ GEN", uk: "НАСТ. ГЕН" },
  s400: { en: "NEXT S-400", cs: "DALŠÍ S-400", uk: "НАСТ. S-400" },
  prigozhin: { en: "PRIGOZHIN", cs: "PRIGOŽIN", uk: "ПРИГОЖИН" },
  mech: { en: "PUTIN MECH", cs: "MECHA-VLAD", uk: "МЕХА-ВЛАД" },
  volokov: { en: "VOLOKOV", cs: "VOLOKOV", uk: "ВОЛОКОВ" },
  babayaga: { en: "BABA YAGA", cs: "BABA JAGA", uk: "БАБА ЯГА" },
  catherine: { en: "CARS-BOT", cs: "CARS-BOT", uk: "CARS-BOT" },
  kadyrov: { en: "DON KADYROV", cs: "DON KADYROV", uk: "ДОН КАДИРОВ" },
  balloon_tank: { en: "TSAR-TANK", cs: "CAR-TANK", uk: "ЦАР-ТАНК" },
  historian_vlad: { en: "HISTORIAN VLAD", cs: "HISTORIK VLAD", uk: "ІСТОРИК ВЛАД" },
  vladimir: { en: "VLADIMIR", cs: "VLADIMÍR", uk: "ВОЛОДИМИР" },
  seagal: { en: "SEAGAL", cs: "SEAGAL", uk: "СІГАЛ" },
};
