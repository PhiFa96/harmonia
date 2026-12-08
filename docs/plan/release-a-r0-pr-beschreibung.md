## Arbeitsschritt

R0 für Ziel A und Umfang Kern auf `main@984c426`.

## Was ändert sich?

Eine Checkliste ordnet Anbieter, externe Bindungen, öffentliche Angaben, Nachweise und die zugehörigen Gates zu. Für Hosting, SMTP und native Absturzüberwachung nennt sie Wahlmöglichkeiten für E2. [Checkliste](release-a-voraussetzungen.md)

## Wie wurde es geprüft?

- `pnpm --silent p2:status --json` mit dem unveränderten Checkout. Ein Abgleich der JSON-Schlüssel ordnet alle 151 offenen Einträge jeweils genau einer von 16 Tabellenzeilen zu.
- 32 vorhandene Release-, Beta-, Geräte- und Storefront-Tests bestanden.
- Die Checkliste berücksichtigt Expo-App-Konfiguration, EAS-Profile, Supabase-Konfiguration, öffentliche Env-Typen und die vorhandenen Release-, Store-, Rechts-, Geräte- und Beta-Gates.

## Definition of Done

- [x] Bestandsaufnahme mit Zuständigkeiten und Gate-Zuordnung
- [x] Wahlmöglichkeiten für E2 mit Datenschutz- und Kostenfolgen
- [ ] Review und Integration durch Claude Code

## Fachliche Prüfung

Die Belege für Konten, Verträge, Geräte, Beta und Freigaben entstehen in den dafür vorgesehenen Arbeitsgängen.
