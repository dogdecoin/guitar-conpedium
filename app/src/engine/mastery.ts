// Beherrschung eines Lernziels (Rahmenwerk 2, 6.1, 6.4). Reine Funktion über gespeicherte Versuche und Items.
export type ObjectiveType = 'K' | 'F' | 'H' | 'S' | 'A' | 'G';
export type MasteryStatus = 'unknown' | 'reactivatable' | 'in_progress' | 'mastered' | 'endangered';

export interface AttemptLite { correct: boolean | null; score: number | null; responseMs: number | null; at: string }

export interface MasteryParams {
  conceptAccuracy: number;      // 0,90
  fluencyAccuracy: number;      // 0,95
  fluencyTargetMs: number;      // 2000
  earAccuracy: number;          // 0,85
  earMinItems: number;          // 30
  analysisAccuracy: number;     // 0,80
  endangeredRetrievability: number; // 0,80
}

export const DEFAULT_MASTERY_PARAMS: MasteryParams = {
  conceptAccuracy: 0.9, fluencyAccuracy: 0.95, fluencyTargetMs: 2000, earAccuracy: 0.85, earMinItems: 30,
  analysisAccuracy: 0.8, endangeredRetrievability: 0.8,
};

export interface MasteryInput {
  type: ObjectiveType;
  /** Versuche, älteste zuerst */
  attempts: AttemptLite[];
  /** Abrufwahrscheinlichkeiten der Review-Items (leer, wenn keine) */
  retrievabilities: number[];
  previous?: { status: MasteryStatus; criterionMetAt: string | null; criterionDays: number; provisional: boolean };
  /** Spielziele: Tempo-Leiter */
  play?: { currentBpm: number; targetBpm: number; targetReachedDays: number; lastPracticedAt: string | null };
  now: Date;
  params?: MasteryParams;
}

export interface MasteryOutput {
  status: MasteryStatus;
  mastery: number;
  criterionMetAt: string | null;
  criterionDays: number;
  provisional: boolean;
  /** kurze Begründung für Anzeige und Tagesplan */
  reason: string;
}

const day = (iso: string) => iso.slice(0, 10);
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const acc = (xs: AttemptLite[]) => xs.length ? xs.filter((a) => a.correct).length / xs.length : 0;
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Tage, an denen das Kriterium für K erfüllt war (≥ 5 Aufgaben an dem Tag, Anteil richtig ≥ Schwelle). */
function conceptDays(attempts: AttemptLite[], threshold: number): string[] {
  const byDay = new Map<string, AttemptLite[]>();
  for (const a of attempts) if (a.correct !== null) byDay.set(day(a.at), [...(byDay.get(day(a.at)) ?? []), a]);
  return [...byDay].filter(([, xs]) => xs.length >= 5 && acc(xs) >= threshold).map(([d]) => d);
}

