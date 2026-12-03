// Lesende Abfragen für Modul-, Lektions- und Lernzielseiten, Glossar, Literatur und Suche (Etappe 1).
// Alles liest aus dem angehängten Schema "content"; persönliche Daten (Lesezeichen, Notizen) kommen aus main.
import type { SqlDb, SqlValue } from '../../../../db/src/store/sqldb.ts';
import type {
  ModuleDetail, LessonDetail, ObjectiveRef, ObjectiveDetail, GlossaryEntry, GlossaryDetail, ReferenceEntry, SearchHit, LessonLink, BlockRow,
} from '../protocol.ts';

const one = <T>(db: SqlDb, sql: string, p: SqlValue[] = []): T | undefined => db.all<T>(sql, p)[0];

const OBJ_COLS = `o.id, o.text_de, o.type_id, t.name_de AS type_name, o.strand_id, st.roman AS stage, o.lesson_id, l.title_de AS lesson_title`;
const OBJ_JOINS = `JOIN content.objective_types t ON t.id = o.type_id
  JOIN content.stages st ON st.id = o.stage_id
  JOIN content.lessons l ON l.id = o.lesson_id`;
const OBJ_FROM = `content.learning_objectives o ${OBJ_JOINS}`;
type ObjRow = { id: string; text_de: string; type_id: string; type_name: string; strand_id: string; stage: string; lesson_id: string; lesson_title: string };
const objRef = (r: ObjRow, strength?: string): ObjectiveRef => ({
  id: r.id, text: r.text_de, type: r.type_id, typeName: r.type_name, strand: r.strand_id, stage: r.stage,
  lessonId: r.lesson_id, lessonTitle: r.lesson_title, ...(strength ? { strength: strength as 'hard' | 'soft' } : {}),
});

function bookmarked(db: SqlDb, type: string, id: string): boolean {
  return !!one(db, 'SELECT 1 AS x FROM main.bookmarks WHERE target_type=? AND target_id=?', [type, id]);
}

export function moduleDetail(db: SqlDb, id: string): ModuleDetail | null {
  const m = one<{ id: string; number: number; title_de: string; title_en: string | null; meta_de: string; references_de: string; intro_de: string;
    did: string; droman: string; dtitle: string }>(db,
    `SELECT m.id, m.number, m.title_de, m.title_en, m.meta_de, m.references_de, m.intro_de, d.id AS did, d.roman AS droman, d.title_de AS dtitle
       FROM content.modules m JOIN content.disciplines d ON d.id = m.discipline_id WHERE m.id = ?`, [id]);
  if (!m) return null;
  const lessons = db.all<{ id: string; number: number; title_de: string; stage: string; stage_max: string | null; strands: string; objectives: number; blocks: number }>(
    `SELECT l.id, l.number, l.title_de, s.roman AS stage, sm.roman AS stage_max, l.strands,
            (SELECT count(*) FROM content.learning_objectives o WHERE o.lesson_id = l.id) AS objectives,
            (SELECT count(*) FROM content.content_blocks b WHERE b.lesson_id = l.id) AS blocks
       FROM content.lessons l JOIN content.stages s ON s.id = l.stage_id LEFT JOIN content.stages sm ON sm.id = l.stage_max_id
      WHERE l.module_id = ? ORDER BY l.sort_order`, [id]);
  const nb = (sql: string) => one<{ id: string; number: number; title_de: string; discipline_id: string }>(db, sql, [m.number]);
  const prev = nb('SELECT id, number, title_de, discipline_id FROM content.modules WHERE number < ? ORDER BY number DESC LIMIT 1');
  const next = nb('SELECT id, number, title_de, discipline_id FROM content.modules WHERE number > ? ORDER BY number LIMIT 1');
  return {
    id: m.id, number: Number(m.number), title: m.title_de, titleEn: m.title_en, meta: m.meta_de, referencesText: m.references_de, intro: m.intro_de,
    discipline: { id: m.did, roman: m.droman, title: m.dtitle },
    lessons: lessons.map((l) => ({ id: l.id, number: Number(l.number), title: l.title_de, stage: l.stage, stageMax: l.stage_max, strands: l.strands,
      objectives: Number(l.objectives), hasText: Number(l.blocks) > 0 })),
    prev: prev ? { id: prev.id, number: Number(prev.number), title: prev.title_de, disciplineId: prev.discipline_id } : null,
    next: next ? { id: next.id, number: Number(next.number), title: next.title_de, disciplineId: next.discipline_id } : null,
    bookmarked: bookmarked(db, 'module', m.id),
  };
}

