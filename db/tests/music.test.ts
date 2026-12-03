// Prüft alle musikalischen Berechnungen gegen bekannte Werte (Brief Regel 5 und 14).
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { parseNoteId as N, nameDe, nameIntl, allSpelledNotes, intervalBetween, intervalId, transpose, spell, noteId,
  intervalSemitones, parseIntervalId, invertInterval, allIntervals, intervalNameDe } from '../src/music/core.ts';
import { SCALES, CHORDS } from '../src/music/catalog.ts';
import { allKeys, diatonicChords, identifyChordType } from '../src/music/keys.ts';
import { TUNINGS, VOICINGS, checkVoicing, stringMidis } from '../src/music/guitar.ts';
import { PROGRESSIONS, resolveProgression } from '../src/music/harmony.ts';

const names = (ns: { letter: string; accidental: number }[]) => ns.map((n) => noteId(n as any)).join(' ');
const scale = (id: string, tonic: string) => names(spell(N(tonic), SCALES.find((s) => s.id === id)!.formula));
const chord = (id: string, root: string) => names(spell(N(root), CHORDS.find((c) => c.id === id)!.tones.map((t) => t.iv)));

test('Tonnamen deutsch und international', () => {
  assert.equal(allSpelledNotes().length, 35);
  const cases: [string, string, string][] = [['B', 'H', 'B'], ['Bb', 'B', 'B♭'], ['Bbb', 'Heses', 'B𝄫'], ['Bs', 'His', 'B♯'],
    ['Eb', 'Es', 'E♭'], ['Ab', 'As', 'A♭'], ['Ebb', 'Eses', 'E𝄫'], ['Abb', 'Asas', 'A𝄫'], ['Fs', 'Fis', 'F♯'], ['Es', 'Eis', 'E♯'],
    ['Db', 'Des', 'D♭'], ['Gb', 'Ges', 'G♭'], ['Cb', 'Ces', 'C♭'], ['Fss', 'Fisis', 'F𝄪'], ['Dbb', 'Deses', 'D𝄫']];
  for (const [id, de, intl] of cases) { assert.equal(nameDe(N(id)), de, id); assert.equal(nameIntl(N(id)), intl, id); }
});

test('Intervalle: Halbtöne, Bestimmung, Umkehrung', () => {
  const semis: Record<string, number> = { P1: 0, m2: 1, M2: 2, m3: 3, M3: 4, P4: 5, A4: 6, d5: 6, P5: 7, m6: 8, M6: 9, m7: 10, M7: 11, P8: 12,
    d7: 9, A2: 3, A5: 8, m9: 13, M9: 14, A9: 15, P11: 17, A11: 18, m13: 20, M13: 21, P15: 24 };
  for (const [id, s] of Object.entries(semis)) assert.equal(intervalSemitones(parseIntervalId(id)), s, id);
  assert.equal(intervalId(intervalBetween(N('E'), N('G'))), 'm3');
  assert.equal(intervalId(intervalBetween(N('Eb'), N('Fs'))), 'A2');
  assert.equal(intervalId(intervalBetween(N('F'), N('B'))), 'A4');
  assert.equal(intervalId(intervalBetween(N('B'), N('F'))), 'd5');
  assert.equal(intervalId(intervalBetween(N('Gs'), N('E'))), 'm6');
  assert.equal(noteId(transpose(N('Gs'), 'm6')), 'E');
  assert.equal(noteId(transpose(N('Bb'), 'M3')), 'D');
  assert.equal(intervalId(invertInterval(parseIntervalId('M3'))), 'm6');
  assert.equal(intervalId(invertInterval(parseIntervalId('A4'))), 'd5');
  assert.equal(intervalId(invertInterval(parseIntervalId('P1'))), 'P8');
  assert.equal(intervalNameDe(parseIntervalId('A4')), 'übermäßige Quarte');
  assert.ok(allIntervals().length > 50);
});

test('Tonleitern', () => {
  assert.equal(scale('major', 'C'), 'C D E F G A B');
  assert.equal(scale('major', 'Fs'), 'Fs Gs As B Cs Ds Es');
  assert.equal(scale('major', 'Db'), 'Db Eb F Gb Ab Bb C');
  assert.equal(scale('natural_minor', 'A'), 'A B C D E F G');
  assert.equal(scale('harmonic_minor', 'A'), 'A B C D E F Gs');
  assert.equal(scale('melodic_minor', 'C'), 'C D Eb F G A B');
  assert.equal(scale('dorian', 'D'), 'D E F G A B C');
  assert.equal(scale('phrygian', 'E'), 'E F G A B C D');
  assert.equal(scale('lydian', 'F'), 'F G A B C D E');
  assert.equal(scale('mixolydian', 'G'), 'G A B C D E F');
  assert.equal(scale('locrian', 'B'), 'B C D E F G A');
  assert.equal(scale('major_pentatonic', 'C'), 'C D E G A');
  assert.equal(scale('minor_pentatonic', 'A'), 'A C D E G');
  assert.equal(scale('blues', 'A'), 'A C D Eb E G');
  assert.equal(scale('whole_tone', 'C'), 'C D E Fs Gs Bb');
  assert.equal(scale('diminished_hw', 'C'), 'C Db Ds E Fs G A Bb');
  assert.equal(scale('diminished_wh', 'C'), 'C D Eb F Gb Ab A B');
  assert.equal(scale('altered', 'G'), 'G Ab As B Cs Eb F');
  assert.equal(scale('phrygian_dominant', 'E'), 'E F Gs A B C D');
  assert.equal(scale('lydian_dominant', 'Db'), 'Db Eb F G Ab Bb Cb');
  // Modi sind Rotationen ihres Elternsystems: gleicher Tonvorrat wie die Eltern-Skala auf der richtigen Stufe
  for (const s of SCALES.filter((x) => x.parent && x.mode_number)) {
    const parent = SCALES.find((p) => p.id === s.parent)!;
    const parentNotes = spell(N('C'), parent.formula);
    const tonic = parentNotes[s.mode_number! - 1];
    const own = spell(tonic, s.formula).map((n) => (12 + ((n.accidental + ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as any)[n.letter]) % 12)) % 12).sort();
    const par = parentNotes.map((n) => (12 + ((n.accidental + ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as any)[n.letter]) % 12)) % 12).sort();
    assert.deepEqual(own, par, s.id);
  }
});

