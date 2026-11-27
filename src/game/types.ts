export interface OutInfo {
  /** Giorno di dicembre (1–24) in cui il giocatore è caduto. */
  day: number;
  hour: number;
  min: number;
  place: string;
  note: string;
}

export interface Player {
  id: string;
  name: string;
  team: string;
  out: OutInfo | null;
}

export interface Group {
  id: string;
  name: string;
  memberIds: string[];
}

export interface Duel {
  id: string;
  opponentId: string;
}

export interface Alert {
  id: string;
  day: number;
  hour: number;
  min: number;
  by: string;
  place: string;
}

export type DuelResult = 'run' | 'won' | 'lost' | 'draw';

export type NotifState = 'unset' | 'on' | 'dismissed';
