// Fáze, dávkování plošiny a sestavení dnešního tréninku. Čistá logika.
import { daysBetween, weeksSince } from './safety.js';
import { EXERCISES, GEAR } from './exercises.js';
import { MAIN, SETS, build } from './workouts.js';

export const HARD_MAX = { sets: 10, seconds: 60, pct: 60, perWeek: 3 };

export const PHASES = {
  0: { name: 'Hojení', aim: 'Dech, pánevní dno a krátké procházky.' },
  1: { name: 'Návrat', aim: 'Tělo si zvyká. Krátce, pomalu, nohy blízko u sebe.', sets: 5, ramp: [10, 15, 20, 25] },
  2: { name: 'Základ', aim: 'Přidává se dřep, výpony a posilování zad.', sets: 8, ramp: [25, 30, 35, 40] },
  3: { name: 'Síla', aim: 'Hlavní práci dělá posilování mimo plošinu.', sets: 10, ramp: [45, 50, 55, 60] },
};

export const PHASE_DAYS = 28;
export const PHASE_SESSIONS = 9;
export const PHASE3_WEEKS = 16;
export const GAP_DAYS = 14;

export const PLATE_MOVES = {
  1: ['stand', 'shift', 'stand', 'shift', 'seated'],
  2: ['stand', 'shift', 'squat', 'calf', 'shift', 'squat', 'stand', 'seated'],
  3: ['stand', 'squat', 'calf', 'shift', 'squat', 'calf', 'squat', 'shift', 'stand', 'seated'],
};

const T = (ex, sec) => ({ ex, kind: 'time', sec });
const R = (ex, reps, sets = 1) => ({ ex, kind: 'reps', reps, sets });

export const LIGHT = [T('breath', 120), R('pelvic', 10), R('ankle', 15), T('walk', 600)];
const WALK = [T('walk', 1200), R('pelvic', 10)];

/** Procenta rozsahu na stupeň displeje. Zaokrouhluje vždy dolů, u stupnice 999 na celé desítky. */
export function pctToLevel(pct, displayMax) {
  const unit = displayMax > 99 ? 10 : 1;
  return Math.max(1, Math.floor((displayMax * Math.min(pct, HARD_MAX.pct)) / 100 / unit + 1e-9) * unit);
}

/** Potíže hned po cvičení i ty, které se ozvaly do dalšího dne. */
const trouble = (l) => Boolean(l.symptoms?.length || l.late?.length);

const plateLogs = (log) => log.filter((l) => l.type === 'plate');
const plateDates = (log, todayIso) => [...new Set(plateLogs(log).map((l) => l.date))].filter((d) => d <= todayIso).sort();

/** Kolik tréninků na plošině je potřeba, než se smí přejít na dávku fáze 2 a 3. */
/** Nejvyšší zvýšení rychlosti mezi dvěma tréninky, v procentech rozsahu. */
export const MAX_RISE = 5;

/** Kolik celých minut na desce dělá z pokusu trénink. Zkrácený trénink má ve fázi 1 tři. */
export const MIN_DONE = 3;

export const PLATE_CAP = [0, 0, 6, 15];

/**
 * Tréninky na plošině od poslední pauzy. Pauza je 14+ dní bez jakéhokoli tréninku, nebo 28+ dní bez plošiny.
 * Samotné střídání s posilováním pauza není. gap: null = žádná, 'all' = bez tréninku, 'plate' = jen bez plošiny.
 */
function sinceGap(dates, log, todayIso) {
  const all = [...new Set([...log.filter((l) => TRAINING.includes(l.type)).map((l) => l.date), todayIso])].filter((d) => d <= todayIso).sort();
  const ends = all.filter((d, i) => i > 0 && daysBetween(all[i - 1], d) >= GAP_DAYS);
  let from = 0;
  let gap = null;
  [...dates, todayIso].forEach((d, i, list) => {
    if (i === 0) return;
    const idle = ends.some((e) => e > list[i - 1] && e <= d);
    if (idle || daysBetween(list[i - 1], d) >= LONG_GAP_DAYS) { from = i; gap = idle ? 'all' : 'plate'; }
  });
  return { gap, since: dates[from] ?? todayIso };
}

/** Tréninky po posledním porodu; starší o dnešní kondici nic neříkají. */
const sinceBirth = (state) => (state.log ?? []).filter((l) => !state.birthDate || l.date >= state.birthDate);

