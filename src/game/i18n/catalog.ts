import type { OverflowUpgradeId, PassiveId, WeaponId } from "../types";
import type { FakeStatId } from "../vanityProgression";
import type { ExplosionStyle } from "../fx/explosionProfiles";
import type { Localized } from "./types";

export interface LocalizedWeaponCopy {
  name: string;
  blurb: string;
  loud: string;
  ambush: string;
  stealth?: string;
  mkv: string;
}

export interface LocalizedPassiveCopy {
  name: string;
  blurb: string;
  detail: string;
}

export const WEAPON_COPY: Record<WeaponId, Localized<LocalizedWeaponCopy>> = {
  bren: {
    en: {
      name: "CZ BREN 2 (5.56×45mm)",
      blurb: "Czech modular assault rifle",
      loud: "Rapid-fire 5.56mm bursts at the nearest invader. High ranks fan into a piercing wall of lead.",
      ambush:
        "3.6s of piercing depleted-uranium overdrive with 38% crit rate & explosive MK.V tracers.",
      stealth:
        "Suppressed marksman rounds (slow cadence, 2× damage, 35% crit, ignores Riot Shields) prioritizing K-9s, NK Ninjas & Generals.",
      mkv: "MK.V OVERDRIVE: 5-round depleted-uranium fan + explosive tracer salvo every 3rd burst!",
    },
    cs: {
      name: "CZ BREN 2 (5,56×45 mm)",
      blurb: "Česká modulární útočná puška",
      loud: "Rychlé dávky 5,56 mm na nejbližšího okupanta. Vyšší úrovně pálí průrazný vějíř olova.",
      ambush:
        "3,6 s průrazného přetížení s ochuzeným uranem, 38% šancí na krit a výbušnými stopovkami MK.V.",
      stealth:
        "Tlumené ostrostřelecké rány (pomalá kadence, 2× poškození, 35% krit, ignorují štíty) přednostně na psy K-9, nindži a generály.",
      mkv: "MK.V PŘETÍŽENÍ: 5ranný vějíř z ochuzeného uranu + výbušná salva stopovek každou 3. dávku!",
    },
    uk: {
      name: "CZ BREN 2 (5,56×45 мм)",
      blurb: "Чеська модульна штурмова гвинтівка",
      loud: "Швидкі черги 5,56 мм у найближчого окупанта. На вищих рангах б'є пробивним віялом свинцю.",
      ambush:
        "3,6 с пробивного форсажу збідненим ураном, 38% шансом криту й вибуховими трасерами MK.V.",
      stealth:
        "Приглушені снайперські постріли (повільний темп, 2× шкоди, 35% криту, ігнорують щити) пріоритетно по K-9, ніндзя і генералах.",
      mkv: "MK.V ФОРСАЖ: віяло з 5 уранових куль + вибуховий трасувальний залп кожної 3-ї черги!",
    },
  },
  artillery: {
    en: {
      name: "800,000 Shells",
      blurb: "Czech artillery",
      loud: "Locks onto the densest enemy cluster with thunderous 155mm shells.",
      ambush: "12-shell encirclement ring + orbital bunker-buster directly on the decoy.",
      mkv: "MK.V OVERDRIVE: Triple 155mm cluster barrage + massive 12-shell decoy orbital strike!",
    },
    cs: {
      name: "800 000 granátů",
      blurb: "Česká dělostřelecká iniciativa",
      loud: "Zaměří nejhustší dav nepřátel hromovými 155mm granáty.",
      ambush: "12ranný obkličovací prstenec + orbitální bunkrobijec přímo na návnadu.",
      mkv: "MK.V PŘETÍŽENÍ: Trojitá 155mm kazetová palba + masivní 12ranný orbitální úder na pračku!",
    },
    uk: {
      name: "800 000 снарядів",
      blurb: "Чеська артилерійська ініціатива",
      loud: "Наводиться на найгустіше скупчення ворогів громовими 155-мм снарядами.",
      ambush: "Кільце з 12 снарядів + орбітальний бункеробій просто по приманці.",
      mkv: "MK.V ФОРСАЖ: потрійний 155-мм касетний залп + нищівний орбітальний удар з 12 снарядів по приманці!",
    },
  },
  drone: {
    en: {
      name: "FPV Drone Swarm",
      blurb: "Explosive hunter-killer quads",
      loud: "Homing explosive quadcopters hunt targets and detonate in splash blasts.",
      ambush: "Turbo kamikaze swarm dives the decoy pile with widened blast radius.",
      stealth:
        "Stays active in Flannel Stealth at full cadence, locking onto K-9s, NK Ninjas, Generals & Mission Targets.",
      mkv: "MK.V OVERDRIVE: Launches 4 wide-blast hunter-killer quads per volley at hyper turn rate!",
    },
    cs: {
      name: "Roj FPV dronů",
      blurb: "Výbušné lovecké kvadrokoptéry",
      loud: "Naváděné výbušné kvadrokoptéry loví cíle a vybuchují v plošném zásahu.",
      ambush: "Turbo kamikadze roj se vrhne na hromadu u návnady s rozšířeným výbuchem.",
      stealth:
        "Zůstává aktivní ve Flanelovém maskování na plnou kadenci, zaměřuje psy K-9, nindži, generály a hlavní cíle.",
      mkv: "MK.V PŘETÍŽENÍ: Vypouští 4 širokoplošné lovecké drony v salvě s bleskovým obratem!",
    },
    uk: {
      name: "Рій FPV-дронів",
      blurb: "Вибухові квадрокоптери-мисливці",
      loud: "Самокеровані вибухові дрони полюють на цілі й детонують із розльотом уламків.",
      ambush: "Турбо-рій камікадзе пікірує на натовп біля приманки зі збільшеним радіусом вибуху.",
      stealth:
        "Працює у Фланелевій невидимості на повній швидкості, полюючи на K-9, ніндзя, генералів і босів.",
      mkv: "MK.V ФОРСАЖ: запускає по 4 широкобійні дрони-мисливці за залп із миттєвим розворотом!",
    },
  },
  moto: {
    en: {
      name: "BMW R1250 GS",
      blurb: "Tactical motorcycle",
      loud: "Piercing ghost bikes mow lanes on a fast cooldown (twin & triple phalanx at high rank).",
      ambush:
        "1.35s invulnerable flaming charge leaving fire trails while other weapons keep firing!",
      mkv: "MK.V OVERDRIVE: Triple ghost-bike phalanx sweep + roaring napalm trail on ambush charge!",
    },
    cs: {
      name: "BMW R1250 GS",
      blurb: "Taktický motocykl",
      loud: "Průrazné přízračné motorky kosí pruhy nepřátel (dvojitá a trojitá falanga na vyšších úrovních).",
      ambush:
        "1,35 s nezranitelného ohnivého výpadu s hořící stopou, zatímco ostatní zbraně dál pálí!",
      mkv: "MK.V PŘETÍŽENÍ: Trojitá falanga přízračných motorek + řvoucí napalmová stopa při přepadu!",
    },
    uk: {
      name: "BMW R1250 GS",
      blurb: "Тактичний мотоцикл",
      loud: "Пробивні примарні байки косять ряди ворогів (подвійна й потрійна фаланга на вищих рангах).",
      ambush:
        "1,35 с невразливого вогняного тарану з палаючим слідом, поки решта зброї продовжує стріляти!",
      mkv: "MK.V ФОРСАЖ: потрійна фаланга примарних байків + ревучий напалмовий слід під час засідки!",
    },
  },
  mlrs: {
    en: {
      name: "RM-70 Vampire",
      blurb: "Aimed rocket salvo",
      loud: "Aimed fan of piercing rockets toward the nearest threat. MK.V ignites burning craters.",
      ambush: "Thermobaric inferno blankets the washing machine decoy.",
      mkv: "MK.V OVERDRIVE: 15-rocket aimed saturation salvo that leaves thermobaric fire on impact!",
    },
    cs: {
      name: "RM-70 Vampire",
      blurb: "Mířená raketová salva",
      loud: "Mířený vějíř průrazných raket na nejbližší hrozbu. MK.V zapaluje hořící krátery.",
      ambush: "Termobarické peklo zasype návnadu s pračkou.",
      mkv: "MK.V PŘETÍŽENÍ: 15raketová mířená salva, která po dopadu zanechává termobarický oheň!",
    },
    uk: {
      name: "RM-70 Vampire",
      blurb: "Прицільний ракетний залп",
      loud: "Прицільне віяло пробивних ракет у найближчу загрозу. MK.V залишає палаючі вирви.",
      ambush: "Термобаричне пекло накриває приманку з пралкою.",
      mkv: "MK.V ФОРСАЖ: прицільний залп із 15 ракет, що залишає термобаричний вогонь після влучання!",
    },
  },
  knife: {
    en: {
      name: "Throwing Rambo Knife",
      blurb: "Serrated covert blade",
      loud: "Hurls high-velocity piercing Rambo knives at nearby hostiles (fans up to 5 blades).",
      ambush: "Radial 12-blade steel tornado erupts around Pavel on ambush exit.",
      stealth:
        "Stays active in Flannel Stealth dealing 1.85× damage to K-9s, NK Ninjas, Generals & Mission Targets.",
      mkv: "MK.V OVERDRIVE: 5-blade serrated fan with triple pierce + full 360° ambush knife ring!",
    },
    cs: {
      name: "Vrhací Rambo nůž",
      blurb: "Zubatá tichá čepel",
      loud: "Vrhá rychlé průrazné nože Rambo na blízké nepřátele (vějíř až 5 čepelí).",
      ambush: "Kruhové ocelové tornádo 12 nožů vybuchne kolem Pavla při přepadu.",
      stealth:
        "Aktivní ve Flanelovém maskování s 1,85× poškozením proti psům K-9, nindžům, generálům a cílům.",
      mkv: "MK.V PŘETÍŽENÍ: 5čepelový zubatý vějíř s trojitým průrazem + 360° prstenec nožů při přepadu!",
    },
    uk: {
      name: "Метальний ніж Рембо",
      blurb: "Зубчастий тихий клинок",
      loud: "Кидає швидкі пробивні ножі Рембо в ближніх ворогів (віяло до 5 лез).",
      ambush: "Кільцеве сталеве торнадо з 12 ножів розлітається навколо Павела під час засідки.",
      stealth: "Працює у Фланелевій невидимості з 1,85× шкодою по K-9, ніндзя, генералах і босах.",
      mkv: "MK.V ФОРСАЖ: віяло з 5 зубчастих ножів із потрійним пробиттям + 360° кільце в засідці!",
    },
  },
  spy: {
    en: {
      name: "Spy Special Move",
      blurb: "Close-range neck-snap",
      loud: "Instant close-quarters neck-snap takedown on adjacent invaders (0.5× vs. vehicles/armor).",
      ambush: "Chains rapid takedowns across nearby enemies on ambush exit.",
      stealth:
        "Lethal covert neck-snap dealing 2.5× damage in Flannel Stealth (0.5× vs. armored/vehicles/mechs).",
      mkv: "MK.V OVERDRIVE: Chains 3 simultaneous silent neck-snaps within extended reach!",
    },
    cs: {
      name: "Špionský chvat",
      blurb: "Zlámaní vazu zblízka",
      loud: "Okamžitý chvat zblízka lámající vaz nejbližším nepřátelům (0,5× proti technice a pancíři).",
      ambush: "Zřetězí bleskové zneškodnění okolních nepřátel při výstupu ze stealthu.",
      stealth:
        "Smrtící tichý chvat s 2,5× poškozením ve Flanelovém maskování (0,5× proti vozidlům a mechům).",
      mkv: "MK.V PŘETÍŽENÍ: Zřetězí 3 blesková tichá zlámaní vazu najednou v prodlouženém dosahu!",
    },
    uk: {
      name: "Шпигунський прийом",
      blurb: "Ближній злам шиї",
      loud: "Миттєвий ближній прийом зі зламом шиї найближчим ворогам (0,5× по техніці й броні).",
      ambush: "Ланцюгова серія знешкоджень поблизу на виході із засідки.",
      stealth:
        "Смертельний тихий прийом із 2,5× шкодою у Фланелевій невидимості (0,5× по техніці й мехах).",
      mkv: "MK.V ФОРСАЖ: ланцюг із 3 миттєвих тихих зламів шиї в розширеному радіусі!",
    },
  },
  flagpole: {
    en: {
      name: "Presidential Flagpole",
      blurb: '"PRAVDA VÍTĚZÍ" polearm',
      loud: "Loud-only heraldic standard alternating a piercing forward stab and a wide knockback swipe.",
      ambush: "360° Banner Whirlwind sweeps all surrounding invaders back in glorious Czech style.",
      mkv: "MK.V OVERDRIVE: Extended standard reach + full 360° Banner Whirlwind every 3rd swing!",
    },
    cs: {
      name: "Prezidentská standarta",
      blurb: "Žerď „PRAVDA VÍTĚZÍ“",
      loud: "Hlasitá bojová standarta střídající průrazný výpad vpřed a široký švih s odhozením.",
      ambush: "360° Vichr standarty smete okolní okupanty při spuštění přepadu.",
      mkv: "MK.V PŘETÍŽENÍ: Prodloužený dosah žerdi + plný 360° Vichr standarty každý 3. švih!",
    },
    uk: {
      name: "Президентський штандарт",
      blurb: "Древко «PRAVDA VÍTĚZÍ»",
      loud: "Гучний бойовий штандарт, що чергує пробивний випад уперед і широкий змах із відкиданням.",
      ambush: "360° Вихор штандарта змітає всіх ворогів навколо під час засідки.",
      mkv: "MK.V ФОРСАЖ: подовжена дистанція + повний 360° Вихор штандарта кожен 3-й удар!",
    },
  },
};

