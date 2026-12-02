# Obiettivi

1. **Persistenza**: giocatori, eliminazioni, gruppi, sfide e avvisi sopravvivono al reload e sono condivisi tra tutti.
2. **Identità**: ogni collega ha un account; "Tu" diventa l'utente autenticato.
3. **Tempo autorevole**: il giorno di gioco e l'orario di eliminazione li decide il server, non il client (oggi l'ora viene dal browser e il giorno dallo slider demo).
4. **Avvisi in tempo reale**: quando un collega cade o manda un avviso, gli altri lo vedono in fretta.
5. **Storico per edizione**: l'app si ripete ogni anno (trofeo "Tre Natali di fila", scheda per anno nel profilo).
6. **Portabilità**: database, hosting, login e canale in tempo reale possono cambiare senza riscrivere la logica (vedi [Portabilità](../03-portabilita/)).

**Non obiettivi (per ora)**: multi-azienda/multi-tenant, app native, moderazione avanzata, verifica delle eliminazioni (vale la parola).

## Vincoli
- **Tempi**: la sfida 2026 è già iniziata (1–24 dicembre). Si parte dalle funzionalità di base e si vede fin dove si arriva quest'anno.
- **Budget**: basso. Un solo servizio e un solo database.
- **Numeri**: un ufficio, decine o al massimo qualche centinaio di utenti; traffico trascurabile. Semplicità operativa prima della scalabilità.
