// Nachrichtenformat zwischen Oberfläche und Daten-Worker (Architektur 7.3).
import type { Recommendation } from '../engine/recommend.ts';
import type { WeeklyReview, MilestoneInfo } from './repo/progress.ts';
import type { RepertoireInput, RepertoireItem, RecordingRow } from './repo/repertoire.ts';
export type { RepertoireInput, RepertoireItem, RecordingRow };
import type { CompositionMeta, CompositionContent, CompositionAnalysis, CompositionVersion, CompositionRow } from './repo/compositions.ts';
export type { CompositionMeta, CompositionContent, CompositionAnalysis, CompositionVersion, CompositionRow };
import type { Orphan } from '../../../db/src/store/orphans.ts';

export type { Orphan };

import type { ExerciseDef, AttemptInput, AttemptOutcome, PlayState, DiagnosticBlockInfo, MasteryRow, SessionPlan } from './repo/learning.ts';
import type { BlockState } from '../engine/diagnostics.ts';
import type { MasteryStatus, MasteryOutput } from '../engine/mastery.ts';
import type { PlayProgress } from '../engine/rotation.ts';
export type { ExerciseDef, AttemptInput, AttemptOutcome, PlayState, DiagnosticBlockInfo, MasteryRow, SessionPlan, BlockState, MasteryStatus, MasteryOutput, PlayProgress };
export interface PlayRunInput { sessionId: number | null; exerciseId: string; bpm: number; clean: boolean; rubric: boolean[] }
export interface PlayRunOutcome { progress: PlayProgress; message: string; mastery: MasteryOutput }

export interface DisciplineNode {
  id: string; roman: string; title: string; goal: string;
  modules: { id: string; number: number; title: string; titleEn: string | null; lessons: LessonRow[] }[];
}
export interface LessonRow { id: string; number: number; title: string; stage: string; stageMax: string | null; strands: string; objectives: number }

// --- Etappe 1: Bibliothek

export interface LessonLink { id: string; title: string; moduleId: string }
export interface BlockRow { kind: string; body: string }
export interface ObjectiveRef {
  id: string; text: string; type: string; typeName: string; strand: string; stage: string; lessonId: string; lessonTitle: string;
  strength?: 'hard' | 'soft';
}
export interface ModuleDetail {
  id: string; number: number; title: string; titleEn: string | null; meta: string; referencesText: string; intro: string;
  discipline: { id: string; roman: string; title: string };
  lessons: (LessonRow & { hasText: boolean })[];
  prev: { id: string; number: number; title: string; disciplineId: string } | null;
  next: { id: string; number: number; title: string; disciplineId: string } | null;
  bookmarked: boolean;
}
export interface LessonDetail {
  id: string; number: number; title: string; stage: string; stageMax: string | null; strands: string; tools: string;
  module: { id: string; number: number; title: string }; discipline: { id: string; roman: string; title: string };
  objectives: ObjectiveRef[]; prerequisites: ObjectiveRef[]; leadsTo: ObjectiveRef[]; related: ObjectiveRef[];
  blocks: BlockRow[];
  references: { id: string; citation: string; locator: string | null; verified: boolean; url: string | null }[];
  terms: { id: string; term: string; termEn: string | null }[];
  exercises: { id: string; title: string; instructions: string; format: string; objectiveId: string }[];
  /** Werkzeuge des Moduls (tools.id) */
  toolIds: string[];
  prev: LessonLink | null; next: LessonLink | null;
  bookmarked: boolean;
}
export interface ObjectiveDetail extends ObjectiveRef {
  measuredBy: string; module: { id: string; title: string; disciplineId: string }; optionalTrack: string | null;
  requires: ObjectiveRef[]; leadsTo: ObjectiveRef[]; related: (ObjectiveRef & { relation: string })[];
  exercises: { id: string; title: string; format: string }[];
  bookmarked: boolean;
}
export interface GlossaryEntry { id: string; term: string; termEn: string | null; definition: string; letter: string }
export interface GlossaryDetail {
  id: string; term: string; termEn: string | null; definition: string; discipline: string | null;
  lesson: { id: string; title: string } | null;
  relations: { id: string; term: string; relation: string; direction: 'in' | 'out' }[];
  bookmarked: boolean;
}
export interface ReferenceEntry { id: string; category: string; citation: string; year: number | null; verified: boolean; url: string | null; lessons: string[] }
export interface SearchHit { kind: 'lesson' | 'objective' | 'glossary' | 'text'; ref: string; title: string; snippet: string; lessonId?: string; score: number }

