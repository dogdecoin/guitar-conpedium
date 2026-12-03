// Dateien speichern: Speicherdialog, wo der Browser ihn anbietet (Chromium), sonst Download.
type SavePicker = (o: { suggestedName: string; types?: { description: string; accept: Record<string, string[]> }[] }) =>
  Promise<{ createWritable(): Promise<{ write(d: Blob): Promise<void>; close(): Promise<void> }>; name: string }>;

export type SaveResult = { saved: true; name: string } | { saved: false };

export async function saveFile(data: Uint8Array | string, name: string, mime: string): Promise<SaveResult> {
  const blob = new Blob([data as BlobPart], { type: mime });
  const picker = (window as unknown as { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
  if (picker) {
    try {
      const ext = name.slice(name.lastIndexOf('.'));
      const handle = await picker({ suggestedName: name, types: [{ description: 'Compendium-Sicherung', accept: { [mime]: [ext] } }] });
      const w = await handle.createWritable();
      await w.write(blob);
      await w.close();
      return { saved: true, name: handle.name };
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return { saved: false };
      // sonst auf Download zurückfallen
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return { saved: true, name };
}
