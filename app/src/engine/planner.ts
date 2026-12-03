// Tagesplan v1 (Rahmenwerk 8.1, 8.2, 11). Reine Funktion: Daten hinein, Plan mit Begründungen heraus.
import { pickPlayObjectives, type PlayProgress } from './rotation.ts';

export type BlockKind = 'warmup' | 'review' | 'new' | 'ear' | 'technique' | 'music' | 'journal';
export const BLOCK_SHARES: [BlockKind, number][] = [
  ['warmup', 0.07], ['review', 0.20], ['new', 0.25], ['ear', 0.15], ['technique', 0.18], ['music', 0.12], ['journal', 0.03],
];
export const BLOCK_TITLE: Record<BlockKind, string> = {
  warmup: 'Einspielen', review: 'Wiederholung', new: 'Neues Lernen', ear: 'Gehör', technique: 'Technik und Fingerstyle', music: 'Musik', journal: 'Journal',
};

export const NEW_STRAND_ROTATION = ['TH', 'GL', 'GH', 'KR'] as const;
const STRAND_NAME: Record<string, string> = { TH: 'Theorie', GL: 'Griffbrett und Lesen', GH: 'Gehör', KR: 'Kreativ', TE: 'Technik', FS: 'Fingerstyle', GE: 'Geschichte' };

export interface ReviewDue { itemId: number; exerciseId: string; objectiveId: string; title: string; dueAt: string; endangered: boolean; dependents: number; retrievability: number }
export interface Candidate { objectiveId: string; title: string; strand: string; stage: number; order: number; status: 'unknown' | 'reactivatable' | 'in_progress'; hasExercise: boolean }
export interface Confusion { objectiveId: string; a: string; b: string; count: number; of: number }
export interface PlayMeta { highLoad: boolean; title: string }

export interface PlannerInput {
  now: Date;
  minutes: number;
  /** Tage seit dem ersten Übungstag (für Wiedereinstieg und Wechsel des Musikblocks) */
  dayIndex: number;
  reviews: ReviewDue[];
  /** Lernziele, deren harte Voraussetzungen erfüllt sind */
  candidates: Candidate[];
  /** Strang, aus dem zuletzt neu gelernt wurde */
  lastNewStrand: string | null;
  confusions: Confusion[];
  play: PlayProgress[];
  playMeta: Record<string, PlayMeta>;
  params?: Partial<PlannerParams>;
}

export interface PlannerParams { reviewItemMinutes: number; techniqueCapFirstWeeks: number; reentryWeeks: number; earMaxMinutes: number; confusionTrigger: number; activePlayMax: number }
export const DEFAULT_PLANNER: PlannerParams = { reviewItemMinutes: 0.75, techniqueCapFirstWeeks: 15, reentryWeeks: 4, earMaxMinutes: 15, confusionTrigger: 3, activePlayMax: 5 };

export type Entry =
  | { type: 'review'; itemId: number; exerciseId: string; objectiveId: string; label: string; reason: string }
  | { type: 'objective'; objectiveId: string; label: string; reason: string }
  | { type: 'discrimination'; objectiveId: string; pair: [string, string]; label: string; reason: string }
  | { type: 'play'; objectiveId: string; label: string; reason: string; bpm: number }
  | { type: 'activity'; label: string; reason: string; link?: string };

export interface PlanBlock { kind: BlockKind; title: string; minutes: number; entries: Entry[] }
export interface Plan { date: string; minutes: number; blocks: PlanBlock[]; newStrand: string | null }

/** Minuten nach Anteilen verteilen; Rundung nach größtem Rest, Summe = Budget. */
export function splitMinutes(total: number): Record<BlockKind, number> {
  const raw = BLOCK_SHARES.map(([k, s]) => ({ k, v: total * s }));
  const out = Object.fromEntries(raw.map((r) => [r.k, Math.floor(r.v)])) as Record<BlockKind, number>;
  let rest = total - raw.reduce((s, r) => s + Math.floor(r.v), 0);
  for (const r of [...raw].sort((a, b) => (b.v % 1) - (a.v % 1))) { if (rest <= 0) break; out[r.k]++; rest--; }
  return out;
}

const daysBetween = (a: string, b: Date) => Math.floor((b.getTime() - new Date(a).getTime()) / 86400000);