// --- Etappe 1: persönliche Daten

export type BookmarkType = 'lesson' | 'objective' | 'module' | 'glossary_term' | 'reference';
export interface Bookmark { id: number; type: BookmarkType; targetId: string; title: string; missing: boolean; createdAt: string }
export interface NoteTarget { type: 'lesson' | 'objective' | 'module' | 'glossary_term'; id: string }
export interface TargetNote { id: number; body: string; createdAt: string; updatedAt: string; target: NoteTarget }
export interface PracticeLogInput {
  date: string; minutes: number | null; goal: string | null; achieved: 'yes' | 'partly' | 'no' | null;
  difficulty: string | null; nextStep: string | null; bodyState: 'ok' | 'tension' | 'pain' | null; objectiveId: string | null;
}
export interface PracticeLog extends PracticeLogInput { id: number; createdAt: string; updatedAt: string }
export interface ProfileInput { displayName: string | null; noteNaming: 'de' | 'intl'; instruments: string[]; electricTrack: boolean; microphone: boolean; dailyMinutes: number; daysPerWeek: number }
export interface Profile extends ProfileInput { reentryStartedAt: string | null }

export interface NoteRow { id: number; body: string; createdAt: string; updatedAt: string }

export interface BackupRow {
  id: number; createdAt: string; reason: 'manual' | 'pre_migration' | 'scheduled' | 'pre_restore';
  schemaVersion: number; contentVersion: string | null; location: string; sizeBytes: number | null;
  /** true, wenn die Sicherung im internen Speicher liegt und heruntergeladen werden kann */
  internal: boolean;
}

export interface StatusInfo {
  sqliteVersion: string;
  schemaVersion: number;
  contentVersion: string;
  contentBuiltAt: string;
  contentUpdated: boolean;
  migratedFrom: number;
  appliedMigrations: string[];
  orphans: Orphan[];
  lastInternalBackupAt: string | null;
  lastFileBackupAt: string | null;
  counts: { objectives: number; lessons: number; modules: number; notes: number };
}

export interface RestoreReport {
  kind: 'sqlite' | 'json';
  schemaVersionBefore: number;
  schemaVersionAfter: number;
  notes: number; attempts: number; sessions: number; mastery: number;
  orphans: Orphan[];
  preRestoreBackup: string;
}

