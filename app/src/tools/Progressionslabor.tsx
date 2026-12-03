// Progressionslabor (Werkzeug 10, Curriculum Modul 13): Akkordfolgen bauen, umstellen, hören, Stufen und Funktionen,
// Griffe vergleichen, Ersetzungen ausprobieren, Stimmführung anzeigen.
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { parseNoteId, nameDe, transpose, intervalBetween, type Note } from '../../../db/src/music/core.ts';
import { PROGRESSIONS, resolveProgression } from '../../../db/src/music/harmony.ts';
import { analyzeChord, chordSymbol, findCadences, substitutions, voiceChord } from '../../../db/src/music/analysis.ts';
import { computeVoicings } from '../../../db/src/music/chordlab.ts';
import { layoutFromFrets, noteName } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { ChordDiagram } from '../music-ui/ChordDiagram.tsx';
import { playSound, type Playback } from '../audio/audio.ts';
import { Button, Label, Table } from '../ui/index.tsx';
import { spellingsOfMidi } from './pitch.ts';
import { keyById, keyOptions, paletteFor, type ChordItem } from './harmony.ts';
import { Check, Select } from './controls.tsx';
import s from './tools.module.css';

const KIND: Record<string, string> = { diatonic: '', secondary: 'Zwischendominante', borrowed: 'entlehnt', neapolitan: 'Neapolitaner', tritone: 'Tritonusvertretung', chromatic: 'leiterfremd' };

