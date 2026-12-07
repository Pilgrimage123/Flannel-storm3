# Prompt: Finální boss – Vladimír, Pán Dlouhého Stolu

Jsi seniorní indie herní vývojář specializující se na žánr bullet heaven (ve stylu Vampire Survivors nebo Brotato). Vytvoř kompletní, hratelný 2D prototyp finálního boss fightu v jediném HTML souboru (HTML5 Canvas + Vanilla JavaScript + CSS), bez nutnosti externích obrázků nebo knihoven.

### Vizuál

- Styl: Retro pixel-art / čistá arkádová grafika vykreslená přes Canvas.
- Aréna: Zlatý mramorový sál s horním ukazatelem HP bosse a názvem „Vladimír, Pán Dlouhého Stolu“.

### Mechaniky bosse (3 fáze)

1. Fáze (100–60 % HP) – Nekonečný stůl a červené linie:
   - Boss sedí uprostřed v křesle s přivařeným dlouhým bílým stolem, který pomalu rotuje kolem své osy jako hodinová ručička a nutí hráče obíhat arénu.
   - Kolem bosse obíhají 3 bílé „pračky“, které fungují jako štít a blokují projektily hráče (lze je zničit).
   - Útok „Červená linie“: Na zemi se objeví rudý varovný pruh s textem „POSLEDNÍ VAROVÁNÍ!“. Místo výstřelu se však jen posune o kus dál a text se změní na „TEĎ UŽ OPRAVDU POSLEDNÍ!“.
   - Do hráče létají pomalé projektily ve tvaru bublin s nápisem „FAKE“.

2. Fáze (60–30 % HP) – Třídenní operace a Mecha-Medvěd:
   - Nahoře se spustí odpočet „Zbývá: 3 dny“ (běží rychle v sekundách). Po dosažení nuly se s efektem resetuje zpět na 3 dny a spawne několik slabších nepřátel.
   - Boss přesedne na mechanického medvěda s tankovými pásy, zanechává za sebou černý dým a dělá rychlé nájezdy (dash) směrem k hráči.
   - Každých 12 sekund projede náhodně přes obrazovku přátelský modro-žlutý traktor. Pokud hráč bosse naláká do jeho dráhy, boss dostane velké poškození a na 3 sekundy je omráčený.

3. Fáze (pod 30 % HP) – Bunkr a dvojníci:
   - Boss se rozštěpí na 5 téměř identických postav, které střílí projektily do bullet-hell spirál.
   - Pouze jeden je pravý – pozná se podle toho, že když se k němu hráč přiblíží, panicky couvá. Dvojníci jdou zničit na pár zásahů.
   - Na okrajích arény se náhodně zjevují „otevřená okna“, která hráče jemně přitahují k sobě.

### Konec hry

- Při 0 % HP boss nevybuchne: na obrazovce blikne hláška „Úspěšný přesun na výhodnější pozice!“, boss vystřelí nahoru mimo obrazovku a vypadne z něj zlatá truhla s předmětem „Červené tlačítko (bez baterek) – +50 % zastrašování, nedělá vůbec nic“.
- Přidej obrazovku Game Over / Vítězství s tlačítkem pro rychlý restart a základní retro zvukové efekty pomocí Web Audio API.