export const PASSIVE_COPY: Record<PassiveId, Localized<LocalizedPassiveCopy>> = {
  lumberjack: {
    en: {
      name: "Lumberjack Physique",
      blurb: "+25% HP, -5% dmg & shockwave",
      detail:
        "Boosts Max HP (+25%), reduces damage taken (-5%/rank), heals immediately, slams crowds on stealth exit, and expands Flannel Fear.",
    },
    cs: {
      name: "Dřevorubecká fyzička",
      blurb: "+25 % HP, -5 % zásah a vlna",
      detail:
        "Zvyšuje max. HP (+25 %), snižuje obdržené poškození (-5 %/st.), okamžitě léčí, odrazí davy při přepadu a rozšiřuje Flanelový děs.",
    },
    uk: {
      name: "Статура лісоруба",
      blurb: "+25% HP, -5% шкоди й хвиля",
      detail:
        "Збільшує макс. HP (+25%), зменшує вхідну шкоду (-5%/рів.), миттєво лікує, відкидає натовп на виході зі стелсу й розширює Фланелевий жах.",
    },
  },
  pilsner: {
    en: {
      name: "Pilsner Hydration",
      blurb: "+1.0s battery & recharge",
      detail: "Bigger stealth battery, faster passive recharge, and stronger kill battery refunds.",
    },
    cs: {
      name: "Plzeňská hydratace",
      blurb: "+1,0 s baterie a dobíjení",
      detail:
        "Větší kapacita stealth baterie, rychlejší pasivní dobíjení a větší návrat energie za zabití.",
    },
    uk: {
      name: "Пльзенська гідратація",
      blurb: "+1,0 с батареї й заряд",
      detail:
        "Більша ємність батареї стелсу, швидше пасивне заряджання й більша віддача за вбивства.",
    },
  },
  nafo: {
    en: {
      name: "NAFO Fella",
      blurb: "Tracksuit Shiba",
      detail: "Boosts dog-tag magnet always (massive in stealth) and hurls scaling bonk bricks.",
    },
    cs: {
      name: "NAFO Fella",
      blurb: "Šiba v teplákovce",
      detail: "Trvale zvětšuje magnet na psí známky (masivně ve stealthu) a hází sílící cihly.",
    },
    uk: {
      name: "NAFO Fella",
      blurb: "Шіба в спортивках",
      detail: "Завжди підсилює магніт жетонів (потужно у стелсі) й кидає дедалі важчу цеглу.",
    },
  },
  ghost: {
    en: {
      name: "Ghost of Kyiv",
      blurb: "Supersonic board-clear & Last Stand",
      detail:
        'Scrambles spectral MiG-29 sorties (1→3 jets) that vaporize standard foes, erase enemy fire, chunk bosses (10–22%), pull loose tags, leave slowing contrails, and grant +Move/+Fire Morale. Auto-scrambles at <25% HP or critical swarm! "They say it\'s just a story. Tell that to the empty sky."',
    },
    cs: {
      name: "Duch Kyjeva",
      blurb: "Nadzvukový průlet a Poslední záchrana",
      detail:
        "Vysílá přízračné MiG-29 (1→3 letouny), které vymažou běžné nepřátele i střely, sejmou kus HP bossům (10–22 %), přitáhnou známky, zanechají zpomalující stopy a dají morálku +Pohyb/+Palba. Automatický start pod 25 % HP nebo při kritickém roji! „Říkají, že je to jen legenda. Povězte to prázdnému nebi.“",
    },
    uk: {
      name: "Привид Києва",
      blurb: "Надзвуковий удар і Останній рубіж",
      detail:
        "Піднімає примарні МіГ-29 (1→3 літаки), що випаровують рядових ворогів і кулі, знімають шмат HP босам (10–22%), стягують жетони, лишають сповільнюючий слід і дають мораль +Рух/+Вогонь. Автовиліт при <25% HP чи критичному натовпі! «Кажуть, це лише легенда. Скажіть це порожньому небу.»",
    },
  },
  optics: {
    en: {
      name: "Czech Optics",
      blurb: "+5% crit & +10% crit dmg",
      detail:
        "Meopta tactical glass boosts critical hit chance (+5%) and critical hit damage (+10%) per rank.",
    },
    cs: {
      name: "Česká optika",
      blurb: "+5 % krit a +10 % krit. zásah",
      detail:
        "Taktická optika Meopta zvyšuje šanci na kritický zásah (+5 %) a kritické poškození (+10 %) za stupeň.",
    },
    uk: {
      name: "Чеська оптика",
      blurb: "+5% крит і +10% крит. шкода",
      detail:
        "Тактична оптика Meopta підвищує шанс криту (+5%) та критичну шкоду (+10%) за кожен рівень.",
    },
  },
  logistics: {
    en: {
      name: "Field Logistics",
      blurb: "+7% fire rate cadence",
      detail:
        "Streamlined Czech ammo supply speeds up all weapon cooldowns and volley cadence (+7% per rank).",
    },
    cs: {
      name: "Polní logistika",
      blurb: "+7 % kadence palby",
      detail:
        "Plynulé české zásobování zrychluje přebíjení a kadenci všech zbraní (+7 % za stupeň).",
    },
    uk: {
      name: "Польова логістика",
      blurb: "+7% темпу стрільби",
      detail:
        "Налагоджене чеське постачання прискорює перезарядку й темп стрільби всієї зброї (+7% за рівень).",
    },
  },
};