export default function Progressionslabor() {
  const naming = useNaming();
  const [keyId, setKeyId] = useState('C-major');
  const [preset, setPreset] = useState('prog_ii_V_I');
  const k = keyById(keyId);
  const load = (pid: string, kid: string) => {
    const p = PROGRESSIONS.find((x) => x.id === pid);
    const key = keyById(kid);
    if (!p || p.mode !== key.mode) return [];
    return resolveProgression(p, key.tonic).map((c) => { const [r, t] = c.split(':'); return { root: parseNoteId(r), chordId: t }; });
  };
  const [chords, setChords] = useState<ChordItem[]>(() => load('prog_ii_V_I', 'C-major'));
  const [sel, setSel] = useState<number | null>(null);
  const [sevenths, setSevenths] = useState(false);
  const [showGrips, setShowGrips] = useState(true);
  const [bpm, setBpm] = useState(80);
  const pb = useRef<Playback | null>(null);
  const analysis = chords.map((c) => analyzeChord(k, c.root, c.chordId));
  const cadences = findCadences(analysis, k.mode);
  const voices = useMemo(() => { let prev: number[] | null = null; return chords.map((c) => (prev = voiceChord(c.root, c.chordId, prev, c.bass))); }, [chords]);
  const sym = (c: ChordItem) => chordSymbol(c.root, c.chordId, naming);
  const presets = PROGRESSIONS.filter((p) => p.mode === k.mode);

  const changeKey = (kid: string) => {
    const nk = keyById(kid);
    // Folge mitnehmen: um das Intervall zwischen den Tonika-Grundtönen verschieben, wenn das Geschlecht gleich bleibt
    if (nk.mode === k.mode && chords.length) {
      const p = PROGRESSIONS.find((x) => x.id === preset);
      setChords(p && p.mode === nk.mode ? load(preset, kid) : chords.map((c) => ({ ...c, root: shift(c.root, k.tonic, nk.tonic) })));
    } else { setPreset(PROGRESSIONS.find((p) => p.mode === nk.mode)!.id); setChords(load(PROGRESSIONS.find((p) => p.mode === nk.mode)!.id, kid)); }
    setKeyId(kid); setSel(null);
  };
  const play = () => {
    pb.current?.stop();
    const beat = 60 / bpm, per = 2;
    pb.current = playSound({ timbre: 'piano', bpm: 60, events: voices.map((v, i) => ({ midi: v, at: i * per * beat, dur: per * beat * 0.95 })) });
  };
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= chords.length) return; const c = [...chords]; [c[i], c[j]] = [c[j], c[i]]; setChords(c); setSel(j); setPreset(''); };
  const remove = (i: number) => { setChords(chords.filter((_, n) => n !== i)); setSel(null); setPreset(''); };
  const add = (c: ChordItem) => { setChords([...chords, c]); setPreset(''); };
  const extra: ChordItem[] = k.mode === 'major'
    ? [['II', '7'], ['III', '7'], ['VI', '7'], ['I', '7']].map(([deg, t]) => ({ root: transpose(k.tonic, { II: 'M2', III: 'M3', VI: 'M6', I: 'P1' }[deg]!), chordId: t }))
      .concat([{ root: transpose(k.tonic, 'P4'), chordId: 'min' }, { root: transpose(k.tonic, 'm6'), chordId: 'maj' }, { root: transpose(k.tonic, 'm7'), chordId: 'maj' }, { root: transpose(k.tonic, 'm2'), chordId: 'maj' }])
    : [{ root: transpose(k.tonic, 'P4'), chordId: 'maj' }, { root: transpose(k.tonic, 'm2'), chordId: 'maj' }, { root: transpose(k.tonic, 'P1'), chordId: '7' }];

  return (
    <div>
      <div className={s.controls}>
        <Select label="Tonart" value={keyId} onChange={changeKey} options={keyOptions} />
        <Select label="Vorlage" value={preset} onChange={(v) => { setPreset(v); if (v) setChords(load(v, keyId)); setSel(null); }}
          options={[{ value: '', label: 'eigene Folge' }, ...presets.map((p) => ({ value: p.id, label: p.name_de }))]} />
        <label className={s.control}><span className={s.controlLabel}>Tempo</span>
          <input className={s.number} type="number" min={40} max={200} value={bpm} onChange={(e) => setBpm(Math.max(40, Math.min(200, Number(e.target.value) || 80)))} /></label>
      </div>
      {preset && <p className={s.info}>{PROGRESSIONS.find((p) => p.id === preset)?.description_de}</p>}
      <ol className={s.progression} aria-label="Akkordfolge">
        {chords.map((c, i) => (
          <li key={i} className={s.chordCard} aria-current={sel === i}>
            <button type="button" className={s.chordMain} onClick={() => setSel(sel === i ? null : i)} aria-label={`${sym(c)}, ${analysis[i].roman}, auswählen`}>
              <span className={s.chordSym}>{sym(c)}</span>
              <span className={s.chordRoman}>{analysis[i].roman}{analysis[i].fn ? ` · ${analysis[i].fn}` : ''}</span>
              {KIND[analysis[i].kind] && <span className={s.stringMeta}>{KIND[analysis[i].kind]}</span>}
            </button>
            {cadences.filter((x) => x.at === i).map((x) => <span key={x.name} className={s.stringMeta}>↳ {x.name}</span>)}
          </li>
        ))}
      </ol>
      <div className={s.row}>
        <Button variant="primary" onClick={play} disabled={!chords.length}>Abspielen</Button>
        <Button onClick={() => pb.current?.stop()}>Anhalten</Button>
        {chords.length > 0 && <Link to={`/komposition?akkorde=${encodeURIComponent(chords.map(sym).join(' '))}&tonart=${keyId}`}>Ins Kompositionsnotizbuch übernehmen</Link>}
        <Check label="Griffbilder zeigen" checked={showGrips} onChange={setShowGrips} />
      </div>
      {sel !== null && chords[sel] && (
        <div className={s.result}>
          <p><strong>{sym(chords[sel])}</strong>: {analysis[sel].note}.</p>
          <div className={s.row}>
            <Button onClick={() => move(sel, -1)} disabled={sel === 0}>← nach vorn</Button>
            <Button onClick={() => move(sel, 1)} disabled={sel === chords.length - 1}>nach hinten →</Button>
            <Button variant="text" danger onClick={() => remove(sel)}>Entfernen</Button>
          </div>
          {substitutions(k, chords[sel].root, chords[sel].chordId).length > 0 && <>
            <p>Ersetzen durch:</p>
            <div className={s.row}>
              {substitutions(k, chords[sel].root, chords[sel].chordId).map((x) => (
                <Button key={chordSymbol(x.root, x.chordId) + x.why} title={x.why}
                  onClick={() => { const c = [...chords]; if (x.why.startsWith('Zwischendominante')) c.splice(sel, 0, { root: x.root, chordId: x.chordId }); else c[sel] = { root: x.root, chordId: x.chordId }; setChords(c); setPreset(''); }}>
                  {x.why.startsWith('Zwischendominante') ? '+ ' : ''}{chordSymbol(x.root, x.chordId, naming)}
                </Button>
              ))}
            </div>
            <ul className={s.stringMeta}>{substitutions(k, chords[sel].root, chords[sel].chordId).map((x) => <li key={x.why + chordSymbol(x.root, x.chordId)}>{chordSymbol(x.root, x.chordId, naming)}: {x.why}</li>)}</ul>
          </>}
        </div>
      )}
      <Label as="h3">Akkord hinzufügen</Label>
      <Check label="Vierklänge" checked={sevenths} onChange={setSevenths} />
      <div className={s.row}>
        {paletteFor(k, sevenths ? 4 : 3).map((d) => <Button key={d.degree} onClick={() => add({ root: d.root, chordId: d.chordType })}>{d.roman} · {chordSymbol(d.root, d.chordType, naming)}</Button>)}
      </div>
      <div className={s.row}>
        {extra.map((c) => <Button key={chordSymbol(c.root, c.chordId)} variant="text" onClick={() => add(c)}>{analyzeChord(k, c.root, c.chordId).roman} · {chordSymbol(c.root, c.chordId, naming)}</Button>)}
      </div>
      {showGrips && chords.length > 0 && <>
        <Label as="h3">Griffbilder</Label>
        <div className={s.row}>
          {chords.map((c, i) => {
            const v = computeVoicings(c.root, c.chordId, { maxFret: 8 })[0];
            const l = v && layoutFromFrets(v.frets, nameDe(c.root), c.chordId, naming);
            return l ? <ChordDiagram key={i} layout={l} caption={`${i + 1}. ${analysis[i].roman}`} /> : <p key={i} className={s.stringMeta}>{sym(c)}: kein Griff berechnet</p>;
          })}
        </div>
      </>}
      {chords.length > 1 && <>
        <Label as="h3">Stimmführung</Label>
        <Table caption="Vierstimmiger Satz: Bass und drei Oberstimmen, jeweils der nächstgelegene Akkordton.">
          <thead><tr><th>Stimme</th>{chords.map((c, i) => <th key={i}>{sym(c)}</th>)}</tr></thead>
          <tbody>
            {['Sopran', 'Alt', 'Tenor', 'Bass'].map((name, vi) => {
              const idx = [3, 2, 1, 0][vi];
              return (
                <tr key={name}><td>{name}</td>{voices.map((v, i) => {
                  const m = v[idx];
                  const prev = i > 0 ? voices[i - 1][idx] : null;
                  const n = spellingsOfMidi(m)[0];
                  return <td key={i}>{noteName(n, naming)}{prev === null ? '' : prev === m ? ' =' : m > prev ? ` ↑${m - prev}` : ` ↓${prev - m}`}</td>;
                })}</tr>
              );
            })}
          </tbody>
        </Table>
        <p className={s.info}>= liegen bleibender Ton, ↑/↓ Bewegung in Halbtönen. Gemeinsame Töne bleiben liegen, die übrigen Stimmen gehen den kürzesten Weg. Tonnamen hier ohne Rücksicht auf die Schreibweise in der Tonart.</p>
      </>}
    </div>
  );
}

/** Grundton um das Intervall zwischen zwei Tonika-Grundtönen verschieben (Schreibweise bleibt stimmig). */
function shift(n: Note, from: Note, to: Note): Note {
  try { return transpose(n, intervalBetween(from, to)); } catch { return n; }
}
