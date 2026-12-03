// Aufnahmen zu einem Stück oder einer Komposition: Datei hinzufügen, anhören, herunterladen, löschen.
import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { RecordingRow } from '../data/protocol.ts';
import { audioDuration, loadRecording, newRecordingRef, removeRecording, saveRecording } from '../audio/recordings.ts';
import { formatDate } from '../lib/format.ts';
import { startRecorder, useMicEnabled, micSupported } from '../audio/mic.tsx';
import s from './pages.module.css';

export function Aufnahmen({ ownerType, ownerId, title }: { ownerType: 'repertoire' | 'composition'; ownerId: number; title: string }) {
  const c = useClient();
  const q = useQuery(['recordings'], 'listRecordings', ownerType, ownerId);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const mic = useMicEnabled() && micSupported() && typeof MediaRecorder !== 'undefined';
  const rec = useRef<{ stop(): Promise<Blob> } | null>(null);
  const [recording, setRecording] = useState(false);
  const toggleRec = async () => {
    setError(null);
    try {
      if (!rec.current) { rec.current = await startRecorder(); setRecording(true); return; }
      const blob = await rec.current.stop();
      rec.current = null; setRecording(false);
      await add(blob);
    } catch (e) { rec.current = null; setRecording(false); setError((e as Error).message); }
  };
  useEffect(() => () => { void rec.current?.stop(); }, []);

  const add = async (blob: Blob) => {
    setError(null); setBusy(true);
    try {
      const ref = newRecordingRef(`${ownerType === 'repertoire' ? 'rep' : 'komp'}-${ownerId}`, blob.type);
      await saveRecording(ref, blob);
      await c.call('addRecording', ownerType, ownerId, ref, await audioDuration(blob));
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div aria-label={`Aufnahmen: ${title}`} role="group">
      {q.data?.length === 0 && <p className={s.muted}>Noch keine Aufnahmen.</p>}
      <ul className={s.plainList}>{q.data?.map((r) => <Aufnahme key={r.id} r={r} title={title} />)}</ul>
      <input ref={input} type="file" accept="audio/*" hidden aria-label="Audiodatei wählen" onChange={(e) => { const f = e.target.files?.[0]; if (f) void add(f); e.target.value = ''; }} />
      <div className={s.row}>
        {mic && <Button variant={recording ? 'primary' : 'secondary'} disabled={busy} onClick={() => void toggleRec()}>{recording ? '■ Aufnahme beenden und speichern' : '● Aufnehmen'}</Button>}
        <Button disabled={busy || recording} onClick={() => input.current?.click()}>Audiodatei hinzufügen</Button>
      </div>
      {recording && <p role="status" className={s.muted}>Aufnahme läuft. Gespeichert wird erst beim Beenden.</p>}
      {error && <p role="alert" className={s.muted} style={{ color: 'var(--oxblood)' }}>{error}</p>}
      <p className={s.muted}>Aufnahmen bleiben auf diesem Gerät. Die Datei-Sicherung enthält nur die Verweise; wichtige Aufnahmen bitte zusätzlich herunterladen.</p>
    </div>
  );
}

function Aufnahme({ r, title }: { r: RecordingRow; title: string }) {
  const c = useClient();
  const [url, setUrl] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let u: string | null = null;
    void loadRecording(r.blobRef).then((f) => { if (f) { u = URL.createObjectURL(f); setUrl(u); } else setMissing(true); });
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [r.blobRef]);
  const label = `Aufnahme vom ${formatDate(r.createdAt)}${r.durationS ? `, ${Math.round(r.durationS)} s` : ''}`;
  return (
    <li className={s.recording}>
      <span>{label}</span>
      {url && <audio controls src={url} preload="metadata" aria-label={`${title}: ${label}`} />}
      {missing && <span className={s.muted}>Datei fehlt auf diesem Gerät.</span>}
      {url && <a href={url} download={`${title} ${r.createdAt.slice(0, 10)}.${r.blobRef.split('.').pop()}`}>Herunterladen</a>}
      <Button variant="text" danger onClick={async () => { const ref = await c.call('deleteRecording', r.id); if (ref) await removeRecording(ref); }}>Löschen</Button>
    </li>
  );
}