/** Uložená fáze, ale plná Síla nikdy dřív než 16 týdnů po porodu, ani po opravě data. */
export function phaseNow(state, todayIso) {
  const w = state.birthDate ? weeksSince(state.birthDate, todayIso) : null;
  return Math.min(w !== null && w < PHASE3_WEEKS ? 2 : 3, Math.max(1, state.phase || 1));
}

/** Datum porodu po začátku fáze znamená nový porod: program začíná znovu. Drobná oprava data postup nebere. */
export const newBirth = (state, birthDate) => (state.phaseStart && birthDate > state.phaseStart ? { phase: 1, phaseStart: null } : {});

/**
 * Dávka na dnešek. Uvnitř fáze roste po každých třech trénincích.
 * Fáze na plošině nikdy nepředběhne počet tréninků, které na ní opravdu proběhly,
 * a po pauze 14+ dní jsou tři tréninky o fázi mírnější. Trénink s potížemi dávku neposouvá.
 */
export function dose(state, todayIso, { short = false } = {}) {
  const log = sinceBirth(state);
  const dates = plateDates(log, todayIso);
  // Potíže ani pár vteřin na desce dávku neposouvají. Starší záznamy počet minut nemají.
  const bad = new Set(plateLogs(log).filter((l) => trouble(l) || l.done < MIN_DONE).map((l) => l.date));
  const good = dates.filter((d) => !bad.has(d));
  const wanted = phaseNow(state, todayIso);
  let phase = wanted;
  while (phase > 1 && good.length < PLATE_CAP[phase]) phase -= 1;
  let done = phase < wanted
    ? good.length - PLATE_CAP[phase]
    : good.filter((d) => state.phaseStart && d >= state.phaseStart).length;
  const { gap, since } = sinceGap(dates, log, todayIso);
  const count = good.filter((d) => d >= since).length;
  const returning = gap !== null && count < HARD_MAX.perWeek;
  if (returning) {
    phase = Math.max(1, phase - 1);
    done = 0;
  } else if (gap) {
    done = Math.min(done, count - HARD_MAX.perWeek);
  }
  const p = PHASES[phase];
  const step = Math.min(p.ramp.length - 1, Math.max(0, Math.floor(done / HARD_MAX.perWeek)));
  // Ani po pauze nebo změně fáze neskočí rychlost o víc než jeden stupínek, po potížích vůbec.
  // Po opravě rozsahu displeje se počítá se skutečným číslem, které na displeji bylo.
  const last = plateLogs(log).filter((l) => l.date <= todayIso).at(-1);
  const scale = last?.max && state.displayMax ? Math.min(1, last.max / state.displayMax) : 1;
  const ceiling = last?.pct ? Math.max(1, Math.floor(last.pct * scale)) + (bad.has(last.date) ? 0 : MAX_RISE) : HARD_MAX.pct;
  const pct = Math.min(p.ramp[step], ceiling, HARD_MAX.pct);
  const sets = Math.min(short ? Math.ceil(p.sets * 0.6) : p.sets, HARD_MAX.sets);
  return { phase, returning, away: returning && gap === 'plate', pct, sets, level: pctToLevel(pct, state.displayMax) };
}

/** Nejvýš 3× za 7 dní a nikdy dva dny po sobě. */
export function plateRestReason(log, todayIso) {
  const ago = plateLogs(log).map((l) => daysBetween(l.date, todayIso)).filter((d) => d >= 0);
  if (ago.includes(0)) return 'Dnešní plošinu už máš hotovou.';
  if (ago.includes(1)) return 'Včera jsi byla na plošině, dnes je na řadě trénink bez ní.';
  if (new Set(ago.filter((d) => d < 7)).size >= HARD_MAX.perWeek) return 'Tento týden už máš tři tréninky na plošině.';
  return null;
}

export function plateSteps(d) {
  const all = PLATE_MOVES[d.phase];
  // Zkrácený trénink zachová závěrečné uvolnění vsedě.
  const moves = d.sets >= all.length ? all : [...all.slice(0, d.sets - 1), all.at(-1)];
  const steps = [T('breath', 60), T('march', 60), { kind: 'setup', level: d.level }, { kind: 'go', level: d.level, next: moves[0] }];
  moves.forEach((ex, i) => {
    steps.push({ ex, kind: 'plate', sec: HARD_MAX.seconds, level: d.level, n: i + 1, of: moves.length });
    if (i < moves.length - 1) steps.push({ kind: 'rest', sec: 60, next: moves[i + 1], level: d.level });
  });
  steps.push({ kind: 'off' }, R('pelvic', 10));
  return steps;
}

