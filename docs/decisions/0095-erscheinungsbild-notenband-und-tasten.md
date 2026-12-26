# ADR 0095: Erscheinungsbild aus Notenband und Klaviertasten

- **Status:** umgesetzt, gilt mit dem Merge
- **Datum:** 25.12.2026

## Ausgangslage

Phillip will die App „designtechnisch“ deutlich stärker und sie bald verkaufen. Farben, Schrift und Kontraste aus P0.07 waren geprüft, die App selbst wirkte aber austauschbar:

1. Der erste Bildschirm war ein Formular ohne Notenbild. App-Symbol, Startbild und Browser-Symbol fehlten.
2. „Lernen“ und „Üben“ zeigten viele gleich gewichtete Karten. Der nächste Schritt war eine davon.
3. In Aufgaben lagen „Prüfen“ und Rückmeldung unter dem Notenbild. Auf dem Laptop war die Aufgabenstellung nach dem Prüfen aus dem Bild gerollt.
4. Auf breiten Fenstern stand eine 560 pt schmale Spalte in einer leeren Fläche.

![Vorher und nachher auf dem Handy](../plan/bilder/design-vorher-nachher-handy.jpg)

![Vorher und nachher auf dem Laptop](../plan/bilder/design-vorher-nachher-laptop.jpg)

## Entscheidung

Farben und Schrift bleiben. Dazu kommen drei Merkmale, die aus der Musik stammen und überall dasselbe bedeuten:

- **Notenband:** Fünf Notenlinien fließen durch die App. Noten darauf sind Schritte. Die **gelbe Note** heißt immer „hier geht es weiter“ oder „jetzt“: auf dem Lernpfad, im Fortschritt einer Lektion, beim Mittippen und an der klingenden Stelle eines Stücks.
- **Tasten:** Was sich antippen lässt, hat eine dunklere Unterkante wie eine Klaviertaste und sinkt ein. Antworten mit Notennamen sehen aus wie weiße Tasten und stehen in deren Reihenfolge.
- **Eine violette Bühne je Seite:** Sie trägt das Wichtigste der Seite, meist den nächsten Schritt. Der Knopf darauf ist eine weiße Taste. Alles andere bleibt ruhig.

Der Aufbau der Seiten folgt daraus:

- **Leiste unten:** Hinweis, „Prüfen“, Rückmeldung und „Weiter“ stehen fest am unteren Rand. Ab 900 pt Breite liegt die Leiste in einer Zeile, die Taste bleibt rechts an ihrer Stelle. Unter 260 pt stehen die Tasten untereinander, unter 520 pt Fensterhöhe steht alles im Text.
- **Breite Fenster ab 900 pt:** Navigation links, Inhalt bis 920 pt in zwei Spalten, Dialoge in der Mitte statt am unteren Rand.
- **Notenbilder passen sich ein,** statt sich schieben zu lassen: in Aufgaben in der Regel bis 7 pt je Zwischenraum, in Einführungen bis 9 pt. Erst darunter lässt sich das Bild verschieben.
- **Klaviatur passt in die Breite.** Weiße Tasten sind mindestens 44 pt (Finger) bzw. 32 pt (Maus) breit, größere Tasten stehen unter „Anpassen“.
- **Auf dem Laptop geht alles mit der Tastatur:** Ziffern wählen eine Antwort, die Eingabetaste prüft und geht weiter.
- **Marke aus einer Quelle:** `pnpm brand:build` erzeugt Symbole, Startbild, Manifest und HTML-Rahmen aus Farbtokens und dem Namen in `config/betreiber.json`.

Werte und Bausteine stehen in [design-richtung.md](../plan/design-richtung.md).

## Was gleich bleibt

Lerninhalte, Katalog, Prüfwerte, Freigaben, Wertung, XP, Lernlogik und alle Speicherformate sind unverändert. Drei kleine Änderungen berühren den Ablauf:

- „Heute lernen“ und Lernpfad zeigen jetzt immer dieselbe Lektion als nächste.
- Beim Setzen einer Note meldet die App „Note gesetzt.“ statt des Notennamens. Der Name hätte die Antwort verraten.
- Eine bestandene Lektion heißt „Lektion geschafft!“, eine nicht bestandene weiter „Lektion beendet“.

## Bewusste Ausnahmen

| Regel | Ausnahme | Grund |
| --- | --- | --- |
| Berührungsflächen ab 48 pt | Tasten der Klaviatur, siehe oben | Der ganze Ausschnitt bleibt sichtbar. Mit 48 pt musste man auf dem Handy bei jeder Aufgabe schieben. |
| Nur eine Dauerschleife: die gelbe Note | keine mehr ohne Anlass: die gelbe Note atmet zweimal und ruht dann. Zwei Schleifen laufen, solange etwas geschieht: die Notenlinien, während eine Höraufgabe klingt, und das gelbe Licht auf dem Startbildschirm im Web, während die App lädt | Unter fünf Sekunden Bewegung verlangt keine Pausentaste (WCAG 2.2.2), und die Lernseite belastet das Gerät nicht dauerhaft. Mit „Bewegung reduzieren“ steht alles still. |
| Weiße Tasten folgen dem Farbschema | Die Klaviatur bleibt auch im Dunkelmodus weiß und schwarz | Sie bildet ein Instrument ab. |