test('Akkorde', () => {
  assert.equal(chord('maj', 'C'), 'C E G');
  assert.equal(chord('min', 'Fs'), 'Fs A Cs');
  assert.equal(chord('aug', 'Ab'), 'Ab C E');
  assert.equal(chord('dim7', 'B'), 'B D F Ab');
  assert.equal(chord('7', 'Eb'), 'Eb G Bb Db');
  assert.equal(chord('m7b5', 'Fs'), 'Fs A C E');
  assert.equal(chord('maj7', 'F'), 'F A C E');
  assert.equal(chord('13', 'G'), 'G B D F A E');
  assert.equal(chord('7alt', 'G'), 'G B F Ab As Cs Eb');
  assert.equal(chord('6', 'C'), 'C E G A');
  assert.equal(identifyChordType(N('D'), [N('D'), N('F'), N('A'), N('C')]), 'm7');
  for (const c of CHORDS) assert.equal(c.tones[0].iv, 'P1', c.id);
  assert.equal(new Set(CHORDS.map((c) => c.id)).size, CHORDS.length);
});

test('Tonarten, Vorzeichen, Parallelen', () => {
  const keys = allKeys();
  assert.equal(keys.length, 30);
  const k = (id: string) => keys.find((x) => x.id === id)!;
  assert.deepEqual(k('Eb-major').signature, ['Bb', 'Eb', 'Ab']);
  assert.deepEqual(k('E-major').signature, ['Fs', 'Cs', 'Gs', 'Ds']);
  assert.equal(k('A-major').relative, 'Fs-minor');
  assert.equal(k('C-minor').relative, 'Eb-major');
  assert.equal(k('C-major').variant, 'C-minor');
  assert.equal(k('Fs-major').name_de, 'Fis-Dur');
  assert.equal(k('Bb-minor').name_de, 'b-Moll');
  assert.equal(k('B-major').name_de, 'H-Dur');
  // Vorzeichen stimmen mit der Dur- bzw. natürlichen Molltonleiter überein
  for (const key of keys) {
    const sc = SCALES.find((s) => s.id === (key.mode === 'major' ? 'major' : 'natural_minor'))!;
    const altered = spell(key.tonic, sc.formula).filter((n) => n.accidental !== 0).map(noteId).sort();
    assert.deepEqual(altered, [...key.signature].sort(), key.id);
  }
});

test('Leitereigene Akkorde', () => {
  const keys = allKeys();
  const dc = (keyId: string, scaleId: string, size: 3 | 4) => diatonicChords(keys.find((x) => x.id === keyId)!)
    .filter((c) => c.scale === scaleId && c.size === size).map((c) => `${noteId(c.root)}:${c.chordType}`).join(' ');
  assert.equal(dc('C-major', 'major', 4), 'C:maj7 D:m7 E:m7 F:maj7 G:7 A:m7 B:m7b5');
  assert.equal(dc('Eb-major', 'major', 3), 'Eb:maj F:min G:min Ab:maj Bb:maj C:min D:dim');
  assert.equal(dc('A-minor', 'harmonic_minor', 4), 'A:mmaj7 B:m7b5 C:maj7s5 D:m7 E:7 F:maj7 Gs:dim7');
  assert.equal(dc('A-minor', 'natural_minor', 3), 'A:min B:dim C:maj D:min E:min F:maj G:maj');
  const romans = diatonicChords(keys.find((x) => x.id === 'C-major')!).filter((c) => c.size === 4).map((c) => c.roman).join(' ');
  assert.equal(romans, 'Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7');
});

test('Stimmungen', () => {
  assert.deepEqual(stringMidis(TUNINGS[0]), [40, 45, 50, 55, 59, 64]);
  assert.deepEqual(stringMidis(TUNINGS.find((t) => t.id === 'drop_d')!), [38, 45, 50, 55, 59, 64]);
  assert.deepEqual(stringMidis(TUNINGS.find((t) => t.id === 'dadgad')!), [38, 45, 50, 55, 57, 62]);
});

test('Griffbilder passen zu ihren Akkordtypen', () => {
  for (const v of VOICINGS) assert.equal(checkVoicing(v), null, v.id);
  assert.equal(new Set(VOICINGS.map((v) => v.id)).size, VOICINGS.length);
});

test('Progressionen', () => {
  for (const p of PROGRESSIONS) {
    const tonic = N(p.mode === 'major' ? 'C' : 'A');
    assert.deepEqual(resolveProgression(p, tonic), p.expectedInC, p.id);
  }
});
