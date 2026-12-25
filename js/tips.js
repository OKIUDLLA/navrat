// Tip na každý den a nápady na jídlo. when: komu se tip ukáže (light = klidný režim, train = už cvičí, 1–3 = fáze, plate = povolená plošina).
const T = (text, when = 'all') => ({ text, when });

export const TIPS = [
  T('Vydechuj při námaze. Při vstávání, zvedání miminka i při cvičení.'),
  T('Než zvedneš miminko, přitiskni ho k sobě a teprve potom vstaň nohama.'),
  T('Ke kojení si dej za záda srolovaný ručník a pod nohy pevnou zem.'),
  T('Postav si sklenici vody tam, kde kojíš.'),
  T('Dvě minuty pomalého dechu se počítají. Zkus je, až miminko usne.'),
  T('Rukojeť kočárku nastav tak, abys měla lokty v pravém úhlu.'),
  T('Z postele vstávej přes bok, ne rovnou do sedu.'),
  T('Pánevní dno si spoj s něčím, co děláš každý den, třeba s čištěním zubů.'),
  T('Po každém stahu pánevního dna úplně povol. Uvolnění je stejně důležité.'),
  T('Zvedej miminko k prsu, ne prso k miminku. Krk ti poděkuje.'),
  T('Ramena dolů, čelist povolit. Zkontroluj to teď hned.'),
  T('Přebaluj ve výšce pasu nebo vkleče u postele.'),
  T('Až bude někdo chtít pomoct, řekni si o hotové jídlo.'),
  T('Dnes to nejde? Nevadí. Program na tebe počká a nic se nemaže.'),
  T('Před zakašláním nebo kýchnutím krátce stáhni pánevní dno.'),
  T('Autosedačku drž oběma rukama před sebou, ne na boku, nebo ji dej na podvozek kočárku.', 'train'),
  T('Na záchodě si dej pod nohy stoličku a netlač.'),
  T('Mražená zelenina se počítá stejně jako čerstvá.'),
  T('Uvař dneska dvojnásobek a půlku dej do mrazáku.'),
  T('Hrst ořechů a kus ovoce zvládneš jednou rukou.'),
  T('Když miminko spí, smíš spát taky. Prádlo počká.'),
  T('Napiš kamarádce, jak se opravdu máš.'),
  T('Důležitější než váha je, jestli se ti lépe chodí do schodů.'),
  T('S miminkem se neotáčej v pase, přešlápni celýma nohama.'),
  T('U vaničky si klekni na složený ručník.'),
  T('Vyjdi ven na denní světlo, i kdyby jen na deset minut.'),
  T('Pas změř jednou za měsíc. Váha sama všechno neřekne.'),
  T('Smutek delší než dva týdny patří k lékaři, ne k zatnutým zubům.'),
  T('Kávy nejvýš dvě denně, když kojíš. Počítá se i čaj a energeťák.'),
  T('Miminko nos před sebou, ne posazené na boku.'),
  T('Teď je hlavní práce hojení. Krátká procházka je dost.', 'light'),
  T('Pumpuj kotníky pokaždé, když dlouho sedíš u kojení.', 'light'),
  T('Zpevnění břicha s výdechem je první cvik na břicho. Stačí třetina síly.', 'light'),
  T('Kontrola u gynekologa je dobrá chvíle zeptat se na cvičení i na jizvu.', 'light'),
  T('Zvedej jen miminko. Tašky ať nosí někdo jiný.', 'light'),
  T('Kývání koleny vleže uleví bedrům i v prvních týdnech.', 'light'),
  T('Zesílilo krvácení po delší chůzi? Příště zkrať a odpočiň si.', 'light'),
  T('Po císařském řezu si při kašli přitiskni na břicho polštář.', 'light'),
  T('Po dlouhém kojení v předklonu uleví Protažení prsou u zdi.', 'train'),
  T('Kolena při dřepu míří stejným směrem jako špičky.', 'train'),
  T('Břicho se vyklenuje do stříšky? Vyber lehčí variantu cviku.', 'train'),
  T('Pět minut je víc než nic. Zkus sestavu 5 minut, když miminko spí.', 'train'),
  T('Pomalu dolů, svižněji nahoru. Pomalá část cviku dělá velkou práci.', 'train'),
  T('Den volna mezi posilováním není lenost. Svaly rostou v klidu.', 'train'),
  T('Bolavá záda? Zadek a břicho je drží. Proto je v každé sestavě most nebo dřep.', 'train'),
  T('Schody místo výtahu jsou posilování zadarmo.', 'train'),
  T('Zapiš, jestli to bylo lehké, nebo těžké. Podle toho aplikace radí.', 'train'),
  T('Tíha v pánvi po cvičení je znamení ubrat. Zapiš ji, i když přijde druhý den.', 'train'),
  T('Teď jde o zvyk, ne o výkon. Krátce a pravidelně.', 1),
  T('Most: tlač přes paty a pánev zvedej jen tak vysoko, aby bedra zůstala v klidu.', 1),
  T('Unožování na boku posílí svaly, které drží pánev při chůzi.', 1),
  T('Už umíš základ. Činku vyber tak, aby ti zbyla tři opakování.', 2),
  T('U mrtvého tahu mysli na zadek dozadu, ne na záda dolů.', 2),
  T('Výpad dělej u opory a vzad. Bývá to příjemnější pro kolena než vpřed.', 2),
  T('Přidávej jen jednu věc: buď opakování, nebo váhu.', 3),
  T('Na multipressu nejdřív zkontroluj pojistku a začni nejlehčím závažím.', 3),
  T('Boční opora drží celé břicho bez jediného sedu-lehu.', 3),
  T('Na plošině kolena pokrčená a nohy blízko u sebe.', 'plate'),
  T('Rychlejší plošina neznamená lepší výsledek. Drž se stupně, který ukáže aplikace.', 'plate'),
  T('Plošinu po cvičení vypni ze zásuvky, děti jsou rychlé.', 'plate'),
];

