// Spielübung mit Tempo-Leiter (Rahmenwerk 6.3): Metronom, Rubrik, sauber/nicht sauber.
import { useEffect, useRef, useState } from 'react';
import type { Item } from '../engine/types.ts';
import { Metronome } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import s from './exercise.module.css';

export interface PlayPracticeProps {
  item: Item;
  bpm: number;
  targetBpm: number;
  cleanRuns: number;
  cleanNeeded: number;
  rubric: { title: string; criteria: string[] } | null;
  message: string | null;
  onRun: (clean: boolean, rubric: boolean[]) => void;
  busy?: boolean;
}

export function PlayPractice(p: PlayPracticeProps) {
  const pr = p.item.prompt;
  const met = useRef<Metronome | null>(null);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [checked, setChecked] = useState<boolean[]>(() => (p.rubric?.criteria ?? []).map(() => false));
  useEffect(() => () => met.current?.stop(), []);
  useEffect(() => { if (met.current) met.current.bpm = p.bpm; }, [p.bpm]);
  const toggle = () => {
    if (!met.current) { met.current = new Metronome(p.bpm, 4); met.current.onBeat = (b) => setBeat(b); }
    if (met.current.running) { met.current.stop(); setRunning(false); setBeat(-1); } else { met.current.bpm = p.bpm; met.current.start(); setRunning(true); }
  };
  const allClean = checked.length > 0 && checked.every(Boolean);
  const run = (clean: boolean) => { p.onRun(clean, checked); setChecked(checked.map(() => false)); };
  return (
    <section className={s.exercise}>
      {pr.kind === 'play' && <>
        <p className={s.question}>{pr.text}</p>
        <ul className={s.detail}>{pr.detail.map((d) => <li key={d}>{d}</li>)}</ul>
      </>}
      <p><strong>{p.bpm} bpm</strong> <span className={s.hint}>(Ziel {p.targetBpm} bpm; {p.cleanRuns} von {p.cleanNeeded} sauberen Durchgängen auf dieser Stufe)</span></p>
      <div className={s.row}>
        <Button onClick={toggle} aria-pressed={running}>{running ? 'Metronom anhalten' : 'Metronom starten'}</Button>
        <span className={s.beatDot} data-on={running && beat % 4 === 0} aria-hidden="true" />
      </div>
      {p.rubric && (
        <fieldset className={s.rubric}>
          <legend>{p.rubric.title}: nach dem Durchgang ankreuzen</legend>
          {p.rubric.criteria.map((c, i) => (
            <label key={c} className={s.criterion}><input type="checkbox" checked={checked[i]} onChange={(e) => setChecked(checked.map((x, k) => (k === i ? e.target.checked : x)))} /> {c}</label>
          ))}
        </fieldset>
      )}
      <div className={s.row}>
        <Button variant="primary" disabled={p.busy || (!!p.rubric && !allClean)} onClick={() => run(true)}>Sauberer Durchgang</Button>
        <Button disabled={p.busy} onClick={() => run(false)}>Nicht sauber</Button>
      </div>
      {p.rubric && !allClean && <p className={s.hint}>„Sauber" zählt nur, wenn alle Kriterien erfüllt sind.</p>}
      {p.message && <div className={s.feedback} role="status"><p className={s.verdict}>{p.message}</p></div>}
    </section>
  );
}
