// React-Anbindung der Datenschicht: Kontext, Phasen-Hook und kleiner Abfrage-Cache (Architektur 11).
import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { DataClient, Phase } from './client.ts';
import type { DataApi, Method } from './protocol.ts';

const Ctx = createContext<DataClient | null>(null);

export function DataProvider({ client, children }: { client: DataClient; children: ReactNode }) {
  return <Ctx.Provider value={client}>{children}</Ctx.Provider>;
}

export function useClient(): DataClient {
  const c = useContext(Ctx);
  if (!c) throw new Error('DataProvider fehlt');
  return c;
}

export function usePhase(): Phase {
  const c = useClient();
  return useSyncExternalStore((fn) => c.onPhase(fn), () => c.phase);
}

export type QueryState<T> = { data?: T; error?: Error; loading: boolean; reload: () => void };

/**
 * Lädt Daten über eine lesende Worker-Methode und lädt neu, wenn eine Schreibmethode
 * einen der angegebenen Bereiche (tags) verändert.
 */
export function useQuery<M extends Method>(tags: string[], method: M, ...args: Parameters<DataApi[M]>): QueryState<ReturnType<DataApi[M]>> {
  const c = useClient();
  const [state, setState] = useState<{ data?: ReturnType<DataApi[M]>; error?: Error; loading: boolean; key?: string }>({ loading: true });
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(args);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => c.onChange((changed) => {
    if (changed.includes('*') || changed.some((t) => tags.includes(t))) reload();
  }), [c, reload, tags.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let alive = true;
    // Neue Argumente (z. B. andere Lektion): alte Daten nicht weiter anzeigen. Gleiche Argumente: alte Daten stehen lassen, bis neue da sind.
    setState((s) => (s.key === key ? { ...s, loading: true } : { loading: true, key }));
    c.call(method, ...args).then(
      (data) => alive && setState({ data, loading: false, key }),
      (error: Error) => alive && setState({ error, loading: false, key }),
    );
    return () => { alive = false; };
  }, [c, method, key, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const { key: _k, ...rest } = state;
  return { ...rest, reload };
}
