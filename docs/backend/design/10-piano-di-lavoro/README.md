# Piano di lavoro

**Fase 1: funzionalità di base (obiettivo: dicembre 2026)**
1. **Scheletro**: soluzione .NET 10, progetti dello [Stack](../02-stack/), `/health`, configurazione di database e hosting ([Portabilità](../03-portabilita/)), proxy Vite, `Dockerfile`, CI con build e test.
2. **Dominio**: [Regole di gioco](../05-regole-di-gioco/) in `Whamageddon.Domain`, con test.
3. **Database**: `DbContext`, prima migrazione SQLite, seed di sviluppo dai dati di `seed.ts`.
4. **Login con codice d'invito**.
5. **Rotte**: stagione, me, out, giocatori, feed, avvisi, gruppi, sfide.
6. **Integrazione frontend**: client in `src/api/`, tipi generati, polling; slider solo in modalità demo.
7. **Rilascio** sulla VPS (o Fly.io) con backup del database.

**Fase 2**
8. SignalR al posto del polling.
9. Account Microsoft (se l'IT è d'accordo).
10. Trofei e storico, link d'invito ai gruppi.
11. Notifiche push.
