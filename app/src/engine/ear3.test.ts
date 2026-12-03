import { describe, it, expect } from 'vitest';
import { ear_inversion, inversionVoicing } from './generators/ear3.ts';

const ctx = { naming: 'de' as const };

describe('Umkehrungen hören', () => {
  it('Voicing: Bass ist der gewählte Akkordton, Oberstimmen eng darüber', () => {
    expect(inversionVoicing([0, 4, 7], 0, 48)).toEqual([48, 60, 64, 67]);
    expect(inversionVoicing([0, 4, 7], 1, 40)).toEqual([40, 52, 55, 60]);
    expect(inversionVoicing([0, 4, 7, 10], 3, 46)).toEqual([46, 58, 60, 64, 67]);
  });
  it('Antwort entspricht dem Basston, Bass bleibt tief', () => {
    for (const types of [['maj', 'min'], ['7']]) {
      for (let s = 1; s < 200; s++) {
        const it = ear_inversion({ chordTypes: types }, s, ctx);
        if (it.prompt.kind !== 'audio' || it.answer.kind !== 'choice') throw new Error();
        const midis = it.prompt.sound.events[0].midi;
        const bass = midis[0];
        expect(bass).toBeGreaterThanOrEqual(40);
        expect(bass).toBeLessThanOrEqual(51);
        expect(Math.min(...midis.slice(1))).toBeGreaterThanOrEqual(bass + 12);
        // Intervall Bass → Grundton (tiefste Oberstimmen-Lage) passt zur Umkehrung
        const up = midis.slice(1).map((m) => ((m - bass) % 12 + 12) % 12);
        const inv = it.answer.correct;
        const expectedFromBass = types[0] === '7' ? [[4, 7, 10], [3, 6, 8], [3, 5, 9], [2, 6, 9]][inv] : null;
        if (expectedFromBass) for (const x of expectedFromBass) expect(up).toContain(x);
        expect(it.answer.options).toHaveLength(types[0] === '7' ? 4 : 3);
      }
    }
  });
});

import { ear_chromatic_degree, ear_phrase_cadences, CHROMATIC_DEGREES } from './generators/ear3.ts';
import { ear_progression } from './generators/ear.ts';

describe('Harmonisches Hören, Stufe III–IV', () => {
  it('Chromatische Stufe: Zielton liegt passend über der Tonika der Kadenz', () => {
    let chrom = 0;
    for (let s = 1; s < 300; s++) {
      const it = ear_chromatic_degree({}, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'choice' || !it.prompt.context) throw new Error();
      const tonic = it.prompt.context.events[0].midi[1];
      const target = it.prompt.sound.events[0].midi[0];
      expect(target - tonic).toBe(CHROMATIC_DEGREES[it.answer.correct].st);
      if (CHROMATIC_DEGREES[it.answer.correct].label.length > 1) chrom++;
    }
    expect(chrom).toBeGreaterThan(90);
    expect(chrom).toBeLessThan(210);
  });
  it('Progression mit Umkehrungen: Sextakkord hat die Terz im Bass', () => {
    const ST: Record<string, number> = { I: 4, ii: 5, IV: 9, V: 11 };
    for (let s = 1; s < 200; s++) {
      const it = ear_progression({ vocabulary: ['I', 'I6', 'ii', 'ii6', 'IV', 'IV6', 'V', 'V6', 'vi'], length: 4 }, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'sequence') throw new Error();
      const ev = it.prompt.sound.events;
      const tonic = ev[0].midi[1];
      const exp = it.answer.expected;
      exp.forEach((rn, i) => {
        const bass = ev[i].midi[0];
        expect(bass).toBeLessThan(Math.min(...ev[i].midi.slice(1)));
        if (rn.endsWith('6')) expect(((bass - tonic) % 12 + 12) % 12).toBe(ST[rn.slice(0, -1)] % 12);
        if (i > 0) expect(rn.replace(/6$/, '')).not.toBe(exp[i - 1].replace(/6$/, ''));
      });
    }
  });
  it('Phrasen: letzte endet mit Ganzschluss, Antwort passt zu den Akkorden', () => {
    for (let s = 1; s < 100; s++) {
      const it = ear_phrase_cadences({ phrases: 4 }, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'sequence') throw new Error();
      expect(it.answer.expected).toHaveLength(4);
      expect(it.answer.expected[3]).toBe('Ganzschluss');
      expect(it.prompt.sound.events).toHaveLength(16);
      for (const m of it.explanation.matchAll(/Phrase \d: ([^(]+) \((\w+)\)/g)) {
        const chords = m[1].trim().split(' – ');
        expect(chords.at(-1)).toBe(m[2] === 'Ganzschluss' ? 'I' : 'V');
      }
    }
  });
});

import { ear_melody_dictation_long } from './generators/ear3.ts';
import { ear_rhythm_dictation, RHYTHM_CELLS } from './generators/ear2.ts';

describe('Transkription, Stufe III–IV', () => {
  it('Rhythmusdiktat komplex: Takte genau gefüllt, auch 6/8 und Triolen', () => {
    for (let s = 1; s < 200; s++) {
      const it = ear_rhythm_dictation({ bars: 4, meters: ['4/4', '6/8'], cells: ['viertel', 'synkope', 'triole', 'sechzehntel', 'punktiert'] }, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'sequence') throw new Error();
      const six = it.prompt.text.includes('6/8');
      const total = it.answer.expected.reduce((a, lbl) => a + Object.values(RHYTHM_CELLS).find((c) => c.label === lbl)!.beats.reduce((x, y) => x + y, 0), 0);
      expect(total).toBeCloseTo(six ? 12 : 16);
      if (six) expect(it.prompt.context!.events).toHaveLength(6);
    }
  });
  it('Langes Melodiediktat: 15 Töne, Schluss auf dem Grundton, mindestens ein leiterfremder Ton', () => {
    for (let s = 1; s < 150; s++) {
      const it = ear_melody_dictation_long({ bars: 4 }, s, ctx);
      if (it.prompt.kind !== 'audio' || it.answer.kind !== 'sequence') throw new Error();
      const exp = it.answer.expected;
      const opts = it.answer.options;
      expect(exp).toHaveLength(15);
      expect(exp.at(-1)).toBe(opts[0]);
      expect(exp.some((x) => x === opts[7] || x === opts[8])).toBe(true);
      const midis = it.prompt.sound.events.map((e) => e.midi[0]);
      for (let i = 1; i < midis.length; i++) expect(Math.abs(midis[i] - midis[i - 1])).toBeLessThanOrEqual(9);
      for (const x of exp) expect(opts).toContain(x);
    }
  });
});
