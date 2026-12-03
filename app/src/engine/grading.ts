// Bewertung von Antworten (Architektur 10.1, Rahmenwerk 5). Rückmeldung sachlich, ohne Lob.
import type { Note } from '../../../db/src/music/core.ts';
import type { Answer, Grade, GenContext, Item, Pos, Response, Result } from './types.ts';
import { noteLabel, chordLabel, parseChordSymbol, parseNoteList, samePitchClass, sameSpelling } from './names.ts';

export interface RhythmTolerance {
  /** Abweichung, die noch als genau gilt (ms) */ okMs: number;
  /** Abweichung, die noch als getroffen gilt (ms) */ maxMs: number;
  /** gemessene Eingabelatenz, wird abgezogen (ms) */ latencyMs: number;
}
// [D] Startwerte; einstellbar in den Einstellungen (Architektur 10.4).
export const DEFAULT_RHYTHM_TOLERANCE: RhythmTolerance = { okMs: 60, maxMs: 120, latencyMs: 0 };

export interface GradeOptions extends GenContext { rhythm?: RhythmTolerance }

const g = (result: Result, score: number, expected: string, given: string, feedback: string, extra: Partial<Grade> = {}): Grade =>
  ({ result, score, expected, given, feedback, ...extra });

export function grade(item: Item, response: Response, opts: GradeOptions): Grade {
  const a = item.answer;
  switch (a.kind) {
    case 'choice': return gradeChoice(item, a, response);
    case 'notes': return gradeNotes(a, response, opts);
    case 'text': return gradeText(a, response);
    case 'chord': return gradeChord(a, response, opts);
    case 'fret': return gradeFret(a, response);
    case 'sequence': return gradeSequence(a, response);
    case 'rhythm': return gradeRhythm(a, response, opts.rhythm ?? DEFAULT_RHYTHM_TOLERANCE);
    case 'self': return gradeSelf(response);
  }
}

function expectKind<K extends Response['kind']>(r: Response, k: K): Extract<Response, { kind: K }> {
  if (r.kind !== k) throw new Error(`Antwort vom Typ ${r.kind} passt nicht zur Aufgabe (${k} erwartet)`);
  return r as Extract<Response, { kind: K }>;
}

function gradeChoice(item: Item, a: Extract<Answer, { kind: 'choice' }>, r: Response): Grade {
  const { index } = expectKind(r, 'choice');
  const expected = a.options[a.correct], given = a.options[index] ?? '–';
  if (index === a.correct) return g('correct', 1, expected, given, `Richtig: ${expected}.`);
  const cats = item.optionCategories;
  const confusion = cats && cats[a.correct] !== undefined && cats[index] !== undefined ? [cats[a.correct], cats[index]] as [string, string] : undefined;
  return g('wrong', 0, expected, given, `Gewählt: ${given}. Richtig ist ${expected}.`, { confusion });
}

function gradeNotes(a: Extract<Answer, { kind: 'notes' }>, r: Response, ctx: GenContext): Grade {
  const { text } = expectKind(r, 'text');
  const given = parseNoteList(text, ctx.naming);
  const expected = a.expected.map((n) => noteLabel(n, ctx.naming)).join(' ');
  const givenLabel = given.map((n) => (n ? noteLabel(n, ctx.naming) : '?')).join(' ');
  if (given.some((n) => n === null)) {
    return g('wrong', 0, expected, text.trim(), `Nicht alle Eingaben sind Tonnamen. Erwartet: ${expected}.`);
  }
  const notes = given as Note[];
  const same = a.pitchClassOnly ? samePitchClass : sameSpelling;
  let hits: number;
  if (a.ordered) {
    hits = a.expected.filter((n, i) => notes[i] && same(n, notes[i])).length;
  } else {
    const rest = [...notes];
    hits = 0;
    for (const n of a.expected) {
      const k = rest.findIndex((x) => same(n, x));
      if (k >= 0) { hits++; rest.splice(k, 1); }
    }
  }
  const exact = hits === a.expected.length && notes.length === a.expected.length;
  if (exact) return g('correct', 1, expected, givenLabel, `Richtig: ${expected}.`);
  // Klang stimmt, Schreibweise nicht: eigene Rückmeldung (Rechtschreibung zählt, Rahmenwerk 2)
  if (!a.pitchClassOnly && notes.length === a.expected.length && a.expected.every((n, i) => (a.ordered ? samePitchClass(n, notes[i]) : notes.some((x) => samePitchClass(n, x))))) {
    return g('partial', 0.5, expected, givenLabel, `Die Töne klingen richtig, sind aber enharmonisch anders geschrieben. Richtig ist ${expected}: Jeder Buchstabe kommt einmal vor.`);
  }
  const score = Math.max(0, hits - Math.max(0, notes.length - a.expected.length)) / a.expected.length;
  return g(score >= 0.5 ? 'partial' : 'wrong', score, expected, givenLabel,
    `${hits} von ${a.expected.length} Tönen stimmen${a.ordered ? ' an ihrer Stelle' : ''}. Richtig ist ${expected}.`);
}

