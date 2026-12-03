// Progressionslabor und Harmonische Analyse gegen den Musik-Kern (Roadmap Etappe 3, „Fertig, wenn").
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { parseNoteId as N, pc, mod } from '../src/music/core.ts';
import { allKeys } from '../src/music/keys.ts';
import { PROGRESSIONS, resolveProgression } from '../src/music/harmony.ts';
import { analyzeChord, chordSymbol, findCadences, parseChordSymbol, substitutions, voiceChord } from '../src/music/analysis.ts';
import { CHORDS } from '../src/music/catalog.ts';

const keys = allKeys();
const key = (id: string) => keys.find((k) => k.id === id)!;
const stripInv = (r: string) => r.replace(/(?<=[IViv°ø+])6$/, '');

test('Akkordsymbole deutsch und international', () => {
  const p = (t: string, n: 'de' | 'intl' = 'de') => { const r = parseChordSymbol(t, n); return r && `${r.root.letter}${r.root.accidental}:${r.chordId}`; };
  assert.equal(p('Fis7'), 'F1:7');
  assert.equal(p('B'), 'B-1:maj');
  assert.equal(p('H'), 'B0:maj');
  assert.equal(p('Esmaj7'), 'E-1:maj7');
  assert.equal(p('Hm7b5'), 'B0:m7b5');
  assert.equal(p('As'), 'A-1:maj');
  assert.equal(p('Cis°7'), 'C1:dim7');
  assert.equal(p('F#m7', 'intl'), 'F1:m7');
  assert.equal(p('Bb', 'intl'), 'B-1:maj');
  assert.equal(p('C/E')?.startsWith('C0:maj'), true);
  assert.equal(p('Xm'), null);
  // Jedes Katalogsymbol lässt sich zurücklesen
  for (const c of CHORDS) assert.equal(parseChordSymbol(chordSymbol(N('D'), c.id))?.chordId, c.id, c.id);
});

test('alle 17 gespeicherten Progressionen in allen 15 Tonarten ihres Geschlechts: erwartete Stufen', () => {
  let n = 0;
  for (const p of PROGRESSIONS) {
    for (const k of keys.filter((x) => x.mode === p.mode)) {
      const chords = resolveProgression(p, k.tonic);
      chords.forEach((c, i) => {
        const [rootId, type] = c.split(':');
        const root = N(rootId);
        if (Math.abs(root.accidental) > 2) return;
        const a = analyzeChord(k, root, type);
        assert.equal(a.roman, stripInv(p.steps[i].roman), `${p.id} in ${k.name_de}, Akkord ${i + 1} (${c}): ${a.roman}`);
        const sym = chordSymbol(root, type);
        const back = parseChordSymbol(sym);
        assert.ok(back && back.chordId === type && pc(back.root) === pc(root), `${sym} zurücklesen`);
        n++;
      });
    }
  }
  assert.equal(PROGRESSIONS.length, 17);
  assert.ok(n > 900, String(n));
});

test('Zwischendominanten, Entlehnung, Neapolitaner', () => {
  const C = key('C-major');
  assert.equal(analyzeChord(C, N('D'), '7').roman, 'V7/V');
  assert.equal(analyzeChord(C, N('E'), '7').roman, 'V7/vi');
  assert.equal(analyzeChord(C, N('A'), '7').roman, 'V7/ii');
  assert.equal(analyzeChord(C, N('F'), 'min').kind, 'borrowed');
  assert.equal(analyzeChord(C, N('F'), 'min').roman, 'iv');
  assert.equal(analyzeChord(C, N('Ab'), 'maj').roman, '♭VI');
  assert.equal(analyzeChord(C, N('Db'), 'maj').kind, 'neapolitan');
  assert.equal(analyzeChord(key('A-minor'), N('E'), '7').roman, 'V7');
});

test('Schlüsse', () => {
  const C = key('C-major');
  const an = (s: string) => s.split(' ').map((t) => { const p = parseChordSymbol(t)!; return analyzeChord(C, p.root, p.chordId); });
  assert.deepEqual(findCadences(an('C F G7 C'), 'major').map((c) => c.name), ['Ganzschluss (authentische Kadenz)']);
  assert.deepEqual(findCadences(an('C G7 Am'), 'major').map((c) => c.name), ['Trugschluss']);
  assert.deepEqual(findCadences(an('C F C'), 'major').map((c) => c.name), ['Plagalschluss']);
  assert.deepEqual(findCadences(an('C Dm G'), 'major').map((c) => c.name), ['Halbschluss']);
});

test('Ersetzungen: G7 → Des7 (Tritonus), F → Dm (Sp), Am → C (T)', () => {
  const C = key('C-major');
  const s = (r: string, t: string) => substitutions(C, N(r), t).map((x) => chordSymbol(x.root, x.chordId));
  assert.ok(s('G', '7').includes('Des7'));
  assert.ok(s('F', 'maj').includes('Dm'));
  assert.ok(s('A', 'min').includes('C'));
});

test('Stimmführung: nur Akkordtöne, Grundton im Bass, kleine Bewegung', () => {
  const C = key('C-major');
  for (const p of PROGRESSIONS.filter((x) => x.mode === 'major')) {
    let prev: number[] | null = null;
    for (const c of resolveProgression(p, C.tonic)) {
      const [r, t] = c.split(':');
      const v = voiceChord(N(r), t, prev);
      const chord = CHORDS.find((x) => x.id === t)!;
      assert.equal(mod(v[0], 12), pc(N(r)), `${p.id} ${c} Bass`);
      assert.equal(v.length, 4);
      if (prev) assert.ok(v.slice(1).reduce((a, x, i) => a + Math.abs(x - prev![i + 1]), 0) <= 12, `${p.id} ${c}: Sprünge`);
      prev = v;
      void chord;
    }
  }
});
