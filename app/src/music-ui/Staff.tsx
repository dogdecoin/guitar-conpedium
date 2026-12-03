// Notenzeile mit VexFlow (DESIGN_SYSTEM 6.1): oktavierender Violinschlüssel, auf Wunsch mit Tabulatur.
// VexFlow wird erst geladen, wenn eine Notenzeile sichtbar wird (eigenes Bundle, ca. 1 MB mit Schrift).
import { useEffect, useRef, useState } from 'react';
import { parseNotation, assignFrets, durationValue, type Notation, type NotationEvent, type PitchedNote } from '../../../db/src/music/notation.ts';
import { nameDe } from '../../../db/src/music/core.ts';
import s from './music.module.css';

type VF = typeof import('vexflow/bravura');
let vfPromise: Promise<VF> | null = null;
function loadVexFlow(): Promise<VF> {
  vfPromise ??= import('vexflow/bravura').then(async (m) => {
    await document.fonts.load('30px Bravura').catch(() => undefined);
    return m;
  });
  return vfPromise;
}

const ACC: Record<number, string> = { [-2]: 'bb', [-1]: 'b', 1: '#', 2: '##' };
const vfKey = (p: PitchedNote) => `${p.note.letter.toLowerCase()}/${p.octave}`;
const vfDur = (e: NotationEvent) => String(e.dur.den) + 'd'.repeat(e.dur.dots) + (e.kind === 'rest' ? 'r' : '');

/** Lesbare Beschreibung für Screenreader: „Takt 1: C E G H (Ganze)…" */
export function describeNotation(n: Notation): string {
  const DUR: Record<number, string> = { 1: 'Ganze', 2: 'Halbe', 4: 'Viertel', 8: 'Achtel', 16: 'Sechzehntel', 32: 'Zweiunddreißigstel' };
  return n.measures.map((m, i) => `Takt ${i + 1}: ` + m.map((e) => {
    const d = (e.dur.dots ? 'punktierte ' : '') + DUR[e.dur.den];
    if (e.kind === 'rest') return `${d} Pause`;
    return `${e.notes.map((p) => nameDe(p.note) + p.octave).join(' ')} (${d})`;
  }).join(', ')).join('; ');
}

export type Clef = 'violin-8' | 'violin' | 'bass';
const CLEF_NAME: Record<Clef, string> = { 'violin-8': 'oktavierender Violinschlüssel', violin: 'Violinschlüssel', bass: 'Bassschlüssel' };

/** Taktlänge (in Ganzen) als ganzzahlige Zählzeiten: Viertel, sonst Achtel oder Sechzehntel (z. B. 7/8). */
function voiceTime(beats: number): { numBeats: number; beatValue: number } {
  for (const v of [4, 8, 16]) { const n = Math.round(beats * v * 1000) / 1000; if (Number.isInteger(n)) return { numBeats: Math.max(1, n), beatValue: v }; }
  return { numBeats: Math.max(1, Math.round(beats * 16)), beatValue: 16 };
}

export function Staff({ source, time = '4/4', tab = false, caption, clef = 'violin-8' }: { source: string; time?: string; tab?: boolean; caption?: string; clef?: Clef }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [width, setWidth] = useState(0);
  let notation: Notation | null = null;
  let parseError: string | null = null;
  try { notation = parseNotation(source); } catch (e) { parseError = (e as Error).message; }

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el || !notation || width < 50) return;
    let cancelled = false;
    loadVexFlow().then((VF) => {
      if (cancelled) return;
      el.querySelector('svg')?.remove();
      try {
        render(VF, el, notation!, time, tab && clef === 'violin-8', width, clef);
      } catch (e) {
        setError((e as Error).message);
      }
    }, (e: Error) => setError('Notensatz konnte nicht geladen werden: ' + e.message));
    return () => { cancelled = true; };
  }, [source, time, tab, width, clef]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = notation ? describeNotation(notation) : '';
  return (
    <figure className={s.figure}>
      <div ref={host} className={s.staff} role="img" aria-label={`Notenbeispiel${clef === 'violin-8' ? '' : ` (${CLEF_NAME[clef]})`}. ${label}`} />
      {(parseError || error) && <p className={s.error} role="alert">{parseError ?? error}</p>}
      {caption && <figcaption className={s.caption}>{caption}</figcaption>}
    </figure>
  );
}