const normText = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[„"".]/g, '');

function gradeText(a: Extract<Answer, { kind: 'text' }>, r: Response): Grade {
  const { text } = expectKind(r, 'text');
  const ok = a.accept.some((x) => normText(x) === normText(text));
  return ok ? g('correct', 1, a.display, text.trim(), `Richtig: ${a.display}.`)
    : g('wrong', 0, a.display, text.trim(), `Eingegeben: ${text.trim() || '–'}. Richtig ist ${a.display}.`);
}

function gradeChord(a: Extract<Answer, { kind: 'chord' }>, r: Response, ctx: GenContext): Grade {
  const { text } = expectKind(r, 'text');
  const p = parseChordSymbol(text, ctx.naming);
  if (!p) return g('wrong', 0, a.display, text.trim(), `„${text.trim()}" ist kein lesbares Akkordsymbol. Richtig ist ${a.display}.`);
  const givenLabel = chordLabel(p.root, p.chordType, ctx.naming);
  const rootOk = a.enharmonicRoot ? samePitchClass(a.root, p.root) : sameSpelling(a.root, p.root);
  const typeOk = p.chordType === a.chordType;
  if (rootOk && typeOk) return g('correct', 1, a.display, givenLabel, `Richtig: ${a.display}.`);
  if (typeOk && samePitchClass(a.root, p.root)) {
    return g('partial', 0.5, a.display, givenLabel, `Der Grundton klingt richtig, ist aber anders geschrieben. Richtig ist ${a.display}.`);
  }
  if (rootOk) return g('partial', 0.5, a.display, givenLabel, `Grundton richtig, Akkordtyp nicht. Richtig ist ${a.display}.`, { confusion: [a.chordType, p.chordType] });
  if (typeOk) return g('partial', 0.5, a.display, givenLabel, `Akkordtyp richtig, Grundton nicht. Richtig ist ${a.display}.`);
  return g('wrong', 0, a.display, givenLabel, `Richtig ist ${a.display}.`);
}

const posKey = (p: Pos) => `${p.string}:${p.fret}`;
const posLabel = (p: Pos) => `Saite ${p.string}, ${p.fret === 0 ? 'leer' : p.fret + '. Bund'}`;

function gradeFret(a: Extract<Answer, { kind: 'fret' }>, r: Response): Grade {
  const { picks } = expectKind(r, 'fret');
  const targets = new Set(a.targets.map(posKey));
  const right = picks.filter((p) => targets.has(posKey(p)));
  const wrong = picks.filter((p) => !targets.has(posKey(p)));
  const expected = a.targets.map(posLabel).join('; ');
  const given = picks.map(posLabel).join('; ') || '–';
  if (a.mode === 'any') {
    if (right.length > 0 && wrong.length === 0) return g('correct', 1, expected, given, `Richtig: ${posLabel(right[0])}.`);
    return g('wrong', 0, expected, given, `${wrong.length ? `Falsch markiert: ${wrong.map(posLabel).join('; ')}. ` : ''}Mögliche Stellen: ${expected}.`);
  }
  const uniqueRight = new Set(right.map(posKey)).size;
  const score = Math.max(0, uniqueRight - wrong.length) / targets.size;
  if (uniqueRight === targets.size && wrong.length === 0) return g('correct', 1, expected, given, `Alle ${targets.size} Stellen gefunden.`);
  const missing = a.targets.filter((t) => !right.some((p) => posKey(p) === posKey(t)));
  return g(score >= 0.5 ? 'partial' : 'wrong', score, expected, given,
    `${uniqueRight} von ${targets.size} Stellen gefunden.${missing.length ? ` Es fehlen: ${missing.map(posLabel).join('; ')}.` : ''}${wrong.length ? ` Falsch markiert: ${wrong.map(posLabel).join('; ')}.` : ''}`);
}

