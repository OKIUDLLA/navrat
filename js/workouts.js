// Hlavní posilovací sestavy a krátké sestavy na výběr. Každý cvik prochází přes resolve(), takže nic neobejde bezpečnost.
import { EXERCISES, blockReason, resolve } from './exercises.js';

const S = (ex, sets = 1, dose = null) => ({ ex, sets, dose });

/** Tři sestavy na fázi, střídají se po každém posilování. */
export const MAIN = {
  1: [
    [S('breath'), S('tilt'), S('bridge', 2), S('sitstand', 2, 8), S('clam', 2), S('wallpush', 2, 8), S('pelvic')],
    [S('breath'), S('heelslide', 2), S('sidelegraise', 2, 8), S('calfraise', 2), S('bandpull', 2), S('sitstand', 2, 8), S('pelvic')],
    [S('breath'), S('catcow'), S('bridge', 2), S('march'), S('wallangel', 2), S('clam', 2), S('wallpush', 2, 8), S('pelvic')],
  ],
  2: [
    [S('breath'), S('goblet', 2), S('bentrow', 2), S('bridge', 2, 12), S('birddog', 2), S('floorpress', 2), S('pelvic')],
    [S('breath'), S('lunge', 2, 6), S('row', 2), S('kneelift', 2), S('wallsit', 2), S('wallpush', 2), S('sidelegraise'), S('pelvic')],
    [S('breath'), S('deadlift', 2), S('ballwall', 2), S('bandpull', 2), S('bandwalk', 2), S('heelslide', 2), S('carry', 2), S('pelvic')],
  ],
  3: [
    [S('breath'), S('goblet', 3, 10), S('mrow', 3), S('singlebridge', 2), S('deadbug', 2), S('floorpress', 3, 10), S('pelvic')],
    [S('breath'), S('deadlift', 3, 10), S('stepup', 2), S('press', 2), S('bandpull', 2, 12), S('sideplank'), S('kneelift', 2), S('pelvic')],
    [S('breath'), S('airsquat', 3, 12), S('mpull', 3), S('lunge', 2), S('mpress', 2), S('birddog', 2, 8), S('carry', 2), S('pelvic')],
  ],
};

export const NEEDS = [['time', 'Mám jen chvilku'], ['back', 'Záda'], ['neck', 'Krk a ramena'], ['belly', 'Břicho'], ['legs', 'Nohy a zadek'], ['calm', 'Klid']];

/**
 * Sestavy na výběr. mobility = jemné uvolnění, limity posilování ani 120 minut neovlivní.
 * strength se počítá jako posilování. key = cvik, bez kterého sestava nedává smysl.
 */