export function lessonDetail(db: SqlDb, id: string): LessonDetail | null {
  const l = one<{ id: string; number: number; title_de: string; stage: string; stage_max: string | null; strands: string; tools_de: string; sort_order: number;
    mid: string; mnumber: number; mtitle: string; did: string; droman: string; dtitle: string }>(db,
    `SELECT l.id, l.number, l.title_de, s.roman AS stage, sm.roman AS stage_max, l.strands, l.tools_de, l.sort_order,
            m.id AS mid, m.number AS mnumber, m.title_de AS mtitle, d.id AS did, d.roman AS droman, d.title_de AS dtitle
       FROM content.lessons l JOIN content.stages s ON s.id = l.stage_id LEFT JOIN content.stages sm ON sm.id = l.stage_max_id
       JOIN content.modules m ON m.id = l.module_id JOIN content.disciplines d ON d.id = m.discipline_id
      WHERE l.id = ?`, [id]);
  if (!l) return null;
  const objectives = db.all<ObjRow>(`SELECT ${OBJ_COLS} FROM ${OBJ_FROM} WHERE o.lesson_id = ? ORDER BY o.sort_order`, [id]).map((r) => objRef(r));
  const ids = objectives.map((o) => o.id);
  const ph = ids.map(() => '?').join(',') || "''";
  // Voraussetzungen aus anderen Lektionen (innerhalb der Lektion aufeinander aufbauende Ziele sind kein Hinweis wert).
  const prereq = db.all<ObjRow & { strength: string }>(
    `SELECT DISTINCT ${OBJ_COLS}, p.strength FROM content.objective_prerequisites p JOIN content.learning_objectives o ON o.id = p.requires_id ${OBJ_JOINS}
      WHERE p.objective_id IN (${ph}) AND o.lesson_id <> ? ORDER BY l.sort_order, o.sort_order`, [...ids, id]);
  const leadsTo = db.all<ObjRow>(
    `SELECT DISTINCT ${OBJ_COLS} FROM content.objective_prerequisites p JOIN content.learning_objectives o ON o.id = p.objective_id ${OBJ_JOINS}
      WHERE p.requires_id IN (${ph}) AND o.lesson_id <> ? ORDER BY l.sort_order, o.sort_order`, [...ids, id]);
  const related = db.all<ObjRow & { relation: string }>(
    `SELECT DISTINCT ${OBJ_COLS}, r.relation FROM content.objective_relations r JOIN content.learning_objectives o ON o.id = r.to_id ${OBJ_JOINS}
      WHERE r.from_id IN (${ph}) AND o.lesson_id <> ? ORDER BY l.sort_order`, [...ids, id]);
  const blocks = db.all<{ kind: string; body_md: string }>('SELECT kind, body_md FROM content.content_blocks WHERE lesson_id = ? ORDER BY position', [id])
    .map((b): BlockRow => ({ kind: b.kind, body: b.body_md }));
  const references = db.all<{ id: string; citation: string; locator: string | null; verified: number; url: string | null }>(
    `SELECT r.id, r.citation, lr.locator, r.verified, r.url FROM content.lesson_references lr JOIN content.references_bib r ON r.id = lr.reference_id
      WHERE lr.lesson_id = ? ORDER BY r.sort_key`, [id]).map((r) => ({ id: r.id, citation: r.citation, locator: r.locator, verified: !!r.verified, url: r.url }));
  const terms = db.all<{ id: string; term_de: string; term_en: string | null }>(
    'SELECT id, term_de, term_en FROM content.glossary_terms WHERE lesson_id = ? ORDER BY sort_key', [id]);
  const exercises = db.all<{ id: string; title_de: string; instructions_de: string; format: string; objective_id: string }>(
    `SELECT id, title_de, instructions_de, format, objective_id FROM content.exercises WHERE objective_id IN (${ph}) ORDER BY id`, ids)
    .map((e) => ({ id: e.id, title: e.title_de, instructions: e.instructions_de, format: e.format, objectiveId: e.objective_id }));
  const nb = (dir: '<' | '>') => one<{ id: string; title_de: string; mid: string }>(db,
    `SELECT id, title_de, module_id AS mid FROM content.lessons WHERE sort_order ${dir} ? ORDER BY sort_order ${dir === '<' ? 'DESC' : ''} LIMIT 1`, [l.sort_order]);
  const link = (r?: { id: string; title_de: string; mid: string }): LessonLink | null => r ? { id: r.id, title: r.title_de, moduleId: r.mid } : null;
  return {
    id: l.id, number: Number(l.number), title: l.title_de, stage: l.stage, stageMax: l.stage_max, strands: l.strands, tools: l.tools_de,
    module: { id: l.mid, number: Number(l.mnumber), title: l.mtitle }, discipline: { id: l.did, roman: l.droman, title: l.dtitle },
    objectives,
    prerequisites: prereq.map((r) => objRef(r, r.strength)),
    leadsTo: leadsTo.map((r) => objRef(r)),
    related: related.map((r) => objRef(r)),
    blocks, references, exercises,
    toolIds: db.all<{ tool_id: string }>('SELECT tool_id FROM content.tool_modules WHERE module_id = ? ORDER BY tool_id', [l.mid]).map((t) => t.tool_id),
    terms: terms.map((t) => ({ id: t.id, term: t.term_de, termEn: t.term_en })),
    prev: link(nb('<')), next: link(nb('>')),
    bookmarked: bookmarked(db, 'lesson', l.id),
  };
}

