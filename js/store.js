// Data zůstávají jen v tomto prohlížeči. Import prochází přísnou kontrolou.
import { DOCTOR_FIRST, PELVIC, PLATE_NO, RED_FLAGS, DAILY, toDate } from './safety.js';
import { AFTER } from './program.js';

const KEY = 'navrat.v1';
export const EMPTY = {
  v: 1, ready: false, birthDate: null, birthType: 'vaginal', healed: false, clearance: false,
  plateClearance: false, plateAsk: false, pregnant: false, redFlags: [], doctorFirst: [], plateNo: [], pelvic: [],
  displayMax: 20, sound: true, phase: 1, phaseStart: null, notice: null,
  daily: null, log: [], pelvicDone: {}, weights: [], lastBackup: null,
};

const ids = (list, v) => (Array.isArray(v) ? list.map((i) => i.id).filter((id) => v.includes(id)) : []);
const date = (v) => (typeof v === 'string' && toDate(v) ? v : null);
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : null);

/** Z libovolného vstupu složí platný stav; neznámé hodnoty zahodí. */
export function normalize(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  const s = structuredClone(EMPTY);
  for (const k of ['ready', 'healed', 'clearance', 'plateClearance', 'plateAsk', 'pregnant']) s[k] = raw[k] === true;
  s.sound = raw.sound !== false;
  s.birthDate = date(raw.birthDate);
  s.birthType = raw.birthType === 'vaginal' ? 'vaginal' : 'cesarean';
  s.redFlags = ids(RED_FLAGS, raw.redFlags);
  s.doctorFirst = ids(DOCTOR_FIRST, raw.doctorFirst);
  s.plateNo = ids(PLATE_NO, raw.plateNo);
  s.pelvic = ids(PELVIC, raw.pelvic);
  s.displayMax = raw.displayMax === 99 ? 99 : 20;
  s.phase = [1, 2, 3].includes(raw.phase) ? raw.phase : 1;
  s.phaseStart = date(raw.phaseStart);
  s.notice = ['watch', 'back', 'paused'].includes(raw.notice) ? raw.notice : null;
  s.lastBackup = date(raw.lastBackup);
  if (raw.daily && date(raw.daily.date)) s.daily = { date: raw.daily.date, answers: ids(DAILY, raw.daily.answers) };
  s.log = (Array.isArray(raw.log) ? raw.log : [])
    .filter((l) => l && ['plate', 'strength', 'walk', 'light'].includes(l.type) && date(l.date) && num(l.min, 1, 600))
    .map((l) => ({ type: l.type, date: l.date, min: Math.round(l.min), symptoms: ids(AFTER, l.symptoms) }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  for (const [d, n] of Object.entries(raw.pelvicDone ?? {})) if (date(d) && [1, 2, 3].includes(n)) s.pelvicDone[d] = n;
  s.weights = (Array.isArray(raw.weights) ? raw.weights : [])
    .filter((w) => w && date(w.date) && num(w.kg, 30, 250))
    .map((w) => ({ date: w.date, kg: w.kg, waist: num(w.waist, 40, 200) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!s.birthDate) s.ready = false;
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

export function wipe() {
  localStorage.removeItem(KEY);
}
