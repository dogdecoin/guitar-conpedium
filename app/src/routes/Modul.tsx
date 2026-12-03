// Modulseite /modul/:id: Ziel und Einführung, Lektionen mit Stand des Textes, Literaturhinweise.
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import { Inline, Markdown } from '../lib/markdown.tsx';
import { BookmarkButton, Loaded, TargetNotes } from './parts.tsx';
import r from './routes.module.css';
import s from './pages.module.css';

export function Modul() {
  const { modul: id = '' } = useParams();
  const q = useQuery(['library', 'bookmarks'], 'moduleDetail', id);
  useEffect(() => { if (q.data) document.title = `Modul ${q.data.number} · ${q.data.title} · The Guitar Compendium`; }, [q.data]);
  return (
    <Loaded q={q} running="Modul">
      {(m) => (
        <BookLayout
          running={<Link to={`/inhalt#${m.discipline.id}`}>{m.discipline.roman} · {m.discipline.title}</Link>}
          aside={
            <>
              <section aria-labelledby="zum-modul">
                <Label id="zum-modul" as="h2" bare>Zu diesem Modul</Label>
                {m.meta && <p className={s.small}><Inline md={m.meta} /></p>}
                {m.referencesText && <p className={s.small}><span className={s.muted}>Literatur: </span><Inline md={m.referencesText} /></p>}
                <BookmarkButton type="module" id={m.id} label={m.title} on={m.bookmarked} />
              </section>
              <TargetNotes target={{ type: 'module', id: m.id }} />
            </>
          }>
          <ChapterHead number={`Modul ${m.number}`} title={m.title} subtitle={m.titleEn ?? undefined} />
          {m.intro && <Markdown md={m.intro} className={s.intro} />}
          <Label>Lektionen</Label>
          <ol className={r.lessons}>
            {m.lessons.map((l) => (
              <li key={l.id} className={r.lesson}>
                <span className={r.lessonNo}>§ {m.number}.{l.number}</span>
                <Link to={`/lektion/${l.id}`}>{l.title}</Link>
                <span className={r.lessonMeta}>
                  Stufe {l.stage}{l.stageMax ? `–${l.stageMax}` : ''} · {l.objectives} {l.objectives === 1 ? 'Lernziel' : 'Lernziele'}{l.hasText ? ' · mit Text' : ''}
                </span>
              </li>
            ))}
          </ol>
          <nav className={s.pager} aria-label="Blättern">
            {m.prev ? <Link to={`/inhalt/${m.prev.disciplineId}/${m.prev.id}`} rel="prev">← Modul {m.prev.number} · {m.prev.title}</Link> : <span />}
            {m.next ? <Link to={`/inhalt/${m.next.disciplineId}/${m.next.id}`} rel="next" className={s.pagerNext}>Modul {m.next.number} · {m.next.title} →</Link> : <span />}
          </nav>
        </BookLayout>
      )}
    </Loaded>
  );
}
