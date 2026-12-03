// Lektionsdateien (content/lessons/**/*.md) lesen und prüfen (SOFTWARE_ARCHITECTURE 10.2, ADR 0010).
//
// Aufbau einer Datei:
//   ---
//   lektion: M10.L08
//   quellen:
//     - kostka2018
//     - gotham: Kapitel „Seventh Chords"
//   ---
//   ## Definition
//   …
//   ## Literatur
//
// Die zehn Pflichtabschnitte (Brief Abschnitt 11) müssen vorhanden sein, in dieser Reihenfolge.
// Musikbeispiele stehen als Direktiven im Text:  :::noten{takt=4/4 tab=ja} … :::
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseNotation, checkMeasures, assignFrets, NotationError, type NotationEvent } from '../music/notation.ts';
import { SCALES, CHORDS } from '../music/catalog.ts';
import { VOICINGS } from '../music/guitar.ts';
import { allSpelledNotes, nameDe } from '../music/core.ts';
import { BLOCK_TYPES } from '../content/blocks.ts';

export { BLOCK_TYPES };

export interface Directive { name: string; attrs: Record<string, string>; body: string; line: number }
export interface LessonBlock { kind: string; heading: string; body: string; directives: Directive[] }
export interface LessonFile { path: string; lessonId: string; sources: { id: string; locator: string | null }[]; blocks: LessonBlock[] }

export interface LessonContext {
  lessons: Set<string>; references: Set<string>; exercises: Set<string>; glossary: Set<string>; objectives: Set<string>;
}

export class LessonError extends Error {}

function parseAttrs(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/([a-zäöüß_-]+)=(?:"([^"]*)"|(\S+))/gi)) out[m[1]] = m[2] ?? m[3];
  return out;
}

export function parseDirectives(body: string, lineOffset = 0): Directive[] {
  const lines = body.split('\n');
  const out: Directive[] = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^:::([a-zäöü]+)(?:\{([^}]*)\})?\s*$/.exec(lines[i]);
    if (!m) continue;
    const start = i;
    const content: string[] = [];
    i++;
    while (i < lines.length && lines[i].trim() !== ':::') content.push(lines[i++]);
    if (i >= lines.length) throw new LessonError(`Zeile ${lineOffset + start + 1}: Direktive :::${m[1]} ohne schließendes :::`);
    out.push({ name: m[1], attrs: parseAttrs(m[2] ?? ''), body: content.join('\n').trim(), line: lineOffset + start + 1 });
  }
  return out;
}

export function parseLessonFile(text: string, path = '(Text)'): LessonFile {
  const src = text.replace(/\r\n?/g, '\n');
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(src);
  if (!fm) throw new LessonError(`${path}: Kopfdaten (--- … ---) fehlen.`);
  let lessonId = '';
  const sources: LessonFile['sources'] = [];
  let inSources = false;
  for (const line of fm[1].split('\n')) {
    if (!line.trim()) continue;
    const kv = /^([a-zäöü]+):\s*(.*)$/.exec(line);
    if (kv) {
      inSources = kv[1] === 'quellen';
      if (kv[1] === 'lektion') lessonId = kv[2].trim();
      else if (kv[1] !== 'quellen') throw new LessonError(`${path}: unbekanntes Kopffeld „${kv[1]}".`);
      continue;
    }
    const item = /^\s+-\s+([a-z0-9_]+)(?::\s*(.+))?$/.exec(line);
    if (item && inSources) { sources.push({ id: item[1], locator: item[2]?.trim() ?? null }); continue; }
    throw new LessonError(`${path}: Kopfzeile nicht verstanden: „${line}".`);
  }
  if (!lessonId) throw new LessonError(`${path}: „lektion:" fehlt.`);
  const bodyStart = fm[0].split('\n').length - 1;
  const rest = src.slice(fm[0].length).split('\n');
  const blocks: LessonBlock[] = [];
  let current: { heading: string; lines: string[]; line: number } | null = null;
  const flush = () => {
    if (!current) return;
    const type = BLOCK_TYPES.find((b) => b.heading === current!.heading);
    if (!type) throw new LessonError(`${path}: unbekannter Abschnitt „## ${current.heading}" (erlaubt: ${BLOCK_TYPES.map((b) => b.heading).join(', ')}).`);
    const body = current.lines.join('\n').trim();
    if (!body) throw new LessonError(`${path}: Abschnitt „${current.heading}" ist leer.`);
    blocks.push({ kind: type.kind, heading: type.heading, body, directives: parseDirectives(body, bodyStart + current.line) });
  };
  rest.forEach((line, i) => {
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h) { flush(); current = { heading: h[1], lines: [], line: i + 1 }; }
    else if (current) current.lines.push(line);
    else if (line.trim()) throw new LessonError(`${path}: Text vor dem ersten Abschnitt.`);
  });
  flush();
  return { path, lessonId, sources, blocks };
}

const GERMAN_NAMES = new Set(allSpelledNotes().map(nameDe));

