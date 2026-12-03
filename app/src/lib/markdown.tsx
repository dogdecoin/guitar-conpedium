// Kleiner, sicherer Markdown-Renderer für Lehrtexte (ohne innerHTML).
// Unterstützt: Absätze, Überschriften (#–####), Listen (- / 1.), Zitate (>), Tabellen (|),
// Inline: **fett**, *kursiv*, `Code`, [Text](Ziel). Mehr braucht der Lehrtext nicht; alles andere bleibt Text.
// Direktiven (:::name{a=b} … :::) werden als eigener Block erkannt und über `directive` gezeichnet.
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';

type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; level: number; text: string }
  | { t: 'ul' | 'ol'; items: string[] }
  | { t: 'quote'; text: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'directive'; d: MdDirective };

export interface MdDirective { name: string; attrs: Record<string, string>; body: string }

export function parseAttrs(s: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of s.matchAll(/([a-zäöüß_-]+)=(?:"([^"]*)"|(\S+))/gi)) out[m[1]] = m[2] ?? m[3];
  return out;
}
const DIRECTIVE = /^:::([a-zäöü]+)(?:\{([^}]*)\})?\s*$/;

export function parseBlocks(md: string): Block[] {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out: Block[] = [];
  let i = 0;
  const isTable = (l: string) => /^\s*\|.*\|\s*$/.test(l);
  const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const dm = DIRECTIVE.exec(line);
    if (dm) {
      const body: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') body.push(lines[i++]);
      i++;
      out.push({ t: 'directive', d: { name: dm[1], attrs: parseAttrs(dm[2] ?? ''), body: body.join('\n').trim() } });
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) { out.push({ t: 'h', level: h[1].length, text: h[2] }); i++; continue; }
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items: string[] = [];
      while (i < lines.length && lines[i].trim()) {
        const m = ordered ? /^\s*\d+[.)]\s+(.*)$/.exec(lines[i]) : /^\s*[-*]\s+(.*)$/.exec(lines[i]);
        if (m) items.push(m[1]); else if (items.length) items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      out.push({ t: ordered ? 'ol' : 'ul', items });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push({ t: 'quote', text: q.join(' ') });
      continue;
    }
    if (isTable(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTable(lines[i])) rows.push(cells(lines[i++]));
      out.push({ t: 'table', head, rows });
      continue;
    }
    const p: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4})\s/.test(lines[i]) && !/^\s*([-*]|\d+[.)])\s+/.test(lines[i]) && !/^\s*>/.test(lines[i]) && !isTable(lines[i]) && !DIRECTIVE.test(lines[i])) p.push(lines[i++].trim());
    out.push({ t: 'p', text: p.join(' ') });
  }
  return out;
}

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*|_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))/g;

export function inline(text: string, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyPrefix}${n++}`;
    if (m[1]) out.push(<code key={key}>{tok.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={key}>{inline(tok.slice(2, -2), key)}</strong>);
    else if (m[3]) out.push(<em key={key}>{inline(tok.slice(1, -1), key)}</em>);
    else {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok)!;
      const [label, href] = [lm[1], lm[2]];
      if (href.startsWith('/')) out.push(<Link key={key} to={href}>{inline(label, key)}</Link>);
      else if (/^https?:\/\//.test(href)) out.push(<a key={key} href={href} target="_blank" rel="noreferrer noopener">{inline(label, key)}</a>);
      else out.push(<Fragment key={key}>{label}</Fragment>);
    }
    last = m.index! + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Rendert Markdown; headingOffset verschiebt Überschriftenebenen (z. B. # → h3 bei Offset 2). */
export function Markdown({ md, headingOffset = 2, className, directive }: {
  md: string; headingOffset?: number; className?: string; directive?: (d: MdDirective, key: number) => ReactNode;
}) {
  const blocks = parseBlocks(md);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p': return <p key={i}>{inline(b.text, `p${i}-`)}</p>;
          case 'h': {
            const level = Math.min(6, b.level + headingOffset);
            const H = `h${level}` as 'h3';
            return <H key={i}>{inline(b.text, `h${i}-`)}</H>;
          }
          case 'ul': return <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `u${i}-${j}-`)}</li>)}</ul>;
          case 'ol': return <ol key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `o${i}-${j}-`)}</li>)}</ol>;
          case 'directive': return <Fragment key={i}>{directive ? directive(b.d, i) : null}</Fragment>;
          case 'quote': return <blockquote key={i}><p>{inline(b.text, `q${i}-`)}</p></blockquote>;
          case 'table': return (
            <div key={i} className="md-table" tabIndex={0} role="region" aria-label="Tabelle (seitlich verschiebbar)">
              <table>
                <thead><tr>{b.head.map((c, j) => <th key={j}>{inline(c, `th${i}-${j}-`)}</th>)}</tr></thead>
                <tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{inline(c, `td${i}-${k}-${j}-`)}</td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
      })}
    </div>
  );
}

/** Nur Inline-Markdown (für einzeilige Texte wie Lernziele oder Modul-Metadaten). */
export function Inline({ md }: { md: string }) {
  return <>{inline(md)}</>;
}
