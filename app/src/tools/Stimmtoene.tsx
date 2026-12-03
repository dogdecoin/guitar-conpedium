// Stimmtöne (Roadmap 2.3) mit optionalem Stimmgerät (Roadmap 5.5): Referenztöne der Leersaiten in Standardstimmung.
import { useEffect, useRef, useState } from 'react';
import { playNote, type Playback } from '../audio/audio.ts';
import { Button } from '../ui/index.tsx';
import { useNaming } from '../music-ui/naming.tsx';
import { Check, Select } from './controls.tsx';
import { useLivePitch, useMicEnabled, micSupported } from '../audio/mic.tsx';
import { Link } from 'react-router';
import s from './tools.module.css';

// Saite, MIDI, deutscher und internationaler Name, Frequenz bei a¹ = 440 Hz (gleichstufig)
const STRINGS = [
  { string: 6, midi: 40, de: 'E', intl: 'E2' }, { string: 5, midi: 45, de: 'A', intl: 'A2' }, { string: 4, midi: 50, de: 'd', intl: 'D3' },
  { string: 3, midi: 55, de: 'g', intl: 'G3' }, { string: 2, midi: 59, de: 'h', intl: 'B3' }, { string: 1, midi: 64, de: 'e¹', intl: 'E4' },
];
const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export default function Stimmtoene() {
  const naming = useNaming();
  const [active, setActive] = useState<number | null>(null);
  const [repeat, setRepeat] = useState(true);
  const [timbre, setTimbre] = useState<'guitar' | 'piano'>('guitar');
  const pb = useRef<Playback | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => { pb.current?.stop(); if (timer.current) clearInterval(timer.current); timer.current = null; setActive(null); };
  useEffect(() => stop, []);
  const play = (midi: number) => {
    stop();
    pb.current = playNote(midi, timbre, 3);
    setActive(midi);
    if (repeat) timer.current = setInterval(() => { pb.current = playNote(midi, timbre, 3); }, 2500);
    else setTimeout(() => setActive((a) => (a === midi ? null : a)), 3000);
  };

  return (
    <div className={s.panel}>
      <ul className={s.strings}>
        {STRINGS.map((t) => (
          <li key={t.string}>
            <button type="button" className={s.stringButton} aria-pressed={active === t.midi} onClick={() => (active === t.midi ? stop() : play(t.midi))}>
              <span className={s.stringName}>{naming === 'de' ? `${t.de} (${t.intl})` : t.intl}</span>
              <span className={s.stringMeta}>{t.string}. Saite · {freq(t.midi).toFixed(2).replace('.', ',')} Hz</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.controls}>
        <Select label="Klang" value={timbre} onChange={setTimbre} options={[{ value: 'guitar', label: 'Gitarre' }, { value: 'piano', label: 'Klavier' }]} />
        <Check label="Ton wiederholen, bis ich ihn anhalte" checked={repeat} onChange={setRepeat} />
        {active !== null && <Button onClick={stop}>Anhalten</Button>}
      </div>
      <p className={s.info}>Bezugston ist a¹ = 440 Hz; die Frequenzen gelten für die gleichstufige Stimmung. Stimme jede Saite von unten an den Referenzton heran. Solange beide Töne leicht verschieden sind, hörst du ein Schweben (Schwebung): ein langsames An- und Abschwellen. Es wird langsamer, je näher du kommst, und verschwindet, wenn die Töne gleich sind.</p>
      <Stimmgeraet />
    </div>
  );
}

/** Stimmgerät mit Mikrofon (Roadmap 5.5): nächste Leersaite, Abweichung in Cent. Nur wenn eingeschaltet. */
function Stimmgeraet() {
  const enabled = useMicEnabled();
  const naming = useNaming();
  const [on, setOn] = useState(false);
  const { pitch, error } = useLivePitch(on);
  if (!enabled) return <p className={s.info}>Stimmgerät mit Mikrofon: in den <Link to="/einstellungen">Einstellungen</Link> einschalten. Es ist freiwillig; Stimmen nach Gehör funktioniert immer.</p>;
  if (!micSupported()) return <p className={s.info}>Dieser Browser bietet keinen Mikrofonzugang.</p>;
  const f = pitch.result?.freq ?? null;
  const target = f ? STRINGS.reduce((a, b) => (Math.abs(Math.log2(f / freq(b.midi))) < Math.abs(Math.log2(f / freq(a.midi))) ? b : a)) : null;
  const cents = f && target ? Math.round(1200 * Math.log2(f / freq(target.midi))) : null;
  const near = cents !== null && Math.abs(cents) <= 50;
  const verdict = cents === null ? 'Spiele eine Leersaite an.' : !near ? 'Weit entfernt von einer Leersaite.' : Math.abs(cents) <= 5 ? 'gestimmt' : cents < 0 ? `${-cents} Cent zu tief: Saite spannen` : `${cents} Cent zu hoch: Saite entspannen`;
  return (
    <section aria-label="Stimmgerät" className={s.result}>
      <div className={s.row}>
        <Button variant={on ? 'secondary' : 'primary'} onClick={() => setOn(!on)}>{on ? 'Stimmgerät anhalten' : 'Stimmgerät starten'}</Button>
        {on && <span className={s.stringMeta}>Das Mikrofon hört nur, solange das Stimmgerät läuft.</span>}
      </div>
      {error && <p role="alert">{error}</p>}
      {on && (
        <div role="status" aria-live="polite">
          <p className={s.tempo}>{target && near ? (naming === 'de' ? target.de : target.intl) : '–'}<span className={s.tempoUnit}>{f ? `${f.toFixed(1).replace('.', ',')} Hz` : ''}</span></p>
          <meter min={-50} max={50} low={-5} high={5} optimum={0} value={near ? cents! : 0} aria-label="Abweichung in Cent" style={{ width: 'min(100%, 420px)' }} />
          <p>{verdict}</p>
        </div>
      )}
    </section>
  );
}