function render(VF: VF, el: HTMLDivElement, n: Notation, time: string, tab: boolean, avail: number, clef: Clef) {
  const vfClef = clef === 'bass' ? 'bass' : 'treble';
  const { Renderer, Stave, StaveNote, TabStave, TabNote, Voice, Formatter, Accidental, Dot, StaveConnector } = VF;
  const measures = n.measures;
  // Taktbreite nach Anzahl der Ereignisse; Zeilenumbruch, wenn die Breite nicht reicht.
  const want = measures.map((m, i) => 50 + m.length * 38 + (i === 0 ? 70 : 0));
  const lines: number[][] = [];
  let cur: number[] = [], used = 0;
  want.forEach((w, i) => {
    if (cur.length && used + w > avail - 10) { lines.push(cur); cur = []; used = 0; }
    cur.push(i); used += w + (cur.length === 1 && i !== 0 ? 70 : 0);
  });
  if (cur.length) lines.push(cur);
  const lineH = tab ? 230 : 130;
  const renderer = new Renderer(el, Renderer.Backends.SVG);
  renderer.resize(avail, lines.length * lineH + 10);
  const ctx = renderer.getContext();
  ctx.setFillStyle('currentColor');
  ctx.setStrokeStyle('currentColor');
  lines.forEach((idxs, li) => {
    const y = li * lineH + 10;
    const total = idxs.reduce((a, i) => a + want[i] + (li > 0 && i === idxs[0] ? 70 : 0), 0);
    const scale = Math.min(1.6, (avail - 10) / total);
    let x = 5;
    idxs.forEach((mi, k) => {
      const w = (want[mi] + (k === 0 && mi !== 0 ? 70 : 0)) * scale;
      const stave = new Stave(x, y, w);
      if (k === 0) { if (clef === 'violin-8') stave.addClef('treble', 'default', '8vb'); else stave.addClef(vfClef); }
      if (mi === 0 && time !== 'frei') stave.addTimeSignature(time);
      if (mi === measures.length - 1) stave.setEndBarType(3);
      stave.setContext(ctx).draw();
      const events = measures[mi];
      const notes = events.map((e) => {
        const sn = new StaveNote({ keys: e.kind === 'rest' ? [clef === 'bass' ? 'd/3' : 'b/4'] : e.notes.map(vfKey), duration: vfDur(e), clef: vfClef });
        if (e.kind !== 'rest') e.notes.forEach((p, j) => { const a = ACC[p.note.accidental]; if (a) sn.addModifier(new Accidental(a), j); });
        for (let d = 0; d < e.dur.dots; d++) Dot.buildAndAttach([sn], { all: true });
        return sn;
      });
      const beats = events.reduce((a, e) => a + durationValue(e.dur), 0);
      const voice = new Voice(voiceTime(beats)).setMode(Voice.Mode.SOFT).addTickables(notes);
      let tabStave: InstanceType<VF['TabStave']> | null = null;
      let tabVoice: InstanceType<VF['Voice']> | null = null;
      if (tab) {
        tabStave = new TabStave(x, y + 100, w);
        if (k === 0) tabStave.addClef('tab');
        if (mi === measures.length - 1) tabStave.setEndBarType(3);
        tabStave.setContext(ctx).draw();
        const tabNotes = events.map((e) => {
          if (e.kind === 'rest') return new TabNote({ positions: [{ str: 1, fret: 'X' }], duration: vfDur(e) }).setGhost(true);
          const pos = assignFrets(e.notes);
          if (!pos) throw new Error('Tabulatur: nicht greifbar');
          return new TabNote({ positions: pos.map((p) => ({ str: p.string, fret: p.fret })), duration: String(e.dur.den) });
        });
        tabVoice = new Voice(voiceTime(beats)).setMode(Voice.Mode.SOFT).addTickables(tabNotes);
        if (k === 0) new StaveConnector(stave, tabStave).setType('bracket').setContext(ctx).draw();
      }
      const fmt = new Formatter();
      fmt.joinVoices([voice]);
      if (tabVoice) fmt.joinVoices([tabVoice]);
      fmt.format(tabVoice ? [voice, tabVoice] : [voice], w - (stave.getNoteStartX() - x) - 14);
      voice.draw(ctx, stave);
      if (tabVoice && tabStave) tabVoice.draw(ctx, tabStave);
      x += w;
    });
  });
  const svg = el.querySelector('svg');
  if (svg) { svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('width'); svg.setAttribute('viewBox', `0 0 ${avail} ${lines.length * lineH + 10}`); svg.style.width = '100%'; svg.style.height = 'auto'; }
}
