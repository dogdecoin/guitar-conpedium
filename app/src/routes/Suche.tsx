// Suche /suche?q= über Lektionen, Lektionstexte, Lernziele und Glossar (SQLite FTS5).
import { useEffect, useState, Fragment } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, TextField } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import type { SearchHit } from '../data/protocol.ts';
import { paragraph } from './parts.tsx';
import s from './pages.module.css';

const KIND: Record<SearchHit['kind'], string> = { glossary: 'Begriff', lesson: 'Lektion', text: 'Im Lehrtext', objective: 'Lernziel' };

function hitLink(h: SearchHit): string {
  if (h.kind === 'glossary') return `/glossar/${h.ref}`;
  if (h.kind === 'objective') return `/lernziel/${h.ref}`;
  return `/lektion/${h.ref}`;
}

/** Hervorhebung aus snippet(): Steuerzeichen \u0002 … \u0003 werden zu <mark>, sonst nur Text (kein HTML). */
function Snippet({ text }: { text: string }) {
  const parts = text.split(/(\u0002[^\u0003]*\u0003)/);
  return <p className={s.snippet}>{parts.map((p, i) => p.startsWith('\u0002') ? <mark key={i}>{p.slice(1, -1)}</mark> : <Fragment key={i}>{p}</Fragment>)}</p>;
}

export function Suche() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  useEffect(() => setInput(q), [q]);
  useEffect(() => { document.title = (q ? `„${q}" · ` : '') + 'Suche · The Guitar Compendium'; }, [q]);
  const hits = useQuery(['content'], 'search', q);
  return (
    <BookLayout running="Suche">
      <ChapterHead title="Suche" />
      <form role="search" className={s.searchForm} onSubmit={(e) => { e.preventDefault(); setParams(input.trim() ? { q: input.trim() } : {}); }}>
        <TextField label="Suchbegriff" type="search" value={input} autoFocus onChange={(e) => setInput(e.target.value)} hint="Lektionen, Lehrtexte, Lernziele und Glossar. Wortanfänge genügen." />
        <Button type="submit" variant="primary">Suchen</Button>
      </form>
      {q && hits.data && (
        <p role="status" className={s.muted}>{hits.data.length === 0 ? `Nichts gefunden für „${q}".` : `${hits.data.length}${hits.data.length >= 60 ? '+' : ''} Treffer für „${q}"`}</p>
      )}
      <ol className={s.hits}>
        {hits.data?.map((h) => (
          <li key={h.kind + h.ref} className={s.hit}>
            <span className={s.hitKind}>{KIND[h.kind]}</span>
            <Link to={hitLink(h)}>{h.kind === 'lesson' || h.kind === 'text' ? `${paragraph(h.ref)} ${h.title}` : h.title}</Link>
            {h.kind === 'objective' && h.lessonId && <span className={s.muted}> · {paragraph(h.lessonId)}</span>}
            {h.kind !== 'objective' && h.kind !== 'lesson' && <Snippet text={h.snippet} />}
          </li>
        ))}
      </ol>
    </BookLayout>
  );
}