/** Důvod, proč dnes ubrat: poslední trénink s potížemi, nebo pauza 14+ dní. */
export function easeReason(log, todayIso) {
  const last = log.filter((l) => TRAINING.includes(l.type) && l.date <= todayIso).at(-1);
  if (!last) return null;
  if (daysBetween(last.date, todayIso) >= GAP_DAYS) return 'gap';
  return trouble(last) ? 'symptoms' : null;
}

const EASE = { symptoms: 'Dnes zkráceně, protože se po minulém cvičení objevily potíže.', gap: 'Po delší pauze dnes stačí kratší trénink.' };

/** Proč dnes neposilovat; null = lze. S plošinou stačí posilování 2× týdně, bez ní 3×. */
export function strengthRestReason(log, level, todayIso) {
  const ago = new Set(log.filter((l) => l.type === 'strength').map((l) => daysBetween(l.date, todayIso)).filter((d) => d >= 0 && d < 7));
  if (ago.has(0) || ago.has(1) || ago.size >= (level === 'plate' ? 2 : 3)) return 'Svaly po posilování potřebují volno. Dnes stačí procházka.';
  return trainedToday(log, todayIso) ? 'Dnes už máš odcvičeno.' : null;
}

export const LONG_GAP_DAYS = 28;

/**
 * Fáze, podle které se dnes posiluje. Po pauze 28+ dní jsou první tři posilování o fázi mírnější,
 * uložená fáze se nemění. Plošina má vlastní, přísnější pravidlo v dose().
 */
export function strengthPhase(state, todayIso) {
  const phase = phaseNow(state, todayIso);
  const log = (state.log ?? []).filter((l) => TRAINING.includes(l.type) && l.date <= todayIso);
  const dates = [...new Set(log.map((l) => l.date))].sort();
  const back = [...dates, todayIso].findLastIndex((d, i, all) => i > 0 && daysBetween(all[i - 1], d) >= LONG_GAP_DAYS);
  if (back < 0) return phase;
  const since = new Set(log.filter((l) => l.type === 'strength' && l.date >= dates[back]).map((l) => l.date)).size;
  return since < 3 ? Math.max(1, phase - 1) : phase;
}

/** Pořadí hlavní sestavy (0 až 2) podle počtu dosavadních posilování. */
export const variant = (log) => log.filter((l) => l.type === 'strength').length % 3;

export function plan(state, level, tired, todayIso) {
  const reason = easeReason(state.log ?? [], todayIso);
  const short = tired || reason !== null;
  const ease = tired ? 'Dnes zkráceně, protože jsi unavená.' : EASE[reason] ?? null;
  const phase = strengthPhase(state, todayIso);
  const milder = phase < phaseNow(state, todayIso);
  if (level === 'stop' || level === 'rest') return { type: level, steps: [], why: null };
  if (level === 'light') return { type: 'light', steps: LIGHT, why: null };
  const tiredMuscles = strengthRestReason(state.log ?? [], level, todayIso);
  let why = null;
  if (level === 'plate') {
    why = plateRestReason(state.log ?? [], todayIso);
    // Hlavní práci dělá posilování, proto se s plošinou střídá i při cvičení jen párkrát týdně.
    const last = (state.log ?? []).filter((l) => TRAINING.includes(l.type) && l.date <= todayIso).at(-1);
    if (!why && last?.type === 'plate' && !tiredMuscles) why = 'Minule byla plošina, dnes je na řadě posilování. To tě vrací do formy nejvíc.';
    if (!why) {
      const d = dose(state, todayIso, { short });
      return { type: 'plate', dose: d, steps: plateSteps(d), ease, why: d.away ? 'Na plošině jsi dlouho nebyla, začínáš o stupeň mírněji.' : d.returning ? 'Po delší pauze začínáš o stupeň mírněji.' : null };
    }
  }
  if (tiredMuscles) {
    return { type: 'walk', steps: WALK, why: tiredMuscles };
  }
  return { type: 'strength', steps: build(MAIN[phase][variant(state.log ?? [])], { ...state, phase }, level, short), variant: variant(state.log ?? []), ease, why: [why, milder && 'Po dlouhé pauze začínáš o fázi mírněji, na tři posilování.'].filter(Boolean).join(' ') || null };
}