export function evaluateMastery(input: MasteryInput): MasteryOutput {
  const p = input.params ?? DEFAULT_MASTERY_PARAMS;
  const prev = input.previous ?? { status: 'unknown' as MasteryStatus, criterionMetAt: null, criterionDays: 0, provisional: false };
  const graded = input.attempts.filter((a) => a.correct !== null);
  const last20 = graded.slice(-20);
  let criterionDays = prev.criterionDays;
  let metNow = false;
  let reason = '';

  switch (input.type) {
    case 'K': {
      criterionDays = Math.max(prev.criterionDays, conceptDays(graded, p.conceptAccuracy).length);
      metNow = criterionDays >= 2;
      reason = metNow ? `an ${criterionDays} Tagen mindestens ${pct(p.conceptAccuracy)} richtig` : `Kriterium an ${criterionDays} von 2 Tagen erfüllt`;
      break;
    }
    case 'F': {
      const times = last20.map((a) => a.responseMs).filter((x): x is number => x !== null);
      metNow = last20.length >= 20 && acc(last20) >= p.fluencyAccuracy && times.length > 0 && median(times) <= p.fluencyTargetMs;
      reason = last20.length < 20 ? `${last20.length} von 20 Aufgaben bearbeitet`
        : `${pct(acc(last20))} richtig, Median ${times.length ? (median(times) / 1000).toFixed(1).replace('.', ',') : '–'} s (Ziel ${pct(p.fluencyAccuracy)}, ${p.fluencyTargetMs / 1000} s)`;
      break;
    }
    case 'H': {
      const w = graded.slice(-p.earMinItems);
      metNow = w.length >= p.earMinItems && acc(w) >= p.earAccuracy;
      reason = w.length < p.earMinItems ? `${w.length} von ${p.earMinItems} Höraufgaben bearbeitet` : `${pct(acc(w))} der letzten ${p.earMinItems} Höraufgaben richtig (Ziel ${pct(p.earAccuracy)})`;
      break;
    }
    case 'A': {
      const scores = input.attempts.map((a) => a.score).filter((x): x is number => x !== null).slice(-10);
      metNow = scores.length >= 5 && mean(scores) >= p.analysisAccuracy;
      reason = scores.length < 5 ? `${scores.length} von 5 Analysen bewertet` : `${pct(mean(scores))} Übereinstimmung (Ziel ${pct(p.analysisAccuracy)})`;
      break;
    }
    case 'S': {
      criterionDays = Math.max(prev.criterionDays, input.play?.targetReachedDays ?? 0);
      metNow = criterionDays >= 2;
      reason = input.play ? `${input.play.currentBpm} von ${input.play.targetBpm} bpm, Zieltempo an ${criterionDays} von 2 Tagen` : 'noch nicht geübt';
      break;
    }
    case 'G': {
      const best = Math.max(0, ...input.attempts.map((a) => a.score ?? 0));
      metNow = best >= 1;
      reason = best >= 1 ? 'Rubrik vollständig erfüllt' : best > 0 ? 'abgegeben, Rubrik nicht vollständig' : 'noch nicht begonnen';
      break;
    }
  }

  const criterionMetAt = prev.criterionMetAt ?? (metNow ? input.now.toISOString() : null);
  const everMet = criterionMetAt !== null;
  const provisional = prev.provisional && !metNow && input.attempts.length === 0;

  // Beherrschungswert (6.4)
  let mastery: number;
  if (input.type === 'S') {
    const pl = input.play;
    if (!pl) mastery = 0;
    else {
      const idle = pl.lastPracticedAt ? (input.now.getTime() - new Date(pl.lastPracticedAt).getTime()) / 86400000 : 0;
      mastery = Math.min(1, pl.currentBpm / pl.targetBpm) * Math.max(0, 1 - 0.1 * Math.floor(idle / 30));
    }
  } else if (input.type === 'G') {
    const best = Math.max(0, ...input.attempts.map((a) => a.score ?? 0));
    mastery = best >= 1 ? 1 : best > 0 ? 0.5 : 0;
  } else {
    const r = input.retrievabilities.length ? mean(input.retrievabilities) : everMet || prev.provisional ? 1 : 0;
    mastery = r * (everMet || prev.provisional ? 1 : acc(last20));
  }

  // Zustand (6.1)
  let status: MasteryStatus;
  const lastTwoWrong = graded.length >= 2 && graded.slice(-2).every((a) => !a.correct);
  if (everMet || provisional) {
    const lowR = input.retrievabilities.length > 0 && mean(input.retrievabilities) < p.endangeredRetrievability;
    const sIdle = input.type === 'S' && mastery < 0.9;
    status = lowR || lastTwoWrong || sIdle ? 'endangered' : 'mastered';
    if (status === 'endangered') reason = lastTwoWrong ? 'zuletzt zweimal falsch' : lowR ? 'Abrufwahrscheinlichkeit gesunken' : 'länger nicht gepflegt';
  } else if (input.attempts.length > 0 || input.play?.lastPracticedAt) {
    status = 'in_progress';
  } else {
    status = prev.status === 'reactivatable' ? 'reactivatable' : 'unknown';
  }

  return { status, mastery: round(mastery), criterionMetAt, criterionDays, provisional, reason };
}

const pct = (x: number) => `${Math.round(x * 100)} %`;
const round = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000;
