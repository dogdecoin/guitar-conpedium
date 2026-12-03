// Übungssitzung nach dem Tagesplan (Rahmenwerk 8): Block für Block, fortsetzbar nach Neuladen.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { SessionPlan } from '../data/protocol.ts';
import type { Entry, PlanBlock } from '../engine/planner.ts';
import { PracticeRound } from './practice.tsx';
import { paragraph } from './parts.tsx';
import s from './pages.module.css';

const key = (b: PlanBlock, i: number) => `${b.kind}:${i}`;

export function Sitzung() {
  const q = useQuery(['plan-reload'], 'todayPlan');
  useEffect(() => { document.title = 'Übungssitzung · The Guitar Compendium'; }, []);
  if (q.error) return <BookLayout running="Übungssitzung"><p role="alert">{q.error.message}</p></BookLayout>;
  if (!q.data) return <BookLayout running="Übungssitzung"><p className={s.muted} role="status">Wird geladen …</p></BookLayout>;
  return <SessionView sp={q.data} />;
}

function SessionView({ sp }: { sp: SessionPlan }) {
  const client = useClient();
  const [done, setDone] = useState(() => new Set(sp.done));
  const [open, setOpen] = useState<string | null>(null);
  const [ended, setEnded] = useState(!!sp.endedAt);
  const all = sp.plan.blocks.flatMap((b) => b.entries.map((_, i) => key(b, i)));
  const remaining = all.filter((k) => !done.has(k)).length;
  const mark = async (k: string, v = true) => {
    setDone((d) => { const n = new Set(d); if (v) n.add(k); else n.delete(k); return n; });
    setOpen(null);
    await client.call('markPlanEntry', sp.sessionId, k, v);
  };
  return (
    <BookLayout running="Übungssitzung" aside={<>
      <Label as="h2" bare>Heute</Label>
      <p>{sp.plan.minutes} Minuten geplant. {remaining === 0 ? 'Alles erledigt.' : `Noch ${remaining} von ${all.length} Schritten.`}</p>
      <p className={s.muted}>Du kannst jederzeit aufhören. Der Stand bleibt für heute erhalten.</p>
    </>}>
      <ChapterHead title="Übungssitzung" subtitle={new Date(sp.startedAt).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })} />
      {sp.plan.blocks.map((b, bi) => (
        <section key={b.kind} aria-labelledby={`blk-${b.kind}`} className={s.planBlock}>
          <Label id={`blk-${b.kind}`}>{bi + 1}. {b.title} <span className={s.planMinutes}>{b.minutes} min</span></Label>
          <ol className={s.planEntries}>
            {b.entries.map((e, i) => {
              const k = key(b, i);
              const isDone = done.has(k);
              return (
                <li key={k} className={isDone ? s.entryDone : undefined}>
                  <div className={s.entryHead}>
                    <span className={s.entryMark} aria-hidden="true">{isDone ? '✓' : '○'}</span>
                    <span className={s.entryLabel}>{entryTitle(e)}</span>
                    {!isDone && open !== k && actionable(e) && <Button variant="text" onClick={() => setOpen(k)}>Beginnen</Button>}
                    {!isDone && !actionable(e) && <Button variant="text" onClick={() => mark(k)}>Erledigt</Button>}
                    {isDone && <Button variant="text" onClick={() => mark(k, false)}>Zurücknehmen</Button>}
                  </div>
                  <p className={s.reason}>{e.reason}</p>
                  {open === k && <EntryRunner e={e} sessionId={sp.sessionId} onDone={() => mark(k)} onCancel={() => setOpen(null)} />}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <Label>Abschluss</Label>
      {ended ? <p>Die Sitzung ist beendet. <Link to="/journal">Ins Übungsjournal eintragen</Link></p> : (
        <div className={s.actionsRow}>
          <Button variant="primary" onClick={async () => { await client.call('endSession', sp.sessionId); setEnded(true); }}>Sitzung beenden</Button>
          <Link to="/journal">Zum Übungsjournal</Link>
        </div>
      )}
    </BookLayout>
  );
}

const actionable = (e: Entry) => e.type !== 'activity';

function entryTitle(e: Entry) {
  if (e.type === 'objective') return <Link to={`/lernziel/${e.objectiveId}`}>{e.label}</Link>;
  if (e.type === 'activity' && e.link) return <Link to={e.link}>{e.label}</Link>;
  if (e.type === 'play') return <>{e.label} <span className="muted">({e.bpm} bpm)</span></>;
  return e.label;
}

function EntryRunner({ e, sessionId, onDone, onCancel }: { e: Entry; sessionId: number; onDone: () => void; onCancel: () => void }) {
  const objectiveId = e.type === 'activity' ? null : e.objectiveId;
  const ex = useQuery([], 'exercisesForObjective', objectiveId ?? '');
  const lesson = useQuery([], 'objectiveDetail', objectiveId ?? '');
  if (e.type === 'review') return <div className={s.runner}><PracticeRound exerciseId={e.exerciseId} context="review" sessionId={sessionId} count={1} onDone={onDone} /></div>;
  if (!ex.data) return <p className={s.muted} role="status">Wird geladen …</p>;
  const list = ex.data;
  const lessonLink = lesson.data ? <p>Zuerst lesen: <Link to={`/lektion/${lesson.data.lessonId}`}>{paragraph(lesson.data.lessonId)} {lesson.data.lessonTitle}</Link></p> : null;
  if (e.type === 'discrimination') {
    const first = list.find((x) => x.generator);
    if (!first) return <div className={s.runner}><p>Für dieses Lernziel gibt es noch keine Übung.</p><Button onClick={onDone}>Erledigt</Button></div>;
    const pair = e.pair;
    const override = first.generator === 'ear_interval' ? { intervals: pair, sets: undefined } : first.generator === 'ear_chord_quality' ? { chordTypes: pair } : undefined;
    return <div className={s.runner}><PracticeRound exerciseId={first.id} context="practice" sessionId={sessionId} paramsOverride={override} heading={e.label} onDone={onDone} /></div>;
  }
  if (!list.length) {
    return (
      <div className={s.runner}>
        {lessonLink}
        <p className={s.muted}>Für dieses Lernziel gibt es noch keine Übung in der App. Arbeite mit der Lektion und markiere den Schritt dann als erledigt.</p>
        <div className={s.actionsRow}><Button variant="primary" onClick={onDone}>Erledigt</Button><Button variant="text" onClick={onCancel}>Schließen</Button></div>
      </div>
    );
  }
  return (
    <div className={s.runner}>
      {e.type === 'objective' && lessonLink}
      <PracticeRound exerciseId={list[0].id} context={e.type === 'objective' ? 'lesson' : 'practice'} sessionId={sessionId} onDone={onDone} />
      <Button variant="text" onClick={onCancel}>Schließen</Button>
    </div>
  );
}
