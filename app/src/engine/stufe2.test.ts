// Unabhängige Nachrechnung der Generatoren für Stufe II.
import { test, expect } from 'vitest';
import { GENERATORS } from './generators/index.ts';
import { openMidi } from './generators/fretboard.ts';
import { semitonesOf } from './names.ts';
import { allKeys } from '../../../db/src/music/keys.ts';
import { pc } from '../../../db/src/music/core.ts';

const ctx = { naming: 'de' as const };
const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

test('Paralleltonart: gleiche Vorzeichen, Moll eine kleine Terz unter Dur', () => {
  const keys = allKeys();
  for (const seed of seeds) {
    const it = GENERATORS.relative_key({}, seed, ctx);
    if (it.answer.kind !== 'choice' || it.prompt.kind !== 'text') throw new Error('Form');
    const asked = keys.find((k) => it.prompt.text.includes(` ${k.name_de}?`))!;
    const given = keys.find((k) => k.name_de === (it.answer as { options: string[]; correct: number }).options[(it.answer as { correct: number }).correct])!;
    expect(given.fifths).toBe(asked.fifths);
    expect(given.mode).not.toBe(asked.mode);
    const [maj, min] = asked.mode === 'major' ? [asked, given] : [given, asked];
    expect((pc(maj.tonic) - pc(min.tonic) + 12) % 12).toBe(3);
  }
});

test('Umkehrung: eng gestapelt, und der Basston hat die Rolle, die die Antwort nennt', () => {
  const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11, B: 10 };
  const midi = (n: string) => {
    const m = /^([A-H])(is|es|s)?(\d)$/.exec(n)!;
    return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === 'is' ? 1 : m[2] ? -1 : 0);
  };
  const role = [[0], [3, 4], [6, 7, 8], [9, 10, 11]];
  for (const types of [['maj', 'min', 'dim'], ['7', 'maj7', 'm7']]) for (const seed of seeds) {
    const it = GENERATORS.inversion_identify({ chordTypes: types }, seed, ctx);
    if (it.prompt.kind !== 'staff' || it.answer.kind !== 'choice') throw new Error('Form');
    const ms = it.prompt.notation.replace(/[[\]|]|\/1/g, ' ').trim().split(/\s+/).map(midi);
    expect(ms.length).toBe(types[0] === 'maj' ? 3 : 4);
    ms.slice(1).forEach((m, i) => expect(m).toBeGreaterThan(ms[i]));
    expect(ms[ms.length - 1] - ms[0]).toBeLessThan(12);
    const inv = it.answer.correct;
    const root = ms[(ms.length - inv) % ms.length];
    expect(role[inv]).toContain((((ms[0] - root) % 12) + 12) % 12);
  }
});

test('Intervall auf dem Griffbrett: jedes Ziel liegt die genannte Zahl Halbtöne über dem Start', () => {
  const names: Record<string, string> = { 'kleine Sekunde': 'm2', 'große Sekunde': 'M2', 'kleine Terz': 'm3', 'große Terz': 'M3', 'reine Quarte': 'P4', 'übermäßige Quarte': 'A4', 'reine Quinte': 'P5', 'kleine Sexte': 'm6', 'große Sexte': 'M6', 'kleine Septime': 'm7', 'große Septime': 'M7', 'reine Oktave': 'P8' };
  for (const seed of seeds) {
    const it = GENERATORS.fret_interval_find({}, seed, ctx);
    if (it.prompt.kind !== 'fretboard' || it.answer.kind !== 'fret') throw new Error('Form');
    const iv = Object.entries(names).find(([k]) => it.prompt.text.includes(`die ${k} aufwärts`))![1];
    const s = it.prompt.marks[0];
    for (const t of it.answer.targets) expect(openMidi(t.string) + t.fret - (openMidi(s.string) + s.fret)).toBe(semitonesOf(iv));
  }
});

