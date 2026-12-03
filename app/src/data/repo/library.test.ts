// Bibliothek und persönliche Daten (Etappe 1) gegen echte Datenbanken.
import { test, expect, beforeAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nodeDb } from '../../../../db/src/store/node-adapter.ts';
import { migrate } from '../../../../db/src/store/migrate.ts';
import { literal } from '../../../../db/src/store/sqldb.ts';
import { buildContentDb } from '../../../../db/src/seed/build-content-db.ts';
import { loadMigrations } from '../../../../db/src/seed/migrate-user-db.ts';
import { exportUserJson, importUserJson } from '../../../../db/src/store/export-json.ts';
import { moduleDetail, lessonDetail, objectiveDetail, glossary, glossaryTerm, references, search, ftsQuery, initial } from './library.ts';
import * as personal from './personal.ts';

const contentPath = join(mkdtempSync(join(tmpdir(), 'compendium-lib-')), 'content.sqlite');
beforeAll(() => buildContentDb(contentPath));

function userDb() {
  const db = nodeDb();
  migrate(db, loadMigrations());
  db.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
  return db;
}

test('Moduldetail M10: Lektionen, Nachbarn, Lektion mit Text markiert', () => {
  const m = moduleDetail(userDb(), 'M10')!;
  expect(m.title).toBe('Akkordaufbau');
  expect(m.discipline.roman).toBe('III');
  expect(m.lessons).toHaveLength(14);
  expect(m.lessons.find((l) => l.id === 'M10.L08')!.hasText).toBe(true);
  expect(m.lessons.find((l) => l.id === 'M10.L01')!.hasText).toBe(true);
  expect(m.lessons.find((l) => l.id === 'M10.L12')!.hasText).toBe(true);
  expect(m.prev?.id).toBe('M09');
  expect(m.next?.id).toBe('M11');
  expect(moduleDetail(userDb(), 'M99')).toBeNull();
});

