// Odpočet podle skutečného času, zvuk, vibrace telefonu a zákaz zhasnutí displeje.
export class Countdown {
  constructor(seconds, onTick, onDone, now = () => Date.now()) {
    Object.assign(this, { total: seconds * 1000, left: seconds * 1000, onTick, onDone, now, end: null, handle: null });
  }

  get running() { return this.end !== null; }

  start() {
    if (this.running || this.left <= 0) return;
    this.end = this.now() + this.left;
    this.handle = setInterval(() => this.tick(), 200);
    this.tick();
  }

  pause() {
    if (!this.running) return;
    this.left = Math.max(0, this.end - this.now());
    this.stop();
  }

  add(seconds) {
    this.total += seconds * 1000;
    if (this.running) this.end += seconds * 1000; else this.left += seconds * 1000;
  }

  stop() {
    clearInterval(this.handle);
    this.end = null;
  }

  tick() {
    if (!this.running) return;
    this.left = Math.max(0, this.end - this.now());
    this.onTick(Math.ceil(this.left / 1000), 1 - this.left / this.total);
    if (this.left <= 0) {
      this.stop();
      this.onDone();
    }
  }
}

let audio;
/** Volat z klepnutí, jinak mobilní prohlížeč zvuk nepovolí. */
export function unlockSound() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  } catch { /* zvuk není k dispozici */ }
}

export function signal(kind, sound) {
  const long = kind !== 'tick';
  try { navigator.vibrate?.(long ? [180, 80, 180] : 40); } catch { /* bez vibrací */ }
  if (!sound || !audio) return;
  try {
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = kind === 'work' ? 660 : kind === 'rest' ? 392 : 523;
    const len = long ? 0.45 : 0.1;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + len + 0.05);
  } catch { /* zvuk není k dispozici */ }
}

let lock = null;
let wanted = false;
export async function keepAwake(on) {
  wanted = on;
  try {
    if (on && !lock) {
      const got = await navigator.wakeLock?.request('screen');
      if (!got) return;
      if (!wanted) { got.release(); return; }
      lock = got;
      lock.addEventListener('release', () => { lock = null; });
    } else if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch { lock = null; }
}