export interface LocalizedOverflowCopy {
  name: string;
  blurb: string;
  detail: string;
}

export const OVERFLOW_COPY: Record<OverflowUpgradeId, Localized<LocalizedOverflowCopy>> = {
  vet_rations: {
    en: {
      name: "Field Rations",
      blurb: "VETERAN REQUISITION",
      detail: "Restores 40% Max HP immediately and triggers 4s Pilsner Rage!",
    },
    cs: {
      name: "Polní dávky",
      blurb: "VETERÁNSKÁ REKVIZICE",
      detail: "Okamžitě obnoví 40 % max. HP a spustí 4s Plzeňský amok!",
    },
    uk: {
      name: "Польовий сухпайок",
      blurb: "ВЕТЕРАНСЬКИЙ ЗАПИТ",
      detail: "Миттєво відновлює 40% макс. HP і вмикає 4 с Пльзенської люті!",
    },
  },
  vet_munitions: {
    en: {
      name: "NATO Munitions",
      blurb: "VETERAN REQUISITION",
      detail: "Permanently increases all weapon damage by +6% for this run.",
    },
    cs: {
      name: "Munice NATO",
      blurb: "VETERÁNSKÁ REKVIZICE",
      detail: "Trvale zvyšuje poškození všech zbraní o +6 % do konce mise.",
    },
    uk: {
      name: "Боєприпаси НАТО",
      blurb: "ВЕТЕРАНСЬКИЙ ЗАПИТ",
      detail: "Назавжди збільшує шкоду всієї зброї на +6% у цьому бою.",
    },
  },
  vet_loader: {
    en: {
      name: "Overclocked Loader",
      blurb: "VETERAN REQUISITION",
      detail: "Permanently increases fire rate by +5% (up to +50% from requisitions).",
    },
    cs: {
      name: "Přetaktovaný podavač",
      blurb: "VETERÁNSKÁ REKVIZICE",
      detail: "Trvale zvyšuje kadenci palby o +5 % (až +50 % z rekvizic).",
    },
    uk: {
      name: "Форсований досилач",
      blurb: "ВЕТЕРАНСЬКИЙ ЗАПИТ",
      detail: "Назавжди прискорює темп стрільби на +5% (до +50% від запитів).",
    },
  },
  vet_vest: {
    en: {
      name: "Tactical Vest",
      blurb: "VETERAN REQUISITION",
      detail: "Adds +18 Max HP and heals 18 HP immediately.",
    },
    cs: {
      name: "Taktická vesta",
      blurb: "VETERÁNSKÁ REKVIZICE",
      detail: "Přidá +18 max. HP a okamžitě vyléčí 18 HP.",
    },
    uk: {
      name: "Тактичний бронежилет",
      blurb: "ВЕТЕРАНСЬКИЙ ЗАПИТ",
      detail: "Додає +18 макс. HP і миттєво лікує 18 HP.",
    },
  },
};

