// Eine Aufgabe mit Antwort und sofortiger Rückmeldung (DESIGN_SYSTEM 5.3, Rahmenwerk 5).
// Reine Darstellung: bewertet mit der Engine und meldet das Ergebnis; Speichern übernimmt die aufrufende Seite.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Grade, Item, Naming, Pos, Response, Sound } from '../engine/types.ts';
import { grade, DEFAULT_RHYTHM_TOLERANCE, type RhythmTolerance } from '../engine/grading.ts';
import { Fretboard, type FretPick } from '../music-ui/Fretboard.tsx';
import { ChordDiagram } from '../music-ui/ChordDiagram.tsx';
import { Staff } from '../music-ui/Staff.tsx';
import { RhythmStaff } from '../music-ui/RhythmStaff.tsx';
import { voicingLayout } from '../music-ui/theory.ts';
import { useLivePitch, useMicEnabled, micSupported } from '../audio/mic.tsx';
import { stableMidi } from '../engine/pitch.ts';
import { matchPosition } from '../engine/micanswer.ts';
import { Button, TextField } from '../ui/index.tsx';
import { playSound, scheduleClicks, perfToAudioTime, rhythmLatencyMs, type Playback } from '../audio/audio.ts';
import s from './exercise.module.css';

export interface ExerciseProps {
  item: Item;
  naming: Naming;
  /** z. B. „Aufgabe 3 von 8" */
  counter?: string;
  heading?: string;
  rubric?: { title: string; criteria: string[] } | null;
  rhythm?: RhythmTolerance;
  /** Nach einem Fehler fragen „Kanntest du das?" (Einstufung) */
  askRecognition?: boolean;
  onGraded: (g: Grade, info: { responseMs: number; response: Response; recognized?: boolean }) => void;
  onNext: () => void;
  nextLabel?: string;
}