export const trainedToday = (log, todayIso) => log.some((l) => TRAINING.includes(l.type) && l.date === todayIso);

/** Vteřiny na přípravu před cvikem na čas. Plošina má vlastní pauzy, dech a chůze ji nepotřebují. */
export const leadIn = (s) => (s.kind === 'time' && !['walk', 'breath'].includes(s.ex) ? 5 : 0);

/** Odhad délky v minutách; opakování počítá 4 s a 20 s na přechod, pánevní dno 10×(10+4) s a 10 rychlých stahů. */
export function minutes(steps) {
  const sec = steps.reduce((s, x) => s + leadIn(x) + (x.sec ?? (x.ex === 'pelvic' ? 160 : x.reps ? x.reps * 4 * (EXERCISES[x.ex].sides ? 2 : 1) + 20 : 20)), 0);
  return Math.max(1, Math.round(sec / 60));
}

const TRAINING = ['plate', 'strength'];

let doses = null;
/** Největší zátěž (série × dávka), jakou program u cviku zadá v kterékoli fázi a s jakýmikoli pomůckami. Pro seznam ke kontrole. */
export function maxDose(id) {
  if (!doses) {
    const kits = GEAR.reduce((all, g) => [...all, ...all.map((k) => [...k, g.id])], [[]]);
    const steps = [...LIGHT, ...WALK];
    for (const phase of [1, 2, 3]) for (const gear of kits) for (const pelvic of [[], ['leak']]) {
      for (const list of [...MAIN[phase], ...SETS.map((x) => x.steps)]) steps.push(...build(list, { phase, gear, pelvic }, 'offplate'));
    }
    doses = {};
    // Kola na plošině: kolikrát se cvik v jednom tréninku nejvýš opakuje.
    for (const moves of Object.values(PLATE_MOVES)) for (const ex of moves) steps.push({ ex, sec: HARD_MAX.seconds, sets: moves.filter((m) => m === ex).length });
    for (const { ex, sets = 1, sec, reps } of steps) {
      const amount = sec ?? reps;
      if (!doses[ex] || sets * amount > doses[ex].sets * doses[ex].amount) doses[ex] = { sets, amount };
    }
  }
  return doses[id] ?? { sets: 1, amount: EXERCISES[id].do[1] };
}

export const FEEL = [['easy', 'Lehké'], ['ok', 'Akorát'], ['hard', 'Těžké']];

/** Poslední dvě posilování v téhle fázi obě s hodnocením feel. Hodnocení z doby před pauzou neplatí. */
function lastTwo(state, todayIso, feel) {
  if (strengthPhase(state, todayIso) < phaseNow(state, todayIso)) return null;
  const last = (state.log ?? []).filter((l) => l.type === 'strength' && (!state.phaseStart || l.date > state.phaseStart)).slice(-2);
  return last.length === 2 && daysBetween(last[0].date, last[1].date) < GAP_DAYS && daysBetween(last[1].date, todayIso) < GAP_DAYS && last.every((l) => l.feel === feel) ? last : null;
}

/** Po dvou těžkých posilováních radí ubrat. Postup neblokuje, ten vždy potvrzuje uživatelka. */
export const tooHard = (state, todayIso) => Boolean(lastTwo(state, todayIso, 'hard'));

/** Po dvou lehkých posilováních v téhle fázi a bez potíží nabídne přidat, ne při zmírnění po pauze. Sama aplikace nic nezvyšuje. */
export function canAdd(state, todayIso) {
  const last = lastTwo(state, todayIso, 'easy');
  return Boolean(last) && !state.notice && !state.pelvic?.length && !last.some(trouble);
}

