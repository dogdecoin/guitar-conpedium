// Mikrofon (Roadmap 5.5): nur wenn in den Einstellungen eingeschaltet. Der Ton wird im Browser ausgewertet,
// nichts wird gespeichert, außer der Nutzer nimmt ausdrücklich eine Aufnahme auf (Architektur 15).
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { audioContext } from './audio.ts';
import { detectPitch, freqToMidi, type PitchResult } from '../engine/pitch.ts';

const MicCtx = createContext(false);
export function MicProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return <MicCtx.Provider value={enabled}>{children}</MicCtx.Provider>;
}
/** Ist das Mikrofon in den Einstellungen eingeschaltet? */
export const useMicEnabled = () => useContext(MicCtx);
export const micSupported = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

export interface MicInput { stream: MediaStream; analyser: AnalyserNode; sampleRate: number; close(): void }

export async function openMic(): Promise<MicInput> {
  if (!micSupported()) throw new Error('Dieser Browser bietet keinen Mikrofonzugang.');
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    const name = (e as DOMException).name;
    throw new Error(name === 'NotAllowedError' ? 'Der Mikrofonzugriff wurde abgelehnt. Du kannst ihn in den Website-Einstellungen des Browsers erlauben.' : 'Kein Mikrofon gefunden.');
  }
  const ctx = audioContext();
  const src = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 4096;
  src.connect(analyser);
  return { stream, analyser, sampleRate: ctx.sampleRate, close: () => { src.disconnect(); stream.getTracks().forEach((t) => t.stop()); } };
}

export interface LivePitch { result: PitchResult | null; midi: number | null; cents: number | null }

/** Fortlaufende Tonhöhe, solange `active` gilt. */
export function useLivePitch(active: boolean): { pitch: LivePitch; error: string | null } {
  const [pitch, setPitch] = useState<LivePitch>({ result: null, midi: null, cents: null });
  const [error, setError] = useState<string | null>(null);
  const mic = useRef<MicInput | null>(null);
  useEffect(() => {
    if (!active) return;
    let stop = false, raf = 0;
    setError(null);
    void openMic().then((m) => {
      if (stop) { m.close(); return; }
      mic.current = m;
      const buf = new Float32Array(m.analyser.fftSize);
      const tick = () => {
        if (stop) return;
        m.analyser.getFloatTimeDomainData(buf);
        const r = detectPitch(buf, m.sampleRate);
        const f = r ? freqToMidi(r.freq) : null;
        setPitch({ result: r, midi: f?.midi ?? null, cents: f?.cents ?? null });
        raf = requestAnimationFrame(tick);
      };
      tick();
    }, (e: Error) => setError(e.message));
    return () => { stop = true; cancelAnimationFrame(raf); mic.current?.close(); mic.current = null; };
  }, [active]);
  return { pitch, error };
}

/** Aufnahme mit MediaRecorder; liefert die Datei beim Anhalten. */
export async function startRecorder(): Promise<{ stop(): Promise<Blob> }> {
  if (typeof MediaRecorder === 'undefined') throw new Error('Dieser Browser kann nicht aufnehmen.');
  const m = await openMic();
  const rec = new MediaRecorder(m.stream);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.start();
  return {
    stop: () => new Promise<Blob>((resolve) => {
      rec.onstop = () => { m.close(); resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); };
      rec.stop();
    }),
  };
}
