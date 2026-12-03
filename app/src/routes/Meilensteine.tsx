// Meilensteine /meilensteine (Curriculum Anhang B, Roadmap 4.4): sieben Stufenprojekte mit Prüfkriterien.
// Eine Stufe gilt als abgeschlossen, wenn alle Lernziele der Stufe gemeistert sind und das Projekt bestanden ist.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, TextArea } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { MilestoneInfo } from '../data/protocol.ts';
import { formatDate } from '../lib/format.ts';
import s from './pages.module.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export function Meilensteine() {
  const q = useQuery(['milestone', 'learning'], 'milestones');
  useEffect(() => { document.title = 'Meilensteine · The Guitar Compendium'; }, []);
  return (
    <BookLayout running="Meilensteine" aside={<>
      <Label as="h2" bare>Wie geprüft wird</Label>
      <p className={s.muted}>Du spielst, schreibst oder nimmst das Projekt auf und prüfst es anhand der Kriterien selbst. Eine Aufnahme anzuhören, bevor du ankreuzt, macht das Urteil ehrlicher. Bestanden ist ein Meilenstein, wenn alle Kriterien erfüllt sind; jeder Versuch wird gespeichert.</p>
      <p><Link to="/stand">Zum Lernstand</Link></p>
    </>}>
      <ChapterHead title="Meilensteine" subtitle="Ein Projekt je Stufe, das mehrere Stränge verbindet" />
      <p className={s.body}>Eine Stufe gilt als abgeschlossen, wenn alle ihre Lernziele gemeistert sind und das Meilensteinprojekt bestanden ist. Höhere Stufen bleiben trotzdem jederzeit offen.</p>
      {q.data?.map((m) => <Meilenstein key={m.id} m={m} />)}
    </BookLayout>
  );
}

function Meilenstein({ m }: { m: MilestoneInfo }) {
  const client = useClient();
  const [open, setOpen] = useState(false);
  const [met, setMet] = useState<boolean[]>(() => m.criteria.map(() => false));
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const done = m.hardMastered === m.hardTotal && m.hardTotal > 0;
  return (
    <section aria-labelledby={m.id} className={s.panelBox}>
      <Label id={m.id} as="h2">Stufe {ROMAN[m.stage - 1]} · {m.title.replace(/^Meilenstein [IVX]+: /, '')}</Label>
      <p>{m.description}</p>
      <p className={s.muted}>
        Lernziele der Stufe: {m.hardMastered} von {m.hardTotal} gemeistert{done ? '.' : ` (${m.hardTotal - m.hardMastered} fehlen noch).`}{' '}
        {m.passedAt ? `Projekt bestanden am ${formatDate(m.passedAt)}.` : m.lastResult ? `Letzter Versuch am ${formatDate(m.lastResult.at)}: ${m.lastResult.met.filter(Boolean).length} von ${m.lastResult.met.length} Kriterien.` : 'Noch kein Versuch.'}
        {m.passedAt && done && <strong> Stufe {ROMAN[m.stage - 1]} abgeschlossen.</strong>}
      </p>
      {!open ? <Button onClick={() => setOpen(true)}>{m.passedAt ? 'Erneut prüfen' : 'Projekt prüfen'}</Button> : (
        <form onSubmit={async (e) => {
          e.preventDefault();
          const r = await client.call('recordMilestone', { id: m.id, met, notes });
          setMsg(r.passed ? 'Bestanden. Das Ergebnis steht im Verlauf.' : 'Gespeichert. Die offenen Kriterien sind der nächste Schritt.');
          setOpen(false);
        }}>
          <fieldset className={s.fieldset}>
            <legend>Kriterien</legend>
            {m.criteria.map((c, i) => (
              <label key={c} className={s.checkRow}><input type="checkbox" checked={met[i]} onChange={(e) => setMet(met.map((x, k) => (k === i ? e.target.checked : x)))} /> {c}</label>
            ))}
          </fieldset>
          <TextArea label="Notizen (optional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} hint="Stück, Aufnahme, was noch fehlt." />
          <div className={s.actionsRow}><Button type="submit" variant="primary">Ergebnis speichern</Button><Button variant="text" onClick={() => setOpen(false)}>Abbrechen</Button></div>
        </form>
      )}
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}
