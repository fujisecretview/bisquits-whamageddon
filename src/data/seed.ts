// Dati mock del prototipo. Da sostituire con le API quando ci sarà un backend.
import type { Alert, Duel, Group, Player } from '../game/types';

export const DAYS = 24;

export const PLACES = [
  'Supermercato',
  'Bar / caffè',
  'Ascensore',
  'Radio in auto',
  'Negozio',
  'Call / Teams',
  'Ufficio',
  'Altro',
] as const;

export const ME_ID = 'me';

type Raw = [name: string, team: string, day?: number, hour?: number, place?: string, note?: string];

const RAW: Raw[] = [
  ['Giulia B.', 'Backend', 1, 8, 'Supermercato', 'Alla cassa, alle otto. Nessuna pietà.'],
  ['Marco R.', 'Frontend', 1, 12, 'Bar / caffè', "Il barista l'ha messa apposta."],
  ['Elena T.', 'QA', 1, 13, 'Supermercato', 'Reparto surgelati.'],
  ['Luca F.', 'Backend', 2, 9, 'Radio in auto', 'Mi ha tradito la radio.'],
  ['Sara M.', 'Design', 2, 18, 'Negozio', 'Commessa con la passione per gli anni Ottanta.'],
  ['Davide C.', 'Frontend', 3, 17, 'Ascensore', "Playlist dell'ascensore, ovviamente."],
  ['Chiara P.', 'Prodotto', 3, 12, 'Bar / caffè', ''],
  ['Andrea V.', 'Backend', 3, 13, 'Ufficio', 'Dalla cucina, da un telefono che non era il mio.'],
  ['Federica L.', 'Amministrazione', 4, 19, 'Supermercato', ''],
  ['Matteo G.', 'QA', 5, 8, 'Radio in auto', 'Record negativo: la radio parte da sola.'],
  ['Valentina S.', 'Design', 5, 12, 'Call / Teams', "Musica d'attesa del cliente."],
  ['Simone D.', 'Frontend', 6, 17, 'Negozio', ''],
  ['Martina A.', 'Prodotto', 7, 13, 'Bar / caffè', 'Pausa pranzo rovinata.'],
  ['Paolo N.', 'Backend', 7, 10, 'Ufficio', "Un collega l'ha fischiettata. Vale?"],
  ['Alice Z.', 'QA', 8, 11, 'Radio in auto', ''],
  ['Stefano K.', 'Amministrazione', 9, 18, 'Supermercato', 'Pensavo di farcela.'],
  ['Irene O.', 'Design', 9, 12, 'Altro', 'Cena aziendale, DJ senza scrupoli.'],
  ['Nicola H.', 'Frontend', 11, 13, 'Call / Teams', 'Videochiamata con sottofondo natalizio.'],
  ['Francesca E.', 'Prodotto', 13, 9, 'Negozio', 'Ultimo negozio prima di Natale.'],
  ['Roberto Q.', 'Backend', 16, 17, 'Ascensore', 'Dopo quindici giorni. Fa male.'],
  ['Anna W.', 'QA'],
  ['Lorenzo J.', 'Design'],
  ['Silvia U.', 'Frontend'],
  ['Fabio Y.', 'Amministrazione'],
  ['Elisa X.', 'Prodotto'],
  ['Gabriele I.', 'Backend'],
  ['Beatrice M.', 'QA'],
];

export const seedPlayers: Player[] = [
  ...RAW.map(([name, team, day, hour, place, note], i): Player => ({
    id: `p${i}`,
    name,
    team,
    out:
      day !== undefined && hour !== undefined
        ? { day, hour, min: (hour * 7 + i * 13) % 60, place: place ?? '', note: note ?? '' }
        : null,
  })),
  { id: ME_ID, name: 'Tu', team: 'Frontend', out: null },
];

export const seedGroups: Group[] = [
  { id: 'azienda', name: "Tutta l'azienda", memberIds: seedPlayers.map((p) => p.id) },
  {
    id: 'frontend',
    name: 'Frontend',
    memberIds: seedPlayers.filter((p) => p.team === 'Frontend').map((p) => p.id),
  },
  { id: 'caffe', name: 'Pausa caffè', memberIds: ['p0', 'p1', 'p3', 'p6', 'p22', ME_ID] },
];

export const seedDuels: Duel[] = [
  { id: 'd1', opponentId: 'p22' },
  { id: 'd2', opponentId: 'p5' },
];

export const seedAlerts: Alert[] = [
  { id: 'a1', day: 2, hour: 12, min: 5, by: 'Chiara P.', place: 'Bar / caffè' },
  { id: 'a2', day: 5, hour: 8, min: 40, by: 'Elisa X.', place: 'Radio in auto' },
  { id: 'a3', day: 8, hour: 13, min: 15, by: 'Fabio Y.', place: 'Supermercato' },
];

export const INVITE_LINK = 'https://whamageddon.azienda.example/invito';

/** Inizio della sfida: 1° dicembre 2026, ora locale. */
export const START_DATE = new Date(2026, 11, 1, 0, 0, 0);
