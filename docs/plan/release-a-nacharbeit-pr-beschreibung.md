## Arbeitsschritt

R2 und R3 auf `main@42ad293`, Branch `codex/release-a-nacharbeit`. Übergabe für Review, PR und CI an Claude.

## Was ändert sich?

- Die App übernimmt bei Gästen Startvorrat, Auffüllintervall und Aktivierung aus der öffentlichen Zugangs-Policy. Der Vorrat bleibt gerätespezifisch in SQLite beziehungsweise im Speicher der temporären Sitzung. Bei fehlender Verbindung gilt die zuletzt gespeicherte Policy. Ein bereits reservierter Durchgang bleibt mit derselben Quelle verfügbar. Bei geschlossenem Checkout belastet ein neuer Durchgang den Vorrat nicht.
- Bei erschöpfter Gastenergie führt „Zum Konto“ zur Anmeldung oder Registrierung und zurück zur Paywall. Der Kauf erfordert ein angemeldetes Konto, ein verfügbares Angebot und eine ausdrückliche Auswahl.
- Development verwendet `app.harmonia.mobile.dev`, Preview `app.harmonia.mobile.preview`, jeweils für iOS und Android. Beta und Production als EAS-Storeprofile verlangen die App-IDs aus `tools/release/readiness.json` und ihre jeweilige EAS-Projektbindung.

## Wie wurde es geprüft?

- 22 App-Tests bestanden. Sie prüfen aktive und geschlossene Policy, Verbrauch, idempotente Reservierung, erschöpften Vorrat, Offline-Verhalten und den Kontoweg aus der Kern-Paywall.
- Zwei Deno-Tests bestanden am Edge-Handler mit nachgebildeten Supabase-Antworten. Die öffentliche Policy hat dieselbe Energie und Revision wie die eines frischen Gratiskontos. Gäste erhalten keinen Zugriff auf die serverseitige Kontoreservierung. Der entsprechende Test in `db:test:access` ist ergänzt und braucht einen laufenden lokalen Supabase-Stack.
- Sechs Expo- und Kern-Konfigurationstests bestanden. Die Expo-CLI gab für beide internen Profile die erwarteten nativen IDs aus.

## Definition of Done

- [x] Nacharbeit implementiert und mit Regressionstests abgedeckt
- [ ] Review und GitHub-CI durch Claude
- [ ] Echte Store-, Anbieter- und Geräteabnahmen

## Fachliche Prüfung

Die Nacharbeit betrifft die technische Zugangs- und Build-Konfiguration.