test('Lektionsdetail § 10.8: Lernziele, Voraussetzungen, Blöcke, Literatur, Nachbarn', () => {
  const l = lessonDetail(userDb(), 'M10.L08')!;
  expect(l.objectives.map((o) => o.id)).toEqual(['akk.sept.bauen', 'akk.sept.buchstabieren', 'akk.sept.umkehrung']);
  expect(l.prerequisites.map((o) => o.id)).toContain('akk.drei.bau');
  expect(l.leadsTo.map((o) => o.id)).toContain('har.dur.sept');
  expect(l.blocks[0].kind).toBe('retrieval_prompt');
  expect(l.blocks.map((b) => b.kind)).toContain('references');
  expect(l.references.map((r) => r.id).sort()).toEqual(['aldwell2011', 'de1976', 'gotham', 'kostka2018', 'levine1995', 'ziegenruecker']);
  expect(l.prev).toEqual({ id: 'M10.L07', title: 'Slash-Akkorde', moduleId: 'M10' });
  expect(l.next?.id).toBe('M10.L09');
  // Lektion ohne Text (solange es eine gibt): keine Blöcke, aber Lernziele
  const db = userDb();
  const modules = Array.from({ length: 35 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`);
  const ohneId = modules.flatMap((mid) => moduleDetail(db, mid)?.lessons ?? []).find((x) => !x.hasText)?.id;
  if (ohneId) {
    const ohne = lessonDetail(db, ohneId)!;
    expect(ohne.blocks).toEqual([]);
    expect(ohne.objectives.length).toBeGreaterThan(0);
  }
  // erste Lektion hat keinen Vorgänger
  expect(lessonDetail(userDb(), 'M01.L01')!.prev).toBeNull();
});

test('Lernzieldetail mit Voraussetzungen und Übungen', () => {
  const o = objectiveDetail(userDb(), 'akk.sept.buchstabieren')!;
  expect(o.lessonId).toBe('M10.L08');
  expect(o.exercises.map((e) => e.id)).toEqual(['ex.akk.sept.buchstabieren']);
  expect(o.measuredBy.length).toBeGreaterThan(0);
  expect(objectiveDetail(userDb(), 'gibt.es.nicht')).toBeNull();
});

test('Glossar, Begriff, Literatur', () => {
  const db = userDb();
  const g = glossary(db);
  expect(g.length).toBeGreaterThan(50);
  expect(g.every((t) => /^[A-Z#]$/.test(t.letter))).toBe(true);
  expect(initial('Übermäßig')).toBe('U');
  const t = glossaryTerm(db, 'septakkord')!;
  expect(t.term).toBe('Septakkord');
  const refs = references(db);
  expect(refs.find((r) => r.id === 'kostka2018')!.lessons).toContain('M10.L08');
});

test('Suche: Präfix, Umlaute ohne Akzent, Sonderzeichen harmlos', () => {
  const db = userDb();
  expect(ftsQuery('  ')).toBeNull();
  expect(ftsQuery('Sept"akk OR *')).toBe('"sept"* "akk"* "or"*');
  const hits = search(db, 'septakkord');
  expect(hits.slice(0, 3).map((h) => h.ref)).toContain('septakkord');
  expect(hits.some((h) => h.kind === 'lesson' && h.ref === 'M10.L08')).toBe(true);
  expect(search(db, 'grundtonen').some((h) => h.ref === 'M10.L08')).toBe(true);
  expect(search(db, 'heses').some((h) => h.kind === 'text' && h.ref === 'M10.L08')).toBe(true);
  expect(search(db, '"); DROP TABLE x; --')).toEqual([]);
  const obj = search(db, 'buchstabieren').find((h) => h.kind === 'objective');
  expect(obj?.lessonId).toBeTruthy();
});

test('Lesezeichen umschalten und auflisten', () => {
  const db = userDb();
  expect(personal.toggleBookmark(db, 'lesson', 'M10.L08', 'Septakkorde', '2026-11-30T10:00:00.000Z')).toBe(true);
  expect(lessonDetail(db, 'M10.L08')!.bookmarked).toBe(true);
  personal.toggleBookmark(db, 'glossary_term', 'weg', 'Alter Begriff', '2026-11-30T11:00:00.000Z');
  expect(personal.listBookmarks(db)).toEqual([
    { id: 2, type: 'glossary_term', targetId: 'weg', title: 'Alter Begriff', missing: true, createdAt: '2026-11-30T11:00:00.000Z' },
    { id: 1, type: 'lesson', targetId: 'M10.L08', title: 'Septakkorde (Seventh Chords)', missing: false, createdAt: '2026-11-30T10:00:00.000Z' },
  ]);
  expect(personal.toggleBookmark(db, 'lesson', 'M10.L08', null)).toBe(false);
  expect(personal.listBookmarks(db)).toHaveLength(1);
});

test('Notizen an Lektionen: anlegen, ändern, löschen; freie Notizen bleiben getrennt', () => {
  const db = userDb();
  const t = { type: 'lesson' as const, id: 'M10.L08' };
  const id = personal.addTargetNote(db, t, ' Heses merken ', '2026-11-30T10:00:00.000Z');
  expect(personal.targetNotes(db, t)).toEqual([{ id, body: 'Heses merken', createdAt: '2026-11-30T10:00:00.000Z', updatedAt: '2026-11-30T10:00:00.000Z', target: t }]);
  personal.updateTargetNote(db, id, 'Heses = B𝄫', '2026-11-30T11:00:00.000Z');
  expect(personal.allTargetNotes(db)[0]).toMatchObject({ body: 'Heses = B𝄫', targetTitle: 'Septakkorde (Seventh Chords)' });
  expect(() => personal.addTargetNote(db, t, '  ')).toThrow(/leer/);
  personal.deleteTargetNote(db, id);
  expect(personal.targetNotes(db, t)).toEqual([]);
});

test('Übungstagebuch: Eingaben werden geprüft; Minuten pro Tag', () => {
  const db = userDb();
  const base = { date: '2026-11-30', minutes: 30, goal: 'Septakkorde buchstabieren', achieved: 'partly' as const, difficulty: 'Heses',
    nextStep: 'morgen Es7, As7', bodyState: 'ok' as const, objectiveId: 'akk.sept.buchstabieren' };
  const id = personal.addPracticeLog(db, base, '2026-11-30T20:00:00.000Z');
  personal.addPracticeLog(db, { ...base, minutes: 15, goal: 'Griffe' });
  expect(personal.practiceMinutesByDay(db, '2026-11-24')).toEqual([{ date: '2026-11-30', minutes: 45 }]);
  personal.updatePracticeLog(db, id, { ...base, minutes: 40 });
  expect(personal.listPracticeLogs(db).find((l) => l.id === id)!.minutes).toBe(40);
  expect(() => personal.addPracticeLog(db, { ...base, date: '30.11.2026' })).toThrow(/Datum/);
  expect(() => personal.addPracticeLog(db, { ...base, minutes: -5 })).toThrow(/Minuten/);
  expect(() => personal.addPracticeLog(db, { ...base, minutes: null, goal: '', difficulty: null, nextStep: ' ' })).toThrow(/leer/);
  personal.deletePracticeLog(db, id);
  expect(personal.listPracticeLogs(db)).toHaveLength(1);
});

test('Profil lesen und ändern, ungültige Werte abgelehnt', () => {
  const db = userDb();
  expect(personal.getProfile(db)).toMatchObject({ noteNaming: 'de', dailyMinutes: 45, instruments: ['steelstring', 'classical'] });
  personal.updateProfile(db, { displayName: ' Gitarrist ', noteNaming: 'intl', instruments: ['classical', 'harfe'], electricTrack: true, microphone: true, dailyMinutes: 30, daysPerWeek: 5 });
  expect(personal.getProfile(db)).toMatchObject({ displayName: 'Gitarrist', noteNaming: 'intl', instruments: ['classical'], electricTrack: true, microphone: true, dailyMinutes: 30, daysPerWeek: 5 });
  expect(() => personal.updateProfile(db, { ...personal.getProfile(db), dailyMinutes: 2 })).toThrow();
  expect(() => personal.updateProfile(db, { ...personal.getProfile(db), instruments: [] })).toThrow();
});

test('Verlauf: Lektion geöffnet höchstens einmal pro Tag; zuletzt geöffnet', () => {
  const db = userDb();
  personal.recordLessonOpened(db, 'M10.L08', '2026-11-30T10:00:00.000Z');
  personal.recordLessonOpened(db, 'M10.L08', '2026-11-30T12:00:00.000Z');
  personal.recordLessonOpened(db, 'M10.L02', '2026-11-30T13:00:00.000Z');
  personal.recordLessonOpened(db, 'M10.L08', '2026-12-01T09:00:00.000Z');
  expect(db.all("SELECT count(*) n FROM main.learning_history WHERE event='lesson_opened'")[0].n).toBe(3);
  expect(personal.recentLessons(db).map((r) => r.id)).toEqual(['M10.L08', 'M10.L02']);
});

test('JSON-Export enthält Lesezeichen, Notizen und Tagebuch und lässt sich wieder einlesen', () => {
  const db = userDb();
  personal.toggleBookmark(db, 'lesson', 'M10.L08', null);
  personal.addTargetNote(db, { type: 'lesson', id: 'M10.L08' }, 'Notiz');
  personal.addPracticeLog(db, { date: '2026-11-30', minutes: 20, goal: 'x', achieved: null, difficulty: null, nextStep: null, bodyState: null, objectiveId: null });
  const exp = exportUserJson(db, '0.2.0');
  const fresh = nodeDb();
  importUserJson(fresh, exp, loadMigrations());
  fresh.exec(`ATTACH DATABASE ${literal(contentPath)} AS content`);
  expect(personal.listBookmarks(fresh)).toHaveLength(1);
  expect(personal.targetNotes(fresh, { type: 'lesson', id: 'M10.L08' })).toHaveLength(1);
  expect(personal.listPracticeLogs(fresh)).toHaveLength(1);
});

test('Prüftor Etappe 1: alle 295 Lektionen haben eine Seite, Blättern erreicht jede genau einmal', () => {
  const db = userDb();
  const ids = db.all<{ id: string }>('SELECT id FROM content.lessons ORDER BY sort_order').map((r) => r.id);
  expect(ids).toHaveLength(295);
  let cur = lessonDetail(db, ids[0]);
  const seen: string[] = [];
  while (cur) {
    expect(cur.objectives.length).toBeGreaterThan(0);
    seen.push(cur.id);
    cur = cur.next ? lessonDetail(db, cur.next.id) : null;
  }
  expect(seen).toEqual(ids);
  for (const m of db.all<{ id: string }>('SELECT id FROM content.modules')) expect(moduleDetail(db, m.id)).not.toBeNull();
});
