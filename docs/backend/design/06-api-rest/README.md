# API REST (bozza)

Tutte le rotte sotto `/api`, JSON, autenticate con cookie di sessione (tranne login e health).

## Login (modalità codice d'invito)
| Metodo | Rotta | Note |
|---|---|---|
| `POST` | `/auth/invite` | `{ code, displayName, team }` → crea o recupera l'utente e apre la sessione |
| `POST` | `/auth/logout` | |

Con l'account Microsoft queste rotte sono sostituite da `/auth/login` (redirect a Entra) e dal callback OIDC.

## Utente e stagione
| Metodo | Rotta | Risposta / note |
|---|---|---|
| `GET` | `/me` | utente + partecipazione alla stagione corrente |
| `PATCH` | `/me` | `{ displayName?, team? }` |
| `GET` | `/season/current` | `{ year, startsAt, endsAt, timeZone, day, serverTime }`. Sostituisce `START_DATE`, `DAYS` e lo slider |

L'iscrizione alla stagione corrente è implicita al primo accesso ❓.

## Eliminazione
| Metodo | Rotta | Note |
|---|---|---|
| `POST` | `/me/out` | `{ place, note? }` → registra `out_at`, pubblica `PlayerOut` |
| `DELETE` | `/me/out` | annulla, solo entro la finestra consentita |

## Schermata Gioco
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/players` | partecipanti con stato (in gara / out) |
| `GET` | `/feed/today` | eliminati di oggi (componente `Today`) |
| `GET` | `/alerts?limit=3` | ultimi avvisi visibili a me (`RecentAlerts`) |
| `POST` | `/alerts` | `{ place }` → invia ai miei gruppi |

## Gruppi
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/groups` | miei gruppi con `{ aliveCount, memberCount }` |
| `POST` | `/groups` | `{ name, memberIds[] }` |
| `GET` | `/groups/:id` | dettaglio + classifica |
| `POST` | `/groups/:id/members` | aggiunge membri (solo il creatore? ❓) |
| `DELETE` | `/groups/:id/members/me` | esci dal gruppo |
| `POST` | `/groups/join/:inviteToken` | entra da link invito (fase successiva) |

## Sfide
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/duels` | mie sfide con avversario ed esito calcolato |
| `POST` | `/duels` | `{ opponentId }` |

## Profilo (fase successiva)
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/me/trophies` | elenco trofei con `unlocked` |
| `GET` | `/me/history` | una voce per stagione |

## Tempo reale e push (fase successiva)
| Metodo | Rotta | Note |
|---|---|---|
| — | `/hubs/game` | hub SignalR con gli eventi descritti in [Portabilità › Tempo reale](../03-portabilita/#34-tempo-reale-e-notifiche) |
| `GET` | `/push/vapid-public-key` | |
| `POST` | `/push/subscriptions` | registra il dispositivo |
| `DELETE` | `/push/subscriptions` | `{ endpoint }` |

## Operative
`GET /health`, `GET /health/ready`, `GET /openapi/v1.json` (solo in sviluppo o protetto).