/** Tip dne: po dnech projde všechny, které se teď hodí, a pak začne znovu. phase 0 = klidný režim. */
export function tipOf(todayIso, phase, plate) {
  const fits = ({ when }) => when === 'all' || when === phase || (when === 'light' ? phase === 0 : when === 'train' ? phase > 0 : when === 'plate' && plate);
  const list = TIPS.filter(fits);
  const day = Math.round(Date.parse(`${todayIso}T00:00:00Z`) / 86400000);
  return list[day % list.length].text;
}

/** Jednou rukou, většinou bez vaření. */
export const FOODS = [
  ['Bez vaření', [
    'Bílý jogurt, ovesné vločky a banán',
    'Celozrnný rohlík s hummusem a okurkou',
    'Tvaroh s jablkem a skořicí',
    'Hrst ořechů a hruška',
    'Sýr, celozrnné krekry a cherry rajčata',
    'Tortilla se šunkou, sýrem a salátem, stočená a rozkrojená',
    'Chleba se sardinkami a citronem',
    'Kefír a kousek celozrnného chleba s máslem',
  ]],
  ['Připravíš dopředu', [
    'Vločky zalité mlékem přes noc, ráno přidat ovoce',
    'Vajíčka natvrdo, vydrží v lednici pár dní',
    'Muffiny z vajec a zeleniny z trouby',
    'Pečené batáty nakrájené na hranolky',
    'Nakrájená mrkev, paprika a kedlubna v krabičce',
    'Domácí tyčinky z vloček a sušeného ovoce',
  ]],
  ['Teplé a rychlé', [
    'Čočková polévka z hrnku, uvařená do zásoby',
    'Míchaná vejce s mraženým špenátem',
    'Těstoviny s tuňákem, hráškem a olivovým olejem',
    'Fazole s rajčaty na toastu',
    'Ovesná kaše s hrstí ořechů a borůvkami',
    'Pečený losos s bramborem a mraženou brokolicí',
  ]],
];
