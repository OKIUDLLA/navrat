// Články záložky Rady. Každé číslo musí mít oporu v docs/analyza.md, rada bez zdroje je označená jako praktická.
const src = (doi, text) => `<a href="https://doi.org/${doi}" target="_blank" rel="noopener">${text}</a>`;
const web = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const NHS = 'https://www.nhs.uk/baby/';
const FIT = web(`${NHS}support-and-services/keeping-fit-and-healthy-with-a-baby/`, 'NHS: pohyb po porodu');
const BODY = web(`${NHS}support-and-services/your-post-pregnancy-body/`, 'NHS: tělo po porodu');
const REST = web(`${NHS}support-and-services/sleep-and-tiredness-after-having-a-baby/`, 'NHS: spánek a únava');
const DIET = web(`${NHS}breastfeeding-and-bottle-feeding/breastfeeding-and-lifestyle/diet/`, 'NHS: jídlo při kojení');
const MOOD = web('https://www.nhs.uk/mental-health/conditions/postnatal-depression/', 'NHS: poporodní deprese');
const GLOS = web('https://www.gloshospitals.nhs.uk/documents/24892/Postnatal_exercises_GHPI0325_10_25.pdf', 'NHS Gloucestershire');
const DEVON = web('https://www.royaldevon.nhs.uk/media/vjkdbz30/exercises_for_after_baby_is_born.pdf', 'NHS Northern Devon');
const WORCS = web('https://www.worcsacute.nhs.uk/leaflets/postnatal-exercises-and-advice/', 'NHS Worcestershire');
const from = (...links) => `<p class="small">Zdroj: ${links.join(', ')}.</p>`;
const own = '<p class="small">Praktická rada, studie k ní nemáme.</p>';

export const TOPICS = [['body', 'Tělo po porodu'], ['care', 'Péče o miminko'], ['train', 'Cvičení'], ['plate', 'Plošina'], ['food', 'Jídlo a váha'], ['mind', 'Spánek a nálada']];

