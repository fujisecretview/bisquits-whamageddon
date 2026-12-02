# Backend Whamageddon: progetto iniziale

> Stato: **bozza da discutere**. Le scelte marcate con ❓ sono aperte (vedi [Decisioni aperte](#10-decisioni-aperte)).

Questo documento parte da quello che il frontend fa oggi con i dati mock (`src/data/seed.ts`, `src/state/game.tsx`) e descrive cosa serve lato server per farlo funzionare davvero.

---

## 1. Obiettivi

1. **Persistenza**: giocatori, eliminazioni, gruppi, sfide e avvisi sopravvivono al reload e sono condivisi tra tutti.
2. **Identità**: ogni collega ha un account; "Tu" diventa l'utente autenticato.
3. **Tempo autorevole**: il giorno di gioco e l'orario di eliminazione li decide il server, non il client (oggi l'ora viene dal browser e il giorno dallo slider demo).
4. **Avvisi in tempo reale**: quando un collega cade o manda un avviso, gli altri lo vedono subito (in app) e, se vogliono, via notifica push.
5. **Storico per edizione**: l'app è pensata per ripetersi ogni anno (trofeo "Tre Natali di fila", scheda per anno nel profilo).

**Non obiettivi (per ora)**: multi-azienda/multi-tenant, app native, moderazione avanzata, verifica delle eliminazioni (vale la parola).

### Ordini di grandezza
Un ufficio: decine, al massimo qualche centinaio di utenti; picchi di traffico trascurabili. Va privilegiata la **semplicità operativa** (un servizio + un database) rispetto alla scalabilità.

---

## 2. Stack proposto

| Area | Proposta | Perché |
|---|---|---|
| Linguaggio | **TypeScript (Node.js 22+)** | Stesso linguaggio del frontend; possiamo condividere i tipi (`src/game/types.ts`) e la logica pura (`src/game/logic.ts`). |
| Framework HTTP | **Hono** (alternativa: Fastify) | Leggero, tipizzato, validazione con Zod, gira ovunque (Node, Bun, edge). |
| Database | **PostgreSQL** ❓ | Robusto, managed ovunque. Per un ufficio basterebbe anche SQLite (vedi decisioni aperte). |
| ORM / migrazioni | **Drizzle ORM + drizzle-kit** | Schema in TypeScript, migrazioni SQL versionate, niente magia. |
| Validazione | **Zod** | Schemi condivisi tra client e server. |
| Auth | **Magic link via email** ❓ (alternativa: SSO Microsoft Entra ID) | Niente password da gestire; l'azienda usa Teams, quindi l'SSO Microsoft è un'opzione naturale. |
| Tempo reale | **Server-Sent Events (SSE)** | Flusso solo server→client, basta HTTP, più semplice dei WebSocket. |
| Push | **Web Push (VAPID)** | Funziona su Android e iOS 16.4+ con PWA installata. |
| Test | **Vitest** + Postgres in container per i test d'integrazione | |

### Struttura del repo
Monorepo con npm workspaces, cambiando il meno possibile il frontend:

```
/                    frontend attuale (Vite), resta dov'è
/server              nuovo pacchetto backend
  src/
    index.ts         bootstrap Hono
    routes/          un file per risorsa (me, season, groups, duels, alerts, ...)
    db/schema.ts     schema Drizzle
    db/migrations/
    services/        regole di gioco lato server
    realtime/        SSE + web push
  test/
/shared              tipi + schemi Zod + logica pura condivisa (estratta da src/game)
```

In sviluppo Vite fa da proxy: `/api/*` → `http://localhost:3000`.

---

## 3. Modello di dominio

Dal frontend emergono queste entità (tra parentesi il riferimento attuale):

- **User** (`Player` senza `out`): nome visualizzato, team, email.
- **Season** (oggi implicita: `START_DATE`, `DAYS = 24`): un'edizione annuale. Tutto il gioco è "per stagione".
- **Participation**: l'iscrizione di un utente a una stagione. Qui vive l'eliminazione (`Player.out` → `OutInfo`).
- **Group** + **GroupMember** (`Group.memberIds`): mini classifiche. "Tutta l'azienda" diventa un gruppo di sistema, implicito.
- **Duel** (`Duel`): sfida 1 contro 1. Oggi ha solo `opponentId` perché lo sfidante è sempre "Tu"; nel backend servono entrambi.
- **Alert** (`Alert`, chiamato "tip" nelle azioni): segnalazione "sta suonando qui".
- **Trophy**: **calcolati**, non salvati (vedi §6), tranne quelli che dipendono dallo storico.
- **PushSubscription**: endpoint web push di un dispositivo.
- **Invite**: token del link di invito (`INVITE_LINK`).

### Schema relazionale (bozza)

```sql
users (
  id            uuid pk,
  email         text unique not null,
  display_name  text not null,          -- "Giulia B."
  team          text,                   -- "Backend", "QA", ...
  created_at    timestamptz not null default now()
)

seasons (
  id            uuid pk,
  year          int unique not null,     -- 2026
  starts_at     timestamptz not null,    -- 2026-12-01 00:00 Europe/Rome
  ends_at       timestamptz not null,    -- 2026-12-25 00:00 Europe/Rome (fine del giorno 24)
  timezone      text not null default 'Europe/Rome'
)

participations (
  season_id     uuid fk seasons,
  user_id       uuid fk users,
  joined_at     timestamptz not null default now(),
  out_at        timestamptz,             -- null = ancora in gara
  out_place     text,                    -- uno dei PLACES
  out_note      text check (length(out_note) <= 140),
  primary key (season_id, user_id)
)

groups (
  id            uuid pk,
  season_id     uuid fk seasons,         -- ❓ i gruppi valgono per una stagione o per sempre?
  name          text not null check (length(name) between 1 and 30),
  created_by    uuid fk users,
  is_system     boolean not null default false,   -- "Tutta l'azienda"
  invite_token  text unique,
  created_at    timestamptz not null default now()
)

group_members (
  group_id      uuid fk groups,
  user_id       uuid fk users,
  joined_at     timestamptz not null default now(),
  primary key (group_id, user_id)
)

duels (
  id            uuid pk,
  season_id     uuid fk seasons,
  challenger_id uuid fk users,
  opponent_id   uuid fk users,
  status        text not null default 'active',   -- ❓ serve 'pending' con accettazione?
  created_at    timestamptz not null default now(),
  unique (season_id, challenger_id, opponent_id),
  check (challenger_id <> opponent_id)
)

alerts (
  id            uuid pk,
  season_id     uuid fk seasons,
  sender_id     uuid fk users,
  place         text not null,
  created_at    timestamptz not null default now()
)

push_subscriptions (
  id            uuid pk,
  user_id       uuid fk users,
  endpoint      text unique not null,
  p256dh        text not null,
  auth          text not null,
  created_at    timestamptz not null default now()
)

-- + tabelle per l'auth (sessioni, token magic link) a seconda della scelta
```

Note:
- `OutInfo { day, hour, min }` diventa un unico `out_at timestamptz`. Giorno, ora e minuto si ricavano nel fuso della stagione. Questo risolve anche l'ordinamento "per resistenza" (`byResistance`) e i pareggi nelle sfide.
- I luoghi (`PLACES`) restano un elenco chiuso validato con Zod; non serve una tabella.
- Gli avvisi non hanno destinatari salvati: li vede chi condivide almeno un gruppo con il mittente (vedi §5).

---

## 4. Regole di gioco lato server

Oggi sono sparse nel frontend; il server deve farle rispettare:

| Regola | Dove oggi | Lato server |
|---|---|---|
| Giorno corrente = 0 (lobby) prima del 1/12, poi 1–24 | slider demo | calcolato da `now()` e `seasons` nel fuso `Europe/Rome` |
| Ci si può dichiarare out solo durante la stagione | non controllato | `409` se fuori dalla finestra |
| L'orario di eliminazione è quello reale | ora del browser | `out_at = now()` del server ❓ (o consentire di indicare un orario passato della giornata, es. "è successo stamattina") |
| Ci si dichiara out una sola volta | — | `409` se `out_at` è già valorizzato |
| Annullare l'eliminazione | pulsante "solo demo" | ❓ consentito entro N minuti (es. 10) per errori di tap, poi definitivo |
| Avvisi solo durante la stagione | disabilitato in lobby | `409` fuori stagione; rate limit (es. 1 ogni 5 minuti per utente) |
| Si sfida solo chi è ancora in gara, una volta sola | filtro nel modale | vincolo `unique` + controllo stato |
| Chi è out non può lanciare sfide | **non controllato** (bug attuale) | `409` |
| Esito sfida (`duelResult`) | `logic.ts` | stessa funzione, spostata in `/shared` |
| Classifica: prima chi è in gara, poi gli out dal più resistente | `GroupView` | ordinamento SQL su `out_at desc nulls first` |

---

## 5. API REST (bozza)

Tutte le rotte sotto `/api`, JSON, autenticate via cookie di sessione `HttpOnly` (tranne auth e health). Gli errori seguono un formato unico: `{ error: { code, message } }`.

### Auth
| Metodo | Rotta | Note |
|---|---|---|
| `POST` | `/auth/magic-link` | `{ email }` → invia il link. Solo domini aziendali ammessi ❓ |
| `GET` | `/auth/callback?token=` | Crea la sessione e reindirizza all'app |
| `POST` | `/auth/logout` | |

### Utente e stagione
| Metodo | Rotta | Risposta / note |
|---|---|---|
| `GET` | `/me` | utente + partecipazione alla stagione corrente |
| `PATCH` | `/me` | `{ displayName?, team? }` |
| `GET` | `/season/current` | `{ year, startsAt, endsAt, timezone, day, serverTime }`. Sostituisce `START_DATE`, `DAYS` e lo slider |
| `POST` | `/season/current/join` | iscrizione (anche implicita al primo login ❓) |

### Eliminazione
| Metodo | Rotta | Note |
|---|---|---|
| `POST` | `/me/out` | `{ place, note? }` → registra `out_at = now()`, notifica i gruppi |
| `DELETE` | `/me/out` | annulla, solo entro la finestra consentita |

### Feed della schermata Gioco
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/feed/today` | eliminati di oggi (componente `Today`) |
| `GET` | `/alerts?limit=3` | ultimi avvisi visibili a me (`RecentAlerts`) |
| `POST` | `/alerts` | `{ place }` → invia ai miei gruppi |

### Gruppi
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/groups` | miei gruppi con `{ aliveCount, memberCount }` |
| `POST` | `/groups` | `{ name, memberIds[] }` |
| `GET` | `/groups/:id` | dettaglio + classifica (in gara / eliminati ordinati) |
| `POST` | `/groups/:id/members` | aggiunge membri (solo creatore? ❓) |
| `DELETE` | `/groups/:id/members/me` | esci dal gruppo |
| `POST` | `/groups/join/:inviteToken` | entra da link invito |
| `GET` | `/players?q=` | elenco colleghi per il selettore "Chi invitare" e "Sfida" |

### Sfide
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/duels` | mie sfide con avversario e esito calcolato |
| `POST` | `/duels` | `{ opponentId }` |

### Profilo
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/me/trophies` | elenco trofei con `unlocked` |
| `GET` | `/me/history` | una voce per stagione (scheda "2026") |

### Tempo reale e notifiche
| Metodo | Rotta | Note |
|---|---|---|
| `GET` | `/events` | stream SSE: `player.out`, `player.back`, `alert.created`, `group.updated`, `duel.created` |
| `GET` | `/push/vapid-public-key` | |
| `POST` | `/push/subscriptions` | registra il dispositivo |
| `DELETE` | `/push/subscriptions` | `{ endpoint }` |

### Operative
`GET /health` (liveness + connessione DB).

---

## 6. Trofei

La maggior parte si calcola da dati già presenti (`TROPHIES` in `logic.ts`): basta spostare la logica in `/shared` e farla girare sul server con un contesto costruito dal DB.

Cambiano due cose:
- `tipsSent` e `groupsCreated` diventano `count(*)` su `alerts` e `groups`, non contatori nello stato.
- "Tre Natali di fila" richiede lo storico: tre stagioni consecutive concluse senza eliminazione (`participations`).

Se in futuro servisse "data di sblocco" o notifiche al momento dello sblocco, si aggiunge una tabella `user_trophies`; per ora non serve.

---

## 7. Notifiche e tempo reale

- **Evento → destinatari**: quando A si dichiara out o manda un avviso, i destinatari sono gli utenti che condividono almeno un gruppo con A (escluso il gruppo di sistema ❓, altrimenti tutti ricevono tutto).
- **In app**: SSE con un hub in memoria (un solo processo basta). Se un giorno servissero più istanze: Postgres `LISTEN/NOTIFY`.
- **Push**: invio asincrono dopo la scrittura su DB; le sottoscrizioni che rispondono `404/410` vanno cancellate.
- Il frontend oggi ha solo lo stato `notif: 'unset' | 'on' | 'dismissed'`: "on" diventerà "esiste almeno una `push_subscription` per questo dispositivo".

---

## 8. Sicurezza e privacy

- Cookie di sessione `HttpOnly`, `Secure`, `SameSite=Lax`; protezione CSRF sulle rotte che modificano dati (header custom o token).
- Autorizzazione: si vedono solo i gruppi di cui si è membri; si modifica solo la propria eliminazione.
- Rate limit su login e avvisi.
- Dati personali minimi (email, nome, team). Le note "ultime parole" sono visibili ai colleghi: dirlo nell'interfaccia.
- GDPR: informativa, cancellazione dell'account su richiesta, conservazione dei dati limitata alle stagioni.
- Font: servirli in locale invece che da Google Fonts (lato frontend, ma è un tema privacy).

---

## 9. Piano di lavoro

1. **Scheletro**: workspace `/server`, Hono, Drizzle, Postgres in `docker-compose`, `/health`, proxy Vite, CI con typecheck + test.
2. **Pacchetto `/shared`**: estrarre tipi e logica pura da `src/game`, con test Vitest.
3. **Schema + migrazioni + seed** (riusando i dati di `seed.ts` per lo sviluppo).
4. **Auth** (magic link o SSO, secondo la decisione).
5. **Rotte di lettura**: `season/current`, `me`, `groups`, `groups/:id`, `feed/today`, `alerts`, `duels`.
6. **Rotte di scrittura** con le regole del §4.
7. **Integrazione frontend**: sostituire il reducer mock con chiamate API (es. TanStack Query) e tenere lo slider solo in modalità demo.
8. **SSE** e poi **Web Push**.
9. **Deploy**.

---

## 10. Decisioni aperte

1. **Database**: Postgres (managed) o SQLite (un file, backup semplice, zero costi)? Per i numeri di un ufficio vanno bene entrambi.
2. **Login**: magic link via email o SSO Microsoft (Entra ID)? Con l'SSO serve il coinvolgimento dell'IT aziendale.
3. **Hosting**: dove gira? (server aziendale, Fly.io/Railway/Render, un VPS...). Condiziona anche la scelta del DB.
4. **Orario di eliminazione**: solo "adesso" o si può indicare un orario precedente della stessa giornata?
5. **Annullamento eliminazione**: consentito? Entro quanto tempo?
6. **Sfide**: partono subito (come oggi) o l'avversario deve accettarle?
7. **Gruppi**: valgono per una sola stagione o restano negli anni? Chi può aggiungere membri?
8. **Avvisi e notifiche**: a chi arrivano? Ai membri dei miei gruppi escluso "Tutta l'azienda", o a tutti?
9. **Iscrizione**: chiunque abbia l'email aziendale, o solo su invito?
