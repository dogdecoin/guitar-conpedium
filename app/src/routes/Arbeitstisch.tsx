// Arbeitstisch (DESIGN_SYSTEM 5.4): Datum und Zeitbudget, Tagesplan mit Begründungen, Einstufung, Weiterlesen, Notizen.
import { useState } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Notice, TextArea } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { NoteRow, StatusInfo } from '../data/protocol.ts';
import { daysSince, formatAgo, formatDateTime, formatDayHeading } from '../lib/format.ts';
import { useStorage } from '../lib/storage.ts';
import s from './routes.module.css';

export function Arbeitstisch({ status }: { status: StatusInfo }) {
  const fileAge = daysSince(status.lastFileBackupAt);
  const storage = useStorage();
  return (
    <BookLayout running="Arbeitstisch" aside={<Seitenrand status={status} />}>
      <ChapterHead title={capitalize(formatDayHeading())} subtitle="Arbeitstisch" display />

      {status.appliedMigrations.length > 0 && status.migratedFrom > 0 && (
        <Notice title="Aktualisiert" tone="ok" role="status">
          <p>Die Datenbank wurde auf Version {status.schemaVersion} gebracht. Vorher wurde eine Sicherung angelegt.</p>
        </Notice>
      )}
      {status.contentUpdated && (
        <Notice title="Neue Inhalte" tone="ok" role="status"><p>Die Inhalte wurden auf Version {status.contentVersion} aktualisiert. Dein Lernstand ist unverändert.</p></Notice>
      )}
      {status.orphans.length > 0 && (
        <Notice title="Verweise prüfen" tone="warn">
          <p>{status.orphans.length} Einträge deines Lernstands verweisen auf Inhalte, die es nicht mehr gibt. Nichts wurde gelöscht. <Link to="/einstellungen/daten">Details</Link></p>
        </Notice>
      )}
      {(fileAge === null || fileAge >= 7) && (
        <Notice title="Sicherung" tone={fileAge === null ? 'info' : 'warn'}>
          <p>{fileAge === null ? 'Es gibt noch keine Sicherung als Datei.' : `Die letzte Sicherung als Datei ist ${fileAge} Tage alt.`}{' '}
            Eine Datei schützt deinen Lernstand, falls der Browser seinen Speicher leert. <Link to="/einstellungen/daten">Sicherung anlegen</Link></p>
        </Notice>
      )}
      {storage.persisted === false && (
        <Notice title="Speicher">
          <p>Der Browser hat den Speicher noch nicht als dauerhaft markiert. <Link to="/einstellungen/daten">Mehr dazu</Link></p>
        </Notice>
      )}

      <Einstufungshinweis />
      <Tagesplan />
      <Empfehlungen />
      <Zuletzt />

      <Notizen />
    </BookLayout>
  );
}

function Tagesplan() {
  const q = useQuery(['plan'], 'todayPlan');
  if (q.error) return <p role="alert">{q.error.message}</p>;
  if (!q.data) return <p className={s.lead} role="status">Tagesplan wird erstellt …</p>;
  const { plan, done, endedAt } = q.data;
  const reviews = plan.blocks.find((b) => b.kind === 'review')?.entries.filter((e) => e.type === 'review').length ?? 0;
  const total = plan.blocks.reduce((n, b) => n + b.entries.length, 0);
  return (
    <section aria-labelledby="tagesplan">
      <p className={s.lead}>{plan.minutes} Minuten geplant.{done.length > 0 && ` ${done.length} von ${total} Schritten erledigt.`}{endedAt && ' Die heutige Sitzung ist beendet.'}</p>
      <Label id="tagesplan">Tagesplan</Label>
      <ol className={s.plan}>
        {plan.blocks.map((b) => (
          <li key={b.kind}>
            <span className={s.planHead}><span>{b.title}</span><span className={s.planMin}>{b.minutes} min</span></span>
            <span className={s.planWhat}>{b.entries.map((e) => e.label).join('; ')}</span>
            {b.entries[0] && <em className={s.planWhy}>{b.entries[0].reason}</em>}
          </li>
        ))}
      </ol>
      <div className={s.actions}><Link className={s.primaryLink} to="/sitzung">{done.length ? 'Sitzung fortsetzen' : 'Sitzung beginnen'}</Link></div>
      {reviews > 0 && <p>Heute sind {reviews} Wiederholungen eingeplant. Ältere fällige Wiederholungen werden nach Dringlichkeit auf die nächsten Tage verteilt.</p>}
    </section>
  );
}

/** Begründete Empfehlungen (Rahmenwerk 8.3): nur wenn die Daten einen Anlass geben. */
function Empfehlungen() {
  const q = useQuery(['learning'], 'recommendations');
  if (!q.data?.length) return null;
  return (
    <section aria-labelledby="empfehlungen">
      <Label id="empfehlungen">Empfehlungen</Label>
      <ul className={s.recommend}>
        {q.data.map((r) => (
          <li key={r.kind + r.objectiveId}>{r.text}{r.exerciseId && <> <Link to={`/ueben/${r.exerciseId}`}>Üben</Link></>}</li>
        ))}
      </ul>
    </section>
  );
}

