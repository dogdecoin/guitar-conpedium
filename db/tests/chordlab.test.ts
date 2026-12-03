// Akkordlabor gegen bekannte Werte (Roadmap Etappe 3: jede Funktion gegen den Musik-Kern getestet).
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { parseNoteId as N, pc, mod, intervalSemitones, parseIntervalId } from '../src/music/core.ts';
import { CHORDS } from '../src/music/catalog.ts';
import { TUNINGS, stringMidis } from '../src/music/guitar.ts';
import { chordOccurrences, chordRelations, computeVoicings, stackedIntervals, voicingNoteNames } from '../src/music/chordlab.ts';

const str = (f: (number | null)[]) => f.map((x) => (x === null ? 'x' : x > 9 ? `(${x})` : String(x))).join('');

test('Aufbau in Terzen', () => {
  assert.deepEqual(stackedIntervals('maj'), [4, 3]);
  assert.deepEqual(stackedIntervals('m7b5'), [3, 3, 4]);
  assert.deepEqual(stackedIntervals('dim7'), [3, 3, 3]);
});

test('Funktionen: G7 ist Dominante in C-Dur und c-Moll (harmonisch), Dm7 ist ii in C-Dur', () => {
  const g7 = chordOccurrences(N('G'), '7');
  assert.ok(g7.some((o) => o.key === 'C-major' && o.degree === 5));
  assert.ok(g7.some((o) => o.key === 'C-minor' && o.scale === 'harmonic_minor' && o.degree === 5));
  assert.ok(!g7.some((o) => o.key === 'G-major'));
  const dm7 = chordOccurrences(N('D'), 'm7');
  assert.ok(dm7.some((o) => o.key === 'C-major' && o.roman.startsWith('ii')));
  assert.ok(dm7.some((o) => o.key === 'F-major' && o.degree === 6));
  assert.ok(dm7.some((o) => o.key === 'Bb-major' && o.degree === 3));
});

test('Beziehungen: C6 hat dieselben Töne wie Am7; C-Dur ist in Am7 und Cmaj7 enthalten', () => {
  const c6 = chordRelations(N('C'), '6');
  assert.ok(c6.some((r) => r.kind === 'same' && r.chordId === 'm7' && r.root.letter === 'A' && r.root.accidental === 0));
  const c = chordRelations(N('C'), 'maj');
  for (const [l, id] of [['A', 'm7'], ['C', 'maj7'], ['C', '7'], ['C', '6']] as const) {
    assert.ok(c.some((r) => r.kind === 'plus' && r.chordId === id && r.root.letter === l && r.root.accidental === 0), `${l}${id}`);
  }
  const bdim7 = chordRelations(N('B'), 'dim7');
  assert.equal(bdim7.filter((r) => r.kind === 'same' && r.chordId === 'dim7').length, 3, 'vermindert: drei weitere Namen derselben Töne');
});

test('berechnete Griffbilder enthalten die bekannten offenen Griffe', () => {
  const has = (root: string, id: string, s: string) => assert.ok(computeVoicings(N(root), id).some((v) => str(v.frets) === s), `${root} ${id} ${s}: ${computeVoicings(N(root), id).map((v) => str(v.frets)).join(' ')}`);
  has('C', 'maj', 'x32010');
  has('G', 'maj', '320003');
  has('A', 'min', 'x02210');
  has('E', 'maj', '022100');
  has('E', '7', '020100');
  has('D', 'maj', 'xx0232');
  has('F', 'maj', '133211');
  has('A', 'maj', 'x02220');
});

test('jedes berechnete Griffbild ist richtig: nur Akkordtöne, Grundton im Bass, Pflichttöne vollständig, greifbar', () => {
  const open = stringMidis(TUNINGS[0]);
  const roots = ['C', 'Cs', 'Db', 'D', 'Eb', 'E', 'F', 'Fs', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  let total = 0;
  for (const c of CHORDS) {
    const semis = c.tones.map((t) => mod(intervalSemitones(parseIntervalId(t.iv)), 12));
    const req = c.tones.filter((t) => !t.omissible).map((t) => mod(intervalSemitones(parseIntervalId(t.iv)), 12));
    for (const r of roots) {
      const root = N(r);
      for (const v of computeVoicings(root, c.id)) {
        total++;
        const played = v.frets.map((f, i) => (f === null ? null : mod(open[i] + f - pc(root), 12))).filter((x): x is number => x !== null);
        assert.equal(played[0], 0, `${r}${c.symbol} ${str(v.frets)}: Bass`);
        assert.ok(played.every((p) => semis.includes(p)), `${r}${c.symbol} ${str(v.frets)}: fremder Ton`);
        assert.ok(req.every((p) => played.includes(p)), `${r}${c.symbol} ${str(v.frets)}: Pflichtton fehlt`);
        const fr = v.frets.filter((f): f is number => f !== null && f > 0);
        if (fr.length) assert.ok(Math.max(...fr) - Math.min(...fr) <= 3, `${r}${c.symbol} ${str(v.frets)}: Spannweite`);
        assert.ok(v.fingers <= 4);
        assert.ok(!voicingNoteNames(root, c.id, v.frets).includes('?'));
      }
    }
  }
  assert.ok(total > 500, 'genug Griffbilder: ' + total);
});
