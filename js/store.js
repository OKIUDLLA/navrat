// Data zůstávají jen v tomto prohlížeči. Import prochází přísnou kontrolou.
import { DISPLAY_MAX, DOCTOR_FIRST, PELVIC, PLATE_NO, RED_FLAGS, DAILY, toDate } from './safety.js';
import { AFTER, FEEL } from './program.js';
import { EXERCISES, GEAR } from './exercises.js';

const KEY = 'navrat.v1';
const RESUME = 'navrat.session';
export const EMPTY = {
  v: 1, ready: false, birthDate: null, birthType: 'vaginal', healed: false, clearance: false,
  plateClearance: false, plateAsk: false, pregnant: false, redFlags: [], doctorFirst: [], doctorOk: false, plateNo: [], pelvic: [],
  displayMax: null, checked: null, setup: null, gear: null, loads: {}, sound: true, phase: 1, best: 1, phaseStart: null, notice: null,
  daily: null, undo: null, log: [], pelvicDone: {}, weights: [], lastBackup: null,
};

const ids = (list, v) => (Array.isArray(v) ? list.map((i) => i.id).filter((id) => v.includes(id)) : []);
const date = (v) => (typeof v === 'string' && toDate(v) ? v : null);
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null);

const notice = (v) => (['watch', 'back', 'paused', 'bleeding'].includes(v) ? v : null);

/** Z libovolného vstupu složí platný stav; neznámé hodnoty zahodí. */
export function normalize(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  const s = structuredClone(EMPTY);
  for (const k of ['ready', 'healed', 'clearance', 'plateClearance', 'plateAsk', 'doctorOk', 'pregnant']) s[k] = raw[k] === true;
  s.sound = raw.sound !== false;
  s.birthDate = date(raw.birthDate);
  s.birthType = raw.birthType === 'vaginal' ? 'vaginal' : 'cesarean';
  s.redFlags = ids(RED_FLAGS, raw.redFlags);
  s.doctorFirst = ids(DOCTOR_FIRST, raw.doctorFirst);
  s.plateNo = ids(PLATE_NO, raw.plateNo);
  s.pelvic = ids(PELVIC, raw.pelvic);
  s.displayMax = DISPLAY_MAX.includes(raw.displayMax) ? raw.displayMax : null;
  s.phase = [1, 2, 3].includes(raw.phase) ? raw.phase : 1;
  s.best = Math.max(s.phase, [1, 2, 3].includes(raw.best) ? raw.best : 1);
  s.phaseStart = date(raw.phaseStart);
  s.checked = date(raw.checked); // kdy naposledy potvrdila zdravotní odpovědi
  s.notice = notice(raw.notice);
  s.gear = Array.isArray(raw.gear) ? ids(GEAR, raw.gear) : null; // null = ještě se neptalo
  s.lastBackup = date(raw.lastBackup);
  if (raw.daily && date(raw.daily.date)) s.daily = { date: raw.daily.date, answers: ids(DAILY, raw.daily.answers) };
  if (date(raw.undo?.date) && [1, 2, 3].includes(raw.undo.phase)) {
    s.undo = { date: raw.undo.date, phase: raw.undo.phase, phaseStart: date(raw.undo.phaseStart), plateClearance: raw.undo.plateClearance === true, healed: raw.undo.healed === true, notice: notice(raw.undo.notice) };
  }
  s.log = (Array.isArray(raw.log) ? raw.log : [])
    .filter((l) => l && ['plate', 'strength', 'walk', 'light', 'mobility'].includes(l.type) && date(l.date) && num(l.min, 1, 600))
    .map((l) => ({
      type: l.type, date: l.date, min: Math.round(l.min), symptoms: ids(AFTER, l.symptoms),
      ...(ids(AFTER, l.late).length && { late: ids(AFTER, l.late) }),
      ...(num(l.pct, 1, 60) && { pct: l.pct }),
      // Rozsah displeje, se kterým se cvičilo. Starší záznamy ho neměly; když není známý, bere se opatrně nejmenší.
      ...(l.type === 'plate' && num(l.pct, 1, 60) && { max: DISPLAY_MAX.includes(l.max) ? l.max : s.displayMax ?? Math.min(...DISPLAY_MAX) }),
      ...(l.type === 'plate' && num(l.done, 0, 10) !== null && { done: Math.round(l.done) }),
      ...(FEEL.some(([f]) => f === l.feel) && { feel: l.feel }),
      ...(l.open === true && { open: true }),
    }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const [id, n] of Object.entries(raw.loads ?? {})) if (EXERCISES[id]?.load && num(n, 0.5, 60)) s.loads[id] = n;
  for (const [d, n] of Object.entries(raw.pelvicDone ?? {})) if (date(d) && [1, 2, 3].includes(n)) s.pelvicDone[d] = n;
  s.weights = (Array.isArray(raw.weights) ? raw.weights : [])
    .filter((w) => w && date(w.date) && num(w.kg, 30, 250))
    .map((w) => ({ date: w.date, kg: w.kg, waist: num(w.waist, 40, 200) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!s.birthDate) s.ready = false;
  // Rozdělaný dotazník
  if (!s.ready && s.birthDate && date(raw.setup?.date) && [2, 3, 4, 5, 6, 7].includes(raw.setup.step)) s.setup = { step: raw.setup.step, date: raw.setup.date };
  return s;
}

export function load() {
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY))) ?? structuredClone(EMPTY);
  } catch {
    return structuredClone(EMPTY);
  }
}

/** Vrací false, když prohlížeč zápis odmítne (soukromý režim, plné úložiště). */
export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

const slot = (type, key) => `${type}|${key ?? ''}`;
function resumes(todayIso) {
  try {
    const r = JSON.parse(localStorage.getItem(RESUME));
    return r?.date === todayIso && r.items && typeof r.items === 'object' ? r.items : {};
  } catch { return {}; }
}

/** Rozdělané cvičení bez plošiny, aby šlo pokračovat i po zavření aplikace. Každá sestava zvlášť, krátké uvolnění nesmaže trénink. */
export function saveResume(r) {
  try { localStorage.setItem(RESUME, JSON.stringify({ date: r.date, items: { ...resumes(r.date), [slot(r.type, r.key)]: r } })); } catch { /* jen pohodlí, bez zápisu se obejde */ }
}

/** Platí jen dnes a jen pro tutéž sestavu (key = pořadí cviků). */
export function loadResume(todayIso, type, count, key = '') {
  const r = resumes(todayIso)[slot(type, key)];
  const ok = r?.count === count && type !== 'plate' && Number.isInteger(r.i) && r.i > 0 && r.i < count && num(r.ms, 0, 86400000) !== null;
  return ok ? { i: r.i, ms: r.ms } : null;
}

export function wipe() {
  localStorage.removeItem(RESUME);
  localStorage.removeItem(KEY);
}
