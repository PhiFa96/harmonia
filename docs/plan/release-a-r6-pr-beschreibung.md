# R6 – Geräte- und Beta-Abnahme

Verwendet den integrierten Kern-Build aus R1–R5. E5 lässt den Rhythmus-Übungsmodus im Umfang. Die vier Gerätebelege, Beta-Kanäle und Anbieterbelege stehen zur Abnahme aus.

## Maestro auf iOS und Android

Die Abläufe in `e2e/mobile/kern/` verwenden die installierte App-ID über `APP_ID` und wählen Deutsch. Zuerst eine entbehrliche Staging-Installation mit integrierten R1–R5 und die Geräte-ID auswählen. Der Onboarding-Ablauf und die ihn aufrufenden Abläufe leeren die lokalen App-Daten. Einstufung und Lektion brauchen einen veröffentlichten Stufe-1-Katalog mit geeigneten Aufgaben. Bis zur Inhaltsfreigabe lassen sich diese Bedienabläufe im normalen Vorschau-Build mit internen Daten proben. Der tatsächliche Kern- und Beta-Build verwendet den gemeinsamen veröffentlichten Katalog.

```sh
maestro --device "$HARMONIA_DEVICE" test -e APP_ID="$HARMONIA_APP_ID" e2e/mobile/kern/onboarding.yaml
maestro --device "$HARMONIA_DEVICE" test -e APP_ID="$HARMONIA_APP_ID" e2e/mobile/kern/placement.yaml
```

- `lesson-resume.yaml` erfordert einen sichtbaren falschen Antwortselektor `WRONG_ANSWER_ID` für die erste Aufgabe im vorgesehenen Testlauf. Den Selektor mit Maestro Studio ermitteln. Die Prüfung erwartet falsches Feedback, App-Wechsel und Wiederaufnahme nach Neustart. Danach die erste Runde bis zur Wiederholungsübersicht beantworten, `lesson-review.yaml` starten und die neue Aufgabenvariante mit dem früheren Fehler vergleichen.
- `account-request.yaml` mit `TEST_EMAIL` des eigenen Staging-Testpostfachs starten. `account-verify.yaml` mit dem empfangenen `TEST_OTP` ausführen, während der Code-Dialog offen ist. Export und Abmeldung nacheinander mit `account-export.yaml` und `account-signout.yaml` prüfen. Im nativen Teilen-Dialog den Export privat ablegen und anschließend `account-export-confirm.yaml` ausführen. Abgemeldet prüfen, dass Kontodaten weder sichtbar noch im Gast-Export enthalten sind.
- Für `account-delete.yaml` frisch mit dem eigenen entbehrlichen Staging-Konto anmelden. Das Skript verlangt `TEST_EMAIL` und `CONFIRM_STAGING_DELETION=yes`. Bei erneuter Identitätsprüfung einen neuen Code im geöffneten Dialog bestätigen. Den Löschbeleg getrennt und privat ablegen. Testpostfach, Codes, Belege und vollständige Maestro-Ausgaben bleiben außerhalb von Git.
- `paywall.yaml` nur bei tatsächlich konfiguriertem Checkout und einem Sandbox-Konto ohne verfügbare Lernenergie ausführen. Auf der Lektionsvorschau starten und `CHECKOUT_ACTIVE=yes` setzen. Die Prüfung erwartet die Meldung über fehlende Energie. Belege für Sandbox-Kauf, Wiederherstellung und Rückerstattung kommen aus den Testumgebungen der gewählten Anbieter.

## Messung und Gerätebeleg

Für jeden der vier Plätze aus `tools/qa/device-readiness.json` eine separate Messdatei anlegen. Erforderliche Metadaten sind `platform`, `slot`, `deviceModel`, `osVersion`, `testedAt`, `reviewer` und `evidenceReference`. Unter `samples` je mindestens fünf Werte in Millisekunden erfassen. Den Build-Hash, Audioausgabegerät und die Rohaufnahme im referenzierten Beleg dokumentieren.

| Feld | Messstrecke |
| --- | --- |
| `startupMs` | Kaltstart ab Antippen des App-Symbols bis zur bedienbaren Startansicht eines eingerichteten Geräts |
| `lessonOpenMs` | Antippen von „Lektion ansehen“ bis zur bedienbaren ersten Einführungskarte |
| `keyboardMs` | Fingerkontakt auf Klaviatur bis zur ersten hörbaren Note |
| `rhythmMs` | Fingerkontakt beim Rhythmus-Üben bis zum hörbaren Schlag |

