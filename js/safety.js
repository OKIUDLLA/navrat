// Čistá bezpečnostní logika. Nic odtud nesahá na DOM ani na úložiště.
// Zdroje a míra jistoty: docs/analyza.md

export const DAY = 86400000;
export const MIN_WEEKS = { vaginal: 6, cesarean: 12 };

/** Varovné příznaky. 155 = hned, lekar = ještě dnes. */
export const RED_FLAGS = [
  { id: 'chest', label: 'Bolest nebo tlak na hrudi, bušení srdce', urgency: '155' },
  { id: 'breath', label: 'Dušnost v klidu nebo vleže', urgency: '155' },
  { id: 'faint', label: 'Ztráta vědomí nebo mdloba', urgency: '155' },
  { id: 'neuro', label: 'Náhlá slabost, porucha řeči nebo rovnováhy', urgency: '155' },
  { id: 'bleeding', label: 'Silné krvácení: vložka prosákne za hodinu nebo dřív, velké sraženiny', urgency: '155' },
  { id: 'headache', label: 'Silná bolest hlavy, která nepřechází, nebo poruchy vidění', urgency: '155' },
  { id: 'swelling', label: 'Výrazný otok obličeje nebo rukou', urgency: '155' },
  { id: 'mind', label: 'Myšlenky, že ublížím sobě nebo miminku', urgency: '155' },
  { id: 'calf', label: 'Bolest, otok nebo zarudnutí lýtka či nohy', urgency: 'lekar' },
  { id: 'fever', label: 'Horečka 38 °C a víc nebo zimnice', urgency: 'lekar' },
  { id: 'abdomen', label: 'Silná bolest břicha, která neustupuje', urgency: 'lekar' },
  { id: 'wound', label: 'Rána po porodu nebo řezu rudne, hnisá nebo se rozestupuje', urgency: 'lekar' },
];

/** Stavy, kdy má i cvičení bez plošiny nejdřív posoudit lékař (doctorOk). Plošina u nich zůstává vypnutá vždy. */
export const DOCTOR_FIRST = [
  { id: 'heart', label: 'Nemoc srdce nebo poporodní kardiomyopatie' },
  { id: 'pressure', label: 'Vysoký tlak (nad 140/90), který není ustálený' },
  { id: 'kidney', label: 'Nemoc ledvin' },
  { id: 'clot', label: 'Trombóza nyní nebo v minulosti' },
  { id: 'anemia', label: 'Chudokrevnost, podvýživa nebo výrazné vyčerpání' },
  { id: 'eating', label: 'Porucha příjmu potravy' },
  { id: 'injury', label: 'Zlomenina nebo jiný vážnější úraz' },
  { id: 'balance', label: 'Opakované závratě, mdloby nebo potíže s rovnováhou' },
  { id: 'surgery', label: 'Čerstvá operace (kromě císařského řezu)' },
];

/** Stavy, kdy plošina zůstává vypnutá, cvičit bez ní ale lze. */
export const PLATE_NO = [
  { id: 'implant', label: 'Kardiostimulátor nebo jiný elektronický implantát' },
  { id: 'cancer', label: 'Nádorové onemocnění' },
  { id: 'osteoporosis', label: 'Osteoporóza' },
  { id: 'prosthesis', label: 'Protéza končetiny' },
  { id: 'stones', label: 'Ledvinové nebo žlučové kameny' },
  { id: 'eye', label: 'Potíže se sítnicí nebo operace oka' },
  { id: 'vertigo', label: 'Polohová závrať' },
  { id: 'epilepsy', label: 'Epilepsie' },
  { id: 'iud', label: 'Nitroděložní tělísko' },
  { id: 'spine', label: 'Výhřez ploténky nebo kýla' },
  { id: 'joint', label: 'Umělý kloub, šrouby nebo dlahy' },
  { id: 'treatment', label: 'Jiná nemoc, se kterou se teď léčím' },
];

/** U těchto položek stačí výslovný souhlas lékaře s vibracemi. */
export const PLATE_ASK = ['iud', 'spine', 'joint', 'treatment'];

/** Příznaky dna pánevního a břicha: plošina počká, vhodný je fyzioterapeut. */
export const PELVIC = [
  { id: 'leak', label: 'Unikání moči nebo stolice' },
  { id: 'heavy', label: 'Pocit tlaku, tíhy nebo vyklenutí v pochvě' },
  { id: 'dome', label: 'Břicho se při námaze uprostřed vyklenuje do stříšky' },
  { id: 'scar', label: 'Bolest jizvy, hráze nebo pánve' },
];

const labels = (list, ids) => list.filter((i) => ids.includes(i.id)).map((i) => i.label);

/** Datum YYYY-MM-DD na poledne místního času (odolné vůči letnímu času). */
export function toDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], 12);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
}

export function toIso(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);

export function weeksSince(birthIso, todayIso) {
  if (!toDate(birthIso) || !toDate(todayIso)) return null;
  return Math.floor(daysBetween(birthIso, todayIso) / 7);
}

/**
 * Co smí podle dlouhodobého stavu.
 * level: 'stop' necvičit | 'light' jen dech, pánevní dno, chůze
 *      | 'offplate' cvičit bez plošiny | 'plate' plošina povolena
 */
/** Známé rozsahy rychlosti: 20 podle návodu výrobce, 99 podle prodejců, 999 podle displeje majitele. */
export const DISPLAY_MAX = [20, 99, 999];

