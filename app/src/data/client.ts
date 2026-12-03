// Verbindung zum Daten-Worker: Start, RPC, Ein-Tab-Sperre (Architektur 7.2, 7.3).
import { WRITES, type DataApi, type Method, type Request, type Response, type StatusInfo, type WorkerEvent } from './protocol.ts';

export type Phase =
  | { kind: 'starting' }
  | { kind: 'ready'; status: StatusInfo }
  | { kind: 'elsewhere'; handedOver: boolean }
  | { kind: 'fatal'; message: string; code: string };

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void };

const LOCK = 'compendium-db';
const CHANNEL = 'compendium';

export class DataClient {
  private worker: Worker | null = null;
  private pending = new Map<number, Pending>();
  private nextId = 1;
  private phaseListeners = new Set<() => void>();
  private changeListeners = new Set<(tags: string[]) => void>();
  private releaseLock: (() => void) | null = null;
  private channel: BroadcastChannel | null = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL) : null;
  phase: Phase = { kind: 'starting' };

  constructor(private readonly createWorker: () => Worker) {
    if (this.channel) this.channel.onmessage = (ev) => { if (ev.data === 'release-request') void this.handOver(); };
  }

  /** Startet die Datenbank, wenn kein anderer Tab sie geöffnet hat. */
  start(): void {
    if (!('locks' in navigator)) { this.spawn(); return; }
    void navigator.locks.request(LOCK, { ifAvailable: true }, (lock) => {
      if (!lock) { this.setPhase({ kind: 'elsewhere', handedOver: false }); return; }
      return this.holdLock();
    });
  }

  /** Bittet den anderen Tab, die Datenbank freizugeben, und übernimmt sie. */
  takeOver(): void {
    this.setPhase({ kind: 'starting' });
    this.channel?.postMessage('release-request');
    void navigator.locks.request(LOCK, () => this.holdLock());
  }

  private holdLock(): Promise<void> {
    return new Promise<void>((resolve) => { this.releaseLock = resolve; this.spawn(); });
  }

  private async handOver(): Promise<void> {
    if (!this.worker || !this.releaseLock) return;
    try { await this.call('close'); } catch { /* Worker evtl. schon beendet */ }
    this.worker.terminate();
    this.worker = null;
    this.rejectAll('Die Datenbank wurde an ein anderes Fenster übergeben.');
    this.setPhase({ kind: 'elsewhere', handedOver: true });
    const release = this.releaseLock;
    this.releaseLock = null;
    release();
  }

  private spawn(): void {
    const w = this.createWorker();
    this.worker = w;
    w.onmessage = (ev: MessageEvent<Response | WorkerEvent>) => {
      const m = ev.data;
      if ('type' in m) {
        if (m.type === 'ready') this.setPhase({ kind: 'ready', status: m.status });
        else if (m.type === 'fatal') this.setPhase({ kind: 'fatal', message: m.message, code: m.code });
        return;
      }
      const p = this.pending.get(m.id);
      if (!p) return;
      this.pending.delete(m.id);
      if (m.ok) p.resolve(m.result); else p.reject(new Error(m.error));
    };
    w.onerror = (ev) => {
      this.setPhase({ kind: 'fatal', message: ev.message || 'Der Daten-Worker konnte nicht gestartet werden.', code: 'unknown' });
    };
  }

  call<M extends Method>(method: M, ...args: Parameters<DataApi[M]>): Promise<ReturnType<DataApi[M]>> {
    const w = this.worker;
    if (!w) return Promise.reject(new Error('Die Datenbank ist nicht geöffnet.'));
    const id = this.nextId++;
    const req: Request = { id, method, args };
    const transfer = args.filter((a): a is Uint8Array => a instanceof Uint8Array).map((a) => a.buffer as ArrayBuffer);
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
      w.postMessage(req, transfer);
    }).then((r) => {
      const tags = WRITES[method];
      if (tags) this.emitChange(tags);
      return r as ReturnType<DataApi[M]>;
    });
  }

  /** Lädt den Status neu (z. B. nach Sicherung oder Wiederherstellung). */
  async refreshStatus(): Promise<StatusInfo> {
    const s = await this.call('status');
    if (this.phase.kind === 'ready') this.setPhase({ kind: 'ready', status: s });
    return s;
  }

  onPhase(fn: () => void): () => void { this.phaseListeners.add(fn); return () => this.phaseListeners.delete(fn); }
  onChange(fn: (tags: string[]) => void): () => void { this.changeListeners.add(fn); return () => this.changeListeners.delete(fn); }

  private emitChange(tags: string[]) { for (const fn of this.changeListeners) fn(tags); }
  private setPhase(p: Phase) { this.phase = p; for (const fn of this.phaseListeners) fn(); }
  private rejectAll(msg: string) { for (const p of this.pending.values()) p.reject(new Error(msg)); this.pending.clear(); }
}
