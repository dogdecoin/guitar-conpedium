// Spielziele: Tempo-Leiter, Pflegeplan und Rotation (Rahmenwerk 6.3).
export interface PlayProgress {
  objectiveId: string;
  startBpm: number;
  currentBpm: number;
  targetBpm: number;
  cleanRuns: number;
  targetReachedDays: number;
  inRotation: boolean;
  maintenanceDueAt: string | null;
  maintenanceStep: number;
  lastPracticedAt: string | null;
  /** Tag (JJJJ-MM-TT), an dem das Zieltempo zuletzt gezählt wurde */
  lastTargetDay?: string | null;
}

export interface LadderParams { stepPercent: number; cleanRuns: number; reentryFactor: number; reentryAfterDays: number }
export const DEFAULT_LADDER: LadderParams = { stepPercent: 5, cleanRuns: 3, reentryFactor: 0.8, reentryAfterDays: 14 };
const MAINTENANCE_DAYS = [7, 21, 60];

export function newPlayProgress(objectiveId: string, startBpm: number, targetBpm: number): PlayProgress {
  return { objectiveId, startBpm, currentBpm: startBpm, targetBpm, cleanRuns: 0, targetReachedDays: 0, inRotation: true,
    maintenanceDueAt: null, maintenanceStep: 0, lastPracticedAt: null, lastTargetDay: null };
}

/** Vor einer Sitzung: nach langer Pause mit 80 % des letzten Tempos einsteigen. */
export function sessionStartBpm(p: PlayProgress, now: Date, l: LadderParams = DEFAULT_LADDER): number {
  if (!p.lastPracticedAt) return p.currentBpm;
  const idle = (now.getTime() - new Date(p.lastPracticedAt).getTime()) / 86400000;
  return idle > l.reentryAfterDays ? Math.max(p.startBpm, Math.round(p.currentBpm * l.reentryFactor)) : p.currentBpm;
}

export interface RunOutcome { next: PlayProgress; message: string; mastered: boolean }

/** Einen Durchgang eintragen (sauber oder nicht) und die Leiter fortschreiben. */
export function recordRun(p: PlayProgress, bpm: number, clean: boolean, now: Date, l: LadderParams = DEFAULT_LADDER): RunOutcome {
  const today = now.toISOString().slice(0, 10);
  const n: PlayProgress = { ...p, currentBpm: bpm, lastPracticedAt: now.toISOString() };
  if (!clean) {
    n.cleanRuns = 0;
    if (!p.inRotation) { // Pflege fehlgeschlagen: zurück in die Rotation
      n.inRotation = true; n.maintenanceDueAt = null; n.maintenanceStep = 0;
      return { next: n, message: 'Pflegedurchgang nicht sauber. Das Ziel kommt zurück in die Rotation.', mastered: false };
    }
    return { next: n, message: `Nicht sauber. Weiter bei ${bpm} bpm; Zähler zurückgesetzt.`, mastered: false };
  }
  n.cleanRuns = p.cleanRuns + 1;
  if (n.cleanRuns < l.cleanRuns) {
    return { next: n, message: `${n.cleanRuns} von ${l.cleanRuns} sauberen Durchgängen bei ${bpm} bpm.`, mastered: false };
  }
  // Stufe geschafft
  n.cleanRuns = 0;
  if (bpm >= p.targetBpm) {
    if (p.lastTargetDay !== today) { n.targetReachedDays = p.targetReachedDays + 1; n.lastTargetDay = today; }
    if (!p.inRotation) {
      const step = Math.min(p.maintenanceStep + 1, MAINTENANCE_DAYS.length - 1);
      n.maintenanceStep = step;
      n.maintenanceDueAt = addDays(now, MAINTENANCE_DAYS[step]);
      return { next: n, message: `Pflege bestanden. Nächste Wiedervorlage in ${MAINTENANCE_DAYS[step]} Tagen.`, mastered: true };
    }
    if (n.targetReachedDays >= 2) {
      n.inRotation = false; n.maintenanceStep = 0; n.maintenanceDueAt = addDays(now, MAINTENANCE_DAYS[0]);
      return { next: n, message: `Zieltempo an ${n.targetReachedDays} Tagen erreicht. Das Ziel wechselt in die Pflege (Wiedervorlage in 7 Tagen).`, mastered: true };
    }
    return { next: n, message: `Zieltempo ${p.targetBpm} bpm heute erreicht. Für die Beherrschung noch an einem weiteren Tag.`, mastered: false };
  }
  const up = Math.min(p.targetBpm, Math.max(bpm + 1, Math.round(bpm * (1 + l.stepPercent / 100))));
  n.currentBpm = up;
  return { next: n, message: `${l.cleanRuns} saubere Durchgänge. Nächste Stufe: ${up} bpm.`, mastered: false };
}

/** Welche Spielziele heute dran sind: fällige Pflege zuerst, dann am längsten nicht geübte aus der Rotation. */
export function pickPlayObjectives(all: PlayProgress[], now: Date, count: number): PlayProgress[] {
  const due = all.filter((p) => !p.inRotation && p.maintenanceDueAt && p.maintenanceDueAt <= now.toISOString());
  const rot = all.filter((p) => p.inRotation).sort((a, b) => (a.lastPracticedAt ?? '').localeCompare(b.lastPracticedAt ?? ''));
  return [...due, ...rot].slice(0, count);
}

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000).toISOString();