export function objectiveDetail(db: SqlDb, id: string): ObjectiveDetail | null {
  const r = one<ObjRow & { measured_by: string; module_id: string; mtitle: string; did: string; optional_track: string | null }>(db,
    `SELECT ${OBJ_COLS}, t.measured_by_de AS measured_by, l.module_id, m.title_de AS mtitle, m.discipline_id AS did, o.optional_track
       FROM ${OBJ_FROM} JOIN content.modules m ON m.id = l.module_id WHERE o.id = ?`, [id]);
  if (!r) return null;
  const requires = db.all<ObjRow & { strength: string }>(
    `SELECT ${OBJ_COLS}, p.strength FROM content.objective_prerequisites p JOIN content.learning_objectives o ON o.id = p.requires_id ${OBJ_JOINS} WHERE p.objective_id = ? ORDER BY l.sort_order, o.sort_order`, [id]);
  const leadsTo = db.all<ObjRow & { strength: string }>(
    `SELECT ${OBJ_COLS}, p.strength FROM content.objective_prerequisites p JOIN content.learning_objectives o ON o.id = p.objective_id ${OBJ_JOINS} WHERE p.requires_id = ? ORDER BY l.sort_order, o.sort_order`, [id]);
  const related = db.all<ObjRow & { relation: string }>(
    `SELECT ${OBJ_COLS}, r.relation FROM content.objective_relations r JOIN content.learning_objectives o ON o.id = r.to_id ${OBJ_JOINS} WHERE r.from_id = ?
     UNION SELECT ${OBJ_COLS}, r.relation FROM content.objective_relations r JOIN content.learning_objectives o ON o.id = r.from_id ${OBJ_JOINS} WHERE r.to_id = ?`, [id, id]);
  const exercises = db.all<{ id: string; title_de: string; format: string }>('SELECT id, title_de, format FROM content.exercises WHERE objective_id = ? ORDER BY id', [id]);
  return {
    ...objRef(r), measuredBy: r.measured_by, module: { id: r.module_id, title: r.mtitle, disciplineId: r.did }, optionalTrack: r.optional_track,
    requires: requires.map((x) => objRef(x, x.strength)), leadsTo: leadsTo.map((x) => objRef(x, x.strength)),
    related: related.map((x) => ({ ...objRef(x), relation: x.relation })),
    exercises: exercises.map((e) => ({ id: e.id, title: e.title_de, format: e.format })),
    bookmarked: bookmarked(db, 'objective', r.id),
  };
}

export function glossary(db: SqlDb): GlossaryEntry[] {
  return db.all<{ id: string; term_de: string; term_en: string | null; definition_de: string; sort_key: string }>(
    'SELECT id, term_de, term_en, definition_de, sort_key FROM content.glossary_terms ORDER BY sort_key')
    .map((t) => ({ id: t.id, term: t.term_de, termEn: t.term_en, definition: t.definition_de, letter: initial(t.term_de) }));
}

/** Anfangsbuchstabe fürs Register: Umlaute unter dem Grundbuchstaben (Ä → A), wie im Duden-Register. */
export function initial(term: string): string {
  const c = term.trim().charAt(0).toUpperCase();
  return ({ Ä: 'A', Ö: 'O', Ü: 'U' } as Record<string, string>)[c] ?? (/[A-Z]/.test(c) ? c : '#');
}

