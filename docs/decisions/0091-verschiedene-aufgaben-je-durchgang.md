# ADR 0091 – Verschiedene Aufgaben je Durchgang

**Status:** angenommen und umgesetzt, 23.12.2026.

## Kontext

Phillip meldete am 23.12.2026, dass nach dem Lernen oft dieselben Aufgaben kommen. Die Messung am ausgelieferten Katalog (86 Lektionen, 60 Seeds je Lektion, 67.560 Aufgaben) bestätigt das. Es gibt drei Ursachen:

1. **Unabhängige Ziehung.** Jede Aufgabe wurde zufällig erzeugt, ohne die bisherigen zu kennen. Nur Lektionen mit `distinctTasks` (ADR 0088) schlossen Doppelte aus. 20 % aller Aufgaben waren im selben Durchgang schon dran, 77 % der Durchgänge enthielten mindestens eine Wiederholung.
2. **Immer dieselbe Quelle.** Die Wiederholungen aus früheren Lektionen wählten stets die Quelle, die der Zielwahrscheinlichkeit am nächsten lag. In einem simulierten Weg durch alle 86 Lektionen kam `notation.l1.staff.reading` in 37 Lektionen vor.
3. **Kleiner Aufgabenvorrat.** Einige Übungssätze lassen weniger verschiedene Aufgaben zu, als sie verlangen. `history.l2.period-contexts.apply` stellt zwölf Aufgaben aus zwei Lehrdossiers.

## Entscheidung

Ursachen 1 und 2 werden in der Auswahl behoben, ohne Inhalte zu ändern.

- `spreadTasks` zieht je Aufgabe bis zu 48 Kandidaten (bei `distinctTasks` 256) und nimmt eine neue. Reicht der Vorrat nicht, kommt die am seltensten gezeigte Aufgabe, möglichst nicht eine der beiden letzten.
- Als gleich gilt, was Lernende als dieselbe Aufgabe sehen (`visibleTaskKey`). Zwei verschiedene Notenbilder mit derselben Antwort sind zwei Aufgaben.
- Drei gleiche Antworten in Folge werden nur nachrangig vermieden. Eine strengere Regel würde Antworten vorhersagbar machen.
- Die Fehlerrunde meidet alle Aufgaben des ersten Durchgangs und ihre eigenen, soweit der Vorrat reicht. Die Folge hängt nicht davon ab, welche Fehler gemacht wurden, damit der Server einen einzelnen Index nachrechnen kann.
- Wiederholungen aus früheren Lektionen: Unter den Quellen mit einer erwarteten Lösungsquote von 0,60 bis 0,95 kommt zuerst, was am längsten nicht geübt wurde. Aufgabenprofile, die die Lektion selbst übt, stehen hinten. Das ergänzt ADR 0029, dessen Zielbereich 0,70–0,85 weiter die Reihenfolge der Pflichtaufgaben bestimmt.
- „Schwächen trainieren“ nimmt verschiedene Aufgabenprofile vor mehrfachen gleichen.

Neue Durchgänge tragen `flow:3` (fest), `flow:4` (adaptiv), `weak:2` und `review:2`. Die alten Kennungen bleiben mit der alten Ziehung gültig. Gespeicherte Durchgänge, Lernnachweise und Meldungen werden deshalb unverändert nachgerechnet.

## Ergebnis

| Messwert | vorher | nachher |
| --- | --- | --- |
| Aufgaben, die im Durchgang schon vorkamen | 13.509 (20,0 %) | 6.585 (9,7 %) |
| Durchgänge mit mindestens einer Wiederholung | 3.991 von 5.160 (77 %) | 1.955 (38 %) |
| dieselbe Aufgabe direkt hintereinander | 3.495 | 86 |
| häufigste Wiederholungsquelle, simulierter Weg | in 37 Lektionen | in 20 Lektionen |
| Quelle schon in der vorigen Lektion wiederholt | 142 von 266 | 57 von 266 |

Der simulierte Weg nimmt 85 % richtige Antworten und vier Lektionen am Tag an. Er ist eine Modellrechnung, keine Messung mit Lernenden.

## Folgen

- Katalog, Prüfwerte und Freigaben bleiben unverändert. Generatoren und Bewertung sind nicht berührt.
- Die Edge Functions müssen vor oder mit der App ausgeliefert werden. Ältere Functions kennen `flow:3` nicht.
- Der Start einer ausgelieferten Lektion kostet in Node höchstens rund 40 ms, eine Fehlerrunde rund 80 ms. Auf echten Geräten ist das nicht gemessen.

## Offen: kleiner Aufgabenvorrat

Nachtrag 23.12.2026: Diese elf Lektionen erweitert [ADR 0092](0092-groesserer-aufgabenvorrat.md).

Die verbleibenden Wiederholungen entstehen durch Ursache 3. Lektionen mit mindestens fünf unvermeidbaren Wiederholungen je Durchgang:

| Lektion | Aufgaben | Wiederholungen vorher | nachher |
| --- | --- | --- | --- |
| `history.l2.period-contexts.apply` | 15 | 10,0 | 10,0 |
| `aural.l2.rhythm-detail.practice` | 14 | 8,0 | 8,0 |
| `aural.l2.rhythm-detail.apply` | 15 | 8,1 | 8,0 |
| `history.l2.period-contexts.practice` | 14 | 8,0 | 8,0 |
| `aural.l1.pulse-rhythm.choice` | 15 | 6,7 | 6,0 |
| `history.l2.period-contexts.foundation` | 11 | 6,0 | 6,0 |
| `notation.l2.clefs-registers.grand` | 14 | 6,1 | 5,2 |
| `notation.l1.staff.reading` | 14 | 6,7 | 5,0 |
| `rhythm.l1.pulse.groups` | 14 | 6,4 | 5,0 |
| `aural.l1.pulse-rhythm.pulse` | 8 | 5,1 | 5,0 |
| `scales.l2.key-reading.lesson` | 14 | 5,4 | 5,0 |

Abhilfe ist nur über mehr Aufgabenvarianten möglich. Das ändert Prüfwerte und braucht einen neuen Erstdurchgang sowie Phillips Freigabe nach ADR 0090.

## Verworfene Alternativen

- **`distinctTasks` für alle Lektionen:** Der Vorrat reicht oft nicht. Die Erzeugung bräche ab, und alle Prüfwerte würden sich ändern.
- **Weniger Aufgaben in kleinen Lektionen:** verkürzt den Pflichtstoff und verschiebt die 80-%-Regel.