export const CATALOG_UI_COPY = {
  newArsenal: {
    en: "★ NEW ARSENAL",
    cs: "★ NOVÁ VÝZBROJ",
    uk: "★ НОВЕ ОЗБРОЄННЯ",
  },
  overclockedMax: {
    en: "⚡ OVERCLOCKED MAX",
    cs: "⚡ PŘETAKTOVÁNO NA MAX",
    uk: "⚡ МАКС. РОЗГІН",
  },
  rankUpgrade: {
    en: "RANK {rank} UPGRADE",
    cs: "VYLEPŠENÍ {rank}. ST.",
    uk: "РАНГ {rank} · АПГРЕЙД",
  },
  weaponBonusSuffix: {
    en: "{ambush} Faster volleys & heavier punch.",
    cs: "{ambush} Rychlejší salvy a tvrdší úder.",
    uk: "{ambush} Швидші залпи й сильніший удар.",
  },
  maxEvolution: {
    en: "⚡ MAX EVOLUTION",
    cs: "⚡ MAXIMÁLNÍ EVOLUCE",
    uk: "⚡ МАКС. ЕВОЛЮЦІЯ",
  },
  tierLabel: {
    en: "TIER {rank}",
    cs: "ÚROVEŇ {rank}",
    uk: "РІВЕНЬ {rank}",
  },
  passiveMaxSuffix: {
    en: "{detail} Maximum battlefield dominance!",
    cs: "{detail} Maximální nadvláda na bojišti!",
    uk: "{detail} Повне домінування на полі бою!",
  },
  supplyCrateName: {
    en: "Tactical Supply Crate",
    cs: "Taktická zásobovací bedna",
    uk: "Тактичний ящик постачання",
  },
  supplyCrateBlurb: {
    en: "EMERGENCY DROP",
    cs: "NOUZOVÝ SHUZ",
    uk: "ЕКСТРЕНИЙ СКИД",
  },
  supplyCrateDetail: {
    en: "Restores 35 HP and triggers instant Pilsner Rage!",
    cs: "Obnoví 35 HP a okamžitě spustí Plzeňský amok!",
    uk: "Відновлює 35 HP і миттєво вмикає Пльзенську лють!",
  },
  fieldRationsName: {
    en: "Field Rations",
    cs: "Polní dávky",
    uk: "Польовий сухпайок",
  },
  fieldRationsBlurb: {
    en: "RESTOCK",
    cs: "DOPLNĚNÍ",
    uk: "ПОПОВНЕННЯ",
  },
  fieldRationsDetail: {
    en: "All gear maxed! Restores 35 HP and triggers 3.5s Pilsner Rage!",
    cs: "Veškerá výbava na maximu! Obnoví 35 HP a spustí 3,5s Plzeňský amok!",
    uk: "Усе спорядження на максимумі! Відновлює 35 HP і вмикає 3,5 с Пльзенської люті!",
  },
} as const;