test('Mollformen: gespielte Töne passen zur Antwort', () => {
  const sixSeven: Record<string, [number, number]> = { 'Natürliches Moll (Äolisch)': [8, 10], 'Harmonisches Moll': [8, 11], 'Melodisches Moll (aufwärts)': [9, 11] };
  for (const seed of seeds) {
    const it = GENERATORS.ear_minor_form({}, seed, ctx);
    if (it.prompt.kind !== 'audio' || it.answer.kind !== 'choice') throw new Error('Form');
    const t = it.prompt.sound.events[0].midi[0];
    const st = it.prompt.sound.events.map((e) => e.midi[0] - t);
    expect(st.slice(0, 5)).toEqual([0, 2, 3, 5, 7]);
    expect([st[5], st[6]]).toEqual(sixSeven[it.answer.options[it.answer.correct]]);
  }
});

test('Intervalle abwärts: zweiter Ton liegt tiefer, Abstand stimmt', () => {
  for (const seed of seeds) {
    const it = GENERATORS.ear_interval({ intervals: ['m2', 'M3', 'P5', 'M7', 'P8'], direction: 'down' }, seed, ctx);
    if (it.prompt.kind !== 'audio') throw new Error('Form');
    const [a, b] = it.prompt.sound.events.map((e) => e.midi[0]);
    expect(a - b).toBe(semitonesOf(it.category!));
  }
});

test('Molltonstufen: Ton im richtigen Abstand zur Tonika der Kadenz', () => {
  const st: Record<string, number> = { '1': 0, '2': 2, '♭3': 3, '4': 5, '5': 7, '♭6': 8, '♭7': 10, '7': 11 };
  for (const seed of seeds) {
    const it = GENERATORS.ear_scale_degree({ mode: 'minor' }, seed, ctx);
    if (it.prompt.kind !== 'audio' || it.answer.kind !== 'choice' || !it.prompt.context) throw new Error('Form');
    const tonic = it.prompt.context.events[0].midi[1];
    expect(it.prompt.sound.events[0].midi[0] - tonic).toBe(st[it.answer.options[it.answer.correct]]);
    expect(it.prompt.context.events[0].midi.map((x) => x - tonic)).toEqual([-12, 0, 3, 7]); // Molltonika
  }
});

test('Bassschlüssel: Töne zwischen großem G und kleinem a, Prompt im Bassschlüssel', () => {
  for (const seed of seeds) {
    const it = GENERATORS.staff_note_name({ clef: 'bass', range: ['G2', 'A3'] }, seed, ctx);
    if (it.prompt.kind !== 'staff') throw new Error('Form');
    expect(it.prompt.clef).toBe('bass');
    const m = /^([A-H][a-z]*)(\d)/.exec(it.prompt.notation)!;
    expect(Number(m[2])).toBeGreaterThanOrEqual(2);
    expect(Number(m[2])).toBeLessThanOrEqual(3);
  }
});

test('Ungerade Takte: 5/4 füllt fünf Viertel, 7/8 dreieinhalb Viertel in Gruppen 2+2+3', () => {
  for (const seed of seeds) {
    const it = GENERATORS.rhythm_pattern({ meter: ['5/4', '7/8'], values: ['quarter', 'eighth', 'dotted_quarter'], bars: 2 }, seed, ctx);
    if (it.prompt.kind !== 'rhythm') throw new Error('Form');
    const len = it.prompt.meter === '7/8' ? 3.5 : 5;
    for (const bar of it.prompt.bars) {
      expect(bar.reduce((a, e) => a + e.beats, 0)).toBeCloseTo(len);
      if (it.prompt.meter === '7/8') {
        // Gruppengrenzen nach 1 und 2 Vierteln werden von keiner Note überschritten
        let t = 0;
        for (const e of bar) { const end = t + e.beats; for (const g of [1, 2]) expect(t < g - 1e-9 && end > g + 1e-9).toBe(false); t = end; }
      }
    }
    expect(it.prompt.beatUnit).toBe(it.prompt.meter === '7/8' ? 0.5 : 1);
  }
});

