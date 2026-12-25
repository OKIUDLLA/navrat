// Cviky a jejich nákresy. Póza: head [x,y], lomené čáry těla a případně load (váha v ruce); plátno 160×116, podlaha y=108.
// group = skupina v seznamu, min = fáze, od které cvik smí být, do = obvyklá dávka, sides = na obě strany,
// half = co udělat v polovině času, gear = potřebná pomůcka, swap = náhrada bez ní, load = závaží, strain = větší tlak v břiše.
import { MORE } from './moves.js';

const chair = 'M112 58V108M84 84H112M86 84V108';
const wall = 'M126 14V108';

export const EXERCISES = {
  stand: {
    name: 'Stoj s měkkými koleny', plate: true,
    group: 'plate', min: 1, do: ['time', 60],
    feel: 'V chodidlech a stehnech, hlava zůstává v klidu.',
    steps: ['Chodidla blízko středu desky, celá na podložce.', 'Kolena pokrčená, váha na středu chodidel.', 'Volně dýchej, ramena dolů. Konečky prstů na opěrce.'],
    avoid: 'Propnutá kolena pouštějí vibrace až do hlavy.',
    poses: [{ head: [77, 20], lines: [[[75, 34], [71, 59]], [[71, 59], [82, 76], [74, 95], [84, 96]], [[75, 36], [80, 48], [94, 50]]] }],
    props: ['plate', 'M97 50V108M97 50H107M107 50V108'],
  },
  shift: {
    name: 'Přenášení váhy', plate: true,
    group: 'plate', min: 1, do: ['time', 60],
    feel: 'V kyčlích a stehnech.',
    steps: ['Nohy blízko u sebe, kolena pokrčená.', 'Pomalu přenes váhu na jednu nohu, pak na druhou.', 'Obě chodidla zůstávají na desce.'],
    avoid: 'Nezvedej nohu a netoč se v pase.',
    poses: [
      { head: [86, 20], lines: [[[84, 34], [82, 60]], [[82, 60], [71, 78], [71, 95]], [[82, 60], [93, 78], [89, 95]], [[84, 37], [73, 48], [75, 59]], [[84, 37], [96, 48], [94, 59]]] },
      { head: [74, 20], lines: [[[76, 34], [78, 60]], [[78, 60], [67, 78], [71, 95]], [[78, 60], [89, 78], [89, 95]], [[76, 37], [64, 48], [66, 59]], [[76, 37], [87, 48], [85, 59]]] },
    ],
    props: ['plate'],
  },
  squat: {
    name: 'Mělký dřep', plate: true,
    group: 'plate', min: 2, do: ['time', 60], easier: 'stand',
    feel: 'Ve stehnech a zadku.',
    steps: ['Kolena míří ve směru špiček.', 'Posuň zadek dozadu, jako by sis chtěla sednout. Stačí čtvrtina dřepu.', 'S výdechem jemně stáhni pánevní dno a vstaň.'],
    avoid: 'Nezadržuj dech a nahoře nepropínej kolena.',
    poses: [
      { head: [77, 20], lines: [[[75, 34], [71, 59]], [[71, 59], [82, 76], [74, 95], [84, 96]], [[75, 36], [80, 48], [92, 48]]] },
      { head: [84, 31], lines: [[[79, 44], [63, 67]], [[63, 67], [85, 75], [75, 95], [85, 96]], [[79, 46], [88, 55], [101, 52]]] },
    ],
    props: ['plate'],
  },
  calf: {
    name: 'Výpony', plate: true,
    group: 'plate', min: 2, do: ['time', 60], easier: 'stand',
    feel: 'V lýtkách.',
    steps: ['Drž se opěrky, kolena mírně pokrčená.', 'Zvedni paty jen o kousek, dvě vteřiny nahoru.', 'Pomalu polož celá chodidla.'],
    avoid: 'Bez opěrky výpony nedělej.',
    poses: [{ head: [79, 17], lines: [[[77, 31], [73, 56]], [[73, 56], [82, 73], [76, 90], [84, 96]], [[77, 33], [82, 45], [94, 49]]] }],
    props: ['plate', 'M97 50V108M97 50H107M107 50V108'],
  },
  seated: {
    name: 'Vsedě s nohama na desce', plate: true,
    group: 'plate', min: 1, do: ['time', 60],
    feel: 'V lýtkách a chodidlech.',
    steps: ['Posaď se na pevnou židli před plošinou.', 'Polož chodidla na desku, kolena v pravém úhlu.', 'Opři záda a nech lýtka povolit.'],
    avoid: 'Nesedej si na samotnou desku.',
    poses: [{ head: [48, 27], lines: [[[46, 41], [44, 68]], [[44, 68], [72, 70], [74, 95], [84, 96]], [[46, 43], [54, 57], [64, 64]]] }],
    props: ['plateR', 'M32 40V108M32 74H58M57 74V108'],
  },
  march: {
    name: 'Rozchůze na místě',
    group: 'legs', min: 1, do: ['time', 60],
    feel: 'Zadýcháš se jen lehce.',
    steps: ['Pochoduj na místě vedle vypnuté plošiny.', 'Ruce se houpou volně, dech plyne.'],
    avoid: 'Neskákej a nedupej.',
    poses: [{ head: [80, 24], lines: [[[79, 38], [77, 64]], [[77, 64], [79, 86], [76, 106], [85, 107]], [[77, 64], [96, 68], [92, 88], [101, 88]], [[79, 41], [68, 52], [71, 62]], [[79, 41], [90, 52], [98, 44]]] }],
  },
  breath: {
    name: 'Klidný dech do žeber',
    group: 'calm', min: 0, do: ['time', 90], harder: 'brace',
    feel: 'V žebrech ze stran i vzadu.',
    steps: ['Lehni si na záda, nohy pokrčené, dlaně na dolních žebrech.', 'Nadechni se nosem a nech žebra rozšířit do stran.', 'S dlouhým výdechem se břicho i pánevní dno lehce stáhnou.'],
    avoid: 'Netlač břicho ven silou.',
    poses: [{ head: [32, 96], lines: [[[45, 101], [84, 103]], [[84, 103], [104, 78], [112, 106], [122, 106]], [[47, 100], [56, 88], [66, 97]]] }],
  },
  pelvic: {
    name: 'Pánevní dno',
    group: 'core', min: 0, do: ['reps', 10],
    feel: 'Uvnitř pánve jako zvednutí, ne v zadku.',
    steps: ['Stáhni svaly, jako bys zadržovala moč a větry, a zvedni je dovnitř.', 'Drž, co zvládneš, nejvýš 10 vteřin. Pak 4 vteřiny úplně povol.', 'Potom přidej 10 rychlých stahů. Povolení je stejně důležité jako stah.'],
    avoid: 'Nezatínej zadek ani stehna a nezadržuj dech. Nezkoušej to při močení. Nejsi si jistá? Fyzioterapeut techniku ověří.',
    poses: [{ head: [92, 27], lines: [[[94, 41], [98, 80]], [[98, 80], [70, 82], [70, 106], [60, 107]], [[94, 44], [84, 60], [76, 76]]] }],
    props: [chair],
  },
  ankle: {
    name: 'Pumpování kotníky',
    group: 'release', min: 0, do: ['reps', 15], harder: 'calfraise',
    feel: 'V lýtkách.',
    steps: ['Vleže nebo vsedě přitahuj špičky k sobě.', 'Pak je plynule propni od sebe.'],
    avoid: 'Bolí nebo otéká jedno lýtko? Necvič a volej lékaře ještě dnes.',
    poses: [
      { head: [28, 96], lines: [[[41, 101], [80, 103]], [[80, 103], [120, 104], [126, 92]], [[43, 100], [54, 104], [66, 104]]] },
      { head: [28, 96], lines: [[[41, 101], [80, 103]], [[80, 103], [120, 104], [133, 101]], [[43, 100], [54, 104], [66, 104]]] },
    ],
  },
  walk: {
    name: 'Procházka',
    group: 'legs', min: 0, do: ['time', 600], harder: 'march',
    feel: 'Zahřeješ se, ale pořád můžeš mluvit.',
    steps: ['Začni tempem, při kterém můžeš mluvit v celých větách.', 'S kočárkem drž ruce volně a nepředkláněj se.', 'Když je ti dobře, přidávej po pěti minutách.'],
    avoid: 'Zesílí krvácení nebo tlak v pánvi? Zkrať to a odpočiň si.',
    poses: [{ head: [84, 22], lines: [[[82, 36], [79, 63]], [[79, 63], [93, 82], [97, 105], [106, 105]], [[79, 63], [74, 85], [58, 102], [64, 107]], [[82, 39], [71, 51], [65, 62]], [[82, 39], [91, 52], [102, 55]]] }],
  },
  tilt: {
    name: 'Podsazení pánve vleže',
    group: 'core', min: 0, do: ['reps', 10], easier: 'brace', harder: 'bridge',
    feel: 'V podbřišku, bedra se uvolní.',
    steps: ['Lehni si na záda, chodidla na zemi.', 'S výdechem jemně přitiskni bedra k podlaze.', 'S nádechem povol.'],
    avoid: 'Stačí malý pohyb, žádné zvedání hlavy.',
    poses: [{ head: [32, 96], lines: [[[45, 101], [64, 104], [84, 100]], [[84, 100], [104, 77], [112, 106], [122, 106]], [[47, 101], [60, 106], [72, 106]]] }],
  },
  bridge: {
    name: 'Most',
    group: 'legs', min: 1, do: ['reps', 10], easier: 'tilt', harder: 'singlebridge',
    feel: 'V zadku, ne v bedrech.',
    steps: ['Chodidla na šířku pánve, blízko zadku.', 'S výdechem zvedni pánev, až je tělo v jedné linii.', 'Pomalu dolů, obratel po obratli.'],
    avoid: 'Neprohýbej bedra. Vyklenuje se břicho? Zvedej níž.',
    poses: [
      { head: [32, 98], lines: [[[45, 102], [80, 104]], [[80, 104], [102, 78], [106, 106], [116, 106]], [[47, 102], [60, 106], [72, 106]]] },
      { head: [32, 98], lines: [[[45, 101], [77, 84]], [[77, 84], [104, 74], [106, 106], [116, 106]], [[47, 102], [60, 106], [72, 106]]] },
    ],
  },
  sitstand: {
    name: 'Vstávání ze židle',
    group: 'legs', min: 1, do: ['reps', 10], harder: 'airsquat',
    feel: 'Ve stehnech a zadku.',
    steps: ['Seď na kraji pevné židle, chodidla pod koleny.', 'S výdechem vstaň bez pomoci rukou.', 'Pomalu se vrať, tři vteřiny dolů.'],
    avoid: 'Nepadej do sedu a nezadržuj dech.',
    poses: [
      { head: [86, 34], lines: [[[88, 48], [96, 78]], [[96, 78], [70, 82], [72, 106], [62, 107]], [[88, 50], [78, 60], [66, 58]]] },
      { head: [73, 18], lines: [[[73, 32], [74, 60]], [[74, 60], [72, 83], [72, 106], [62, 107]], [[73, 35], [66, 48], [54, 48]]] },
    ],
    props: [chair],
  },
  clam: {
    name: 'Mušle na boku',
    group: 'legs', min: 1, do: ['reps', 10], sides: true, harder: 'sidelegraise',
    feel: 'Na boku zadku.',
    steps: ['Lehni si na bok, kolena pokrčená, paty u sebe.', 'Zvedni horní koleno, paty se dál dotýkají.', 'Pomalu zpět. Po sérii vyměň strany.'],
    avoid: 'Pánev se nesmí překulit dozadu.',
    poses: [{ head: [34, 86], lines: [[[46, 94], [82, 101]], [[82, 101], [110, 106], [92, 107]], [[82, 101], [108, 82], [94, 105]], [[48, 95], [42, 106], [28, 104]], [[48, 95], [62, 88], [74, 95]]] }],
  },
  wallpush: {
    name: 'Klik u zdi',
    group: 'upper', min: 1, do: ['reps', 10], harder: 'floorpress',
    feel: 'Na hrudníku a vzadu na pažích.',
    steps: ['Opři dlaně o zeď ve výšce ramen, krok od ní.', 'Pokrč lokty a přibliž hrudník ke zdi.', 'S výdechem se odtlač. Tělo drží jednu linii.'],
    avoid: 'Neprověšuj bedra.',
    poses: [
      { head: [84, 25], lines: [[[80, 39], [69, 66]], [[69, 66], [62, 87], [54, 106], [63, 107]], [[80, 41], [102, 43], [125, 42]]] },
      { head: [101, 28], lines: [[[95, 41], [78, 67]], [[78, 67], [66, 87], [54, 105], [63, 107]], [[95, 43], [104, 57], [125, 44]]] },
    ],
    props: [wall],
  },
  wallsit: {
    name: 'Opora o zeď',
    group: 'legs', min: 2, do: ['time', 20], easier: 'sitstand', harder: 'airsquat',
    feel: 'Ve stehnech.',
    steps: ['Opři záda o zeď a sjeď do pohodlné výšky.', 'Kolena nad kotníky, celá chodidla na zemi.', 'Pravidelně dýchej.'],
    avoid: 'Nejdi níž než do pravého úhlu.',
    poses: [{ head: [117, 32], lines: [[[118, 46], [119, 75]], [[119, 75], [92, 79], [90, 106], [80, 107]], [[118, 49], [110, 62], [102, 73]]] }],
    props: [wall],
  },
  row: {
    name: 'Přítahy gumy',
    group: 'upper', min: 2, do: ['reps', 10], gear: ['band'], swap: 'wallangel', easier: 'bandpull', harder: 'bentrow',
    feel: 'Mezi lopatkami.',
    steps: ['Sedni si na zem a zahákni gumu za chodidla.', 'S výdechem přitáhni lokty podél těla.', 'Stáhni lopatky k sobě a pomalu povol.'],
    avoid: 'Expandéry z balení používej jen na vypnuté plošině odpojené ze zásuvky.',
    poses: [{ head: [58, 52], lines: [[[58, 66], [58, 101]], [[58, 101], [88, 92], [112, 104], [115, 93]], [[58, 69], [42, 80], [62, 84]]] }],
    props: ['band:M62 84L114 98'],
  },
  birddog: {
    name: 'Opačná ruka a noha',
    group: 'core', min: 2, do: ['reps', 6], sides: true, easier: 'catcow', harder: 'bear',
    feel: 'V břiše a podél zad.',
    steps: ['Klekni si na čtyři, dlaně pod rameny, kolena pod kyčlemi.', 'S výdechem natáhni nohu a opačnou ruku.', 'Vydrž nádech a výdech, pak vyměň strany.'],
    avoid: 'Pánev se nenaklání, záda se neprohýbají.',
    poses: [{ head: [106, 62], lines: [[[94, 72], [62, 74]], [[62, 74], [62, 105], [44, 107]], [[62, 74], [40, 74], [18, 71]], [[94, 72], [94, 89], [94, 106]], [[94, 72], [114, 74], [134, 68]]] }],
  },
  hinge: {
    name: 'Předklon z kyčlí',
    group: 'legs', min: 2, do: ['reps', 10], harder: 'deadlift',
    feel: 'V zadku a zadní straně stehen.',
    steps: ['Stůj na šířku pánve, kolena měkká, ruce na bocích.', 'Posouvej zadek dozadu, záda zůstávají rovná.', 'S výdechem se zpevněným zadkem vrať nahoru.'],
    avoid: 'Nekulať záda. Zatím bez činek, později s lehkou zátěží.',
    poses: [
      { head: [75, 22], lines: [[[74, 36], [72, 63]], [[72, 63], [77, 84], [74, 106], [84, 107]], [[74, 39], [64, 50], [72, 60]]] },
      { head: [102, 45], lines: [[[91, 51], [64, 64]], [[64, 64], [77, 84], [74, 106], [84, 107]], [[90, 53], [77, 70], [66, 65]]] },
    ],
  },
  deadbug: {
    name: 'Brouk na zádech',
    group: 'core', min: 3, do: ['reps', 6], sides: true, strain: true, easier: 'kneelift',
    feel: 'V podbřišku, záda drží v klidu.',
    steps: ['Lehni si na záda, kolena nad kyčlemi, ruce ke stropu.', 'S výdechem polož patu jedné nohy na zem.', 'Vrať ji a vyměň strany. Bedra zůstávají opřená.'],
    avoid: 'Vyklenuje se břicho do stříšky? Vrať se k podsazení pánve.',
    poses: [{ head: [32, 98], lines: [[[45, 103], [82, 104]], [[82, 104], [84, 78], [108, 77], [111, 69]], [[82, 104], [106, 90], [120, 106]], [[48, 102], [49, 84], [50, 66]]] }],
  },
  ...MORE,
};