export const RANK_TITLES: readonly Localized[] = [
  {
    en: "SUPREME ALLIED FIELD MARSHAL",
    cs: "VRCHNÍ SPOJENECKÝ POLNÍ MARŠÁL",
    uk: "ВЕРХОВНИЙ СОЮЗНИЙ ФЕЛЬДМАРШАЛ",
  },
  {
    en: "SUPREME FLANNEL WARLORD",
    cs: "VRCHNÍ VOJEVŮDCE FLANELU",
    uk: "ВЕРХОВНИЙ ВОЄВОДА ФЛАНЕЛІ",
  },
  {
    en: "ARTICLE 5 COMMANDER",
    cs: "VELITEL ČLÁNKU 5",
    uk: "КОМАНДИР СТАТТІ 5",
  },
  {
    en: "FRONT-LINE BADASS",
    cs: "FRONTOVÝ DRSŇÁK",
    uk: "ФРОНТОВИЙ КРУТИЙ",
  },
  {
    en: "WASHING MACHINE TACTICIAN",
    cs: "TAKTIK PŘES PRAČKY",
    uk: "ТАКТИК ПРАЛЬНИХ МАШИН",
  },
  {
    en: "APPRENTICE GENERAL",
    cs: "GENERÁL UČEDNÍK",
    uk: "ГЕНЕРАЛ-УЧЕНЬ",
  },
];

