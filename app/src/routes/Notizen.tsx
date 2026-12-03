// Notizen und Lesezeichen /notizen: alles Gesammelte an einer Stelle.
import { useEffect } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { Bookmark, NoteTarget } from '../data/protocol.ts';
import { formatDateTime } from '../lib/format.ts';
import { paragraph } from './parts.tsx';
import s from './pages.module.css';

const TYPE: Record<string, string> = { lesson: 'Lektion', objective: 'Lernziel', module: 'Modul', glossary_term: 'Begriff', reference: 'Quelle' };

function targetHref(type: string, id: string): string | null {
  switch (type) {
    case 'lesson': return `/lektion/${id}`;
    case 'objective': return `/lernziel/${id}`;
    case 'glossary_term': return `/glossar/${id}`;
    case 'reference': return `/bibliothek#${id}`;
    case 'module': return `/modul/${id}`;
    default: return null;
  }
}

function TargetLink({ type, id, title, missing }: { type: string; id: string; title: string; missing?: boolean }) {
  const href = targetHref(type, id);
  const label = type === 'lesson' ? `${paragraph(id)} ${title}` : title;
  if (missing || !href) return <span>{label} <span className={s.muted}>(nicht mehr im Inhalt)</span></span>;
  return <Link to={href}>{label}</Link>;
}

export function Notizen() {
  const c = useClient();
  const bookmarks = useQuery(['bookmarks'], 'listBookmarks');
  const notes = useQuery(['notes'], 'allTargetNotes');
  useEffect(() => { document.title = 'Notizen und Lesezeichen · The Guitar Compendium'; }, []);
  return (
    <BookLayout running="Notizen und Lesezeichen">
      <ChapterHead title="Notizen und Lesezeichen" />
      <Label>Lesezeichen</Label>
      {bookmarks.data?.length === 0 && <p className={s.muted}>Noch keine Lesezeichen. Auf jeder Lektion, jedem Lernziel und jedem Begriff lässt sich eines setzen.</p>}
      <ul className={s.hits}>
        {bookmarks.data?.map((b: Bookmark) => (
          <li key={b.id} className={s.hit}>
            <span className={s.hitKind}>{TYPE[b.type]}</span>
            <TargetLink type={b.type} id={b.targetId} title={b.title} missing={b.missing} />
            {' '}<Button variant="text" onClick={() => void c.call('toggleBookmark', b.type, b.targetId, null)}>Entfernen</Button>
          </li>
        ))}
      </ul>
      <Label>Notizen an Lektionen, Lernzielen und Begriffen</Label>
      {notes.data?.length === 0 && <p className={s.muted}>Noch keine Notizen an Inhalten. Freie Notizen stehen auf dem <Link to="/">Arbeitstisch</Link>.</p>}
      <ul className={s.hits}>
        {notes.data?.map((n) => (
          <li key={n.id} className={s.hit}>
            <span className={s.hitKind}>{TYPE[(n.target as NoteTarget).type]}</span>
            <TargetLink type={n.target.type} id={n.target.id} title={n.targetTitle} />
            <p className={s.snippet} style={{ whiteSpace: 'pre-wrap', fontStyle: 'italic' }}>{n.body}</p>
            <span className={s.muted}>{formatDateTime(n.updatedAt)}</span>
          </li>
        ))}
      </ul>
    </BookLayout>
  );
}
