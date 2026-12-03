// Ein AudioContext für die ganze App (Architektur 12.1), erzeugt bei der ersten Benutzeraktion.
// Wiedergabe von Höraufgaben und Metronom auf der Audio-Uhr (12.3).
import type { Sound } from '../engine/types.ts';
import { click, karplusStrong, midiToFreq, pianoTone, scheduleOf } from './synth.ts';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const listeners = new Set<() => void>();

const VOL_KEY = 'gc.audio.volume', MUTE_KEY = 'gc.audio.muted';
const read = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* privat */ } };

let volume = Number(read(VOL_KEY, '0.8'));
let muted = read(MUTE_KEY, '0') === '1';

export function audioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.connect(ctx.destination);
    applyGain();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function applyGain() { if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.01); }
export const audioSettings = () => ({ volume, muted });
export function setVolume(v: number) { volume = Math.max(0, Math.min(1, v)); write(VOL_KEY, String(volume)); applyGain(); listeners.forEach((f) => f()); }
export function setMuted(m: boolean) { muted = m; write(MUTE_KEY, m ? '1' : '0'); applyGain(); listeners.forEach((f) => f()); }
export function onAudioSettings(f: () => void) { listeners.add(f); return () => listeners.delete(f); }

// Eingabelatenz für Rhythmusaufgaben, je Gerät gespeichert (Kopfhörer, Bluetooth und Tastatur unterscheiden sich) [D].
const LAT_KEY = 'gc.audio.latencyMs';
export const rhythmLatencyMs = (): number => { const v = Number(read(LAT_KEY, '0')); return Number.isFinite(v) ? v : 0; };
export function setRhythmLatencyMs(ms: number) { write(LAT_KEY, String(Math.round(ms))); listeners.forEach((f) => f()); }

// Puffer-Cache: gleiche Töne werden nur einmal berechnet
const cache = new Map<string, AudioBuffer>();
function buffer(kind: 'guitar' | 'piano' | 'click', midiOrAccent: number, seconds: number): AudioBuffer {
  const c = audioContext();
  const key = `${kind}:${midiOrAccent}:${seconds.toFixed(2)}`;
  let b = cache.get(key);
  if (!b) {
    const data = kind === 'guitar' ? karplusStrong(midiToFreq(midiOrAccent), c.sampleRate, seconds, midiOrAccent)
      : kind === 'piano' ? pianoTone(midiToFreq(midiOrAccent), c.sampleRate, seconds) : click(c.sampleRate, midiOrAccent === 1);
    b = c.createBuffer(1, data.length, c.sampleRate);
    b.copyToChannel(data as Float32Array<ArrayBuffer>, 0);
    if (cache.size > 300) cache.clear();
    cache.set(key, b);
  }
  return b;
}

function playBuffer(b: AudioBuffer, at: number, gain = 1, out: AudioNode = master!) {
  const c = audioContext();
  const src = c.createBufferSource();
  src.buffer = b;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(g).connect(out);
  src.start(at);
  return src;
}

export interface Playback { stop(): void; endsAt: number; done: Promise<void> }

/** Einen Klang aus einer Aufgabe abspielen. */
export function playSound(sound: Sound, delay = 0.05): Playback {
  const c = audioContext();
  const t0 = c.currentTime + delay;
  const bus = c.createGain();
  bus.connect(master!);
  const events = scheduleOf(sound);
  const voices = Math.max(1, Math.max(...sound.events.map((e) => e.midi.length)));
  const srcs = events.map((e) => playBuffer(buffer(sound.timbre, e.midi, Math.min(4, e.dur + 0.6)), t0 + e.start, 0.9 / Math.sqrt(voices), bus));
  const endsAt = t0 + Math.max(...events.map((e) => e.start + e.dur)) + 0.3;
  let stopped = false;
  const done = new Promise<void>((res) => { const ms = (endsAt - c.currentTime) * 1000; setTimeout(res, Math.max(0, ms)); });
  return {
    endsAt, done,
    stop() {
      if (stopped) return;
      stopped = true;
      bus.gain.setTargetAtTime(0, c.currentTime, 0.02);
      srcs.forEach((s) => { try { s.stop(c.currentTime + 0.1); } catch { /* schon beendet */ } });
    },
  };
}

