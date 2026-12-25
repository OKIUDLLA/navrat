import * as S from './safety.js';
import * as P from './program.js';
import { EXERCISES, GEAR, GROUPS, blockReason, figure } from './exercises.js';
import { NEEDS, SETS, build, setReason } from './workouts.js';
import { ARTICLES, TOPICS } from './content.js';
import { WEEKDAYS, ics } from './reminder.js';
import { calm, play, stop } from './motion.js';
import { FOODS, tipOf } from './tips.js';
import { EMPTY, load, loadResume, normalize, save, saveResume, wipe } from './store.js';
import { Countdown, keepAwake, signal, unlockSound } from './timer.js';

const root = document.getElementById('app');
const today = () => S.toIso(new Date());
let state = load();
let tab = 'dnes';
let view = null; // null = záložka; jinak {name, ...}
let session = null;
let saveFailed = false;

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const czDate = (iso) => S.toDate(iso).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });
const plural = (n, one, few, many) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
const mins = (n) => plural(n, 'minuta', 'minuty', 'minut');
const kg = (n, digits = 1) => n.toLocaleString('cs-CZ', { maximumFractionDigits: digits });

function commit(patch) {
  state = { ...state, ...patch };
  saveFailed = !save(state);
}

const checks = (list, chosen, name) => `<div class="checks">${list.map((i) => `
  <label class="check"><input type="checkbox" name="${name}" value="${i.id}" ${chosen.includes(i.id) ? 'checked' : ''}><span>${i.label}</span></label>`).join('')}</div>`;
const radios = (name, value, options, label) => `<div class="checks" role="radiogroup" aria-label="${label}">${options.map(([v, l]) => `
  <label class="check"><input type="radio" name="${name}" value="${v}" ${String(value) === String(v) ? 'checked' : ''} required><span>${l}</span></label>`).join('')}</div>`;
const picked = (form, name) => new FormData(form).getAll(name);

/* ---------- Úvodní dotazník ---------- */

const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
/** Ikona na ploše má na iPhonu vlastní úložiště, proto se přidává před dotazníkem. */
const installHint = () => (standalone ? '' : `<div class="note"><p><b>Nejdřív si aplikaci přidej na plochu.</b> ${ios
    ? `Pokud ses sem dostala z odkazu ve zprávě, otevři stránku nejdřív v Safari. Potom:</p>
    <ol><li>Klepni na Sdílet, čtvereček se šipkou nahoru. Když ho nevidíš, otevři nejdřív nabídku v řádku s adresou.</li>
    <li>Sjeď dolů a vyber Přidat na plochu. Když tam není, klepni úplně dole na Upravit akce a přidej ji.</li>
    <li>Volbu Otevřít jako webovou aplikaci nech zapnutou a klepni na Přidat.</li>
    <li>Otevři aplikaci z nové ikony a otázky vyplň až tam. Odsud se odpovědi nepřenesou.</li></ol>`
    : 'V Chromu otevři nabídku ⋮ a vyber Přidat na plochu nebo Instalovat aplikaci. Potom ji otevři z nové ikony.</p>'}</div>`);

const STEPS = [
  {
    title: 'Vítej zpátky u sebe',
    body: () => `<p>Projdeme pár otázek. Podle odpovědí aplikace pozná, jestli už smíš na plošinu, nebo zatím cvičit bez ní.</p>
      <p>Zabere to asi tři minuty a můžeš kdykoli přestat, odpovědi se ukládají po každém kroku. Zůstanou jen v tomto telefonu. Aplikace nenahrazuje lékaře ani fyzioterapeuta.</p>${installHint()}`,
    read: () => ({}),
  },
  {
    title: 'Kdy a jak se miminko narodilo?',
    body: (d) => `<label class="field">Datum porodu<input type="date" name="birthDate" required max="${today()}" value="${esc(d.birthDate ?? '')}"></label>
      ${radios('birthType', d.birthDate ? d.birthType : '', [['vaginal', 'Vaginální porod'], ['cesarean', 'Císařský řez']], 'Typ porodu')}
      <label class="check"><input type="checkbox" name="pregnant" ${d.pregnant ? 'checked' : ''}><span>Jsem znovu těhotná, nebo to nemůžu vyloučit</span></label>`,
    read: (f) => ({ birthDate: f.get('birthDate'), birthType: f.get('birthType'), pregnant: f.has('pregnant') }),
  },
  {
    title: 'Máš teď něco z toho?',
    body: (d) => `<p>Tyhle příznaky po porodu nečekají. Když nic nemáš, pokračuj dál.</p>${checks(S.RED_FLAGS, d.redFlags, 'redFlags')}`,
    read: (f) => ({ redFlags: f.getAll('redFlags') }),
  },
  {
    title: 'Hojení a souhlas',
    body: (d) => `<p>Zaškrtni jen to, co opravdu platí.</p><div class="checks">
      <label class="check"><input type="checkbox" name="healed" ${d.healed ? 'checked' : ''}><span>Ránu mám zhojenou, nebo jsem žádnou neměla, a krvácení po námaze nesílí</span></label>
      <label class="check"><input type="checkbox" name="clearance" ${d.clearance ? 'checked' : ''}><span>Lékař nebo fyzioterapeut souhlasí, že můžu cvičit</span></label>
      <label class="check"><input type="checkbox" name="plateClearance" ${d.plateClearance ? 'checked' : ''}><span>Ví i o vibrační plošině a souhlasí s ní (po pozastavení jen s novým souhlasem)</span></label></div>`,
    read: (f) => ({ healed: f.has('healed'), clearance: f.has('clearance'), plateClearance: f.has('plateClearance') }),
  },
  {
    title: 'Pánevní dno a břicho',
    body: (d) => `<p>Co se ti v posledních týdnech děje?</p>${checks(S.PELVIC, d.pelvic, 'pelvic')}`,
    read: (f) => ({ pelvic: f.getAll('pelvic') }),
  },
  {
    title: 'Zdraví, které má znát lékař',
    body: (d) => `<p>U těchto potíží má cvičení nejdřív posoudit lékař. Plošina u nich zůstane vypnutá.</p>${checks(S.DOCTOR_FIRST, d.doctorFirst, 'doctorFirst')}
      <label class="check"><input type="checkbox" name="doctorOk" ${d.doctorOk ? 'checked' : ''}><span>Lékař o všem, co jsem zaškrtla, ví a cvičení mi povolil</span></label>`,
    read: (f) => ({ doctorFirst: f.getAll('doctorFirst'), doctorOk: f.has('doctorOk') && f.has('doctorFirst') }),
  },
  {
    title: 'Kdy plošinu vynechat',
    body: (d) => `<p>U těchto stavů zůstane plošina vypnutá. Cvičit bez ní můžeš, jen když o nich ví lékař, který ti cvičení povolil.</p>${checks(S.PLATE_NO, d.plateNo, 'plateNo')}
      <label class="check"><input type="checkbox" name="plateAsk" ${d.plateAsk ? 'checked' : ''}><span>Tělísko, ploténka, kýla, umělý kloub, šrouby nebo jiná léčba: lékař mi vibrace výslovně povolil u všeho z toho, co jsem zaškrtla</span></label>`,
    read: (f) => ({ plateNo: f.getAll('plateNo'), plateAsk: f.has('plateAsk') }),
  },
  {
    title: 'Jaké nejvyšší číslo rychlosti plošina ukáže?',
    body: (d) => `<p>Zkus to na prázdné plošině, nestoupej na ni. V ručním režimu (MA) ji spusť a přidávej rychlost, dokud číslo v okénku SPEED roste. Okénko TIME ukazuje čas, to nevybírej.</p>
      ${radios('displayMax', d.displayMax ?? (state.ready ? 0 : ''), [[20, '20'], [99, '99'], [999, '999, opravdu jsem ho viděla v okénku SPEED'], [0, 'Ještě nevím, nebo ukazuje něco jiného']], 'Nejvyšší rychlost')}
      <p class="small">Když si nejsi jistá, vyber poslední možnost. Budeš cvičit bez plošiny a číslo doplníš později.</p>`,
    read: (f) => ({ displayMax: +f.get('displayMax') || null }),
  },
];

/** Uvítání patří jen k prvnímu vyplnění, při úpravě odpovědí se začíná rovnou otázkou. */
const firstStep = () => (state.ready ? 1 : 0);

function screenSetup() {
  const st = STEPS[view.step];
  const n = view.step + 1 - firstStep();
  const of = STEPS.length - firstStep();
  return `<form class="page setup" data-form="setup">
    <progress max="${of}" value="${n}" aria-label="Krok ${n} z ${of}"></progress>
    <h1>${st.title}</h1>${st.body(view.draft)}
    <div class="row">${view.step || state.ready ? '<button type="button" class="quiet" data-act="setup-back">Zpět</button>' : ''}
    <button class="main">${view.step === STEPS.length - 1 ? 'Uložit a zobrazit výsledek' : 'Pokračovat'}</button></div>
    ${state.ready ? '' : '<button type="button" class="quiet" data-act="browse">Prohlédnout si cviky a vyzkoušet zvuk</button>'}
    ${state.ready || view.step ? '' : `<section class="restore"><p>Máš zálohu z jiného telefonu?</p>${importField}<p class="error" role="alert"></p></section>`}</form>`;
}

/** Rozdělaný dotazník pokračuje, kde skončil. Další den se znovu zeptá na varovné příznaky. */
function setupView() {
  const s = state.setup;
  const step = !s ? 0 : s.date === today() ? s.step : Math.min(s.step, 2);
  return { name: 'setup', step, draft: structuredClone(state) };
}

/** Rozepsané odpovědi kroku přežijí odskok jinam. */
const keepDraft = () => Object.assign(view.draft, STEPS[view.step].read(new FormData(root.querySelector('form'))));

const screenBrowse = () => screenMoves()
  .replace('</h1>', '</h1><p class="note">Zatím jen na prohlížení. Cvičit začni, až dokončíš otázky, aplikace pak vybere, co je pro tebe bezpečné.</p><button class="quiet" data-act="sound-test">Vyzkoušet zvuk</button>')
  .replace(/<\/div>$/, '<button class="main stay" data-act="close">Zpět k otázkám</button></div>');

/** Úprava jediné odpovědi. Termín celé zdravotní kontroly se tím neposouvá, na ostatní se neptala. */
const CONSENT = STEPS.findIndex((x) => x.title === 'Hojení a souhlas');
const DOCTOR = STEPS.findIndex((x) => x.title === 'Zdraví, které má znát lékař');
const SPEED = STEPS.length - 1;
const screenOne = () => `<form class="page setup" data-form="one"><h1>${STEPS[view.step].title}</h1>${STEPS[view.step].body(state)}
  <div class="row"><button type="button" class="quiet" data-act="close">Zpět</button><button class="main">Uložit</button></div></form>`;

