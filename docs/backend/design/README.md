# Backend Whamageddon: progetto

> Stato: **bozza condivisa, stack deciso**. Le scelte marcate con ❓ sono ancora aperte (vedi [Decisioni aperte](11-decisioni-aperte/)).

Questo progetto parte da quello che il frontend fa oggi con i dati mock (`src/data/seed.ts`, `src/state/game.tsx`) e descrive cosa serve lato server per farlo funzionare davvero.

## Indice

1. [Obiettivi](01-obiettivi/): cosa deve fare il backend, vincoli di tempi, budget e numeri.
2. [Stack](02-stack/): tecnologie scelte e struttura del repository.
3. [Portabilità](03-portabilita/): come cambiare database, hosting, login e tempo reale senza riscrivere la logica.
4. [Modello di dominio](04-modello-di-dominio/): entità e tabelle.
5. [Regole di gioco](05-regole-di-gioco/): cosa il server deve far rispettare.
6. [API REST](06-api-rest/): rotte sotto `/api`.
7. [Trofei](07-trofei/): come si calcolano lato server.
8. [Destinatari di avvisi ed eventi](08-destinatari-avvisi-eventi/): chi riceve cosa.
9. [Sicurezza e privacy](09-sicurezza-privacy/).
10. [Piano di lavoro](10-piano-di-lavoro/): fasi e ordine dei lavori.
11. [Decisioni aperte](11-decisioni-aperte/).