function Einstufungshinweis() {
  const q = useQuery(['diagnostic'], 'diagnosticBlocks');
  if (!q.data) return null;
  const done = q.data.filter((b) => b.finishedAt).length;
  if (done === q.data.length) return null;
  return (
    <Notice title="Einstufung">
      <p>{done === 0 ? 'Bevor der Tagesplan zu dir passt, lohnt sich die Einstufung: acht kurze Blöcke, einzeln und mit Pausen machbar.' : `${done} von ${q.data.length} Blöcken der Einstufung sind abgeschlossen.`}{' '}
        <Link to="/einstufung">{done === 0 ? 'Einstufung beginnen' : 'Einstufung fortsetzen'}</Link></p>
    </Notice>
  );
}

function Zuletzt() {
  const recent = useQuery(['history'], 'recentLessons');
  return (
    <>
      <Label>Weiterlesen</Label>
      {recent.data?.length ? (
        <ul className={s.recent}>
          {recent.data.map((l) => <li key={l.id}><Link to={`/lektion/${l.id}`}>{l.title}</Link> <span className={s.lessonMeta}>{formatAgo(l.openedAt)}</span></li>)}
        </ul>
      ) : (
        <p>Als Beispiel für den fertigen Lehrtext: <Link to="/lektion/M10.L08">§ 10.8 Septakkorde</Link>.</p>
      )}
    </>
  );
}

function Seitenrand({ status }: { status: StatusInfo }) {
  return (
    <>
      <Label as="div" bare>Daten</Label>
      <p>Letzte Sicherung als Datei: {formatAgo(status.lastFileBackupAt)}<br />
        Letzte interne Sicherung: {status.lastInternalBackupAt ? formatDateTime(status.lastInternalBackupAt) : 'noch keine'}</p>
      <p>Inhalte: Version {status.contentVersion}</p>
      <Label as="div" bare>Curriculum</Label>
      <p>{status.counts.modules} Module, {status.counts.lessons} Lektionen, {status.counts.objectives} Lernziele. <Link to="/inhalt">Inhaltsverzeichnis</Link> · <Link to="/stand">Lernstand</Link></p>
    </>
  );
}

function Notizen() {
  const client = useClient();
  const notes = useQuery(['notes'], 'listNotes');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string>();
  const add = async () => {
    setError(undefined);
    try { await client.call('addNote', draft); setDraft(''); } catch (e) { setError((e as Error).message); }
  };
  return (
    <section aria-labelledby="notizen">
      <Label id="notizen">Notizen</Label>
      <form onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <TextArea label="Neue Notiz" value={draft} onChange={(e) => setDraft(e.target.value)} error={error} rows={3}
          hint="Gedanken, Fragen an dich selbst, Stücke, die du lernen möchtest." />
        <div className={s.actions}><Button type="submit" variant="primary" disabled={!draft.trim()}>Notiz anheften</Button></div>
      </form>
      {notes.data && notes.data.length > 0 && (
        <ul className={s.notes} aria-label="Angeheftete Notizen">
          {notes.data.map((n) => <Notiz key={n.id} note={n} />)}
        </ul>
      )}
    </section>
  );
}

function Notiz({ note }: { note: NoteRow }) {
  const client = useClient();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(note.body);
  const [confirm, setConfirm] = useState(false);
  if (editing) {
    return (
      <li className={s.note}>
        <TextArea label="Notiz bearbeiten" value={text} onChange={(e) => setText(e.target.value)} rows={3} autoFocus />
        <div className={s.actions}>
          <Button variant="primary" disabled={!text.trim()} onClick={async () => { await client.call('updateNote', note.id, text); setEditing(false); }}>Speichern</Button>
          <Button variant="text" onClick={() => { setText(note.body); setEditing(false); }}>Abbrechen</Button>
        </div>
      </li>
    );
  }
  return (
    <li className={s.note}>
      <p className={s.noteBody}>{note.body}</p>
      <div className={s.noteMeta}>
        <span>{formatDateTime(note.updatedAt)}</span>
        <Button variant="text" onClick={() => setEditing(true)}>Bearbeiten</Button>
        {confirm ? (
          <>
            <span>Wirklich löschen?</span>
            <Button variant="text" danger onClick={() => client.call('deleteNote', note.id)}>Ja, löschen</Button>
            <Button variant="text" onClick={() => setConfirm(false)}>Nein</Button>
          </>
        ) : <Button variant="text" onClick={() => setConfirm(true)}>Löschen</Button>}
      </div>
    </li>
  );
}

const capitalize = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
