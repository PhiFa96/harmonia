# ADR 0092: Größerer Aufgabenvorrat für elf Lektionen

- **Status:** angenommen, geänderte Datensätze am 23.12.2026 wieder vorläufig freigegeben (ADR 0090)
- **Datum:** 23.12.2026
- **Ergänzt:** [ADR 0091](0091-verschiedene-aufgaben-je-durchgang.md)

## Anlass

ADR 0091 verteilt die Aufgaben eines Durchgangs. In elf Lektionen der Stufen 1–2 reichte der Vorrat trotzdem nicht: Zwölf Aufgaben kamen zum Beispiel aus zwei Vorlagen. Phillip hat am 23.12.2026 entschieden, diese Lektionen zu erweitern.

## Entscheidung

Der Vorrat wächst innerhalb des bisherigen Lernziels und der bisherigen Aufgabenzahl.

| Lektion | Vorrat vorher | nachher | Änderung |
| --- | --- | --- | --- |
| `history.l2.period-contexts.*` (drei) | 2 | 18 | je Epoche drei Werkjahre und drei Merkmale |
| `aural.l2.rhythm-detail.practice` | 2 | 18 | zwei bis vier Grundschläge, drei Tonlagen |
| `aural.l2.rhythm-detail.apply` | 4 | 16 | vier Notengerüste |
| `aural.l1.pulse-rhythm.choice` | 6 | 14 | acht weitere Rhythmen |
| `aural.l1.pulse-rhythm.pulse` | 3 | 9 | drei Tonlagen |
| `notation.l2.clefs-registers.grand` | 2 + 5 | 4 + 11 | erst A3–D4, dann E3–A4; je Schlüssel höchstens zwei Hilfslinien |
| `notation.l1.staff.reading` | 9 | 9 + 9 | vier der zwölf Fragen gelten Linie oder Zwischenraum |
| `rhythm.l1.pulse.groups` | 4 + 3 | 12 + 3 | auch Begriffe zu Puls und Tempo; vier statt acht Tippaufgaben |
| `scales.l2.key-reading.lesson` | 5 | 5 + 45 | fünf Fragen nach dem Ton unter der Vorzeichnung |

Neue Varianten sind über Parameter zuschaltbar (`variety: 'extended'`, `features: 'varied'`, Thema `signature-note`). Ohne diese Angaben erzeugt jeder Generator dieselben Aufgaben wie bisher. Deshalb ändern sich genau 36 Prüfwerte.

## Ergebnis

Gemessen über 86 Lektionen mit je 60 Durchgängen, wie in ADR 0091:

| Messwert | vor ADR 0091 | ADR 0091 | jetzt |
| --- | --- | --- | --- |
| Aufgaben, die im Durchgang schon vorkamen | 20,0 % | 9,7 % | 3,6 % |
| Durchgänge mit mindestens einer Wiederholung | 77 % | 38 % | 27 % |
| dieselbe Aufgabe direkt hintereinander | 3.495 | 86 | 32 |

In neun der elf Lektionen wiederholt sich keine Aufgabe mehr, in `staff.reading` und `pulse.groups` je Durchgang eine. Am meisten bleiben `notation.l1.staff.anchor` und `history.l1.sources.context` mit je vier.

## Folgen

- Katalog und Fähigkeitsplan stehen auf 52. Die 36 Datensätze haben einen neuen Erstdurchgang; Phillip hat sie am 23.12.2026 wieder vorläufig freigegeben ([Bericht](../quality/m5/vorlaeufige-freigabe/k9.md)).
- Fünf unveränderte Lektionen verweisen auf geänderte Artikel und standen bis zur Freigabe ebenfalls auf `in_pruefung`.
- Aktive Durchgänge der elf Lektionen müssen neu gestartet werden.

## Verworfene Alternativen

- **Weniger Aufgaben je Lektion:** kürzt den Pflichtstoff und verschiebt die 80-%-Regel.
- **Nur Tempo oder Tonhöhe ändern:** wäre für Lernende bei Rhythmusfragen dieselbe Aufgabe. Bei Pulsfragen ist die Tonlage dagegen der einzige zulässige Unterschied, weil es nur drei Gruppengrößen gibt.
