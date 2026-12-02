## Arbeitsschritt

T7d · Expo SDK 58 und React Native 0.88.1

Closes #153

## Was ändert sich?

- Expo 58.1.0, React Native 0.88.1 und Metro Runtime 58.0.17 folgen der SDK-Matrix.
- React-Native-Refs, Dateiexport, Router-Zurückschutz und der Jest-Testaufbau verwenden die SDK-58-APIs.
- SQLite füllt OPFS-Pools bis auf 32 Plätze auf und hält parallele Datenbanköffnungen getrennt. Der Browserfall prüft acht Datenbanken samt Rollback-Journalen.
- Android-CNG bindet Audio API 1.0.2, Purchases 11.0.0 und MIDI 0.0.6 ein.

## Wie wurde es geprüft?

- [x] `pnpm lint`
- [x] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] Auf Geräten/Plattformen getestet (falls App betroffen): iOS / Android / Web

Die 3.995 Paket- und 831 App-Tests sind über den Sammellauf und die Nachläufe belegt. Der erste Sammellauf endete im App-Teil, die Stufe-2-Suite bestand mit 4 GiB Heap im eigenen Prozess. Die lokalen Nachweise und offenen Punkte stehen in der [T7d-Triage](https://github.com/PhiFa96/harmonia/blob/codex/t7d-expo-sdk-58/docs/quality/m2-befunde/triage.md#t7d--expo-sdk-58-02122026). iOS-Build, Android-Kompilierung und native Geräteabnahme bleiben in M6 offen.

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich. Lokale Tests stehen in der Triage.
- [ ] Abnahmekriterien des Arbeitsschritts erfüllt
- [x] Deutsch und Englisch für die bestehenden UI-Texte beibehalten
- [x] SQLite-Regression im Browser abgedeckt
- [x] Web-Tastatur und Barrierefreiheit mit Playwright und axe geprüft
- [x] Plan, ADR 0001 und CLAUDE.md aktualisiert

## Fachliche Prüfung

Für das Plattformupdate ist keine musikfachliche Prüfung erforderlich. Der Inhaltscheck meldet 0 freigegebene Lektionen bei Katalogversion 33.
