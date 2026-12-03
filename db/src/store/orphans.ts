// Waisenprüfung (DATABASE_SCHEMA 6.4): Verweise der Nutzerdaten auf Inhalte, die es nicht (mehr) gibt.
import type { SqlDb } from './sqldb.ts';

export interface Orphan { table: string; column: string; id: string }

const CHECKS: [table: string, column: string, ref: string][] = [
  ['mastery_records', 'objective_id', 'learning_objectives'],
  ['review_items', 'objective_id', 'learning_objectives'],
  ['review_items', 'exercise_id', 'exercises'],
  ['exercise_attempts', 'objective_id', 'learning_objectives'],
  ['play_progress', 'objective_id', 'learning_objectives'],
  ['learning_goal_objectives', 'objective_id', 'learning_objectives'],
  ['repertoire_objectives', 'objective_id', 'learning_objectives'],
  ['assessment_results', 'assessment_id', 'assessments'],
];

/** contentSchema: Name, unter dem content.sqlite angehängt ist (ATTACH … AS content). */
export function findOrphans(db: SqlDb, contentSchema = 'content'): Orphan[] {
  const out: Orphan[] = [];
  for (const [t, col, ref] of CHECKS) {
    const rows = db.all<{ id: string }>(
      `SELECT DISTINCT ${col} AS id FROM main.${t} WHERE ${col} IS NOT NULL AND ${col} NOT IN (SELECT id FROM ${contentSchema}.${ref})`);
    for (const r of rows) out.push({ table: t, column: col, id: String(r.id) });
  }
  return out;
}
