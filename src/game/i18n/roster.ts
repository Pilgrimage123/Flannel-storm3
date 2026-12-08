import type { Kind } from "../types";
import type { Localized } from "./types";

export interface LocalizedEnemyVisualCopy {
  codeName: string;
  parodyTitle: string;
  uniformSummary: string;
}

export const ENEMY_VISUAL_COPY: Record<Kind, Localized<LocalizedEnemyVisualCopy>> = {
  conscript: {
    en: {
      codeName: "Mobik Conscript",
      parodyTitle: "Newly Mobilized 'Mobik' in Ratty EMR & Tracksuit",
      uniformSummary:
        "Crooked rusty SSh-68 steel pot helmet with head bandage, torn EMR Digital Flora jacket over blue-white striped Telnyashka, three-stripe navy tracksuit pants, St. George ribbon, white Z armband, Blue Isolenta-taped AK, and stolen toilet brush.",
    },
    cs: {
      codeName: "Mobik odvedenec",
      parodyTitle: "Čerstvě mobilizovaný ‚Mobik‘ v roztrhané uniformě a teplákách",
      uniformSummary:
        "Křivá rezavá přilba SŠ-68 s obvazem, roztrhaná bunda EMR přes pruhovanou tělňašku, třípruhové tepláky, svatojiřská stuha, páska Z, AK omotaný modrou izolepou a ukradená záchodová štětka.",
    },
    uk: {
      codeName: "Мобік-призовник",
      parodyTitle: "Свіжомобілізований «мобік» у драному пікселі та спортивках",
      uniformSummary:
        "Крива іржава каска СШ-68 з бинтом, подертий кітель поверх тільника, трисмугові спортивні штани, георгіївська стрічка, біла пов'язка Z, АК на синій ізострічці та вкрадений йоржик.",
    },
  },
  tiktok: {
    en: {
      codeName: "TikTok Battalion Influencer",
      parodyTitle: "Kadyrovite 'Akhmat' TikTok Streamer",
      uniformSummary:
        "Black tacticool vest over designer camo, red-bottom Prada combat boots, bushy chin beard, dark clout sunglasses, solid gold AK-74 fired blindly sideways while staring into a glowing LED ring-light selfie stick streaming LIVE.",
    },
    cs: {
      codeName: "TikTokový influencer",
      parodyTitle: "Kadyrovovský streamer praporu ‚Achmat‘",
      uniformSummary:
        "Černá taktická vesta přes značkové maskáče, bojové boty Prada s červenou podrážkou, plnovous, tmavé brýle, zlatý AK-74 střílející naslepo do strany při pohledu do svítícího selfie kruhu LIVE.",
    },
    uk: {
      codeName: "ТікТок-інфлюенсер",
      parodyTitle: "Кадирівський стрімер батальйону «Ахмат»",
      uniformSummary:
        "Чорний тактичний жилет поверх дизайнерського камуфляжу, черевики Prada з червоною підошвою, густа борода, темні окуляри, золотий АК-74, що стріляє навмання вбік перед кільцевою лампою LIVE.",
    },
  },
  scooter: {
    en: {
      codeName: "Storm-Scooter Assault Rider",
      parodyTitle: "Mobik on Electric Kick-Scooter with Taped RPG-7",
      uniformSummary:
        "Tracksuit-clad Mobik in SSh-68 helmet balancing on a civilian electric kick-scooter with glowing cyan deck LEDs, stolen supermarket basket on the stem, and a loaded RPG-7 warhead taped to the handlebars with Blue Isolenta.",
    },
    cs: {
      codeName: "Útočník na elektrokoloběžce",
      parodyTitle: "Mobik na elektrokoloběžce s přilepeným RPG-7",
      uniformSummary:
        "Mobik v teplákách a přilbě SŠ-68 balancující na civilní elektrokoloběžce s azurovou LED deskou, ukradeným nákupním košíkem na řídítkách a hlavicí RPG-7 přilepenou modrou izolepou.",
    },
    uk: {
      codeName: "Штурмовик на самокаті",
      parodyTitle: "Мобік на електросамокаті з примотаним РПГ-7",
      uniformSummary:
        "Мобік у спортивках і касці СШ-68 на цивільному електросамокаті з бірюзовою підсвіткою, вкраденим кошиком із супермаркету та боєголовкою РПГ-7 на синій ізострічці.",
    },
  },
  cart: {
    en: {
      codeName: "Desertcross Assault Golf Cart",
      parodyTitle: "Chinese Desertcross-1000-3 Buggy with Cope Cage & Stolen Toilet",
      uniformSummary:
        "Unarmored tan utility golf cart with welded rebar cope-cage roof, sloppy white Z on the hood, stolen porcelain toilet roped to the bed, driven by two panicked Mobiks. Below 50% HP, the cope cage buckles and the engine catches fire.",
    },
    cs: {
      codeName: "Útočný golfový vozík Desertcross",
      parodyTitle: "Čínská buginna Desertcross s roštovou klecí a ukradeným záchodem",
      uniformSummary:
        "Nepancéřovaný pískový golfový vozík se svařenou klecí z roxoru, bílým Z na kapotě a ukradeným porcelánovým záchodem na korbě, řízený dvěma vyděšenými Mobiky. Pod 50 % HP se klec zbortí a motor hoří.",
    },
    uk: {
      codeName: "Штурмовий гольф-кар Desertcross",
      parodyTitle: "Китайський багі Desertcross із «мангалом» та вкраденим унітазом",
      uniformSummary:
        "Неброньований піщаний гольф-кар зі звареним дахом-мангалом, білою літерою Z на капоті та прив'язаним унітазом у кузові, за кермом два перелякані мобіки. Нижче 50% HP решітка гнеться, а двигун палає.",
    },
  },
  bukhanka: {
    en: {
      codeName: "UAZ-452 'Tactical Loaf' Van",
      parodyTitle: "Birch-Log Armored Soviet Bukhanka Van with Roof Carpet & Cope Cage",
      uniformSummary:
        "1965 Soviet UAZ-452 loaf van clad in raw birch & pine tree trunks strapped to the bumper and doors, rebar cope cage, stolen grandma's Persian wall carpet rolled on the roof, and 'БУХАНКА Z' stencil. Brakes mid-field to deploy Mobiks + OMON Riot troops; destroy it before it unloads for a Piñata Dog-Tag bonus!",
    },
    cs: {
      codeName: "UAZ-452 ‚Taktický bochník‘",
      parodyTitle: "Sovětská Buchanka obložená březovými kládami, kobercem a klecí",
      uniformSummary:
        "Sovětský UAZ-452 z roku 1965 obložený březovými a borovými kmeny, s klecí z roxoru, ukradeným babiččiným perským kobercem na střeše a nápisem ‚БУХАНКА Z‘. Zastaví a vysadí Mobiky + OMON; znič ji před výsadkem pro bonus psích známek!",
    },
    uk: {
      codeName: "УАЗ-452 «Тактична Буханка»",
      parodyTitle: "Радянська «Буханка» в броні з березових колод, килима і мангала",
      uniformSummary:
        "Радянський УАЗ-452 1965 року, обшитий березовими й сосновими колодами, з арматурним мангалом, вкраденим бабусиним килимом на даху й трафаретом «БУХАНКА Z». Гальмує для висадки мобіків і ОМОНу — знищ до розвантаження заради бонусу жетонів!",
    },
  },
  mtlb: {
    en: {
      codeName: "MT-LB 2M-3 'Franken-Tank'",
      parodyTitle: "Tracked MT-LB Tractor with Welded 1950s Naval Ship Turret",
      uniformSummary:
        "Low-profile olive MT-LB artillery tractor topped with a towering, top-heavy grey 2M-3 twin-25mm naval ship anti-aircraft turret, rubber conveyor-belt skirts, and white Z + anchor stencil. Projects a 0.5s amber laser sightline before firing 3-round naval autocannon tracer bursts!",
    },
    cs: {
      codeName: "MT-LB 2M-3 ‚Franken-Tank‘",
      parodyTitle: "Pásový tahač MT-LB s navařenou lodní věží z 50. let",
      uniformSummary:
        "Nízký olivový tahač MT-LB s obří vratkou šedou lodní protiletadlovou věží 2M-3 (2×25 mm), gumovými zástěrami a nápisem Z + kotva. Promítá 0,5s oranžový laser před 3rannou dávkou lodního autokanónu!",
    },
    uk: {
      codeName: "МТ-ЛБ 2М-3 «Франкен-танк»",
      parodyTitle: "Гусеничний тягач МТ-ЛБ зі звареною корабельною баштою 50-х",
      uniformSummary:
        "Низький оливковий МТ-ЛБ із величезною сірою корабельною зенітною баштою 2М-3 (2×25 мм), гумовими фартухами й трафаретом Z + якір. Світить 0,5 с бурштиновим лазером перед серією з 3 пострілів корабельної автогармати!",
    },
  },
  turtle: {
    en: {
      codeName: "Tsar-Mangal Barn Tank",
      parodyTitle: "Blyatmobile T-62 Entombed in Corrugated Rusty Barn Metal",
      uniformSummary:
        "T-62 chassis buried under corrugated galvanized barn sheets, chicken-wire anti-drone front grill, smoking brick stove chimney, tin-can EW antennas, and stolen blue outhouse door. Heavy frontal armor shrugs off direct fire—flank its rear or detonate an Article 5 Ambush nearby to crack its barn plates (+40% damage taken)!",
    },
    cs: {
      codeName: "Car-Mangal ‚Stodolový tank‘",
      parodyTitle: "Blyatmobil T-62 zazděný v rezavém vlnitém plechu ze stodoly",
      uniformSummary:
        "Podvozek T-62 pohřbený pod vlnitým plechem ze stodoly, drátěnou mříží proti dronům, kouřícím cihlovým komínem, plechovkovými anténami REB a modrými dveřmi od kadibudky. Čelní pancíř odráží palbu — obejdi ho zezadu nebo odpal Přepad Článku 5 (+40 % poškození)!",
    },
    uk: {
      codeName: "Цар-Мангал «Танк-Сарай»",
      parodyTitle: "Блятмобіль Т-62, зашитий в іржавий гофролист із сараю",
      uniformSummary:
        "Шасі Т-62 під оцинкованим гофролистом, сіткою-рабицею спереду, димарем із цегли, антенами РЕБ із бляшанок та вкраденими дверима від туалету. Лобова броня тримає удар — обійди з тилу або підірви Засідку Статті 5 (+40% шкоди)!",
    },
  },
  riot: {
    en: {
      codeName: "Storm-Z OMON Shield Trooper",
      parodyTitle: "Rosgvardiya OMON in Altyn Helmet with Stolen Road-Sign Shield",
      uniformSummary:
        "Padded olive-gray Gorka suit, spherical Altyn titanium helmet with slit visor, and dented aluminum riot shield patched with a stolen yellow/red danger road sign and ОМОН Z stencil. Below 50% HP, the shield cracks and smokes.",
    },
    cs: {
      codeName: "Těžkooděnec Storm-Z OMON",
      parodyTitle: "Rosgvardija OMON v přilbě Altyn se štítem z dopravní značky",
      uniformSummary:
        "Vatovaný oblek Gorka, kulatá titanová přilba Altyn s úzkým průzorem a promáčknutý hliníkový štít záplatovaný ukradenou výstražnou dopravní značkou a nápisem ОМОН Z. Pod 50 % HP štít praská a kouří.",
    },
    uk: {
      codeName: "Щитовик Шторм-Z ОМОН",
      parodyTitle: "Росгвардієць ОМОН у шоломі «Алтин» зі щитом із дорожнього знака",
      uniformSummary:
        "Утеплений костюм «Горка», сферичний титановий шолом «Алтин» із щілиною та м'ятий алюмінієвий щит із приклепаним дорожнім знаком і трафаретом ОМОН Z. Нижче 50% HP щит тріскається й димить.",
    },
  },
  kamikaze: {
    en: {
      codeName: "Geran-2 Moped Drone",
      parodyTitle: "Flying Lawnmower Drone with Blue-Isolenta Taped RPG Warhead",
      uniformSummary:
        "Quad-rotor suicide drone with spinning rotor blur discs, white Z stencil, sputtering 2-stroke moped motor, and an explosive warhead strapped underneath with bright Blue Isolenta tape.",
    },
    cs: {
      codeName: "Mopedový dron Geraň-2",
      parodyTitle: "Létající sekačka s hlavicí RPG přilepenou modrou izolepou",
      uniformSummary:
        "Čtyřvrtulový sebevražedný dron s bílým Z, prskajícím dvoutaktním motorem z mopedu a výbušnou hlavicí připevněnou zespodu jasně modrou izolepou.",
    },
    uk: {
      codeName: "Мопед-дрон «Герань-2»",
      parodyTitle: "Летюча газонокосарка з боєголовкою РПГ на синій ізострічці",
      uniformSummary:
        "Чотиригвинтовий дрон-камікадзе з білим трафаретом Z, деренчливим двотактним двигуном від мопеда й вибухівкою, примотаною знизу синьою ізострічкою.",
    },
  },
  dog: {
    en: {
      codeName: "Conscript K9 Recon Hound",
      parodyTitle: "Big-Headed Snarling Shepherd in Tilted SSh-68 Pot Helmet & Tin Radar",
      uniformSummary:
        "Wild-eyed caricature German Shepherd with oversized snarling head, towering pointed ears flanking a tilted Soviet pot helmet, studded red collar, olive flak vest with St. George ribbon & Z patch, and a pulsing tin-can stealth-sniffer radar.",
    },
    cs: {
      codeName: "Průzkumný pes K-9",
      parodyTitle: "Velkohlavý vrčící ovčák v nakřivo nasazené přilbě SŠ-68 s plechovkovým radarem",
      uniformSummary:
        "Karikaturní německý ovčák s obří vrčící hlavou, špičatýma ušima kolem nakloněné sovětské přilby, ostnatým obojkem, vestou se svatojiřskou stuhou a plechovkovým radarem, který tě vyčenichá i ve stealthu.",
    },
    uk: {
      codeName: "Пес-розвідник K-9",
      parodyTitle: "Велетенськоголова вівчарка в кривій касці СШ-68 з бляшаним радаром",
      uniformSummary:
        "Карикатурна німецька вівчарка зі скаженим поглядом, стирчачими вухами біля кривої радянської каски, шипованим ошийником, бронежилетом зі стрічкою та Z і радаром із бляшанки, що чує стелс.",
    },
  },
  ninja: {
    en: {
      codeName: "North Korean Ninja",
      parodyTitle: "Shadow-Dashing Anti-Stealth Shinobi with Crimson Star Headband & Shurikens",
      uniformSummary:
        "Fast, fragile midnight-black shinobi assassin sporting a flowing crimson red-star headband, diagonal katana, and glowing crimson stealth-piercing shurikens. Ignores the Washing Machine Decoy, hunts Pavel in Flannel Stealth, and is immune to Flannel Fear.",
    },
    cs: {
      codeName: "Severokorejský nindža",
      parodyTitle: "Stínový protistealthový zabiják s rudou čelenkou a šurikeny",
      uniformSummary:
        "Rychlý, křehký černý šinobi s vlající rudou čelenkou s hvězdou, katanou a rudými šurikeny, které prorážejí maskování. Ignoruje Návnadu s pračkou, loví Pavla ve Flanelovém stealthu a je imunní vůči Flanelovému děsu.",
    },
    uk: {
      codeName: "Північнокорейський ніндзя",
      parodyTitle: "Тіньовий анти-стелс шинобі з червоною пов'язкою та сюрикенами",
      uniformSummary:
        "Швидкий, але крихкий чорний вбивця з багряною пов'язкою із зіркою, катаною та сюрикенами, що пробивають невидимість. Ігнорує Приманку-пралку, полює на Павела у стелсі та не боїться Фланелевого жаху.",
    },
  },
  bear: {
    en: {
      codeName: "Cossack Bear Cavalry Rider",
      parodyTitle: "Screaming Z-Helmet Mobik Riding a Grizzly Bear in a Red-Star Ushanka",
      uniformSummary:
        "Wild-eyed shaggy brown steppe bear wearing a dark navy Soviet Ushanka fur hat with a gold-rimmed Red Star badge, roaring jaws, white fangs, and lolling red tongue, ridden by a panicked Mobik in an SSh-68 Z-helmet. Telegraphs a high-speed Bear Maul Charge—bait its charge into an active Washing Machine Decoy for a 2.0s BEAR HONEY-TRAP stun (+45% damage)!",
    },
    cs: {
      codeName: "Kozácký medvědí jezdec",
      parodyTitle: "Ječící Mobik v přilbě Z na medvědovi v sovětské ušance",
      uniformSummary:
        "Divoký hnědý stepní medvěd v tmavomodré ušance s rudou hvězdou, osedlaný vyděšeným Mobikem v přilbě SŠ-68. Signalizuje rychlý medvědí výpad — nalákej ho do Návnady s pračkou pro 2,0s omráčení MEDVĚDÍ PAST (+45 % poškození)!",
    },
    uk: {
      codeName: "Козацький вершник на ведмеді",
      parodyTitle: "Репетуючий мобік у касці Z верхи на бурому ведмеді в ушанці",
      uniformSummary:
        "Лютий кудлатий ведмідь у радянській ушанці з червоною зіркою, на якому скаче переляканий мобік у СШ-68. Телеграфує швидкий таран — заманіть його в Приманку-пралку для 2,0 с оглушення ВЕДМЕЖА ПАСТКА (+45% шкоди)!",
    },
  },
  boss: {
    en: {
      codeName: "Inflatable S-400 Decoy",
      parodyTitle: "Glossy Rubber Balloon S-400 Triumph with Air Valve & AliExpress Tag",
      uniformSummary:
        "Saggy olive PVC inflatable missile truck with welded balloon seams, four droopy tubes, oversized yellow brass air nozzle, and flapping SALE! price tag. Sweeps a cyan Radar Lock Cone (break lock in Flannel Stealth!), links to field Air-Compressor Blowers on M2 #2 & #3, and takes +35% damage after a Flannel Puncture or +45% after an Article 5 Ambush hose sever!",
    },
    cs: {
      codeName: "Nafukovací maketa S-400",
      parodyTitle: "Lesklý gumový balón S-400 Triumf s ventilkem a cedulkou AliExpress",
      uniformSummary:
        "Prověšený olivový PVC nafukovací raketomet se svařenými švy, čtyřmi zvadlými tubusy, mosazným ventilkem a vlající cedulkou SLEVA!. Zaměřuje azurovým radarem (přeruš ve stealthu!), připojuje kompresory a po propíchnutí nebo Přepadu Článku 5 dostává +35 %/+45 % poškození!",
    },
    uk: {
      codeName: "Надувний макет С-400",
      parodyTitle: "Блискуча гумова кулька С-400 «Тріумф» із клапаном і біркою AliExpress",
      uniformSummary:
        "Млявий оливковий ПВХ-ракетник зі зварними швами, чотирма пониклими трубами, латунним ніпелем і біркою SALE!. Світить бірюзовим радаром (збивай стелсом!), підживлюється від компресорів і після проколу чи Засідки Статті 5 отримує +35%/+45% шкоди!",
    },
  },
  general: {
    en: {
      codeName: "Major-General Blyatov",
      parodyTitle: "Rotund Parade General in Oversized Furazhka Cap & Medal-Packed Uniform",
      uniformSummary:
        "Big, wide pot-bellied officer with puffy jowls, screaming mouth, oversized peaked furazhka visor cap, and medal-packed chest. Rallies fleeing troops and boosts nearby soldiers by +45% speed. In Mission 1, three named Oligarch Generals deploy unique specials—detonate Article 5 Ambush for PARADE DISGRACE! or bait Col. Gen. Washingov into a Decoy for LAUNDRY DAY KO!",
    },
    cs: {
      codeName: "Generálmajor Bljatov",
      parodyTitle: "Břichatý přehlídkový generál v obří brigadýrce a tuně metálů",
      uniformSummary:
        "Mohutný břichatý důstojník s rudými tvářemi, řvoucími ústy, obří čepicí a hrudí plnou řádů. Sbírá prchající vojáky a zrychluje okolí o +45 %. V Misi 1 nastupují tři pojmenovaní generálové — odpal Přepad Článku 5 pro PŘEHLÍDKOVOU OSTUDU! nebo nalákej Vašingova do návnady!",
    },
    uk: {
      codeName: "Генерал-майор Блятов",
      parodyTitle: "Череватий парадний генерал у велетенському кашкеті та купі медалей",
      uniformSummary:
        "Огрядний пузатий офіцер із налитими щоками, репетуючим ротом, гігантським кашкетом і грудьми в орденах. Зупиняє паніку й прискорює солдатів поруч на +45%. У Місії 1 виходять три іменні генерали — бий Засідкою Статті 5 або лови Вашінгова на пралку!",
    },
  },
  prigozhin: {
    en: {
      codeName: "Big Zombie Prigozhin Clone",
      parodyTitle: "Undead Wagner Warlord Demanding Ammunition with Giant Sledgehammer",
      uniformSummary:
        "Two-phase undead Wagner warlord with scarred bald head, glowing eyes, and 'ГДЕ БК?!' plate carrier. Phase 1 hurls destructible Stolen Shell Crates and Wagner Sledgehammer Slams; Phase 2 (<=55% HP) unleashes Wagner Leap Slams and Rostov Mutiny Mortar Barrages. Detonate Article 5 Ambush during his hammer windup for SHOI-GUUU! HAMMER JAMMED! (+55% damage, +40% battery refund)!",
    },
    cs: {
      codeName: "Velký zombie klon Prigožina",
      parodyTitle: "Nemrtvý wagnerovský vojevůdce dožadující se munice s obří palicí",
      uniformSummary:
        "Dvoufázový nemrtvý vojevůdce s jizvami na holé lebce, zářícíma očima a vestou ‚ГДЕ БК?!‘. V 1. fázi hází zničitelné bedny s municí a mlátí palicí; ve 2. fázi (<=55 % HP) skáče a pálí minomety. Odpal Přepad Článku 5 při nápřahu pro ŠOJ-GUUU! KLADIVO ZASEKNUTO! (+55 % poškození)!",
    },
    uk: {
      codeName: "Великий Зомбі-клон Пригожина",
      parodyTitle: "Немертвий ватажок Вагнера, що вимагає боєприпаси з гігантською кувалдою",
      uniformSummary:
        "Двофазний немертвий воєвода з лисим черепом у шрамах, вогняними очима й плитоноскою «ГДЕ БК?!». У 1-й фазі жбурляє ящики БК та б'є кувалдою; у 2-й (<=55% HP) стрибає й сипле мінометами. Підірви Засідку Статті 5 під час замаху для ШОЙ-ГУУУ! КУВАЛДУ ЗАКЛИНИЛО! (+55% шкоди)!",
    },
  },
  mech: {
    en: {
      codeName: "Mecha-Vlad MK-Z (Putin Double #4)",
      parodyTitle:
        "Colossal Kremlin Titan Piloted by Body Double #4 (Real Putin Hides in Russian Bunker)",
      uniformSummary:
        "Towering 40-ton armored Kremlin war-mech remote-linked via blinking Bunker Wi-Fi dome antenna because the real Putin cowers in his Russian bunker—so Body Double #4 ('Banquet Vlad') is welded inside. Detonate Article 5 Ambush near Mecha-Vlad to jam his Bunker Wi-Fi or trip his 20m Table Stomp (+50% damage, +40% battery refund) and vaporize radioactive fallout pools!",
    },
    cs: {
      codeName: "Mecha-Vlad MK-Z (Putinův dvojník č. 4)",
      parodyTitle:
        "Kolosální kremelský titán pilotovaný dvojníkem č. 4 (pravý Putin se krčí v bunkru)",
      uniformSummary:
        "Obří 40tunový kremelský bojový mech napojený přes blikající bunkrovou Wi-Fi, protože pravý Putin nevyleze z podzemního bunkru — uvnitř je zavařen dvojník č. 4. Odpal Přepad Článku 5 pro zarušení Wi-Fi nebo mu podraz 20m stůl (+50 % poškození)!",
    },
    uk: {
      codeName: "Меха-Влад MK-Z (Двійник Путіна №4)",
      parodyTitle:
        "Колосальний кремлівський титан під керуванням Двійника №4 (справжній Путін у бункері)",
      uniformSummary:
        "40-тонний броньований бойовий мех на бункерному Wi-Fi, бо справжній Путін боїться вилізти з бункера, тож всередину заварили Двійника №4. Підірви Засідку Статті 5, щоб заглушити Wi-Fi або підсікти його 20-метровий стіл (+50% шкоди)!",
    },
  },
  volokov: {
    en: {
      codeName: "Gen. Volokov & Katyusha (Ну, погоди!)",
      parodyTitle:
        "Chain-Smoking Cartoon Wolf General Atop a 6x6 Multi-Rail КАТЮША Rocket Launcher Truck",
      uniformSummary:
        "From 'Nu, pogodi!': snarling grey Cartoon Wolf in an oversized Soviet General's peaked cap, crimson cape, and medal-covered olive tunic, puffing a glowing Belomorkanal cigarette atop a 6x6 military truck mounted with double-tiered red-nosed КАТЮША rockets. Unleashes screaming Katyusha rocket barrages and exhales damaging, blinding tobacco smoke clouds across the steppe!",
    },
    cs: {
      codeName: "Gen. Volokov a Kaťuša (Ну, погоди!)",
      parodyTitle: "Řetězově kouřící kreslený Vlk generál na šestikolovém raketometu КАТЮША",
      uniformSummary:
        "Z ‚Jen počkej, zajíci!‘ (Ну, погоди!): šklebící se šedý vlk v obří generálské čepici, rudém plášti a s cigaretou Bělomorkanal na korbě šestikolového náklaďáku КАТЮША. Vypouští salvy raket a vyfukuje oslepující oblaka tabákového kouře!",
    },
    uk: {
      codeName: "Ген. Волоков і Катюша (Ну, погоди!)",
      parodyTitle: "Мультяшний Вовк-генерал із цигаркою на 6×6 реактивній вантажівці КАТЮША",
      uniformSummary:
        "З «Ну, погоди!»: сірий вовк у величезному генеральському кашкеті, червоному плащі та з цигаркою «Біломорканал» верхи на 6×6 вантажівці з установкою КАТЮША. Випускає залпи ракет і видихає засліплюючі хмари їдкого тютюнового диму!",
    },
  },
  sapling: {
    en: {
      codeName: "Walking Birch Sapling",
      parodyTitle: "Uprooted Enchanted Z-Birch Sapling on Scurrying Roots",
      uniformSummary:
        "Cursed white-barked Russian birch sapling uprooted on three scrambling wooden roots, sporting glowing emerald witch eyes, crooked clawing twigs, and a crimson Z notched into its trunk. Flanks in packs across the Haunted Birchwood Hollow — vulnerable to Lumberjack firepower and Flannel Fear!",
    },
    cs: {
      codeName: "Chodící březový stromek",
      parodyTitle: "Vyvrácená zakletá břízka Z na cupitajících kořenech",
      uniformSummary:
        "Prokletý bělokorý ruský březový stromek na třech dřevěných kořenech se zářícíma smaragdovýma očima čarodějnice a rudým Z vyrytým do kmene. Útočí v houfech v Prokleté březové kotlině — slabý proti palbě i Flanelovému děsu!",
    },
    uk: {
      codeName: "Ходячий березовий саджанець",
      parodyTitle: "Вирвана з корінням зачарована Z-берізка на чіпких корінцях",
      uniformSummary:
        "Проклятий білокорий саджанець російської берези на трьох біжучих коренях зі смарагдовими очима відьми та вирізаною літерою Z. Нападає зграями в Проклятій улоговині — вразливий до вогню і Фланелевого жаху!",
    },
  },
  babayaga: {
    en: {
      codeName: "Baba Yaga (Mortar & Izbushka MK-Z)",
      parodyTitle: "Forehead-Z Witch in a Flying Mortar & Chicken-Legged Hut Mech",
      uniformSummary:
        "Two-stage Mission 7 finale boss bearing a huge Z tattooed right across her forehead! Stage 1: zips across the forest in a high-speed iron-banded Flying Mortar, conjuring destructible Living Birch Tree Mazes around Pavel (blast walls open with Article 5 Ambush or bait her swoop into a Decoy to spin her out!). Stage 2 (45% HP): transforms into her towering Chicken-Legged Hut Mech (IZBUSHKA MK-Z) armed with talon shockwaves, stove-chimney embers, and Walking Sapling swarms!",
    },
    cs: {
      codeName: "Baba Jaga (Hmoždíř a Izbuška MK-Z)",
      parodyTitle: "Čarodějnice s Z na čele v létajícím hmoždíři a chaloupce na kuřích nožkách",
      uniformSummary:
        "Dvoufázový boss Mise 7 s obřím Z vytetovaným na čele! 1. fáze: létá v okovaném hmoždíři a vyvolává Živé březové labyrinty (proraz Přepadem Článku 5 nebo nalákej její nálet na Návnadu!). 2. fáze (45 % HP): přemění se v obří mech chaloupky IZBUŠKA MK-Z!",
    },
    uk: {
      codeName: "Баба Яга (Ступа та Ізбушка MK-Z)",
      parodyTitle: "Відьма з тату Z на лобі у летючій ступі та хатинці-меху на курячих ніжках",
      uniformSummary:
        "Двоетапний бос Місії 7 із величезною Z на лобі! Етап 1: ганяє в залізній летючій ступі й чаклує Живі березові лабіринти (рубай Засідкою Статті 5 або заманіть її в Приманку!). Етап 2 (45% HP): трансформується в гігантську ІЗБУШКУ MK-Z на курячих лапах!",
    },
  },
  cossack: {
    en: {
      codeName: "Steam Cossack",
      parodyTitle: "High-Speed Steampunk Cossack with Boiler Pack & Sabre",
      uniformSummary:
        "Fast melee minion dropped from Catherine's crinoline! Wears an Astrakhan fur papakha hat, brass steam goggles, crimson-navy coat, and hissing boiler backpack while sprinting straight at Pavel with a glowing sabre.",
    },
    cs: {
      codeName: "Parní kozák",
      parodyTitle: "Rychlý steampunkový kozák s parním kotlem a šavlí",
      uniformSummary:
        "Rychlý bojovník zblízka vypouštěný z Kateřininy krinolíny! Nosí beranici papachu, mosazné brýle, karmínový kabát a syčící parní kotel na zádech, zatímco sprintuje proti Pavlovi se žhnoucí šavlí.",
    },
    uk: {
      codeName: "Паровий козак",
      parodyTitle: "Швидкісний стімпанк-козак із паровим котлом та шаблею",
      uniformSummary:
        "Стрімкий боєць ближнього бою, що вилітає з криноліну Катерини! У папасі, латунних окулярах і з шиплячим паровим котлом на спині, мчить просто на Павела з розпеченою шаблею.",
    },
  },
  matryoshka: {
    en: {
      codeName: "Suicide Matryoshka",
      parodyTitle: "Explosive Lacquered Nesting Doll That Splits Into 3 Minis",
      uniformSummary:
        "Crimson-and-gold lacquered Russian nesting doll with a sparking fuse on top. Charges relentlessly at Pavel and bursts into 3 smaller, faster Mini Matryoshkas when shattered!",
    },
    cs: {
      codeName: "Sebevražedná matrjoška",
      parodyTitle: "Výbušná lakovaná panenka, která se rozpadá na 3 malé",
      uniformSummary:
        "Karmínově zlatá lakovaná ruská matrjoška s prskající zápalnicí na hlavě. Neúnavně se řítí na Pavla a po rozbití se rozskočí na 3 menší, ještě rychlejší Mini matrjošky!",
    },
    uk: {
      codeName: "Матрьошка-смертниця",
      parodyTitle: "Вибухова лакована лялька, що розпадається на 3 міні-копії",
      uniformSummary:
        "Багряно-золота лакована матрьошка з іскристим ґнотом на верхівці. Нестримно пре на Павела, а після знищення розлітається на 3 менші та швидші Міні-матрьошки!",
    },
  },
  matryoshka_mini: {
    en: {
      codeName: "Mini Matryoshka",
      parodyTitle: "Hyper-Fast Split Nesting Doll Bursting From Parent Matryoshka",
      uniformSummary:
        "Tiny, furious orange-gold nesting doll spawned in trios whenever a Suicide Matryoshka breaks apart.",
    },
    cs: {
      codeName: "Mini matrjoška",
      parodyTitle: "Hyperrychlá malá panenka vyskakující z velké matrjošky",
      uniformSummary:
        "Drobná, rozzuřená oranžovo-zlatá matrjoška, která vyskakuje po trojicích pokaždé, když pukne velká Sebevražedná matrjoška.",
    },
    uk: {
      codeName: "Міні-матрьошка",
      parodyTitle: "Надшвидка мала лялька, що вистрибує з великої матрьошки",
      uniformSummary:
        "Крихітна оскаженіла оранжево-золота матрьошка, яка з'являється трійками щоразу при розбитті великої Матрьошки-смертниці.",
    },
  },
  catherine: {
    en: {
      codeName: "Catherine II the Great (CARS-BOT 3000)",
      parodyTitle: "Giant Rococo Robotic Empress on Tank Treads With Laser Scepter & Imperial Orb",
      uniformSummary:
        "Colossal Mission 8 Russian City final boss! Gold-and-crimson rococo crinoline armor atop heavy tank treads that scorch burning trails, steel-pipe powdered wig with smoking chimneys (blazing flames in Phase 3), Laser Scepter, Fabergé Cluster Bombs, Potemkin Barricades, and exposed rotating gears weak spot vulnerable to CRIT Sabotage Stuns and Allied Cyber-Tractor tow-hooks!",
    },
    cs: {
      codeName: "Kateřina II. Veliká (CARS-BOT 3000)",
      parodyTitle: "Obří rokoková robotická carevna na tankových pásech s laserovým žezlem",
      uniformSummary:
        "Kolosální boss Mise 8! Zlatokarmínová krinolína na těžkých tankových pásech spalujících zem, ocelová paruka s kouřícími komíny, Laserové žezlo, Fabergého kazetové bomby, Potěmkinovy barikády a odhalená ozubená kola zranitelná sabotáží i tažným lanem Spojeneckého Kyber-Traktoru!",
    },
    uk: {
      codeName: "Катерина II Велика (CARS-BOT 3000)",
      parodyTitle:
        "Велетенська робо-імператриця стилю рококо на танкових гусеницях із лазерним скіпетром",
      uniformSummary:
        "Колосальний бос Місії 8! Золото-багряний кринолін на важких гусеницях, що палять землю, сталева перука з димарями, Лазерний скіпетр, касетні бомби Фаберже, Потьомкінські барикади та відкриті шестерні, вразливі до КРИТ-саботажу й буксира Союзного Кібер-Трактора!",
    },
  },
  kadyrov: {
    en: {
      codeName: "Col. Gen. Ramzan 'Don' Kadyrov",
      parodyTitle:
        "Traffic Light Destroyer in Tight Tactical Vest, Red-Bottom Prada Boots, Medal-Packed Chest & Cybertruck MG",
      uniformSummary:
        "Colossal Mission 9 suburban TikTok warlord! Tight black tactical vest bursting with clinking forge-loud gold medals, shiny red-bottom Prada boots (30% slip chance in mud/curbs for -5% HP!), two orbiting Ring-Light Drones filming him, golden machine gun firing at traffic lights, DON! brain-rot shouts, TikTok battalion selfie blockade, MG Cybertruck (remotely disabled after 8s!), 3-cm Tactical Pushups Ego Shield, and Phase 3 Green-Screen Hologram hiding at Rosneft gas stations!",
    },
    cs: {
      codeName: "Genplk. Ramzan ‚Don‘ Kadyrov",
      parodyTitle:
        "Ničitel semaforů v těsné vestě, červených botách Prada, s tunou medailí a Cybertruckem MG",
      uniformSummary:
        "Kolosální tiktokový vojevůdce Mise 9! Těsná černá vesta praskající pod cinkajícími medailemi, boty Prada (30% šance na uklouznutí v blátě!), dva drony se selfie světly, zlatý kulomet pálící do semaforů, křik DON!, TikTok prapor, Cybertruck (vzdáleně zablokovaný po 8 s!), taktické kliky s Ego štítem a hologram u stanic Rosněfť!",
    },
    uk: {
      codeName: "Ген.-полк. Рамзан «Дон» Кадиров",
      parodyTitle:
        "Нищитель світлофорів у тісному жилеті, чоботах Prada, купі медалей та з Cybertruck MG",
      uniformSummary:
        "Колосальний тікток-воєвода Місії 9! Тісний чорний жилет із брязкаючими золотими медалями, чоботи Prada (30% шанс послизнутись у багнюці!), два кільцеві дрони, золотий кулемет по світлофорах, крик DON!, ТікТок-батальйон, Cybertruck (дистанційно глушиться за 8 с!), тактичні віджимання з Его-щитом і хромакей біля заправок Роснєфть!",
    },
  },
  balloon_tank: {
    en: {
      codeName: "Supreme Tsar-Tank MK-9000 (?)",
      parodyTitle: "Putin Body Double #7 in a Giant AliExpress Inflatable Tank (Morale Prop)",
      uniformSummary:
        "Heralded by Kremlin Propaganda Command as an invincible 200-ton Armata super-weapon — actually a glossy rubber bouncy-castle tank plugged into a leaf blower and piloted by Putin Body Double #7 just to cheer up the troops! Deflates after a few hits and raises a giant white surrender flag!",
    },
    cs: {
      codeName: "Nejvyšší Car-Tank MK-9000 (?)",
      parodyTitle:
        "Putinův dvojník č. 7 v obřím nafukovacím tanku z AliExpressu (morální rekvizita)",
      uniformSummary:
        "Kremelskou propagandou oslavovaný jako neporazitelná 200tunová superzbraň Armata — ve skutečnosti lesklý gumový skákací hrad připojený na fukar na listí a řízený Putinovým dvojníkem č. 7! Po pár zásazích splaskne a vyvěsí obří bílou vlajku kapitulace!",
    },
    uk: {
      codeName: "Верховний Цар-Танк MK-9000 (?)",
      parodyTitle: "Двійник Путіна №7 у гігантському надувному танку з AliExpress",
      uniformSummary:
        "Розпіарений кремлівською пропагандою як непереможна 200-тонна суперзброя Армата — а насправді блискучий гумовий батут від садової повітродувки під керуванням Двійника №7! Здувається за кілька влучань і підіймає білий прапор капітуляції!",
    },
  },
  bodyguard: {
    en: {
      codeName: "FSO Bodyguard",
      parodyTitle: "Towering Kremlin VIP Muscle with Armored Briefcase",
      uniformSummary:
        "Absurdly broad-shouldered Kremlin VIP bodyguard in a tight black suit, tiny head with dark aviators, coiled earpiece, and an armored tactical briefcase. Steps in front of VIPs to block frontal fire and charges in a telegraphed briefcase shoulder-check.",
    },
    cs: {
      codeName: "FSO Ochranka",
      parodyTitle: "Obrovitý kremelský bodyguard s pancéřovým kufříkem",
      uniformSummary:
        "Absurdně širokoramenný kremelský bodyguard v těsném černém obleku, s malou hlavou, tmavými pilotkami, sluchátkem a pancéřovým kufříkem. Kryje VIP cíle a vyráží na telegrafovaný náraz kufříkem.",
    },
    uk: {
      codeName: "Охоронець ФСО",
      parodyTitle: "Велетенський кремлівський бодігард із броньованим кейсом",
      uniformSummary:
        "Неймовірно широкоплечий кремлівський охоронець у тісному чорному костюмі, з маленькою головою, темними окулярами, гарнітурою та броньованим кейсом. Затуляє VIP-цілі й іде на телеграфований таран кейсом.",
    },
  },
  historian_vlad: {
    en: {
      codeName: 'Body Double #8 ("Historian Vlad")',
      parodyTitle: "Five-Floor Summit & Live Interview Disaster in the Kremlin Media Tower",
      uniformSummary:
        "Mission 10 Boss! Starts in the Penthouse on Macron's Marathon Hotline (intercept with a Washing Machine Decoy for WHIRLPOOL SUMMIT! or cut via Article 5 Ambush), then crashes floor-by-floor through the Imperial Archive, Tucker Carlson's 862 AD Broadcast Studio, Moscow Supermarket coin-carts, and the frying Teleprompter Lobby.",
    },
    cs: {
      codeName: 'Dvojník #8 ("Historik Vlad")',
      parodyTitle: "Pětipatrová katastrofa summitu a rozhovoru v Kremelské mediální věži",
      uniformSummary:
        "Boss Mise 10! Začíná v Penthouse na Macronově Maratonské lince (přeruš Návnadou s pračkou pro PRAČNÍ SUMMIT! nebo přepadem Article 5), pak se propadá patro po patru přes Císařský archiv, vysílací studio s přednáškou od roku 862, moskevský supermarket až do zkratovaného lobby.",
    },
    uk: {
      codeName: 'Двійник #8 ("Історик Влад")',
      parodyTitle: "П'ятиповерхова катастрофа саміту й інтерв'ю у Кремлівській медіавежі",
      uniformSummary:
        "Бос Місії 10! Починає в пентхаусі на Марафонській лінії Макрона (перехопи Приманкою-пралкою для ПРАЛЬНОГО САМІТУ! або обірви за Article 5), а потім провалюється крізь 5 поверхів: Імперський архів, телестудію з лекцією з 862 року, супермаркет і фойє з телесуфлером.",
    },
  },
  vladimir: {
    en: {
      codeName: "Vladimir, Lord of the Long Table",
      parodyTitle:
        "True Final Boss of the Golden Marble Hall — Endless Table Throne, Mecha-Bear & 5 Bunker Doubles",
      uniformSummary:
        "Imposing 3-phase Mission 11 Final Boss! Phase 1 (100–60% HP): spins a welded Endless White Table around his golden throne behind 3 destructible Washing Machine shields, shifts empty 'FINAL WARNING!' Red Lines, and lobs 'FAKE' bubbles. Phase 2 (60–30% HP): mounts a diesel-belching Tank-Tread Mecha-Bear under a looping '3 DAYS LEFT' countdown—bait him into the friendly Blue-Yellow Tractor every 12s for massive damage & 3s stun! Phase 3 (<30% HP): splits into 5 bunker figures while Open Windows pull Pavel—hunt the 1 real Vladimir who panics and backs away when approached!",
    },
    cs: {
      codeName: "Vladimír, Pán Dlouhého Stolu",
      parodyTitle:
        "Skutečný finální boss Zlatého mramorového sálu — Nekonečný stůl, Mecha-Medvěd a 5 dvojníků",
      uniformSummary:
        "Velkolepý 3fázový boss Mise 11! 1. fáze (100–60 % HP): točí Nekonečný bílý stůl se 3 štíty z praček, uhýbá Červenými liniemi a hází bubliny FAKE. 2. fáze (60–30 % HP): osedlá čadícího Mecha-Medvěda pod odpočtem ‚ZBÝVÁ: 3 DNY‘ — nalákej ho pod Modro-žlutý traktor! 3. fáze (<30 % HP): rozštěpí se na 5 postav u Otevřených oken — chyť jediného pravého Vladimíra, který v panice couvá!",
    },
    uk: {
      codeName: "Володимир, Володар Довгого Столу",
      parodyTitle:
        "Справжній фінальний бос Золотої мармурової зали — Нескінченний стіл, Меха-Ведмідь і 5 двійників",
      uniformSummary:
        "Трифазний фінальний бос Місії 11! Фаза 1 (100–60% HP): крутить Нескінченним білим столом за 3 щитами-пралками, зсуває Червоні лінії та пускає бульбашки ФЕЙК. Фаза 2 (60–30% HP): осідлує димлячого Меха-Ведмедя під таймером «ЛИШИЛОСЬ: 3 ДНІ» — заманіть його під Синьо-жовтий трактор! Фаза 3 (<30% HP): ділиться на 5 фігур біля Відчинених вікон — злови єдиного справжнього Володимира, що тікає в паніці!",
    },
  },
  kunoichi: {
    en: {
      codeName: "North Korean Kunoichi",
      parodyTitle: "Beautiful, Fast & Dodgy Crimson Shinobi Flanker with Kunai Fans & Smoke Bombs",
      uniformSummary:
        "Agile crimson-and-black anti-stealth bunker assassin who weaves around Pavel with quick evasive backflips, hurls 3-kunai fan spreads, and drops blinding crimson smoke-bomb puffs cleared cleanly by Article 5 Ambush.",
    },
    cs: {
      codeName: "Severokorejská Kunoichi",
      parodyTitle: "Krásná, rychlá a hbitá karmínová šinobi s vějíři kunai a kouřovými bombami",
      uniformSummary:
        "Hbitá karmínovo-černá protistealthová bojovnice v bunkru, která kličkuje salty vzad, vrhá vějíře tří kunai a shazuje rudé kouřové clony, jež čistí Přepad Článku 5.",
    },
    uk: {
      codeName: "Північнокорейська Куноїчі",
      parodyTitle: "Вродлива, швидка й вертка багряна куноїчі з віялами кунаїв та димом",
      uniformSummary:
        "Моторна багряно-чорна анти-стелс диверсантка бункера, що ухиляється сальто назад, кидає віяла з трьох кунаїв і ставить червоний дим, який розвіює Засідка Статті 5.",
    },
  },
  seagal: {
    en: {
      codeName: "Grandmaster Steven Seagal",
      parodyTitle:
        "Real Final Boss of the Ural Presidential Bunker — Chair-Fu Master Guarding Cowering Putin",
      uniformSummary:
        "3-phase true campaign finale boss! Phase 1 (100–65% HP): refuses to stand up, gliding in his Rolling Executive Chair with No-Touch Aikido Waves, Chair-Fu Glide Charges, and Carrot Crunch heals. Phase 2 (65–30% HP): sparks chair wheels with prop katana, infinite-ammo pistol fans, Kunoichi summons, and Putin's Bunker Security Lasers. Phase 3 (<30% HP): chair collapses—he actually stands up with Aikido Palm Lunges and Russian Passport shields! Bait charges into a Washing Machine Decoy for BULLSHIDO SELF-THROW! or detonate Article 5 Ambush for CUT! SCENE OVER!",
    },
    cs: {
      codeName: "Velmistr Steven Seagal",
      parodyTitle:
        "Skutečný finální boss Uralského bunkru — Mistr Židlo-Fu chránící krčícího se Putina",
      uniformSummary:
        "3fázový pravý finální boss kampaně! 1. fáze (100–65 % HP): odmítá vstát, jezdí v koženém křesle s bezdotykovými vlnami, Židlo-Fu výpady a Chroupáním mrkve. 2. fáze (65–30 % HP): jiskří kolečky, vytahuje rekvizitní katanu, pistoli, Kunoichi a Putinovy lasery. 3. fáze (<30 % HP): křeslo praskne — fakt vstane s ruskými pasy jako štíty! Nalákej výpad na pračku pro AIKIDO PŘES PRAČKU! nebo odpal Článek 5 pro STŘIH! SCÉNA KONČÍ!",
    },
    uk: {
      codeName: "Грандмайстер Стівен Сігал",
      parodyTitle:
        "Справжній фінальний бос Уральського бункера — Майстер Стільце-Фу на варті Путіна",
      uniformSummary:
        "3-фазний справжній фінальний бос кампанії! Фаза 1 (100–65% HP): відмовляється вставати, ганяє на кріслі з безконтактними хвилями й Хрускотом моркви. Фаза 2 (65–30% HP): дістає бутафорську катану, пістолет, викликає Куноїчі та лазери Путіна. Фаза 3 (<30% HP): крісло ламається — він реально встає з паспортними щитами! Замань ривок на пралку для БУЛШИДО-КИДКА або бий Статтею 5 для ЗНЯТО! СЦЕНУ ЗАКРИТО!",
    },
  },
};
