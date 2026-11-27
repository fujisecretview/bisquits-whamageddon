import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import { ME_ID, seedAlerts, seedDuels, seedGroups, seedPlayers } from '../data/seed';
import type { Alert, Duel, Group, NotifState, OutInfo, Player } from '../game/types';

export interface GameState {
  /** Giorno simulato: 0 = lobby, 1–24 = dicembre. */
  day: number;
  players: Player[];
  groups: Group[];
  duels: Duel[];
  alerts: Alert[];
  tipsSent: number;
  groupsCreated: number;
  notif: NotifState;
}

type Action =
  | { type: 'setDay'; day: number }
  | { type: 'declareOut'; out: OutInfo }
  | { type: 'undoOut' }
  | { type: 'sendTip'; alert: Alert }
  | { type: 'createGroup'; group: Group }
  | { type: 'addDuel'; duel: Duel }
  | { type: 'setNotif'; notif: NotifState };

const initialState: GameState = {
  day: 9,
  players: seedPlayers,
  groups: seedGroups,
  duels: seedDuels,
  alerts: seedAlerts,
  tipsSent: 0,
  groupsCreated: 0,
  notif: 'unset',
};

const setMyOut = (players: Player[], out: OutInfo | null) =>
  players.map((p) => (p.id === ME_ID ? { ...p, out } : p));

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'setDay':
      return { ...state, day: action.day };
    case 'declareOut':
      return { ...state, players: setMyOut(state.players, action.out) };
    case 'undoOut':
      return { ...state, players: setMyOut(state.players, null) };
    case 'sendTip':
      return { ...state, alerts: [action.alert, ...state.alerts], tipsSent: state.tipsSent + 1 };
    case 'createGroup':
      return { ...state, groups: [...state.groups, action.group], groupsCreated: state.groupsCreated + 1 };
    case 'addDuel':
      return { ...state, duels: [...state.duels, action.duel] };
    case 'setNotif':
      return { ...state, notif: action.notif };
  }
}

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<Action>;
  me: Player;
  playerById: (id: string) => Player;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => {
    const map = new Map(state.players.map((p) => [p.id, p]));
    const playerById = (id: string) => {
      const p = map.get(id);
      if (!p) throw new Error(`Giocatore sconosciuto: ${id}`);
      return p;
    };
    return { state, dispatch, me: playerById(ME_ID), playerById };
  }, [state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame va usato dentro <GameProvider>');
  return ctx;
}

export const newId = () => crypto.randomUUID();
