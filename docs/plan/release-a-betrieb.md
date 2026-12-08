# Release A – Supabase, Expo und Web betreiben

## Staging und Produktion

1. Zwei bestätigte EU-Projekte und getrennte Build-Umgebungen anlegen. Öffentliche Produktionsbindung und native App-IDs in `tools/release/readiness.json` eintragen. Projekt-IDs für den geschlossenen Test in `tools/beta/readiness.json` hinterlegen. iOS und Android müssen zu den App Records der jeweiligen Stores passen.
2. Pro Ziel zuerst den Projekt-Link im Supabase-CLI verifizieren. `node tools/release/operations-plan.mjs staging` beziehungsweise `production` gibt Migrationsreihenfolge und die Function-Befehle aus. Das Werkzeug liest die Positivliste aus R1. Auf diesem eigenständigen Branch kann man den Pfad zur Datei aus dem R1-Checkout als drittes Argument ergänzen.
3. Vor der Migration einen verifizierten Snapshot sichern. `supabase migration list` und `supabase db push --dry-run` vergleichen. Erst danach die freigegebenen Migrationen in der ausgegebenen Reihenfolge anwenden und die Functions einzeln aus der Liste deployen. Bei einem bereits genutzten Staging-Projekt die tatsächlich erreichbaren Functions mit der Positivliste abgleichen. Außerhalb des Umfangs liegende Endpunkte müssen fehlen.
4. Supabase bindet seine internen Variablen `SUPABASE_URL`, `SUPABASE_ANON_KEY` und `SUPABASE_SERVICE_ROLE_KEY`. OAuth-Provider-Secrets und SMTP-Zugangsdaten in der Auth-Konfiguration hinterlegen. RevenueCat-API- und Webhook-Secrets erst für bestätigten Checkout anlegen. Die genauen Namen der Billing-Secrets stehen im vorliegenden Funktionscode. Für Kern wird kein Tutor-, Expo-Server-Push- oder Liga-Secret benötigt.
5. Nur die aktive Retention aus dem Betriebsplan planen. `privacy-retention` täglich um 02:20 UTC als POST aufrufen. Ziel-Origin und Authentifizierung über den geheimen Anbieterspeicher binden. Bei Rückmeldung weiterer zu bearbeitender Datensätze die Verarbeitung mit begrenzter Wiederholung fortsetzen. Scheduler-Administration meldet Fehler, Dauer und Rückstau. Für neue Umgebungen die Aufgabenliste vor Aktivierung mit der Positivliste abgleichen.

## Expo/EAS, Web und Rollback

- `development`, `preview`, `beta` und `production` stehen in `apps/mobile/eas.json`. Store-Builds verlangen Projektbindung und native App-IDs. EAS Update liefert nur an passende native Fingerprints und den ausgewählten Kanal. Vor dem Rollout den neuen Build und einen vorigen nativen Build mit unterschiedlichem Fingerprint verwenden. Eine signierte Testaktualisierung desselben Kanals darf nur den passenden Build erreichen. Nachweis enthält beide Runtime-Versionen und die Update-Gruppen-ID.
- Web-Export mit `Cross-Origin-Opener-Policy: same-origin` und `Cross-Origin-Embedder-Policy: require-corp` ausliefern. SQLite-WASM als `application/wasm` servieren. Ressourcen derselben Origin nutzen oder ihre CORS-/CORP-Bindung prüfen. Auth-Callback, Rechtsseiten, Deep Links und Cache-Umschaltung mit testen. `node tools/release/web-headers.mjs ORIGIN /pfad/zur/sqlite.wasm` prüft Route und WASM-Header. Der Hosting-Adapter folgt E2.
- Für die Rücknahme in Staging einen bekannten, kompatiblen EAS-Update-Gruppenstand auf demselben Kanal erneut veröffentlichen. Bei einem problematischen nativen Build den Store-Rollout stoppen und einen bereits geprüften kompatiblen Build wieder anbieten. Web durch Rückumschalten auf den vorigen unveränderlichen Export wiederherstellen und danach dessen Commit, Header, Deep Link und Anmeldepfad prüfen.
- Datenbank-Backup in einer geschützten Arbeitsumgebung als Custom-Dump erzeugen. `node tools/release/backup-probe.mjs ARCHIV` prüft den lesbaren Objektindex. Optional stellt das Werkzeug in einem ausdrücklich eingerichteten leeren Probedienst `harmonia-restore-NAME` das Archiv transaktional wieder her. Ziel dieses Dienstes in `pg_service.conf` auf die isolierte Instanz prüfen. Anwendungstabellen, RLS, Stichproben, Wiederanlaufzeit und Datenverlustfenster nach dem Restore erfassen. Bei einer echten Datenbank-Rücknahme zuerst Schreibzugriffe stoppen und einen neuen Snapshot sichern. Kompatible Vorwärtskorrektur vor Rückspielen eines Snapshots bewerten.
- `pnpm operations:monitor --local --check` für die lokale Probe ausführen. Für Staging einen kontrollierten Alarmfall auslösen und Empfang, Dauer, Zuständigkeit und Entwarnung erfassen. Native Absturzüberwachung bindet nach E2 am App-Start. In der Datenschutzprüfung Erhebungszweck, Datenfilter, Speicherregion, Aufbewahrung, Zugriff und Löschweg hinterlegen.

| Abnahme | Zu hinterlegender Beleg |
| --- | --- |
| OTA | Kanal, native Fingerprints, Update-ID und Empfang auf passender Laufzeit |
| Backup/Restore | Snapshot-Referenz, Zielumgebung, Vergleich der Stichproben und Wiederanlaufzeit |
| Rollback | App- und Web-Revision, DB-Verfahren, Zeiten und Funktionsnachweis |
| Monitoring | Testalarm, Empfang, Zuständigkeit, Entwarnung |
| Native Abstürze | iOS- und Android-Build, anonymisierte Crash-ID, Symbolzuordnung und Löschprobe |

Die Einträge stehen in den Betriebsabnahmen von `tools/release/readiness.json`. Echte Belege entstehen in Staging und auf Geräten. [Launch-Betrieb](launch-betrieb.md)
