// Pohyb panáčků. Z krajních poloh dopočítá mezilehlé: chodidla drží na místě a končetiny si nechají délku.
import { EXERCISES, floor, plate } from './exercises.js';

const p1 = (id) => structuredClone(EXERCISES[id].poses[0]);
const p2 = (id) => structuredClone(EXERCISES[id].poses.at(-1));
/** Kopie polohy s jinou hlavou nebo vybranými liniemi (0 = trup, dál končetiny). */
const but = (pose, head, lines = {}) => ({ ...pose, head: head ?? pose.head, lines: pose.lines.map((l, i) => lines[i] ?? l) });
/** Výchozí poloha pro cviky, kde až cílový nákres má druhou nohu: ta zpočátku leží na první. */
const twin = (id, leg) => { const b = p2(id); return [but(b, p1(id).head, { 0: p1(id).lines[0], 1: p1(id).lines[1], 2: leg ?? p1(id).lines[1], 3: p1(id).lines[2] }), b]; };
/** Krok dokola: jedna noha vpřed, střed, druhá vpřed, střed. mid = [stojná noha, švihová noha]. */
const gait = (id, arms, mid, armsMid) => {
  const a = p1(id);
  const [, x, y] = a.lines;
  return [a, but(a, null, { 1: mid[0], 2: mid[1], ...armsMid }), but(a, null, { 1: y, 2: x, ...arms }), but(a, null, { 1: mid[1], 2: mid[0], ...armsMid })];
};
const PASS = (x, y) => [[[x, y], [x + 4, y + 22], [x, 106], [x + 9, 107]], [[x, y], [x + 13, y + 18], [x - 3, y + 36], [x + 4, y + 42]]];
const DOWN = (x, y) => { const leg = [[x, y], [x + 2, y + 22], [x - 1, 106], [x + 8, 107]]; return [leg, leg]; };

/** Pohyb dokola přes obě krajní polohy: tam jednou cestou, zpátky druhou. */
const around = (id, there, back) => [p1(id), but(p1(id), null, there), p2(id), but(p1(id), null, back)];
const KNEES = { 3: [[80, 62], [76, 74], [76, 92]], 4: [[80, 62], [84, 74], [84, 92]] };
/** Úkrok stranou: vykročit, přisunout druhou nohu a totéž zpátky. */
const sidestep = () => {
  const a = p1('bandwalk');
  const b = p2('bandwalk');
  return [a, b, { head: [a.head[0] + 22, a.head[1]], lines: a.lines.map((l) => l.map(([x, y]) => [x + 22, y])) }, b];
};

/**
 * frames = krajní polohy, když nestačí nákresy; band = konce gumy nebo lanka, [linie, kloub] nebo pevný bod {x, y};
 * move = o kolik se posune rekvizita; props = jiné rekvizity; pulse = místo, kde se pracuje dechem nebo stahem;
 * beat = vteřiny [tam, výdrž, zpět, klid]; cycle = délka kroku dokola; glide = linie, jejíž konec klouže po zemi;
 * shrink = kruh se při práci stahuje, jinak se s nádechem rozšiřuje.
 */
const HOLD = [2, 3, 2, 1];
const SLOW = [2, 1, 2, 0.6];
const REP = [1.6, 0.4, 1.6, 0.4];
const at = (x, y) => ({ x, y });

