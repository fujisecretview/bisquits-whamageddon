# Whamageddon Ufficio

App per la sfida di Natale in ufficio: dal 1° al 24 dicembre resiste chi non sente "Last Christmas".

## Avvio

```bash
npm install
npm run dev        # server di sviluppo
npm run build      # typecheck + build di produzione in dist/
```

## Struttura

- `src/data/seed.ts`: dati mock (giocatori, gruppi, sfide, avvisi), da sostituire con le API.
- `src/game/`: tipi e logica di gioco pura (eliminazioni, sfide, trofei).
- `src/state/`: stato globale (reducer + context), routing via hash, toast.
- `src/views/`: schermate Gioco, Gruppi, dettaglio gruppo, Profilo.
- `src/modals/`: "Sono out", avviso, nuovo gruppo, sfida.
- `prototype/index.html`: prototipo HTML originale, di riferimento.

Lo slider "Giorno demo" in alto simula il giorno della sfida (0 = lobby).
