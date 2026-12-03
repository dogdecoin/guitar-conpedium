// Stimmführungs-Regelprüfung: bekannte Fehler werden erkannt, Musterlösungen sind regelgerecht.
import { test, expect } from 'vitest';
import { allKeys } from '../../../db/src/music/keys.ts';
import { checkSatz, parseRoman, solveSatz, bassLine, type Pitch } from '../../../db/src/music/voiceleading.ts';
import { SATZ_AUFGABEN, parsePitches } from './Satzpruefung.tsx';

const C = allKeys().find((k) => k.id === 'C-major')!;
const a = allKeys().find((k) => k.id === 'A-minor') ?? allKeys().find((k) => k.mode === 'minor' && k.fifths === 0)!;
const ch = (t: string) => parsePitches(t).pitches;
const rules = (k: typeof C, chords: Pitch[][], romans: string) => checkSatz(k, chords, romans.split(' ').map((r) => parseRoman(k, r))).map((f) => f.rule);

test('Musterlösungen für alle Aufgaben in allen Tonarten bis drei Vorzeichen sind fehlerfrei', () => {
  for (const t of SATZ_AUFGABEN) for (const k of allKeys().filter((x) => x.mode === t.mode && Math.abs(x.fifths) <= 3)) {
    const specs = t.romans.split(' ').map((r) => parseRoman(k, r)!);
    expect(specs.every(Boolean)).toBe(true);
    const sol = solveSatz(k, specs, bassLine(specs));
    expect(sol).not.toBeNull();
    expect(checkSatz(k, sol!, specs).filter((f) => f.severity === 'fehler')).toEqual([]);
  }
});

test('Lehrbuchbeispiel I – IV – V – I ist fehlerfrei', () => {
  expect(rules(C, [ch('C5 G4 E4 C3'), ch('C5 A4 F4 F3'), ch('H4 G4 D4 G3'), ch('C5 G4 E4 C3')], 'I IV V I')).toEqual([]);
});

test('Parallelen, verdeckte Oktave, Kreuzung, Abstand, Leitton, Septime, übermäßige Sekunde werden erkannt', () => {
  expect(rules(C, [ch('G4 E4 C4 C3'), ch('A4 F4 D4 D3')], 'I ii')).toContain('parallele');
  expect(rules(C, [ch('G4 E4 C4 C3'), ch('D4 H3 G3 G2')], 'I V')).toContain('parallele'); // Quinte C–G zu G–D zwischen Bass und Sopran
  expect(rules(C, [ch('E4 C4 G3 C3'), ch('G4 D4 H3 G3')], 'I V')).toContain('verdeckt');
  expect(rules(C, [ch('C5 E4 G4 C3')], 'I')).toContain('kreuzung');
  expect(rules(C, [ch('E5 C4 G3 C3')], 'I')).toContain('abstand');
  expect(rules(C, [ch('H4 D4 H3 G2')], 'V')).toContain('leitton.verdoppelt');
  expect(rules(C, [ch('H4 G4 D4 G3'), ch('A4 E4 C4 A2')], 'V vi')).toContain('leitton');
  expect(rules(C, [ch('F4 H3 D3 G2'), ch('G4 C4 E3 C3')], 'V7 I')).toContain('septime');
  expect(rules(a, [ch('A4 F4 C4 F3'), ch('H4 Gis4 E4 E3')], 'VI V')).toContain('uebermaessig');
  expect(rules(C, [ch('C5 G4 E4 C3')], 'V')).toContain('akkordton');
});
