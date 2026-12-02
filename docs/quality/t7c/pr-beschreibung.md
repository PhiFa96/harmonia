## Arbeitsschritt

T7c, M2, Ziel A, M1-R6. Ersetzt #155.

## Was ändert sich?

- Pinnt `react-native-audio-api` auf 1.0.2 mit Lockfile. Expo SDK 57 und React Native 0.86.3 bleiben die Basis.
- Migriert iOS-Audiooptionen auf `AudioManager.setSystemOptions({ ios: … })` und passt die Jest-Attrappen an. Die App nutzt die öffentlichen Browser-Latenzgetter und übergibt dem PitchFramer weiter Block-Endzeiten.
- Belegt den 1.0.2-Recorder-Zähler und die CNG-Optionen für Aufnahme und Hintergrundbetrieb. [Quellen und Prüftabelle](../m2-befunde/triage.md#t7c--audio-api-1x-02122026)

## Wie wurde es geprüft?

- [x] `pnpm install --frozen-lockfile`, `NODE_OPTIONS=--max-old-space-size=8192 pnpm lint`, `pnpm typecheck` und `pnpm format:check`.
- [ ] `CI=true VITEST_MAX_WORKERS=1 pnpm test` als durchgehend grüner Gesamtlauf. 3.995 Pakettests grün. App zuerst 827/831, vier Fehler im isolierten Nachlauf bestanden.
- [x] `pnpm test:tools` separat ausgeführt, 346 + 39 Tests grün.
- [x] Produktions-Webexport und `check:content:bundle` über 11 JavaScript-Dateien.
- [x] Chromium-QA. 73 Gastfälle im Erstlauf und vier im isolierten Nachlauf bestanden. Neun für den Gast-Build bedingte Fälle ausgelassen.
- [x] Android-CNG und Expo-Autolinking. Die iOS-Introspektion bestätigt den Mikrofontext ohne Audio-Hintergrundmodus.
- [ ] Android-Kompilierung, iOS-Build und Geräteprüfungen in M6. [Vollständige Prüftabelle](../m2-befunde/triage.md#prüfungen-für-t7c)

## Definition of Done

- [ ] Erforderliche GitHub-CI und Reviews am aktuellen PR-Stand erfolgreich. Claude Code übernimmt den PR.
- [ ] Abnahmekriterien einschließlich der ausstehenden nativen Nachweise erfüllt.
- [ ] Alle Texte in Deutsch **und** Englisch (hier keine UI- oder Inhaltsänderung).
- [x] Die bestehenden App-Tests prüfen die migrierten Session-Optionen und synthetische Recorder-Blöcke.
- [ ] Barrierefreiheit auf Geräten abgenommen (keine Änderung der UI).
- [x] Befundregister, Fertigstellungsplan, Übergabe und ADR 0006/0081 ergänzt.

## Fachliche Prüfung

Audio-Uhr und native Erfassung wurden mit simulierten Quellen geprüft. Die Abnahme mit Geräten, Mikrofon und Kopfhörern sowie die Latenzmessungen folgen in M6.
