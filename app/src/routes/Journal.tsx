// Übungsjournal /journal (Rahmenwerk: Ziel, Ergebnis, Schwierigkeit, nächster Schritt, Körper).
// Wochenübersicht zeigt Minuten pro Tag, ohne Serien, Punkte oder Ranglisten (Rahmenwerk 12).
import { useEffect, useState } from 'react';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Notice, TextArea, TextField } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { PracticeLog, PracticeLogInput } from '../data/protocol.ts';
import { formatDate } from '../lib/format.ts';
import s from './pages.module.css';

const ACHIEVED = { yes: 'erreicht', partly: 'teilweise', no: 'nicht erreicht' } as const;
const BODY = { ok: 'locker, ohne Beschwerden', tension: 'verspannt', pain: 'Schmerz' } as const;

const localDate = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const empty = (): PracticeLogInput => ({ date: localDate(), minutes: null, goal: '', achieved: null, difficulty: '', nextStep: '', bodyState: null, objectiveId: null });

export function Journal() {
  const c = useClient();
  const logs = useQuery(['journal'], 'listPracticeLogs');
  const since = localDate(new Date(Date.now() - 6 * 86400000));
  const week = useQuery(['journal'], 'practiceMinutesByDay', since);
  const [form, setForm] = useState<PracticeLogInput>(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { document.title = 'Übungsjournal · The Guitar Compendium'; }, []);

  const save = async () => {
    setError(null);
    try {
      if (editId) await c.call('updatePracticeLog', editId, form); else await c.call('addPracticeLog', form);
      setForm(empty()); setEditId(null);
    } catch (e) { setError((e as Error).message); }
  };
  const edit = (l: PracticeLog) => { setEditId(l.id); setForm({ date: l.date, minutes: l.minutes, goal: l.goal ?? '', achieved: l.achieved, difficulty: l.difficulty ?? '', nextStep: l.nextStep ?? '', bodyState: l.bodyState, objectiveId: l.objectiveId }); };
  const days = Array.from({ length: 7 }, (_, i) => localDate(new Date(Date.now() - (6 - i) * 86400000)));
  const max = Math.max(30, ...(week.data ?? []).map((d) => d.minutes));
  const set = <K extends keyof PracticeLogInput>(k: K, v: PracticeLogInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <BookLayout running="Übungsjournal">
      <ChapterHead title="Übungsjournal" subtitle="Was du geübt hast, was gelang, was als Nächstes kommt" />
      <Label>Die letzten sieben Tage</Label>
      <div className={s.week} role="img" aria-label={days.map((d) => `${formatDate(d)}: ${week.data?.find((x) => x.date === d)?.minutes ?? 0} Minuten`).join(', ')}>
        {days.map((d) => {
          const m = week.data?.find((x) => x.date === d)?.minutes ?? 0;
          return <div key={d}><div className={s.weekBar}><span style={{ height: `${(m / max) * 100}%` }} /></div><div>{new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short' })}</div><div className={s.muted}>{m || ''}</div></div>;
        })}
      </div>
      <Wochenrueckblick />

      <form onSubmit={(e) => { e.preventDefault(); void save(); }} aria-label={editId ? 'Eintrag bearbeiten' : 'Neuer Eintrag'}>
        <Label as="h2">{editId ? 'Eintrag bearbeiten' : 'Neuer Eintrag'}</Label>
        <div className={s.formGrid}>
          <TextField label="Datum" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} required />
          <TextField label="Minuten" type="number" min={0} max={1440} inputMode="numeric" value={form.minutes ?? ''}
            onChange={(e) => set('minutes', e.target.value === '' ? null : Number(e.target.value))} />
        </div>
        <TextArea label="Ziel der Sitzung" rows={2} value={form.goal ?? ''} onChange={(e) => set('goal', e.target.value)} />
        <fieldset className={s.fieldset}>
          <legend>Ergebnis</legend>
          <div className={s.radios}>
            {(Object.keys(ACHIEVED) as (keyof typeof ACHIEVED)[]).map((k) => (
              <label key={k}><input type="radio" name="achieved" checked={form.achieved === k} onChange={() => set('achieved', k)} />{ACHIEVED[k]}</label>
            ))}
          </div>
        </fieldset>
        <TextArea label="Was war schwierig?" rows={2} value={form.difficulty ?? ''} onChange={(e) => set('difficulty', e.target.value)} />
        <TextArea label="Nächster Schritt" rows={2} value={form.nextStep ?? ''} onChange={(e) => set('nextStep', e.target.value)} />
        <fieldset className={s.fieldset}>
          <legend>Körper</legend>
          <div className={s.radios}>
            {(Object.keys(BODY) as (keyof typeof BODY)[]).map((k) => (
              <label key={k}><input type="radio" name="body" checked={form.bodyState === k} onChange={() => set('bodyState', k)} />{BODY[k]}</label>
            ))}
          </div>
        </fieldset>
        {form.bodyState === 'pain' && (
          <Notice tone="warn" title="Schmerz ist ein Warnsignal">
            <p>Pausiere und spiele nicht durch den Schmerz. Halten Beschwerden an, lass sie ärztlich abklären.</p>
          </Notice>
        )}
        <div className={s.formGrid}>
          <div><Button type="submit" variant="primary">{editId ? 'Änderung speichern' : 'Eintrag speichern'}</Button>
            {editId && <Button variant="text" onClick={() => { setEditId(null); setForm(empty()); }}>Abbrechen</Button>}</div>
        </div>
        {error && <p role="alert" className={s.muted} style={{ color: 'var(--oxblood)' }}>{error}</p>}
      </form>

      <Label>Einträge</Label>
      {logs.data?.length === 0 && <p className={s.muted}>Noch keine Einträge.</p>}
      {logs.data?.map((l) => (
        <article key={l.id} className={s.entry} aria-label={`Eintrag vom ${formatDate(l.date)}`}>
          <div className={s.entryDate}>{new Date(l.date + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{l.minutes !== null && ` · ${l.minutes} Minuten`}</div>
          <dl>
            {l.goal && <><dt>Ziel</dt><dd>{l.goal}</dd></>}
            {l.achieved && <><dt>Ergebnis</dt><dd>{ACHIEVED[l.achieved]}</dd></>}
            {l.difficulty && <><dt>Schwierig</dt><dd>{l.difficulty}</dd></>}
            {l.nextStep && <><dt>Nächster Schritt</dt><dd>{l.nextStep}</dd></>}
            {l.bodyState && <><dt>Körper</dt><dd>{BODY[l.bodyState]}</dd></>}
          </dl>
          <Button variant="text" onClick={() => edit(l)}>Bearbeiten</Button>
          <Button variant="text" danger onClick={() => void c.call('deletePracticeLog', l.id)}>Löschen</Button>
        </article>
      ))}
    </BookLayout>
  );
}

/** Wochenrückblick (Roadmap 4.3): ruhig, nur Zahlen aus den eigenen Daten, keine Serien oder Punkte. */
function Wochenrueckblick() {
  const q = useQuery(['learning', 'journal'], 'weeklyReview');
  const r = q.data;
  if (!r) return null;
  const nothing = r.attempts === 0 && r.daysPracticed === 0 && r.minutes === 0;
  return (
    <section aria-labelledby="rueckblick">
      <Label id="rueckblick">Wochenrückblick</Label>
      {nothing ? <p className={s.body}>In den letzten sieben Tagen gibt es noch keine Übungsdaten.</p> : (
        <ul className={s.plainList}>
          <li>Geübt an {r.daysPracticed} {r.daysPracticed === 1 ? 'Tag' : 'Tagen'}{r.minutes ? `, ${r.minutes} Minuten im Journal eingetragen` : ''}.</li>
          {r.attempts > 0 && <li>{r.attempts} Aufgaben, davon {r.correct} richtig ({Math.round((r.correct / r.attempts) * 100)} %).</li>}
          {r.mastered.length > 0 && <li>Neu gemeistert: {r.mastered.map((m) => m.title).join('; ')}.</li>}
          {r.tempo.filter((t) => t.to > t.from).map((t) => <li key={t.id}>{t.title}: sauber von {t.from} auf {t.to} Schläge pro Minute.</li>)}
          {r.endangered.length > 0 && <li>Zu wiederholen: {r.endangered.map((m) => m.title).join('; ')}. Sie stehen im Tagesplan vorn.</li>}
          {r.pain > 0 && <li>Du hast {r.pain}-mal Schmerz eingetragen. Bitte Pausen einhalten und anhaltende Beschwerden ärztlich abklären lassen.</li>}
        </ul>
      )}
    </section>
  );
}
