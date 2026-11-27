import type { CSSProperties, ReactNode } from 'react';
import { DAYS } from '../data/seed';
import { useGame } from '../state/game';
import type { Route } from '../state/route';
import { Icon, type IconName } from './Icon';

/** Slider per simulare il giorno di gioco (solo demo). */
export function DemoDayBar() {
  const { state, dispatch } = useGame();
  return (
    <div className="demo">
      <label htmlFor="dayRange">Giorno demo</label>
      <input
        id="dayRange"
        type="range"
        min={0}
        max={DAYS}
        value={state.day}
        aria-describedby="dayVal"
        onChange={(e) => dispatch({ type: 'setDay', day: Number(e.target.value) })}
      />
      <b id="dayVal">{state.day === 0 ? 'lobby' : `giorno ${state.day}`}</b>
    </div>
  );
}

// Fiocchi generati una volta sola: posizione, dimensione, velocità e ritardo casuali.
const FLAKES = Array.from({ length: 28 }, () => ({
  left: Math.random() * 100,
  size: 2 + Math.random() * 3,
  duration: 5 + Math.random() * 6,
  delay: -Math.random() * 10,
  drift: (Math.random() - 0.5) * 30,
  opacity: 0.4 + Math.random() * 0.5,
}));

function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': `${f.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

interface TopBarProps {
  title: string;
  left?: ReactNode;
  right?: ReactNode;
  snow?: boolean;
}

export function TopBar({ title, left, right, snow }: TopBarProps) {
  return (
    <header className={`bar${snow ? ' snowy' : ''}`}>
      {snow && <Snow />}
      {left ?? <span />}
      <h1>{title}</h1>
      {right ?? <span />}
    </header>
  );
}

type TabName = Exclude<Route['name'], 'gruppo'>;

const TABS: [TabName, string, IconName][] = [
  ['gruppi', 'Gruppi', 'groups'],
  ['gioco', 'Gioco', 'game'],
  ['profilo', 'Profilo', 'profile'],
];

export function BottomNav({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const current = route.name === 'gruppo' ? 'gruppi' : route.name;
  return (
    <nav className="nav">
      {TABS.map(([name, label, icon]) => (
        <button
          key={name}
          type="button"
          aria-current={name === current ? 'page' : undefined}
          onClick={() => navigate({ name })}
        >
          <Icon name={icon} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
