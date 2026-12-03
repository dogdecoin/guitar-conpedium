// Lektions-Pipeline: Aufbau, Direktiven, Verweise, und fachliche Richtigkeit der Musterlektion.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseLessonFile, validateLesson, BLOCK_TYPES, LessonError, type LessonContext } from '../src/seed/lessons.ts';
import { plainText, LESSONS_ROOT } from '../src/seed/build-content-db.ts';
import { CHORDS } from '../src/music/catalog.ts';
import { allSpelledNotes, nameDe, spell } from '../src/music/core.ts';

const ctx: LessonContext = {
  lessons: new Set(['M10.L02', 'M10.L08', 'M10.L09']),
  references: new Set(['kostka2018', 'aldwell2011', 'de1976', 'ziegenruecker', 'levine1995', 'gotham']),
  exercises: new Set(['ex.akk.sept.buchstabieren']),
  glossary: new Set(['dreiklang', 'umkehrung_akkord', 'septakkord']),
  objectives: new Set(['akk.drei.bau']),
};

const required = BLOCK_TYPES.filter((b) => b.required).map((b) => `## ${b.heading}\n\nText.`).join('\n\n');
const minimal = (extra = '', head = 'lektion: M10.L08\nquellen:\n  - kostka2018') => `---\n${head}\n---\n\n${required}\n${extra}`;

test('Minimale Lektion ist gültig', () => {
  const lf = parseLessonFile(minimal());
  assert.equal(lf.blocks.length, 10);
  assert.deepEqual(validateLesson(lf, ctx), []);
});

test('Fehlende oder vertauschte Abschnitte, unbekannte Quellen und Verweise werden gemeldet', () => {
  const noLit = minimal().replace('## Literatur\n\nText.', '');
  assert.match(validateLesson(parseLessonFile(noLit), ctx).join('\n'), /Pflichtabschnitt „Literatur" fehlt/);
  const swapped = minimal().replace('## Definition', '## XX').replace('## Erklärung', '## Definition').replace('## XX', '## Erklärung');
  assert.match(validateLesson(parseLessonFile(swapped), ctx).join('\n'), /Reihenfolge/);
  assert.match(validateLesson(parseLessonFile(minimal('', 'lektion: M10.L08\nquellen:\n  - erfunden2020')), ctx).join('\n'), /unbekannte Quelle/);
  const badLink = minimal().replace('## Definition\n\nText.', '## Definition\n\nSiehe [x](/glossar/gibtsnicht).');
  assert.match(validateLesson(parseLessonFile(badLink), ctx).join('\n'), /zeigt ins Leere/);
  assert.throws(() => parseLessonFile(minimal('## Quatsch\n\nText.')), LessonError);
});

test('Direktiven werden geprüft', () => {
  const withDir = (d: string) => validateLesson(parseLessonFile(minimal(`\n## Randnotiz\n\n${d}\n`)), ctx).join('\n');
  assert.equal(withDir(':::noten{takt=4/4}\nC4/4 D4 E4 F4 |\n:::'), '');
  assert.match(withDir(':::noten{takt=4/4}\nC4/4 D4 E4 |\n:::'), /Takt 1/);
  assert.match(withDir(':::griffbild{griff=gibtsnicht}\n:::'), /unbekanntes Griffbild/);
  assert.match(withDir(':::griffbrett{grundton=X akkord=7}\n:::'), /unbekannter Grundton/);
  assert.match(withDir(':::uebung{id=ex.nein}\n:::'), /unbekannte Übung/);
  assert.match(withDir(':::foo\n:::'), /unbekannte Direktive/);
  assert.throws(() => parseLessonFile(minimal('\n## Randnotiz\n\n:::noten\nC4/1 |\n')), /ohne schließendes/);
});

test('plainText entfernt Direktiven und Markdown', () => {
  assert.equal(plainText('**Fett** und [Link](/glossar/x)\n:::noten{takt=4/4}\nC4/1 |\n:::\nEnde'), 'Fett und Link Ende');
});

// Fachliche Prüfung: jede Buchstabierung „Symbol = Töne" in der Musterlektion muss zur Musik-Engine passen.
test('Musterlektion § 10.8: alle Buchstabierungen stimmen', () => {
  const text = readFileSync(join(LESSONS_ROOT, 'M10/L08-septakkorde.md'), 'utf8');
  const byName = new Map(allSpelledNotes().map((n) => [nameDe(n), n]));
  const SYM: Record<string, string> = { '7': '7', m7: 'm7', maj7: 'maj7', 'ø7': 'm7b5', 'm7♭5': 'm7b5', '°7': 'dim7', 'm(maj7)': 'mmaj7', 'maj7♯5': 'maj7s5' };
  const roots = [...byName.keys()].sort((a, b) => b.length - a.length).join('|');
  const re = new RegExp(`\\b(${roots})\\s?(m\\(maj7\\)|maj7♯5|maj7|m7♭5|m7|ø7|°7|7) = ((?:[A-H][a-z]* ?){4})`, 'g');
  let checked = 0;
  for (const m of text.matchAll(re)) {
    const chord = CHORDS.find((c) => c.id === SYM[m[2]])!;
    const want = spell(byName.get(m[1])!, chord.tones.map((t) => t.iv)).map(nameDe).join(' ');
    assert.equal(m[3].trim(), want, `${m[1]}${m[2]}`);
    checked++;
  }
  // Tabellenzeilen auf C: „| 1 3 5 7 | C E G H |"
  for (const m of text.matchAll(/\| C(m\(maj7\)|maj7♯5|maj7|m7♭5|m7|°7|7)(?: oder Cø7)? \|.*\| ((?:[A-H][a-z]* ?){4}) \|/g)) {
    const chord = CHORDS.find((c) => c.id === SYM[m[1]])!;
    assert.equal(m[2].trim(), spell(byName.get('C')!, chord.tones.map((t) => t.iv)).map(nameDe).join(' '), 'C' + m[1]);
    checked++;
  }
  assert.ok(checked >= 15, `nur ${checked} Buchstabierungen gefunden`);
});

test('Lektionsordner liegt neben docs', () => {
  assert.equal(LESSONS_ROOT, resolve(import.meta.dirname, '../../content/lessons'));
});