const MOTION = {
  calf: { frames: [{ head: [79, 21], lines: [[[77, 35], [73, 60]], [[73, 60], [83, 77], [75, 95], [84, 96]], [[77, 37], [83, 49], [94, 49]]] }, p1('calf')] },
  march: { frames: gait('march', { 3: [[79, 41], [90, 52], [98, 44]], 4: [[79, 41], [68, 52], [71, 62]] }, DOWN(77, 63), { 3: [[79, 41], [77, 55], [83, 66]], 4: [[79, 41], [77, 55], [83, 66]] }), cycle: 2.4 },
  walk: { frames: gait('walk', { 3: [[82, 39], [91, 52], [102, 55]], 4: [[82, 39], [71, 51], [65, 62]] }, PASS(79, 61), { 3: [[82, 39], [79, 54], [84, 66]], 4: [[82, 39], [79, 54], [84, 66]] }), cycle: 1.8 },
  carry: { frames: gait('carry', { 4: [[82, 39], [84, 54], [94, 62]] }, PASS(79, 61), { 4: [[82, 39], [77, 53], [80, 66]] }), cycle: 2.2 },
  breath: { pulse: [64, 97], beat: [4, 0, 6, 0], cue: ['nádech', 'výdech'] },
  sitstand: { beat: [1.6, 0.4, 3, 0.4] },
  bridge: { beat: [1.6, 0.6, 3, 0.4] },
  calfraise: { beat: [1.5, 0.5, 3, 0.5] },
  figure4: { beat: HOLD },
  ballbridge: { beat: HOLD },
  brace: { frames: [breathing(p1('brace')), p1('brace')], pulse: [76, 98], shrink: true, beat: HOLD },
  pelvic: { pulse: [97, 78], shrink: true, beat: [1.5, 5, 1.5, 4] },
  tilt: { frames: [but(p1('tilt'), null, { 0: [[45, 101], [64, 97], [84, 102]] }), p1('tilt')], beat: SLOW },
  clam: { frames: [but(p1('clam'), null, { 2: [[82, 101], [109, 100], [94, 106]] }), p1('clam')] },
  row: { frames: [but(p1('row'), null, { 2: [[58, 69], [75, 78], [93, 87]] }), p1('row')], glide: 2, props: [], band: [[2, 2], at(114, 98)] },
  birddog: { frames: [but(p1('birddog'), null, { 2: [[62, 74], [62, 105], [44, 107]], 4: [[94, 72], [94, 89], [94, 106]] }), p1('birddog')], beat: HOLD },
  deadbug: { frames: [but(p1('deadbug'), null, { 2: [[82, 104], [84, 78], [108, 77]] }), p1('deadbug')], beat: SLOW },
  neck: { frames: [but(p2('neck'), [80, 22]), p2('neck')], beat: HOLD },
  chest: { frames: [{ head: [115, 23], lines: [[[114, 37], [113, 63]], [[113, 63], [103, 83], [98, 106], [89, 107]], [[113, 63], [112, 85], [118, 106], [109, 107]], [[114, 40], [124, 47], [124, 32]]] }, p1('chest')], beat: HOLD },
  childpose: { frames: [{ head: [111, 66], lines: [[[98, 75], [60, 75]], [[60, 75], [66, 104], [47, 107]], [[94, 75], [107, 92], [122, 106]]] }, p1('childpose')], beat: HOLD },
  hipflexor: { frames: [{ head: [66, 43], lines: [[[65, 57], [64, 84]], [[64, 84], [86, 82], [93, 106], [102, 107]], [[64, 84], [62, 105], [42, 107]], [[65, 60], [76, 70], [86, 79]]] }, p1('hipflexor')], beat: HOLD },
  hamstring: { frames: [but(p1('hamstring'), [61, 20], { 0: [[60, 34], [58, 62]], 3: [[60, 37], [68, 51], [74, 65]] }), p1('hamstring')], beat: HOLD },
  calfstretch: { frames: [{ head: [99, 31], lines: [[[92, 44], [77, 66]], [[77, 66], [89, 84], [97, 106], [106, 107]], [[77, 66], [66, 85], [54, 105], [63, 107]], [[91, 46], [108, 45], [125, 42]]] }, p1('calfstretch')], beat: HOLD },
  catcow: { beat: SLOW }, openbook: { beat: SLOW }, shift: { beat: [1.5, 0.4, 1.5, 0.4] },
  // Kruhy a střídání stran: mezi krajními nákresy projde ještě středem nebo horem a spodem.
  shoulders: { frames: around('shoulders', { 2: [[80, 39], [95, 33]] }, { 2: [[80, 39], [68, 50]] }), cycle: 4 },
  kneeroll: { frames: around('kneeroll', KNEES, KNEES), cycle: 6 },
  ballcircle: { frames: around('ballcircle', { 0: [[61, 48], [61, 73]], 1: [[61, 73], [79.5, 85.1], [82, 106], [91, 107]] }, { 0: [[61, 48], [61, 77]], 1: [[61, 77], [83, 82], [82, 106], [91, 107]] }), cycle: 4 },
  heelslide: { frames: twin('heelslide'), glide: 2, beat: SLOW },
  kneelift: { frames: twin('kneelift'), beat: SLOW },
  singlebridge: { frames: [but(p2('singlebridge'), null, { 1: p1('singlebridge').lines[1], 2: p1('singlebridge').lines[1] }), p2('singlebridge')], beat: HOLD },
  lunge: { frames: twin('lunge', [[80, 61], [84, 83], [78, 106], [87, 107]]), beat: SLOW },
  sideplank: { beat: HOLD },
  bear: { frames: [but(p2('bear'), p1('bear').head, { 0: p1('bear').lines[0], 1: [...p1('bear').lines[1], [46, 108]], 2: p1('bear').lines[2] }), p2('bear')], beat: HOLD },
  bandwalk: { frames: sidestep(), cycle: 5, props: [], band: [[1, 1], [2, 1]] },
  bandpull: { props: [], band: [[3, 2], [4, 2]] },
  ballwall: { frames: [but(p1('ballwall'), null, { 1: [[96, 60], [84, 82], [76, 106], [67, 107]] }), p2('ballwall')], move: { 1: [[0, -10], [0, 0.5]] } },
  mrow: { props: ['M44 88H72M58 88V108', 'M130 20V108'], band: [[2, 2], at(130, 68)] },
  mpull: { props: ['M44 88H72M58 88V108', 'M130 108V8H74'], band: [[2, 2], at(74, 8)] },
  mpress: { glide: 2, props: ['M50 88H72M58 88V108', 'M50 88V44', 'M69 20H130V108'], bar: [[2, 2], at(69, 20)] },
};