/** Einzelton (Griffbrett, Referenzton). */
export function playNote(midi: number, timbre: 'guitar' | 'piano' = 'guitar', seconds = 2): Playback {
  return playSound({ timbre, bpm: 60, events: [{ midi: [midi], at: 0, dur: seconds }] });
}

/**
 * Metronom mit Vorausplanung (Chris Wilson, „A Tale of Two Clocks"): Ein Zeitgeber prüft alle 25 ms,
 * welche Klicks in den nächsten 100 ms fällig sind, und plant sie auf der Audio-Uhr.
 */
export class Metronome {
  bpm: number;
  beatsPerBar: number;
  accent = true;
  /** Klicks je Schlag: 1 = nur Schläge, 2 = Achtel, 3 = Triolen, 4 = Sechzehntel */
  subdivision = 1;
  /** Aussetzer: so viele Takte klingen, danach so viele schweigen (0 = aus) */
  playBars = 0;
  silentBars = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private pulse = 0;
  /** Audiozeit des ersten Schlags der laufenden Wiedergabe */
  startTime = 0;
  onBeat?: (beat: number, audioTime: number, silent: boolean) => void;

  constructor(bpm = 60, beatsPerBar = 4) { this.bpm = bpm; this.beatsPerBar = beatsPerBar; }

  get running() { return this.timer !== null; }

  start(delay = 0.1) {
    const c = audioContext();
    this.stop();
    this.pulse = 0;
    this.nextTime = this.startTime = c.currentTime + delay;
    this.timer = setInterval(() => this.tick(), 25);
    this.tick();
  }

  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }

  private tick() {
    const c = audioContext();
    const sub = Math.max(1, Math.round(this.subdivision));
    while (this.nextTime < c.currentTime + 0.1) {
      const onBeat = this.pulse % sub === 0;
      const beat = Math.floor(this.pulse / sub);
      const bar = Math.floor(beat / this.beatsPerBar);
      const cycle = this.playBars + this.silentBars;
      const silent = this.playBars > 0 && this.silentBars > 0 && bar % cycle >= this.playBars;
      const first = onBeat && beat % this.beatsPerBar === 0;
      if (!silent) playBuffer(buffer('click', first && this.accent ? 1 : 0, 0.04), this.nextTime, onBeat ? 1 : 0.45);
      const t = this.nextTime;
      if (onBeat && this.onBeat) {
        const wait = (t - c.currentTime) * 1000;
        setTimeout(() => this.onBeat?.(beat, t, silent), Math.max(0, wait));
      }
      this.pulse++;
      this.nextTime += 60 / this.bpm / sub;
    }
  }
}

/** Zeitpunkt eines Tastendrucks (performance.now) in Audiozeit umrechnen. */
export function perfToAudioTime(perfMs: number): number {
  const c = audioContext();
  const ts = c.getOutputTimestamp?.();
  if (ts && ts.contextTime !== undefined && ts.performanceTime !== undefined) return ts.contextTime + (perfMs - ts.performanceTime) / 1000;
  return c.currentTime - (performance.now() - perfMs) / 1000;
}

/** Klicks zu festen Zeiten (Sekunden ab Start) planen; liefert die Audiozeit des Starts. Für Einzählen und Rhythmusaufgaben. */
export function scheduleClicks(times: number[], accents: boolean[], delay = 0.15): { t0: number; stop(): void } {
  const c = audioContext();
  const t0 = c.currentTime + delay;
  const srcs = times.map((t, i) => playBuffer(buffer('click', accents[i] ? 1 : 0, 0.04), t0 + t));
  return { t0, stop: () => srcs.forEach((s) => { try { s.stop(); } catch { /* beendet */ } }) };
}
