// Kleine Inline-Bausteine: Tonname, Akkordsymbol, römische Stufenziffer.
import type { Note } from '../../../db/src/music/core.ts';
import { noteName } from './theory.ts';
import { useNaming } from './naming.tsx';
import s from './music.module.css';

export function NoteName({ note }: { note: Note }) {
  return <span className={s.noteName}>{noteName(note, useNaming())}</span>;
}

/** Akkordsymbol: Grundton + Typ; Zusätze wie maj7, ♭5 hochgestellt (Lead-Sheet-Satz). */
export function ChordSymbol({ root, symbol }: { root: Note; symbol: string }) {
  const m = /^(m(?!aj)|°|\+|ø)?(.*)$/.exec(symbol)!;
  return (
    <span className={s.chordSymbol}>
      {noteName(root, useNaming())}{m[1] ?? ''}{m[2] && <sup>{m[2]}</sup>}
    </span>
  );
}

/** Römische Stufenziffer mit optionaler Bezifferung (z. B. V⁶₅). */
export function RomanNumeral({ degree, figure }: { degree: string; figure?: string }) {
  const [top, bottom] = figure?.split('/') ?? [];
  return (
    <span className={s.roman}>
      {degree}
      {top && <span className={s.figured}><span>{top}</span>{bottom && <span>{bottom}</span>}</span>}
    </span>
  );
}