/** Cviky bez pohybu (výdrž) jen klidně dýchají: hrudník a hlava se nepatrně zvednou. */
function breathing(pose) {
  const [top] = pose.lines[0];
  const up = ([x, y]) => [x, y - 2];
  return { ...pose, head: up(pose.head), lines: pose.lines.map((l, i) => (!i || Math.hypot(l[0][0] - top[0], l[0][1] - top[1]) < 8 ? [up(l[0]), ...l.slice(1)] : l)) };
}

export function frames(id) {
  const own = MOTION[id]?.frames;
  if (own) return own;
  const { poses } = EXERCISES[id];
  return poses.length > 1 ? poses : [poses[0], breathing(poses[0])];
}

export const beat = (id) => MOTION[id]?.beat ?? (EXERCISES[id].poses.length < 2 && !MOTION[id]?.frames ? [2, 0.5, 2.5, 0.5] : REP);

const mix = (a, b, u) => a + (b - a) * u;
const mixPt = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Otočí a protáhne úsečku a na b kratší cestou. */
function turn(a, b, u) {
  const from = Math.atan2(a[1], a[0]);
  let by = Math.atan2(b[1], b[0]) - from;
  if (by > Math.PI) by -= 2 * Math.PI;
  if (by < -Math.PI) by += 2 * Math.PI;
  const len = mix(Math.hypot(...a), Math.hypot(...b), u);
  return [Math.cos(from + by * u) * len, Math.sin(from + by * u) * len];
}
const side = (r, k, e) => Math.sign((e[0] - r[0]) * (k[1] - r[1]) - (e[1] - r[1]) * (k[0] - r[0]));

function limb(a, b, root, u, glide) {
  const out = [root];
  // Chodidlo nebo ruka, které zůstávají na místě: koleno či loket se dopočítá z délek kostí.
  if (a.length > 2 && (glide || far(a[2], b[2]) < 8) && side(...a) === side(...b)) {
    const end = mixPt(a[2], b[2], u);
    const l1 = mix(far(a[0], a[1]), far(b[0], b[1]), u);
    const l2 = mix(far(a[1], a[2]), far(b[1], b[2]), u);
    const [dx, dy] = minus(end, root);
    const d = Math.max(0.01, Math.hypot(dx, dy));
    const x = Math.min(l1, Math.max(-l1, (l1 * l1 - l2 * l2 + d * d) / (2 * d)));
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * side(...a);
    out.push([root[0] + (dx * x - dy * h) / d, root[1] + (dy * x + dx * h) / d], end);
  }
  for (let i = out.length; i < a.length; i++) out.push(plus(out[i - 1], turn(minus(a[i], a[i - 1]), minus(b[i], b[i - 1]), u)));
  return out;
}