## Regeln für neue Oberflächen

- Höchstens eine Bühne je Seite, Gelb nur für „weiter“, „jetzt“ und Belohnungen.
- Textblöcke nicht einblenden. Halb durchsichtiger Text verfehlt den Kontrast, die Prüfung meldete das zeitweise bei „0/20“.
- Zwei Schaltflächen auf einer Seite nie gleich benennen. Der Pfeil im Kopf heißt deshalb „Zurück zur vorigen Seite“.
- Kein Lookbehind in regulären Ausdrücken. Safari vor 16.4 lädt sonst die ganze App nicht.
- Im Web kein `fontWeight` zu einer unserer Schriftdateien setzen. Jede Datei bringt ihre Stärke mit; WebKit zeichnet sie sonst zusätzlich künstlich fetter. Chromium zeigt den Fehler nicht, `deliveredFonts` in den Browser-Tests meldet ihn.
- Was sich unterhalb einer Taste öffnet oder die Leiste höher macht, rückt mit `useReveal` ins Bild. Sonst liegt es hinter der festen Leiste. Braucht es viel Platz wie eine aufgeschlagene Regel, zeigt die Rückmeldung so lange nur Überschrift und „Weiter“ (`helpOpen`).
- Exportierte Bausteine nicht wie ein kurzer Text aus einem Entwurf nennen. Die Entwurfsprüfung vergleicht jede Zeichenkette des Bundles; aus `Stage` wurde deshalb `StagePanel`.

## Prüfung

Selbstprüfung durch Claude, ohne Codex (nicht angemeldet) und ohne Testpersonen.

- **Farben:** 42 Paare in Hell und Dunkel, mit eigener Formel und culori berechnet, alle über der Grenze.
- **Browser (Chromium):** alle Abläufe der Vorschau-Fassung einschließlich Axe, Tastatur, Hell und Dunkel, reduzierter Bewegung, Deutsch und Englisch, bei Breiten von 200 bis 1280 pt; dazu die Fassung `kern-v1`.
- **WebKit:** WebKitGTK 2.52.6 unter Linux, der Browserkern von Safari. Neben Chromium gelegt: Einrichtung, 20 Seiten und die Noteneingabe bei 1280 pt hell, eine ganze Lektion bei 1280 pt hell und 390 pt dunkel. Elf Seiten zusätzlich bei 390 pt dunkel, ohne Gegenbild. Darstellung und Maße stimmen überein; die zu fette Schrift in Navigation und Kopfzeile fiel dabei auf und ist behoben. Dem Linux-Port fehlt der synchrone Dateizugriff für SQLite, dafür lief in einer Testkopie ein Ersatz. Ton und Speichern sind damit nicht geprüft.
- **Tests:** App, Pakete, Werkzeuge und Inhaltsprüfungen bestanden. Die Zahlen stehen im Pull Request.
- **Offen:** Safari selbst, iPhone, Android, native Builds von Symbol und Startbild, Eindruck echter Lernender. Safari und Geräte lassen sich in der Cloud nicht prüfen.

## Alternativen

- **Neue Farben oder neue Schrift:** verworfen. Beide sind gemessen und tragen das neue Bild; ein Wechsel hätte nur Aufwand gebracht.
- **Maskottchen und Illustrationen:** verworfen. Das Notenband erklärt zugleich, wo man steht, und wächst ohne Zeichenaufwand mit den Inhalten.
- **Fertige UI-Bibliothek:** verworfen. Die Tasten, das Notenband und die Leiste gibt es dort nicht, und die App bleibt klein genug für die Größenwache.
- **Bewegte Hintergründe:** verworfen. Sie lenken beim Notenlesen ab und kosten Akku.

## Ergänzung: Website (25.12.2026)

Die Website unter `/about/` trägt dasselbe Erscheinungsbild. Sie zeigte vorher ein gezeichnetes Beispiel statt der App und wirkte wie ein anderes Produkt.

- **Echte Ansichten statt Zeichnungen:** `pnpm website:shots` nimmt sie aus der Fassung auf, die verkauft wird. Sie zeigen, was Käufer bekommen, und veralten nur, bis das Skript wieder läuft. Die Bilder werden eingecheckt, damit der Bau der Website keinen Browser braucht.
- **Weiter ohne JavaScript:** Die strenge Inhaltsrichtlinie aus [ADR 0024](0024-statischer-storeauftritt.md) bleibt. Alle Bewegungen kommen aus CSS; ohne Unterstützung steht die Seite sofort im Endzustand.
- **Ein Stylesheet für alle Seiten:** Support, Rechtstexte und Beta-Anleitung übernehmen Kopf, Tasten und Farben.

Verworfen: ein Video auf der Startseite. Es lädt ein Vielfaches der Bilder, braucht eine Pausentaste und zeigt nicht mehr als das Handy mit der Aufgabe.