function checkDirective(d: Directive, ctx: LessonContext): string | null {
  const a = d.attrs;
  switch (d.name) {
    case 'noten': {
      try {
        const n = parseNotation(d.body);
        const takt = a.takt ?? '4/4';
        const err = checkMeasures(n, takt);
        if (err) return err;
        const clef = a.schluessel ?? 'violin-8';
        if (!['violin-8', 'violin', 'bass'].includes(clef)) return `unbekannter Schlüssel „${clef}"`;
        if (a.tab === 'ja') {
          if (clef !== 'violin-8') return 'Tabulatur nur mit oktavierendem Violinschlüssel (violin-8)';
          for (const e of n.measures.flat() as NotationEvent[]) {
            if (e.kind === 'rest') continue;
            if (!assignFrets(e.notes)) return `nicht auf der Gitarre greifbar: ${e.notes.map((p) => nameDe(p.note) + p.octave).join(' ')}`;
          }
        }
        return null;
      } catch (e) {
        return e instanceof NotationError ? e.message : String(e);
      }
    }
    case 'griffbrett': {
      if (a.grundton && !GERMAN_NAMES.has(a.grundton)) return `unbekannter Grundton „${a.grundton}"`;
      if (a.skala && !SCALES.some((s) => s.id === a.skala)) return `unbekannte Skala „${a.skala}"`;
      if (a.akkord && !CHORDS.some((c) => c.id === a.akkord)) return `unbekannter Akkordtyp „${a.akkord}"`;
      if ((a.skala || a.akkord) && !a.grundton) return 'Grundton fehlt';
      if (a.bereich && !/^\d{1,2}-\d{1,2}$/.test(a.bereich)) return `Bereich „${a.bereich}" (erwartet z. B. 5-9)`;
      return null;
    }
    case 'griffbild': {
      if (!a.griff) return 'griff=… fehlt';
      if (!VOICINGS.some((v) => v.id === a.griff)) return `unbekanntes Griffbild „${a.griff}"`;
      if (a.grundton && !GERMAN_NAMES.has(a.grundton)) return `unbekannter Grundton „${a.grundton}"`;
      return null;
    }
    case 'loesung':
      return d.body ? null : 'Lösung ist leer';
    case 'uebung':
      return a.id && ctx.exercises.has(a.id) ? null : `unbekannte Übung „${a.id ?? ''}"`;
    default:
      return `unbekannte Direktive :::${d.name}`;
  }
}

export function validateLesson(lf: LessonFile, ctx: LessonContext): string[] {
  const errs: string[] = [];
  const p = lf.path;
  if (!ctx.lessons.has(lf.lessonId)) errs.push(`${p}: Lektion ${lf.lessonId} gibt es im Curriculum nicht.`);
  const required = BLOCK_TYPES.filter((b) => b.required).map((b) => b.heading);
  const present = lf.blocks.map((b) => b.heading);
  for (const r of required) if (!present.includes(r)) errs.push(`${p}: Pflichtabschnitt „${r}" fehlt.`);
  const order = present.filter((h) => required.includes(h));
  if (order.join('|') !== required.filter((r) => present.includes(r)).join('|')) errs.push(`${p}: Pflichtabschnitte nicht in der vorgesehenen Reihenfolge (${required.join(' → ')}).`);
  if (new Set(present).size !== present.length) errs.push(`${p}: Abschnitt doppelt.`);
  for (const s of lf.sources) if (!ctx.references.has(s.id)) errs.push(`${p}: unbekannte Quelle „${s.id}".`);
  if (!lf.sources.length) errs.push(`${p}: keine Quellen angegeben.`);
  for (const b of lf.blocks) {
    for (const d of b.directives) {
      const e = checkDirective(d, ctx);
      if (e) errs.push(`${p}:${d.line}: :::${d.name}: ${e}`);
    }
    for (const m of b.body.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      const [, kind, id] = /^\/([a-z]+)\/?([^#?]*)/.exec(m[1]) ?? [];
      const ok = kind === 'glossar' ? ctx.glossary.has(id) : kind === 'lektion' ? ctx.lessons.has(id) : kind === 'lernziel' ? ctx.objectives.has(id)
        : ['werkzeuge', 'inhalt', 'bibliothek', 'glossar'].includes(kind);
      if (!ok) errs.push(`${p}: Verweis ${m[1]} zeigt ins Leere.`);
    }
  }
  return errs;
}

export function findLessonFiles(root: string): string[] {
  if (!existsSync(root)) return [];
  const out: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d).sort()) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.md') && !f.startsWith('_') && f !== 'README.md') out.push(p);
    }
  };
  walk(root);
  return out;
}

/** Liest und prüft alle Lektionsdateien; wirft mit allen Fehlern auf einmal. */
export function loadLessons(root: string, ctx: LessonContext): LessonFile[] {
  const errs: string[] = [];
  const files: LessonFile[] = [];
  const seen = new Map<string, string>();
  for (const f of findLessonFiles(root)) {
    const rel = relative(root, f);
    try {
      const lf = parseLessonFile(readFileSync(f, 'utf8'), rel);
      errs.push(...validateLesson(lf, ctx));
      if (seen.has(lf.lessonId)) errs.push(`${rel}: Lektion ${lf.lessonId} ist schon in ${seen.get(lf.lessonId)} beschrieben.`);
      seen.set(lf.lessonId, rel);
      files.push(lf);
    } catch (e) {
      errs.push((e as Error).message);
    }
  }
  if (errs.length) throw new LessonError(`Lektionsdateien fehlerhaft:\n- ${errs.join('\n- ')}`);
  return files;
}