const line = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('');

const body = (pose, cls) => `<g class="${cls}"><circle cx="${pose.head[0]}" cy="${pose.head[1]}" r="8"/>${
  pose.lines.map((l, i) => `<path class="${i ? 'limb' : 'torso'}" d="${line(l)}"/>`).join('')}${(pose.load ?? []).map(([x, y]) => `<rect class="load" x="${x - 8}" y="${y - 4}" width="16" height="8" rx="3"/>`).join('')}</g>`;

/** Nákres cviku: výchozí poloha slabě, cílová výrazně. */
export function figure(id) {
  const ex = EXERCISES[id];
  const props = (ex.props ?? []).map((p) => {
    if (p === 'plate' || p === 'plateR') return '<rect class="plate" x="52" y="98" width="56" height="10" rx="4"/>';
    if (p.startsWith('band:')) return `<path class="band" d="${p.slice(5)}"/>`;
    return `<path class="prop" d="${p}"/>`;
  }).join('');
  const poses = ex.poses.length > 1
    ? body(ex.poses[0], 'ghost') + body(ex.poses[1], 'pose')
    : body(ex.poses[0], 'pose');
  return `<svg class="figure" viewBox="0 0 160 116" aria-hidden="true"><path class="floor" d="M8 109H152"/>${props}${poses}</svg>`;
}