export function glossaryTerm(db: SqlDb, id: string): GlossaryDetail | null {
  const t = one<{ id: string; term_de: string; term_en: string | null; definition_de: string; lesson_id: string | null; ltitle: string | null; dtitle: string | null }>(db,
    `SELECT g.id, g.term_de, g.term_en, g.definition_de, g.lesson_id, l.title_de AS ltitle, d.title_de AS dtitle
       FROM content.glossary_terms g LEFT JOIN content.lessons l ON l.id = g.lesson_id LEFT JOIN content.disciplines d ON d.id = g.discipline_id
      WHERE g.id = ?`, [id]);
  if (!t) return null;
  const rel = db.all<{ id: string; term_de: string; relation: string; dir: string }>(
    `SELECT g.id, g.term_de, r.relation, 'out' AS dir FROM content.concept_relations r JOIN content.glossary_terms g ON g.id = r.to_term_id WHERE r.from_term_id = ?
     UNION ALL
     SELECT g.id, g.term_de, r.relation, 'in' AS dir FROM content.concept_relations r JOIN content.glossary_terms g ON g.id = r.from_term_id WHERE r.to_term_id = ?
     ORDER BY 2`, [id, id]);
  return {
    id: t.id, term: t.term_de, termEn: t.term_en, definition: t.definition_de, discipline: t.dtitle,
    lesson: t.lesson_id ? { id: t.lesson_id, title: t.ltitle ?? t.lesson_id } : null,
    relations: rel.map((r) => ({ id: r.id, term: r.term_de, relation: r.relation, direction: r.dir as 'in' | 'out' })),
    bookmarked: bookmarked(db, 'glossary_term', t.id),
  };
}

export function references(db: SqlDb): ReferenceEntry[] {
  return db.all<{ id: string; category: string; citation: string; year: number | null; verified: number; url: string | null; lessons: string | null }>(
    `SELECT r.id, r.category, r.citation, r.year, r.verified, r.url,
            (SELECT group_concat(lesson_id, ' ') FROM content.lesson_references lr WHERE lr.reference_id = r.id) AS lessons
       FROM content.references_bib r ORDER BY r.category, r.sort_key`)
    .map((r) => ({ id: r.id, category: r.category, citation: r.citation, year: r.year === null ? null : Number(r.year), verified: !!r.verified, url: r.url,
      lessons: r.lessons ? r.lessons.split(' ') : [] }));
}

/** Suchbegriff in eine sichere FTS5-Abfrage übersetzen: jedes Wort als Präfix, alle Wörter müssen vorkommen. */
export function ftsQuery(q: string): string | null {
  const words = q.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (!words.length) return null;
  return words.slice(0, 8).map((w) => `"${w}"*`).join(' ');
}

const KIND_ORDER: Record<string, number> = { glossary: 0, lesson: 1, text: 2, objective: 3 };

export function search(db: SqlDb, q: string, limit = 60): SearchHit[] {
  const fts = ftsQuery(q);
  if (!fts) return [];
  // bm25: Titel zählt zehnmal so viel wie Text.
  const rows = db.all<{ kind: string; ref: string; title: string; snip: string; score: number; extra: string | null }>(
    `SELECT kind, ref, title, snippet(search_index, 3, '\u0002', '\u0003', ' … ', 14) AS snip, bm25(search_index, 0, 0, 10, 1) AS score,
            CASE kind WHEN 'objective' THEN (SELECT lesson_id FROM content.learning_objectives o WHERE o.id = ref) END AS extra
       FROM content.search_index WHERE search_index MATCH ? ORDER BY score LIMIT ?`, [fts, limit]);
  // Titel, die mit dem Suchwort beginnen (der Begriff selbst), stehen vorn; danach nach Relevanz.
  const first = fold(q.trim().split(/\s+/)[0] ?? '');
  const starts = (t: string) => (fold(t).startsWith(first) ? 0 : 1);
  return rows
    .map((r) => ({ kind: r.kind as SearchHit['kind'], ref: r.ref, title: r.title, snippet: r.snip, lessonId: r.extra ?? undefined, score: Number(r.score) }))
    .sort((a, b) => starts(a.title) - starts(b.title) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.score - b.score);
}

/** Kleinschreibung ohne diakritische Zeichen (wie der FTS-Tokenizer). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
