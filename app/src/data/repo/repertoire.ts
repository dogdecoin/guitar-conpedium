// Repertoire-Archiv (Roadmap 5.3): eigene Stücke mit Status, Tempo, Lernzielen und lokalen Aufnahmen.
import { type SqlDb, isoNow, transaction } from '../../../../db/src/store/sqldb.ts';

export const REP_STATUS = ['wishlist', 'learning', 'polishing', 'performance_ready', 'maintenance', 'archived'] as const;
export type RepStatus = (typeof REP_STATUS)[number];

export interface RepertoireInput {
  title: string; composer: string; arranger: string; style: string; difficulty: string; status: RepStatus;
  source: string; currentBpm: number | null; targetBpm: number | null; notes: string; objectiveIds: string[];
}
export interface RepertoireItem extends RepertoireInput {
  id: number; lastPlayedAt: string | null; createdAt: string; updatedAt: string;
  objectives: { id: string; text: string }[]; recordings: number;
  /** Pflegestück, das länger als PFLEGE_TAGE nicht gespielt wurde [D] */
  due: boolean;
}
export interface RecordingRow { id: number; ownerType: 'repertoire' | 'composition'; ownerId: number; blobRef: string; durationS: number | null; createdAt: string }

export const PFLEGE_TAGE = 14;

type Row = { id: number; title: string; composer: string | null; arranger: string | null; style: string | null; difficulty: string | null; status: RepStatus;
  source: string | null; current_bpm: number | null; target_bpm: number | null; last_played_at: string | null; notes_md: string; created_at: string; updated_at: string };

function clean(i: RepertoireInput) {
  const title = i.title.trim();
  if (!title) throw new Error('Das Stück braucht einen Titel.');
  if (!REP_STATUS.includes(i.status)) throw new Error('Unbekannter Status.');
  const bpm = (v: number | null) => {
    if (v === null) return null;
    if (!Number.isInteger(v) || v < 20 || v > 300) throw new Error('Tempo bitte als ganze Zahl zwischen 20 und 300.');
    return v;
  };
  const opt = (s: string) => s.trim() || null;
  return { title, composer: opt(i.composer), arranger: opt(i.arranger), style: opt(i.style), difficulty: opt(i.difficulty), status: i.status,
    source: opt(i.source), current: bpm(i.currentBpm), target: bpm(i.targetBpm), notes: i.notes.trim(), objectives: [...new Set(i.objectiveIds)] };
}

function setObjectives(db: SqlDb, id: number, ids: string[]) {
  db.run('DELETE FROM main.repertoire_objectives WHERE repertoire_id = ?', [id]);
  for (const o of ids) {
    if (!db.all('SELECT 1 FROM content.learning_objectives WHERE id = ?', [o]).length) throw new Error(`Lernziel ${o} gibt es nicht.`);
    db.run('INSERT INTO main.repertoire_objectives(repertoire_id, objective_id) VALUES (?,?)', [id, o]);
  }
}

export function listRepertoire(db: SqlDb, now = new Date()): RepertoireItem[] {
  const rows = db.all<Row>('SELECT * FROM main.repertoire ORDER BY CASE status WHEN \'archived\' THEN 1 ELSE 0 END, updated_at DESC, id DESC');
  const objs = db.all<{ repertoire_id: number; id: string; text_de: string }>(
    'SELECT ro.repertoire_id, lo.id, lo.text_de FROM main.repertoire_objectives ro JOIN content.learning_objectives lo ON lo.id = ro.objective_id ORDER BY lo.sort_order');
  const recs = db.all<{ owner_id: number; n: number }>("SELECT owner_id, count(*) n FROM main.recordings WHERE owner_type = 'repertoire' GROUP BY owner_id");
  const limit = now.getTime() - PFLEGE_TAGE * 86400000;
  return rows.map((r) => {
    const id = Number(r.id);
    const o = objs.filter((x) => Number(x.repertoire_id) === id);
    return {
      id, title: r.title, composer: r.composer ?? '', arranger: r.arranger ?? '', style: r.style ?? '', difficulty: r.difficulty ?? '', status: r.status,
      source: r.source ?? '', currentBpm: r.current_bpm === null ? null : Number(r.current_bpm), targetBpm: r.target_bpm === null ? null : Number(r.target_bpm),
      notes: r.notes_md, objectiveIds: o.map((x) => x.id), objectives: o.map((x) => ({ id: x.id, text: x.text_de })),
      lastPlayedAt: r.last_played_at, createdAt: r.created_at, updatedAt: r.updated_at,
      recordings: Number(recs.find((x) => Number(x.owner_id) === id)?.n ?? 0),
      due: (r.status === 'maintenance' || r.status === 'performance_ready') && (!r.last_played_at || Date.parse(r.last_played_at) < limit),
    };
  });
}

