## Arbeitsschritt

R3 für Ziel A und Umfang Kern.

## Was ändert sich?

Native Store-Builds beziehen die App-IDs und Projektbindung aus den Readiness-Dateien. Expo bindet OTA-Updates an den nativen Fingerprint. Der Betriebsplan enthält eine anbieterneutrale HTTP-Header-Probe, einen aus dem R1-Manifest erzeugten Supabase-Bereitstellungsplan und einen lokalen Restore-Probelauf. [Betriebsanleitung](release-a-betrieb.md)

## Wie wurde es geprüft?

Fünf gezielte App-Konfigurations- und Beta-Prüfungen sowie sechs Betriebs- und Gate-Tests bestanden. Der lokale Kopfzeilentest bestätigte COOP und COEP am tatsächlichen Kern-Web-Export. Der isolierte Export liefert keinen eigenständigen WASM-Pfad. Für bereitgestellte WASM-Dateien prüft das Werkzeug zusätzlich den MIME-Typ. Der Plan enthält in beiden Umgebungen 51 Basismigrationen, elf Functions aus R1 und einen vorgeschlagenen Retention-Termin. Die lokale Rollback-Probe hat den passenden Kern-Export akzeptiert und abweichende Bytes zurückgewiesen. Ein zusätzlicher lokaler Konfigurationslauf prüfte fehlende und ungültige Bindungen sowie unterschiedliche, synthetische EAS-Projekte für Produktion und Beta. Echte Restore-, OTA- und Hosting-Bindungen sind offen.

## Definition of Done

- [ ] Echte Staging- und Betriebsabnahme durch Phillip
- [ ] Anbieterwahl E2 und Rechtsbelege
- [ ] Review und Integration durch Claude Code

## Fachliche Prüfung

Betriebsnachweise referenzieren Umgebung, Commit, Datum, Prüfkennung und Ergebnis. Sie werden bei der tatsächlichen Abnahme eingetragen.
