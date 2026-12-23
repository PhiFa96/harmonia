# ADR 0093: Widerrufsfunktion und Firmendaten über ein Admin-Konto

Stand: 23.12.2026 · Status: angenommen

## Anlass

Phillip will die App im Web und in den App-Stores verkaufen. Zwei Lücken standen dem im Weg:

1. Seit dem 19.06.2026 verlangt § 356a BGB für online geschlossene Verträge eine Widerrufsfunktion. Die App hatte keine.
2. Phillip will die Firmendaten über sein Admin-Konto eintragen, nicht über das lokale Formular aus ADR 0090.

## Entscheidung

### Widerruf (§ 356a BGB)

- Neue öffentliche Seite `/withdraw` („Vertrag widerrufen“), ohne Anmeldung erreichbar. Sie ist verlinkt in der Web-Fußzeile der App, auf der Website, unter „Recht und Datenschutz“ und auf der Abo-Seite.
- Abs. 2: Abgefragt werden Name, E-Mail für die Bestätigung und eine Angabe, die den Vertrag kennzeichnet (Pflicht).
- Abs. 3: Abgeschickt wird erst nach einer Übersicht mit der Schaltfläche „Widerruf bestätigen“.
- Abs. 4: Danach erscheint eine Eingangsbestätigung mit Inhalt, Datum und Uhrzeit. Sie lässt sich speichern bzw. teilen.
- Technisch läuft der Widerruf über die vorhandene Eingangsstelle der Kündigung (`receive_cancellation`) mit `kind: 'withdrawal'`. Tabelle, Rate-Limit, Aufbewahrung und Datenschutzexport bleiben gleich. Das Schema verlangt für den Widerruf eine Vertragsangabe, keinen Grund und sofortige Wirkung.
- Käufe im App Store oder bei Google Play widerruft man beim jeweiligen Store; das sagt die Seite.

Offen: Abs. 4 verlangt die Bestätigung auf einem dauerhaften Datenträger, üblich ist eine E-Mail. Solange kein E-Mail-Anbieter feststeht, gibt es nur den speicherbaren Beleg in der App. Vor dem Web-Verkauf muss der E-Mail-Versand dazukommen; die Widerrufsbelehrung markiert das als offen. Die rechtliche Prüfung der Seite gehört zur Kanzleiprüfung.

### Firmendaten über ein Admin-Konto

- Tabelle `operator_admins`: Admin-Konten. Einträge nur serverseitig (SQL-Editor oder Service-Rolle), nie aus der App.
- Tabelle `operator_settings` (eine Zeile) mit Verlauf `operator_settings_history`. Kein Clientzugriff; nur die Function liest und schreibt.
- `save_operator_settings` speichert atomar, nur für Admins und nur gegen den erwarteten Stand, damit zwei Geräte sich nicht überschreiben.
- Edge Function `operator`: `GET` liefert den Stand öffentlich (die Angaben stehen ohnehin im Impressum) und meldet angemeldeten Konten, ob sie Admin sind. `PUT` prüft Anmeldung, Admin-Recht und Format mit `validateOperatorConfig`, derselben Prüfung wie Formular und Gates.
- App-Seite `/admin-operator` „Firmendaten“. Der Eintrag erscheint im Profil nur für Admin-Konten; die Rechte prüft allein der Server.
- `config/betreiber.json` bleibt die Quelle für Build, Website, Rechtstexte und Store-Paket. `pnpm betreiber:pull` übernimmt den Admin-Stand vor dem Build, `--check` meldet Abweichungen. Das lokale Formular bleibt als Ausweg ohne Server.

## Folgen

- Migration `20261223120000_operator_settings.sql` vor der Function `operator` einspielen.
- Phillip trägt sich einmal als Admin ein (siehe `config/README.md`).
- Neue Angaben erscheinen in Website, Rechtstexten und Stores erst mit dem nächsten Build nach `pnpm betreiber:pull`.
- Fehlermeldungen der Formatprüfung sind deutsch, auch in der englischen Oberfläche. Die Seite ist nur für Betreiber gedacht.

## Geprüft

- Datenbank: Rechte, Konflikt, Verlauf und Kontolöschung gegen ein lokales PostgreSQL 16 mit nachgebildetem `auth.users`; pgTAP-Test `supabase/tests/database/operator.test.sql` läuft in der CI mit Supabase.
- Function-Logik und `betreiber:pull` mit Node-Tests (`tools/operator/admin.test.mjs`), Function-Typen mit Deno.
- Widerrufsseite mit Jest (`__tests__/withdraw.test.tsx`) und in der öffentlichen Axe-Prüfung.
- Nicht geprüft: echtes Supabase-Projekt, echte Geräte, E-Mail-Zustellung, rechtliche Bewertung.
