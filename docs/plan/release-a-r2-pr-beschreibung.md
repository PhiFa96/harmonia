## Arbeitsschritt

R2 für Ziel A und Umfang Kern.

## Was ändert sich?

Der echte Start der Lernenergie hängt von E3, F08 und der plattformspezifischen Sandbox-Abnahme ab. Das bestehende Web-SDK lädt RevenueCat-Angebote über einen eigenen öffentlichen Web-Key. Es benötigt ein zugeordnetes Web-Angebot und einen verbundenen Zahlungsanbieter. App Store Connect und Play Console verwalten ihre Produkte separat. Die öffentlichen SDK-Keys gehören ins Build-Environment, private Anbieter- und Webhook-Keys in die Secret-Verwaltung. Produktkennungen und Preise folgen der Entscheidung F08.

Die DB-Reservierung begrenzt das Guthaben erst bei aktiviertem Checkout. Gast und Konto können neue Kerndurchgänge bei nicht verfügbarem Konto-Checkout oder Verbindungsfehler lokal beginnen. Bei einem Cloud-Ausfall bleibt der Fortschritt lokal. Ein bei später tatsächlich aktivierter Energie offline begonnener Durchgang kann auf dem Server durch die normale Reservierungsregel begrenzt werden. Die App übernimmt in Kern nur Premium-Angebote in die Paywall. Laufende Abonnements bleiben im Bereich Vertragsverwaltung erreichbar.

Der Branch basiert auf `main@984c426`. Für die Kern-Paywall liest er nach Integration die Expo-Konstante aus R1. Die Anbieterbindung und die tatsächliche Aktivierung bleiben bis E3 und zur Sandbox-Abnahme offen. Das DB-Feld `checkoutEnabled` bleibt auf dem Ausgangswert `false`.

## Sandbox-Ablauf

Für jeden Fall iOS, Android und Web getrennt erfassen: Build und Commit, Scope, Datum und Prüfkennung, anonymisierte Konto-/Bestellreferenz, erwartetes und beobachtetes Ergebnis, Belegreferenz. Anbieter-Sandbox und Staging verwenden. In `tools/release/readiness.json` erhält `approvals.billingAndCancellation` erst mit echter Prüfung einen bestätigten Status samt Belegreferenz.

| Fall | Durchführung und Beobachtung |
| --- | --- |
| Kauf | Angebot und Anbieterpreis, Weiterleitung, Anbieterbestätigung, Webhook und Premium-Entitlement auf demselben Konto prüfen. |
| Ausstehende Zahlung | Pending im Anbieter auslösen. Zustand und Wiederaufnahme prüfen. Nach tatsächlicher Bestätigung muss das Entitlement genau einmal aktiv werden. |
| Restore | App-Daten auf einem getrennten Testgerät zurücksetzen. Mit demselben Konto anmelden und Restore starten. Erwartet wird das vorhandene Entitlement ohne weitere Bestellung. Auf Web denselben Kontowechsel über RevenueCat-Status und Anbieterportal prüfen. |
| Anbieterwechsel zwischen Geräten | iOS, Android und Web mit demselben Konto prüfen. Das aktive Entitlement wird synchronisiert. Die Vertragsverwaltung führt weiter zum ursprünglichen Anbieter. Ein getrenntes Konto erhält seine eigenen Daten. |
| Kündigung | Direkte Verwaltung beim jeweiligen Anbieter und den deutschen Kündigungseingang prüfen. Zugang bis zum bestätigten Vertragsende und anschließenden Wechsel zu Free beobachten. |
| Ablauf | Sandbox-Laufzeit verstreichen lassen. Statusaktualisierung und den nächsten Durchgang protokollieren. |
| Erstattung | Erstattung beim Anbieter auslösen, Ereignis und Widerruf des Entitlements bestätigen. Wiederholte Zustellung desselben Events einbeziehen. |
| Ausfall und Offline | SDK-Angebote, Statusabruf und Käufe einzeln unterbrechen. Einen neuen und einen bereits begonnenen Kerndurchgang öffnen. Die Lernoberfläche darf bei fehlendem Checkout keinen Nutzer zum Kauf zwingen. |

## Wie wurde es geprüft?

- Inhaltsregression für die Energie- und Zugangsdaten: 5 Tests bestanden.
- App-Tests zum lokalen Zugriff, zur Reservierung und zum Billing-Controller: 40 Tests bestanden. Anschließend bestanden alle fünf Fälle der Zugangssuite erneut, einschließlich eines Übergangs von verfügbarer Kaufmöglichkeit auf ausstehende Store-Zahlung. Die englischen und deutschen Paywall-Texte für Kern nennen nur Free und Premium.
- Beide SQL-Migrationen wurden in isoliertem PostgreSQL/WASM ausgeführt. Geprüft wurden der geschlossene, geöffnete und wieder geschlossene Checkout, leeres Guthaben, Wiederholung derselben Reservierung und Quellenkonflikte.
- Anbieter-Sandbox und echte Supabase-Betriebsprüfung sind offen.

## Definition of Done

- [x] Startfreigabe bei geschlossenem Checkout und ohne Verbindung technisch geprüft
- [ ] Anbieter- und Konto-Nachweise nach E3/F08
- [ ] Review und Integration durch Claude Code

## Fachliche Prüfung

Phillip gibt Produkte und Preise vor. Rechtsprüfung und Sandbox-Abnahme verwenden die tatsächlichen Anbieterwege und Produktbedingungen.
