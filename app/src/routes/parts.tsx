// Gemeinsame Bausteine der Bibliotheksseiten: Lesezeichen, Notizen an Inhalten, Lernzielliste, Ladezustand.
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useClient, useQuery, type QueryState } from '../data/hooks.tsx';
import type { BookmarkType, NoteTarget, ObjectiveRef } from '../data/protocol.ts';
import { Button, Label, TextArea } from '../ui/index.tsx';
import { formatDateTime } from '../lib/format.ts';
import { BookLayout } from '../layout/BookLayout.tsx';
import { NichtGefunden } from './NichtGefunden.tsx';
import p from './parts.module.css';

/** Lädt, zeigt Fehler oder „nicht gefunden"; sonst den Inhalt. */
export function Loaded<T>({ q, running, children }: { q: QueryState<T | null>; running?: ReactNode; children: (data: T) => ReactNode }) {
  if (q.error) return <BookLayout running={running}><p role="alert">{q.error.message}</p></BookLayout>;
  if (q.data === undefined) return <BookLayout running={running}><p className={p.loading} role="status">Wird geladen …</p></BookLayout>;
  if (q.data === null) return <NichtGefunden />;
  return <>{children(q.data)}</>;
}

export function BookmarkButton({ type, id, label, on }: { type: BookmarkType; id: string; label: string; on: boolean }) {
  const c = useClient();
  const [busy, setBusy] = useState(false);
  return (
    <Button variant="text" aria-pressed={on} disabled={busy}
      onClick={async () => { setBusy(true); try { await c.call('toggleBookmark', type, id, label); } finally { setBusy(false); } }}>
      {on ? '★ Lesezeichen entfernen' : '☆ Lesezeichen setzen'}
    </Button>
  );
}

/** Notizen zu einer Lektion, einem Lernziel, Modul oder Begriff (Randspalte, Garamond kursiv). */
export function TargetNotes({ target }: { target: NoteTarget }) {
  const c = useClient();
  const notes = useQuery(['notes'], 'targetNotes', target);
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<{ id: number; body: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>) => { setError(null); try { await fn(); } catch (e) { setError((e as Error).message); } };
  return (
    <section aria-labelledby="meine-notizen">
      <Label id="meine-notizen" as="h2">Meine Notizen</Label>
      <ul className={p.notes}>
        {notes.data?.map((n) => (
          <li key={n.id} className={p.note}>
            {editing?.id === n.id ? (
              <form onSubmit={(e) => { e.preventDefault(); void run(async () => { await c.call('updateTargetNote', n.id, editing.body); setEditing(null); }); }}>
                <TextArea label="Notiz bearbeiten" value={editing.body} rows={4} onChange={(e) => setEditing({ id: n.id, body: e.target.value })} />
                <div className={p.row}><Button type="submit" variant="primary">Speichern</Button><Button variant="text" onClick={() => setEditing(null)}>Abbrechen</Button></div>
              </form>
            ) : (
              <>
                <p className={p.noteBody}>{n.body}</p>
                <div className={p.noteMeta}>
                  <span>{formatDateTime(n.updatedAt)}</span>
                  <Button variant="text" onClick={() => setEditing({ id: n.id, body: n.body })}>Bearbeiten</Button>
                  <Button variant="text" danger onClick={() => void run(() => c.call('deleteTargetNote', n.id))}>Löschen</Button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); void run(async () => { await c.call('addTargetNote', target, draft); setDraft(''); }); }}>
        <TextArea label="Neue Notiz" value={draft} rows={3} onChange={(e) => setDraft(e.target.value)} />
        <Button type="submit" disabled={!draft.trim()}>Notiz speichern</Button>
      </form>
      {error && <p role="alert" className={p.error}>{error}</p>}
    </section>
  );
}

const STRENGTH: Record<string, string> = { hard: 'Voraussetzung', soft: 'hilfreich' };

/** Lernziele als Liste mit Typ, Stufe und Link zur Lernzielseite; optional mit Lektion. */
export function ObjectiveList({ items, showLesson, showStrength }: { items: ObjectiveRef[]; showLesson?: boolean; showStrength?: boolean }) {
  return (
    <ul className={p.objectives}>
      {items.map((o) => (
        <li key={o.id} className={p.objective}>
          <span className={p.objType} title={o.typeName}>{o.type}</span>
          <span>
            <Link to={`/lernziel/${o.id}`}>{o.text}</Link>
            <span className={p.objMeta}>
              {' '}<code>{o.id}</code> · Stufe {o.stage}
              {showStrength && o.strength && <> · {STRENGTH[o.strength]}</>}
              {showLesson && <> · <Link to={`/lektion/${o.lessonId}`}>{o.lessonTitle}</Link></>}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** „§ 10.8" aus Lektions-ID M10.L08 */
export function paragraph(lessonId: string): string {
  const m = /^M(\d+)\.L(\d+)$/.exec(lessonId);
  return m ? `§ ${Number(m[1])}.${Number(m[2])}` : lessonId;
}
