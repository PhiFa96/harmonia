# M5 Erstdurchgang Stufen 3–4 nach der Nacharbeit N5 – Übersicht

- Durchgang `erst`, Prüfdatum 2026-12-21, Prüfkennung `claude-code`, Grundlage `main@4db0465` (Merge von #231), Katalog 50.
- **Selbstprüfung:** Claude hat die Nacharbeit N5 selbst umgesetzt und prüft sie hier selbst. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person mit anderer Kennung (ADR 0087).
- Geprüft sind alle Zeilen der Stufen 3–4 ohne gültigen bestandenen Erstnachweis am aktuellen Prüfwert. Bögen: [stufe-3.json](stufe-3.json), [stufe-4.json](stufe-4.json), eingetragen mit `pnpm content:review --record`.

## Ergebnis

| Stufe | Zeilen | bestanden | nachbessern | Bericht |
| --- | ---: | ---: | ---: | --- |
| 3 | 103 | 103 | 0 | [stufe-3.md](stufe-3.md) |
| 4 | 47 | 47 | 0 | [stufe-4.md](stufe-4.md) |
| **Summe** | **150** | **150** | **0** | |

Damit stehen alle Zeilen der Stufen 3–4 mit Prüfdurchgang auf `in_pruefung`. Freigegeben ist nichts. `aural.l4.choir` bleibt nach ADR 0089 ohne Durchgang.

Die 150 Zeilen sind die 143 Prüfwerte, die N5 geändert hat, soweit sie in den Stufen 3–4 liegen (137), dazu 13 Lektionen der Stufe 3, deren Inhalt gleich blieb, die im ersten Durchgang aber nur wegen ihrer Einführungskarte `nachbessern` waren. Ein `nachbessern`-Eintrag blockiert seinen Stand dauerhaft (ADR 0087). Diese 13 Lektionen stehen deshalb wie in K4 auf Version 50, ohne inhaltliche Änderung, damit der alte Eintrag nicht mehr auf den neuen Stand passt; sie sind am neuen Stand geprüft. Die sechs geänderten Zeilen der Stufe 5 (Satzaufgaben) liegen außerhalb dieses Durchgangs und bleiben `entwurf`.

## Vor dem Eintrag behoben (Katalog 50)

Die Durchsicht fand zwei Sprachfehler in den englischen Texten von N5. Sie sind vor dem Eintrag behoben; die zwölf betroffenen Zeilen (alle schon `entwurf`) stehen auf Version 50 und sind am neuen Prüfwert geprüft. Mit den 13 Lektionen oben stehen 25 Zeilen auf Version 50.

| Nr. | Art | Befund | Behebung |
| --- | --- | --- | --- |
| E5-1 | en | Die Erklärung der Verdopplungsaufgabe lautete „The chord is a {{chord}}“, also „a F major triad“ und „a A minor triad“. | „The chord is the {{chord}}“; Test `packages/i18n/src/m5-erst5.test.ts`. |
| E5-2 | en | Neue Texte schrieben „II–V–I“ und „Between II and V“, der Bestand schreibt „ii–V–I“. Die Karte der Stufe 3 hieß „II–V–I“. | en-US/en-GB „ii–V–I“, „ii, V and I“, „Between ii and V“; Kartentitel „The ii–V–I progression“. Deutsch bleibt bei „II–V–I“. |

## Hinweise ohne Einfluss auf das Ergebnis

- n5-a: Die Definition der Parallelen nennt „fünf oder acht Stammtöne, auch im Einklang“. Der Einklang umfasst einen Stammton; der Zusatz ist als Erweiterung lesbar, aber nicht ganz glatt.
- n5-b: Die interne Startseite der Satzwerkstatt (`/part-writing`, nur intern bei Entwurfslektionen sichtbar) zeigt weiter `satbDraft`. Sie gehört zu keinem Prüfwert; H4-11 betraf die Aufgaben selbst.
- n5-c: Der Hinweis 1 der Modulationsaufgabe nennt den fremden Dominantseptakkord „Zwischendominante“, auch wenn er sich danach als Dominante der neuen Tonart erweist. Als Suchhilfe ist das vertretbar.

## Offen für den Zweitdurchgang

- Lehrwerksabgleich B08, B10, C02 und C04 aus N-L (unverändert offen).
- Die Regeln zu Verdopplung, Hemiole und zur Führung von Terz und Septime in II–V sind gegen eigene Tabellen und `tonal` geprüft, nicht gesondert gegen gedruckte Lehrwerke; die Karten formulieren sie als verbreitete Konvention.
