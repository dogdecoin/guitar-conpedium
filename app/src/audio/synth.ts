// Klangerzeugung ohne Samples (Architektur 12.2). Reine Funktionen, die Abtastwerte berechnen.
// [D] Karplus-Strong wird pro Ton vorab in einen Puffer gerechnet statt im AudioWorklet:
// gleiches Verfahren, testbar, und bei kurzen Tönen ohne merkliche Verzögerung.

export const midiToFreq = (m: number) => 440 * 2 ** ((m - 69) / 12);

/** Gezupfte Saite nach Karplus & Strong (1983), mit Mittelwertfilter und leichter Dämpfung. */
export function karplusStrong(freq: number, sampleRate: number, seconds: number, seed = 1, brightness = 0.5): Float32Array {
  const n = Math.max(2, Math.round(sampleRate / freq));
  const out = new Float32Array(Math.round(sampleRate * seconds));
  const buf = new Float32Array(n);
  let s = seed >>> 0 || 1;
  // Anregung: Rauschen, durch einfachen Tiefpass je nach „brightness" weicher
  let prev = 0;
  for (let i = 0; i < n; i++) {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    const noise = (s / 0xffffffff) * 2 - 1;
    prev = brightness * noise + (1 - brightness) * prev;
    buf[i] = prev;
  }
  // Ausklingen: tiefe Töne klingen länger
  const decay = Math.min(0.999, 0.996 + 0.003 * Math.min(1, 110 / freq));
  let idx = 0;
  for (let i = 0; i < out.length; i++) {
    const next = (idx + 1) % n;
    const v = buf[idx];
    out[i] = v;
    buf[idx] = decay * 0.5 * (v + buf[next]);
    idx = next;
  }
  fade(out, sampleRate);
  return normalize(out, 0.6);
}

/** Klavierähnlicher Ton: einige Teiltöne mit eigener exponentieller Hüllkurve. */
export function pianoTone(freq: number, sampleRate: number, seconds: number): Float32Array {
  const out = new Float32Array(Math.round(sampleRate * seconds));
  const partials = [[1, 1, 1.2], [2, 0.5, 1.8], [3, 0.25, 2.5], [4, 0.12, 3.2], [5, 0.06, 4]];
  const attack = Math.round(sampleRate * 0.005);
  for (const [k, amp, rate] of partials) {
    const f = freq * k * (1 + 0.0004 * k * k); // leichte Inharmonizität
    if (f > sampleRate / 2.2) continue;
    const w = (2 * Math.PI * f) / sampleRate;
    for (let i = 0; i < out.length; i++) {
      const env = Math.exp((-rate * i) / sampleRate) * (i < attack ? i / attack : 1);
      out[i] += amp * env * Math.sin(w * i);
    }
  }
  fade(out, sampleRate);
  return normalize(out, 0.5);
}

/** Metronomklick: kurzer Sinus mit schnellem Abfall; betonte Eins höher. */
export function click(sampleRate: number, accent: boolean): Float32Array {
  const out = new Float32Array(Math.round(sampleRate * 0.04));
  const f = accent ? 1760 : 1320;
  for (let i = 0; i < out.length; i++) out[i] = Math.sin((2 * Math.PI * f * i) / sampleRate) * Math.exp((-i / sampleRate) * 120);
  return normalize(out, accent ? 0.8 : 0.55);
}

function fade(x: Float32Array, sr: number) {
  const n = Math.min(x.length, Math.round(sr * 0.03));
  for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n;
}

function normalize(x: Float32Array, peak: number): Float32Array {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= peak / m;
  return x;
}

/** Zeitplan für eine Wiedergabe: Startzeit jedes Tons in Sekunden ab Beginn (für Tests und Planung). */
export function scheduleOf(sound: { bpm: number; events: { midi: number[]; at: number; dur: number; arpeggio?: boolean }[] }) {
  const beat = 60 / sound.bpm;
  return sound.events.flatMap((e) => e.midi.map((m, i) => ({ midi: m, start: e.at * beat + (e.arpeggio ? i * 0.03 : 0), dur: e.dur * beat })));
}
