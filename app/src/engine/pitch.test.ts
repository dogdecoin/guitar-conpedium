import { describe, expect, it } from 'vitest';
import { detectPitch, freqToMidi, stableMidi } from './pitch.ts';

const SR = 44100;
function tone(freq: number, n = 2048, harmonics = [1], noise = 0): Float32Array {
  const b = new Float32Array(n);
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < n; i++) {
    let v = 0;
    harmonics.forEach((amp, h) => { v += amp * Math.sin((2 * Math.PI * freq * (h + 1) * i) / SR); });
    b[i] = 0.3 * v + noise * rnd();
  }
  return b;
}

describe('Tonhöhenerkennung (YIN)', () => {
  it('Leersaiten der Gitarre auf wenige Cent genau', () => {
    for (const [f, midi] of [[82.41, 40], [110, 45], [146.83, 50], [196, 55], [246.94, 59], [329.63, 64]] as const) {
      const r = detectPitch(tone(f, 4096), SR)!;
      expect(r).not.toBeNull();
      const m = freqToMidi(r.freq);
      expect(m.midi).toBe(midi);
      expect(Math.abs(m.cents)).toBeLessThan(5);
    }
  });
  it('obertonreicher Klang mit schwachem Grundton wird nicht als Oktave erkannt', () => {
    const r = detectPitch(tone(110, 4096, [0.3, 1, 0.6, 0.4, 0.2], 0.02), SR)!;
    expect(freqToMidi(r.freq).midi).toBe(45);
  });
  it('Stille und Rauschen liefern nichts', () => {
    expect(detectPitch(new Float32Array(2048), SR)).toBeNull();
    expect(detectPitch(tone(0, 2048, [0], 0.5), SR)).toBeNull();
  });
  it('Cent-Abweichung und stabile Erkennung', () => {
    expect(freqToMidi(440 * 2 ** (20 / 1200))).toEqual({ midi: 69, cents: 20 });
    expect(stableMidi([60, 64, 64, 64, 64, 64])).toBe(64);
    expect(stableMidi([64, 64, 65, 64, 64])).toBeNull();
  });
});

import { matchPosition } from './micanswer.ts';
describe('Antwort durch Vorspielen', () => {
  it('ordnet den Ton einem Ziel zu, sonst einer anderen Stelle, außerhalb null', () => {
    const targets = [{ string: 5, fret: 3 }, { string: 2, fret: 1 }]; // C3, C4
    expect(matchPosition(60, targets, 0, 12)).toEqual({ string: 2, fret: 1 });
    expect(matchPosition(48, targets, 0, 12)).toEqual({ string: 5, fret: 3 });
    expect(matchPosition(50, targets, 0, 12)).toEqual({ string: 6, fret: 10 }); // falscher Ton → bewertbare Stelle
    expect(matchPosition(30, targets, 0, 12)).toBeNull();
  });
});