function openSetup() {
  go('setup', { step: firstStep(), draft: { ...state, redFlags: [] }, from: state });
}

/** Úprava se uloží až celá. Co proti původním odpovědím zpřísňuje, platí hned; odškrtnutý omyl se zase zruší. */
function tighten() {
  const { from, draft } = view;
  const next = S.stricter(from, draft.birthDate > today() ? { ...draft, birthDate: from.birthDate } : draft);
  const changed = JSON.stringify(next) !== JSON.stringify(S.stricter(from, from));
  // Novější porod hned přepne na hojení. Fázi smaže až potvrzení, překlep v datu by ji jinak vzal natrvalo.
  commit({ ...next, checked: next.birthDate === from.birthDate ? from.checked : null, undo: changed ? null : from.undo });
}

/* ---------- Dnes ---------- */

const LEVEL_TEXT = {
  light: ['Zatím hojení', 'Dech, pánevní dno a krátké procházky. Plošina počká.'],
  offplate: ['Cvičíš bez plošiny', 'Posilování a chůze ano, plošina zůstává vypnutá.'],
  plate: ['Plošina je povolená', 'Nejvýš třikrát týdně, nikdy dva dny po sobě.'],
};
const NOTICE = {
  watch: 'Po posledním cvičení se objevily potíže. Uber, a když se vrátí, ozvi se fyzioterapeutovi.',
  back: 'Potíže se opakovaly, proto se program vrátil o fázi zpět. Prober je s lékařem nebo fyzioterapeutem.',
  bleeding: 'Po cvičení zesílilo krvácení, proto je teď jen klidný režim. Zavolej gynekologovi. Až to bude v pořádku, změň zdravotní odpovědi. Když se potíže opakovaly, program se vrátil o fázi zpět nebo pozastavil plošinu. Tu znovu povol, až ji schválí lékař nebo fyzioterapeut.',
  paused: 'Potíže se opakovaly. Prober je s lékařem nebo fyzioterapeutem. Plošina zůstává vypnutá, dokud ji po těchto potížích neschválí.',
};
const PLAN_TITLE = { plate: 'Plošina', strength: 'Posilování', walk: 'Procházka a pánevní dno', mobility: 'Uvolnění', light: 'Klidný režim' };

function stopScreen(ids) {
  const urgent = S.urgencyOf(ids) === '155';
  const items = S.RED_FLAGS.filter((f) => ids.includes(f.id));
  return `<div class="page stop"><h1>${urgent ? 'Necvič a volej 155' : 'Necvič a ještě dnes volej lékaře'}</h1>
    <ul>${items.map((i) => `<li>${i.label}</li>`).join('')}</ul>
    <p>${urgent ? 'Řekni, že jsi po porodu, a uveď kdy. Nezůstávej sama a neřiď auto.' : 'Zavolej gynekologovi, porodnici nebo praktikovi. Když se nedovoláš, jeď na pohotovost.'}</p>
    ${urgent ? '' : '<p>Volej 155, když se přidá dušnost, bolest na hrudi, mdloba nebo zmatenost, nebo když se to rychle zhoršuje.</p>'}
    <a class="main ${urgent ? 'danger' : 'plain'}" href="tel:155">Volat 155</a>
    ${ids.includes('mind') ? '<a class="main plain" href="tel:116123">Linka první psychické pomoci 116 123</a>' : ''}
    <button class="quiet" data-act="setup">Lékař mě zkontroloval, projít otázky znovu</button></div>`;
}