export function Exercise(p: ExerciseProps) {
  const { item, naming } = p;
  // Zustand gehört zur jeweiligen Aufgabe: bei einer neuen Aufgabe gilt er automatisch als leer (kein Zurücksetzen per Effekt).
  const [resultFor, setResultFor] = useState<{ item: Item; g: Grade; response: Response } | null>(null);
  const result = resultFor?.item === item ? resultFor : null;
  const [recognizedFor, setRecognizedFor] = useState<{ item: Item; yes: boolean } | null>(null);
  const recognized = recognizedFor?.item === item ? recognizedFor.yes : undefined;
  const shown = useRef<{ item: Item; at: number } | null>(null);
  if (shown.current?.item !== item) shown.current = { item, at: performance.now() };
  const answeredMs = useRef(0);
  const nextRef = useRef<HTMLDivElement>(null);

  const needsRecognition = !!(p.askRecognition && result && result.g.result !== 'correct');
  const submit = (response: Response) => {
    if (result) return;
    const g = grade(item, response, { naming, rhythm: p.rhythm ?? { ...DEFAULT_RHYTHM_TOLERANCE, latencyMs: rhythmLatencyMs() } });
    const responseMs = performance.now() - (shown.current?.at ?? performance.now());
    answeredMs.current = responseMs;
    setResultFor({ item, g, response });
    if (!(p.askRecognition && g.result !== 'correct')) p.onGraded(g, { responseMs, response });
  };
  const answerRecognition = (yes: boolean) => {
    if (!result) return;
    setRecognizedFor({ item, yes });
    p.onGraded(result.g, { responseMs: answeredMs.current, response: result.response, recognized: yes });
  };
  const canGoOn = !!result && (!needsRecognition || recognized !== undefined);

  useEffect(() => { if (canGoOn) nextRef.current?.querySelector('button')?.focus(); }, [canGoOn]);

  const fretAnswer = item.answer.kind === 'fret' ? item.answer : null;
  const [picksFor, setPicksFor] = useState<{ item: Item; picks: Pos[] }>({ item, picks: [] });
  const picks = picksFor.item === item ? picksFor.picks : [];
  const togglePick = (pos: Pos) => {
    if (result) return;
    const next = picks.some((x) => x.string === pos.string && x.fret === pos.fret) ? picks.filter((x) => !(x.string === pos.string && x.fret === pos.fret))
      : fretAnswer?.mode === 'any' ? [pos] : [...picks, pos];
    setPicksFor({ item, picks: next });
  };
  const fretPicks: FretPick[] = useMemo(() => {
    if (!fretAnswer) return [];
    if (!result) return picks.map((x) => ({ ...x, state: 'selected' as const }));
    const key = (x: Pos) => `${x.string}:${x.fret}`;
    const t = new Set(fretAnswer.targets.map(key));
    const chosen = new Set(picks.map(key));
    return [
      ...picks.map((x) => ({ ...x, state: t.has(key(x)) ? 'right' as const : 'wrong' as const })),
      ...(fretAnswer.mode === 'all' || !picks.some((x) => t.has(key(x))) ? fretAnswer.targets.filter((x) => !chosen.has(key(x))).map((x) => ({ ...x, state: 'missed' as const })) : []),
    ];
  }, [fretAnswer, picks, result]);

  return (
    <section className={s.exercise} aria-live="polite">
      {(p.heading || p.counter) && (
        <header className={s.head}><span className={s.heading}>{p.heading}</span><span className={s.counter}>{p.counter}</span></header>
      )}
      <PromptView item={item} naming={naming} fret={fretAnswer && item.prompt.kind === 'fretboard' ? { picks: fretPicks, onPick: result ? undefined : togglePick } : null} />
      {!result && <AnswerView item={item} picks={picks} fretPicks={fretPicks} onPick={togglePick} onSubmit={submit} rubric={p.rubric} />}
      {result && fretAnswer && item.prompt.kind !== 'fretboard' && (
        <Fretboard marks={[]} picks={fretPicks} from={fretAnswer.from} to={fretAnswer.to} title="Deine Auswahl und die Lösung" />
      )}
      {result && (
        <Feedback item={item} g={result.g} response={result.response}>
          {needsRecognition && (
            <div className={s.recognition} role="group" aria-label="Kanntest du das?">
              <p>Kanntest du das, bevor du die Lösung gesehen hast?</p>
              <div className={s.row}>
                <Button variant={recognized === true ? 'primary' : 'secondary'} onClick={() => answerRecognition(true)} disabled={recognized !== undefined}>Ja, kannte ich</Button>
                <Button variant={recognized === false ? 'primary' : 'secondary'} onClick={() => answerRecognition(false)} disabled={recognized !== undefined}>Nein</Button>
              </div>
            </div>
          )}
          <div className={s.next} ref={nextRef}>
            <Button variant="primary" onClick={p.onNext} disabled={!canGoOn}>{p.nextLabel ?? 'Weiter'}</Button>
          </div>
        </Feedback>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Aufgabe

function PromptView({ item, naming, fret }: { item: Item; naming: Naming; fret: { picks: FretPick[]; onPick?: (p: Pos) => void } | null }) {
  const pr = item.prompt;
  switch (pr.kind) {
    case 'text': return <p className={s.question}>{pr.text}</p>;
    case 'staff': return <><p className={s.question}>{pr.text}</p><Staff source={pr.notation} time="frei" clef={pr.clef ?? 'violin-8'} /></>;
    case 'fretboard': return (
      <>
        <p className={s.question}>{pr.text}</p>
        <Fretboard marks={pr.marks.map((m) => ({ ...m, label: '', role: 'root' }))} from={pr.from} to={pr.to} title="Griffbrett mit markierter Stelle"
          onPick={fret?.onPick} picks={fret?.picks} />
      </>
    );
    case 'diagram': {
      const layout = voicingLayout(pr.voicing, pr.root, naming);
      return <><p className={s.question}>{pr.text}</p>{layout ? <div className={s.diagram}><ChordDiagram layout={{ ...layout, title: '', names: layout.names.map(() => null) }} /></div> : <p>Griffbild nicht verfügbar.</p>}</>;
    }
    case 'audio': return <><p className={s.question}>{pr.text}</p><Player sound={pr.sound} context={pr.context} key={item.seed + item.generator} /></>;
    case 'rhythm': return <><p className={s.question}>{pr.text}</p><RhythmStaff bars={pr.bars} meter={pr.meter} caption={`${pr.bpm} Viertel pro Minute`} /></>;
    case 'play': return (
      <>
        <p className={s.question}>{pr.text}</p>
        <ul className={s.detail}>{pr.detail.map((d) => <li key={d}>{d}</li>)}</ul>
      </>
    );
  }
}

function Player({ sound, context }: { sound: Sound; context?: Sound }) {
  const pb = useRef<Playback | null>(null);
  const [playing, setPlaying] = useState(false);
  const play = async (withContext: boolean) => {
    pb.current?.stop();
    setPlaying(true);
    if (withContext && context) { pb.current = playSound(context); await pb.current.done; }
    pb.current = playSound(sound);
    await pb.current.done;
    setPlaying(false);
  };
  useEffect(() => { void play(true); return () => pb.current?.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={s.row}>
      <Button onClick={() => play(true)} aria-label="Abspielen">{playing ? '♪ spielt …' : '▶ Abspielen'}</Button>
      {context && <Button variant="text" onClick={() => play(false)}>Nur den Ton</Button>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Antwort

function AnswerView({ item, picks, fretPicks, onPick, onSubmit, rubric }: {
  item: Item; picks: Pos[]; fretPicks: FretPick[]; onPick: (p: Pos) => void; onSubmit: (r: Response) => void; rubric?: { title: string; criteria: string[] } | null;
}) {
  const a = item.answer;
  switch (a.kind) {
    case 'choice': return <Choice options={a.options} onPick={(i) => onSubmit({ kind: 'choice', index: i })} />;
    case 'notes': return <TextAnswer label="Töne" hint="Tonnamen mit Leerzeichen trennen, z. B. C E G H. Deutsch (B, H, Fis) oder international (Bb, B, F#)." onSubmit={(t) => onSubmit({ kind: 'text', text: t })} />;
    case 'text': return <TextAnswer label="Antwort" onSubmit={(t) => onSubmit({ kind: 'text', text: t })} />;
    case 'chord': return <TextAnswer label="Akkordsymbol" hint="z. B. Fism7, Bmaj7, G7, Hø7 oder Hm7b5" onSubmit={(t) => onSubmit({ kind: 'text', text: t })} />;
    case 'fret': return (
      <div className={s.answer}>
        {item.prompt.kind !== 'fretboard' && <Fretboard marks={[]} from={a.from} to={a.to} title="Griffbrett zum Antworten" onPick={onPick} picks={fretPicks} />}
        <p className={s.hint}>{a.mode === 'any' ? 'Tippe eine passende Stelle an.' : 'Tippe alle passenden Stellen an; ein zweites Tippen nimmt die Markierung zurück.'}</p>
        <Button variant="primary" disabled={!picks.length} onClick={() => onSubmit({ kind: 'fret', picks })}>Prüfen</Button>
        {a.mode === 'any' && <MicFretAnswer targets={a.targets} from={a.from} to={a.to} onSubmit={(p) => onSubmit({ kind: 'fret', picks: [p] })} />}
      </div>
    );
    case 'sequence': return <SequenceAnswer options={a.options} length={a.free ? null : a.expected.length} onSubmit={(v) => onSubmit({ kind: 'sequence', values: v })} />;
    case 'rhythm': return <RhythmAnswer bpm={a.bpm} countIn={a.countInBeats} onsets={a.onsets} beatUnit={item.prompt.kind === 'rhythm' ? item.prompt.beatUnit : 1}
      metronome={item.prompt.kind === 'rhythm' ? item.prompt.metronome : true} onSubmit={(t) => onSubmit({ kind: 'rhythm', tapsMs: t })} />;
    case 'self': return <SelfAnswer rubric={rubric} onSubmit={(r) => onSubmit({ kind: 'self', result: r })} />;
  }
}

/** Antwort durch Vorspielen (Roadmap 5.5): nur bei eingeschaltetem Mikrofon; ein stabil erkannter Ton wird einer Griffstelle zugeordnet. */
function MicFretAnswer({ targets, from, to, onSubmit }: { targets: Pos[]; from: number; to: number; onSubmit: (p: Pos) => void }) {
  const enabled = useMicEnabled();
  const [on, setOn] = useState(false);
  const { pitch, error } = useLivePitch(on);
  const hist = useRef<number[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!on) { hist.current = []; return; }
    if (pitch.midi === null) return;
    hist.current = [...hist.current.slice(-9), pitch.midi];
    const m = stableMidi(hist.current, 6);
    if (m === null) return;
    const pos = matchPosition(m, targets, from, to);
    setOn(false);
    if (pos) onSubmit(pos); else setMsg('Dieser Ton liegt außerhalb des gezeigten Griffbretts. Versuche es noch einmal.');
  }, [pitch, on, targets, from, to, onSubmit]);
  if (!enabled || !micSupported()) return null;
  return (
    <div className={s.row}>
      <Button onClick={() => { setMsg(null); setOn(!on); }}>{on ? 'Zuhören beenden' : 'Vorspielen (Mikrofon)'}</Button>
      {on && <span className={s.hint} role="status">Spiele den Ton einzeln und lass ihn klingen …</span>}
      {(error || msg) && <span className={s.hint} role="alert">{error ?? msg}</span>}
    </div>
  );
}

function Choice({ options, onPick }: { options: string[]; onPick: (i: number) => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) { e.preventDefault(); onPick(n - 1); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [options, onPick]);
  return (
    <ol className={s.choices}>
      {options.map((o, i) => (
        <li key={o}><button type="button" className={s.choice} onClick={() => onPick(i)}>
          <span className={s.choiceKey}>({String.fromCharCode(97 + i)})</span><span>{o}</span><kbd className={s.kbd}>{i + 1}</kbd>
        </button></li>
      ))}
    </ol>
  );
}

function TextAnswer({ label, hint, onSubmit }: { label: string; hint?: string; onSubmit: (t: string) => void }) {
  const [v, setV] = useState('');
  return (
    <form className={s.answer} onSubmit={(e) => { e.preventDefault(); if (v.trim()) onSubmit(v); }}>
      <TextField label={label} hint={hint} value={v} onChange={(e) => setV(e.target.value)} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} />
      <Button type="submit" variant="primary" disabled={!v.trim()}>Prüfen</Button>
    </form>
  );
}

function SequenceAnswer({ options, length, onSubmit }: { options: string[]; length: number | null; onSubmit: (v: string[]) => void }) {
  const [seq, setSeq] = useState<string[]>([]);
  const full = length !== null && seq.length >= length;
  return (
    <div className={s.answer}>
      <p className={s.sequence} aria-live="polite">{seq.length ? seq.join(' – ') : <span className={s.hint}>Wähle die Folge der Reihe nach.</span>}
        {length !== null && <span className={s.counter}> ({seq.length} von {length})</span>}</p>
      <div className={s.row}>{options.map((o) => <Button key={o} disabled={full} onClick={() => setSeq([...seq, o])}>{o}</Button>)}</div>
      <div className={s.row}>
        <Button variant="text" disabled={!seq.length} onClick={() => setSeq(seq.slice(0, -1))}>Letztes entfernen</Button>
        <Button variant="primary" disabled={length !== null ? !full : !seq.length} onClick={() => onSubmit(seq)}>Prüfen</Button>
      </div>
    </div>
  );
}

function RhythmAnswer({ bpm, countIn, onsets, beatUnit, metronome, onSubmit }: { bpm: number; countIn: number; onsets: number[]; beatUnit: number; metronome: boolean; onSubmit: (tapsMs: number[]) => void }) {
  const [phase, setPhase] = useState<'idle' | 'countin' | 'tap'>('idle');
  const [beatNo, setBeatNo] = useState(0);
  const taps = useRef<number[]>([]);
  const t0 = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopper = useRef<{ stop(): void } | null>(null);
  const q = 60 / bpm; // Sekunden je Viertel
  const end = countIn + Math.max(...onsets) + 2 * beatUnit;

  const start = () => {
    taps.current = [];
    const clickTimes: number[] = [], accents: boolean[] = [];
    const last = metronome ? end - beatUnit : countIn - beatUnit;
    for (let t = 0; t <= last + 1e-6; t += beatUnit) { clickTimes.push(t * q); accents.push(Math.abs(t % countIn) < 1e-6); }
    const sc = scheduleClicks(clickTimes, accents);
    stopper.current = sc;
    t0.current = sc.t0;
    setPhase('countin');
    const now = perfToAudioTime(performance.now());
    clickTimes.forEach((ct, i) => timers.current.push(setTimeout(() => setBeatNo(i + 1), (sc.t0 + ct - now) * 1000)));
    timers.current.push(setTimeout(() => setPhase('tap'), (sc.t0 + countIn * q - now) * 1000 - 150));
    timers.current.push(setTimeout(() => { setPhase('idle'); onSubmit(taps.current); }, (sc.t0 + end * q - now) * 1000));
  };
  useEffect(() => () => { timers.current.forEach(clearTimeout); stopper.current?.stop(); }, []);

  const tap = (perf: number) => {
    if (phase === 'idle') return;
    taps.current.push((perfToAudioTime(perf) - t0.current) * 1000);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.code === 'Space' && phase !== 'idle') { e.preventDefault(); tap(e.timeStamp || performance.now()); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
  return (
    <div className={s.answer}>
      {phase === 'idle' ? <Button variant="primary" onClick={start}>Vorzählen und starten</Button> : (
        <button type="button" className={s.tapPad} onPointerDown={(e) => tap(e.timeStamp || performance.now())} aria-label="Tippfläche">
          <span className={s.beatDot} data-on={beatNo % 2 === 1} aria-hidden="true" />
          {phase === 'countin' ? `Vorzählen … ${Math.min(beatNo, Math.round(countIn / beatUnit))}` : 'Tippen (Leertaste oder hier)'}
        </button>
      )}
      <p className={s.hint}>Ein Takt wird vorgezählt. Tippe jeden Notenanfang; übergebundene Noten nicht neu.</p>
    </div>
  );
}

function SelfAnswer({ rubric, onSubmit }: { rubric?: { title: string; criteria: string[] } | null; onSubmit: (r: 'correct' | 'partial' | 'wrong') => void }) {
  const [checked, setChecked] = useState<boolean[]>(() => (rubric?.criteria ?? []).map(() => false));
  const all = checked.length > 0 && checked.every(Boolean);
  const some = checked.some(Boolean);
  return (
    <div className={s.answer}>
      {rubric && (
        <fieldset className={s.rubric}>
          <legend>{rubric.title}</legend>
          {rubric.criteria.map((c, i) => (
            <label key={c} className={s.criterion}><input type="checkbox" checked={checked[i]} onChange={(e) => setChecked(checked.map((x, k) => (k === i ? e.target.checked : x)))} /> {c}</label>
          ))}
        </fieldset>
      )}
      <div className={s.row}>
        <Button variant={rubric && all ? 'primary' : 'secondary'} onClick={() => onSubmit('correct')}>Gelungen</Button>
        <Button variant={rubric && some && !all ? 'primary' : 'secondary'} onClick={() => onSubmit('partial')}>Teilweise</Button>
        <Button onClick={() => onSubmit('wrong')}>Nicht gelungen</Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Rückmeldung

function Feedback({ item, g, children }: { item: Item; g: Grade; response: Response; children: ReactNode }) {
  const mark = g.result === 'correct' ? '✓' : g.result === 'partial' ? '◐' : '✗';
  const word = g.result === 'correct' ? 'Richtig.' : g.result === 'partial' ? 'Teilweise.' : 'Nicht ganz.';
  const cmp = item.compare && g.confusion ? g.confusion : null;
  return (
    <div className={s.feedback} data-result={g.result} role="status">
      <p className={s.verdict}><span className={s.mark} aria-hidden="true">{mark}</span> <strong>{word}</strong> {g.feedback.replace(/^Richtig: /, '')}</p>
      {item.explanation && <p className={s.explanation}>{item.explanation}</p>}
      {g.deviationsMs && <Deviations d={g.deviationsMs} />}
      {cmp && item.compare && (
        <div className={s.row}>
          <Button onClick={() => playSound(item.compare![cmp[0]])}>Richtig: {item.answer.kind === 'choice' ? item.answer.options[item.answer.correct] : cmp[0]} anhören</Button>
          <Button onClick={() => playSound(item.compare![cmp[1]])}>Gewählt: {g.given} anhören</Button>
        </div>
      )}
      {children}
    </div>
  );
}

/** Abweichungen je Einsatz als ruhige Punktreihe: Mitte = genau, oben = zu früh, unten = zu spät. */
function Deviations({ d }: { d: (number | null)[] }) {
  const w = Math.max(200, d.length * 28), h = 90, mid = h / 2, scale = 40 / 150;
  return (
    <figure className={s.devFig}>
      <svg viewBox={`0 0 ${w} ${h}`} className={s.dev} role="img" aria-label={`Abweichungen in Millisekunden: ${d.map((x) => (x === null ? 'verpasst' : `${x > 0 ? '+' : ''}${x}`)).join(', ')}`}>
        <line x1={0} x2={w} y1={mid} y2={mid} className={s.devAxis} />
        <text x={2} y={12} className={s.devLabel}>früh</text><text x={2} y={h - 4} className={s.devLabel}>spät</text>
        {d.map((x, i) => {
          const cx = 40 + i * ((w - 50) / Math.max(1, d.length - 1));
          if (x === null) return <text key={i} x={cx} y={mid + 4} className={s.devMiss}>×</text>;
          const cy = mid + Math.max(-40, Math.min(40, x * scale));
          return <g key={i}><line x1={cx} x2={cx} y1={mid} y2={cy} className={s.devStem} /><circle cx={cx} cy={cy} r={3.5} className={s.devDot} /></g>;
        })}
      </svg>
      <figcaption className={s.hint}>Jeder Punkt ist ein Notenanfang; Kreuz = nicht getippt.</figcaption>
    </figure>
  );
}
