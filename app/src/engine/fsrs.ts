// Wiederholungsplanung mit FSRS (Rahmenwerk 6.2). Die Bewertungsstufe wird aus den Daten abgeleitet.
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade as FsrsGrade } from 'ts-fsrs';

export type ItemState = 'new' | 'learning' | 'review' | 'relearning';

/** Gespeicherter Zustand eines Review-Items (Spalten von review_items). */
export interface ReviewState {
  state: ItemState;
  stability: number | null;
  difficulty: number | null;
  dueAt: string;
  lastReviewAt: string | null;
  reps: number;
  lapses: number;
}

export interface RatingInput {
  correct: boolean;
  responseMs: number | null;
  targetMs: number | null;
  attemptNo: number;
  /** Anzahl aufeinanderfolgender Good-Bewertungen dieses Items vor diesem Versuch */
  goodStreak: number;
  hardFactor?: number;
}

/** 1 Again, 2 Hard, 3 Good, 4 Easy. */
export function deriveRating(i: RatingInput): 1 | 2 | 3 | 4 {
  if (!i.correct) return 1;
  const hard = i.hardFactor ?? 2;
  if (i.attemptNo > 1) return 2;
  if (i.targetMs && i.responseMs !== null && i.responseMs > hard * i.targetMs) return 2;
  if (i.targetMs && i.responseMs !== null && i.responseMs < 0.5 * i.targetMs && i.goodStreak >= 3) return 4;
  return 3;
}

const STATE_OF: Record<ItemState, State> = { new: State.New, learning: State.Learning, review: State.Review, relearning: State.Relearning };
const NAME_OF: Record<number, ItemState> = { [State.New]: 'new', [State.Learning]: 'learning', [State.Review]: 'review', [State.Relearning]: 'relearning' };

function toCard(s: ReviewState, now: Date): Card {
  const c = createEmptyCard(now);
  c.state = STATE_OF[s.state];
  c.stability = s.stability ?? 0;
  c.difficulty = s.difficulty ?? 0;
  c.due = new Date(s.dueAt);
  c.last_review = s.lastReviewAt ? new Date(s.lastReviewAt) : undefined;
  c.reps = s.reps;
  c.lapses = s.lapses;
  return c;
}

function fromCard(c: Card): ReviewState {
  return {
    state: NAME_OF[c.state], stability: c.stability, difficulty: c.difficulty, dueAt: c.due.toISOString(),
    lastReviewAt: c.last_review ? new Date(c.last_review).toISOString() : null, reps: c.reps, lapses: c.lapses,
  };
}

export function newReviewState(now: Date): ReviewState {
  return fromCard(createEmptyCard(now));
}

/** Aus der Diagnose übernommen: als gelernt mit kurzer Anfangsstabilität (Rahmenwerk 7), Prüfung nach wenigen Tagen. */
export function provisionalReviewState(now: Date, days = 3): ReviewState {
  return { state: 'review', stability: days, difficulty: 5, dueAt: new Date(now.getTime() + days * 86400000).toISOString(),
    lastReviewAt: now.toISOString(), reps: 1, lapses: 0 };
}

// [D] ohne Zufallsstreuung (Pläne reproduzierbar) und ohne Kurzzeit-Lernschritte in Minuten:
// geplant wird in Tagen; Wiederholung innerhalb einer Sitzung regelt die Sitzung selbst.
const scheduler = (retention: number) => fsrs({ request_retention: retention, enable_fuzz: false, enable_short_term: false });

export interface ReviewOutcome { next: ReviewState; scheduledDays: number; elapsedDays: number }

export function review(s: ReviewState, rating: 1 | 2 | 3 | 4, now: Date, retention = 0.9): ReviewOutcome {
  const card = toCard(s, now);
  const elapsed = card.last_review ? (now.getTime() - new Date(card.last_review).getTime()) / 86400000 : 0;
  const r = scheduler(retention).next(card, now, rating as unknown as FsrsGrade);
  const next = fromCard(r.card);
  return { next, scheduledDays: (r.card.due.getTime() - now.getTime()) / 86400000, elapsedDays: elapsed };
}

/** Geschätzte Abrufwahrscheinlichkeit 0–1 (für neue Items 0). */
export function retrievability(s: ReviewState, now: Date, retention = 0.9): number {
  if (s.state === 'new' || !s.stability) return 0;
  return scheduler(retention).get_retrievability(toCard(s, now), now, false);
}

export { Rating };
