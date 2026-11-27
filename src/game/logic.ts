import { DAYS, START_DATE } from '../data/seed';
import type { Duel, DuelResult, Player } from './types';

export const pad = (n: number) => (n < 10 ? '0' : '') + n;

export const plural = (n: number) => (n === 1 ? '1 giorno' : `${n} giorni`);

export const isOut = (p: Player, day: number) => p.out !== null && p.out.day <= day;

const minuteOfGame = (o: { day: number; hour: number; min: number }) =>
  o.day * 1440 + o.hour * 60 + o.min;

/** Ordina gli eliminati dal più resistente al meno resistente. */
export const byResistance = (a: Player, b: Player) => minuteOfGame(b.out!) - minuteOfGame(a.out!);

export const when = (p: Player) => `${p.out!.day} dic, ${pad(p.out!.hour)}:${pad(p.out!.min)}`;

export const daysSurvived = (p: Player) => p.out!.day - 1;

export function duelResult(me: Player, opp: Player, day: number): DuelResult {
  const a = isOut(me, day);
  const b = isOut(opp, day);
  if (!a && !b) return 'run';
  if (a && !b) return 'lost';
  if (!a && b) return 'won';
  const x = minuteOfGame(me.out!) - minuteOfGame(opp.out!);
  return x > 0 ? 'won' : x < 0 ? 'lost' : 'draw';
}

export function countdown(now = Date.now()) {
  const t = Math.max(0, START_DATE.getTime() - now);
  const m = Math.floor(t / 60000);
  return { d: Math.floor(m / 1440), h: Math.floor((m % 1440) / 60), m: m % 60 };
}

export interface TrophyContext {
  me: Player;
  day: number;
  tipsSent: number;
  groupsCreated: number;
  duels: Duel[];
  playerById: (id: string) => Player;
}

export interface Trophy {
  name: string;
  desc: string;
  unlocked: (c: TrophyContext) => boolean;
}

/** Resiste almeno fino al giorno n. */
const reached = (c: TrophyContext, n: number) =>
  isOut(c.me, c.day) ? c.me.out!.day > n : c.day >= n;

export const TROPHIES: Trophy[] = [
  { name: 'Arrivato a Natale', desc: 'Resisti fino al 24 dicembre', unlocked: (c) => !isOut(c.me, c.day) && c.day === DAYS },
  { name: 'Tre Natali di fila', desc: 'Serve lo storico di tre edizioni', unlocked: () => false },
  { name: "Record dell'ufficio", desc: 'Resisti più di 15 giorni', unlocked: (c) => reached(c, 16) },
  { name: 'A metà strada', desc: 'Ancora in piedi al giorno 12', unlocked: (c) => reached(c, 12) },
  { name: 'Ultima settimana', desc: 'Ancora in piedi al giorno 17', unlocked: (c) => reached(c, 17) },
  { name: 'Out il primo giorno', desc: 'Cadi il 1° dicembre', unlocked: (c) => isOut(c.me, c.day) && c.me.out!.day === 1 },
  { name: "Tradito dall'ascensore", desc: 'Cadi in ascensore', unlocked: (c) => isOut(c.me, c.day) && c.me.out!.place === 'Ascensore' },
  { name: 'Sentinella', desc: 'Invia un avviso ai colleghi', unlocked: (c) => c.tipsSent > 0 },
  {
    name: 'Duellante',
    desc: 'Vinci una sfida 1 contro 1',
    unlocked: (c) => c.duels.some((d) => duelResult(c.me, c.playerById(d.opponentId), c.day) === 'won'),
  },
  { name: 'Fondatore', desc: 'Crea un gruppo', unlocked: (c) => c.groupsCreated > 0 },
];

export const NO_ELIMINATIONS_LINES = [
  'Nessuno è caduto oggi. Salvi tutti, per ora.',
  "Zero eliminati. Le radio dell'ufficio sono state clementi.",
  'Giornata pulita: la playlist del bar è rimasta in silenzio.',
  'Nessuna vittima oggi. Gli ascensori hanno suonato solo jazz.',
  'Salvi tutti. Ma Natale è lungo.',
  'Oggi il barista ha avuto pietà. Domani chissà.',
];
