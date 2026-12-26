# ADR 0097: Gemeinfreie Musikstücke zum Mitlesen und Hören

- **Status:** umgesetzt, von Phillip am 26.12.2026 für die veröffentlichte App freigegeben
- **Datum:** 24.12.2026

## Ausgangslage

Alle Beispiele der Lektionen sind eigene Lehrbilder. Lernende hören damit nie, wie ein Leitton, ein Auftakt oder ein Alberti-Bass in einem bekannten Werk klingt. Phillip wünscht sich die App musikalisch deutlich stärker, und sie soll verkauft werden.

## Entscheidung

1. Unter „Üben“ gibt es den Bereich **„Echte Stücke hören“** mit fünf kurzen Ausschnitten: „Ode an die Freude“ (Beethoven), „Der Lindenbaum“ (Schubert), „Lascia ch'io pianga“ (Händel), Sonate KV 545 (Mozart) und der Choral BWV 244/54 (Bach).
2. Das Notenbild läuft beim Hören mit. Tempo und, bei Mozart und Bach, einzelne Stimmen sind wählbar. Zu jedem Stück gibt es zwei oder drei Hörhinweise, die ihre Stelle direkt abspielen.
3. Die Stücke sind Angebote ohne Wertung: keine XP, kein Lernnachweis, keine Speicherung, keine Änderung an Katalog, Prüfwerten oder Freigaben.
4. `followPlan` berechnet die Mitlesestellen aus Partitur und Layout. Die neue Layout-Option `alignStaves` setzt gleichzeitige Töne mehrerer Systeme genau untereinander, wählt den Systemabstand nach dem Inhalt und rückt bei einer Sekunde zwischen zwei Stimmen die untere zur Seite. Sie ist nur hier eingeschaltet; ohne sie bleibt jedes bestehende Notenbild gleich. Nachtrag vom 25.12.2026: Einführungskarten und Artikel schalten sie ebenfalls ein, weil dort beim Abspielen dieselbe gelbe Markierung mitläuft. Das ändert nur Beispiele mit mehreren Systemen, alle in den nicht veröffentlichten Stufen 3 bis 5; Bilder in Aufgaben bleiben gleich.

## Rechte

Alle genannten Komponisten und Textdichter sind seit mehr als 70 Jahren tot (zuletzt Beethoven und Müller 1827, Schubert 1828); ein Test prüft die Jahreszahlen. Notensatz und Texte sind eigene Fassungen, der Klang kommt aus dem Sampler der App (ADR 0096). Es sind keine fremden Ausgaben, Dateien oder Aufnahmen enthalten. Das ist eine eigene Einschätzung, keine Rechtsberatung.

## Prüfung der Noten

| Stück | Ausschnitt | Abgleich |
| --- | --- | --- |
| Lindenbaum | T. 8–24, Singstimme | Note für Note gleich mit dem Korpus von music21 10.5.3 |
| Lascia ch'io pianga | T. 27–34, Singstimme, hier in F-Dur und 3/4 | nach Transposition gleich mit demselben Korpus |
| KV 545, 1. Satz | T. 1–4, beide Hände, Triller ausgeschrieben | gleich mit demselben Korpus |
| BWV 244/54 | Auftakt bis T. 4, alle vier Stimmen | gleich mit demselben Korpus |
| Ode an die Freude | Thema, 16 Takte | alle Tonhöhen gleich mit der Cellostimme (T. 1–16) der Verlagsvorschau „Ode To Joy“, Bearbeitung Michael Hopkins, Kendor Music 2019, einschließlich des übergebundenen Fis vor T. 13 (25.12.2026) |

Zur Ode: Die Vorlage bindet Tonwiederholungen in sechs Takten (1, 3, 5, 7, 9, 15) zu Halben zusammen, wie es Instrumente spielen. Unsere Fassung wiederholt die Viertel wie im Gesang; das passt zur Silbenzahl von Schillers Text (8 und 7 Silben im Wechsel). In T. 16 schließt die Vorlage kürzer, weil dort schon die nächste Begleitung beginnt; ihre Violine endet in T. 32 wie bei uns mit einer Halben. Die Vorlage ist eine Bearbeitung und keine Urtextausgabe; IMSLP und Mutopia waren aus der Cloud nicht erreichbar.

Korpus und Vorschau dienten nur zum Vergleich, es wurde nichts daraus übernommen. Dass Händels Arie im Original im 3/2-Takt steht, ist nicht an einer Ausgabe geprüft. Es ist eine Selbstprüfung durch Claude, ohne Codex und ohne Fachperson. Ein Menuett von Petzold wurde mangels prüfbarer Quelle weggelassen.

## Freigabe und Entwurfsgrenze

Phillip hat alle fünf Stücke am 26.12.2026 freigegeben. Sie stehen auf `freigegeben` und liegen mit ihren Texten in den Dateien `pieces-published.ts`, aus denen Produktions-Builds lesen. Die Freigabe ist eine Produktentscheidung: Eine Prüfung durch eine Fachperson, eine Urtextausgabe der Ode und eine Rechtsberatung gab es nicht. Der Katalog und seine Freigaben sind davon nicht berührt.

Neue Stücke beginnen als Entwurf in den Dateien `pieces-draft.ts`. Metro lehnt deren Import in Produktions-Builds ab, und `check:content:bundle` sucht nicht freigegebene Noten und Texte im Export. Zur Freigabe ziehen Stück und Texte in die veröffentlichten Dateien um.

## Alternativen

- **Aufnahmen gemeinfreier Werke:** Aufnahmen haben eigene Leistungsschutzrechte, und Tempo und Stimmen wären nicht wählbar.
- **Fremde Notendateien:** Lizenzen je Datei unterschiedlich, teils nur nicht kommerziell.
- **Stücke in Lektionen einbauen:** ändert Prüfwerte und Freigaben; möglich, sobald der Bereich sich bewährt hat.

## Offen

Safari, iPhone und Android, Prüfung von Noten und Hörhinweisen durch eine zweite Person.
