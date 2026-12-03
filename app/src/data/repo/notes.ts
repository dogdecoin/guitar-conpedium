// Freie Notizen (personal_notes mit target_type 'free'); Notizen an Lektionen folgen in Etappe 1.
import { type SqlDb, isoNow } from '../../../../db/src/store/sqldb.ts';
import type { NoteRow } from '../protocol.ts';

const MAX = 20_000;

function clean(body: string): string {
  const b = body.trim();
  if (!b) throw new Error('Die Notiz ist leer.');
  if (b.length > MAX) throw new Error(`Die Notiz ist länger als ${MAX} Zeichen.`);
  return b;
}

export function listNotes(db: SqlDb): NoteRow[] {
  return db.all<{ id: number; body_md: string; created_at: string; updated_at: string }>(
    "SELECT id, body_md, created_at, updated_at FROM main.personal_notes WHERE target_type='free' ORDER BY updated_at DESC, id DESC")
    .map((r) => ({ id: Number(r.id), body: r.body_md, createdAt: r.created_at, updatedAt: r.updated_at }));
}

export function addNote(db: SqlDb, body: string, now = isoNow()): number {
  return db.run("INSERT INTO main.personal_notes(target_type,target_id,body_md,created_at,updated_at) VALUES ('free',NULL,?,?,?)",
    [clean(body), now, now]).lastInsertRowid;
}

export function updateNote(db: SqlDb, id: number, body: string, now = isoNow()): void {
  const r = db.run("UPDATE main.personal_notes SET body_md=?, updated_at=? WHERE id=? AND target_type='free'", [clean(body), now, id]);
  if (!r.changes) throw new Error('Notiz nicht gefunden.');
}

export function deleteNote(db: SqlDb, id: number): void {
  db.run("DELETE FROM main.personal_notes WHERE id=? AND target_type='free'", [id]);
}

export function countNotes(db: SqlDb): number {
  return Number(db.all<{ n: number }>('SELECT count(*) n FROM main.personal_notes')[0].n);
}