export const GHOST_FLAVOR_QUOTES_I18N: readonly Localized[] = [
  {
    en: "They say it's just a story. Tell that to the empty sky.",
    cs: "Říkají, že je to jen legenda. Povězte to prázdnému nebi.",
    uk: "Кажуть, це лише легенда. Скажіть це порожньому небу.",
  },
  {
    en: "Clears the skies. Clears the board. Leaves only contrails.",
    cs: "Vyčistí nebe. Vyčistí bojiště. Zanechá jen kondenzační stopy.",
    uk: "Очищає небо. Очищає поле. Залишає лише інверсійні сліди.",
  },
  {
    en: "Born from defiance, faster than sound. No one has ever seen the pilot's face.",
    cs: "Zrozený ze vzdoru, rychlejší než zvuk. Nikdo nikdy neviděl pilotovu tvář.",
    uk: "Народжений зі спротиву, швидший за звук. Ніхто ніколи не бачив обличчя пілота.",
  },
];

export const EXPLOSION_COMIC_POOLS: Record<ExplosionStyle, Localized<readonly string[]>> = {
  armor: {
    en: ["TURRET TOSS!", "COOK-OFF!", "AMMO RACK!"],
    cs: ["LET VĚŽE!", "ZÁŽEH MUNICE!", "PANCÍŘ KO!"],
    uk: ["ПОЛІТ БАШТИ!", "ДЕТОНАЦІЯ БК!", "БРОНЯ ВСЬО!"],
  },
  vehicle: {
    en: ["SCRAPPED!", "KAPUT!", "KABOOM!"],
    cs: ["NA ŠROT!", "KAPUT!", "BUM!"],
    uk: ["НА БРУХТ!", "КАПУТ!", "БАБАХ!"],
  },
  artillery: {
    en: ["155MM!", "ON TARGET!", "EARTHSHAKER!"],
    cs: ["155MM!", "NA CÍL!", "ZEMĚTŘESENÍ!"],
    uk: ["155ММ!", "ТОЧНО В ЦІЛЬ!", "ЗЕМЛЕТРУС!"],
  },
  shrapnel: {
    en: ["ZAP!", "SHRED!", "BZZT!"],
    cs: ["ZAP!", "NA CUCKY!", "BZZT!"],
    uk: ["БЗЗТ!", "НА ДРУЗКИ!", "ХРЯСЬ!"],
  },
  inflatable: {
    en: ["DEFLATED!", "RUBBER POP!", "FAKE S-400!"],
    cs: ["VYFOUKNUTO!", "GUMA PRASK!", "FALEŠNÁ S-400!"],
    uk: ["ЗДУЛОСЬ!", "ГУМА ЛУСНУЛА!", "ФЕЙК С-400!"],
  },
  ambush: {
    en: [],
    cs: [],
    uk: [],
  },
  finale: {
    en: [],
    cs: [],
    uk: [],
  },
  firework: {
    en: [],
    cs: [],
    uk: [],
  },
  nuke: {
    en: ["MINI-NUKE!", "ATOM-POP!", "FALLOUT!", "RED LINE!"],
    cs: ["MINI-NUKE!", "ATOM-BUM!", "SPAD!", "ČERVENÁ LINIE!"],
    uk: ["МІНІ-ЯДЕРКА!", "АТОМ-БУМ!", "РАДІАЦІЯ!", "ЧЕРВОНА ЛІНІЯ!"],
  },
  infantry: {
    en: ["BOOM!", "POP!", "BLYAT!"],
    cs: ["BUM!", "PRÁSK!", "BLYAT!"],
    uk: ["БУМ!", "БАХ!", "БЛЯТЬ!"],
  },
};

export interface LocalizedFakeStatCopy {
  label: string;
  unit: string;
  flavor: string;
}

