import { test, expect } from 'vitest';
import { parseNotation, checkMeasures, parsePitch, midiOfPitch, assignFrets, durationValue, NotationError } from '../src/music/notation.ts';
import { noteId } from '../src/music/core.ts';

test('Tonnamen deutsch: H, B, Fis, Es, Heses', () => {
  expect(noteId(parsePitch('H3').note)).toBe('B');
  expect(noteId(parsePitch('B3').note)).toBe('Bb');
  expect(noteId(parsePitch('Fis4').note)).toBe('Fs');
  expect(noteId(parsePitch('Es4').note)).toBe('Eb');
  expect(noteId(parsePitch('Heses3').note)).toBe('Bbb');
  expect(midiOfPitch(parsePitch('C4'))).toBe(60);
  expect(midiOfPitch(parsePitch('Ces4'))).toBe(59);
  expect(() => parsePitch('X4')).toThrow(NotationError);
  expect(() => parsePitch('Bes4')).toThrow(/Unbekannter Tonname/);   // deutsch heißt es B
});

test('Dauern, Punkte, Akkorde, Pausen, Takte', () => {
  const n = parseNotation('D4/8 E4 F4 G4 A4/2 | [C4 E4 G4 H4]/2. p/4');
  expect(n.measures).toHaveLength(2);
  expect(n.measures[0].map((e) => e.dur.den)).toEqual([8, 8, 8, 8, 2]);
  expect(n.measures[1][0].kind).toBe('chord');
  expect(durationValue({ den: 2, dots: 1 })).toBe(0.75);
  expect(checkMeasures(n, '4/4')).toBeNull();
  expect(checkMeasures(parseNotation('C4/4 D4 E4'), '4/4')).toMatch(/Takt 1 hat 3\/4/);
  expect(checkMeasures(parseNotation('C4/4. D4/8 E4/2'), '4/4')).toBeNull();
});

test('Griffbrett-Zuordnung (oktavierender Violinschlüssel)', () => {
  // geschriebenes E4 klingt als E3 = leere D-Saite + 2 → tiefste Lage: 4. Saite, 2. Bund
  expect(assignFrets([parsePitch('E4')])).toEqual([{ string: 4, fret: 2 }]);
  // geschriebenes E3 klingt als E2 = leere 6. Saite
  expect(assignFrets([parsePitch('E3')])).toEqual([{ string: 6, fret: 0 }]);
  // C-Dur offen, geschrieben eine Oktave höher: C4 E4 G4 C5 E5 → x32010
  const c = assignFrets(['C4', 'E4', 'G4', 'C5', 'E5'].map(parsePitch));
  expect(c).toEqual([{ string: 5, fret: 3 }, { string: 4, fret: 2 }, { string: 3, fret: 0 }, { string: 2, fret: 1 }, { string: 1, fret: 0 }]);
  // erzwungene Saite
  expect(assignFrets([parsePitch('H4:3')])).toEqual([{ string: 3, fret: 4 }]);
  // zu tief für die Gitarre
  expect(assignFrets([parsePitch('C3')])).toBeNull();
  // Griffbrett der klassischen Gitarre reicht bis Bund 19: e¹ auf der A-Saite, nicht weiter
  expect(assignFrets([parsePitch('E5:5')])).toEqual([{ string: 5, fret: 19 }]);
  expect(assignFrets([parsePitch('E5:6')])).toBeNull();
});
