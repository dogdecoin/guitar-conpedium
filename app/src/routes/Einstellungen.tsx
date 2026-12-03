// Einstellungen /einstellungen: Profil, Tonnamen, Instrumente, tägliche Übezeit. Daten und Sicherung haben eine eigene Seite.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookLayout } from '../layout/BookLayout.tsx';
import { Button, ChapterHead, Label, Notice, TextField } from '../ui/index.tsx';
import { useClient, useQuery } from '../data/hooks.tsx';
import type { ProfileInput } from '../data/protocol.ts';
import s from './pages.module.css';

const INSTRUMENTS: [string, string][] = [['steelstring', 'Westerngitarre (Stahlsaiten)'], ['classical', 'Konzertgitarre (Nylonsaiten)'], ['electric', 'E-Gitarre']];

export function Einstellungen() {
  const c = useClient();
  const profile = useQuery(['profile'], 'getProfile');
  const [form, setForm] = useState<ProfileInput | null>(null);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);
  useEffect(() => { document.title = 'Einstellungen · The Guitar Compendium'; }, []);
  useEffect(() => { if (profile.data && !form) setForm(profile.data); }, [profile.data, form]);
  if (!form) return <BookLayout running="Einstellungen"><p role="status">Wird geladen …</p></BookLayout>;
  const set = <K extends keyof ProfileInput>(k: K, v: ProfileInput[K]) => { setMsg(null); setForm({ ...form, [k]: v }); };
  return (
    <BookLayout running="Einstellungen">
      <ChapterHead title="Einstellungen" />
      <form onSubmit={async (e) => {
        e.preventDefault();
        try { await c.call('updateProfile', form); setMsg({ tone: 'ok', text: 'Gespeichert.' }); } catch (err) { setMsg({ tone: 'warn', text: (err as Error).message }); }
      }}>
        <Label as="h2">Profil</Label>
        <TextField label="Name (optional)" value={form.displayName ?? ''} onChange={(e) => set('displayName', e.target.value)} autoComplete="off" />
        <fieldset className={s.fieldset}>
          <legend>Tonnamen</legend>
          <div className={s.radios}>
            <label><input type="radio" name="naming" checked={form.noteNaming === 'de'} onChange={() => set('noteNaming', 'de')} />deutsch (H, B, Fis, Es)</label>
            <label><input type="radio" name="naming" checked={form.noteNaming === 'intl'} onChange={() => set('noteNaming', 'intl')} />international (B, B♭, F♯, E♭)</label>
          </div>
        </fieldset>
        <fieldset className={s.fieldset}>
          <legend>Instrumente</legend>
          <div className={s.radios}>
            {INSTRUMENTS.map(([id, label]) => (
              <label key={id}><input type="checkbox" checked={form.instruments.includes(id)}
                onChange={(e) => set('instruments', e.target.checked ? [...form.instruments, id] : form.instruments.filter((x) => x !== id))} />{label}</label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.fieldset}>
          <legend>Zusatzstrang</legend>
          <div className={s.radios}>
            <label><input type="checkbox" checked={form.electricTrack} onChange={(e) => set('electricTrack', e.target.checked)} />E-Gitarren-Lernziele einbeziehen</label>
          </div>
        </fieldset>
        <fieldset className={s.fieldset}>
          <legend>Mikrofon</legend>
          <div className={s.radios}>
            <label><input type="checkbox" checked={form.microphone} onChange={(e) => set('microphone', e.target.checked)} />Mikrofon für Hör- und Spielübungen verwenden</label>
          </div>
        </fieldset>
        <p className={s.muted}>Standard ist aus. Der Ton wird nur im Browser ausgewertet und nie gespeichert oder gesendet. Der Browser fragt beim ersten Gebrauch noch einmal nach. Eingeschaltet gibt es ein Stimmgerät bei den Stimmtönen, Antworten durch Vorspielen bei Griffbrett-Aufgaben und Aufnahmen im Repertoire und Kompositionsnotizbuch. Jede Übung funktioniert auch ohne Mikrofon.</p>
        <Label as="h2">Übezeit</Label>
        <div className={s.formGrid}>
          <TextField label="Minuten pro Tag" type="number" min={5} max={480} value={form.dailyMinutes} onChange={(e) => set('dailyMinutes', Number(e.target.value))} />
          <TextField label="Übetage pro Woche" type="number" min={1} max={7} value={form.daysPerWeek} onChange={(e) => set('daysPerWeek', Number(e.target.value))} />
        </div>
        <p className={s.muted}>Der Tagesplan richtet sich später nach dieser Übezeit. Sie ist ein Rahmen, kein Soll.</p>
        <Button type="submit" variant="primary">Speichern</Button>
        {msg && <div role="status"><Notice tone={msg.tone}><p>{msg.text}</p></Notice></div>}
      </form>
      <Label as="h2">Daten</Label>
      <p className={s.body}>Sicherung, Wiederherstellung und Export: <Link to="/einstellungen/daten">Daten und Sicherung</Link>.</p>
    </BookLayout>
  );
}
