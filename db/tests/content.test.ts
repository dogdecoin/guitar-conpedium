// Integritätstests für content.sqlite und user.sqlite.
import { test, beforeAll as before } from 'vitest';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildContentDb } from '../src/seed/build-content-db.ts';
import { migrateUserDb, findOrphans, listMigrations } from '../src/seed/migrate-user-db.ts';

const dir = mkdtempSync(join(tmpdir(), 'compendium-'));
const contentPath = join(dir, 'content.sqlite');
let db: DatabaseSync;
const all = <T = Record<string, unknown>>(sql: string, ...p: unknown[]) => db.prepare(sql).all(...(p as never[])) as T[];
const one = <T = Record<string, unknown>>(sql: string, ...p: unknown[]) => db.prepare(sql).get(...(p as never[])) as T;

before(() => { buildContentDb(contentPath); db = new DatabaseSync(contentPath, { readOnly: true }); });

test('Umfang des Curriculums wie in COMPLETE_CURRICULUM.md', () => {
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM disciplines').c, 9);
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM modules').c, 35);
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM lessons').c, 295);
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM learning_objectives').c, 397);
  assert.equal(all('SELECT id FROM modules WHERE id NOT IN (SELECT module_id FROM lessons)').length, 0, 'Modul ohne Lektion');
  assert.equal(all('SELECT id FROM lessons WHERE id NOT IN (SELECT lesson_id FROM learning_objectives)').length, 0, 'Lektion ohne Lernziel');
});

test('Version 1.0: jede Lektion hat Text, jedes Lernziel eine Übung, jede Selbsteinschätzung eine Rubrik', () => {
  assert.deepEqual(all('SELECT id FROM lessons WHERE id NOT IN (SELECT lesson_id FROM content_blocks)'), [], 'Lektion ohne Text');
  assert.deepEqual(all('SELECT id FROM learning_objectives o WHERE NOT EXISTS (SELECT 1 FROM exercises e WHERE e.objective_id = o.id)'), [], 'Lernziel ohne Übung');
  assert.deepEqual(all(`SELECT id FROM exercises e WHERE e.format IN ('self_rubric', 'workshop')
    AND NOT EXISTS (SELECT 1 FROM exercise_rubrics r WHERE r.exercise_id = e.id)`), [], 'Selbsteinschätzung ohne Rubrik');
  assert.deepEqual(all('SELECT id FROM rubrics r WHERE NOT EXISTS (SELECT 1 FROM exercise_rubrics x WHERE x.rubric_id = r.id)'), [], 'unbenutzte Rubrik');
});

test('Fremdschlüssel vollständig', () => {
  assert.deepEqual(all('PRAGMA foreign_key_check'), []);
});

test('Voraussetzungsgraph: keine Zyklen, Stufen konsistent', () => {
  const edges = all<{ objective_id: string; requires_id: string; strength: string }>('SELECT * FROM objective_prerequisites');
  const g = new Map<string, string[]>();
  for (const e of edges) g.set(e.objective_id, [...(g.get(e.objective_id) ?? []), e.requires_id]);
  const state = new Map<string, number>();
  const visit = (n: string, path: string[]) => {
    state.set(n, 1);
    for (const x of g.get(n) ?? []) {
      if (state.get(x) === 1) assert.fail('Zyklus: ' + [...path, x].join(' → '));
      if (!state.get(x)) visit(x, [...path, x]);
    }
    state.set(n, 2);
  };
  for (const n of g.keys()) if (!state.get(n)) visit(n, [n]);
  const bad = all(`SELECT p.objective_id, p.requires_id FROM objective_prerequisites p
    JOIN learning_objectives a ON a.id=p.objective_id JOIN learning_objectives b ON b.id=p.requires_id
    WHERE p.strength='hard' AND b.stage_id > a.stage_id`);
  assert.deepEqual(bad, []);
});

test('Diagnostik und Startpfad haben Übungen', () => {
  const anchors = all<{ objective_id: string }>('SELECT DISTINCT objective_id FROM assessment_objectives');
  assert.equal(anchors.length, 40);
  const missing = all('SELECT DISTINCT objective_id FROM assessment_objectives WHERE objective_id NOT IN (SELECT objective_id FROM exercises)');
  assert.deepEqual(missing, []);
  assert.equal(all("SELECT id FROM assessments WHERE kind='diagnostic_block'").length, 8);
  assert.equal(all("SELECT id FROM assessments WHERE kind='milestone'").length, 7);
});

test('Musikwissen vollständig', () => {
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM notes').c, 35);
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM keys').c, 30);
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM diatonic_chords').c, 15 * 7 * 2 + 15 * 3 * 7 * 2);
  assert.equal(one<{ c: number }>('SELECT COUNT(*) c FROM fretboard_positions').c, 6 * 6 * 23);
  const c5 = one<{ id: string }>(`SELECT n.id FROM fretboard_positions f JOIN notes n ON n.pc=f.pc AND n.accidental=0
    WHERE f.tuning_id='standard' AND f.string_no=5 AND f.fret=3`);
  assert.equal(c5.id, 'C');
  assert.equal(one<{ name_de: string }>("SELECT name_de FROM notes WHERE id='Bb'").name_de, 'B');
  assert.equal(one<{ semitones: number }>("SELECT semitones FROM intervals WHERE id='A4'").semitones, 6);
  // jeder Akkordtyp hat genau einen Grundton an Position 0
  assert.deepEqual(all("SELECT chord_type_id FROM chord_type_tones WHERE position=0 AND interval_id<>'P1'"), []);
});

test('Nutzerdatenbank: Anlage, Migration mit Sicherung, Waisenprüfung', () => {
  const userPath = join(dir, 'user.sqlite');
  const r1 = migrateUserDb(userPath, join(dir, 'backups'));
  assert.equal(r1.version, listMigrations().at(-1)!.version);
  assert.equal(r1.backup, null, 'neue Datenbank braucht keine Sicherung');
  const u = new DatabaseSync(userPath);
  const t = new Date().toISOString();
  u.prepare("INSERT INTO mastery_records(objective_id,status,mastery,source,updated_at) VALUES ('akk.drei.bau','mastered',0.95,'diagnostic',?)").run(t);
  u.prepare("INSERT INTO mastery_records(objective_id,status,mastery,source,updated_at) VALUES ('gibt.es.nicht','unknown',0,'lesson',?)").run(t);
  u.close();
  assert.deepEqual(findOrphans(userPath, contentPath), [{ table: 'mastery_records', column: 'objective_id', id: 'gibt.es.nicht' }]);
  // zweiter Lauf: nichts zu tun, keine Sicherung
  const r2 = migrateUserDb(userPath, join(dir, 'backups'));
  assert.deepEqual(r2.applied, []);
  assert.equal(r2.backup, null);
  // Profil mit Startwerten
  const u2 = new DatabaseSync(userPath, { readOnly: true });
  const p = u2.prepare('SELECT note_naming, daily_minutes, microphone_enabled FROM user_profile').get() as Record<string, unknown>;
  assert.deepEqual({ ...p }, { note_naming: 'de', daily_minutes: 45, microphone_enabled: 0 });
  u2.close();
});
