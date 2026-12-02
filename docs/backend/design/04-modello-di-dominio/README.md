# Modello di dominio

Dal frontend emergono queste entità (tra parentesi il riferimento attuale):

- **User** (`Player` senza `out`): nome visualizzato, team.
- **UserLogin**: collegamento tra utente e metodo di accesso ([Portabilità › Login](../03-portabilita/#33-login)).
- **Season** (oggi implicita: `START_DATE`, `DAYS = 24`): un'edizione annuale. Tutto il gioco è "per stagione".
- **Participation**: l'iscrizione di un utente a una stagione. Qui vive l'eliminazione (`Player.out` → `OutInfo`).
- **Group** + **GroupMember** (`Group.memberIds`): mini classifiche. "Tutta l'azienda" è implicito (tutti i partecipanti), non un gruppo salvato.
- **Duel** (`Duel`): sfida 1 contro 1. Oggi ha solo `opponentId` perché lo sfidante è sempre "Tu"; nel backend servono entrambi.
- **Alert** (`Alert`, chiamato "tip" nelle azioni): segnalazione "sta suonando qui".
- **Trophy**: **calcolati**, non salvati (vedi [Trofei](../07-trofei/)).
- **PushSubscription**: endpoint web push di un dispositivo (fase successiva).

## Tabelle (bozza)

| Tabella | Campi principali | Vincoli |
|---|---|---|
| `users` | `id`, `display_name`, `team`, `email?`, `created_at` | |
| `user_logins` | `provider`, `subject`, `user_id` | chiave (`provider`, `subject`) |
| `seasons` | `id`, `year`, `starts_at`, `ends_at`, `time_zone` | `year` unico |
| `participations` | `season_id`, `user_id`, `joined_at`, `out_at?`, `out_place?`, `out_note?` | chiave (`season_id`, `user_id`); nota ≤ 140 caratteri |
| `groups` | `id`, `season_id`, `name`, `created_by`, `invite_token?`, `created_at` | nome 1–30 caratteri ❓ gruppi per stagione o per sempre |
| `group_members` | `group_id`, `user_id`, `joined_at` | chiave (`group_id`, `user_id`) |
| `duels` | `id`, `season_id`, `challenger_id`, `opponent_id`, `status`, `created_at` | unico (`season_id`, `challenger_id`, `opponent_id`); sfidante ≠ avversario |
| `alerts` | `id`, `season_id`, `sender_id`, `place`, `created_at` | |
| `push_subscriptions` | `id`, `user_id`, `endpoint`, `p256dh`, `auth`, `created_at` | `endpoint` unico |

Note:
- `OutInfo { day, hour, min }` diventa un unico `out_at` (UTC). Giorno, ora e minuto si ricavano nel fuso della stagione. Questo risolve anche l'ordinamento "per resistenza" (`byResistance`) e i pareggi nelle sfide.
- I luoghi (`PLACES`) restano un elenco chiuso validato dal server; non serve una tabella.
- Gli avvisi non hanno destinatari salvati: li vede chi condivide almeno un gruppo con il mittente (vedi [Destinatari di avvisi ed eventi](../08-destinatari-avvisi-eventi/)).
