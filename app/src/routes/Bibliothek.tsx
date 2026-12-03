// Literaturverzeichnis /bibliothek mit Prüfstatus (✔ online gegengeprüft, ○ nicht gegengeprüft) wie im Forschungsbericht.
import { useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { ChapterHead, Label } from '../ui/index.tsx';
import { useQuery } from '../data/hooks.tsx';
import { Inline } from '../lib/markdown.tsx';
import { paragraph } from './parts.tsx';
import s from './pages.module.css';

export function Bibliothek() {
  const q = useQuery(['content'], 'references');
  useEffect(() => { document.title = 'Literatur · The Guitar Compendium'; }, []);
  const groups = useMemo(() => {
    const m = new Map<string, NonNullable<typeof q.data>>();
    for (const r of q.data ?? []) m.set(r.category, [...(m.get(r.category) ?? []), r]);
    return [...m.entries()];
  }, [q.data]);
  return (
    <BookLayout running="Literatur">
      <ChapterHead title="Literatur" subtitle="Quellen, auf die sich das Compendium stützt" />
      <p className={s.body}>✔ heißt: Die Angabe wurde online gegengeprüft. ○ heißt: Die Angabe ist bekannt, aber nicht einzeln online bestätigt; Seitenzahlen werden nicht erfunden.</p>
      {groups.map(([cat, refs]) => (
        <section key={cat} aria-label={cat}>
          <Label>{cat}</Label>
          <ul className={s.refs}>
            {refs.map((r) => (
              <li key={r.id} id={r.id}>
                <span className={s.refMark} title={r.verified ? 'online gegengeprüft' : 'nicht online gegengeprüft'}>{r.verified ? '✔' : '○'}</span>
                <span>
                  <Inline md={r.citation.replace(/https?:\/\/\S+$/, '').trim()} />
                  {r.url && <> <a href={r.url} target="_blank" rel="noreferrer noopener">Online</a></>}
                  {r.lessons.length > 0 && <span className={s.muted}> · zitiert in {r.lessons.map((l, i) => <span key={l}>{i > 0 && ', '}<Link to={`/lektion/${l}`}>{paragraph(l)}</Link></span>)}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </BookLayout>
  );
}