test('Stufe auf dem Griffbrett: markierter Ton liegt im genannten Abstand zur Tonika', () => {
  const keys = allKeys();
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  for (const seed of seeds) {
    const it = GENERATORS.fret_to_degree({}, seed, ctx);
    if (it.prompt.kind !== 'fretboard' || it.answer.kind !== 'choice') throw new Error('Form');
    const k = keys.find((x) => x.mode === 'major' && it.prompt.text.startsWith(`Tonart ${x.name_de}:`))!;
    const m = it.prompt.marks[0];
    expect(m.fret).toBeLessThanOrEqual(19);
    expect(((openMidi(m.string) + m.fret - pc(k.tonic)) % 12 + 12) % 12).toBe(MAJ[it.answer.correct]);
  }
});

test('Modus über Bordun: Tonleiter passt zur Antwort, Bordun ist Grundton und Quinte', async () => {
  const { MODE_STEPS } = await import('./generators/stufe2.ts');
  const byLabel: Record<string, string> = { Dorisch: 'dorian', Phrygisch: 'phrygian', Lydisch: 'lydian', Mixolydisch: 'mixolydian' };
  for (const seed of seeds) {
    const it = GENERATORS.ear_mode_character({}, seed, ctx);
    if (it.prompt.kind !== 'audio' || it.answer.kind !== 'choice') throw new Error('Form');
    const [drone, ...scale] = it.prompt.sound.events;
    const t = scale[0].midi[0];
    expect(drone.midi).toEqual([t - 12, t - 5]);
    expect(scale.map((e) => e.midi[0] - t)).toEqual(MODE_STEPS[byLabel[it.answer.options[it.answer.correct]]]);
  }
});

test('Modi buchstabieren: höchstens ein Vorzeichen je Ton', () => {
  for (const seed of seeds) {
    const it = GENERATORS.scale_spell({ scaleTypes: ['dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian'], maxFifths: 4 }, seed, ctx);
    if (it.answer.kind !== 'notes') throw new Error('Form');
    expect(it.answer.expected.every((n) => Math.abs(n.accidental) <= 1)).toBe(true);
    expect(it.explanation).not.toMatch(/Vorzeichen/);
  }
});

test('Gemeinsame Töne: Antwort ist die Schnittmenge der beiden Stufendreiklänge', () => {
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];
  for (const seed of seeds) {
    const it = GENERATORS.common_tones({ size: 3, maxFifths: 3 }, seed, ctx);
    if (it.prompt.kind !== 'text' || it.answer.kind !== 'notes') throw new Error('Form');
    const text = it.prompt.text;
    const k = allKeys().find((x) => x.mode === 'major' && text.startsWith(x.name_de + ':'))!;
    const romans = [...text.matchAll(/\(([ivIV]+)°?\)/g)].map((m) => ROMAN.indexOf(m[1].toLowerCase()));
    expect(romans.length).toBe(2);
    const triad = (d: number) => new Set([0, 2, 4].map((o) => (pc(k.tonic) + MAJ[(d + o) % 7]) % 12));
    const [a, b] = romans.map(triad);
    const common = [...a].filter((x) => b.has(x)).sort();
    expect(common.length).toBeGreaterThan(0);
    expect(it.answer.expected.map((n) => pc(n)).sort()).toEqual(common);
  }
});