/** Splněné podmínky dalšího stupně. Postup vždy potvrzuje uživatelka. */
export function advance(state, todayIso) {
  const log = state.log ?? [];
  const phase = state.phase || 1;
  if (phase >= 3) return { ready: false, last: true, needs: [] };
  if (!state.phaseStart) return { ready: false, last: false, needs: ['dokončit hojení'] };
  const inPhase = log.filter((l) => TRAINING.includes(l.type) && l.date >= state.phaseStart);
  const needs = [];
  const days = PHASE_DAYS - daysBetween(state.phaseStart, todayIso);
  if (days > 0) needs.push(`ještě ${days} ${days === 1 ? 'den' : days < 5 ? 'dny' : 'dní'} v této fázi`);
  const n = PHASE_SESSIONS - inPhase.length;
  if (n > 0) needs.push(`ještě ${n} ${n === 1 ? 'trénink' : n < 5 ? 'tréninky' : 'tréninků'}`);
  const sick = log.some((l) => trouble(l) && daysBetween(l.date, todayIso) < 7);
  if (sick) needs.push('týden bez potíží po cvičení');
  if (strengthPhase(state, todayIso) < phaseNow(state, todayIso)) needs.push('tři posilování po dlouhé pauze');
  else if (easeReason(log, todayIso) === 'gap') needs.push('jeden trénink po delší pauze');
  if (phase === 2) {
    const w = weeksSince(state.birthDate, todayIso);
    if (w === null || w < PHASE3_WEEKS) needs.push(`alespoň ${PHASE3_WEEKS} týdnů od porodu`);
  }
  return { ready: needs.length === 0, last: false, needs };
}

export const AFTER = [
  { id: 'leak', label: 'Únik moči' },
  { id: 'heavy', label: 'Tlak nebo tíha v pánvi' },
  { id: 'pain', label: 'Bolest' },
  { id: 'dome', label: 'Břicho se vyklenulo do stříšky' },
  { id: 'bleedmore', label: 'Silnější krvácení' },
  { id: 'dizzy', label: 'Závrať nebo nevolnost' },
];

/** Potíže u dvou ze tří posledních tréninků vrací o fázi; ve fázi 1 pozastaví plošinu. */
export function afterFeedback(state, todayIso) {
  const latest = (state.log ?? []).at(-1);
  // Silnější krvácení znamená, že tělo ještě není zhojené: navíc klidný režim, dokud to sama nezmění.
  const bleeding = [...(latest?.symptoms ?? []), ...(latest?.late ?? [])].includes('bleedmore');
  const held = (s) => (bleeding ? { ...s, healed: false, notice: 'bleeding' } : s);
  // Zákaz po krvácení slabší upozornění nepřepíše. Zruší ho až projité otázky.
  if (!bleeding && state.notice === 'bleeding' && !state.healed) return state;
  if (latest && !TRAINING.includes(latest.type)) {
    // Klidné cvičení bez potíží ukončí upozornění po klidném cvičení, po tréninku ne.
    const trained = sinceBirth(state).filter((l) => TRAINING.includes(l.type)).at(-1);
    const calmed = state.notice === 'watch' && latest.type === 'light' && !(trained && trouble(trained));
    return held({ ...state, notice: trouble(latest) ? 'watch' : calmed ? null : state.notice ?? null });
  }
  const last = (state.log ?? []).filter((l) => TRAINING.includes(l.type) && l.date >= state.phaseStart).slice(-3);
  const bad = last.filter((l) => trouble(l)).length;
  if (bad < 2) return held({ ...state, notice: latest && trouble(latest) ? 'watch' : null });
  const phase = phaseNow(state, todayIso);
  if (phase > 1) return held({ ...state, phase: phase - 1, phaseStart: todayIso, notice: 'back' });
  return held({ ...state, plateClearance: false, phaseStart: todayIso, notice: 'paused' });
}

const LATE = { pelvic: 'heavy', pain: 'pain', bleedmore: 'bleedmore' };

/**
 * Únik, tíha nebo bolest se často ozvou až druhý den. Dnešní odpovědi se proto připíšou
 * poslednímu tréninku ze včerejška. Oprava odpovědi připsané potíže zase odebere.
 */
export function lateFeedback(state, answers, todayIso) {
  const log = state.log ?? [];
  const i = log.findLastIndex((l) => TRAINING.includes(l.type) && daysBetween(l.date, todayIso) === 1);
  if (i < 0) return state;
  const late = Object.keys(LATE).filter((k) => answers.includes(k)).map((k) => LATE[k]);
  if (!late.length && !log[i].late?.length) return state;
  const next = { ...state, log: log.map((l, j) => (j === i ? { ...l, late } : l)) };
  // Potíže zapsané hned po cvičení už se počítaly, přibýt může jen zákaz po krvácení.
  if (log[i].symptoms?.length) return late.includes('bleedmore') ? { ...next, healed: false, notice: 'bleeding' } : next;
  // Hodnotí se jen tréninky; dnešní chůze zapsaná před odpovědí výsledek nemění.
  const seen = afterFeedback({ ...next, log: next.log.slice(0, i + 1) }, todayIso);
  return { ...seen, log: next.log };
}

