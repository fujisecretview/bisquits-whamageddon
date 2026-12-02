# Trofei

La logica di `TROPHIES` in `logic.ts` si riscrive in C# e gira sul server con dati letti dal database.

- `tipsSent` e `groupsCreated` diventano conteggi su `alerts` e `groups`, non contatori nello stato.
- "Tre Natali di fila" richiede lo storico: tre stagioni consecutive concluse senza eliminazione (`participations`).

Se in futuro servisse la "data di sblocco", si aggiunge una tabella `user_trophies`; per ora non serve.
