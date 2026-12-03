// Kompositionsnotizbuch (Roadmap 5.4): Ideen und Stücke mit versionierten Inhalten (Akkordfolge, Melodie, Notizen) und Analyse.
import { type SqlDb, isoNow, transaction } from '../../../../db/src/store/sqldb.ts';

export const COMP_KINDS = ['idea', 'sketch', 'piece', 'arrangement', 'exercise_work'] as const;
export type CompKind = (typeof COMP_KINDS)[number];
export interface CompositionMeta { title: string; kind: CompKind; keyId: string | null; timeSignature: string; tempoBpm: number | null; tags: string }
export interface CompositionContent { chords: string; melody: string; notes: string; comment: string }
export interface CompositionAnalysis { key: string; romans: string[]; cadences: string[]; melody: string | null }
export interface CompositionVersion { versionNo: number; content: CompositionContent; analysis: CompositionAnalysis | null; createdAt: string }
export interface CompositionRow extends CompositionMeta { id: number; createdAt: string; updatedAt: string; versions: number; latest: CompositionVersion | null }

const MAX_TEXT = 20_000;

function cleanMeta(m: CompositionMeta) {
  const title = m.title.trim();
  if (!title) throw new Error('Die Komposition braucht einen Titel.');
  if (!COMP_KINDS.includes(m.kind)) throw new Error('Unbekannte Art.');
  if (!/^\d{1,2}\/(1|2|4|8|16)$/.test(m.timeSignature)) throw new Error('Taktart bitte als Bruch, z. B. 4/4 oder 6/8.');
  if (m.tempoBpm !== null && (!Number.isInteger(m.tempoBpm) || m.tempoBpm < 20 || m.tempoBpm > 300)) throw new Error('Tempo bitte als ganze Zahl zwischen 20 und 300.');
  return { ...m, title, tags: m.tags.trim() };
}

type Row = { id: number; title: string; kind: CompKind; key_id: string | null; time_signature_id: string | null; tempo_bpm: number | null; tags: string; created_at: string; updated_at: string };
type VRow = { version_no: number; content_json: string; analysis_json: string | null; created_at: string };
const version = (v: VRow): CompositionVersion => ({ versionNo: Number(v.version_no), content: JSON.parse(v.content_json) as CompositionContent,
  analysis: v.analysis_json ? JSON.parse(v.analysis_json) as CompositionAnalysis : null, createdAt: v.created_at });

function toRow(db: SqlDb, r: Row): CompositionRow {
  const v = db.all<VRow>('SELECT version_no, content_json, analysis_json, created_at FROM main.composition_versions WHERE composition_id = ? ORDER BY version_no DESC LIMIT 1', [r.id])[0];
  const n = db.all<{ n: number }>('SELECT count(*) n FROM main.composition_versions WHERE composition_id = ?', [r.id])[0].n;
  return { id: Number(r.id), title: r.title, kind: r.kind, keyId: r.key_id, timeSignature: r.time_signature_id ?? '4/4', tempoBpm: r.tempo_bpm === null ? null : Number(r.tempo_bpm),
    tags: r.tags, createdAt: r.created_at, updatedAt: r.updated_at, versions: Number(n), latest: v ? version(v) : null };
}

export function listCompositions(db: SqlDb): CompositionRow[] {
  return db.all<Row>('SELECT * FROM main.compositions ORDER BY updated_at DESC, id DESC').map((r) => toRow(db, r));
}

export function getComposition(db: SqlDb, id: number): (CompositionRow & { history: CompositionVersion[] }) | null {
  const r = db.all<Row>('SELECT * FROM main.compositions WHERE id = ?', [id])[0];
  if (!r) return null;
  const history = db.all<VRow>('SELECT version_no, content_json, analysis_json, created_at FROM main.composition_versions WHERE composition_id = ? ORDER BY version_no DESC', [id]).map(version);
  return { ...toRow(db, r), history };
}

export function createComposition(db: SqlDb, meta: CompositionMeta, content: CompositionContent | null, analysis: CompositionAnalysis | null, now = isoNow()): number {
  const m = cleanMeta(meta);
  return transaction(db, () => {
    const id = Number(db.run('INSERT INTO main.compositions(title, kind, key_id, time_signature_id, tempo_bpm, tags, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)',
      [m.title, m.kind, m.keyId, m.timeSignature, m.tempoBpm, m.tags, now, now]).lastInsertRowid);
    if (content) insertVersion(db, id, content, analysis, now);
    return id;
  });
}

export function updateCompositionMeta(db: SqlDb, id: number, meta: CompositionMeta, now = isoNow()): void {
  const m = cleanMeta(meta);
  const r = db.run('UPDATE main.compositions SET title=?, kind=?, key_id=?, time_signature_id=?, tempo_bpm=?, tags=?, updated_at=? WHERE id=?',
    [m.title, m.kind, m.keyId, m.timeSignature, m.tempoBpm, m.tags, now, id]);
  if (!r.changes) throw new Error('Komposition nicht gefunden.');
}

function insertVersion(db: SqlDb, id: number, c: CompositionContent, a: CompositionAnalysis | null, now: string): number {
  const content = { chords: c.chords.trim(), melody: c.melody.trim(), notes: c.notes.trim(), comment: c.comment.trim() };
  if (!content.chords && !content.melody && !content.notes) throw new Error('Die Version ist leer.');
  if (Object.values(content).some((x) => x.length > MAX_TEXT)) throw new Error(`Ein Feld ist länger als ${MAX_TEXT} Zeichen.`);
  const next = Number(db.all<{ n: number | null }>('SELECT max(version_no) n FROM main.composition_versions WHERE composition_id = ?', [id])[0].n ?? 0) + 1;
  db.run('INSERT INTO main.composition_versions(composition_id, version_no, content_json, analysis_json, created_at) VALUES (?,?,?,?,?)',
    [id, next, JSON.stringify(content), a ? JSON.stringify(a) : null, now]);
  db.run('UPDATE main.compositions SET updated_at = ? WHERE id = ?', [now, id]);
  return next;
}

/** Neue Version speichern; ältere bleiben unverändert erhalten. Gibt die Versionsnummer zurück. */
export function saveCompositionVersion(db: SqlDb, id: number, content: CompositionContent, analysis: CompositionAnalysis | null, now = isoNow()): number {
  if (!db.all('SELECT 1 FROM main.compositions WHERE id = ?', [id]).length) throw new Error('Komposition nicht gefunden.');
  return transaction(db, () => insertVersion(db, id, content, analysis, now));
}

/** Löscht die Komposition mit allen Versionen und Notizen; gibt die Verweise ihrer Aufnahmen zurück. */
export function deleteComposition(db: SqlDb, id: number): string[] {
  return transaction(db, () => {
    const refs = db.all<{ blob_ref: string }>("SELECT blob_ref FROM main.recordings WHERE owner_type = 'composition' AND owner_id = ?", [id]).map((r) => r.blob_ref);
    db.run("DELETE FROM main.recordings WHERE owner_type = 'composition' AND owner_id = ?", [id]);
    db.run('DELETE FROM main.composition_versions WHERE composition_id = ?', [id]);
    db.run('DELETE FROM main.compositions WHERE id = ?', [id]);
    return refs;
  });
}