export const FAKE_STAT_COPY: Record<FakeStatId, Localized<LocalizedFakeStatCopy>> = {
  manlyCharm: {
    en: {
      label: "MANLY CHARM",
      unit: "pts",
      flavor: "0% DMG · +100% GENERAL RIZZ",
    },
    cs: {
      label: "CHLAPSKÝ ŠARM",
      unit: "b.",
      flavor: "0 % ŠKODY · +100 % GENERÁLSKÉ CHARISMA",
    },
    uk: {
      label: "ЧОЛОВІЧИЙ ШАРМ",
      unit: "бал.",
      flavor: "0% ШКОДИ · +100% ГЕНЕРАЛЬСЬКОЇ ХАРИЗМИ",
    },
  },
  coolness: {
    en: {
      label: "COOLNESS",
      unit: "°C",
      flavor: "0% ARMOR · INDOOR SHADES RATING",
    },
    cs: {
      label: "FRAJEŘINA",
      unit: "°C",
      flavor: "0 % ZBROJ · STYL S BRÝLEMI UVNITŘ",
    },
    uk: {
      label: "КРУТІСТЬ",
      unit: "°C",
      flavor: "0% БРОНІ · ОКУЛЯРИ В ПРИМІЩЕННІ",
    },
  },
  instagramFollowers: {
    en: {
      label: "INSTAGRAM FOLLOWERS",
      unit: "",
      flavor: "0% ROF · VERIFIED LUMBERJACK",
    },
    cs: {
      label: "SLEDUJÍCÍ NA IG",
      unit: "",
      flavor: "0 % KADENCE · OVĚŘENÝ DŘEVORUBEC",
    },
    uk: {
      label: "ПІДПИСНИКИ В IG",
      unit: "",
      flavor: "0% ШВИДКОСТРІЛЬНОСТІ · ВЕРИФІКОВАНИЙ ЛІСОРУБ",
    },
  },
  beardDensity: {
    en: {
      label: "BEARD DENSITY",
      unit: "/cm²",
      flavor: "0% HP · WINDPROOF JAWLINE",
    },
    cs: {
      label: "HUSTOTA VOUSŮ",
      unit: "/cm²",
      flavor: "0 % HP · VĚTRUODOLNÁ ČELIST",
    },
    uk: {
      label: "ГУСТОТА БОРОДИ",
      unit: "/см²",
      flavor: "0% HP · ВІТРОЗАХИСНЕ ПІДБОРІДДЯ",
    },
  },
  flannelSwag: {
    en: {
      label: "FLANNEL SWAG",
      unit: "pts",
      flavor: "0% STEALTH · PLAID SYMMETRY",
    },
    cs: {
      label: "FLANELOVÝ STYL",
      unit: "b.",
      flavor: "0 % STEALTH · SYMETRIE KOSTEK",
    },
    uk: {
      label: "ФЛАНЕЛЕВИЙ СТИЛЬ",
      unit: "бал.",
      flavor: "0% СТЕЛСУ · СИМЕТРІЯ КЛІТИНКИ",
    },
  },
  pilsnerTolerance: {
    en: {
      label: "PILSNER TOLERANCE",
      unit: "L/hr",
      flavor: "0% SPEED · CZECH HYDRATION",
    },
    cs: {
      label: "VÝDRŽ NA PLZEŇ",
      unit: "l/h",
      flavor: "0 % RYCHLOST · ČESKÁ HYDRATACE",
    },
    uk: {
      label: "СТІЙКІСТЬ ДО ПЛЬЗЕНЯ",
      unit: "л/год",
      flavor: "0% ШВИДКОСТІ · ЧЕСЬКА ГІДРАТАЦІЯ",
    },
  },
};

export const VANITY_TITLES: readonly { minLevel: number; title: Localized }[] = [
  {
    minLevel: 450,
    title: {
      en: "TRANSCENDENT FLANNEL GOD",
      cs: "NADPOZEMSKÝ BŮH FLANELU",
      uk: "ТРАНСЦЕНДЕНТНИЙ БОГ ФЛАНЕЛІ",
    },
  },
  {
    minLevel: 250,
    title: {
      en: "PLANETARY LUMBERJACK",
      cs: "PLANETÁRNÍ DŘEVORUBEC",
      uk: "ПЛАНЕТАРНИЙ ЛІСОРУБ",
    },
  },
  {
    minLevel: 140,
    title: {
      en: "SUPREME BEARD DEITY",
      cs: "VRCHNÍ BOŽSTVO PLNOVOUSU",
      uk: "ВЕРХОВНЕ БОЖЕСТВО БОРОДИ",
    },
  },
  {
    minLevel: 70,
    title: {
      en: "CERTIFIED GIGACHAD",
      cs: "CERTIFIKOVANÝ GIGACHAD",
      uk: "СЕРТИФІКОВАНИЙ ГІГАЧАД",
    },
  },
  {
    minLevel: 30,
    title: {
      en: "PLAID INFLUENCER",
      cs: "KOSTKOVANÝ INFLUENCER",
      uk: "КЛІТЧАСТИЙ ІНФЛЮЕНСЕР",
    },
  },
  {
    minLevel: 10,
    title: {
      en: "STEPPE HEARTTHROB",
      cs: "LAMIDLO STEPNÍCH SRDCÍ",
      uk: "ПІДКОРЮВАЧ СТЕПОВИХ СЕРЕЦЬ",
    },
  },
  {
    minLevel: 1,
    title: {
      en: "FLANNEL ROOKIE",
      cs: "FLANELOVÝ NOVÁČEK",
      uk: "ФЛАНЕЛЕВИЙ НОВАЧОК",
    },
  },
];