Für Start und Lektion dieselbe Kamera oder dieselben Trace-Marker mit bekannter Auflösung nutzen. Für Audio Fingerkontakt und Schallbeginn synchron aufnehmen, etwa mit zwei Spuren für Kontakt und Mikrofon bei mindestens 48 kHz. Lautsprecher und kabelgebundene Kopfhörer getrennt dokumentieren. Bluetooth getrennt ausweisen. Stummschaltung, Unterbrechung und Hintergrund mit dem tatsächlich verwendeten Audioausgang von Hand prüfen.

`node tools/qa/core-device-measurements.mjs <messung.json>` gibt je Strecke p95 und einen Belegsatz aus. Für `audibleLatencyMs` zählt der höhere p95-Wert aus Klaviatur und Rhythmus. Die Grenzen sind unter 3.000, 1.000 und 50 ms entsprechend `tools/qa/budgets.json`. Nur belegte Messungen in den passenden Geräteplatz übernehmen. Die manuellen Prüffelder bleiben im erzeugten Satz leer beziehungsweise falsch. Das Werkzeug schreibt die Freigabedatei nicht. Für die Schlussprüfung `pnpm qa:release` ausführen.

## Bedienhilfen

VoiceOver am iPhone, TalkBack unter Android und mit Tastatur im Web NVDA mit Firefox oder VoiceOver mit Safari prüfen. Danach dieselben Strecken mit großer Schrift (bis 200 % im Rahmen der Plattform) und reduzierter Bewegung wiederholen. Fokusreihenfolge, Statusansagen, Textumbruch, erreichbare Aktionen und ausreichende Zeit für jede Kernansicht dokumentieren.

| Kernansicht | Prüfhandlung |
| --- | --- |
| Onboarding und Zugang | Auswahl, ausgewählten Zustand, Fortschritt, Fehler und E-Mail-Code vorlesen lassen. Zurück und weiter testen. |
| Lernen und Einstufung | Einheit öffnen, Pause und Fortsetzen durchführen. Der Fokus kehrt zur sichtbaren Aufgabe zurück. |
| Lektion und Wiederholung | Einführung lesen, Audio gezielt starten, prüfen und Fehler wiederholen. Meldungen und Klaviaturtasten einzeln erreichen. |
| Üben und Rhythmus | Übungsform wechseln, Metronom starten und beenden, sichtbare Rhythmusmarkierung bei reduzierter Bewegung prüfen. |
| Wissen | Suchen, Treffer öffnen, Überschriften vorlesen, nach Zurück zur Trefferliste finden. |
| Fortschritt und Profil | Zahlen und Tagesziel verständlich vorlesen, Sprache sowie Einstellungen ändern. |
| Konto, Export, Löschung und Premium | Feldfehler und Dialogfokus ansagen lassen. Nach Abbruch zur auslösenden Aktion zurückkehren. Systemdialog separat prüfen. |

## Beta-Kanäle

`RELEASE_SCOPE=kern-v1 pnpm check:beta` listet offene Voraussetzungen je Plattform. `pnpm check:beta:start --platform ios|android|web` jeweils einzeln mit Kern-Build-Konfiguration ausführen. Die Freigabe zur Checkout-Bereitschaft dokumentiert den entschiedenen E3-Zustand und bei aktivem Checkout die Sandbox-Belege.

- iOS: EAS-Profil `beta` mit TestFlight-Gruppe, geprüftem Build und EAS-Bindung ausführen. Android: dasselbe Build-Profil verwenden und den konkreten Build im internen Test von Play als Entwurf prüfen.
- Web: `beta:build:web` erstellt den Kandidaten mit `kern-v1`; `beta:serve:web` schützt App, Anleitungen und Assets über den bestehenden Zugang. Kandidat und Freigabe sind an Commit, öffentlichen Katalog und Umfang gebunden. Die Beta-Hinweise gibt es in DE, en-US und en-GB.

Lokal bestanden 15 Beta-Werkzeugtests. Die elf Maestro-Dateien wurden als YAML geprüft. Die vier Geräteplätze, Grenzwerte und ungültige Messreihen wurden mit synthetischen Eingaben geprüft. Native Maestro-Läufe benötigen eine installierte App, Geräte und eine Staging-Bindung.

Der isolierte Browser-Nachlauf im integrierten Vorschau-Build lag für den Start bei 2,04 s und für die Lektionsöffnung bei 0,72 s (p95 bei je fünf Messungen). Der Vergleich mit dem App-Stand von `main@984c426` ergab 1,98 s und 0,70 s. Bei parallel laufenden Browserprüfungen überschritt die integrierte Vorschau mit 4,82 s und 1,14 s beide Grenzen. Diese Werte betreffen Chromium im lokalen Container. Die vier physischen Geräteplätze bleiben offen.