const JUDGED = ['phase', 'phaseStart', 'plateClearance', 'healed', 'notice'];

/**
 * Uloží odpovědi na „Jak ti dnes je?“. Když odpověď něco změnila, pamatuje si stav před ní (undo),
 * aby oprava omylem zaškrtnuté potíže vrátila fázi i povolení plošiny. Platí jen týž den.
 */
export function answerDay(state, answers, todayIso) {
  let base = state;
  if (state.undo?.date === todayIso) {
    const log = state.log.map((l) => (TRAINING.includes(l.type) && daysBetween(l.date, todayIso) === 1 ? (({ late, ...rest }) => rest)(l) : l));
    base = { ...state, log };
    for (const k of JUDGED) base[k] = state.undo[k];
  }
  const next = lateFeedback(base, answers, todayIso);
  const undo = JUDGED.some((k) => next[k] !== base[k]) ? { date: todayIso, ...Object.fromEntries(JUDGED.map((k) => [k, base[k]])) } : null;
  return { ...next, undo, daily: { date: todayIso, answers } };
}

/** Součty za posledních 7 dní včetně dneška. Čas na plošině se nezapočítává. */
export function week(state, todayIso) {
  const inWeek = (state.log ?? []).filter((l) => {
    const d = daysBetween(l.date, todayIso);
    return d >= 0 && d < 7;
  });
  const active = inWeek.filter((l) => l.type === 'walk' || l.type === 'strength');
  return {
    minutes: active.reduce((s, l) => s + l.min, 0),
    days: new Set(active.map((l) => l.date)).size,
    plate: new Set(inWeek.filter((l) => l.type === 'plate').map((l) => l.date)).size,
  };
}

/** Týdenní změna váhy (kg) lineární regresí; null, když data nepokrývají 14 dní. */
export function weightTrend(weights, todayIso) {
  const pts = weights
    .map((w) => ({ x: daysBetween(todayIso, w.date), y: w.kg }))
    .filter((p) => p.x > -43 && p.x <= 0);
  if (pts.length < 3) return null;
  const xs = pts.map((p) => p.x);
  if (Math.max(...xs) - Math.min(...xs) < 14) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / pts.length;
  const my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const den = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  return (pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / den) * 7;
}

/** Sečte nejdřív dny, aby se dlouhý deník neprocházel znovu pro každý záznam. */
function best120(log) {
  const by = {};
  for (const l of log) if (['walk', 'strength'].includes(l.type)) by[l.date] = (by[l.date] ?? 0) + l.min;
  const days = Object.keys(by).sort();
  return days.some((end, i) => {
    let sum = 0;
    for (let j = i; j >= 0 && daysBetween(days[j], end) < 7; j--) sum += by[days[j]];
    return sum >= 120;
  });
}

/** Milníky. Jednou dosažený nezmizí ani po návratu o fázi zpět, vynechané dny nic neodebírají. */
export function milestones(state) {
  const log = state.log ?? [];
  const n = log.filter((l) => TRAINING.includes(l.type)).length;
  const best = Math.max(state.best ?? 1, state.phase ?? 1);
  return [
    ['První pohyb v aplikaci', log.length >= 1],
    ['První trénink', n >= 1],
    ['5 chvilek uvolnění', log.filter((l) => l.type === 'mobility').length >= 5],
    ['10 tréninků', n >= 10],
    ['120 minut pohybu za týden', best120(log)],
    ['Fáze Základ', best >= 2],
    ['25 tréninků', n >= 25],
    ['Fáze Síla', best >= 3],
    ['50 tréninků', n >= 50],
  ].map(([label, done]) => ({ label, done }));
}

/** Milníky, které přibyly dneškem. */
export function freshMilestones(state, todayIso) {
  const before = milestones({ ...state, log: (state.log ?? []).filter((l) => l.date !== todayIso) });
  return milestones(state).filter((m, i) => m.done && !before[i].done).map((m) => m.label);
}