function gradeSequence(a: Extract<Answer, { kind: 'sequence' }>, r: Response): Grade {
  const { values } = expectKind(r, 'sequence');
  const expected = a.expected.join(' – '), given = values.join(' – ') || '–';
  const hits = a.expected.filter((x, i) => values[i] === x).length;
  if (hits === a.expected.length && values.length === a.expected.length) return g('correct', 1, expected, given, `Richtig: ${expected}.`);
  const firstWrong = a.expected.findIndex((x, i) => values[i] !== x);
  const confusion = firstWrong >= 0 && values[firstWrong] ? [a.expected[firstWrong], values[firstWrong]] as [string, string] : undefined;
  const score = hits / a.expected.length;
  return g(score >= 0.5 ? 'partial' : 'wrong', score, expected, given,
    `${hits} von ${a.expected.length} richtig. ${firstWrong >= 0 ? `Erste Abweichung an Stelle ${firstWrong + 1}: ${values[firstWrong] ?? 'nichts'} statt ${a.expected[firstWrong]}. ` : ''}Richtig ist ${expected}.`,
    { confusion });
}

/** Taps (ms seit Beginn des Einzählens) den erwarteten Einsätzen zuordnen. */
export function matchTaps(onsetsBeats: number[], bpm: number, countInBeats: number, tapsMs: number[], tol: RhythmTolerance) {
  const beatMs = 60000 / bpm;
  const expectedMs = onsetsBeats.map((b) => (countInBeats + b) * beatMs);
  const taps = tapsMs.map((t) => t - tol.latencyMs).sort((x, y) => x - y);
  const used = new Set<number>();
  const deviations: (number | null)[] = expectedMs.map((e) => {
    let best = -1, bestD = Infinity;
    taps.forEach((t, i) => { const d = Math.abs(t - e); if (!used.has(i) && d < bestD) { best = i; bestD = d; } });
    if (best < 0 || bestD > tol.maxMs) return null;
    used.add(best);
    return Math.round(taps[best] - e);
  });
  const extra = taps.filter((_, i) => !used.has(i) && taps[i] > expectedMs[0] - tol.maxMs).length;
  return { deviations, extra };
}

function gradeRhythm(a: Extract<Answer, { kind: 'rhythm' }>, r: Response, tol: RhythmTolerance): Grade {
  const { tapsMs } = expectKind(r, 'rhythm');
  const { deviations, extra } = matchTaps(a.onsets, a.bpm, a.countInBeats, tapsMs, tol);
  const n = a.onsets.length;
  const hit = deviations.filter((d): d is number => d !== null);
  const precise = hit.filter((d) => Math.abs(d) <= tol.okMs).length;
  const missed = n - hit.length;
  const mean = hit.length ? hit.reduce((s, d) => s + d, 0) / hit.length : 0;
  const tendency = hit.length >= 3 && Math.abs(mean) > tol.okMs / 2 ? (mean < 0 ? `Tendenz: du eilst (im Mittel ${Math.round(-mean)} ms zu früh).` : `Tendenz: du schleppst (im Mittel ${Math.round(mean)} ms zu spät).`) : '';
  const score = Math.max(0, (precise + 0.5 * (hit.length - precise) - extra) / n);
  const expected = `${n} Einsätze`;
  const given = `${tapsMs.length} Anschläge`;
  const parts = [`${precise} von ${n} Einsätzen genau, ${hit.length - precise} ungenau, ${missed} verpasst${extra ? `, ${extra} zusätzlich` : ''}.`, tendency].filter(Boolean);
  const result: Result = precise === n && extra === 0 ? 'correct' : score >= 0.5 && missed <= n / 4 ? 'partial' : 'wrong';
  return g(result, result === 'correct' ? 1 : score, expected, given, parts.join(' '), { deviationsMs: deviations });
}

function gradeSelf(r: Response): Grade {
  const { result } = expectKind(r, 'self');
  const label = { correct: 'gelungen', partial: 'teilweise gelungen', wrong: 'nicht gelungen' }[result];
  return g(result, result === 'correct' ? 1 : result === 'partial' ? 0.5 : 0, '', label, `Eingetragen: ${label}.`);
}

/** Die Musterlösung als Antwort (für Tests und die Anzeige „Lösung zeigen"). */
export function solutionResponse(item: Item, ctx: GenContext, tol: RhythmTolerance = DEFAULT_RHYTHM_TOLERANCE): Response {
  const a = item.answer;
  switch (a.kind) {
    case 'choice': return { kind: 'choice', index: a.correct };
    case 'notes': return { kind: 'text', text: a.expected.map((n) => noteLabel(n, ctx.naming)).join(' ') };
    case 'text': return { kind: 'text', text: a.accept[0] };
    case 'chord': return { kind: 'text', text: chordLabel(a.root, a.chordType, ctx.naming) };
    case 'fret': return { kind: 'fret', picks: a.mode === 'any' ? [a.targets[0]] : a.targets };
    case 'sequence': return { kind: 'sequence', values: a.expected };
    case 'rhythm': return { kind: 'rhythm', tapsMs: a.onsets.map((b) => (a.countInBeats + b) * 60000 / a.bpm + tol.latencyMs) };
    case 'self': return { kind: 'self', result: 'correct' };
  }
}
