// Grundbausteine des Design-Systems (DESIGN_SYSTEM 5).
import type { ButtonHTMLAttributes, ReactNode, TextareaHTMLAttributes, InputHTMLAttributes } from 'react';
import { useId } from 'react';
import s from './ui.module.css';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Label({ children, bare, as: Tag = 'h2', id }: { children: ReactNode; bare?: boolean; as?: 'h2' | 'h3' | 'div'; id?: string }) {
  return <Tag id={id} className={cx(s.label, bare && s.labelBare)}>{children}</Tag>;
}

export function ChapterHead({ number, title, subtitle, display }: { number?: ReactNode; title: ReactNode; subtitle?: ReactNode; display?: boolean }) {
  return (
    <header className={s.chapter}>
      {number && <div className={s.chapterNumber}>{number}</div>}
      <h1 className={cx(s.chapterTitle, display && s.chapterDisplay)}>{title}</h1>
      {subtitle && <div className={s.chapterSubtitle}>{subtitle}</div>}
      <Ornament />
    </header>
  );
}

export function Ornament() {
  return <div className={s.ornament} aria-hidden="true"><span>❦</span></div>;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'text'; danger?: boolean };
export function Button({ variant = 'secondary', danger, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={cx(s.button, s[variant], danger && s.danger, className)} {...rest} />;
}

export function TextArea({ label, hint, error, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; error?: string }) {
  const id = useId();
  return (
    <div className={s.field}>
      <label className={s.fieldLabel} htmlFor={id}>{label}</label>
      <textarea id={id} className={cx(s.input, error && s.inputError)} aria-invalid={!!error || undefined}
        aria-describedby={hint || error ? id + '-h' : undefined} {...rest} />
      {(error || hint) && <span id={id + '-h'} className={error ? s.fieldError : s.fieldHint}>{error ?? hint}</span>}
    </div>
  );
}

export function TextField({ label, hint, error, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  const id = useId();
  return (
    <div className={s.field}>
      <label className={s.fieldLabel} htmlFor={id}>{label}</label>
      <input id={id} className={cx(s.input, error && s.inputError)} aria-invalid={!!error || undefined}
        aria-describedby={hint || error ? id + '-h' : undefined} {...rest} />
      {(error || hint) && <span id={id + '-h'} className={error ? s.fieldError : s.fieldHint}>{error ?? hint}</span>}
    </div>
  );
}

export function Notice({ title, tone = 'info', children, role }: { title?: string; tone?: 'info' | 'warn' | 'ok'; children: ReactNode; role?: 'status' | 'alert' }) {
  return (
    <div className={cx(s.notice, tone === 'warn' && s.noticeWarn, tone === 'ok' && s.noticeOk)} role={role}>
      {title && <span className={s.noticeTitle}>{title}</span>}
      {children}
    </div>
  );
}

export function Definition({ term, children }: { term: ReactNode; children: ReactNode }) {
  return <div className={s.definition}><p><strong>{term}</strong> {children}</p></div>;
}

export function Maxim({ children }: { children: ReactNode }) {
  return <p className={s.maxim}>{children}</p>;
}

export function TypicalMistake({ children }: { children: ReactNode }) {
  return <div className={s.mistake}><span className={s.mistakeLabel}>Typischer Fehler</span><p>{children}</p></div>;
}

export function MarginNote({ children }: { children: ReactNode }) {
  return <aside className={s.marginNote}>{children}</aside>;
}

export function Table({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        {caption && <caption className="visually-hidden">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}
export const numCell = s.num;

export type MasteryState = 'unknown' | 'reactivatable' | 'in_progress' | 'mastered' | 'endangered';
const MASTERY: Record<MasteryState, [string, string]> = {
  unknown: ['○', 'noch nicht begonnen'],
  reactivatable: ['◌', 'früher gekannt'],
  in_progress: ['◐', 'in Arbeit'],
  mastered: ['●', 'gemeistert'],
  endangered: ['◐·', 'zu wiederholen'],
};
export function MasteryMark({ state, withText = true }: { state: MasteryState; withText?: boolean }) {
  const [sign, text] = MASTERY[state];
  return (
    <span className={cx(s.mastery, s['mastery_' + state])} title={withText ? undefined : text}>
      <span aria-hidden="true">{sign}</span>{withText ? <span>{text}</span> : <span className="visually-hidden">{text}</span>}
    </span>
  );
}

export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className={s.tabs} role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} role="tab" type="button" aria-selected={o.value === value}
          className={cx(s.tab, o.value === value && s.tabActive)} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}
