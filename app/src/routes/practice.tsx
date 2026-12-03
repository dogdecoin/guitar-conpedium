// Übungsrunden mit Speicherung: Aufgaben erzeugen, bewerten (Engine), Versuche speichern (Worker).
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { AttemptOutcome, ExerciseDef, MasteryOutput } from '../data/protocol.ts';
import { Exercise } from '../exercise/Exercise.tsx';
import { PlayPractice } from '../exercise/PlayPractice.tsx';
import { makeItem, roundLength, freshSeed, isPlay } from '../exercise/items.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { Button, Notice } from '../ui/index.tsx';
import type { AttemptContext } from '../data/repo/learning.ts';
import s from './pages.module.css';

const STATUS_WORD: Record<string, string> = { unknown: 'noch nicht begonnen', reactivatable: 'früher gekannt', in_progress: 'in Arbeit', mastered: 'gemeistert', endangered: 'zu wiederholen' };

export interface RoundResult { correct: number; total: number; mastery: MasteryOutput | null }

/** Eine Runde einer Übung; meldet sich am Ende mit dem Ergebnis. */
export function PracticeRound({ exerciseId, context, sessionId, count, onDone, heading, paramsOverride }: {
  exerciseId: string; context: AttemptContext; sessionId: number | null; count?: number; heading?: string; onDone?: (r: RoundResult) => void;
  /** z. B. Unterscheidungsübung: nur zwei Kategorien */
  paramsOverride?: Record<string, unknown>;
}) {
  const def = useQuery([], 'exerciseDef', exerciseId);
  if (def.error) return <p role="alert">{def.error.message}</p>;
  if (def.data === undefined) return <p className={s.muted} role="status">Wird geladen …</p>;
  if (def.data === null) return <p role="alert">Übung {exerciseId} gibt es nicht.</p>;
  return isPlay(def.data)
    ? <PlayRound def={def.data} sessionId={sessionId} onDone={onDone} />
    : <QuizRound def={paramsOverride ? { ...def.data, params: { ...def.data.params, ...paramsOverride } } : def.data} context={context} sessionId={sessionId} count={count} onDone={onDone} heading={heading} />;
}

function QuizRound({ def, context, sessionId, count, onDone, heading }: { def: ExerciseDef; context: AttemptContext; sessionId: number | null; count?: number; heading?: string; onDone?: (r: RoundResult) => void }) {
  const client = useClient();
  const naming = useNaming();
  const total = roundLength(def, count);
  const base = useRef(freshSeed());
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [last, setLast] = useState<AttemptOutcome | null>(null);
  const [error, setError] = useState<string>();
  const seed = (base.current + round * 1009 + i * 7919) >>> 0;
  const item = useMemo(() => makeItem(def, seed, i, naming), [def, seed, i, naming]);
  const finished = i >= total;

  if (finished) {
    const m = last?.mastery ?? null;
    return (
      <div className={s.roundEnd}>
        <p><strong>{correct} von {total}</strong> richtig.</p>
        {m && <p>Lernziel: {STATUS_WORD[m.status]}{m.reason ? `; ${m.reason}` : ''}.</p>}
        {last?.nextReview && <p className={s.muted}>Nächste Wiederholung: {new Date(last.nextReview).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>}
        <div className={s.actionsRow}>
          <Button onClick={() => { base.current = freshSeed(); setRound(round + 1); setI(0); setCorrect(0); }}>Noch eine Runde</Button>
          {onDone && <Button variant="primary" onClick={() => onDone({ correct, total, mastery: m })}>Abschließen</Button>}
        </div>
      </div>
    );
  }
  const q = !def.generator && def.questions.length ? def.questions[i % def.questions.length] : null;
  return (
    <>
      {error && <Notice tone="warn" role="alert"><p>Der Versuch wurde nicht gespeichert: {error}</p></Notice>}
      <Exercise item={item} naming={naming} heading={heading ?? def.title} counter={total > 1 ? `${i + 1} von ${total}` : undefined}
        rubric={def.rubric} nextLabel={i + 1 >= total ? 'Auswerten' : 'Weiter'}
        onGraded={async (g, info) => {
          if (g.result === 'correct') setCorrect((c) => c + 1);
          try {
            const out = await client.call('recordAttempt', {
              sessionId, exerciseId: def.id, questionId: q?.id ?? null, item, expected: g.expected, given: g.given,
              correct: item.answer.kind === 'self' ? (g.result === 'correct') : g.result === 'correct', score: g.score,
              responseMs: info.responseMs, attemptNo: 1, context, confusion: g.confusion,
            });
            setLast(out);
          } catch (e) { setError((e as Error).message); }
        }}
        onNext={() => setI(i + 1)} />
    </>
  );
}

function PlayRound({ def, sessionId, onDone }: { def: ExerciseDef; sessionId: number | null; onDone?: (r: RoundResult) => void }) {
  const client = useClient();
  const naming = useNaming();
  const st = useQuery(['learning'], 'playState', def.id);
  const item = useMemo(() => makeItem(def, freshSeed(), 0, naming), [def, naming]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [runs, setRuns] = useState(0);
  const [mastery, setMastery] = useState<MasteryOutput | null>(null);
  if (!st.data) return <p className={s.muted} role="status">Wird geladen …</p>;
  const p = st.data.progress;
  return (
    <>
      <PlayPractice item={item} bpm={runs === 0 ? st.data.sessionBpm : p.currentBpm} targetBpm={p.targetBpm} cleanRuns={p.cleanRuns} cleanNeeded={3}
        rubric={def.rubric} message={msg} busy={busy}
        onRun={async (clean, rubric) => {
          setBusy(true);
          try {
            const out = await client.call('recordPlayRun', { sessionId, exerciseId: def.id, bpm: runs === 0 ? st.data!.sessionBpm : p.currentBpm, clean, rubric });
            setMsg(out.message); setMastery(out.mastery); setRuns(runs + 1);
          } catch (e) { setMsg('Nicht gespeichert: ' + (e as Error).message); } finally { setBusy(false); }
        }} />
      {onDone && <div className={s.actionsRow}><Button variant="primary" disabled={runs === 0} onClick={() => onDone({ correct: 0, total: runs, mastery })}>Abschließen</Button></div>}
    </>
  );
}

/** Kleine Liste der Übungen eines Lernziels mit Links zur Übungsseite. */
export function ExerciseLinks({ exercises }: { exercises: { id: string; title: string; format: string }[] }) {
  return (
    <ul className={s.plainList}>
      {exercises.map((e) => <li key={e.id}><Link to={`/ueben/${e.id}`}>{e.title}</Link></li>)}
    </ul>
  );
}
