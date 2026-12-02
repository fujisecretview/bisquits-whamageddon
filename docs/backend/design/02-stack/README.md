# Stack

| Area | Scelta | Perché |
|---|---|---|
| Linguaggio | **C# su .NET 10 (LTS)** | Linguaggio preferito dal team; .NET 9 non è più supportato a fine 2026. |
| Framework HTTP | **ASP.NET Core minimal API** | Poco codice di contorno, OpenAPI integrato (`Microsoft.AspNetCore.OpenApi`). |
| Accesso ai dati | **Entity Framework Core** | Il provider del database si sceglie in configurazione (vedi [Portabilità › Database](../03-portabilita/#31-database)). |
| Database | **SQLite** all'inizio | Un file, zero costi, backup = copia del file. Postgres o SQL Server se e quando servirà. |
| Validazione | Data annotations / validazione delle minimal API di .NET 10 | Niente librerie in più finché basta. |
| Login | **Codice d'invito + scelta del nome**, poi **account Microsoft (Entra ID)** ❓ | Il primo si fa in poche ore; il secondo richiede la registrazione dell'app da parte dell'IT. |
| Tempo reale | **Polling** (20–30 s) all'inizio, poi **SignalR** | Il polling non richiede nulla; SignalR è la soluzione naturale in .NET. |
| Notifiche push | **Web Push (VAPID)**, per ultime | Android e iOS 16.4+ con PWA installata. |
| Test | **xUnit** + `WebApplicationFactory` + SQLite in memoria | Test d'integrazione veloci senza container. |
| Tipi per il frontend | **openapi-typescript** dalla specifica OpenAPI del server | La logica di gioco vive solo sul server; il frontend riceve risultati già calcolati. |
| Rilascio | **Un'immagine Docker** che serve API e frontend compilato | Un indirizzo, un deploy, niente CORS. Gira su qualunque host con Docker. |
| Hosting iniziale | **VPS economica** (es. Hetzner) con Docker + Caddy, oppure **Fly.io** con volume ❓ | Pochi euro al mese; il file SQLite sta su un disco persistente. |

## Struttura del repo

```
/                         frontend attuale (Vite), resta dov'è
  src/api/                client HTTP + tipi generati da OpenAPI
/server
  Whamageddon.sln
  src/
    Whamageddon.Domain/        entità e regole di gioco pure (nessuna dipendenza)
    Whamageddon.Infrastructure/ EF Core, DbContext, configurazione dei provider,
                                implementazioni di tempo reale, email, push
    Whamageddon.Migrations.Sqlite/   migrazioni per SQLite
    Whamageddon.Migrations.Postgres/ (solo quando servirà)
    Whamageddon.Api/           endpoint, autenticazione, composizione (Program.cs)
  tests/
    Whamageddon.Domain.Tests/
    Whamageddon.Api.Tests/
Dockerfile                build del frontend + del backend in un'unica immagine
docker-compose.yml        esecuzione locale e su VPS
```

In sviluppo Vite fa da proxy: `/api/*` → backend locale (porta in `vite.config.ts`).
