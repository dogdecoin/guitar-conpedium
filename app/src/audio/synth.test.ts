import { test, expect } from 'vitest';
import { karplusStrong, pianoTone, click, midiToFreq, scheduleOf } from './synth.ts';

/** Grundfrequenz nach YIN (de Cheveigné & Kawahara 2002), vereinfacht. */
function pitch(x: Float32Array, sr: number, from = 2048, len = 4096): number {
  const seg = x.subarray(from, from + len);
  const maxLag = Math.floor(sr / 50);
  const d = new Float64Array(maxLag);
  for (let lag = 1; lag < maxLag; lag++) {
    let s = 0;
    for (let i = 0; i + lag < seg.length - maxLag; i++) { const v = seg[i] - seg[i + lag]; s += v * v; }
    d[lag] = s;
  }
  let run = 0;
  for (let lag = 1; lag < maxLag; lag++) {
    run += d[lag];
    const cmnd = d[lag] * lag / run;
    if (cmnd < 0.15) {
      while (lag + 1 < maxLag && d[lag + 1] < d[lag]) lag++;
      return sr / lag;
    }
  }
  return 0;
}

test('Tonhöhe der Gitarren- und Klaviersynthese', () => {
  const sr = 44100;
  for (const m of [40, 45, 57, 64, 69]) {
    const f = midiToFreq(m);
    const cents = (x: number) => Math.abs(1200 * Math.log2(x / f));
    expect(cents(pitch(karplusStrong(f, sr, 0.5, m), sr))).toBeLessThan(30);
    expect(cents(pitch(pianoTone(f, sr, 0.5), sr))).toBeLessThan(30);
  }
  expect(midiToFreq(69)).toBe(440);
});

test('Klänge sind endlich, begrenzt und klingen aus', () => {
  const sr = 22050;
  for (const x of [karplusStrong(110, sr, 1), pianoTone(440, sr, 1), click(sr, true)]) {
    expect(x.every((v) => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true);
    expect(Math.abs(x[x.length - 1])).toBeLessThan(0.01);
  }
});

test('Zeitplan in Sekunden, Arpeggio leicht versetzt', () => {
  const s = scheduleOf({ bpm: 120, events: [{ midi: [48, 52], at: 0, dur: 1, arpeggio: true }, { midi: [55], at: 2, dur: 1 }] });
  expect(s.map((x) => [x.midi, +x.start.toFixed(3), x.dur])).toEqual([[48, 0, 0.5], [52, 0.03, 0.5], [55, 1, 0.5]]);
});
