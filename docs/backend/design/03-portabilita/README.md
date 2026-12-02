# Portabilità: cosa può cambiare e dove si cambia

Regola generale: **ogni dipendenza esterna entra dalla configurazione** (`appsettings.json` sovrascritto da variabili d'ambiente) e viene scelta in un solo punto, `Program.cs` / metodi di estensione in `Infrastructure`. Il codice di dominio e gli endpoint non sanno quale database, host o metodo di login sono in uso.

Non aggiungiamo un repository pattern sopra EF Core: il `DbContext` è già l'astrazione sul database. Le interfacce servono solo dove esistono davvero implementazioni alternative.

## 3.1 Database

```jsonc
"Database": {
  "Provider": "Sqlite",              // Sqlite | Postgres | SqlServer
  "ConnectionString": "Data Source=/data/whamageddon.db"
}
```

- Un metodo `AddWhamageddonDatabase(config)` registra il `DbContext` con il provider scelto.
- **Migrazioni per provider** in assembly separati (`Migrations.Sqlite`, `Migrations.Postgres`), come raccomandato da EF Core: ogni provider genera SQL diverso.
- **Niente SQL specifico di un provider** nel codice applicativo; solo LINQ.
- **Date**: si salvano come `DateTime` in UTC (con un value converter che forza `Kind = Utc`), non come `DateTimeOffset`: SQLite non sa ordinare né confrontare `DateTimeOffset` nelle query, e l'ordinamento per orario di eliminazione è centrale. Il fuso (`Europe/Rome`) si applica solo nella logica e nelle risposte.
- **Id**: `Guid` generati dall'applicazione (v7, ordinabili nel tempo), così non dipendono dal database.
- Le migrazioni si applicano all'avvio (con un'opzione per disattivarlo) oppure con un comando dedicato.

## 3.2 Hosting

- **Nessun codice specifico dell'host.** Il container ascolta sulla porta indicata da `ASPNETCORE_HTTP_PORTS` e tutto il resto arriva da variabili d'ambiente.
- **Dietro un reverse proxy** (Caddy, Fly, Azure, IIS): middleware `ForwardedHeaders` configurato, HTTPS terminato dal proxy.
- **Stato locale solo in `/data`** (il file SQLite e, se servono, le chiavi di Data Protection). È l'unica cartella da montare come volume e da salvare nei backup.
- **Chiavi di Data Protection persistite** (`Storage:DataProtectionKeysPath`), altrimenti a ogni riavvio i cookie di sessione diventano invalidi.
- **Log su stdout** in formato strutturato; li raccoglie l'host.
- **`/health`** (liveness) e **`/health/ready`** (verifica anche il database).
- Lo stesso `Dockerfile` vale per VPS, Fly.io, Azure Container Apps o un server aziendale.

## 3.3 Login

- Gli endpoint usano solo `ClaimsPrincipal` tramite un servizio `ICurrentUser` (id utente, nome). Non sanno come l'utente si è autenticato.
- Il metodo si sceglie in configurazione: `"Auth": { "Mode": "InviteCode" }` oppure `"Entra"`. Cambia solo la registrazione degli schemi di autenticazione in `Program.cs`.
- Tabella **`user_logins`** (provider, identificativo esterno → utente): permette di passare dal codice d'invito all'account Microsoft collegando gli account esistenti invece di ricrearli.
- Sessione con cookie `HttpOnly`, `Secure`, `SameSite=Lax` in entrambi i casi.

## 3.4 Tempo reale e notifiche

- Le scritture pubblicano eventi tramite **`IGameEventPublisher`** (`PlayerOut`, `PlayerBack`, `AlertCreated`, `GroupUpdated`, `DuelCreated`).
- Implementazioni: `NoOp` (con il polling il client rilegge comunque), `SignalR` in memoria, più avanti un backplane (Redis o Postgres) se ci fossero più istanze.
- Le notifiche push sono un consumatore degli stessi eventi (`IPushSender`), così si aggiungono senza toccare gli endpoint.
- Se servirà inviare email (link di accesso), `IEmailSender` con implementazione scelta in configurazione (SMTP, servizio esterno, oppure "scrivi nel log" in sviluppo).

## 3.5 Tempo

- Si usa **`TimeProvider`** di .NET ovunque, mai `DateTime.UtcNow` diretto.
- In produzione è l'orologio di sistema; nei test un orologio finto; in modalità demo un orologio spostabile, così lo slider del frontend può continuare a funzionare in un ambiente di prova senza toccare la logica.

## 3.6 Frontend

- Tutte le chiamate passano da un solo modulo (`src/api/`), con URL relativi (`/api/...`), quindi il frontend non dipende dall'indirizzo del server.
- Il reducer mock resta come implementazione alternativa per la demo, dietro la stessa interfaccia del client reale.
