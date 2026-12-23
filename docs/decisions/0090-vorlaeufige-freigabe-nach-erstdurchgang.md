# ADR 0090 – Vorläufige Freigabe der Stufen 1–2 nach dem Erstdurchgang

**Status angenommen · Entscheidung Phillip am 21.12.2026, Umsetzung Claude.**

## Kontext

ADR 0087 verlangt für jede Freigabe zwei bestandene Durchgänge mit verschiedenen Prüfkennungen. Am 11.12.2026 hat Phillip entschieden, dass den Zweitdurchgang eine Person übernimmt. Bis zum 21.12.2026 hatten alle 598 Datensätze des Umfangs `kern-v1` (Stufen 1–2 samt Abhängigkeitshülle) einen bestandenen Erstdurchgang unter `claude-code`, ohne offenen Eintrag `nachbessern`. Eine prüfende Person stand nicht zur Verfügung. Ohne Freigabe liefert die App keine Lektion aus.

Am 21.12.2026 hat Phillip den Zweitdurchgang durch Fachpersonen zurückgestellt: Die App soll zuerst veröffentlicht werden können, Fachpersonen prüfen danach.

## Entscheidung

1. **Ersatz des Zweitdurchgangs.** Das Freigabeprotokoll (`release-log.json`) führt einen Abschnitt `provisionalReleases`. Ein Eintrag nennt diese Entscheidung, wer sie getroffen hat, das Datum, einen Bericht und die erfassten Datensatz-IDs. Für einen erfassten Datensatz gilt die Freigabe als belegt, wenn
   - ein bestandener Erstdurchgang zum **aktuellen** Prüfwert vorliegt, der am oder vor dem Entscheidungsdatum eingetragen ist,
   - kein aktueller Eintrag `nachbessern` vorliegt und
   - alle anwendbaren Bereiche bestätigt sind (unverändert ADR 0087).
2. **Keine Ausweitung.** Ändert sich ein Datensatz danach, gilt die Entscheidung für ihn nicht mehr. Er braucht einen neuen Erstdurchgang und entweder einen regulären Zweitdurchgang oder eine neue, dokumentierte Entscheidung. Eine neue Version fällt deshalb nicht still unter diese Freigabe.
3. **Umfang.** Erfasst sind genau die 598 Datensätze der Hülle von `kern-v1`. Stufen 3–5 sind nicht erfasst und bleiben `in_pruefung` bzw. `entwurf`.
4. **Zweitdurchgang bleibt vorgesehen.** Der Ablauf `content:second-round` bleibt unverändert. Ein später eingetragener Zweitdurchgang einer Person ersetzt die vorläufige Grundlage; ein Befund `nachbessern` sperrt den Datensatz wie bisher sofort.
5. **Kennzeichnung.** `content:release --plan` und der Freigabebericht weisen vorläufig freigegebene Datensätze aus. In der App selbst erscheint kein Hinweis; die Grundlage steht in den Rechts- und Qualitätsunterlagen.

## Ergänzung vom 22.12.2026

K7 hat nach der Fachprüfung mit Codex 169 Datensätze der Stufen 1–2 geändert. Nach Punkt 2 galt die Entscheidung vom 21.12.2026 für sie nicht mehr. Phillip hat am 22.12.2026 entschieden, sie nach bestandener Gegenprüfung durch Codex wieder vorläufig freizugeben. Umfang und Nachweis: [Bericht](../quality/m5/vorlaeufige-freigabe/k7.md). Die Punkte 1–5 gelten unverändert.

## Ergänzung vom 23.12.2026

K9 hat 36 Datensätze der Stufen 1–2 geändert (ADR 0092). Phillip hat am 23.12.2026 entschieden, sie nach dem Erstdurchgang wieder vorläufig freizugeben, ohne Gegenprüfung durch Codex. Umfang und Nachweis: [Bericht](../quality/m5/vorlaeufige-freigabe/k9.md). Die Punkte 1–5 gelten unverändert.

## Zweite Ergänzung vom 23.12.2026 (K10)

K10 hat vier Lerntexte korrigiert und damit sieben Prüfwerte der Stufen 1–2 geändert. Phillip hat am 23.12.2026 entschieden, sie nach dem Erstdurchgang wieder vorläufig freizugeben, ohne Gegenprüfung durch Codex. Umfang und Nachweis: [Bericht](../quality/m5/vorlaeufige-freigabe/k10.md). Die Punkte 1–5 gelten unverändert.

## Folgen und Grenzen

- Die Erstdurchgänge sind Selbstprüfungen von Claude, zum Teil seiner eigenen Korrekturen (K4–K6). Diese Freigabe beruht damit auf **einer** Prüfung, nicht auf zwei unabhängigen. Fehler, die der Erstdurchgang übersehen hat, können ausgeliefert werden; die Inhaltsmeldungen (P2.13) bleiben der Weg für Rückmeldungen.
- ADR 0005 (fachliche Prüfung durch Claude) und ADR 0087 (gebundener Prüfwert) gelten weiter. Nur die Pflicht zu einer zweiten Prüfkennung wird für die erfassten Datensätze durch diese Entscheidung ersetzt.
- Die übrigen Veröffentlichungsvoraussetzungen (Konten, Recht, Geräte, Beta) sind davon nicht berührt.
- Der öffentliche Export enthält jetzt Inhalte. Die Größenwache für Web-JavaScript steigt von 6 MiB roh / 1,5 MiB Gzip auf 8 MiB / 2 MiB (gemessen 6,9 MB / 1,7 MB), siehe [Qualitätsdurchgang](../plan/qualitaets-durchgang.md). Start- und Ladezeitziele aus ADR 0023 bleiben unverändert.
- Der typisierte Lint lädt den öffentlichen Katalog jetzt mit Inhalten und braucht lokal rund 5,2 GB; der CI-Schritt erhält dafür 8 GiB Heap statt 4 GiB. Die Supabase-Proben im öffentlichen Modus prüfen die Entwurfsgrenze mit der ersten nicht freigegebenen Lektion und erwarten Stufe-1-Inhalte und -Quellen als angenommen.

[Bericht](../quality/m5/vorlaeufige-freigabe/README.md) · [ADR 0087](0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)