export function evaluate(profile, todayIso) {
  const p = {
    redFlags: [], doctorFirst: [], plateNo: [], pelvic: [], ...profile,
  };
  const weeks = weeksSince(p.birthDate, todayIso);
  const reasons = [];
  const result = (level) => ({ level, weeks, reasons });

  if (p.redFlags.length) {
    reasons.push(...labels(RED_FLAGS, p.redFlags));
    return result('stop');
  }
  if (p.pregnant) {
    reasons.push('Program není pro těhotenství. Plošinu v těhotenství nepoužívej.');
    return result('stop');
  }
  if (weeks === null || weeks < 0) {
    reasons.push('Chybí platné datum porodu.');
    return result('light');
  }

  const min = MIN_WEEKS[p.birthType] ?? MIN_WEEKS.cesarean;
  if (p.doctorFirst.length && !p.doctorOk) {
    reasons.push(...labels(DOCTOR_FIRST, p.doctorFirst).map((l) => `${l}: cvičení nejdřív prober s lékařem.`));
  }
  if (weeks < min) {
    reasons.push(`Od porodu uplynulo ${weeks} z ${min} týdnů, které program nechává na hojení.`);
  }
  if (!p.healed) reasons.push('Rána ještě není zhojená, nebo se krvácení po námaze zesiluje.');
  if (!p.clearance) reasons.push('Chybí souhlas lékaře nebo fyzioterapeuta s cvičením.');
  if (reasons.length) return result('light');

  const blocked = p.plateNo.filter((id) => !(PLATE_ASK.includes(id) && p.plateAsk));
  reasons.push(...labels(DOCTOR_FIRST, p.doctorFirst).map((l) => `${l}: bez plošiny.`));
  reasons.push(...labels(PLATE_NO, blocked).map((l) => `${l}: bez plošiny.`));
  reasons.push(...labels(PELVIC, p.pelvic).map((l) => `${l}: plošina počká, pomůže fyzioterapeut pánevního dna.`));
  if (!p.plateClearance) reasons.push('Vibrační plošina čeká na souhlas lékaře nebo fyzioterapeuta. Po pozastavení je potřeba nový.');
  // Bez jistého rozsahu by doporučený stupeň mohl znamenat plný výkon.
  if (!reasons.length && !DISPLAY_MAX.includes(p.displayMax)) reasons.push('Zatím není jasné, jaká je nejvyšší rychlost plošiny. Do té doby cvič bez ní.');
  return result(reasons.length ? 'offplate' : 'plate');
}

/** Data porodu blíž než 200 dní jsou týž porod, jen opravené datum. */
export const sameBirth = (a, b) => Boolean(a.birthDate && b.birthDate) && Math.abs(daysBetween(a.birthDate, b.birthDate)) < 200;

/** Pozdější porod i s jeho typem. U téhož porodu (oprava data nebo typu) platí delší hojení po řezu. */
function laterBirth(a, b) {
  const [x, y] = [a, b].filter((p) => p.birthDate).sort((p, q) => (p.birthDate < q.birthDate ? 1 : -1));
  if (!x) return {};
  const same = y && sameBirth(x, y);
  return { birthDate: x.birthDate, birthType: same && y.birthType === 'cesarean' ? 'cesarean' : x.birthType };
}

/** Ze dvou sad zdravotních odpovědí složí tu přísnější. Pro nedokončené úpravy a starší zálohu. */
export function stricter(a, b) {
  const out = { ...laterBirth(a, b), pregnant: Boolean(a.pregnant || b.pregnant) };
  for (const k of ['healed', 'clearance', 'plateClearance', 'plateAsk', 'doctorOk']) out[k] = Boolean(a[k] && b[k]);
  for (const [k, list] of [['doctorFirst', DOCTOR_FIRST], ['plateNo', PLATE_NO], ['pelvic', PELVIC]]) out[k] = list.map((i) => i.id).filter((id) => a[k].includes(id) || b[k].includes(id));
  return out;
}

/** Denní kontrola. Odpovědi se během dne nepřenášejí do dalšího dne. */
export const DAILY = [
  { id: 'exhausted', label: 'Jsem úplně vyčerpaná', effect: 'light' },
  { id: 'tired', label: 'Jsem unavená, spala jsem málo', effect: 'short' },
  { id: 'bleed', label: 'Menstruace nebo krvácení', effect: 'offplate' },
  { id: 'bleedmore', label: 'Po cvičení mi zesílilo krvácení', effect: 'light' },
  { id: 'pelvic', label: 'Únik moči nebo tlak v pánvi', effect: 'light' },
  { id: 'pain', label: 'Bolí mě jizva, pánev, záda nebo klouby', effect: 'light' },
  { id: 'dizzy', label: 'Točí se mi hlava, je mi špatně nebo jsem nemocná', effect: 'rest' },
];

/** Spojí dlouhodobý stav s dnešními odpověďmi; vždy vyhrává přísnější. */
export function dailyLevel(level, answers) {
  const effects = DAILY.filter((d) => answers.includes(d.id)).map((d) => d.effect);
  if (level === 'stop') return { level: 'stop', short: false };
  if (effects.includes('rest')) return { level: 'rest', short: false };
  if (level === 'light' || effects.includes('light')) return { level: 'light', short: false };
  const short = effects.includes('short');
  if (level === 'offplate' || effects.includes('offplate')) return { level: 'offplate', short };
  return { level: 'plate', short };
}

export const RECHECK_DAYS = 28;

/** Zdravotní odpovědi stárnou: těhotenství, tělísko nebo potíže se mohou změnit. Bez známého data se ptá hned. */
export const recheckDue = (state, todayIso) => !toDate(state.checked) || Math.abs(daysBetween(state.checked, todayIso)) >= RECHECK_DAYS;

export function urgencyOf(ids) {
  const hit = RED_FLAGS.filter((f) => ids.includes(f.id));
  if (!hit.length) return null;
  return hit.some((f) => f.urgency === '155') ? '155' : 'lekar';
}
