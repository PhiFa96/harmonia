# M5-K7 – Korrekturen nach der Fachprüfung mit Codex

## Arbeitsschritt

Kein Issue. Phillip meldete am 22.12.2026 nach einem Test fachliche Fehler, ohne die Aufgaben noch benennen zu können. Codex hat daraufhin die Aufgaben und Karten der Stufen 1–2 geprüft, Claude hat die Befunde bestätigt oder verworfen und die bestätigten hier behoben. Grundlage ist `main@30fe65f` (#236). Katalog und Fähigkeitsplan gehen von 50 auf 51.

Keine hinterlegte Lösung war falsch. Falsch oder unklar waren Fragen, Antworttexte, Hinweise, Erklärungen und Kartentexte.

## Was ändert sich?

**Fragen und Antworten, bei denen eine richtige Überlegung als falsch gelten konnte**

| Befund | Änderung |
| --- | --- |
| A1 | Intervall schreiben: Die Frage nennt die Richtung („reine Quinte aufwärts von c¹“). |
| A2 | Leitereigenen Dreiklang bauen: Die Frage verlangt enge Lage. |
| A3 | Akkorde erkennen: Neben Umkehrungen heißt die Grundstellung jetzt ausdrücklich „in Grundstellung“. |
| A4 | Klangquellen: Die Beschreibung elektronischer Klangerzeugung grenzt sie von Stimme, Instrument und Aufnahme ab. |

**Hinweise und Erklärungen, die nicht zur Aufgabe passten**

| Befund | Änderung |
| --- | --- |
| B1 | Hörfragen haben je Aufgabenform einen eigenen Hinweis 2. |
| B2, B9, B10 | Leitereigene Dreiklänge und Paralleltonart: Hinweis je Tongeschlecht; „Vorzeichnung bleibt gleich“ statt „Vorzeichenzahl“. |
| B3, B7, B16 | Eigene Erklärung für Grundstellung und Prime; „reine Intervalle bleiben rein“. |
| B4, B5, B6, B18 | Epochen, Quellenvergleich und Quellenarten: Hinweis und Erklärung passen zur gefragten Beziehung und Quelle. |
| B8, B13, B14, B15 | Tasten finden und Noten schreiben: erreichbares C als Bezug, Halbton und Ganzton getrennt, Hinweis zum Setzen statt zum Lesen. |
| B11 | Hinweis 3 beim Mittippen nennt nur die Zeitpunkte, keine Trefferzahl einer Musterlösung. |
| B12, B17, B19 | Pausen ohne „Hals“ und „Fähnchen“; Auftakt mit voller Taktlänge; „Tonleitertöne“ statt „Stammtöne“. |

**Lernkarten:** D1–D18 in 21 Karten. `rhythm.l2.subdivision.card-group` zeigt jetzt sechs Achtel in zwei Balkengruppen; das alte Beispiel enthielt keine. **Sprache (C):** Artikel bei Intervallen und Notenwerten („im Wert einer Viertelnote“), „Umkehrung“ statt „Lage“, einzelne Formulierungen in DE, en-US und en-GB.

**Gegenprüfung durch Codex (G1–G10):** Codex hat den ersten K7-Stand `51c36e0` gegengelesen und keine falsche Lösung gefunden, aber zehn Punkte in Texten und Hinweisen. Alle sind hier behoben.

| Befund | Änderung |
| --- | --- |
| G1, G2, G6 | Bildunterschrift Es-Dur „b vor E, A und H“; elektronische Klangerzeugung „nicht durch bloßes Abspielen einer fertigen Aufnahme“; Umkehrung am tiefsten Ton erkennen. |
| G3 | Leitereigene Dreiklänge: „in Grundstellung und enger Lage“, „vorgegebener Basston“. |
| G4, G5 | Taste zur Note: Der Hinweis passt auch, wenn der gesuchte Ton ein C ist, und nennt den gelesenen Ton nicht mehr. |
| G7, G8, G9 | Quellenhinweise als Prüffrage statt als Antwortoption; „Ordne den Rest dazwischen ein“; Vorzeichen „falls nötig“. |
| G10 | Der Zweierhinweis wählte immer die erste falsche Option. Dadurch stand die Lösung meist hinten. Der Ablenker folgt jetzt fest aus der Aufgabe, aber nicht aus seiner Position; die Lösung steht in 48 % der Fälle vorn. |

G10 betrifft auch Aufgaben, die K7 sonst nicht ändert. Deshalb steigt die Zahl der geänderten Prüfwerte von 177 auf 327.

## Prüfwerte

327 geändert, alle auf Version 51: 169 in den Stufen 1–2, 126 in den Stufen 3–4 und 32 in Stufe 5 über gemeinsame Vorlagen. Einzelheiten in der [Prüfwertdiff](k7-pruefwertdiff.md). Der neue Erstdurchgang ist eine Selbstprüfung: 295/295 bestanden ([Bericht](k7-erstdurchgang.md)). Die 32 Zeilen der Stufe 5 bleiben `entwurf` und hatten nie einen Durchgang. Die eingefrorenen Tutor-Testkataloge sind neu erzeugt.

**Freigabe:** Die 169 geänderten Zeilen der Stufen 1–2 sind nach Phillips Entscheidung vom 22.12.2026 und bestandener Codex-Gegenprüfung wieder vorläufig freigegeben ([Bericht](vorlaeufige-freigabe/k7.md), ADR 0090). Öffentlich sind damit wieder 86 Lektionen.

## Neustart aktiver Durchgänge

Aktive Durchgänge der geänderten Lektionen neu starten.

## Offen

- Fachperson und Safari-Gegentest stehen aus.
- Lernkarten hat Claude gegen Beispiel und Übung gelesen, nicht erneut gegen gedruckte Standardwerke.