/** Poloha v okamžiku u (0 = výchozí, 1 = cílová). */
export function poseAt(id, whole) {
  const all = frames(id);
  const { cycle, glide } = MOTION[id] ?? {};
  const seg = cycle ? Math.floor((whole % 1) * all.length) : 0;
  const u = cycle ? (whole % 1) * all.length - seg : whole;
  const [a, b] = [all[seg], all[(seg + 1) % all.length]];
  const [ta, tb] = [a.lines[0], b.lines[0]];
  const last = ta.length - 1;
  let torso;
  if (last > 1) torso = ta.map((p, i) => mixPt(p, tb[i], u));
  else if (far(ta[0], tb[0]) < far(ta[1], tb[1])) { const r = mixPt(ta[0], tb[0], u); torso = [r, plus(r, turn(minus(ta[1], ta[0]), minus(tb[1], tb[0]), u))]; } else {
    const r = mixPt(ta[1], tb[1], u);
    torso = [plus(r, turn(minus(ta[0], ta[1]), minus(tb[0], tb[1]), u)), r];
  }
  const lines = [torso];
  a.lines.slice(1).forEach((l, i) => {
    const m = b.lines[i + 1];
    const end = far(l[0], ta[0]) < far(l[0], ta[last]) ? 0 : last;
    lines.push(limb(l, m, plus(torso[end], mixPt(minus(l[0], ta[end]), minus(m[0], tb[end]), u)), u, glide === i + 1));
  });
  const head = plus(torso[0], turn(minus(a.head, ta[0]), minus(b.head, tb[0]), u));
  for (const l of lines) for (const p of l) p[1] = Math.min(p[1], 108); // chodidlo nepodjede podlahu
  return { head, lines, load: (a.load ?? []).map((p, i) => mixPt(p, b.load[i], u)) };
}

/** Kam v opakovaném pohybu patří čas ve vteřinách. */
export function progress(id, sec) {
  const { cycle } = MOTION[id] ?? {};
  if (cycle) return (sec % cycle) / cycle;
  const [go, hold, back, rest] = beat(id);
  const t = sec % (go + hold + back + rest);
  const ease = (x) => (1 - Math.cos(Math.PI * x)) / 2;
  if (t < go) return ease(t / go);
  if (t < go + hold) return 1;
  if (t < go + hold + back) return 1 - ease((t - go - hold) / back);
  return 0;
}

const n1 = (n) => Math.round(n * 10) / 10;
const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${n1(p[0])} ${n1(p[1])}`).join('');

/** Obsah nákresu pro daný okamžik. */
export function drawing(id, u, cue = '') {
  const m = MOTION[id] ?? {};
  const pose = poseAt(id, u);
  const joint = (j) => (Array.isArray(j) ? pose.lines[j[0]][j[1]] : [j.x, j.y]);
  const props = (m.props ?? EXERCISES[id].props ?? []).map((p, i) => {
    if (p === 'plate' || p === 'plateR') return plate(p);
    const [x, y] = m.move?.[i] ? mixPt(...m.move[i], u) : [0, 0];
    return `<path class="prop" d="${p}"${x || y ? ` transform="translate(${n1(x)} ${n1(y)})"` : ''}/>`;
  }).join('');
  const cord = m.band ? `<path class="band" d="${path(m.band.map(joint))}"/>` : m.bar ? `<path class="prop" d="${path(m.bar.map(joint))}"/>` : '';
  const pulse = m.pulse ? `<circle class="pulse" cx="${m.pulse[0]}" cy="${m.pulse[1]}" r="${n1(m.shrink ? 17 - 8 * u : 9 + 8 * u)}"/>` : '';
  const text = cue ? `<text x="64" y="66">${cue}</text>` : '';
  return `${floor(id)}${props}<g class="pose"><circle cx="${n1(pose.head[0])}" cy="${n1(pose.head[1])}" r="8"/>${
    pose.lines.map((l, i) => `<path class="${i ? 'limb' : 'torso'}" d="${path(l)}"/>`).join('')}${
    pose.load.map(([x, y]) => `<rect class="load" x="${n1(x - 8)}" y="${n1(y - 4)}" width="16" height="8" rx="3"/>`).join('')}</g>${cord}${pulse}${text}`;
}

/** Slovo k dechu: v první části cyklu nádech, ve zbytku výdech. */
export function cueAt(id, sec) {
  const words = MOTION[id]?.cue;
  if (!words) return '';
  const [go, hold, back, rest] = beat(id);
  return words[sec % (go + hold + back + rest) < go + hold ? 0 : 1];
}

let running = 0;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Přehrává ukázku, dokud je nákres na obrazovce. Vždy běží nejvýš jedna. */
export function play(svg, id) {
  const mine = ++running;
  let start = null;
  let last = -1;
  const frame = (now) => {
    if (mine !== running || !svg.isConnected) return;
    start ??= now;
    if (now - last >= 30) { last = now; const sec = (now - start) / 1000; svg.innerHTML = drawing(id, progress(id, sec), cueAt(id, sec)); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
export const stop = () => { running += 1; };