export const GROUPS = [['calm', 'Klid a dech'], ['release', 'Uvolnění'], ['core', 'Střed těla'], ['legs', 'Nohy a zadek'], ['upper', 'Ramena a záda'], ['weights', 'S činkami'], ['ball', 'Na míči'], ['machine', 'Na stroji'], ['plate', 'Na plošině']];

export const GEAR = [
  { id: 'band', label: 'Posilovací guma nebo expandér' },
  { id: 'weight', label: 'Lehké činky nebo kettlebell' },
  { id: 'ball', label: 'Velký gymnastický míč' },
  { id: 'machine', label: 'Multipress s kladkami a lavicí' },
];

/**
 * Proč teď cvik není na řadě; null = smí se. Jediné místo, kudy cvik projde do tréninku.
 * level je výsledek dnešní kontroly (stop, rest, light, offplate, plate).
 */
export function blockReason(id, state, level) {
  const ex = EXERCISES[id];
  if (!ex) return 'Neznámý cvik.';
  if (level === 'stop' || level === 'rest') return 'Dnes necvič.';
  if (level === 'light') return ex.min === 0 ? null : 'Teď je čas na klidný režim. Tenhle cvik přijde na řadu později.';
  if (ex.plate && level !== 'plate') return 'Plošina teď není povolená.';
  if (ex.min > (state.phase || 1)) return `Na řadu přijde ve fázi ${['Hojení', 'Návrat', 'Základ', 'Síla'][ex.min]}.`;
  if ((ex.load || ex.strain) && (state.pelvic?.length || state.notice)) return 'Počká, dokud máš potíže s pánevním dnem, břichem nebo po cvičení.';
  const missing = (ex.gear ?? []).find((g) => !(state.gear ?? ['band']).includes(g));
  if (missing) return `Potřebuješ: ${GEAR.find((g) => g.id === missing).label.toLowerCase()}. Pomůcky nastavíš v záložce Rady.`;
  return null;
}

/** Povolený cvik, nebo jeho nejbližší povolená náhrada (jiná pomůcka, pak lehčí varianta). */
export function resolve(id, state, level) {
  const seen = new Set();
  let queue = [id];
  while (queue.length) {
    const x = queue.shift();
    if (x && !seen.has(x)) {
      seen.add(x);
      if (!blockReason(x, state, level)) return x;
      queue = [...queue, EXERCISES[x]?.swap, EXERCISES[x]?.easier];
    }
  }
  return null;
}
