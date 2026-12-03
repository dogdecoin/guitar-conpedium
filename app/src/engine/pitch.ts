// Einstimmige Tonhöhenerkennung (Roadmap 5.5) nach dem YIN-Verfahren:
// de Cheveigné, A. & Kawahara, H. (2002). YIN, a fundamental frequency estimator for speech and music. JASA 111(4), 1917–1930. [F]
// Schritte: Differenzfunktion, kumulativ normierte Differenz, absolute Schwelle, parabolische Interpolation.

export interface PitchResult { freq: number; clarity: number }

/** Grundfrequenz eines Signalausschnitts oder null (Stille, Geräusch, mehrstimmig unklar). */
export function detectPitch(buf: Float32Array, sampleRate: number, opts: { minFreq?: number; maxFreq?: number; threshold?: number; minRms?: number } = {}): PitchResult | null {
  const minFreq = opts.minFreq ?? 70, maxFreq = opts.maxFreq ?? 1400, threshold = opts.threshold ?? 0.15, minRms = opts.minRms ?? 0.01;
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  if (Math.sqrt(rms / buf.length) < minRms) return null;
  const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(buf.length / 2));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const W = buf.length - maxTau;
  const d = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; sum += x * x; }
    d[tau] = sum;
  }
  // kumulativ normierte Differenz d'(tau)
  const cm = new Float32Array(maxTau + 1);
  cm[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxTau; tau++) { running += d[tau]; cm[tau] = running === 0 ? 1 : (d[tau] * tau) / running; }
  let tau = -1;
  for (let t = minTau; t <= maxTau; t++) {
    if (cm[t] < threshold) { while (t + 1 <= maxTau && cm[t + 1] < cm[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  // parabolische Interpolation um das Minimum
  const a = cm[tau - 1] ?? cm[tau], b = cm[tau], c = tau + 1 <= maxTau ? cm[tau + 1] : cm[tau];
  const denom = a - 2 * b + c;
  const shift = denom !== 0 ? 0.5 * (a - c) / denom : 0;
  const freq = sampleRate / (tau + shift);
  if (freq < minFreq || freq > maxFreq) return null;
  return { freq, clarity: 1 - b };
}

/** Frequenz → MIDI-Nummer (gleichstufig, a′ = 440 Hz) und Abweichung in Cent. */
export function freqToMidi(freq: number, a4 = 440): { midi: number; cents: number } {
  const exact = 69 + 12 * Math.log2(freq / a4);
  const midi = Math.round(exact);
  return { midi, cents: Math.round((exact - midi) * 100) };
}

/** Stabiler Ton aus mehreren Messungen: Mehrheit derselben MIDI-Nummer (mindestens `need` von den letzten Werten). */
export function stableMidi(history: number[], need = 5): number | null {
  if (history.length < need) return null;
  const last = history.slice(-need);
  return last.every((m) => m === last[0]) ? last[0] : null;
}
