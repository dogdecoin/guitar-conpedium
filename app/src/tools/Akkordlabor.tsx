// Akkordlabor mit Akkordrechner und Griffbildgenerator (Werkzeuge 2 und 3, Curriculum Modul 10):
// die acht Dimensionen eines Akkords, berechnet aus dem Musik-Kern.
import { useMemo, useState } from 'react';
import { intervalNameDe, intervalSemitones, noteId, parseIntervalId } from '../../../db/src/music/core.ts';
import { CHORDS, SCALES } from '../../../db/src/music/catalog.ts';
import { VOICINGS } from '../../../db/src/music/guitar.ts';
import { chordOccurrences, chordRelations, computeVoicings, stackedIntervals } from '../../../db/src/music/chordlab.ts';
import { chordTones, degreeLabel, layoutFromFrets, noteName, voicingLayout } from '../music-ui/theory.ts';
import { useNaming } from '../music-ui/naming.tsx';
import { ChordDiagram } from '../music-ui/ChordDiagram.tsx';
import { Staff } from '../music-ui/Staff.tsx';
import { Button, Label } from '../ui/index.tsx';
import { closeMidis, playBlock, playLine, writtenPitch } from './music.ts';
import { Select } from './controls.tsx';
import s from './tools.module.css';

export const ROOT_NAMES = ['C', 'Cis', 'Des', 'D', 'Es', 'E', 'F', 'Fis', 'Ges', 'G', 'As', 'A', 'B', 'H'];
const CATEGORY: Record<string, string> = { triad: 'Dreiklänge', suspended: 'Vorhalt (sus)', sixth: 'Sextakkorde', added: 'mit Zusatzton', seventh: 'Septakkorde', extended: 'Optionstöne', altered: 'alteriert' };
const STEP: Record<number, string> = { 1: 'kleine Sekunde', 2: 'große Sekunde', 3: 'kleine Terz', 4: 'große Terz', 5: 'Quarte', 6: 'Tritonus' };
const SCALE_NAME = (id: string) => SCALES.find((x) => x.id === id)?.name_de ?? id;