function screenToday() {
  const t = today();
  const ev = S.evaluate(state, t);
  if (ev.level === 'stop') {
    if (state.redFlags.length) return stopScreen(state.redFlags);
    return `<div class="page"><h1>Teď ne</h1><p>${ev.reasons[0]}</p><button class="quiet" data-act="setup">Změnit odpovědi</button></div>`;
  }
  const open = !session && state.log.find((l) => l.open);
  if (open) return screenAfter(open.type === 'plate' ? 'Minulé cvičení na plošině se přerušilo. ' : 'Minulé cvičení ještě není uzavřené. ', open.type);
  if (ev.level !== 'light' && !state.phaseStart) commit({ phaseStart: t });
  const phase = ev.level === 'light' ? 0 : state.phase;
  const head = `<header class="hero"><p>${plural(ev.weeks, 'týden', 'týdny', 'týdnů')} od porodu</p>
    <h1>${P.PHASES[phase].name}</h1><p>${P.PHASES[phase].aim}</p></header>`;
  const daily = state.daily?.date === t ? state.daily.answers : null;
  const missing = missingCard(ev);
  // Dnešní odpověď umí plošinu vypnout, dlouhodobé povolení přitom platí dál.
  const off = ev.level === 'plate' && daily && S.dailyLevel(ev.level, daily).level !== 'plate';
  const [levelTitle, levelText] = off ? ['Dnes bez plošiny', 'Podle toho, jak ti dnes je, plošinu vynech. Jinak ji máš povolenou.'] : LEVEL_TEXT[ev.level];
  return `<div class="page">${head}
    ${state.notice ? `<p class="note">${NOTICE[state.notice]}${state.notice === 'paused' && state.phase === 1 ? ' Čtyři týdny ve fázi Návrat se počítají znovu.' : ''}</p>` : ''}
    ${missing}
    ${S.recheckDue(state, t) ? recheckCard() : daily ? planCard(ev, daily) : dailyForm()}
    ${advanceCard()}
    ${gearCard(ev)}
    <section class="tip"><h2>Tip na dnes</h2><p>${tipOf(t, phase, ev.level === 'plate')}</p></section>
    ${needs()}
    ${habits(t)}
    ${backupCard(t)}
    <section class="status"><h2>${levelTitle}</h2><p>${levelText}</p>
      ${ev.reasons.length && !missing ? `<ul>${ev.reasons.map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}
      ${state.displayMax ? '' : `<button class="quiet" data-act="one" data-step="${SPEED}">Doplnit rychlost plošiny</button>`}
      <button class="quiet" data-act="setup">Změnit zdravotní odpovědi</button></section></div>`;
}

/** Doba hojení už uplynula, ale něco ještě brání tréninku. Dřív se karta neukazuje, aby nepobízela. */
function missingCard(ev) {
  if (ev.level !== 'light' || !(ev.weeks >= (S.MIN_WEEKS[state.birthType] ?? S.MIN_WEEKS.cesarean))) return '';
  const ill = state.doctorFirst.length > 0 && !state.doctorOk;
  const bleeding = state.notice === 'bleeding'; // po zesíleném krvácení nestačí jedno zaškrtnutí
  return `<section class="card missing"><h2>Co ti chybí k tréninku</h2><ul>${ev.reasons.map((r) => `<li>${r}</li>`).join('')}</ul>
    <p>Do té doby máš klidný režim. Až se to změní, uprav odpověď a program se otevře.${ill ? ' Když ti lékař cvičení povolí, zaškrtni to u potíží a nemoc nech zapsanou.' : ''}</p>
    ${bleeding ? '<button class="main" data-act="setup">Krvácení je v pořádku, projít otázky znovu</button>'
    : state.healed && state.clearance ? '' : `<button class="main" data-act="one" data-step="${CONSENT}">Upravit hojení a souhlas</button>`}
    ${ill ? `<button class="quiet" data-act="one" data-step="${DOCTOR}">Upravit zdravotní potíže</button>` : ''}</section>`;
}

/** Jednou za čtyři týdny před cvičením. Odpovědi z dotazníku by jinak platily navždy. */
const recheckCard = () => `<section class="card"><h2>Změnilo se něco ve tvém zdraví?</h2><p>Od posledních otázek uběhl nějaký čas. Uprav odpovědi, když platí něco z tohohle:</p>
  <ul><li>Jsi znovu těhotná, nebo to nemůžeš vyloučit.</li><li>Máš nové tělísko, nemoc, úraz nebo operaci.</li><li>Potíže s pánevním dnem, břichem nebo jizvou začaly, nebo naopak přešly.</li></ul>
  ${state.pelvic.length ? `<p><b>Teď máš zapsáno:</b> ${S.PELVIC.filter((x) => state.pelvic.includes(x.id)).map((x) => x.label.toLowerCase()).join(', ')}. Když to trvá, objednej se k fyzioterapeutovi pánevního dna.</p>` : ''}
  <button class="main" data-act="same">Nic se nezměnilo</button><button class="quiet" data-act="setup">Upravit odpovědi</button>
  <button class="quiet alarm" data-act="red">Mám varovný příznak</button></section>`;

const dailyForm = () => `<form class="card" data-form="daily"><h2>Jak ti dnes je?</h2>
  <p>Když nic nezaškrtneš, znamená to, že je ti dobře.</p>${checks(S.DAILY, [], 'daily')}
  <button class="main">Ukázat dnešní cvičení</button>
  <button type="button" class="quiet alarm" data-act="red">Mám varovný příznak</button>
  <p class="small">Třeba bolest na hrudi, dušnost, silné krvácení, horečka, otok lýtka nebo silná bolest hlavy.</p></form>`;

function currentPlan() {
  const t = today();
  const d = S.dailyLevel(S.evaluate(state, t).level, state.daily?.date === t ? state.daily.answers : []);
  return P.plan(state, d.level, d.short, t);
}

/** Po dvou lehkých nebo těžkých posilováních poradí, jak dál. Činku zmíní, jen když ji dnešní sestava má. */
function feelTip(p) {
  if (p.type !== 'strength' || p.ease) return '';
  const weight = p.steps.some((s) => EXERCISES[s.ex]?.gear?.includes('weight'));
  if (P.tooHard(state, today())) return `<p>Poslední dvě posilování byla těžká. Uber u každého cviku dvě opakování${weight ? ' nebo vezmi lehčí činku' : ''}.</p>`;
  return P.canAdd(state, today()) ? `<p>Poslední dvě posilování byla lehká. Jestli chceš, přidej dvě opakování${weight ? ' nebo o kousek těžší činku' : ''}.</p>` : '';
}

function planCard(ev, answers) {
  const p = currentPlan();
  if (p.type === 'rest') {
    return `<section class="card"><h2>Dnes odpočívej</h2><p>Lehni si, napij se a najez. Když se to do zítřka nezlepší, zavolej lékaři.</p>
      <button class="quiet" data-act="recheck">Změnilo se to</button><button class="quiet alarm" data-act="red">Mám varovný příznak</button></section>`;
  }
  if (P.trainedToday(state.log, today())) {
    return `<section class="card finished"><svg class="tick" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M14 25l7 7 14-15"/></svg><h2>Dnes máš odcvičeno</h2>${freshNote()}<p>Sval sílí při odpočinku. Jestli máš chuť na víc, jdi se projít.</p>
      <button class="quiet alarm" data-act="red">Mám varovný příznak</button></section>`;
  }
  const done = state.log.some((l) => l.date === today() && l.type === p.type);
  const names = [...new Set(p.steps.filter((s) => s.ex).map((s) => EXERCISES[s.ex].name))];
  const resume = done ? null : savedStep(p);
  return `<section class="card plan">${figure(p.steps.find((s) => s.kind === 'plate')?.ex ?? p.steps.find((s) => s.ex && s.ex !== 'breath').ex)}
    <h2>${PLAN_TITLE[p.type]}</h2>
    <p class="facts">${mins(P.minutes(p.steps))}${p.dose ? `, z toho na plošině ${p.dose.sets}× 1 minuta na stupeň ${p.dose.level} z ${state.displayMax}` : p.variant === undefined ? '' : `, sestava ${'ABC'[p.variant]} ze tří`}</p>
    ${answers.includes('bleedmore') && state.notice !== 'bleeding' ? '<p class="note">Zesílené krvácení po cvičení prober s gynekologem. Dokud nepřejde, necvič naplno.</p>' : ''}
    ${p.ease ? `<p>${p.ease}</p>` : ''}${p.why ? `<p>${p.why}</p>` : ''}
    ${feelTip(p)}
    <p class="small">${names.join(', ')}</p>
    ${done ? '<p class="done">Dnes hotovo. Další kolo už není potřeba.</p>' : ''}
    ${resume ? `<button class="main" data-act="resume-saved">Pokračovat od kroku ${resume.i + 1} z ${p.steps.length}</button>` : ''}
    <button class="${done || resume ? 'quiet' : 'main'}" data-act="start">${done ? 'Zacvičit si znovu' : resume ? 'Začít od začátku' : 'Začít'}</button>
    <button class="quiet" data-act="recheck">Změnit, jak mi je</button>
    <button class="quiet alarm" data-act="red">Mám varovný příznak</button></section>`;
}

const stepsKey = (steps) => steps.map((s) => s.ex).join();
const savedStep = (p) => loadResume(today(), p.type, p.steps.length, stepsKey(p.steps));

const needs = () => `<section><h2>Co dnes potřebuješ?</h2><p>Krátké sestavy navíc, když máš chuť nebo jsi ztuhlá od nošení.</p>
  <div class="row">${NEEDS.map(([id, l]) => `<button class="chip ghosted" data-act="need" data-id="${id}">${l}</button>`).join('')}</div></section>`;

const freshNote = () => P.freshMilestones(state, today()).slice(-1).map((m) => `<p class="done medal">Nový milník: ${m}</p>`).join('');

/** Těžší fáze až po potvrzených zdravotních odpovědích a dnešní odpovědi, a ne v den potíží. */
const canAdvance = () => !S.recheckDue(state, today()) && state.daily?.date === today() && !['light', 'rest', 'stop'].includes(levelNow()) && P.advance(state, today()).ready;

function advanceCard() {
  if (!canAdvance()) return '';
  const next = P.PHASES[state.phase + 1];
  return `<section class="card next"><h2>Máš splněno na fázi ${next.name}</h2><p>${next.aim} ${P.tooHard(state, today()) ? 'Poslední dvě posilování byla těžká, klidně v téhle fázi ještě zůstaň.' : 'Nemusíš spěchat, zůstat můžeš, jak dlouho chceš.'}</p>
    <button class="main" data-act="advance">Přejít na fázi ${next.name}</button></section>`;
}

/** Data jsou jen v telefonu, proto se po osmi záznamech jednou měsíčně připomene záloha. */
function backupCard(t) {
  if (state.log.length < 8 || (state.lastBackup && S.daysBetween(state.lastBackup, t) < 30)) return '';
  return `<section><h2>Ulož si zálohu</h2><p>Pokrok je jen v tomto telefonu. Kdyby se ztratil, záloha ho vrátí.</p>
    <button class="chip" data-act="export">Uložit zálohu</button></section>`;
}

function habits(t) {
  const n = state.pelvicDone[t] ?? 0;
  const walked = state.log.filter((l) => l.date === t && l.type === 'walk').reduce((s, l) => s + l.min, 0);
  return `<section class="habits"><div><h2>Pánevní dno</h2><p>Dnes ${n} ze 3 krátkých tréninků</p>
      <div class="row"><button class="chip" data-act="pelvic" ${n >= 3 ? 'disabled' : ''}>Mám hotovo</button>
      ${n ? '<button class="chip ghosted" data-act="pelvic-undo">Vrátit</button>' : ''}<button class="chip ghosted" data-act="show" data-id="pelvic">Jak na to</button></div></div>
    <div><h2>Chůze</h2><p>Dnes ${mins(walked)}</p><div class="row">${[10, 15, 30].map((m) => `<button class="chip" data-act="walk" data-min="${m}">+${m} min</button>`).join('')}
      ${walked ? '<button class="chip ghosted" data-act="walk-undo">Vrátit</button>' : ''}</div></div></section>`;
}

function screenRed() {
  return `<form class="page" data-form="red"><h1>Co se děje?</h1>${checks(S.RED_FLAGS, [], 'red')}
    <button class="main danger">Co mám dělat</button><button type="button" class="quiet" data-act="close">Nic z toho, zpět</button></form>`;
}

/* ---------- Pohyblivé ukázky ---------- */

let demoOn = !calm(); // kdo má v telefonu omezený pohyb, pustí si ukázku klepnutím
const demo = (id) => `<button type="button" class="demo" data-act="demo" data-move="${id}">${figure(id)}<span>ukázka</span></button>`;
/** Spustí nebo zastaví ukázku na obrazovce. Při pozastaveném cvičení stojí, dokud o ni klepnutím neřekne (asked). */
function runDemo(asked = false) {
  const el = root.querySelector('.demo');
  const waits = session?.timer && el?.closest('[data-running="false"]');
  const on = Boolean(el?.getClientRects().length) && demoOn && (asked || !waits);
  if (el) {
    el.dataset.on = on;
    el.setAttribute('aria-label', `Ukázka pohybu, ${on ? 'zastavit' : 'přehrát'}`);
  }
  if (on) play(el.querySelector('svg'), el.dataset.move); else stop();
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => { demoOn = !e.matches; runDemo(); });

/* ---------- Průběh cvičení ---------- */

const wavePath = (() => {
  let d = 'M0 40';
  for (let x = 0; x < 800; x += 40) d += `Q${x + 10} 8 ${x + 20} 40T${x + 40} 40`;
  return d;
})();
const wave = `<div class="wave" aria-hidden="true"><svg viewBox="0 0 400 80" preserveAspectRatio="none"><path class="back" d="${wavePath}"/></svg>
  <div class="fill"><svg viewBox="0 0 400 80" preserveAspectRatio="none"><path d="${wavePath}"/></svg></div></div>`;

function startSession(from = { i: 0, ms: 0 }, p = currentPlan()) {
  forget('after');
  unlockSound();
  keepAwake(true);
  session = { type: p.type, day: today(), pct: p.dose?.pct, max: p.dose && state.displayMax, done: 0, steps: p.steps, i: from.i, timer: null, skipped: 0, stamp: Date.now() - from.ms, plateDone: 0, est: P.minutes(p.steps) };
  view = { name: 'session' };
  enterStep();
}

/** Zapamatuje si krok pro pozdější pokračování; 0 znamená začít znovu. */
const keepPlace = (i) => saveResume({ date: today(), type: session.type, count: session.steps.length, key: stepsKey(session.steps), i, ms: Date.now() - session.stamp });

function enterStep() {
  session.timer?.stop();
  session.timer = null;
  const s = session.steps[session.i];
  if (!s) return finishSession();
  if (s.kind === 'plate') countPlate();
  if (session.type !== 'plate') keepPlace(session.i);
  const lead = P.leadIn(s);
  session.lead = lead > 0;
  if (lead) {
    session.timer = new Countdown(lead, (left, done) => showTime(left, done), work);
    render();
    arrive('in');
    focusTitle();
    say(`${leadText(s)}: ${EXERCISES[s.ex].name}`);
    session.timer.start();
    return undefined;
  }
  work();
  arrive('in');
  return undefined;
}

const leadText = (s) => (s.side === 2 ? 'Vyměň stranu' : 'Připrav se');

function showTime(left, done) {
  const el = root.querySelector('.clock');
  if (el) el.textContent = fmt(left);
  root.querySelector('.fill')?.style.setProperty('width', `${done * 100}%`);
}

/** Samotný cvik, po přípravě nebo hned. */
function work() {
  session.timer?.stop();
  session.timer = null;
  session.lead = false;
  const s = session.steps[session.i];
  if (s.sec) {
    const { half } = EXERCISES[s.ex] ?? {};
    let halved = false;
    let lastBeep = null;
    let warned = false;
    session.timer = new Countdown(s.sec, (left, done) => {
      showTime(left, done);
      if (half && !halved && done >= 0.5) {
        halved = true;
        signal('work', state.sound);
        say(half);
        const sub = root.querySelector('.sub');
        if (sub) sub.textContent = half;
      }
      if (left <= 3 && left > 0 && left !== lastBeep) { lastBeep = left; signal('tick', state.sound); }
      if (left === 10 && s.sec >= 60 && !warned) { warned = true; say('Zbývá 10 vteřin'); }
    }, stepDone);
  }
  render();
  focusTitle();
  say(announce(s));
  if (s.sec) {
    signal(s.kind === 'rest' ? 'rest' : 'work', state.sound);
    session.timer.start();
  }
  return undefined;
}

/** První minutu zapíše už na jejím začátku, aby týdenní limit platil i po zavření aplikace. */
function countPlate() {
  session.plateDone += 1;
  if (session.plateDone > 1) return;
  session.entry = { type: 'plate', date: today(), min: 1, symptoms: [], pct: session.pct, max: session.max, done: 0, open: true };
  commit({ log: [...state.log, session.entry] });
}

/** Trvalá oblast mimo překreslovanou část, jinak odečítač automatickou změnu cviku neohlásí. */
function say(text) { document.getElementById('live').textContent = text; }

function announce(s) {
  if (!s.sec) return root.querySelector('h1').textContent;
  const name = EXERCISES[s.kind === 'rest' ? s.next : s.ex].name;
  const time = s.sec >= 60 ? mins(Math.round(s.sec / 60)) : `${s.sec} vteřin`;
  return s.kind === 'rest' ? `Pauza, zastav plošinu. Další bude ${name}.` : `${name}, ${time}${s.level ? `, stupeň ${s.level}` : ''}${s.side === 2 ? ', druhá strana' : ''}.`;
}

/** Dokončený krok se započítá i do denních návyků; přeskočený ne. */
function stepDone() {
  const s = session.steps[session.i];
  const t = session.day; // celé cvičení patří do jednoho dne, i když skončí po půlnoci
  if (s.kind === 'plate') {
    session.done += 1;
    const entry = { ...session.entry, done: session.done };
    commit({ log: state.log.map((l) => (l === session.entry ? entry : l)) });
    session.entry = entry;
  }
  if (s.ex === 'pelvic') commit({ pelvicDone: { ...state.pelvicDone, [t]: Math.min(3, (state.pelvicDone[t] ?? 0) + 1) } });
  if (s.ex === 'walk' && session.type === 'light') commit({ log: [...state.log, { type: 'walk', date: t, min: s.sec / 60, symptoms: [] }] });
  nextStep();
}

function nextStep() {
  session.i += 1;
  enterStep();
}

function finishSession() {
  session.timer?.pause();
  const left = (session.skipped + (session.timer?.left ?? 0)) / 60000;
  keepAwake(false);
  const elapsed = Math.round((Date.now() - session.stamp) / 60000);
  // Nejvýš tolik, kolik trvají kroky, na které došlo, bez přeskočeného zbytku odpočtu. Přerušení se za cvičení nepočítá.
  session.min = Math.max(1, Math.min(elapsed, session.est, Math.round(P.minutes(session.steps.slice(0, session.i + 1)) - left)));
  // Zapíše se hned, aby trénink nezmizel, když aplikaci zavře dřív, než odpoví. Plošina už zapsaná je.
  if (session.type !== 'plate' && !session.entry) {
    session.entry = { type: session.type, date: session.day, min: session.min, symptoms: [], open: true };
    commit({ log: [...state.log, session.entry] });
    keepPlace(0);
  }
  say('');
  go('after');
}

/** Série a naposledy použitá váha. */
const series = (s) => [...(s.sets > 1 ? [`série ${s.set} z ${s.sets}`] : []), ...(state.loads[s.ex] ? [`naposledy ${kg(state.loads[s.ex], 2)} kg`] : [])];

function screenSession() {
  const s = session.steps[session.i];
  const foot = (main) => `<div class="row">${main}</div><button class="quiet end" data-act="end">Ukončit cvičení</button>`;
  const top = `<progress max="${session.steps.length}" value="${session.i + 1}" aria-label="Krok ${session.i + 1} z ${session.steps.length}"></progress>`;
  if (s.kind === 'setup') {
    return `<div class="session"><div class="top">${top}</div><h1>Připrav plošinu</h1><ul class="prep">
      <li>Miminko je v postýlce, mimo dosah. Děti a zvířata jsou stranou.</li>
      <li>Na dosah ruky máš pevnou opěrku a židli.</li>
      <li>Máš pevné boty nebo bosé nohy, ne ponožky. Necvič hned po jídle a pití.</li>
      <li>Zapni plošinu, tlačítkem MODE zvol na displeji MA.</li>
      <li>Rychlost v okénku SPEED nastavíš po spuštění na stupeň <strong>${s.level}</strong> z ${state.displayMax}. Víc dnes ne.</li>
      ${state.log.some((l) => l.type === 'plate' && l.max === state.displayMax) ? '' : `<li><b>Poprvé ji zkus naprázdno.</b> Spusť ji na stupni ${s.level}, nestoupej na ni a pak ji zastav. Má se kývat pomalu a mírně. Když kmitá rychle, cvičení ukonči a oprav nejvyšší rychlost ve zdravotních odpovědích.</li>`}
      ${'wakeLock' in navigator ? '' : '<li>Displej ti může během cvičení zhasnout a čas se zastaví. V nastavení telefonu prodluž dobu do uzamčení.</li>'}
      <li>Kolena pokrčená, chodidla blízko u sebe.</li></ul>
      ${foot('<button class="main" data-act="next">Mám připraveno</button>')}</div>`;
  }
  if (s.kind === 'go') {
    return `<div class="session"><div class="top">${top}</div>${demo(s.next)}<h1>Stoupni si a spusť plošinu</h1><p>Začínáš cvikem ${EXERCISES[s.next].name}. Rychlost přidej postupně na stupeň ${s.level}.</p><p>Minuta začne běžet, až klepneš.</p>
      ${foot('<button class="main" data-act="next">Plošina běží, začít minutu</button>')}</div>`;
  }
  if (s.kind === 'off') {
    return `<div class="session"><div class="top">${top}</div><h1>Vypni plošinu</h1><p>Slez pomalu, přidržuj se. Chvíli stůj na zemi, může tě brnět v nohou.</p><p>Plošinu odpoj ze zásuvky.</p>
      ${foot('<button class="main" data-act="next">Je vypnutá</button>')}</div>`;
  }
  if (session.lead) {
    const e = EXERCISES[s.ex];
    return `<div class="session" data-running="${view.paused ? 'false' : 'true'}"><div class="top">${top}</div>${demo(s.ex)}<h1>${e.name}</h1><p class="sub">${leadText(s)}</p>
      <div class="clock" role="timer">${fmt(Math.ceil(session.timer.left / 1000))}</div>${wave}<ul class="tips">${e.steps.map((x) => `<li>${x}</li>`).join('')}</ul><p class="avoid">${e.avoid}</p>
      ${foot(`<button class="main" data-act="pause">${view.paused ? 'Pokračovat' : 'Pozastavit'}</button><button class="quiet" data-act="work">Začít hned</button>`)}</div>`;
  }
  const rest = s.kind === 'rest';
  const paused = view.paused;
  const ex = EXERCISES[rest ? s.next : s.ex];
  let title = ex.name;
  let sub = '';
  if (rest) {
    title = 'Pauza, zastav plošinu';
    sub = `Další bude ${ex.name}. ${s.next === 'seated' ? `Slez a sedni si na židli před plošinou. Polož nohy na desku a pak ji spusť na stupeň\u00a0${s.level}. Když nestíháš, přidej 30 vteřin.`
      : `Před koncem pauzy si nejdřív stoupni na desku, pak plošinu spusť a zkontroluj stupeň\u00a0${s.level}.`}`;
  } else if (s.kind === 'plate') sub = `${s.n}. minuta z ${s.of}, stupeň ${s.level} z ${state.displayMax}`;
  else if (s.ex === 'pelvic') sub = '10 dlouhých stahů, potom 10 rychlých';
  else if (s.kind === 'reps') sub = [`${s.reps} opakování${ex.sides ? ' na každou stranu' : ''}`, ...series(s)].join(', ');
  else sub = [...(s.side ? [s.side === 1 ? 'první strana' : 'druhá strana'] : []), ...series(s)].join(', ');
  if (ex.half && s.sec && session.timer?.left <= s.sec * 500) sub = ex.half;
  const timer = s.sec ? `<div class="clock" role="timer">${fmt(Math.ceil((session.timer?.left ?? s.sec * 1000) / 1000))}</div>${wave}` : `<div class="clock">${s.reps}×</div>`;
  return `<div class="session ${s.kind}" data-running="${paused ? 'false' : 'true'}"><div class="top">${top}</div>${demo(rest ? s.next : s.ex)}
    <h1>${title}</h1><p class="sub">${sub}</p>${timer}
    <ul class="tips">${ex.steps.map((x) => `<li>${x}</li>`).join('')}</ul><p class="avoid">${ex.avoid}</p>
    ${foot(s.sec ? `<button class="main" data-act="pause">${paused ? 'Pokračovat' : 'Pozastavit'}</button>${rest ? '<button class="quiet" data-act="more">Přidat 30 vteřin</button>' : `<button class="quiet" data-act="next">${s.kind === 'plate' ? 'Zkrátit minutu' : 'Další'}</button>`}` : '<button class="main" data-act="done">Hotovo</button>')}</div>`;
}

function togglePause(force) {
  const t = session?.timer;
  if (!t || view?.name !== 'session') return;
  if (t.running) t.pause(); else if (!force) t.start();
  const el = root.querySelector('.session');
  el.dataset.running = t.running;
  el.querySelector('[data-act=pause]').textContent = t.running ? 'Pozastavit' : 'Pokračovat';
  if (t.running) keepAwake(true); // zámek displeje mohl zmizet při odchodu z aplikace
  runDemo();
}

const screenEnd = () => `<div class="session"><h1>Ukončit cvičení?</h1>${session.steps.some((s) => s.kind === 'plate') ? '<p>Nejdřív zastav plošinu a pomalu slez. Přidržuj se, může tě brnět v nohou. Pak ji vypni a odpoj ze zásuvky.</p>' : ''}
  <button class="main" data-act="end-ok">Ukončit a uložit</button><button class="quiet" data-act="resume">Pokračovat ve cvičení</button>
  ${session.type === 'plate' ? '' : `<button class="quiet" data-act="leave">${session.i > 0 ? 'Odejít a dokončit později dnes' : 'Odejít bez uložení'}</button>`}
  <button class="quiet alarm" data-act="red">Mám varovný příznak</button></div>`;

/** Cviky se závažím, na které v tomto tréninku došlo. */
const usedLoads = () => [...new Set((session?.steps ?? []).slice(0, session?.i).map((s) => s.ex).filter((id) => EXERCISES[id]?.load))];

const screenAfter = (intro = '', type = session?.type) => `<form class="page" data-form="after"><h1>Jak se cítíš po cvičení?</h1>
  <p>${intro}Zaškrtni, co se objevilo během cvičení nebo hned po něm. Podle toho se upraví další tréninky.</p>
  <p>Mírně namožené svaly na nohou nebo zadku jsou běžné, ty nezaškrtávej. Bolest kloubů, zad, pánve, břicha nebo jizvy ano.</p>${checks(P.AFTER, [], 'after')}
  ${type === 'strength' ? `<h2 id="feel">Jaké to bylo?</h2><div class="checks" role="radiogroup" aria-labelledby="feel">${P.FEEL.map(([v, l]) => `
    <label class="check"><input type="radio" name="feel" value="${v}"><span>${l}</span></label>`).join('')}</div>` : ''}
  ${usedLoads().map((id) => `<label class="field">${EXERCISES[id].name}, váha v kg<input name="load-${id}" type="text" inputmode="decimal" autocomplete="off" value="${state.loads[id] ? kg(state.loads[id], 2) : ''}"></label>`).join('')}
  <p class="error" role="alert"></p>
  <button class="main">Uložit</button><button type="button" class="quiet alarm" data-act="red">Mám varovný příznak</button></form>`;

/** Zapíše trénink a uzavře ho. Krátce přerušený se uloží taky, jen s menším časem. */
function logSession(symptoms, feel = null) {
  if (!session) {
    // Aplikace se zavřela dřív, než odpověděla: potíže se doplní k už zapsanému tréninku.
    const open = state.log.find((l) => l.open);
    if (open) session = { type: open.type, pct: open.pct, max: open.max, done: open.done, min: open.min, plateDone: 1, entry: open };
    else return;
  }
  const { type, day, min, plateDone, pct, max, done, entry: early } = session;
  if (type !== 'plate' && session.steps) keepPlace(0);
  session = null;
  if (type === 'plate' && !plateDone && !symptoms.length) return;
  const entry = { type, date: early?.date ?? day, min: min ?? 1, symptoms, ...(pct && { pct, max }), ...(type === 'plate' && done !== undefined && { done }), ...(feel && { feel }) };
  // Klidné cvičení bez potíží nic nehodnotí, ranní odpověď jde po něm pořád opravit.
  const undo = ['light', 'mobility'].includes(type) && !symptoms.length ? state.undo : null;
  const next = { ...state, undo, log: [...state.log.filter((l) => l !== early), entry] };
  commit(P.afterFeedback(next, today()));
}

/* ---------- Cviky, Pokrok, Info ---------- */

let libGroup = 'sets';
let libNeed = null;

/** Dnešní úroveň; bez dnešní kontroly platí dlouhodobý stav. */
function levelNow() {
  const t = today();
  return S.dailyLevel(S.evaluate(state, t).level, state.daily?.date === t ? state.daily.answers : []).level;
}

/** Proč cvik teď není na řadě. Před dotazníkem se nic nehodnotí. */
const locked = (id) => (state.ready ? blockReason(id, state, levelNow()) : null);

/** Sestava s dnešními povolenými cviky a důvodem, proč případně nejde. */
function setPlan(set) {
  const level = levelNow();
  const d = S.dailyLevel(S.evaluate(state, today()).level, state.daily?.date === today() ? state.daily.answers : []);
  const asked = state.daily?.date === today();
  const eased = set.type === 'strength' ? { ...state, phase: P.strengthPhase(state, today()) } : state;
  const milder = blockReason(set.key, eased, level) && !blockReason(set.key, { ...state, phase: P.phaseNow(state, today()) }, level);
  const steps = build(set.steps, eased, level, set.type === 'strength' && (d.short || P.easeReason(state.log, today()) !== null));
  const why = (S.recheckDue(state, today()) ? 'Nejdřív na obrazovce Dnes potvrď zdravotní odpovědi.' : null) ?? (milder ? 'Po dlouhé pauze nejdřív tři mírnější posilování.' : null) ?? setReason(set, eased, level, P.strengthRestReason(state.log, level, today())) ?? (asked ? null : 'Nejdřív na obrazovce Dnes odpověz, jak ti je.');
  return { type: set.type, steps, why, later: why !== null && asked };
}

function setList() {
  const list = SETS.filter((s) => !libNeed || s.needs.includes(libNeed));
  return `<div class="filter" role="group" aria-label="Co potřebuješ">${[[null, 'Všechno'], ...NEEDS].map(([id, l]) => `
    <button class="chip ${id === libNeed ? '' : 'ghosted'}" data-act="need" data-id="${id ?? ''}" aria-pressed="${id === libNeed}">${l}</button>`).join('')}</div>
    <div class="sets">${list.map((s) => { const p = setPlan(s); return `<button data-act="set" data-id="${s.id}">${figure(s.key)}<span><b>${s.name}</b>${s.about}
      <small>${p.steps.length ? `${mins(P.minutes(p.steps))}, ` : ''}${s.type === 'strength' ? 'posilování' : 'uvolnění'}${p.later ? '. Teď ne' : ''}</small></span></button>`; }).join('')}</div>`;
}

function screenSet() {
  const set = SETS.find((s) => s.id === view.id);
  const p = setPlan(set);
  const saved = p.why ? null : savedStep(p);
  const rows = [...new Set(p.steps.map((s) => s.ex))].map((id) => {
    const sets = p.steps.find((s) => s.ex === id).sets;
    return `<button data-act="show" data-id="${id}">${figure(id)}<span>${EXERCISES[id].name}</span><small>${sets > 1 ? `${sets}× ` : ''}${doseText({ ...EXERCISES[id], do: [p.steps.find((s) => s.ex === id).kind, p.steps.find((s) => s.ex === id).sec ?? p.steps.find((s) => s.ex === id).reps] })}</small></button>`;
  });
  return `<div class="page"><h1>${set.name}</h1><p>${set.about}</p>
    ${p.steps.length ? `<p class="facts">${mins(P.minutes(p.steps))}, ${set.type === 'strength' ? 'počítá se místo dnešního tréninku' : 'jemné uvolnění navíc'}</p>` : ''}
    ${p.why ? `<p class="note"><b>Teď ne.</b> ${p.why}</p>` : `${saved ? `<button class="main" data-act="set-resume" data-id="${set.id}">Pokračovat od kroku ${saved.i + 1} z ${p.steps.length}</button>` : ''}
      <button class="${saved ? 'quiet' : 'main'}" data-act="set-start" data-id="${set.id}">${saved ? 'Začít od začátku' : 'Začít'}</button>`}
    <section class="moves">${rows.join('')}</section><button class="quiet" data-act="close">Zpět</button></div>`;
}

function screenMoves() {
  if (!state.ready && libGroup === 'sets') libGroup = 'all';
  const shown = GROUPS.filter(([g]) => libGroup === 'all' || g === libGroup);
  const group = ([g, title]) => `<section><h2>${title}</h2>${g === 'plate' ? '<p>Jen když ti ji aplikace na obrazovce Dnes povolí.</p>' : ''}<div class="moves">${
    Object.entries(EXERCISES).filter(([, e]) => e.group === g).map(([id, e]) => `
    <button data-act="show" data-id="${id}">${figure(id)}<span>${e.name}</span>${locked(id) ? '<small>Teď ne</small>' : ''}</button>`).join('')}</div></section>`;
  return `<div class="page"><h1>Cvičení</h1><div class="filter" role="group" aria-label="Skupina cviků">${[...(state.ready ? [['sets', 'Sestavy']] : []), ['all', 'Všechny cviky'], ...GROUPS].map(([g, l]) => `
    <button class="chip ${g === libGroup ? '' : 'ghosted'}" data-act="lib" data-id="${g}" aria-pressed="${g === libGroup}">${l}</button>`).join('')}</div>${libGroup === 'sets' ? setList() : shown.map(group).join('')}</div>`;
}

/** Vybraný filtr zůstane v posuvném pruhu vidět. */
function showFilter() {
  for (const bar of root.querySelectorAll('.filter')) {
    const on = bar.querySelector('[aria-pressed=true]');
    if (on) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  }
}

const doseText = (e) => (e.do[0] === 'time' ? (e.do[1] < 60 ? `${e.do[1]} vteřin` : mins(Math.round(e.do[1] / 60))) : `${e.do[1]} opakování`) + (e.sides ? ' na každou stranu' : '');

function screenMove() {
  const e = EXERCISES[view.id];
  const why = locked(view.id);
  const other = (id, label) => (id ? `<button class="chip ghosted" data-act="show" data-id="${id}">${label}: ${EXERCISES[id].name}</button>` : '');
  return `<div class="page move">${demo(view.id)}<h1>${e.name}</h1>
    ${why ? `<p class="note"><b>Teď ne.</b> ${why}</p>` : ''}
    <p class="facts">Obvykle ${doseText(e)}</p><ol>${e.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
    <p><b>Kde to ucítíš:</b> ${e.feel}</p><p class="note">${e.avoid}</p>
    ${e.easier || e.harder ? `<div class="row">${other(e.easier, 'Lehčí')}${other(e.harder, 'Těžší')}</div>` : ''}
    <button class="quiet" data-act="close">Zpět</button></div>`;
}

const gearChecks = () => checks(GEAR, state.gear ?? ['band'], 'gear');

/** Zeptá se jednou, jakmile smí cvičit víc než klidný režim. */
const gearCard = (ev) => (ev.level === 'light' || state.gear ? '' : `<form class="card" data-form="gear"><h2>Co máš doma na cvičení?</h2>
  <p>Aplikace podle toho vybere cviky. Změnit to můžeš v záložce Rady.</p>${gearChecks()}<button class="main">Uložit pomůcky</button></form>`);

function weightChart(ws) {
  const pts = ws.slice(-20);
  if (pts.length < 2) return '';
  const xs = pts.map((w) => S.daysBetween(pts[0].date, w.date));
  const ys = pts.map((w) => w.kg);
  const lo = Math.min(...ys) - 0.5;
  const hi = Math.max(...ys) + 0.5;
  const at = (i) => [8 + (xs[i] / (xs.at(-1) || 1)) * 284, 8 + ((hi - ys[i]) / (hi - lo)) * 74];
  return `<svg class="chart" viewBox="0 0 300 90" role="img" aria-label="Vývoj váhy od ${kg(ys[0])} do ${kg(ys.at(-1))} kg"><polyline points="${pts.map((_, i) => at(i).join(',')).join(' ')}"/>${pts.map((_, i) => `<circle cx="${at(i)[0]}" cy="${at(i)[1]}" r="4"/>`).join('')}</svg>
    <p class="small axis"><span>${czDate(pts[0].date)}: ${kg(ys[0])} kg</span><span>${czDate(pts.at(-1).date)}: ${kg(ys.at(-1))} kg</span></p>`;
}

function screenProgress() {
  const t = today();
  const light = ['light', 'stop'].includes(S.evaluate(state, t).level);
  const w = P.week(state, t);
  const adv = P.advance(state, t);
  const trend = P.weightTrend(state.weights, t);
  const days = Array.from({ length: 28 }, (_, i) => S.toIso(new Date(S.toDate(t).getTime() - (27 - i) * S.DAY)));
  const kind = (d) => {
    const types = state.log.filter((l) => l.date === d).map((l) => l.type);
    return ['plate', 'strength', 'walk', 'light', 'mobility'].find((k) => types.includes(k)) ?? 'none';
  };
  const names = { plate: 'plošina', strength: 'posilování', walk: 'chůze', light: 'klidný režim', mobility: 'uvolnění', none: 'volno' };
  return `<div class="page"><h1>Pokrok</h1>
    <section><h2>Posledních 7 dní</h2>${light ? `<p>Ve fázi hojení se nic nehoní. Pohyb: ${mins(w.minutes)}.</p>` : `
      <p class="big">${w.minutes} <span>ze 120 minut pohybu</span></p><progress max="120" value="${Math.min(120, w.minutes)}" aria-label="Minuty pohybu"></progress>
      <p>Aktivní dny: ${w.days}, cíl jsou aspoň 4. Počítá se svižná chůze a posilování. Čas na plošině ne, ten je navíc: ${w.plate} ze 3.</p>`}</section>
    <section><h2>Poslední čtyři týdny</h2><div class="month" role="img" aria-label="Počet dní s pohybem: ${days.filter((d) => kind(d) !== 'none').length} z 28">${days.map((d) => `<i class="${kind(d)}"></i>`).join('')}</div>
      <p class="legend">${['plate', 'strength', 'walk', 'light', 'mobility'].map((k) => `<span><i class="${k}"></i>${names[k]}</span>`).join('')}</p></section>
    <section><h2>Milníky</h2><ul class="miles">${P.milestones(state).map((m) => `<li class="${m.done ? 'got' : ''}">${m.label}<span class="sr">${m.done ? ', splněno' : ', zatím ne'}</span></li>`).join('')}</ul></section>
    <section><h2>Cesta programem</h2><ol class="path">${[0, 1, 2, 3].map((n) => { const cur = light ? 0 : state.phase; return `<li class="${n < cur ? 'past' : n === cur ? 'now' : ''}" ${n === cur ? 'aria-current="step"' : ''}><b>${P.PHASES[n].name}</b><span>${P.PHASES[n].aim}</span></li>`; }).join('')}</ol>
      ${!light && adv.needs.length ? `<p>Do další fáze: ${adv.needs.join(', ')}.</p>` : ''}</section>
    <section><h2>Váha a pas</h2><p>Nepovinné. Stačí jednou týdně, ráno.</p>${weightChart(state.weights)}
      ${trend !== null && Math.round(-trend * 10) > 5 ? `<p class="note">Ubýváš asi ${kg(-trend)} kg za týden${S.weeksSince(state.birthDate, t) < 6
    ? '. V prvních týdnech po porodu to bývá běžné, odchází hlavně voda. Jez pravidelně, a když nemáš chuť k jídlu nebo jsi slabá, řekni to lékaři.'
    : ', a to je rychle. Přidej na jídle, hlavně když kojíš, a řekni o tom lékaři.'}</p>` : ''}
      <form data-form="weight" class="weight"><label class="field">Váha v kg<input name="kg" type="text" inputmode="decimal" autocomplete="off" required></label>
      <label class="field">Pas v cm<input name="waist" type="text" inputmode="decimal" autocomplete="off"></label><button class="main">Zapsat</button><p class="error" role="alert"></p></form>
      ${state.weights.length ? `<ul class="list">${state.weights.map((x, i) => [x, i]).slice(-5).reverse().map(([x, i]) => `<li><span>${czDate(x.date)}</span><span>${kg(x.kg)} kg${x.waist ? `, pas ${kg(x.waist)} cm` : ''}</span><button class="chip ghosted" data-act="weight-del" data-i="${i}" aria-label="Smazat záznam z ${czDate(x.date)}">Smazat</button></li>`).join('')}</ul>` : ''}</section></div>`;
}

const foods = () => FOODS.map(([t, list]) => `<details><summary>Jednou rukou: ${t.toLowerCase()}</summary><ul>${list.map((f) => `<li>${f}</li>`).join('')}</ul>
  <p class="small">Nápady bez kalorií. Vynech, na co máš alergii ty nebo miminko.</p></details>`).join('');

let advice = '';

/** Hledání bez háčků a čárek, aby stačilo napsat „zada“. */
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Skryje články, které hledání neodpovídají. Mění jen viditelnost, aby políčko neztratilo kurzor. */
function filterAdvice() {
  // Bez koncové samohlásky najde na začátku slova i jiný pád: „činka“ a „činku“.
  const words = plain(advice).split(/\s+/).filter(Boolean).map((w) => [w, /^[a-z]{4,}$/.test(w) ? new RegExp(`\\b${w.replace(/[aeiouy]$/, '')}[a-z]{0,3}\\b`) : null]);
  let found = 0;
  for (const s of root.querySelectorAll('[data-topic]')) {
    let here = 0;
    for (const d of s.querySelectorAll('details')) {
      const text = plain(d.textContent);
      d.hidden = !words.every(([w, stem]) => text.includes(w) || stem?.test(text));
      if (!d.hidden) here += 1;
    }
    s.hidden = !here;
    found += here;
  }
  root.querySelector('#found').textContent = !words.length ? '' : found ? `Nalezeno: ${found}` : 'Nic takového tu není. Zkus jiné slovo.';
}

const savedOn = () => (state.lastBackup ? ` Poslední záloha: ${czDate(state.lastBackup)}.` : '');

const screenInfo = () => `<div class="page"><h1>Rady</h1>
  <label class="field">Hledat<input type="search" data-act="advice" value="${esc(advice)}" autocomplete="off" placeholder="třeba záda, jizva, káva"></label><p class="small" id="found" role="status"></p>
  ${TOPICS.map(([id, title]) => `<section data-topic="${id}"><h2>${title}</h2>${ARTICLES.filter(([k]) => k === id).map(([, t, h]) => `<details><summary>${t}</summary>${h}</details>`).join('')}${id === 'food' ? foods() : ''}</section>`).join('')}
  <section><h2>Nastavení</h2>
    <label class="check"><input type="checkbox" data-act="sound" ${state.sound ? 'checked' : ''}><span>Zvukové signály (vypni, když miminko spí)</span></label>
    <button class="quiet" data-act="sound-test">Vyzkoušet zvuk</button>
    <button class="quiet" data-act="setup">Změnit zdravotní odpovědi a plošinu</button></section>
  <section><h2>Pomůcky doma</h2><form data-form="gear">${gearChecks()}<button class="quiet">Uložit pomůcky</button><p class="done" role="status"></p></form></section>
  <section><h2>Připomínka do kalendáře</h2><p>Vyber dny a čas. Telefon ti pak připomene chvilku pro sebe, zrušíš ji v kalendáři.</p>
    <form data-form="remind"><div class="checks">${WEEKDAYS.map(([d, l]) => `<label class="check"><input type="checkbox" name="day" value="${d}"><span>${l}</span></label>`).join('')}</div>
    <label class="field">Čas<input type="time" name="time" value="10:00" required></label><button class="quiet">Přidat do kalendáře</button><p class="error" role="alert"></p></form></section>
  <section><h2>Pro fyzioterapeuta</h2><p>Seznam všech cviků podle fází, ať ho může projít a škrtnout, co se pro tebe nehodí.</p>
    <button class="quiet" data-act="physio">Otevřít seznam cviků</button></section>
  <section><h2>Tvoje data</h2><p>Jsou jen v tomto telefonu. Bez zálohy o ně přijdeš, když smažeš data prohlížeče.<span id="saved">${savedOn()}</span></p>
    <button class="quiet" data-act="export">Stáhnout zálohu</button>
    ${importField}
    <button class="quiet alarm" data-act="wipe">Smazat všechna data</button><p class="error" role="alert"></p></section>
  <p class="small">Aplikace není zdravotnický prostředek. Při pochybnostech rozhoduje lékař nebo fyzioterapeut.</p></div>`;

/** Podklad ke kontrole. Bez osobních údajů, jen cviky a dávky. */
/** Nejvyšší dávka v programu, ať fyzioterapeut neposuzuje menší zátěž, než jaká opravdu přijde. */
function topDose(id) {
  const e = EXERCISES[id];
  if (id === 'pelvic') return '10 dlouhých a 10 rychlých stahů, až třikrát denně';
  const { sets, amount } = P.maxDose(id);
  if (sets === 1) return doseText({ ...e, do: [e.do[0], amount] });
  const min = Math.round(amount / 60);
  const each = e.do[0] === 'reps' ? `${amount} opakováních` : amount < 60 ? `${amount} vteřinách` : min === 1 ? '1 minutě' : `${min} minutách`;
  return `až ${e.plate ? plural(sets, 'kolo', 'kola', 'kol') : plural(sets, 'série', 'série', 'sérií')} po ${each}${e.sides ? ' na každou stranu' : ''}`;
}

const PHYSIO_INTRO = `Aplikace pro návrat ke cvičení po porodu. Kolo na vibrační plošině trvá minutu, nejvýš 60 % rychlosti a třikrát týdně. Kol je nejvýš ${P.PHASES[1].sets} ve fázi Návrat, ${P.PHASES[2].sets} ve fázi Základ a ${P.PHASES[3].sets} ve fázi Síla. Fáze Síla začíná nejdřív ${P.PHASE3_WEEKS} týdnů po porodu.`;

const physioList = () => [0, 1, 2, 3].map((n) => [P.PHASES[n].name, Object.entries(EXERCISES).filter(([, e]) => e.min === n).map(([id, e]) => `${e.name}: ${topDose(id)}${e.load ? ', se závažím' : ''}${e.plate ? ', na plošině' : ''}`)]);

const screenPhysio = () => `<div class="page"><h1>Cviky ke kontrole</h1><p>${PHYSIO_INTRO}</p>
  <button class="main" data-act="physio-send">Poslat seznam</button>
  ${physioList().map(([t, l]) => `<section><h2>${t}</h2><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></section>`).join('')}
  <button class="quiet" data-act="close">Zpět</button></div>`;

const screenWipe = () => `<div class="page"><h1>Smazat všechna data?</h1><p>Zmizí odpovědi, tréninky i váha. Vrátit to nejde.</p>
  <button class="main danger" data-act="wipe-ok">Smazat všechna data</button><button class="quiet" data-act="close">Nechat</button></div>`;

const importField = '<label class="quiet file">Obnovit ze zálohy<input type="file" accept="application/json,.json" data-act="import"></label>';

/** Co je v záloze a o co by přišla. */
function screenImport() {
  const brief = (s) => `${plural(s.log.length, 'záznam cvičení a chůze', 'záznamy cvičení a chůze', 'záznamů cvičení a chůze')}${s.log.length ? `, poslední ${czDate(s.log.at(-1).date)}` : ''}, ${plural(s.weights.length, 'zápis váhy', 'zápisy váhy', 'zápisů váhy')}`;
  return `<div class="page"><h1>Obnovit ze zálohy?</h1><p><b>V záloze:</b> ${brief(view.next)}.</p>
  ${state.ready ? `<p><b>Teď v telefonu:</b> ${brief(state)}. Záloha to celé nahradí a vrátit to nejde.</p>` : ''}
  <p>Na zdraví a na dnešek se tě aplikace potom znovu zeptá.</p>
  <button class="main${state.ready ? ' danger' : ''}" data-act="import-ok">${state.ready ? 'Nahradit zálohou' : 'Obnovit'}</button><button class="quiet" data-act="close">${state.ready ? 'Nechat současná data' : 'Zpět'}</button></div>`;
}

/* ---------- Vykreslení a události ---------- */

const TABS = { dnes: ['Dnes', screenToday], cviky: ['Cvičení', screenMoves], pokrok: ['Pokrok', screenProgress], info: ['Rady', screenInfo] };
const VIEWS = { setup: screenSetup, browse: screenBrowse, one: screenOne, red: screenRed, session: screenSession, end: screenEnd, after: screenAfter, move: screenMove, set: screenSet, physio: screenPhysio, wipe: screenWipe, import: screenImport };

/** Jednopísmenné předložky a spojky nezůstanou na konci řádku. Mění jen text mezi značkami.
 * Dvakrát kvůli dvojicím („a s“); lookbehind by na iOS před 16.4 shodil celou aplikaci. */
const glue = (t) => t.replace(/([\s>(])([aikosuvz]) /gi, '$1$2\u00a0');
const nbsp = (html) => html.replace(/>[^<]+/g, (t) => glue(glue(t)));

/** Rozepsané odpovědi přežijí překreslení, jinou záložku i obrazovku varovných příznaků. */
const drafts = {};
const KEPT = ['daily', 'after', 'gear', 'weight'];
const keep = (form) => {
  const name = form?.dataset.form;
  if (!KEPT.includes(name)) return;
  drafts[name] = [...new FormData(form)];
  if (name === 'daily' && !drafts.daily.length) delete drafts.daily;
};
const forget = (...names) => { for (const n of names) delete drafts[n]; };
function restore() {
  for (const form of root.querySelectorAll('form')) {
    const saved = drafts[form.dataset.form];
    if (!saved) continue;
    for (const el of form.elements) {
      if (!el.name) continue;
      if (['checkbox', 'radio'].includes(el.type)) el.checked = saved.some(([n, v]) => n === el.name && v === el.value);
      else el.value = saved.find(([n]) => n === el.name)?.[1] ?? el.value;
    }
  }
}

let drawnOn = null; // den, pro který obrazovka platí
let dirty = false; // rozepsaný formulář, hledání nebo otevřený článek
let touched = false; // už do aplikace něco klepla

function render() {
  if (!state.ready && !view) view = setupView();
  if (drawnOn !== today()) forget('daily');
  const dark = ['session', 'end'].includes(view?.name);
  document.body.classList.toggle('dark', dark);
  root.innerHTML = nbsp(`${saveFailed ? '<p class="note fail">Prohlížeč data neukládá. Otevři aplikaci mimo anonymní režim.</p>' : ''}
    <main tabindex="-1">${view ? VIEWS[view.name]() : TABS[tab][1]()}</main>
    ${view ? '' : `<nav aria-label="Hlavní">${Object.entries(TABS).map(([id, [l]]) => `<button data-act="tab" data-id="${id}" ${id === tab ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>`}`);
  window.scrollTo(0, 0);
  restore();
  runDemo();
  drawnOn = today();
  dirty = Object.keys(drafts).length > 0;
  if (advice && !view && tab === 'info') filterAdvice();
}

/** Krátký příchod obrazovky: dopředu zdola, zpět shora, záložka jen prolnutím. */
const arrive = (way) => root.querySelector('main').classList.add(way);

let scene = 0; // pořadí obrazovky, roste s každou změnou

/** Po změně obrazovky začne odečítač i klávesnice u nadpisu. */
function focusTitle() {
  scene += 1;
  const el = root.querySelector('h1') ?? root.querySelector('main');
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

function go(name, extra = {}, way = name ? 'in' : 'back') {
  view = name ? { name, ...extra } : null;
  render();
  arrive(way);
  focusTitle();
}

function rerender() {
  const y = window.scrollY;
  const from = document.activeElement;
  const { act, min, id } = from?.dataset ?? {};
  const title = from?.closest?.('section')?.querySelector('h2')?.textContent;
  render();
  window.scrollTo(0, y);
  // Tlačítko po překreslení nezmizí odečítači pod prstem.
  if (!from || from === document.body) return;
  const same = act && root.querySelector(`[data-act="${act}"]${min ? `[data-min="${min}"]` : ''}${id ? `[data-id="${id}"]` : ''}:not(:disabled)`);
  const head = same || [...root.querySelectorAll('h2')].find((h) => h.textContent === title);
  if (!head) { focusTitle(); return; }
  if (!same) head.tabIndex = -1;
  head.focus({ preventScroll: true });
}

/** Aplikace z plochy iPhonu soubory nestahuje spolehlivě, nabídka Sdílet je umí předat dál. Vrací false, když sdílení zruší. */
async function deliver(text, name, type) {
  const file = new File([text], name, { type });
  if (ios && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch { return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return true;
}

/** Karta otevřená přes půlnoc: včerejší odpověď dnes neplatí, nejdřív se zeptá znovu. */
function answered() {
  if (state.daily?.date === today()) return true;
  render();
  focusTitle();
  return false;
}

/** Odejde ze cvičení bez zápisu; uložený krok zůstane na později. */
/** Trénink rozdělaný včera se dnes nedokončuje, jinak by obešel volný den i dnešní otázku. */
function endYesterday() {
  if (!['plate', 'strength'].includes(session?.type) || session.day === today()) return false;
  if (session.type === 'plate' ? session.plateDone : session.i) finishSession(); else leaveSession();
  return true;
}

function leaveSession() {
  session.timer?.stop();
  keepAwake(false);
  session = null;
  go(null);
}

const ACTIONS = {
  tab: (el) => {
    forget('gear', 'weight');
    const order = Object.keys(TABS);
    const from = order.indexOf(tab) - order.indexOf(el.dataset.id);
    tab = el.dataset.id;
    advice = '';
    go(null, {}, 'fade');
    root.querySelector('nav [aria-current]').style.setProperty('--from', `${from * 100}%`);
  },
  setup: openSetup,
  browse: () => { keepDraft(); go('browse', { back: view }); },
  one: (el) => go('one', { step: +el.dataset.step }),
  'setup-back': () => { keepDraft(); if (state.ready) tighten(); if (view.step > firstStep()) { view.step -= 1; render(); focusTitle(); } else go(null); },
  red: () => { togglePause(true); go('red', { back: view }); },
  close: () => { const { back: b, y } = view; if (['session', 'end'].includes(b?.name) && endYesterday()) return; go(b?.name ?? null, { ...b, paused: true }, 'back'); if (y) window.scrollTo(0, y); },
  demo: (el) => {
    demoOn = el.dataset.on !== 'true';
    runDemo(true);
  },
  same: () => { commit({ ...P.newBirth(state, state.birthDate), checked: today() }); render(); focusTitle(); },
  recheck: () => { drafts.daily = (state.daily?.answers ?? []).map((a) => ['daily', a]); commit({ daily: null }); render(); focusTitle(); },
  start: () => { if (answered()) startSession(); },
  'resume-saved': () => { if (!answered()) return; const p = currentPlan(); startSession(savedStep(p) ?? undefined, p); },
  next: () => { unlockSound(); session.skipped += session.timer?.left ?? 0; nextStep(); },
  work: () => { unlockSound(); work(); },
  done: () => { unlockSound(); stepDone(); },
  more: () => {
    const t = session.timer;
    if (!t) return;
    t.add(30);
    if (!t.running) showTime(Math.ceil(t.left / 1000), 1 - t.left / t.total);
  },
  'sound-test': () => { unlockSound(); signal('work', true); },
  pause: () => { unlockSound(); togglePause(); },
  end: () => { togglePause(true); go('end'); },
  resume: () => { if (endYesterday()) return; unlockSound(); view = { name: 'session' }; render(); focusTitle(); session.timer?.start(); keepAwake(true); },
  'end-ok': finishSession,
  leave: leaveSession,
  advance: () => { if (canAdvance()) { commit({ undo: null, phase: state.phase + 1, best: Math.max(state.best, state.phase + 1), phaseStart: today() }); render(); focusTitle(); } },
  pelvic: () => { const t = today(); commit({ pelvicDone: { ...state.pelvicDone, [t]: Math.min(3, (state.pelvicDone[t] ?? 0) + 1) } }); rerender(); },
  'pelvic-undo': () => { const p = { ...state.pelvicDone }; const t = today(); if (p[t] > 1) p[t] -= 1; else delete p[t]; commit({ pelvicDone: p }); rerender(); },
  walk: (el) => { commit({ log: [...state.log, { type: 'walk', date: today(), min: +el.dataset.min, symptoms: [] }] }); rerender(); },
  'walk-undo': () => { const i = state.log.findLastIndex((l) => l.type === 'walk' && l.date === today()); commit({ log: state.log.filter((_, j) => j !== i) }); rerender(); },
  show: (el) => go('move', { id: el.dataset.id, back: view, y: window.scrollY }),
  need: (el) => { libNeed = el.dataset.id || null; libGroup = 'sets'; if (tab === 'cviky' && !view) rerender(); else { tab = 'cviky'; go(null); } showFilter(); },
  set: (el) => go('set', { id: el.dataset.id, back: view, y: window.scrollY }),
  'set-start': (el) => { const p = setPlan(SETS.find((s) => s.id === el.dataset.id)); if (!p.why) startSession(undefined, p); },
  'set-resume': (el) => { const p = setPlan(SETS.find((s) => s.id === el.dataset.id)); if (!p.why) startSession(savedStep(p) ?? undefined, p); },
  lib: (el) => { libGroup = el.dataset.id; rerender(); showFilter(); },
  // Pod prst se posune další řádek, druhé rychlé klepnutí by smazalo i ten.
  'weight-del': (el) => { commit({ weights: state.weights.filter((_, i) => i !== +el.dataset.i) }); rerender(); scene += 1; },
  export: async () => {
    const text = JSON.stringify({ ...state, lastBackup: today() }, null, 2);
    if (!await deliver(text, `navrat-zaloha-${today()}.json`, 'application/json')) return;
    commit({ lastBackup: today() });
    // V Radách se mění jen věta o záloze, rozečtený článek a vybrané dny zůstanou.
    const saved = root.querySelector('#saved');
    if (saved) saved.textContent = savedOn(); else rerender();
  },
  physio: () => go('physio', { back: view, y: window.scrollY }),
  'physio-send': () => deliver(`Cviky ke kontrole, aplikace Návrat\n\n${PHYSIO_INTRO}\n\n${physioList().map(([t, l]) => `${t}\n${l.map((x) => `- ${x}`).join('\n')}`).join('\n\n')}\n`, 'cviky-ke-kontrole.txt', 'text/plain'),
  'import-ok': () => {
    // Záloha neví, co se stalo po ní: varovné příznaky zůstanou a na zdraví se aplikace znovu zeptá.
    const { next } = view;
    forget(...KEPT);
    // Přísnější odpověď platí i jinde, prázdný telefon ale nic nezakazuje.
    const strict = state.ready ? S.stricter(next, state) : {};
    const held = ['bleeding', 'paused'].find((n) => [state.notice, next.notice].includes(n));
    const kept = held ? { notice: held } : {};
    // Návrat o fázi po potížích platí dál, pokud jde o týž porod. Trvá i po zmizení upozornění.
    if (state.ready && S.sameBirth(next, state) && (['back', 'bleeding', 'paused'].includes(state.notice) || state.best > state.phase)) {
      const starts = [next.phaseStart, state.phaseStart].filter(Boolean).sort();
      Object.assign(kept, { phase: Math.min(next.phase, state.phase), phaseStart: starts.at(-1) ?? null, best: Math.max(next.best, state.best) });
      if (state.notice === 'back' && !held) kept.notice = 'back';
    }
    // Rozsah plošiny v telefonu je novější než v záloze, i když zní „ještě nevím“.
    if (state.ready) kept.displayMax = state.displayMax;
    commit({ ...next, ...strict, ...kept, ...(strict.birthDate && P.newBirth({ ...next, ...kept }, strict.birthDate)), undo: null, redFlags: S.RED_FLAGS.map((f) => f.id).filter((f) => next.redFlags.includes(f) || state.redFlags.includes(f)), pregnant: next.pregnant || state.pregnant, checked: null, daily: null });
    tab = 'dnes';
    go(null);
  },
  wipe: () => go('wipe'),
  'wipe-ok': () => { forget(...KEPT); wipe(); state = structuredClone(EMPTY); tab = 'dnes'; go(null); },
};

/** Rychlé druhé klepnutí by na nové obrazovce trefilo jiné tlačítko, třeba spustilo minutu na plošině. Klávesnice má detail 0. */
let tap = null;
root.addEventListener('click', (e) => {
  if (!e.detail) return;
  const twice = tap && tap.scene !== scene && e.timeStamp - tap.at < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12;
  if (twice) { tap.at = e.timeStamp; e.preventDefault(); e.stopPropagation(); return; }
  tap = { at: e.timeStamp, x: e.clientX, y: e.clientY, scene };
}, true);

root.addEventListener('click', (e) => {
  touched = true;
  if (e.target.closest('summary, .file')) dirty = true; // výběr souboru aplikaci schová, nová verze ho nesmí zahodit
  const el = e.target.closest('button[data-act]');
  if (el && !el.disabled) ACTIONS[el.dataset.act]?.(el);
});

root.addEventListener('input', (e) => {
  dirty = true;
  // Nově přidanou potíž musí lékař znát taky, dřívější svolení se na ni nevztahuje.
  if (e.target.name === 'doctorFirst' && e.target.checked) e.target.form.elements.doctorOk.checked = false;
  if (e.target.name === 'plateNo' && e.target.checked) e.target.form.elements.plateAsk.checked = false;
  keep(e.target.closest('form'));
  if (e.target.dataset.act === 'advice') { advice = e.target.value; filterAdvice(); }
});

root.addEventListener('change', async (e) => {
  const act = e.target.dataset.act;
  if (act === 'sound') commit({ sound: e.target.checked });
  if (act === 'import' && e.target.files[0]) {
    let next = null;
    const error = e.target.closest('section').querySelector('.error');
    error.textContent = '';
    try { next = normalize(JSON.parse(await e.target.files[0].text())); } catch { /* neplatný soubor */ }
    e.target.value = ''; // stejný soubor jde vybrat znovu
    if (!next?.ready) { error.textContent = 'Tohle není záloha z této aplikace. Vyber soubor navrat-zaloha.'; return; }
    if (!e.target.isConnected) return; // mezitím odešla jinam
    if (view?.name === 'setup') keepDraft();
    go('import', { next, back: view, y: window.scrollY });
  }
});

const FORMS = {
  setup: (form) => {
    Object.assign(view.draft, STEPS[view.step].read(new FormData(form)));
    if (view.draft.redFlags.length || view.step === STEPS.length - 1) {
      const complete = view.step === STEPS.length - 1;
      commit(complete
        ? { ...view.draft, ...P.newBirth(view.draft, view.draft.birthDate), undo: null, ready: true, setup: null, daily: null, notice: null, checked: today() }
        // Přerušený dotazník uloží varovné příznaky, zbytek už je uložený po předchozích krocích.
        : { redFlags: view.draft.redFlags, undo: null, setup: null, ready: true });
      tab = 'dnes';
      go(null);
    } else {
      view.step += 1;
      if (!state.ready && view.step > 1) commit({ ...view.draft, setup: { step: view.step, date: today() } });
      else if (state.ready) tighten();
      go('setup', view);
    }
  },
  one: (form) => {
    const a = STEPS[view.step].read(new FormData(form));
    const solved = state.notice === 'paused' && a.plateClearance;
    // Rychlost displeje s ranní odpovědí nesouvisí, její oprava má jít dál.
    commit({ ...a, ...(view.step === CONSENT && { undo: null }), ...(solved && { notice: null }) });
    go(null);
  },
  daily: (form) => { const a = picked(form, 'daily'); commit(P.answerDay(state, a, today())); render(); focusTitle(); },
  red: (form) => {
    const ids = picked(form, 'red');
    if (!ids.length) { ACTIONS.close(); return; }
    const after = (drafts.after ?? []).filter(([n]) => n === 'after').map(([, v]) => v);
    if (session) { session.timer?.stop(); keepAwake(false); session.min ??= 1; }
    if (session || after.length) logSession(after); // zaškrtnuté potíže se nesmí ztratit
    forget(...KEPT);
    commit({ redFlags: ids });
    tab = 'dnes';
    go(null);
  },
  gear: (form) => {
    commit({ gear: picked(form, 'gear') });
    if (tab === 'info') form.querySelector('[role=status]').textContent = 'Uloženo.'; else rerender();
  },
  remind: (form) => {
    const text = ics(picked(form, 'day'), String(new FormData(form).get('time')), today());
    form.querySelector('.error').textContent = text ? '' : 'Vyber aspoň jeden den a čas.';
    if (text) deliver(text, 'navrat-pripominka.ics', 'text/calendar');
  },
  after: (form) => {
    const loads = { ...state.loads };
    for (const id of usedLoads()) {
      const v = String(new FormData(form).get(`load-${id}`)).trim().replace(',', '.');
      if (v === '') continue;
      if (!(Number(v) >= 0.5 && Number(v) <= 60)) { form.querySelector('.error').textContent = 'Napiš váhu v kilogramech od 0,5 do 60, nebo pole nech prázdné.'; return; }
      loads[id] = Number(v);
    }
    commit({ loads });
    logSession(picked(form, 'after'), new FormData(form).get('feel'));
    tab = 'dnes';
    go(null);
  },
  weight: (form) => {
    const read = (n) => { const v = String(new FormData(form).get(n)).trim().replace(',', '.'); return v === '' ? null : Number(v); };
    const k = read('kg');
    const waist = read('waist');
    const bad = !(k >= 30 && k <= 250) ? 'Napiš váhu v kilogramech, třeba 68,5.' : waist !== null && !(waist >= 40 && waist <= 200) ? 'Napiš obvod pasu v centimetrech, třeba 82.' : '';
    if (bad) { form.querySelector('.error').textContent = bad; return; }
    // Oprava váhy nechá už zapsaný pas.
    const old = state.weights.find((w) => w.date === today());
    commit({ weights: [...state.weights.filter((w) => w !== old), { date: today(), kg: k, waist: waist ?? old?.waist ?? null }] });
    rerender();
  },
};

root.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  forget(form.dataset.form);
  FORMS[form.dataset.form]?.(form);
  if (form.isConnected && form.querySelector('.error')?.textContent) keep(form); // odmítnuté odpovědi zůstanou
});

// Při odchodu z aplikace se čas zastaví. Výjimka je chůze: telefon bývá v kapse.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    refresh();
    if (session && session.steps[session.i]?.ex !== 'walk') togglePause(true);
  } else {
    followTextSize();
    runDemo();
    updates?.update().catch(() => {});
    if (['session', 'end'].includes(view?.name) && endYesterday()) return;
    if (view?.name === 'session') keepAwake(true);
    // Jen po změně dne. Jinak by zmizely zaškrtnuté odpovědi i rozečtený článek.
    else if (!view && drawnOn !== today()) render();
  }
});

/** Velikost písma z nastavení iPhonu (výchozí 17 px), nejvýš dvojnásobek. */
function followTextSize() {
  if (!CSS.supports('font', '-apple-system-body') || !matchMedia('(pointer: coarse)').matches) return;
  const probe = document.createElement('span');
  probe.style.font = '-apple-system-body';
  document.body.append(probe);
  const px = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  const pct = Math.min(200, Math.max(100, (px / 17) * 100));
  document.documentElement.style.fontSize = `${pct}%`;
  document.documentElement.classList.toggle('large', pct >= (innerHeight < 600 ? 110 : innerHeight < 800 ? 118 : 135));
}

followTextSize();
render();
navigator.storage?.persist?.().catch(() => {});
let updates = null;
let newVersion = false;
/** Nová verze se načte hned po otevření, později až na pozadí. Nikdy uprostřed cvičení, dotazníku rozepsaného formuláře nebo rozečteného článku. */
function refresh() {
  if (newVersion && !view && (!touched || (document.hidden && !dirty))) location.reload();
}
if ('serviceWorker' in navigator) {
  const had = navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((r) => { updates = r; }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { newVersion = Boolean(had); refresh(); });
}