export function saveRepertoire(db: SqlDb, id: number | null, input: RepertoireInput, now = isoNow()): number {
  const c = clean(input);
  return transaction(db, () => {
    let rid = id;
    if (rid === null) {
      rid = db.run(`INSERT INTO main.repertoire(title, composer, arranger, style, difficulty, status, source, current_bpm, target_bpm, notes_md, created_at, updated_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`, [c.title, c.composer, c.arranger, c.style, c.difficulty, c.status, c.source, c.current, c.target, c.notes, now, now]).lastInsertRowid;
    } else {
      const r = db.run(`UPDATE main.repertoire SET title=?, composer=?, arranger=?, style=?, difficulty=?, status=?, source=?, current_bpm=?, target_bpm=?, notes_md=?, updated_at=? WHERE id=?`,
        [c.title, c.composer, c.arranger, c.style, c.difficulty, c.status, c.source, c.current, c.target, c.notes, now, rid]);
      if (!r.changes) throw new Error('Stück nicht gefunden.');
    }
    setObjectives(db, Number(rid), c.objectives);
    return Number(rid);
  });
}

/** Heute gespielt; optional mit sauber erreichtem Tempo. */
export function markPlayed(db: SqlDb, id: number, bpm: number | null, now = isoNow()): void {
  if (bpm !== null && (!Number.isInteger(bpm) || bpm < 20 || bpm > 300)) throw new Error('Tempo bitte als ganze Zahl zwischen 20 und 300.');
  db.run('UPDATE main.repertoire SET last_played_at = ?, current_bpm = coalesce(?, current_bpm), updated_at = ? WHERE id = ?', [now, bpm, now, id]);
}

/** Löscht das Stück; gibt die Verweise seiner Aufnahmen zurück, damit die Oberfläche die Dateien entfernt. */
export function deleteRepertoire(db: SqlDb, id: number): string[] {
  return transaction(db, () => {
    const refs = db.all<{ blob_ref: string }>("SELECT blob_ref FROM main.recordings WHERE owner_type = 'repertoire' AND owner_id = ?", [id]).map((r) => r.blob_ref);
    db.run("DELETE FROM main.recordings WHERE owner_type = 'repertoire' AND owner_id = ?", [id]);
    db.run('DELETE FROM main.repertoire WHERE id = ?', [id]);
    return refs;
  });
}

export function listRecordings(db: SqlDb, ownerType: 'repertoire' | 'composition', ownerId: number): RecordingRow[] {
  return db.all<{ id: number; owner_type: 'repertoire' | 'composition'; owner_id: number; blob_ref: string; duration_s: number | null; created_at: string }>(
    'SELECT * FROM main.recordings WHERE owner_type = ? AND owner_id = ? ORDER BY created_at DESC, id DESC', [ownerType, ownerId])
    .map((r) => ({ id: Number(r.id), ownerType: r.owner_type, ownerId: Number(r.owner_id), blobRef: r.blob_ref, durationS: r.duration_s, createdAt: r.created_at }));
}

export function addRecording(db: SqlDb, ownerType: 'repertoire' | 'composition', ownerId: number, blobRef: string, durationS: number | null, now = isoNow()): number {
  if (!/^[a-z0-9._-]+$/i.test(blobRef)) throw new Error('Ungültiger Dateiname der Aufnahme.');
  return db.run('INSERT INTO main.recordings(owner_type, owner_id, blob_ref, duration_s, created_at) VALUES (?,?,?,?,?)', [ownerType, ownerId, blobRef, durationS, now]).lastInsertRowid;
}

export function deleteRecording(db: SqlDb, id: number): string | null {
  const r = db.all<{ blob_ref: string }>('SELECT blob_ref FROM main.recordings WHERE id = ?', [id])[0];
  db.run('DELETE FROM main.recordings WHERE id = ?', [id]);
  return r?.blob_ref ?? null;
}

/** Lernziele für die Auswahl beim Verknüpfen. */
export function objectiveChoices(db: SqlDb): { id: string; text: string; lesson: string }[] {
  return db.all<{ id: string; text_de: string; lesson_id: string }>('SELECT id, text_de, lesson_id FROM content.learning_objectives ORDER BY sort_order')
    .map((r) => ({ id: r.id, text: r.text_de, lesson: r.lesson_id }));
}
