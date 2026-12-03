// Begründete Empfehlungen (Rahmenwerk 8.3, Roadmap 4.1): Jeder Satz wird aus Daten erzeugt, nichts ist erfunden.
import { intervalNameDe, parseIntervalId } from '../../../db/src/music/core.ts';

export interface RecObjective {
  id: string; title: string; type: string; status: string; mastery: number;
  /** letzte bis zu 20 bewertete Versuche */
  recent: { correct: number; total: number };
  retrievability: number | null; lastReviewAt: string | null;
  hardPrereqs: string[];
  exerciseId: string | null;
}
export interface RecInput {
  now: Date;
  objectives: Record<string, RecObjective>;
  /** Konzept → Fertigkeit (objective_relations: applies, hears, plays) */
  relations: { from: string; to: string; relation: string }[];
  confusions: { objectiveId: string; a: string; b: string; count: number; errors: number }[];
  minPrereq: number;
}
export type RecKind = 'confusion' | 'stale' | 'apply' | 'blocked';
export interface Recommendation { kind: RecKind; text: string; objectiveId: string; exerciseId: string | null; priority: number }

const pct = (x: number) => `${Math.round(x * 100)} %`;
/** Kategorien lesbar machen: Intervall-IDs (P5, m3) als Namen, sonst wie gespeichert. */
export function categoryLabel(c: string): string {
  if (/^[dmMPA]\d{1,2}$/.test(c)) { try { return intervalNameDe(parseIntervalId(c)); } catch { return c; } }
  const Q: Record<string, string> = { maj: 'Dur', min: 'Moll', dim: 'vermindert', aug: 'übermäßig', maj7: 'maj7', '7': 'Dominantseptakkord', m7: 'Moll-Septakkord', m7b5: 'halbvermindert', dim7: 'vermindert 7' };
  return Q[c] ?? c;
}

export function recommend(input: RecInput, limit = 4): Recommendation[] {
  const out: Recommendation[] = [];
  const O = input.objectives;
  // 1. Verwechslungen
  for (const c of input.confusions) {
    const o = O[c.objectiveId];
    if (!o) continue;
    out.push({ kind: 'confusion', objectiveId: o.id, exerciseId: o.exerciseId, priority: 100 + c.count,
      text: `Du verwechselst häufig ${categoryLabel(c.a)} und ${categoryLabel(c.b)} (${c.count} von ${c.errors} Fehlern bei „${o.title}"). Heute: Unterscheidungsübung nur mit diesen beiden.` });
  }
  // 2. Lange nicht wiederholt, Erinnerung gesunken
  for (const o of Object.values(O)) {
    if ((o.status === 'mastered' || o.status === 'endangered') && o.retrievability !== null && o.retrievability < 0.8 && o.lastReviewAt) {
      const days = Math.max(1, Math.round((input.now.getTime() - new Date(o.lastReviewAt).getTime()) / 86400000));
      out.push({ kind: 'stale', objectiveId: o.id, exerciseId: o.exerciseId, priority: 80 + (0.8 - o.retrievability) * 100,
        text: `„${o.title}" ist seit ${days} ${days === 1 ? 'Tag' : 'Tagen'} nicht wiederholt worden; die geschätzte Erinnerung liegt bei ${pct(o.retrievability)}.` });
    }
  }
  // 3. Konzept verstanden, Anwendung schwach
  for (const r of input.relations) {
    const k = O[r.from], f = O[r.to];
    if (!k || !f || k.mastery < 0.8 || f.status === 'mastered') continue;
    const weak = f.recent.total >= 5 ? f.recent.correct / f.recent.total < 0.7 : f.type === 'S' && f.status === 'in_progress' && f.mastery < 0.6;
    if (!weak) continue;
    const how = f.recent.total >= 5 ? `${pct(f.recent.correct / f.recent.total)} in den letzten ${f.recent.total} Versuchen` : `Beherrschung ${pct(f.mastery)}`;
    out.push({ kind: 'apply', objectiveId: f.id, exerciseId: f.exerciseId, priority: 60 + (1 - f.mastery) * 10,
      text: `Du verstehst „${k.title}" (Beherrschung ${pct(k.mastery)}), aber „${f.title}" ist noch schwach (${how}).${f.exerciseId ? ' Nächste Übung steht darunter.' : ''}` });
  }
  // 4. Begonnen, aber Voraussetzungen fehlen
  for (const o of Object.values(O)) {
    if (o.status !== 'in_progress' && o.status !== 'reactivatable') continue;
    const missing = o.hardPrereqs.filter((p) => (O[p]?.mastery ?? 0) < input.minPrereq && O[p]?.status !== 'mastered');
    if (!missing.length) continue;
    out.push({ kind: 'blocked', objectiveId: o.id, exerciseId: O[missing[0]]?.exerciseId ?? null, priority: 40,
      text: `Für „${o.title}" fehlt noch: ${missing.map((m) => `„${O[m]?.title ?? m}"`).join(', ')}.` });
  }
  const seen = new Set<string>();
  return out.sort((a, b) => b.priority - a.priority).filter((r) => (seen.has(r.kind + r.objectiveId) ? false : (seen.add(r.kind + r.objectiveId), true))).slice(0, limit);
}
