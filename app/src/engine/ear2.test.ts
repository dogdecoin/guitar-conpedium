import { describe, expect, it } from 'vitest';
import { ear_cadence, ear_bass_line, ear_melody_dictation, ear_rhythm_dictation, ear_melody_interval, diatonicIntervalId, cadencePhrase, CADENCES } from './generators/ear2.ts';
import { ear_interval } from './generators/ear.ts';
import { rng } from './rng.ts';

const ctx = { naming: 'de' as const };
const MAJOR = [0, 2, 4, 5, 7, 9, 11];

describe('Gehörlabor erweitert', () => {
  it('Kadenzphrasen enden wie ihr Typ', () => {
    for (let s = 1; s < 200; s++) {
      const r = rng(s);
      expect(cadencePhrase('ganzschluss', r).slice(-2)).toEqual(['V', 'I']);
      expect(cadencePhrase('plagal', r).slice(-2)).toEqual(['IV', 'I']);
      expect(cadencePhrase('trugschluss', r).slice(-2)).toEqual(['V', 'vi']);
      const h = cadencePhrase('halbschluss', r);
      expect(h[3]).toBe('V'); expect(h[0]).toBe('I'); expect(h[1]).not.toBe(h[2]);
    }
    const it = ear_cadence({}, 7, ctx);
    expect(it.answer.kind === 'choice' && it.answer.options).toContain(CADENCES.trugschluss.label);
  });
  it('Basslinie: tiefster Ton jedes Akkords ist die erwartete Stufe', () => {
    for (let s = 1; s < 200; s++) {
      const it = ear_bass_line({}, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'sequence') throw new Error();
      const ev = it.prompt.sound.events;
      const tonicPc = ev[0].midi[0] % 12; // erster Akkord I in Grundstellung
      expect(it.answer.expected[0]).toBe('1');
      ev.forEach((e, i) => {
        const low = Math.min(...e.midi);
        expect(low).toBe(e.midi[0]);
        expect(MAJOR[Number(it.answer.kind === 'sequence' && it.answer.expected[i]) - 1]).toBe(((low - tonicPc) % 12 + 12) % 12);
      });
    }
  });
  it('Melodiediktat: leitereigen, schrittweiser Schluss auf dem Grundton, erster Ton genannt', () => {
    for (let s = 1; s < 200; s++) {
      const it = ear_melody_dictation({ notes: 7 }, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'sequence') throw new Error();
      const midis = it.prompt.sound.events.map((e) => e.midi[0]);
      expect(midis).toHaveLength(7);
      const tonic = it.answer.options[0];
      expect(it.answer.expected.at(-1)).toBe(tonic);
      expect(Math.abs(midis[6] - midis[5])).toBeLessThanOrEqual(2);
      for (const x of it.answer.expected) expect(it.answer.options).toContain(x);
      expect(it.prompt.text).toContain(`Der erste Ton ist ${it.answer.expected[0]}.`);
    }
  });
  it('Rhythmusdiktat füllt genau die Takte', () => {
    for (let s = 1; s < 100; s++) {
      const it = ear_rhythm_dictation({ bars: 2 }, s, ctx);
      if (it.prompt.kind !== 'audio') throw new Error();
      const last = it.prompt.sound.events.at(-1)!;
      const total = last.at + last.dur / 0.85;
      expect(total).toBeCloseTo(8);
    }
  });
  it('Intervall in Melodie: Antwort passt zur Halbtonzahl der genannten Töne, keine Prime', () => {
    const ST = ['m2', 'M2', 'm3', 'M3', 'P4', 'A4', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
    for (let s = 1; s < 300; s++) {
      const it = ear_melody_interval({ notes: 5, mode: 'both' }, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'choice') throw new Error();
      const midis = it.prompt.sound.events.map((e) => e.midi[0]);
      expect(midis).toHaveLength(5);
      const ord = ['ersten', 'zweiten', 'dritten', 'vierten', 'fünften'];
      const k = ord.findIndex((w) => it.prompt.text.includes(`dem ${w} und`));
      expect(k).toBeGreaterThanOrEqual(0);
      const semis = Math.abs(midis[k + 1] - midis[k]);
      expect(semis).toBeGreaterThan(0);
      expect(ST[it.answer.correct]).toBe(it.category);
      expect(it.answer.correct + 1).toBe(semis);
      for (const m of midis) { expect(m).toBeGreaterThanOrEqual(40); expect(m).toBeLessThanOrEqual(84); }
    }
    expect(diatonicIntervalId(3, 6)).toBe('A4');
    expect(diatonicIntervalId(4, 6)).toBe('d5');
    expect(diatonicIntervalId(2, 5)).toBeNull();
  });
  it('Zusammengesetzte Intervalle: harmonisch, Erklärung führt auf das einfache Intervall zurück', () => {
    for (let s = 1; s < 100; s++) {
      const it = ear_interval({ intervals: ['m9', 'M10', 'P12', 'M13'], playback: 'harmonic' }, s, ctx);
      if (it.prompt.kind !== 'audio') throw new Error();
      const [a, b] = it.prompt.sound.events[0].midi;
      expect(b - a).toBeGreaterThan(12);
      expect(it.explanation).toMatch(/Oktave \+ (kleine Sekunde|große Terz|reine Quinte|große Sexte)/);
    }
  });
});
