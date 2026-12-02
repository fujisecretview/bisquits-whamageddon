# Destinatari di avvisi ed eventi

- Quando A si dichiara out o manda un avviso, i destinatari sono gli utenti che condividono almeno un gruppo con A ❓ (escluso "Tutta l'azienda", altrimenti tutti ricevono tutto).
- Con il polling il client chiede semplicemente gli avvisi visibili a lui; con SignalR ogni utente entra nei gruppi SignalR corrispondenti ai suoi gruppi.
- Push: invio asincrono dopo la scrittura su database; le sottoscrizioni che rispondono `404/410` vanno cancellate.
