// Lokale Aufnahmen als Dateien im privaten Speicher des Browsers (OPFS, Ordner „aufnahmen").
// Audio verlässt das Gerät nie (Architektur 15); die Datenbank hält nur den Verweis (recordings.blob_ref).

const DIR = 'aufnahmen';
const MAX_BYTES = 50 * 1024 * 1024;

async function dir(): Promise<FileSystemDirectoryHandle> {
  if (!navigator.storage?.getDirectory) throw new Error('Dieser Browser kann keine Dateien lokal ablegen.');
  return (await navigator.storage.getDirectory()).getDirectoryHandle(DIR, { create: true });
}

export function newRecordingRef(prefix: string, mime: string): string {
  const ext = mime.includes('ogg') ? 'ogg' : mime.includes('mp4') || mime.includes('m4a') || mime.includes('aac') ? 'm4a' : mime.includes('mpeg') ? 'mp3' : mime.includes('wav') ? 'wav' : 'webm';
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${Date.now().toString(36)}-${rand}.${ext}`;
}

export async function saveRecording(ref: string, blob: Blob): Promise<void> {
  if (blob.size > MAX_BYTES) throw new Error('Die Aufnahme ist größer als 50 MB.');
  const fh = await (await dir()).getFileHandle(ref, { create: true });
  const w = await fh.createWritable();
  await w.write(blob);
  await w.close();
}

export async function loadRecording(ref: string): Promise<File | null> {
  try { return await (await (await dir()).getFileHandle(ref)).getFile(); } catch { return null; }
}

export async function removeRecording(ref: string): Promise<void> {
  try { await (await dir()).removeEntry(ref); } catch { /* schon entfernt */ }
}

/** Dauer einer Audiodatei in Sekunden (null, wenn der Browser sie nicht lesen kann). */
export function audioDuration(blob: Blob): Promise<number | null> {
  return new Promise((resolve) => {
    const a = new Audio();
    const url = URL.createObjectURL(blob);
    const done = (v: number | null) => { URL.revokeObjectURL(url); resolve(v); };
    a.preload = 'metadata';
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? Math.round(a.duration * 10) / 10 : null);
    a.onerror = () => done(null);
    a.src = url;
  });
}
