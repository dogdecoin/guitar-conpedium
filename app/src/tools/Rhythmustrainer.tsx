// Rhythmustrainer (Werkzeug 8): Latenzkalibrierung. Die Rhythmusübungen mit Auswertung stehen darunter.
// Ablauf: 4 Klicks Vorzählen, dann 12 Klicks mitklopfen; der Median der Abweichung wird als Latenz übernommen.
import { useEffect, useRef, useState } from 'react';
import { scheduleClicks, perfToAudioTime, rhythmLatencyMs, setRhythmLatencyMs } from '../audio/audio.ts';
import { estimateLatency, type LatencyEstimate } from '../engine/latency.ts';
import { Button } from '../ui/index.tsx';
import s from './tools.module.css';
import e from '../exercise/exercise.module.css';

const BPM = 90, COUNT_IN = 4, TAPS = 12;
const BEAT_MS = 60000 / BPM;

export default function Rhythmustrainer() {
  const [current, setCurrent] = useState(rhythmLatencyMs);
  const [phase, setPhase] = useState<'idle' | 'countin' | 'tap'>('idle');
  const [beatNo, setBeatNo] = useState(0);
  const [result, setResult] = useState<LatencyEstimate | 'zu wenig' | null>(null);
  const taps = useRef<number[]>([]);
  const t0 = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopper = useRef<{ stop(): void } | null>(null);
  useEffect(() => () => { timers.current.forEach(clearTimeout); stopper.current?.stop(); }, []);

  const clicksMs = Array.from({ length: TAPS }, (_, i) => (COUNT_IN + i) * BEAT_MS);
  const start = () => {
    taps.current = []; setResult(null);
    const times = Array.from({ length: COUNT_IN + TAPS }, (_, i) => (i * BEAT_MS) / 1000);
    const sc = scheduleClicks(times, times.map((_, i) => i % 4 === 0));
    stopper.current = sc; t0.current = sc.t0;
    const now = perfToAudioTime(performance.now());
    setPhase('countin');
    times.forEach((t, i) => timers.current.push(setTimeout(() => setBeatNo(i + 1), (sc.t0 + t - now) * 1000)));
    timers.current.push(setTimeout(() => setPhase('tap'), (sc.t0 + times[COUNT_IN] - now) * 1000 - BEAT_MS / 2));
    timers.current.push(setTimeout(() => {
      setPhase('idle');
      setResult(estimateLatency(taps.current, clicksMs, 8) ?? 'zu wenig');
    }, (sc.t0 - now) * 1000 + (COUNT_IN + TAPS) * BEAT_MS + 200));
  };
  const tap = (perf: number) => { if (phase === 'tap') taps.current.push((perfToAudioTime(perf) - t0.current) * 1000); };
  useEffect(() => {
    const h = (ev: KeyboardEvent) => { if (ev.code === 'Space' && phase !== 'idle') { ev.preventDefault(); tap(ev.timeStamp || performance.now()); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });
  const apply = (ms: number) => { setRhythmLatencyMs(ms); setCurrent(ms); };
  const unsteady = typeof result === 'object' && result !== null && result.spreadMs > 40;
  const implausible = typeof result === 'object' && result !== null && (result.latencyMs < -80 || result.latencyMs > 300);

  return (
    <div className={s.panel}>
      <p className={s.info}>Zwischen Tippen und Klang vergeht auf jedem Gerät etwas Zeit (Lautsprecher, Bluetooth-Kopfhörer, Bildschirm). Damit die Rhythmusübungen dir das nicht als Fehler anrechnen, klopfst du hier einmal zu einem gleichmäßigen Klick mit. Wiederhole die Messung, wenn du Kopfhörer oder Gerät wechselst.</p>
      <p className={s.info}>Aktuell abgezogen: <strong>{current} ms</strong>.</p>
      {phase === 'idle' ? (
        <div className={s.row}>
          <Button variant="primary" onClick={start}>Messung starten</Button>
          {current !== 0 && <Button variant="text" onClick={() => apply(0)}>Auf 0 ms zurücksetzen</Button>}
        </div>
      ) : (
        <button type="button" className={e.tapPad} onPointerDown={(ev) => tap(ev.timeStamp || performance.now())} aria-label="Tippfläche">
          <span className={e.beatDot} data-on={beatNo % 2 === 1} aria-hidden="true" />
          {phase === 'countin' ? `Vorzählen … ${Math.min(beatNo, COUNT_IN)}` : `Mitklopfen (Leertaste oder hier) … ${Math.max(0, beatNo - COUNT_IN)} von ${TAPS}`}
        </button>
      )}
      {result === 'zu wenig' && <p className={s.result} data-tone="warn" role="status">Zu wenige Taps nahe am Klick. Klopfe nach dem Vorzählen auf jeden Klick und versuche es noch einmal.</p>}
      {result && result !== 'zu wenig' && (
        <div className={s.result} data-tone={unsteady || implausible ? 'warn' : undefined} role="status">
          <p>Du tippst im Mittel <strong>{Math.abs(result.latencyMs)} ms {result.latencyMs >= 0 ? 'nach' : 'vor'}</strong> dem Klick (Streuung {result.spreadMs} ms, {result.used} Taps gewertet).</p>
          {unsteady && <p>Die Taps streuen stark. Eine zweite Messung macht den Wert verlässlicher.</p>}
          {implausible && <p>Dieser Wert ist ungewöhnlich groß. Prüfe, ob du wirklich auf den Klick getippt hast.</p>}
          <div className={s.row}><Button variant="primary" onClick={() => apply(result.latencyMs)}>Wert übernehmen</Button></div>
        </div>
      )}
    </div>
  );
}