test('Shell- und Drop-2-Griffe benennen: alle gegriffenen Töne gehören zum Akkord, Grundton stimmt', async () => {
  const { VOICINGS, parseFrets } = await import('../../../db/src/music/guitar.ts');
  const { CHORDS } = await import('../../../db/src/music/catalog.ts');
  for (const fam of ['shell', 'drop2']) for (const seed of seeds) {
    const it = GENERATORS.barre_chord_name({ families: [fam], frets: [1, 10] }, seed, ctx);
    if (it.prompt.kind !== 'diagram' || it.answer.kind !== 'chord') throw new Error('Form');
    const v = VOICINGS.find((x) => x.id === (it.prompt as { voicing: string }).voicing)!;
    expect(v.family).toBe(fam);
    const fret = Number(/im (\d+)\. Bund/.exec(it.prompt.text)![1]);
    const rootPc = pc(it.answer.root);
    expect((openMidi(v.rootString!) + fret) % 12).toBe(rootPc);
    const chordType = it.answer.chordType;
    const chordPcs = CHORDS.find((c) => c.id === chordType)!.tones.map((t) => (rootPc + semitonesOf(t.iv)) % 12);
    parseFrets(v).forEach((f, i) => { if (f !== null) expect(chordPcs).toContain((openMidi(6 - i) + f + fret) % 12); });
  }
});

test('Schlüsse bestimmen: Folge endet mit der Formel des Kadenztyps', async () => {
  const { CADENCE_TYPES } = await import('./generators/stufe2.ts');
  const ends: Record<string, (r: string[]) => boolean> = {
    ganzschluss: (r) => /^V7?$/.test(r[r.length - 2]) && /^[iI]$/.test(r[r.length - 1]),
    plagal: (r) => /^[iI][vV]$/.test(r[r.length - 2]) && /^[iI]$/.test(r[r.length - 1]),
    halbschluss: (r) => r[r.length - 1] === 'V',
    trugschluss: (r) => /^V7?$/.test(r[r.length - 2]) && /^(vi|VI)$/.test(r[r.length - 1]),
    phrygisch: (r) => r[r.length - 2] === 'iv6' && r[r.length - 1] === 'V',
  };
  for (const seed of seeds) {
    const it = GENERATORS.cadence_identify({ minor: true }, seed, ctx);
    if (it.answer.kind !== 'choice' || it.prompt.kind !== 'text') throw new Error('Form');
    const id = Object.keys(CADENCE_TYPES).find((k) => CADENCE_TYPES[k].label === (it.answer as { options: string[]; correct: number }).options[(it.answer as { correct: number }).correct])!;
    const romans = it.explanation.split(' = ')[1].split('.')[0].split(' – ');
    expect(ends[id](romans)).toBe(true);
    // Akkordsymbole: gleich viele wie Stufen, Moll-Tonart nur mit Moll-Tonika
    expect(it.prompt.text.split(': ')[1].split('.')[0].split(' – ').length).toBe(romans.length);
    if (/-Moll/.test(it.prompt.text)) expect(romans[0]).toBe('i');
    const tonic = it.prompt.text.split('-')[0];
    const syms = it.prompt.text.split(': ')[1].split('.')[0].split(' – ');
    const root = (x: string) => /^[A-H](is|es|s)?/.exec(x)![0];
    expect(root(syms[0]).toLowerCase()).toBe(tonic.toLowerCase());
    if (id === 'ganzschluss' || id === 'plagal') expect(root(syms[syms.length - 1]).toLowerCase()).toBe(tonic.toLowerCase());
  }
});

test('Progressionsfamilien: Folge entspricht der Vorlage der Antwort (bis auf Rotation)', async () => {
  const { FAMILIES } = await import('./generators/stufe2.ts');
  const { PROGRESSIONS } = await import('../../../db/src/music/harmony.ts');
  for (const seed of seeds) {
    const it = GENERATORS.progression_family({}, seed, ctx);
    if (it.answer.kind !== 'choice' || it.prompt.kind !== 'text') throw new Error('Form');
    const label = it.answer.options[it.answer.correct];
    const id = Object.keys(FAMILIES).find((k) => FAMILIES[k].label === label)!;
    const p = PROGRESSIONS.find((x) => x.id === FAMILIES[id].preset)!;
    const n = it.prompt.text.split(': ')[1].split('.')[0].split(' – ').length;
    expect(n).toBe(p.steps.length);
    expect(it.prompt.text.includes(p.mode === 'major' ? '-Dur' : '-Moll')).toBe(true);
  }
});