export const ARTICLES = [
  ['plate', 'Co plošina umí a co ne', `
    <p>Samotné vibrace váhu ani tuk znatelně nesnižují. Ukázal to souhrn 20 studií s 585 lidmi (${src('10.1038/s41366-025-01894-3', 'Gou 2025')}). Zpátky do formy tě vrátí posilování, chůze, jídlo a spánek. Plošina je příjemný doplněk.</p>
    <p>Po porodu ji zkoušelo jen pár malých studií. U 52 žen s bolestí pánve vibrace přidané ke cvičení zlepšily chůzi, bolest ale víc než cvičení samotné nesnížily (${src('10.1177/10538127251380076', 'Li 2026')}). Používaly jinou frekvenci, než má tvoje plošina.</p>
    <p>U 45 žen s únikem moči vibrace nepřidaly nic navíc k tréninku pánevního dna (${src('10.1007/s00192-026-06988-8', 'Yasar 2026')}).</p>`],
  ['train', 'Kdy po porodu začít', `
    <p>Žádná lékařská směrnice neříká, kdy se po porodu smí na vibrační plošinu. Hranice 6 týdnů, po císařském řezu 12 týdnů, je opatrná volba této aplikace. Rozhoduje tvůj gynekolog nebo fyzioterapeut.</p>
    <p>Pohyb obecně směrnice doporučuje: postupně aspoň 120 minut týdně ve čtyřech a více dnech a pánevní dno každý den. Přidávat se má až po zhojení a jen když nesílí krvácení (${src('10.1136/bjsports-2025-109785', 'kanadská směrnice 2025')}).</p>`],
  ['plate', 'Pravidla pro HMS SVP01', `
    <ul>
      <li>Ruční režim: tlačítkem MODE najdi na displeji MA, čas nastav TIME, spusť START. Rychlost ukazuje okénko SPEED.</li>
      <li>Kolena vždy pokrčená, nohy blízko u sebe. Široký postoj znamená silnější kmit.</li>
      <li>Pevná opěrka na dosah ruky. Pevné boty nebo bosky, ne ponožky.</li>
      <li>Nikdy s miminkem v náručí ani v nosítku. Děti a zvířata mimo dosah.</li>
      <li>Ne hned po jídle a pití. Menstruace je podle výrobce taky důvod pro den bez plošiny.</li>
      <li>Vynech programy P7 až P9, kliky na desce, sezení na desce a stoj na jedné noze.</li>
      <li>Po cvičení ji vypni a odpoj ze zásuvky.</li>
    </ul>
    <p>Pokrčená kolena výrazně tlumí otřesy, které dojdou do hlavy (${src('10.1016/j.jsams.2013.01.004', 'Muir 2013')}). Delší čas ani vyšší rychlost neznamenají lepší výsledek.</p>`],
  ['body', 'Pánevní dno a břicho', `
    <p>Trénink pánevního dna snižuje pravděpodobnost úniku moči. Obvyklá dávka je 10 dlouhých stahů do 10 vteřin a 10 rychlých, nejlépe třikrát denně (<a href="https://bcuhb.nhs.wales/health-advice/best-start/pelvic-floor-exercises/" target="_blank" rel="noopener">NHS Wales</a>).</p>
    <p>Rozestup břišních svalů po porodu je běžný. Důkazy, který cvik ho spraví, jsou zatím velmi slabé (${src('10.1016/j.bjpt.2021.06.006', 'Gluppe 2021')}). Když se břicho při cviku vyklene do stříšky, zvol lehčí variantu.</p>
    <p>Únik moči, tlak nebo tíha v pánvi nejsou něco, co musíš vydržet. Fyzioterapeut pánevního dna s nimi umí pomoct.</p>`],
  ['food', 'Váha, jídlo a kojení', `
    <p>Nespěchej. U 40 kojících žen s nadváhou neovlivnil úbytek kolem 0,5 kg týdně růst dětí (${src('10.1056/NEJM200002173420701', 'Lovelady 2000')}). Rychlejší tempo aplikace nedoporučuje.</p>
    <p>Kojení samo spotřebuje asi 450 až 500 kcal denně. Číslo je orientační. Aplikace proto kalorie nepočítá a hladovění nenavrhuje. Jez pravidelně, ke každému jídlu bílkovinu a zeleninu, a měj po ruce vodu.</p>
    <p>Cvičení podle směrnice nezhoršuje kvalitu ani množství mléka. Pohodlnější je nejdřív nakojit a vzít si pevnou podprsenku. Přímo vibrace při kojení nikdo pořádně nezkoumal.</p>`],
  ['mind', 'Když je ti smutno', `
    <p>Smutek, úzkost nebo prázdno, které trvají déle než dva týdny, patří k lékaři. Stává se to mnoha mámám a dá se to léčit. Týká se to i tátů.</p>
    <p>Pozor i na příznaky, které vypadají jako únava: nemůžeš usnout, ani když miminko spí, nic tě netěší nebo se pořád bojíš. Začít to může kdykoli během prvního roku.</p>
    <p>Pomáhá mluvit o tom, nechat si pomoct s domácností a krátká procházka. V Česku podporuje mámy spolek ${web('https://usmevmamy.cz/', 'Úsměv mámy')}.</p>
    <p>Linka první psychické pomoci je zdarma a nonstop na čísle <a href="tel:116123">116 123</a>. Při myšlenkách, že ublížíš sobě nebo miminku, volej <a href="tel:155">155</a>.</p>
    ${from(MOOD)}`],
  ['body', 'Mezera uprostřed břicha', `
    <p>Dva svaly uprostřed břicha se v těhotenství rozestoupí, obvykle asi na dva prsty. Často se to do 8 týdnů po porodu srovná.</p>
    <ol><li>Lehni si na záda, kolena pokrč.</li><li>Lehce nadzvedni ramena a prsty nahmátni mezeru nad pupkem a pod ním.</li><li>Zapamatuj si, kolik prstů se vejde. Zkoušej to jednou za pár týdnů.</li></ol>
    <p>Je mezera i po 8 týdnech zřetelná, nebo tě břicho bolí? Řekni o tom lékaři, pošle tě k fyzioterapeutovi.</p>
    <p>U 300 prvorodiček neměly ženy s rozestupem slabší pánevní dno ani častější únik moči (${src('10.1002/nau.23005', 'Bø 2017')}). Rok po porodu měla rozestup asi třetina žen (${src('10.1136/bjsports-2016-096065', 'Sperstad 2016')}). Není to selhání.</p>
    ${from(BODY)}`],
  ['body', 'Proč ne sedy-lehy', `
    <p>Zvedání trupu a obou nohou najednou silně tlačí na střed břicha a pánevní dno. Ze začátku se mu vyhni, stejně jako prknům, skokům a zvedání těžkých věcí.</p>
    <p>Aplikace proto začíná výdechem, zpevněním podbřišku a posunem paty. Náročnější cviky přidá až ve fázi Síla.</p>
    ${from(BODY, DEVON)}`],
  ['body', 'Jak poznat, že je toho moc', `
    <p>Přestaň a uber, když se při cvičení nebo do druhého dne objeví:</p>
    <ul><li>bolest,</li><li>únik moči,</li><li>tíha nebo tlak v pochvě,</li><li>břicho vyklenuté uprostřed do stříšky,</li><li>silnější krvácení.</li></ul>
    <p><b>Vyklenuje se jen břicho?</b> Cvik nedokončuj, přeskoč ho tlačítkem Hotovo nebo Další a příště vezmi lehčí.</p>
    <p><b>Při ostatních potížích</b> klepni na Ukončit cvičení a zapiš je. Při silnějším krvácení zavolej gynekologovi. Bolest, únik a tíhu prober s lékařem nebo fyzioterapeutem. Zapsat je můžeš i další ráno, příští trénink se podle toho upraví sám.</p>
    ${from(GLOS)}`],
  ['body', 'Jizva po císařském řezu', `
    <p>Prvních 6 týdnů nezvedej nic těžšího než miminko. Mezi 6. a 12. týdnem přidávej postupně.</p>
    <p>Když potřebuješ zakašlat, přitiskni si na břicho složený ručník nebo polštář. Stehy se tím nepoškodí.</p>
    <p>Jemná masáž jizvy bývá možná asi od 8. týdne, jen když je úplně zhojená. Nech si ji ukázat od fyzioterapeuta. Rudne, mokvá nebo se rozestupuje? Volej lékaře ještě dnes.</p>
    ${from(WORCS, DEVON)}`],
  ['body', 'Zácpa a tlačení na záchodě', `
    <p>Dlouhé tlačení zatěžuje pánevní dno. Pomáhá vláknina, pití a pohyb.</p>
    <p>Na záchodě si dej pod nohy stoličku a netlač. Potřebu neodkládej.</p>
    <p>Krev ve stolici, silná bolest nebo únik stolice patří k lékaři.</p>
    ${from(WORCS, DIET)}`],
  ['body', 'Kašel, kýchnutí a smích', `
    <p>Těsně před zakašláním, kýchnutím nebo zvednutím miminka krátce stáhni pánevní dno. Potom ho zase povol.</p>
    <p>Zesílení pánevního dna trvá měsíce, obvykle 3 až 6. Když po třech měsících pravidelného cvičení není žádná změna, objednej se k fyzioterapeutovi.</p>
    ${from(DEVON)}`],
  ['body', 'Kdy se tělo vrátí', `
    <p>Svaly po porodu sílí měsíce, ne týdny. Počítej s nejméně pěti měsíci, obvykle to trvá rok až rok a půl. Líp se ale hodně žen cítí dřív.</p>
    <p>Klouby a vazy bývají ještě několik měsíců volnější. Proto se protahuj jemně a nedělej prudké otočky.</p>
    <p>Porovnávej se jen se sebou před měsícem.</p>
    ${from(WORCS, FIT)}`],
  ['care', 'Zvedání miminka', `
    <p>Dřepni si nebo klekni, záda rovná. Miminko přitiskni k sobě, vydechni, stáhni pánevní dno a teprve potom vstaň nohama.</p>
    <p>S miminkem v náručí se neotáčej v pase, přešlápni.</p>
    ${from(BODY, GLOS)}`],
  ['care', 'Přebalování a koupání', `
    <p>Přebaluj ve výšce pasu. Nemáš pult? Klekni si k posteli. Miminko nikdy nenechávej na vyvýšeném místě samotné.</p>
    <p>U vaničky klekej, nepředkláněj se.</p>
    ${from(BODY, GLOS)}`],
  ['care', 'Kojení bez bolavých zad', `
    <p>Sedni si do pevné židle s oporou, za bedra dej srolovaný ručník a chodidla postav na zem.</p>
    <p>Zvedej miminko k prsu, ne prso k miminku. Pod ruku si dej polštář a ramena nech klesnout.</p>
    <p>Potom si pusť sestavu Krk a ramena po kojení.</p>
    ${from(BODY, GLOS)}`],
  ['care', 'Kočárek', `
    <p>Rukojeť nastav tak, abys měla lokty v pravém úhlu. Jdi vzpřímeně, kočárek drž blízko a neopírej se do něj celou vahou.</p>
    <p>Svižná chůze s kočárkem je plnohodnotný pohyb. Zapiš si ji na obrazovce Dnes.</p>
    ${from(FIT, DEVON)}`],
  ['care', 'Nošení a autosedačka', `
    <p>Miminko nos před sebou, ne posazené na boku. Autosedačku s miminkem drž oběma rukama před sebou, ne na boku, nebo ji dej na podvozek kočárku. Prvních 6 týdnů po císařském řezu ať ji nosí někdo jiný.</p>
    <p>Nosítko nebo šátek má dobře sedět a váhu rozložit na obě ramena. Cítíš tíhu v pánvi? Odlož ho a odpočiň si vleže.</p>
    <p>V nosítku necvič a nikdy s ním nestoupej na plošinu.</p>
    ${from(GLOS, BODY)}`],
  ['care', 'Jak vstát z postele', `
    <p>Nejdřív se otoč na bok, spusť nohy z postele a zvedni se rukama. Nezvedej se rovnou do sedu.</p>
    <p>Stejně si lehej na podložku a zvedej se z ní při cvičení.</p>
    ${from(DEVON)}`],
  ['care', 'Kam s miminkem, když cvičíš', `
    <p>Dej ho na záda do postýlky nebo na deku na zemi, kde na něj vidíš a nemůžeš na něj šlápnout. Činky, míč ani plošina nesmí být na dosah.</p>
    <p>Usnulo v autosedačce? Doma ho přendej do postýlky.</p>
    ${from(web(`${NHS}caring-for-a-newborn/sudden-infant-death-syndrome-sids/`, 'NHS: bezpečný spánek'))}`],
  ['train', 'Kolik cvičení stačí', `
    <p>Cílem je postupně 120 minut týdně ve čtyřech a více dnech. Stačí svižná chůze a dvě až tři posilování.</p>
    <p>Klidně po deseti minutách. Nemáš čas na celý trénink? Otevři Cvičení a vyber Mám jen chvilku.</p>
    ${from(src('10.1136/bjsports-2025-109785', 'kanadská směrnice 2025'))}`],
  ['train', 'Jak těžkou činku vzít', `
    <p>Vyber takovou, se kterou by ti po poslední sérii zbyly ještě asi tři opakování. Poprvé radši lehčí.</p>
    <p>Když napíšeš dvakrát po sobě Lehké a nic tě nebolí, aplikace nabídne přidat. Přidej buď dvě opakování, nebo o kousek těžší činku, ne obojí. Po dvou Těžkých naopak poradí ubrat.</p>
    <p>S činkou vydechuj při námaze a nezadržuj dech.</p>
    ${own}`],
  ['train', 'Multipress po porodu', `
    <p>Z vašeho stroje využiješ kladky a lavici: přítah, stahování před sebe a tlak vsedě. Aplikace je povolí až ve fázi Síla, nejdřív 16 týdnů po porodu.</p>
    <p>Před každou sérií zkontroluj, že je pojistka závaží zasunutá, a začni na nejlehčím. Dítě nesmí být v místnosti s běžícím strojem na dosah.</p>
    <p>Dřepy s vedenou osou a shyby na hrazdě v programu nejsou. Hodně tlačí na břicho a pánevní dno. Jestli po nich toužíš, domluv se s fyzioterapeutem.</p>
    ${own}`],
  ['train', 'Kdy zase běhat', `
    <p>Tahle aplikace běh ani skoky neobsahuje. S běháním a jinou nárazovou zátěží počkej aspoň 3 měsíce, i když se cítíš dobře.</p>
    <p>Odborníci doporučují návrat individuálně a postupně: nejdřív svižná chůze bez potíží, potom posílené nohy a pánevní dno, pak krátké úseky běhu střídané s chůzí (${src('10.1136/bjsports-2023-107489', 'Christopher 2024')}).</p>
    <p>Únik moči, tíha nebo bolest při běhu znamenají zastavit a zajít k fyzioterapeutovi.</p>
    ${from(GLOS, WORCS)}`],
  ['train', 'Plavání', `
    <p>Do bazénu můžeš, až uplyne 7 dní bez poporodního krvácení a rána je zhojená. Po císařském řezu nebo větším poranění se nejdřív zeptej lékaře.</p>
    ${from(FIT, DEVON)}`],
  ['train', 'Podprsenka a boty', `
    <p>Prsa i chodidla se po porodu mohou změnit. Sportovní podprsenku z doby před těhotenstvím proto neber automaticky a vyzkoušej novou velikost.</p>
    <p>Nejpohodlnější je cvičit po nakojení.</p>
    ${from(FIT)}`],
  ['train', 'Cvičení a mléko', `
    <p>Souhrn 46 studií nenašel u cvičících žen rozdíl v množství ani kvalitě mléka, v růstu dětí ani v počtu zranění (${src('10.1136/bjsports-2024-108483', 'Jones 2025')}).</p>
    <p>Napij se před cvičením i po něm. Přímo vibrace při kojení nikdo pořádně nezkoumal.</p>`],
  ['train', 'Co posilování umí a co ne', `
    <p>Posilování dvakrát týdně po 18 týdnů zvýšilo u 60 žen po porodu sílu. Složení těla se ale proti ženám, které se jen protahovaly, nelišilo (${src('10.1111/j.1600-0838.2012.01490.x', 'LeCheminant 2014')}).</p>
    <p>Cvič proto kvůli síle, zádům a energii. Na váze se víc projeví jídlo, spánek a každodenní pohyb.</p>
    <p>Posilování trupu a boků spolu s pánevním dnem zlepšilo jeho sílu i výdrž (${src('10.1016/j.jsams.2025.08.005', 'Walsh 2026')}).</p>`],
  ['train', 'Tři mýty', `
    <p><b>„Břicho spálím sedy-lehy.“</b> Z jednoho místa se hubnout nedá.</p>
    <p><b>„Když to nebolí, nefunguje to.“</b> Mírná únava svalů stačí. Bolest po porodu je důvod přestat.</p>
    <p><b>„Vynechala jsem týden, začínám od nuly.“</b> Nezačínáš. Aplikace po delší pauze jen na chvíli ubere.</p>
    ${own}`],
  ['food', 'Co jíst, když kojíš', `
    <p>Zvláštní dietu nepotřebuješ. Stačí pestré jídlo: aspoň pět porcí zeleniny a ovoce denně, celozrnné pečivo a přílohy, luštěniny, vejce, ryby nebo maso a mléčné výrobky.</p>
    <p>Ryby dvakrát týdně, z toho jednou tučnou, třeba makrelu, sardinky nebo lososa. Tučné ryby víc než dvakrát týdně ne.</p>
    <p>Jsi vegetariánka, veganka nebo něco vynecháváš? Prober s lékařem vitamin B12, železo a jód.</p>
    ${from(DIET)}`],
  ['food', 'Kofein, alkohol a vitamin D', `
    <p><b>Kofein:</b> nejvýš 200 mg denně. Káva má v jednom hrnku asi 90 mg, čaj 55 mg, energetický nápoj 80 mg ve čtvrtlitrové plechovce, v půllitrové asi dvojnásobek.</p>
    <p><b>Alkohol:</b> nejbezpečnější je žádný. Po výjimečné skleničce počkej s kojením aspoň 2 hodiny a nikdy nespi s miminkem v jedné posteli.</p>
    <p><b>Vitamin D:</b> v Británii doporučují 10 mikrogramů denně na podzim a v zimě. O doplňcích pro sebe i miminko se poraď s lékařem.</p>
    ${from(DIET, web(`${NHS}breastfeeding-and-bottle-feeding/breastfeeding-and-lifestyle/alcohol/`, 'NHS: alkohol při kojení'))}`],
  ['food', 'Návrat na původní váhu', `
    <p>S hubnutím nespěchej. Trvá to déle, než se píše v časopisech. V americké studii 774 žen měly rok po porodu asi tři čtvrtiny víc než před těhotenstvím (${src('10.1097/AOG.0000000000000565', 'Endres 2015')}). Studie sledovala hlavně ženy s nízkým příjmem, jinde to může být jiné.</p>
    <p>Važ se nejvýš jednou týdně a měř i pas. Když ubýváš rychleji než 0,5 kg týdně, aplikace tě upozorní.</p>
    <p>Jestli tě myšlenky na jídlo nebo váhu trápí každý den, řekni o tom lékaři.</p>`],
  ['food', 'Jak si ušetřit vaření', `
    <ul><li>Uvař dvojnásobek a půlku zmraz.</li><li>Mražená a konzervovaná zelenina se počítá stejně jako čerstvá.</li><li>Nakrájej si zeleninu dopředu, do lednice ve výšce očí.</li><li>Když se někdo ptá, jak pomoct, řekni si o hotové jídlo.</li><li>Ke kojení si připrav pití a něco k zakousnutí.</li></ul>
    ${from(FIT, DIET)}`],
  ['mind', 'Spánek, když miminko nespí', `
    <p>Odpočívej, když miminko spí. Prádlo počká.</p>
    <p>Rozdělte si noc: partner může přebalit a uspat, ráno převezme miminko a ty si přispíš.</p>
    <p>Po špatné noci zaškrtni na obrazovce Dnes únavu. Trénink se zkrátí, nebo si vyber Klid před spaním.</p>
    <p>S miminkem nikdy neusínej na gauči ani v křesle.</p>
    ${from(REST)}`],
  ['mind', 'Pohyb a nálada', `
    <p>Souhrn 35 studií se 4 072 ženami ukázal, že cvičení po porodu zmírňuje příznaky deprese. Výraznější účinek začínal asi u 80 minut svižné chůze týdně (${src('10.1136/bjsports-2024-108478', 'Deprato 2025')}).</p>
    <p>Cvičení ale nenahrazuje léčbu. Když se smutek drží déle než dva týdny, zajdi k lékaři.</p>`],
  ['mind', 'Pro partnera', `
    <ul><li>Vezmi miminko na 20 minut a neptej se, jestli může jít cvičit. Nabídni konkrétní čas.</li><li>Postarej se o jídlo a pití na dosah.</li><li>Neříkej, kolik má vážit. Pochval, že cvičila.</li><li>Všímej si, jestli není dlouho smutná nebo úzkostná, a domluv pomoc. Tvoje nálada se počítá taky.</li><li>Při plošině buď poblíž a hlídej, aby k ní nikdo nelezl.</li></ul>
    ${own}`],
];
