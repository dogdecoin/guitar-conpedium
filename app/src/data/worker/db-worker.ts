/// <reference lib="webworker" />
// Daten-Worker: einziger Ort, an dem SQLite läuft (Architektur 7).
// - user.sqlite und content.sqlite liegen im OPFS-Pool ("opfs-sahpool"), content wird per ATTACH eingebunden.
// - Beim Start: Migrationen mit vorheriger Sicherung, Inhaltsupdate, Waisenprüfung, tägliche Sicherung.
import sqlite3InitModule, { type Database, type SAHPoolUtil, type Sqlite3Static } from '@sqlite.org/sqlite-wasm';
import { type SqlDb, literal, value, isoNow, transaction } from '../../../../db/src/store/sqldb.ts';
import { migrate, migrationsFromFiles, currentVersion, latestVersion, type MigrateResult } from '../../../../db/src/store/migrate.ts';
import { findOrphans } from '../../../../db/src/store/orphans.ts';
import { exportUserJson, importUserJson, validateExport } from '../../../../db/src/store/export-json.ts';
import { wasmDb } from './wasm-adapter.ts';
import * as content from '../repo/content.ts';
import * as notes from '../repo/notes.ts';
import * as backups from '../repo/backups.ts';
import * as library from '../repo/library.ts';
import * as personal from '../repo/personal.ts';
import * as progress from '../repo/progress.ts';
import * as repertoire from '../repo/repertoire.ts';
import * as compositions from '../repo/compositions.ts';
import * as learning from '../repo/learning.ts';
import { getSetting, setSetting } from '../repo/settings.ts';
import type { DataApi, Method, Request, Response, StatusInfo, WorkerEvent, RestoreReport } from '../protocol.ts';

declare const self: DedicatedWorkerGlobalScope;

const migrations = migrationsFromFiles(import.meta.glob('../../../../db/migrations/user/*.sql', { query: '?raw', import: 'default', eager: true }) as Record<string, string>);

const USER = '/user.sqlite';
const CONTENT = '/content.sqlite';
const CANDIDATE = '/wiederherstellung.sqlite';
const EXPORT_TMP = '/export.sqlite';
const POOL_CAPACITY = 40;   // 2 Datenbanken + Journale + 10 Sicherungen + Reserven

let sqlite3: Sqlite3Static;
let pool: SAHPoolUtil;
let raw: Database | null = null;
let db: SqlDb;
let startup: { migration: MigrateResult; contentUpdated: boolean } = { migration: { from: 0, version: 0, applied: [], backup: null }, contentUpdated: false };

const post = (m: WorkerEvent | Response, transfer: Transferable[] = []) => self.postMessage(m, transfer);
// Basisadresse der App (Wurzel oder Unterordner beim Hosting).
const base = new URL(import.meta.env.BASE_URL, self.location.origin).href;

async function sha256(bytes: Uint8Array): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', bytes as BufferSource);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function contentVersion(): string | null {
  try { return content.contentMeta(db).content_version ?? null; } catch { return null; }
}

/** Interne Sicherung per VACUUM INTO in den OPFS-Pool. */
function internalBackup(reason: 'manual' | 'pre_migration' | 'scheduled' | 'pre_restore', schemaVersion = currentVersion(db), record = true) {
  const at = isoNow();
  const file = backups.internalFileName(reason, at);
  db.exec(`VACUUM INTO ${literal(file)}`);
  const size = pool.exportFile(file).byteLength;
  const location = backups.INTERNAL + file;
  if (record) backups.recordBackup(db, { reason, schemaVersion, contentVersion: contentVersion(), location, sizeBytes: size, at });
  return { location, size };
}

function pruneInternal() {
  for (const b of backups.internalBackupsToPrune(db)) {
    pool.unlink(b.location.slice(backups.INTERNAL.length));
    db.run('DELETE FROM main.backups WHERE id=?', [b.id]);
  }
}

function openUser(): void {
  raw = new pool.OpfsSAHPoolDb(USER);
  db = wasmDb(raw);
  db.exec('PRAGMA foreign_keys = ON');
}

function closeUser(): void {
  if (raw) { try { db.exec('DETACH DATABASE content'); } catch { /* nicht angehängt */ } raw.close(); raw = null; }
}

function attachContent(): void {
  db.exec(`ATTACH DATABASE ${literal(`file:${CONTENT}?vfs=${pool.vfsName}&mode=ro`)} AS content`);
}

