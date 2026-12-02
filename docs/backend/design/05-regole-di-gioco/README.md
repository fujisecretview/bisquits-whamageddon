# Regole di gioco lato server

Oggi sono sparse nel frontend; il server deve farle rispettare. Vivono in `Whamageddon.Domain` e sono coperte da test.

| Regola | Dove oggi | Lato server |
|---|---|---|
| Giorno corrente = 0 (lobby) prima del 1/12, poi 1–24 | slider demo | calcolato da `TimeProvider` e `seasons` nel fuso `Europe/Rome` |
| Ci si può dichiarare out solo durante la stagione | non controllato | `409` se fuori dalla finestra |
| L'orario di eliminazione è quello reale | ora del browser | `out_at` = ora del server ❓ (o un orario precedente della stessa giornata) |
| Ci si dichiara out una sola volta | — | `409` se `out_at` è già valorizzato |
| Annullare l'eliminazione | pulsante "solo demo" | ❓ consentito entro N minuti (es. 10) per errori di tap, poi definitivo |
| Avvisi solo durante la stagione | disabilitato in lobby | `409` fuori stagione; limite di frequenza (es. 1 ogni 5 minuti per utente) |
| Si sfida solo chi è ancora in gara, una volta sola | filtro nel modale | vincolo di unicità + controllo dello stato |
| Chi è out non può lanciare sfide | **non controllato** (bug attuale) | `409` |
| Esito sfida (`duelResult`) | `logic.ts` | riscritto in C#, restituito già calcolato |
| Classifica: prima chi è in gara, poi gli out dal più resistente | `GroupView` | ordinamento per `out_at` decrescente, `null` per primi |

Errori in formato **Problem Details** (RFC 9457), già supportato da ASP.NET Core, con un `code` stabile per il frontend (es. `already_out`, `season_not_active`).