export const SETS = [
  { id: 'nap', name: '5 minut, když miminko spí', about: 'Krátké rozhýbání celého těla.', needs: ['time', 'calm'], type: 'mobility', key: 'breath', steps: [S('shoulders'), S('neck'), S('kneeroll'), S('tilt'), S('breath')] },
  { id: 'nursing', name: 'Krk a ramena po kojení', about: 'Když jsi dlouho v předklonu nad miminkem.', needs: ['neck', 'time'], type: 'mobility', key: 'neck', steps: [S('shoulders'), S('neck'), S('chest'), S('breath', 1, 60)] },
  { id: 'back', name: 'Záda po celém dni', about: 'Pomalé uvolnění páteře a boků.', needs: ['back'], type: 'mobility', key: 'catcow', steps: [S('breath', 1, 60), S('kneeroll'), S('catcow'), S('openbook'), S('childpose')] },
  { id: 'sleep', name: 'Klid před spaním', about: 'Dlouhý výdech a odpočinek s nohama nahoře.', needs: ['calm'], type: 'mobility', key: 'breath', steps: [S('kneeroll'), S('figure4'), S('legsup'), S('breath', 1, 120)] },
  { id: 'morning', name: 'Ranní rozhýbání', about: 'Než vstaneš a než začne den.', needs: ['time', 'back'], type: 'mobility', key: 'ankle', steps: [S('ankle'), S('kneeroll'), S('catcow'), S('shoulders'), S('march')] },
  { id: 'stretch', name: 'Protažení nohou po chůzi', about: 'Lýtka, kyčle, stehna a zadek.', needs: ['legs'], type: 'mobility', key: 'calfstretch', steps: [S('calfstretch'), S('hipflexor'), S('hamstring'), S('figure4')] },
  { id: 'floor', name: 'Pánevní dno a dech', about: 'Klidné propojení výdechu a stahu.', needs: ['belly', 'calm', 'time'], type: 'mobility', key: 'pelvic', steps: [S('breath', 1, 120), S('brace'), S('pelvic')] },
  { id: 'ball', name: 'Uvolnění na míči', about: 'Kyčle, bedra a hrudník.', needs: ['back'], type: 'mobility', key: 'ballcircle', steps: [S('ballcircle', 2), S('shoulders'), S('openbook'), S('childpose')] },
  { id: 'glutes', name: 'Nohy a zadek', about: 'Bez pomůcek, většinou na podložce.', needs: ['legs'], type: 'strength', key: 'bridge', steps: [S('breath', 1, 60), S('sitstand', 2), S('bridge', 2), S('clam', 2), S('sidelegraise'), S('calfraise', 2)] },
  { id: 'belly', name: 'Jemně na břicho', about: 'Hluboký střed těla, žádné sedy-lehy.', needs: ['belly'], type: 'strength', key: 'heelslide', steps: [S('breath', 1, 60), S('brace', 2), S('heelslide', 2), S('kneelift'), S('birddog'), S('pelvic')] },
  { id: 'posture', name: 'Pro rovná záda', about: 'Lopatky a horní záda proti kulatým ramenům.', needs: ['back', 'neck'], type: 'strength', key: 'wallangel', steps: [S('chest'), S('wallangel', 2), S('bandpull', 2), S('row', 2), S('wallpush'), S('openbook')] },
  { id: 'quick', name: 'Celé tělo za chvilku', about: 'Jedna série od každého pohybu.', needs: ['time'], type: 'strength', key: 'sitstand', steps: [S('march'), S('sitstand'), S('wallpush'), S('bridge'), S('bandpull'), S('breath', 1, 60)] },
  { id: 'weights', name: 'S činkami', about: 'Celé tělo s lehkou vahou.', needs: ['legs', 'back'], type: 'strength', key: 'goblet', steps: [S('breath', 1, 60), S('goblet', 2), S('bentrow', 2), S('floorpress', 2), S('deadlift', 2), S('pelvic')] },
  { id: 'ballstrong', name: 'Posilování s míčem', about: 'Stehna, zadek a střed těla.', needs: ['legs', 'belly'], type: 'strength', key: 'ballwall', steps: [S('ballcircle'), S('ballwall', 2), S('ballbridge', 2), S('birddog', 2), S('childpose')] },
  { id: 'machine', name: 'Na multipressu vsedě', about: 'Tahy a tlak s nejlehčím závažím.', needs: ['back', 'neck'], type: 'strength', key: 'mrow', steps: [S('shoulders'), S('mrow', 2), S('mpull', 2), S('mpress', 2), S('chest'), S('breath', 1, 60)] },
];

/**
 * Z předpisu složí kroky pro přehrávač: nahradí nepovolené cviky, vynechá zdvojené,
 * série opakuje a protažení na čas rozdělí na dvě strany. short = od každého jen jedna série.
 */
export function build(list, state, level, short = false) {
  const steps = [];
  const used = new Set();
  for (const { ex: wanted, sets: planned, dose } of list) {
    const ex = resolve(wanted, state, level);
    if (!ex || used.has(ex)) continue;
    used.add(ex);
    const e = EXERCISES[ex];
    const [kind, usual] = e.do;
    // Vlastní dávka platí jen pro původní cvik, náhrada má svou obvyklou.
    const amount = ex === wanted && dose ? dose : usual;
    const sets = short ? 1 : planned;
    for (let set = 1; set <= sets; set++) {
      if (kind === 'reps') steps.push({ ex, kind, reps: amount, sets, set });
      else for (const side of e.sides ? [1, 2] : [0]) steps.push({ ex, kind, sec: amount, sets, set, ...(side && { side }) });
    }
  }
  return steps;
}

/** Důvod, proč sestava dnes nejde; null = jde. blocked je důvod, proč dnes neposilovat (z program.js). */
export function setReason(set, state, level, blocked) {
  return blockReason(set.key, state, level) ?? (set.type === 'strength' ? blocked : null);
}
