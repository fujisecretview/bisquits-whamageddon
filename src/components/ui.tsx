import type { ReactNode } from 'react';
import { PLACES } from '../data/seed';
import type { DuelResult } from '../game/types';
import { Icon, type IconName } from './Icon';

interface TapProps {
  icon: IconName | { letter: string };
  title: string;
  text?: ReactNode;
  onClick?: () => void;
  /** Card non interattiva e attenuata (funzione non ancora disponibile). */
  disabled?: boolean;
  expanded?: boolean;
  className?: string;
}

/** Riga grande con icona, titolo e freccia. */
export function Tap({ icon, title, text, onClick, disabled, expanded, className = '' }: TapProps) {
  const content = (
    <>
      {typeof icon === 'string' ? (
        <span className="ic">
          <Icon name={icon} />
        </span>
      ) : (
        <span className="ic sq">{icon.letter}</span>
      )}
      <span>
        <h3>{title}</h3>
        {text && <p>{text}</p>}
      </span>
      <Icon name="chev" />
    </>
  );
  if (disabled) return <div className={`tap dim ${className}`}>{content}</div>;
  return (
    <button className={`tap ${className}`} type="button" onClick={onClick} aria-expanded={expanded}>
      {content}
    </button>
  );
}

const RESULT: Record<DuelResult, [cls: string, label: string]> = {
  run: ['neutral', 'In corso'],
  won: ['alive', 'Vinta'],
  lost: ['out', 'Persa'],
  draw: ['neutral', 'Pari'],
};

export function ResultPill({ result }: { result: DuelResult }) {
  const [cls, label] = RESULT[result];
  return <span className={`pill ${cls}`}>{label}</span>;
}

export function PlacePicker({ value, onChange }: { value: string | null; onChange: (p: string) => void }) {
  return (
    <fieldset>
      <legend>Luogo</legend>
      <div className="opts">
        {PLACES.map((p) => (
          <button key={p} type="button" className="opt" aria-pressed={value === p} onClick={() => onChange(p)}>
            {p}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