export default function Akkordlabor() {
  const naming = useNaming();
  const [root, setRoot] = useState('C');
  const [type, setType] = useState('maj7');
  const chord = CHORDS.find((c) => c.id === type)!;
  const ct = chordTones(root, type);
  const data = useMemo(() => {
    if (!ct) return null;
    return {
      occ: chordOccurrences(ct.root, type),
      rel: chordRelations(ct.root, type),
      computed: computeVoicings(ct.root, type),
      stored: VOICINGS.filter((v) => v.chord === type && (v.rootString || v.root === noteId(ct.root))),
    };
  }, [root, type]); // ct folgt aus root und type
  if (!ct || !data) return <p className={s.info}>Dieser Akkord ist über {root} nicht sinnvoll schreibbar.</p>;
  const notes = ct.tones.map((t) => t.note);
  const midis = closeMidis(ct.root, ct.tones.map((t) => t.iv));
  const pitches = ct.tones.map((t, i) => writtenPitch(t.note, midis[i]));
  const symbol = noteName(ct.root, naming) + chord.symbol;
  const steps = stackedIntervals(type);
  const storedLayouts = data.stored.map((v) => voicingLayout(v.id, root, naming)).filter((l) => l !== null);
  const storedKeys = new Set(storedLayouts.map((l) => l.frets.join(',')));
  const computed = data.computed.filter((v) => !storedKeys.has(v.frets.join(',')));

  return (
    <div>
      <div className={s.controls}>
        <Select label="Grundton" value={root} onChange={setRoot} options={ROOT_NAMES.map((x) => ({ value: x, label: naming === 'de' ? x : noteName(chordTones(x, 'maj')!.root, naming) }))} />
        <Select label="Akkordtyp" value={type} onChange={setType}
          options={CHORDS.map((c) => ({ value: c.id, label: `${c.name_de} (${c.symbol || 'Dur'}) · ${CATEGORY[c.category] ?? c.category}` }))} />
      </div>
      <p className={s.tempo} aria-live="polite">{symbol}</p>

      <Label as="h3">1 Intervallstruktur</Label>
      <p className={s.info}>{ct.tones.map((t) => `${degreeLabel(t.iv)} (${intervalNameDe(parseIntervalId(t.iv))}, ${intervalSemitones(parseIntervalId(t.iv))} Halbtöne)`).join(' · ')}</p>
      <Label as="h3">2 Töne</Label>
      <p className={s.info}><strong>{notes.map((n) => noteName(n, naming)).join(' – ')}</strong>{chord.tones.some((t) => t.omissible) && <> · weglassbar: {ct.tones.filter((_, i) => chord.tones[i].omissible).map((t) => noteName(t.note, naming)).join(', ')}</>}</p>
      <Staff source={`[${pitches.join(' ')}]/1 |`} time="frei" caption="Enge Lage, Grundstellung (oktavierender Violinschlüssel)." />
      <Label as="h3">3 Konstruktion</Label>
      <p className={s.info}>Von unten geschichtet: {steps.map((x) => STEP[x] ?? `${x} Halbtöne`).join(' + ')}.</p>
      <Label as="h3">4 Klang und 7 Anwendungen</Label>
      <p className={s.info}>{chord.description_de}</p>
      <div className={s.row}>
        <Button variant="primary" onClick={() => playBlock(midis)}>Zusammen hören</Button>
        <Button onClick={() => playLine(midis)}>Gebrochen hören</Button>
      </div>
      <Label as="h3">5 Funktion</Label>
      {data.occ.length ? (
        <ul className={s.info}>
          {data.occ.slice(0, 12).map((o) => <li key={o.key + o.scale}>{o.keyName}{o.scale !== 'major' ? ` (${SCALE_NAME(o.scale)})` : ''}: Stufe {o.roman}{o.fn ? `, Funktion ${o.fn}` : ''}</li>)}
        </ul>
      ) : <p className={s.info}>Kommt in keiner Dur- oder Molltonleiter (natürlich, harmonisch, melodisch) leitereigen vor; er entsteht durch Alteration, Zusatztöne oder Entlehnung.</p>}
      <Label as="h3">6 Griffbilder</Label>
      <div className={s.row}>
        {storedLayouts.map((l) => <ChordDiagram key={l.id} layout={l} caption={VOICINGS.find((v) => v.id === l.id)!.name_de} />)}
        {computed.map((v) => {
          const l = layoutFromFrets(v.frets, root, type, naming);
          return l && <ChordDiagram key={v.frets.join(',')} layout={l} caption={`berechnet, ${v.position === 0 ? 'offen' : `${v.position}. Bund`}${v.barre ? ', Barré' : ''}`} />;
        })}
      </div>
      <p className={s.info}>„Berechnet" heißt: alle Saiten tragen Akkordtöne, der Grundton liegt im Bass, Pflichttöne sind vollständig, höchstens vier Finger in einem Fenster von vier Bünden. Ob ein Griff gut klingt und liegt, entscheidet dein Ohr.</p>
      <Label as="h3">8 Beziehungen</Label>
      <RelationList rel={data.rel} naming={naming} />
    </div>
  );
}

function RelationList({ rel, naming }: { rel: ReturnType<typeof chordRelations>; naming: 'de' | 'intl' }) {
  const name = (r: (typeof rel)[number]) => noteName(r.root, naming) + (CHORDS.find((c) => c.id === r.chordId)!.symbol);
  const group = (k: string) => rel.filter((r) => r.kind === k).map(name);
  const same = group('same'), minus = group('minus'), plus = group('plus');
  return (
    <ul className={s.info}>
      {same.length > 0 && <li>Dieselben Töne: {same.join(', ')}</li>}
      {minus.length > 0 && <li>Enthält: {minus.join(', ')}</li>}
      {plus.length > 0 && <li>Ist enthalten in (ein Ton mehr): {plus.join(', ')}</li>}
      {!same.length && !minus.length && !plus.length && <li>Keine direkte Verwandtschaft unter den gängigen Akkordtypen.</li>}
    </ul>
  );
}
