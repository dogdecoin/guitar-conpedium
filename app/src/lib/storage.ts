// Status des Browserspeichers (Architektur 8.1).
import { useCallback, useEffect, useState } from 'react';

export interface StorageState { persisted: boolean | null; usage: number | null; quota: number | null; supported: boolean }

export async function readStorage(): Promise<StorageState> {
  const sm = navigator.storage;
  if (!sm) return { persisted: null, usage: null, quota: null, supported: false };
  const [persisted, est] = await Promise.all([sm.persisted?.() ?? Promise.resolve(null), sm.estimate?.() ?? Promise.resolve(undefined)]);
  return { persisted, usage: est?.usage ?? null, quota: est?.quota ?? null, supported: true };
}

/** Bittet den Browser, den Speicher nicht automatisch zu räumen. */
export async function requestPersist(): Promise<boolean> {
  try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; }
}

export function useStorage(): StorageState & { refresh: () => void; request: () => Promise<boolean> } {
  const [s, setS] = useState<StorageState>({ persisted: null, usage: null, quota: null, supported: true });
  const refresh = useCallback(() => { void readStorage().then(setS); }, []);
  useEffect(refresh, [refresh]);
  const request = useCallback(async () => { const r = await requestPersist(); refresh(); return r; }, [refresh]);
  return { ...s, refresh, request };
}