async function ensureContent(): Promise<boolean> {
  const has = pool.getFileNames().includes(CONTENT);
  let manifest: { file_sha256: string; content_version: string } | null = null;
  try {
    const r = await fetch(new URL('content-manifest.json', base), { cache: 'no-cache' });
    if (r.ok) manifest = await r.json();
  } catch { /* offline */ }
  if (!manifest) {
    if (has) return false;
    throw Object.assign(new Error('Die Inhaltsdatenbank konnte nicht geladen werden. Beim ersten Start wird eine Verbindung zur Adresse der App gebraucht.'), { code: 'content-missing' });
  }
  const installed = getSetting<string>(db, 'installed_content_sha256');
  if (has && installed === manifest.file_sha256) return false;
  const res = await fetch(new URL('content.sqlite', base), { cache: 'no-cache' });
  if (!res.ok) {
    if (has) return false;
    throw Object.assign(new Error(`content.sqlite fehlt (HTTP ${res.status}).`), { code: 'content-missing' });
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  const sum = await sha256(bytes);
  if (sum !== manifest.file_sha256) throw Object.assign(new Error('Die Prüfsumme der Inhaltsdatenbank stimmt nicht.'), { code: 'content-missing' });
  await pool.importDb(CONTENT, bytes);
  setSetting(db, 'installed_content_sha256', sum);
  return has;
}

async function init(): Promise<StatusInfo> {
  sqlite3 = await sqlite3InitModule();
  // Beim Neuladen oder schnellen Seitenwechsel hält der Worker der vorigen Seite die Dateien
  // noch kurz geöffnet („Access Handles cannot be created …"). Dann einige Male warten und neu
  // versuchen, statt sofort die Fehlerseite zu zeigen (gefunden im Prüftor 1.0).
  for (let attempt = 0; ; attempt++) {
    try {
      // forceReinitIfPreviouslyFailed: von sqlite-wasm unterstützt, fehlt aber in den Typen.
      const opts = { directory: '.compendium', initialCapacity: POOL_CAPACITY, forceReinitIfPreviouslyFailed: true };
      pool = await sqlite3.installOpfsSAHPoolVfs(opts);
      await pool.reserveMinimumCapacity(POOL_CAPACITY);
      break;
    } catch (e) {
      const msg = (e as Error).message ?? '';
      const locked = (e as Error).name === 'NoModificationAllowedError' || /Access Handles? cannot be created|another open Access Handle/i.test(msg);
      if (locked && attempt < 20) { await new Promise((r) => setTimeout(r, 150 + attempt * 50)); continue; }
      throw Object.assign(new Error(`Dieser Browser stellt keinen dauerhaften Speicher (OPFS) bereit: ${msg}`), { code: 'no-opfs' });
    }
  }
  openUser();
  let migration: MigrateResult;
  try {
    migration = migrate(db, migrations, { backup: () => internalBackup('pre_migration', currentVersion(db), false), contentVersion: null });
  } catch (e) {
    throw Object.assign(e as Error, { code: 'migration-failed' });
  }
  const updated = await ensureContent();
  attachContent();
  if (updated) {
    db.run("INSERT INTO main.learning_history(occurred_at,event,detail_json) VALUES (?, 'content_updated', ?)", [isoNow(), JSON.stringify({ content_version: contentVersion() })]);
  }
  if (backups.dailyBackupDue(db) && currentVersion(db) > 0 && Number(value(db, 'SELECT count(*) FROM main.schema_migrations'))) {
    internalBackup('scheduled');
    pruneInternal();
  }
  startup = { migration, contentUpdated: updated };
  return status();
}

function status(): StatusInfo {
  const meta = content.contentMeta(db);
  return {
    sqliteVersion: sqlite3.version.libVersion,
    schemaVersion: currentVersion(db),
    contentVersion: meta.content_version ?? '?',
    contentBuiltAt: meta.built_at ?? '',
    contentUpdated: startup.contentUpdated,
    migratedFrom: startup.migration.from,
    appliedMigrations: startup.migration.applied,
    orphans: findOrphans(db, 'content'),
    lastInternalBackupAt: backups.lastBackupAt(db, 'internal'),
    lastFileBackupAt: backups.lastBackupAt(db, 'file'),
    counts: { ...content.contentCounts(db), notes: notes.countNotes(db) },
  };
}

/** Konsistente Kopie der Nutzerdatenbank als Bytes (für Dateisicherung). */
function exportDatabase(): Uint8Array {
  if (pool.getFileNames().includes(EXPORT_TMP)) pool.unlink(EXPORT_TMP);
  db.exec(`VACUUM INTO ${literal(EXPORT_TMP)}`);
  const bytes = pool.exportFile(EXPORT_TMP);
  pool.unlink(EXPORT_TMP);
  return bytes;
}

function looksLikeSqlite(bytes: Uint8Array): boolean {
  const head = 'SQLite format 3\u0000';
  return bytes.byteLength > 100 && [...head].every((c, i) => bytes[i] === c.charCodeAt(0));
}

/** Prüft eine Kandidatendatei im Pool und gibt ihre Schema-Version zurück. */
function inspectCandidate(): number {
  const cand = new pool.OpfsSAHPoolDb(CANDIDATE);
  try {
    const c = wasmDb(cand);
    const ok = c.all<{ integrity_check: string }>('PRAGMA integrity_check')[0]?.integrity_check;
    if (ok !== 'ok') throw new Error('Die Sicherung ist beschädigt (integrity_check).');
    const v = currentVersion(c);
    if (v === 0 || !Number(value(c, "SELECT count(*) FROM sqlite_master WHERE name='user_profile'"))) throw new Error('Diese Datei ist keine Sicherung des Compendiums.');
    if (v > latestVersion(migrations)) throw new Error('Die Sicherung stammt aus einer neueren Programmversion.');
    return v;
  } finally {
    cand.close();
  }
}

async function restore(kind: 'sqlite' | 'json', bytes: Uint8Array): Promise<RestoreReport> {
  if (pool.getFileNames().includes(CANDIDATE)) pool.unlink(CANDIDATE);
  if (kind === 'sqlite') {
    if (!looksLikeSqlite(bytes)) throw new Error('Diese Datei ist keine SQLite-Datenbank.');
    await pool.importDb(CANDIDATE, bytes);
  } else {
    const data = validateExport(JSON.parse(new TextDecoder().decode(bytes)));
    const cand = new pool.OpfsSAHPoolDb(CANDIDATE);
    try { importUserJson(wasmDb(cand), data, migrations); } finally { cand.close(); }
  }
  let before: number;
  try { before = inspectCandidate(); } catch (e) { pool.unlink(CANDIDATE); throw e; }
  // Aktuellen Stand sichern, dann austauschen.
  const pre = internalBackup('pre_restore', currentVersion(db), false);
  const preVersion = currentVersion(db);
  const installedSha = getSetting<string>(db, 'installed_content_sha256');
  const candidateBytes = pool.exportFile(CANDIDATE);
  closeUser();
  await pool.importDb(USER, candidateBytes);
  pool.unlink(CANDIDATE);
  openUser();
  const m = migrate(db, migrations, { backup: () => internalBackup('pre_migration', currentVersion(db), false), contentVersion: null });
  attachContent();
  const cv = contentVersion();
  transaction(db, () => {
    backups.recordBackup(db, { reason: 'pre_restore', schemaVersion: preVersion, contentVersion: cv, location: pre.location, sizeBytes: pre.size });
    if (installedSha) setSetting(db, 'installed_content_sha256', installedSha);
    db.run("INSERT INTO main.learning_history(occurred_at,event,detail_json) VALUES (?, 'backup_restored', ?)",
      [isoNow(), JSON.stringify({ kind, schema_version_before: before, migrated: m.applied })]);
  });
  pruneInternal();
  const n = (t: string) => Number(value(db, `SELECT count(*) FROM main.${t}`));
  return {
    kind, schemaVersionBefore: before, schemaVersionAfter: currentVersion(db),
    notes: n('personal_notes'), attempts: n('exercise_attempts'), sessions: n('learning_sessions'), mastery: n('mastery_records'),
    orphans: findOrphans(db, 'content'), preRestoreBackup: pre.location,
  };
}

const api: { [K in Method]: (...args: Parameters<DataApi[K]>) => ReturnType<DataApi[K]> | Promise<ReturnType<DataApi[K]>> } = {
  status,
  contentTree: () => content.contentTree(db),
  listNotes: () => notes.listNotes(db),
  addNote: (body) => notes.addNote(db, body),
  updateNote: (id, body) => notes.updateNote(db, id, body),
  deleteNote: (id) => notes.deleteNote(db, id),
  listBackups: () => backups.listBackups(db),
  createInternalBackup: () => {
    internalBackup('manual');
    pruneInternal();
    return backups.listBackups(db)[0];
  },
  backupFile: (id) => {
    const b = backups.listBackups(db).find((x) => x.id === id);
    if (!b || !b.internal) throw new Error('Diese Sicherung liegt nicht im internen Speicher.');
    return pool.exportFile(b.location.slice(backups.INTERNAL.length));
  },
  exportDatabase,
  recordFileBackup: (fileName, size) => {
    backups.recordBackup(db, { reason: 'manual', schemaVersion: currentVersion(db), contentVersion: contentVersion(), location: backups.FILE + fileName, sizeBytes: size });
    db.run("INSERT INTO main.learning_history(occurred_at,event,detail_json) VALUES (?, 'backup_created', ?)", [isoNow(), JSON.stringify({ file: fileName })]);
  },
  exportJson: () => JSON.stringify(exportUserJson(db, contentVersion()), null, 1),
  restore: (kind, bytes) => restore(kind, bytes),
  moduleDetail: (id) => library.moduleDetail(db, id),
  lessonDetail: (id) => library.lessonDetail(db, id),
  objectiveDetail: (id) => library.objectiveDetail(db, id),
  glossary: () => library.glossary(db),
  glossaryTerm: (id) => library.glossaryTerm(db, id),
  references: () => library.references(db),
  search: (q) => library.search(db, q),
  toggleBookmark: (type, id, label) => personal.toggleBookmark(db, type, id, label),
  listBookmarks: () => personal.listBookmarks(db),
  targetNotes: (t) => personal.targetNotes(db, t),
  allTargetNotes: () => personal.allTargetNotes(db),
  addTargetNote: (t, body) => personal.addTargetNote(db, t, body),
  updateTargetNote: (id, body) => personal.updateTargetNote(db, id, body),
  deleteTargetNote: (id) => personal.deleteTargetNote(db, id),
  listPracticeLogs: () => personal.listPracticeLogs(db),
  practiceMinutesByDay: (since) => personal.practiceMinutesByDay(db, since),
  addPracticeLog: (i) => personal.addPracticeLog(db, i),
  updatePracticeLog: (id, i) => personal.updatePracticeLog(db, id, i),
  deletePracticeLog: (id) => personal.deletePracticeLog(db, id),
  getProfile: () => personal.getProfile(db),
  updateProfile: (p) => personal.updateProfile(db, p),
  recordLessonOpened: (id) => personal.recordLessonOpened(db, id),
  recentLessons: () => personal.recentLessons(db),
  exerciseDef: (id) => learning.exerciseDef(db, id),
  exercisesForObjective: (id) => learning.exercisesForObjective(db, id),
  recordAttempt: (i) => learning.recordAttempt(db, i),
  playState: (id) => learning.playState(db, id),
  recordPlayRun: (i) => learning.recordPlayRun(db, i),
  diagnosticBlocks: () => learning.diagnosticBlocks(db),
  saveDiagnosticBlock: (s) => learning.saveDiagnosticBlock(db, s),
  overrideMastery: (id, st) => learning.overrideMastery(db, id, st),
  masteryOverview: (stage) => learning.masteryOverview(db, stage),
  recommendations: () => progress.recommendations(db),
  weeklyReview: () => progress.weeklyReview(db),
  milestones: () => progress.milestones(db),
  recordMilestone: (input) => progress.recordMilestone(db, input),
  listRepertoire: () => repertoire.listRepertoire(db),
  saveRepertoire: (id, input) => repertoire.saveRepertoire(db, id, input),
  markPlayed: (id, bpm) => repertoire.markPlayed(db, id, bpm),
  deleteRepertoire: (id) => repertoire.deleteRepertoire(db, id),
  listRecordings: (t, id) => repertoire.listRecordings(db, t, id),
  addRecording: (t, id, ref, d) => repertoire.addRecording(db, t, id, ref, d),
  deleteRecording: (id) => repertoire.deleteRecording(db, id),
  objectiveChoices: () => repertoire.objectiveChoices(db),
  listCompositions: () => compositions.listCompositions(db),
  getComposition: (id) => compositions.getComposition(db, id),
  createComposition: (m, c, a) => compositions.createComposition(db, m, c, a),
  updateCompositionMeta: (id, m) => compositions.updateCompositionMeta(db, id, m),
  saveCompositionVersion: (id, c, a) => compositions.saveCompositionVersion(db, id, c, a),
  deleteComposition: (id) => compositions.deleteComposition(db, id),
  todayPlan: () => learning.todayPlan(db),
  markPlanEntry: (id, key, done) => learning.markPlanEntry(db, id, key, done),
  endSession: (id) => learning.endSession(db, id),
  close: () => {
    closeUser();
    pool.pauseVfs();
  },
};

self.onmessage = async (ev: MessageEvent<Request>) => {
  const { id, method, args } = ev.data;
  try {
    const fn = api[method] as (...a: unknown[]) => unknown;
    if (!fn) throw new Error(`Unbekannte Methode ${method}`);
    const result = await fn(...args);
    const transfer = result instanceof Uint8Array ? [result.buffer as ArrayBuffer] : [];
    post({ id, ok: true, result }, transfer);
    if (method === 'close') post({ type: 'closed' });
  } catch (e) {
    post({ id, ok: false, error: (e as Error).message ?? String(e) });
  }
};

init().then(
  (s) => post({ type: 'ready', status: s }),
  (e: Error & { code?: string }) => post({ type: 'fatal', message: e.message, code: (e.code as 'no-opfs') ?? 'unknown' }),
);