/** Alle Methoden des Workers. Rückgabewerte werden per structured clone übertragen. */
export interface DataApi {
  status(): StatusInfo;
  contentTree(): DisciplineNode[];
  listNotes(): NoteRow[];
  addNote(body: string): number;
  updateNote(id: number, body: string): void;
  deleteNote(id: number): void;
  listBackups(): BackupRow[];
  createInternalBackup(): BackupRow;
  backupFile(id: number): Uint8Array;
  exportDatabase(): Uint8Array;
  recordFileBackup(fileName: string, sizeBytes: number): void;
  exportJson(): string;
  restore(kind: 'sqlite' | 'json', bytes: Uint8Array): RestoreReport;
  close(): void;
  // Etappe 1
  moduleDetail(id: string): ModuleDetail | null;
  lessonDetail(id: string): LessonDetail | null;
  objectiveDetail(id: string): ObjectiveDetail | null;
  glossary(): GlossaryEntry[];
  glossaryTerm(id: string): GlossaryDetail | null;
  references(): ReferenceEntry[];
  search(q: string): SearchHit[];
  toggleBookmark(type: BookmarkType, id: string, label: string | null): boolean;
  listBookmarks(): Bookmark[];
  targetNotes(t: NoteTarget): TargetNote[];
  allTargetNotes(): (TargetNote & { targetTitle: string })[];
  addTargetNote(t: NoteTarget, body: string): number;
  updateTargetNote(id: number, body: string): void;
  deleteTargetNote(id: number): void;
  listPracticeLogs(): PracticeLog[];
  practiceMinutesByDay(since: string): { date: string; minutes: number }[];
  addPracticeLog(input: PracticeLogInput): number;
  updatePracticeLog(id: number, input: PracticeLogInput): void;
  deletePracticeLog(id: number): void;
  getProfile(): Profile;
  updateProfile(p: ProfileInput): void;
  recordLessonOpened(lessonId: string): void;
  recentLessons(): { id: string; title: string; openedAt: string }[];
  // Etappe 2
  exerciseDef(id: string): ExerciseDef | null;
  exercisesForObjective(objectiveId: string): ExerciseDef[];
  recordAttempt(input: AttemptInput): AttemptOutcome;
  playState(exerciseId: string): PlayState;
  recordPlayRun(input: PlayRunInput): PlayRunOutcome;
  diagnosticBlocks(): DiagnosticBlockInfo[];
  saveDiagnosticBlock(state: BlockState): void;
  overrideMastery(objectiveId: string, status: MasteryStatus): void;
  masteryOverview(stage?: number): MasteryRow[];
  todayPlan(): SessionPlan;
  markPlanEntry(sessionId: number, key: string, done: boolean): void;
  endSession(sessionId: number): void;
  // Etappe 4
  recommendations(): Recommendation[];
  weeklyReview(): WeeklyReview;
  milestones(): MilestoneInfo[];
  recordMilestone(input: { id: string; met: boolean[]; notes: string }): { passed: boolean };
  // Etappe 5
  listRepertoire(): RepertoireItem[];
  saveRepertoire(id: number | null, input: RepertoireInput): number;
  markPlayed(id: number, bpm: number | null): void;
  deleteRepertoire(id: number): string[];
  listRecordings(ownerType: 'repertoire' | 'composition', ownerId: number): RecordingRow[];
  addRecording(ownerType: 'repertoire' | 'composition', ownerId: number, blobRef: string, durationS: number | null): number;
  deleteRecording(id: number): string | null;
  objectiveChoices(): { id: string; text: string; lesson: string }[];
  listCompositions(): CompositionRow[];
  getComposition(id: number): (CompositionRow & { history: CompositionVersion[] }) | null;
  createComposition(meta: CompositionMeta, content: CompositionContent | null, analysis: CompositionAnalysis | null): number;
  updateCompositionMeta(id: number, meta: CompositionMeta): void;
  saveCompositionVersion(id: number, content: CompositionContent, analysis: CompositionAnalysis | null): number;
  deleteComposition(id: number): string[];
}

export type Method = keyof DataApi;

/** Welche Datenbereiche eine schreibende Methode verändert (für die Invalidierung des Abfrage-Caches, Architektur 11). */
export const WRITES: Partial<Record<Method, string[]>> = {
  recordMilestone: ['milestone', 'learning'],
  saveRepertoire: ['repertoire'],
  markPlayed: ['repertoire'],
  deleteRepertoire: ['repertoire', 'recordings'],
  addRecording: ['recordings', 'repertoire'],
  deleteRecording: ['recordings', 'repertoire'],
  createComposition: ['compositions'],
  updateCompositionMeta: ['compositions'],
  saveCompositionVersion: ['compositions'],
  deleteComposition: ['compositions', 'recordings'],
  addNote: ['notes', 'status'],
  updateNote: ['notes'],
  deleteNote: ['notes', 'status'],
  createInternalBackup: ['backups', 'status'],
  recordFileBackup: ['backups', 'status'],
  restore: ['*'],
  toggleBookmark: ['bookmarks', 'library'],
  addTargetNote: ['notes', 'status'],
  updateTargetNote: ['notes'],
  deleteTargetNote: ['notes', 'status'],
  addPracticeLog: ['journal'],
  updatePracticeLog: ['journal'],
  deletePracticeLog: ['journal'],
  updateProfile: ['profile'],
  recordLessonOpened: ['history'],
  recordAttempt: ['learning', 'plan'],
  recordPlayRun: ['learning', 'plan'],
  saveDiagnosticBlock: ['learning', 'diagnostic', 'plan'],
  overrideMastery: ['learning', 'plan'],
  markPlanEntry: ['plan'],
  endSession: ['plan'],
};

export type Request = { id: number; method: Method; args: unknown[] };
export type Response =
  | { id: number; ok: true; result: unknown }
  | { id: number; ok: false; error: string };
export type WorkerEvent =
  | { type: 'ready'; status: StatusInfo }
  | { type: 'fatal'; message: string; code: 'no-opfs' | 'content-missing' | 'migration-failed' | 'unknown' }
  | { type: 'closed' };

export type { Recommendation, WeeklyReview, MilestoneInfo };