export const VANITY_UI_COPY = {
  rankUp: {
    en: "RANK UP: {title}!",
    cs: "POVÝŠENÍ: {title}!",
    uk: "ПІДВИЩЕННЯ: {title}!",
  },
  ig1M: {
    en: "1M FOLLOWERS · GLOBAL FLANNEL ICON!",
    cs: "1M SLEDUJÍCÍCH · GLOBÁLNÍ IKONA FLANELU!",
    uk: "1M ПІДПИСНИКІВ · СВІТОВА ІКОНА ФЛАНЕЛІ!",
  },
  ig100K: {
    en: "100K FOLLOWERS · SILVER PLAID PLAY BUTTON!",
    cs: "100K SLEDUJÍCÍCH · STŘÍBRNÝ KOSTKOVANÝ PLAY BUTTON!",
    uk: "100K ПІДПИСНИКІВ · СРІБНА КЛІТЧАСТА КНОПКА!",
  },
  ig10K: {
    en: "10K FOLLOWERS · SWIPE-UP UNLOCKED!",
    cs: "10K SLEDUJÍCÍCH · SWIPE-UP ODEMČEN!",
    uk: "10K ПІДПИСНИКІВ · SWIPE-UP РОЗБЛОКОВАНО!",
  },
  levelsIn3Sec: {
    en: "+{count} LEVELS IN 3 SECONDS!",
    cs: "+{count} ÚROVNÍ ZA 3 SEKUNDY!",
    uk: "+{count} РІВНІВ ЗА 3 СЕКУНДИ!",
  },
  levelsAndCounting: {
    en: "+{count} LEVELS & COUNTING!",
    cs: "+{count} ÚROVNÍ A ROSTE TO DÁL!",
    uk: "+{count} РІВНІВ І ЦЕ ЩЕ НЕ КІНЕЦЬ!",
  },
  zeroCombatEffect: {
    en: "0.00% COMBAT EFFECT CONFIRMED",
    cs: "0,00 % VLIV NA BOJ POTVRZENO",
    uk: "0,00% ВПЛИВУ НА БІЙ ПІДТВЕРДЖЕНО",
  },
  convertingTags: {
    en: "CONVERTING DOG TAGS INTO PURE COSMETIC GLORY...",
    cs: "MĚNÍM PSÍ ZNÁMKY NA ČISTOU KOSMETICKOU SLÁVU...",
    uk: "ПЕРЕТВОРЮЄМО ЖЕТОНИ НА ЧИСТУ КОСМЕТИЧНУ СЛАВУ...",
  },
  feverTier4Label: {
    en: "★ PROMOTION COMPLETE! ★",
    cs: "★ POVÝŠENÍ DOKONČENO! ★",
    uk: "★ ПІДВИЩЕННЯ ЗАВЕРШЕНО! ★",
  },
  feverTier4Mega: {
    en: "MEGA PROMOTION!!",
    cs: "MEGA POVÝŠENÍ!!",
    uk: "МЕГА-ПІДВИЩЕННЯ!!",
  },
  feverTier4Done: {
    en: "LEVEL UP COMPLETE!!",
    cs: "ÚROVNĚ DOKONČENY!!",
    uk: "РІВНІ ЗАРАХОВАНО!!",
  },
  feverTier3Label: {
    en: "MAX FLANNEL OVERDRIVE!!",
    cs: "MAXIMÁLNÍ FLANELOVÉ PŘETÍŽENÍ!!",
    uk: "МАКСИМАЛЬНИЙ ФЛАНЕЛЕВИЙ ФОРСАЖ!!",
  },
  feverTier3Headline: {
    en: "ULTRA LEVEL CASCADE!!",
    cs: "ULTRA KASKÁDA ÚROVNÍ!!",
    uk: "УЛЬТРА-КАСКАД РІВНІВ!!",
  },
  feverTier2Label: {
    en: "HYPER TAG FEVER!",
    cs: "HYPER HOREČKA ZNÁMEK!",
    uk: "ГІПЕР-ЛИХОМАНКА ЖЕТОНІВ!",
  },
  feverTier2Headline: {
    en: "TURBO LEVEL UP!!",
    cs: "TURBO LEVEL UP!!",
    uk: "ТУРБО-АПГРЕЙД!!",
  },
  feverTier1Label: {
    en: "SUPER COMBO!",
    cs: "SUPER KOMBO!",
    uk: "СУПЕР-КОМБО!",
  },
  feverTier1Headline: {
    en: "LEVEL UP!!",
    cs: "NOVÁ ÚROVEŇ!!",
    uk: "НОВИЙ РІВЕНЬ!!",
  },
  feverTier0Label: {
    en: "TALLYING DOG TAGS",
    cs: "SČÍTÁNÍ PSÍCH ZNÁMEK",
    uk: "ПІДРАХУНОК ЖЕТОНІВ",
  },
  feverTier0Headline: {
    en: "DOG TAG BONUS!!",
    cs: "BONUS ZA ZNÁMKY!!",
    uk: "БОНУС ЗА ЖЕТОНИ!!",
  },
} as const;
