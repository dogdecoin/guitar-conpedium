// Lesende Abfragen auf content.sqlite (angehängt als Schema "content").
import type { SqlDb } from '../../../../db/src/store/sqldb.ts';
import type { DisciplineNode, LessonRow } from '../protocol.ts';

export function contentTree(db: SqlDb): DisciplineNode[] {
  const discs = db.all<{ id: string; roman: string; title_de: string; goal_de: string }>(
    'SELECT id, roman, title_de, goal_de FROM content.disciplines ORDER BY sort_order');
  const mods = db.all<{ id: string; discipline_id: string; number: number; title_de: string; title_en: string | null }>(
    'SELECT id, discipline_id, number, title_de, title_en FROM content.modules ORDER BY sort_order');
  const lessons = db.all<{ id: string; module_id: string; number: number; title_de: string; stage: string; stage_max: string | null; strands: string; objectives: number }>(
    `SELECT l.id, l.module_id, l.number, l.title_de, s.roman AS stage, sm.roman AS stage_max, l.strands,
            (SELECT count(*) FROM content.learning_objectives o WHERE o.lesson_id = l.id) AS objectives
       FROM content.lessons l
       JOIN content.stages s ON s.id = l.stage_id
       LEFT JOIN content.stages sm ON sm.id = l.stage_max_id
      ORDER BY l.sort_order`);
  const byModule = new Map<string, LessonRow[]>();
  for (const l of lessons) {
    const list = byModule.get(l.module_id) ?? [];
    list.push({ id: l.id, number: Number(l.number), title: l.title_de, stage: l.stage, stageMax: l.stage_max, strands: l.strands, objectives: Number(l.objectives) });
    byModule.set(l.module_id, list);
  }
  return discs.map((d) => ({
    id: d.id, roman: d.roman, title: d.title_de, goal: d.goal_de,
    modules: mods.filter((m) => m.discipline_id === d.id).map((m) => ({
      id: m.id, number: Number(m.number), title: m.title_de, titleEn: m.title_en, lessons: byModule.get(m.id) ?? [],
    })),
  }));
}

export function contentMeta(db: SqlDb): Record<string, string> {
  return Object.fromEntries(db.all<{ key: string; value: string }>('SELECT key, value FROM content.content_meta').map((r) => [r.key, r.value]));
}

export function contentCounts(db: SqlDb): { objectives: number; lessons: number; modules: number } {
  const r = db.all<{ o: number; l: number; m: number }>(
    'SELECT (SELECT count(*) FROM content.learning_objectives) o, (SELECT count(*) FROM content.lessons) l, (SELECT count(*) FROM content.modules) m')[0];
  return { objectives: Number(r.o), lessons: Number(r.l), modules: Number(r.m) };
}