export function planDay(input: PlannerInput): Plan {
  const p = { ...DEFAULT_PLANNER, ...input.params };
  const m = splitMinutes(input.minutes);
  const reentry = input.dayIndex < p.reentryWeeks * 7;

  // Wiedereinstieg: Technikbudget begrenzen; Überschuss geht ins neue Lernen.
  if (reentry && m.technique > p.techniqueCapFirstWeeks) { m.new += m.technique - p.techniqueCapFirstWeeks; m.technique = p.techniqueCapFirstWeeks; }
  if (m.ear > p.earMaxMinutes) { m.new += m.ear - p.earMaxMinutes; m.ear = p.earMaxMinutes; }

  // 1. Wiederholungen
  const sorted = [...input.reviews].sort((a, b) =>
    Number(b.endangered) - Number(a.endangered) || a.dueAt.localeCompare(b.dueAt) || b.dependents - a.dependents);
  const maxReviews = Math.floor(m.review / p.reviewItemMinutes);
  const reviews: Entry[] = sorted.slice(0, maxReviews).map((r) => {
    const over = daysBetween(r.dueAt, input.now);
    const reason = r.endangered ? `Gefährdet: geschätzte Erinnerung ${Math.round(r.retrievability * 100)} %.`
      : over > 0 ? `Fällig seit ${over} ${over === 1 ? 'Tag' : 'Tagen'}; geschätzte Erinnerung ${Math.round(r.retrievability * 100)} %.` : 'Heute fällig.';
    return { type: 'review', itemId: r.itemId, exerciseId: r.exerciseId, objectiveId: r.objectiveId, label: r.title, reason };
  });
  const deferred = input.reviews.length - reviews.length;
  if (deferred > 0) reviews.push({ type: 'activity', label: `${deferred} weitere fällige Wiederholungen warten`, reason: 'Das Zeitbudget ist ausgeschöpft. Überfällige Wiederholungen werden nicht bestraft; sie kommen an den nächsten Tagen nach Dringlichkeit.' });
  if (reviews.length === 0) {
    m.new += m.review; m.review = 0;
  }

  // 2. Schwächen (höchstens eine Unterscheidungsübung pro Tag)
  const newEntries: Entry[] = [];
  const conf = [...input.confusions].filter((c) => c.count >= p.confusionTrigger).sort((a, b) => b.count - a.count)[0];
  if (conf) newEntries.push({ type: 'discrimination', objectiveId: conf.objectiveId, pair: [conf.a, conf.b], label: `Unterscheiden: ${conf.a} und ${conf.b}`,
    reason: `Du verwechselst häufig ${conf.a} und ${conf.b} (${conf.count} von ${conf.of} Fehlern). Heute: Unterscheidungsübung nur mit diesen beiden.` });

  // 3. Neues Lernen: Rotation TH → GL → GH → KR
  const start = input.lastNewStrand ? (NEW_STRAND_ROTATION.indexOf(input.lastNewStrand as never) + 1) % NEW_STRAND_ROTATION.length : 0;
  const order = (a: Candidate, b: Candidate) => statusRank(a) - statusRank(b) || a.stage - b.stage || a.order - b.order;
  let newStrand: string | null = null;
  let newPick: Candidate | undefined;
  for (let i = 0; i < NEW_STRAND_ROTATION.length && !newPick; i++) {
    const strand = NEW_STRAND_ROTATION[(start + i) % NEW_STRAND_ROTATION.length];
    newPick = input.candidates.filter((c) => c.strand === strand).sort(order)[0];
    if (newPick) newStrand = strand;
  }
  if (newPick) newEntries.push({ type: 'objective', objectiveId: newPick.objectiveId, label: newPick.title, reason: newReason(newPick) });

  // 4. Gehör (falls nicht schon im neuen Lernen)
  const earEntries: Entry[] = [];
  const ear = input.candidates.filter((c) => c.strand === 'GH' && c.objectiveId !== newPick?.objectiveId).sort(order)[0];
  if (ear) earEntries.push({ type: 'objective', objectiveId: ear.objectiveId, label: ear.title, reason: `Aktuelles Gehörziel. ${newReason(ear)} Höchstens ${p.earMaxMinutes} Minuten am Stück.` });
  else if (m.ear > 0) { m.new += m.ear; m.ear = 0; }

  // 5. Spielziele aus der Rotation
  const count = m.technique > 8 ? 3 : 2;
  const yesterday = new Date(input.now.getTime() - 86400000).toISOString().slice(0, 10);
  const eligible = input.play.slice(0, p.activePlayMax * 2).filter((x) =>
    !(reentry && input.playMeta[x.objectiveId]?.highLoad && x.lastPracticedAt?.slice(0, 10) === yesterday));
  const playEntries: Entry[] = pickPlayObjectives(eligible, input.now, count).map((x) => ({
    type: 'play', objectiveId: x.objectiveId, label: input.playMeta[x.objectiveId]?.title ?? x.objectiveId, bpm: x.currentBpm,
    reason: !x.inRotation ? 'Pflege: Wiedervorlage fällig.' : x.lastPracticedAt ? `Rotation; zuletzt vor ${daysBetween(x.lastPracticedAt, input.now)} Tagen geübt. Heute bei ${x.currentBpm} bpm.` : `Neu in der Rotation. Beginn bei ${x.currentBpm} bpm.`,
  }));
  if (reentry && playEntries.some((e) => e.type === 'play' && input.playMeta[e.objectiveId]?.highLoad)) {
    playEntries.push({ type: 'activity', label: 'Belastung beachten', reason: 'In den ersten vier Wochen kommen belastende Übungen (Barré, Streckungen) höchstens jeden zweiten Tag. Bei Schmerz sofort aufhören.' });
  }
  if (!playEntries.length) playEntries.push({ type: 'activity', label: 'Freies Spielen', reason: 'Noch keine Spielziele in der Rotation. Spiele etwas, das du kannst, langsam und locker.' });

  const MUSIC: Entry[] = [
    { type: 'activity', label: 'Repertoire', reason: 'Im Wechsel: heute ein Stück aus deinem Repertoire.', link: '/repertoire' },
    { type: 'activity', label: 'Blattspiel', reason: 'Im Wechsel: heute kurze Stücke vom Blatt, einmal durch, ohne anzuhalten.' },
    { type: 'activity', label: 'Werkstatt', reason: 'Im Wechsel: heute eine kleine Idee festhalten oder weiterführen.' },
  ];

  const blocks: PlanBlock[] = [
    { kind: 'warmup', title: BLOCK_TITLE.warmup, minutes: m.warmup, entries: [{ type: 'activity', label: 'Lockern und langsam einspielen', reason: 'Ruhige Bewegungen, Spannung lösen, bevor anspruchsvolle Technik kommt.' }] },
    { kind: 'review', title: BLOCK_TITLE.review, minutes: m.review, entries: reviews },
    { kind: 'new', title: BLOCK_TITLE.new, minutes: m.new, entries: newEntries.length ? newEntries : [{ type: 'activity', label: 'Lesen und nacharbeiten', reason: 'Kein Lernziel mit erfüllten Voraussetzungen offen. Zeit für Lektionen, die du vertiefen möchtest.' }] },
    { kind: 'ear', title: BLOCK_TITLE.ear, minutes: m.ear, entries: earEntries },
    { kind: 'technique', title: BLOCK_TITLE.technique, minutes: m.technique, entries: playEntries },
    { kind: 'music', title: BLOCK_TITLE.music, minutes: m.music, entries: [MUSIC[input.dayIndex % MUSIC.length]] },
    { kind: 'journal', title: BLOCK_TITLE.journal, minutes: m.journal, entries: [{ type: 'activity', label: 'Kurz festhalten', reason: 'Ziel erreicht? Was ging schief? Was ist der nächste Schritt?', link: '/journal' }] },
  ].filter((b) => b.minutes > 0) as PlanBlock[];

  return { date: input.now.toISOString().slice(0, 10), minutes: input.minutes, blocks, newStrand: newStrand ?? input.lastNewStrand };
}

const statusRank = (c: Candidate) => (c.status === 'in_progress' ? 0 : c.status === 'reactivatable' ? 1 : 2);

function newReason(c: Candidate): string {
  const strand = STRAND_NAME[c.strand] ?? c.strand;
  if (c.status === 'in_progress') return `Begonnen, Kriterium noch nicht erfüllt (Strang ${strand}).`;
  if (c.status === 'reactivatable') return `In der Einstufung wiedererkannt: Kurzform genügt (Strang ${strand}).`;
  return `Nächstes Lernziel im Strang ${strand}; alle harten Voraussetzungen sind erfüllt.`;
}
