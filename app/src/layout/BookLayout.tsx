// Buchlayout mit Kolumnentitel, Inhaltsverzeichnis, Hauptspalte und Randspalte (DESIGN_SYSTEM 3.2).
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { useQuery } from '../data/hooks.tsx';
import { useTheme, THEME_LABEL } from './theme.ts';
import s from './layout.module.css';

export function BookLayout({ running, aside, children }: { running?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [theme, cycleTheme] = useTheme();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);
  // „/" oder Strg K öffnet die Suche (DESIGN_SYSTEM 4), nicht während einer Eingabe.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        if (pathname === '/suche') (document.querySelector('input[type="search"]') as HTMLInputElement | null)?.focus();
        else navigate('/suche');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className={`${s.book} ${aside ? '' : s.noAside}`}>
      <a className={s.skip} href="#inhalt">Zum Inhalt springen</a>
      <header className={s.head}>
        <button type="button" className={`${s.headButton} ${s.menuButton}`} aria-expanded={open} aria-controls="inhaltsverzeichnis"
          onClick={() => setOpen((o) => !o)}>Inhalt</button>
        <Link to="/" className={s.brand}>The Guitar Compendium</Link>
        <span className={s.running}>{running}</span>
        <Link to="/suche" className={s.headButton} aria-label="Suche (Taste /)"><span aria-hidden="true">⌕</span><span className={s.headButtonPrefix}>Suche</span></Link>
        <button type="button" className={s.headButton} onClick={cycleTheme} aria-label={`Darstellung: ${THEME_LABEL[theme]}, wechseln`}>
          <span className={s.headButtonPrefix}>Darstellung: </span>{THEME_LABEL[theme]}
        </button>
      </header>
      <nav id="inhaltsverzeichnis" className={`${s.toc} ${open ? s.tocOpen : ''}`} aria-label="Inhaltsverzeichnis">
        <TableOfContents />
      </nav>
      <button type="button" aria-label="Inhaltsverzeichnis schließen" tabIndex={-1}
        className={open ? s.scrimOpen : s.scrim} onClick={() => setOpen(false)} />
      <main id="inhalt" className={s.main} tabIndex={-1}>{children}</main>
      {aside && <aside className={s.aside} aria-label="Zu dieser Seite">{aside}</aside>}
    </div>
  );
}

/** Aktuelles Modul aus der Adresse: /lektion/M10.L08 oder /inhalt/D3/M10 oder /modul/M10. */
function currentPlace(pathname: string): { module?: string; lesson?: string } {
  const l = /^\/lektion\/(M\d+)\.(L\d+)/.exec(pathname);
  if (l) return { module: l[1], lesson: `${l[1]}.${l[2]}` };
  const m = /^\/(?:inhalt\/D\d+|modul)\/(M\d+)/.exec(pathname);
  return m ? { module: m[1] } : {};
}

function TableOfContents() {
  const tree = useQuery(['content'], 'contentTree');
  const { pathname } = useLocation();
  const place = currentPlace(decodeURIComponent(pathname));
  const currentDisc = tree.data?.find((d) => d.modules.some((m) => m.id === place.module));
  // Aktuelle Lektion im Inhaltsverzeichnis sichtbar halten (nur innerhalb der Leiste, die Seite bleibt stehen).
  useEffect(() => {
    const nav = document.getElementById('inhaltsverzeichnis');
    const cur = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && cur && (cur.offsetTop < nav.scrollTop || cur.offsetTop > nav.scrollTop + nav.clientHeight - 40)) nav.scrollTop = cur.offsetTop - nav.clientHeight / 3;
  }, [pathname, tree.data]);
  return (
    <>
      <ul className={s.tocList}>
        <li><NavLink to="/" end className={s.tocLink}>Arbeitstisch</NavLink></li>
        <li><NavLink to="/inhalt" end className={s.tocLink}>Inhaltsverzeichnis</NavLink></li>
        <li><NavLink to="/suche" className={s.tocLink}>Suche</NavLink></li>
      </ul>
      <h2 className={s.tocTitle}>Disziplinen</h2>
      <ul className={s.tocList}>
        {tree.data?.map((d) => (
          <li key={d.id}>
            <Link to={`/inhalt#${d.id}`} className={`${s.tocLink} ${s.tocDisc}`}><span className={s.tocRoman}>{d.roman}</span><span>{d.title}</span></Link>
            {d === currentDisc && (
              <ul className={s.tocSub}>
                {d.modules.map((m) => (
                  <li key={m.id}>
                    <NavLink to={`/inhalt/${d.id}/${m.id}`} className={`${s.tocLink} ${s.tocModule}`}><span className={s.tocNum}>{m.number}</span><span>{m.title}</span></NavLink>
                    {m.id === place.module && (
                      <ul className={s.tocSub}>
                        {m.lessons.map((l) => (
                          <li key={l.id}>
                            <NavLink to={`/lektion/${l.id}`} className={`${s.tocLink} ${s.tocLesson}`}>
                              <span className={s.tocNum}>§ {m.number}.{l.number}</span><span>{l.title}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <hr className={s.tocRule} />
      <ul className={s.tocList}>
        <li><NavLink to="/sitzung" className={s.tocLink}>Übungssitzung</NavLink></li>
        <li><NavLink to="/stand" className={s.tocLink}>Lernstand</NavLink></li>
        <li><NavLink to="/meilensteine" className={s.tocLink}>Meilensteine</NavLink></li>
        <li><NavLink to="/repertoire" className={s.tocLink}>Repertoire</NavLink></li>
        <li><NavLink to="/komposition" className={s.tocLink}>Kompositionsnotizbuch</NavLink></li>
        <li><NavLink to="/einstufung" className={s.tocLink}>Einstufung</NavLink></li>
        <li><NavLink to="/werkzeuge" className={s.tocLink}>Werkzeuge</NavLink></li>
      </ul>
      <hr className={s.tocRule} />
      <ul className={s.tocList}>
        <li><NavLink to="/glossar" className={s.tocLink}>Glossar</NavLink></li>
        <li><NavLink to="/bibliothek" className={s.tocLink}>Literatur</NavLink></li>
        <li><NavLink to="/journal" className={s.tocLink}>Übungsjournal</NavLink></li>
        <li><NavLink to="/notizen" className={s.tocLink}>Notizen und Lesezeichen</NavLink></li>
      </ul>
      <hr className={s.tocRule} />
      <ul className={s.tocList}>
        <li><NavLink to="/einstellungen" end className={s.tocLink}>Einstellungen</NavLink></li>
        <li><NavLink to="/einstellungen/daten" className={s.tocLink}>Daten und Sicherung</NavLink></li>
      </ul>
    </>
  );
}
