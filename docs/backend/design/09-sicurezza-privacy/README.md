# Sicurezza e privacy

- Cookie di sessione `HttpOnly`, `Secure`, `SameSite=Lax`; protezione antiforgery sulle rotte che modificano dati.
- Autorizzazione: si vedono solo i gruppi di cui si è membri; si modifica solo la propria eliminazione.
- Limiti di frequenza (`Microsoft.AspNetCore.RateLimiting`) su login e avvisi.
- Il codice d'invito sta in configurazione (variabile d'ambiente), non nel codice.
- Dati personali minimi (nome, team). Le note "ultime parole" sono visibili ai colleghi: dirlo nell'interfaccia.
- GDPR: informativa, cancellazione dell'account su richiesta, conservazione dei dati limitata alle stagioni.
- Font: servirli in locale invece che da Google Fonts (lato frontend).
- Backup giornaliero del file SQLite (copia coerente con `VACUUM INTO` o il comando `.backup`).
