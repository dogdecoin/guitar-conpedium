// Einstufung (Rahmenwerk 9): acht Blöcke, einzeln, jederzeit unterbrechbar. Ergebnis in Worten.
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Notice } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { DiagnosticBlockInfo, ExerciseDef } from '../data/protocol.ts';
import { startBlock, nextStep, recordAnswer, abandonBlock, describeBlock, type BlockState } from '../engine/diagnostics.ts';
import { Exercise } from '../exercise/Exercise.tsx';
import { makeItem, freshSeed } from '../exercise/items.ts';
import { useNaming } from '../music-ui/naming.tsx';
import s from './pages.module.css';

const blockStatus = (b: DiagnosticBlockInfo) => (b.finishedAt ? 'abgeschlossen' : b.state ? 'begonnen' : 'offen');

export function Einstufung() {
  const q = useQuery(['diagnostic'], 'diagnosticBlocks');
  useEffect(() => { document.title = 'Einstufung · The Guitar Compendium'; }, []);
  const blocks = q.data ?? [];
  const done = blocks.filter((b) => b.finishedAt).length;
  return (
    <BookLayout running="Einstufung" aside={<><Label as="h2" bare>Wie es abläuft</Label>
      <p>Jeder Block beginnt in der Mitte seiner Leiter und geht nach oben, wenn du sicher bist, sonst nach unten. Nach einem Fehler siehst du die Lösung und wirst gefragt, ob du das kanntest.</p>
      <p>Du kannst jederzeit aufhören; der Stand bleibt gespeichert. Einstufungen lassen sich später auf der Seite <Link to="/stand">Lernstand</Link> von Hand korrigieren.</p></>}>
      <ChapterHead title="Einstufung" subtitle="Wo du stehst" />
      <p className={s.body}>Acht kurze Blöcke ermitteln, was du schon kannst. Die Reihenfolge ist frei; jeder Block dauert etwa 5 bis 10 Minuten. {done > 0 && `${done} von ${blocks.length} Blöcken abgeschlossen.`}</p>
      {q.error && <p role="alert">{q.error.message}</p>}
      <ol className={s.blockList}>
        {blocks.map((b) => (
          <li key={b.id}>
            <Link to={`/einstufung/${b.id}`}>{b.title}</Link> <span className={s.muted}>etwa {b.minutes} min · {blockStatus(b)}</span>
            {b.finishedAt && b.state && <p className={s.blockResult}>{describeBlock(b.state, (id) => b.anchors.find((a) => a.objectiveId === id)?.title ?? id)}</p>}
          </li>
        ))}
      </ol>
    </BookLayout>
  );
}

export function EinstufungBlock() {
  const { block = '' } = useParams();
  const q = useQuery([], 'diagnosticBlocks');
  const b = q.data?.find((x) => x.id === block);
  useEffect(() => { if (b) document.title = `${b.title} · Einstufung · The Guitar Compendium`; }, [b]);
  if (q.data && !b) return <BookLayout running="Einstufung"><p role="alert">Diesen Block gibt es nicht. <Link to="/einstufung">Zur Übersicht</Link></p></BookLayout>;
  if (!b) return <BookLayout running="Einstufung"><p className={s.muted} role="status">Wird geladen …</p></BookLayout>;
  return (
    <BookLayout running={<Link to="/einstufung">Einstufung</Link>}>
      <ChapterHead title={b.title} subtitle="Einstufung" />
      <BlockRunner key={b.id} info={b} />
    </BookLayout>
  );
}

function BlockRunner({ info }: { info: DiagnosticBlockInfo }) {
  const client = useClient();
  const naming = useNaming();
  const [state, setState] = useState<BlockState>(() => (info.state && !info.finishedAt ? info.state : startBlock(info.id, info.kind, info.anchors.map((a) => a.objectiveId))));
  const [error, setError] = useState<string>();
  const [defs, setDefs] = useState<Record<string, ExerciseDef>>({});
  const step = nextStep(state);
  const anchor = step.kind === 'ask' ? info.anchors[step.anchorIndex] : null;
  const def = anchor?.exerciseId ? defs[anchor.exerciseId] : undefined;

  useEffect(() => {
    if (anchor?.exerciseId && !defs[anchor.exerciseId]) {
      client.call('exerciseDef', anchor.exerciseId).then((d) => d && setDefs((x) => ({ ...x, [d.id]: d })), (e: Error) => setError(e.message));
    }
  }, [anchor?.exerciseId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [seed, setSeed] = useState(freshSeed);
  const item = useMemo(() => (def ? makeItem(def, seed, 0, naming) : null), [def, seed, naming]);
  const [pending, setPending] = useState<BlockState | null>(null);

  const save = async (st: BlockState) => {
    try { await client.call('saveDiagnosticBlock', st); } catch (e) { setError((e as Error).message); }
  };

  if (step.kind === 'done' && !pending) {
    return (
      <>
        <Notice title="Block abgeschlossen" tone="ok" role="status">
          <p>{describeBlock(state, (id) => info.anchors.find((a) => a.objectiveId === id)?.title ?? id)}</p>
        </Notice>
        <p className={s.body}>Daraus entstehen Startzustände für deine Lernziele: Was du sicher kannst, wird in den nächsten Wochen nur stichprobenartig wiederholt; was neu ist, kommt nach und nach in den Tagesplan.</p>
        <div className={s.actionsRow}><Link to="/einstufung">Zur Übersicht der Blöcke</Link> <Link to="/">Zum Arbeitstisch</Link></div>
      </>
    );
  }
  if (error) return <p role="alert">{error}</p>;
  if (!anchor?.exerciseId) return <p role="alert">Für diesen Anker fehlt eine Übung.</p>;
  if (!item || !def) return <p className={s.muted} role="status">Wird geladen …</p>;
  const ask = step.kind === 'ask' ? step : null;
  return (
    <>
      <p className={s.muted}>Anker {ask ? ask.anchorIndex + 1 : ''} von {info.anchors.length}: {anchor.title}</p>
      <Exercise item={item} naming={naming} counter={ask ? `Aufgabe ${ask.itemNo} von ${ask.of}` : undefined} heading={def.title} rubric={def.rubric}
        askRecognition={info.kind !== 'play'}
        onGraded={(g, i) => {
          const ok = g.result === 'correct';
          const next = recordAnswer(state, ok, ok ? undefined : i.recognized ?? false);
          setPending(next);
          void client.call('recordAttempt', { sessionId: null, exerciseId: def.id, item, expected: g.expected, given: g.given, correct: ok, score: g.score,
            responseMs: i.responseMs, attemptNo: 1, context: 'diagnostic', confusion: g.confusion }).catch(() => undefined);
          void save(next);
        }}
        onNext={() => { if (pending) { setState(pending); setPending(null); setSeed(freshSeed()); } }} />
      <div className={s.actionsRow}>
        <Link to="/einstufung">Pause (Stand bleibt gespeichert)</Link>
        <Button variant="text" onClick={async () => { const st = abandonBlock(pending ?? state); setPending(null); setState(st); await save(st); }}>Block hier beenden</Button>
      </div>
    </>
  );
}
