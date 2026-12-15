# ADR 0088 – Stufen 1–2 ohne Mikrofonaufgaben

**Status angenommen · Entscheidung von Claude Code am 08.12.2026 (E1 aus dem [Codex-Auftrag R](../plan/codex-plan-release-a.md)).**

## Kontext

Die erste veröffentlichte App erscheint im Umfang „Kern“ ohne Mikrofonfunktionen (Phillip, 08.12.2026). Drei Übungssätze der Stufen 1–2 enthalten acht Sing- und Nachspielaufgaben:

| Lektion | Fähigkeit der Lektion | Mikrofonaufgaben | Übrige Aufgaben |
| --- | --- | --- | --- |
| `aural.l1.pitch-intervals.intervals` | `aural.third-fourth-fifth` | 2 × SING_INTERVAL, 2 × SIGHT_SING | 8 × INTERVAL_IDENTIFY_AURAL (3 Terzen, 3 Quarte/Quinte, 2 gemischt) |
| `aural.l2.melody.foundation` | `aural.simple-intervals` | 2 × SIGHT_SING | 6 × INTERVAL_IDENTIFY_AURAL |
| `aural.l2.melody.apply` | `aural.melodic-memory` | 2 × PLAY_BACK | 10 × LISTENING_CHOICE `melodic-memory` |

Codex hat den heutigen Ablauf ohne Mikrofonfreigabe nachgerechnet und drei Varianten vorgelegt ([Entwurf R1](https://github.com/PhiFa96/harmonia/blob/codex/release-a-r1-umfang/docs/plan/release-a-r1-pr-beschreibung.md)). Ersetzen (A), Herausfiltern nur im Kern-Umfang (B), strukturelle Skip-Plätze (C).

## Entscheidung

Variante A, aber **für den gemeinsamen Katalog**, nicht als eigene Kern-Fassung. Die acht Mikrofonaufgaben werden durch Erkennungsaufgaben derselben Lektionsfähigkeit ersetzt, mit vorhandenen Parametern:

| Lektion | Änderung | Neue Aufgaben |
| --- | --- | --- |
| `aural.l1.pitch-intervals.intervals` | gemischte Spezifikation m3/M3/P4/P5, `melodic-up`, 64–77: Anzahl 2 → 6 | 12 |
| `aural.l2.melody.foundation` | INTERVAL_IDENTIFY_AURAL: Anzahl 6 → 8 | 8 |
| `aural.l2.melody.apply` | LISTENING_CHOICE `melodic-memory`: Anzahl 10 → 12 | 12 |

Bestehensregel (80 % der Erstaufgaben, ADR 0011), Hinweise, Importe und alle übrigen Spezifikationen bleiben unverändert.

## Begründung

- Alle drei Lektionen üben eine **Erkennungs**fähigkeit. Die Singaufgaben waren eine produktive Ergänzung, keine eigene Fähigkeit im Graphen. Weitere Erkennungsaufgaben derselben Spezifikation belegen genau die Fähigkeit, die die Lektion ausweist.
- Nur vorhandene, bereits geprüfte Parameter und keine neue Aufgabenform. Einzige neue Logik ist das unten beschriebene Neuziehen doppelter Aufgaben.
- Ein gemeinsamer Katalog vermeidet zwei Fassungen derselben Lektion mit getrennten Prüfwerten, Planschlüsseln und Importregeln. Was geprüft wird, ist genau das, was ausgeliefert wird.
- Die Längen 12/8/12 bleiben erhalten. Variante B hätte `aural.l2.melody.foundation` unter die Mindestlänge 8 gedrückt, Variante C hätte Fortschrittsanzeige und Nenner auseinanderlaufen lassen.
- Die Lektionstexte und Einführungskarten nennen das Singen nicht; sie bleiben gültig.

## Folgen

- Katalog und Fähigkeitsplan 36 → 37; die drei Übungssätze und Lektionen sowie alle Lektionen, deren Mischplan daraus importiert, erhalten neue Versionen und Planschlüssel. Die geänderten Datensätze brauchen einen neuen Erstdurchgang.
- Die drei Lektionen tragen `distinctTasks: true` (Umsetzung durch Codex, im Review angenommen): Der Lektionsspieler zieht eine Aufgabe neu, wenn ihre Variante im Durchgang schon vorkam, höchstens 256-mal. Mischpläne übernehmen das Feld, App und Server-Nachrechnung erzeugen deshalb dieselbe Folge. Über je 64 Seeds gibt es keine doppelte Aufgabe pro Durchgang.
- Die Mikrofon-Aufgabentypen, ihre Engine und Oberfläche bleiben im Code. Stufen 3–4 behalten ihre Mikrofonaufgaben; sie gehören nicht zum Kern-Umfang. *Nachtrag 15.12.2026: Seit [ADR 0089](0089-stufen-3-4-ohne-mikrofonaufgaben.md) sind auch die Mikrofonaufgaben der Stufen 3–4 ersetzt. Die Chor-Einheit liegt außerhalb des Prüfumfangs.*
- Wenn das Mikrofon später aktiviert wird, kommen Sing- und Nachspielaufgaben als eigene Lektionen oder Übungssätze zurück, mit eigener Fachprüfung und echter Geräteabnahme (ADR 0037 gilt dann weiter).
- Das Kern-Gate prüft, dass die veröffentlichte Hülle der Stufen 1–2 keinen Mikrofon-Aufgabentyp enthält.

## Verworfene Alternativen

- **B, Herausfiltern im Kern:** unterschreitet die Mindestlänge und braucht eine zweite, umfangsabhängige Fassung.
- **C, Skip-Plätze:** liefert Mikrofon-Spezifikationen aus, die nie ausführbar sind; Anzeige und Wertung zählen verschieden.
- **A nur für Kern:** fachlich gleich, aber mit doppelter Prüf- und Planlogik ohne Nutzen, solange es keine Veröffentlichung mit Mikrofon gibt.
