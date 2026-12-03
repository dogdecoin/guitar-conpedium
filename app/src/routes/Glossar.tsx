// Glossar /glossar (Register A–Z) und /glossar/:begriff (Begriff mit Beziehungen und Einführungslektion).
import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import { BookmarkButton, Loaded, TargetNotes, paragraph } from './parts.tsx';
import s from './pages.module.css';

export function Glossar() {
  const q = useQuery(['content'], 'glossary');
  const { hash } = useLocation();
  const groups = useMemo(() => {
    const m = new Map<string, NonNullable<typeof q.data>>();
    for (const t of q.data ?? []) m.set(t.letter, [...(m.get(t.letter) ?? []), t]);
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b, 'de'));
  }, [q.data]);
  useEffect(() => { document.title = 'Glossar · The Guitar Compendium'; }, []);
  useEffect(() => { if (q.data && hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [q.data, hash]);
  return (
    <BookLayout running="Glossar">
      <ChapterHead title="Glossar" subtitle={q.data ? `${q.data.length} Begriffe, deutsch mit englischem Fachbegriff` : undefined} />
      <nav className={s.letters} aria-label="Buchstaben">
        {groups.map(([l]) => <a key={l} href={`#buchstabe-${l}`}>{l}</a>)}
      </nav>
      {groups.map(([letter, terms]) => (
        <section key={letter} aria-labelledby={`buchstabe-${letter}`}>
          <h2 id={`buchstabe-${letter}`} className={s.letterHead}>{letter}</h2>
          <dl className={s.terms}>
            {terms.map((t) => (
              <div key={t.id}>
                <dt><Link to={`/glossar/${t.id}`}>{t.term}</Link>{t.termEn && <span className={s.en}> ({t.termEn})</span>}</dt>
                <dd>{t.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </BookLayout>
  );
}

const REL: Record<string, [string, string]> = {
  is_a: ['ist ein(e)', 'Oberbegriff von'],
  part_of: ['Teil von', 'besteht unter anderem aus'],
  see_also: ['siehe auch', 'siehe auch'],
  contrast: ['im Gegensatz zu', 'im Gegensatz zu'],
  prerequisite: ['setzt voraus', 'ist Voraussetzung für'],
};

export function Begriff() {
  const { begriff = '' } = useParams();
  const q = useQuery(['content', 'bookmarks'], 'glossaryTerm', begriff);
  useEffect(() => { if (q.data) document.title = `${q.data.term} · Glossar · The Guitar Compendium`; }, [q.data]);
  return (
    <Loaded q={q} running="Glossar">
      {(t) => (
        <BookLayout running={<Link to="/glossar">Glossar</Link>}
          aside={<><BookmarkButton type="glossary_term" id={t.id} label={t.term} on={t.bookmarked} /><TargetNotes target={{ type: 'glossary_term', id: t.id }} /></>}>
          <ChapterHead title={t.term} subtitle={t.termEn ?? undefined} />
          <p className={s.body}>{t.definition}</p>
          {t.lesson && <p className={s.body}>Eingeführt in <Link to={`/lektion/${t.lesson.id}`}>{paragraph(t.lesson.id)} {t.lesson.title}</Link>.</p>}
          {t.discipline && <p className={s.muted}>Disziplin: {t.discipline}</p>}
          {t.relations.length > 0 && (
            <>
              <Label>Beziehungen</Label>
              <ul className={s.plainList}>
                {t.relations.map((r) => (
                  <li key={r.id + r.relation + r.direction}>
                    <span className={s.muted}>{REL[r.relation]?.[r.direction === 'out' ? 0 : 1] ?? r.relation}: </span>
                    <Link to={`/glossar/${r.id}`}>{r.term}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </BookLayout>
      )}
    </Loaded>
  );
}
