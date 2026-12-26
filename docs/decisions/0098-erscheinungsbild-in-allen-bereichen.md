# ADR 0098: Erscheinungsbild in allen Bereichen

- **Status:** umgesetzt, gilt mit dem Merge
- **Datum:** 25.12.2026

## Ausgangslage

[ADR 0095](0095-erscheinungsbild-notenband-und-tasten.md) hat Einrichtung, Lernen, Aufgaben, Ergebnis und Profil neu gestaltet. Die übrigen Seiten sahen danach wie aus einer anderen App aus:

1. Spiele, Freunde, Tutor, Stimmgerät, Zeitreise, Prüfung, Satz, Chor und Stufe 5 bestanden aus Karten, Formularen und Fließtext. Der nächste Schritt war oft ein Knopf unter vielen.
2. Beim Anhören eines Beispiels stand das Notenbild still. Wer noch keine Noten liest, wusste nicht, welche Note gerade klingt.
3. Eingaben zeigten Tonnamen als Text („c¹, d¹“) statt Noten. Gerade beim Diktat und beim Ausprobieren der Klaviatur fehlte damit das, was man lernen soll.

![Vorher und nachher auf dem Handy](../plan/bilder/design-2-vorher-nachher-handy.jpg)

![Vorher und nachher auf dem Laptop](../plan/bilder/design-2-vorher-nachher-laptop.jpg)

Die neue Website:

![Website auf Laptop und Handy](../plan/bilder/design-2-website.jpg)

## Entscheidung

Alle Bereiche verwenden Notenband, Tasten und eine Bühne je Seite. Dazu kommen drei Regeln:

- **Was klingt, leuchtet.** In Einführungen, Artikeln, Stücken, Satz, Chor und den Beispielen des Tutors läuft eine gelbe Markierung durch das Notenbild. Auf Klaviaturbildern drückt sich die klingende Taste, bei Pulsbildern springt die Zählzeit hoch. Die Stelle kommt aus der Audio-Uhr, nicht aus einem Zeitgeber.
- **Was du spielst, steht sofort als Note da.** „Frei spielen“, Diktat, Satz und Stimmgerät zeigen jede Eingabe auf den Notenlinien. Der Name steht darunter.
- **Startseite, Lauf, Ergebnis.** Jeder Bereich hat dieselben drei Ansichten: eine Bühne mit dem, worum es geht, einen Lauf ohne Ablenkung und ein Ergebnis mit dem nächsten Schritt. Uhr, Punkte und Zeitbalken stehen im Lauf fest oben (`Page pinned`), Hauptaktionen fest unten (`Docked`).

### Entscheidungen je Bereich

| Bereich | Entscheidung | Grund |
| --- | --- | --- |
| **Freunde** | Jede Person hat ein Motiv aus vier Tönen, abgeleitet aus der Kontokennung (`friend-motif.tsx`). | Die App zeigt Freunden keine Namen ([ADR 0035](0035-freundschaften-und-wochenquests.md)). Das Motiv sieht auf beiden Geräten gleich aus und lässt sich vorlesen. Gespeichert wird dafür nichts. |
| **Tutor** | Gespräch statt Formular. Gäste und Konten ohne Abo sehen ein fest geschriebenes, hörbares Beispiel, als Beispiel gekennzeichnet. Die Liste nennt die erste Frage jedes Gesprächs. | Man soll vor dem Kauf sehen, was der Tutor kann. Die Function `tutor` liefert dafür das wahlweise Feld `question`; ältere Clients ignorieren es. |
| **Zeitreise** | Jede Epoche zeigt dieselben Töne in der Schreibweise ihrer Zeit. Stationen haben eine Adresse (`?station=`). | Das Notenbild macht den Unterschied sichtbar, den der Text beschreibt. Quellen unten. |
| **Prüfung** | Während der Prüfung verrät nichts, ob eine Antwort richtig war. Hörfragen auslassen und vorzeitig abgeben fragen nach. | Beides kostet Punkte und lässt sich nicht zurücknehmen. |
| **Frei spielen** | Ersetzt „Noten und Klaviatur ausprobieren“. Acht Töne bleiben stehen, jeder Schlüssel hat seine eigene Melodie. | Die alte Seite war eine Werkbank mit Reglern. Wer die Klaviatur ausprobiert, will spielen und sehen, was er spielt. |
| **Vierstimmiger Satz** | Befunde an derselben Stelle stehen zusammen, die Regeln in einem Blatt. Für fehlende Töne zeichnet das Notenbild keine Pausen (`LayoutOptions.hideRests`). Ein Zug mit der Maus ist ein Schritt für „Rückgängig“. | Die Pausen lagen über den Noten der Nachbarstimme und sahen wie Teile der Lösung aus. |
| **Entwurfsbereiche** | Kacheln heißen nach ihrem Inhalt („Stufe 5: Kontrapunkt und Analyse“) statt „Entwurf öffnen“. Der Hinweis auf den Entwurf steht in der Unterzeile und auf der Seite. | Der Name soll sagen, was einen erwartet. Im veröffentlichten Build fehlen die Bereiche weiterhin. |

## Was gleich bleibt

Lerninhalte, Katalog, Prüfwerte, Freigaben, Wertung, XP, Lernlogik, Gesangs- und Satzregeln, Prompt und Werkzeuge des Tutors und alle Speicherformate sind unverändert. `scoreTimeline` und `listeningTimeline` sind nicht angefasst.

Diese Änderungen berühren den Ablauf:

- **Start:** Das Startbild bleibt, bis Lernstand und Tagesziel geladen sind, höchstens zwei Sekunden. Bisher erschienen „Lernen“, „Üben“ und „Profil“ halb leer, dann schoben nachgeladene Karten den Rest nach unten. Die Lernenergie zeigt während der Prüfung den letzten gespeicherten Stand; entschieden wird weiter nur mit dem geprüften. Eine Liste aller Lektionen, die jeder Start berechnete und die niemand mehr verwendete, ist entfernt. Der Lernpfad steht im Leistungstest (`performance.spec.mjs`, Chromium in der Cloud) nach 1,25 statt 1,43 Sekunden.
- **Seiten öffnen:** Alle Seiten laden mit dem Start (`asyncRoutes: false` in `app.config.ts`). Expo Router 58 lädt sie im Web sonst einzeln nach, und jede blieb beim ersten Öffnen mindestens 0,3 Sekunden leer. Dafür lädt der Browser beim ersten Besuch 1,49 statt 1,38 MB Programm (Gzip), insgesamt bleibt es gleich viel. Im selben Test öffnet eine Lektion in 0,14 statt 0,44 Sekunden.
- **Erste Aufgabe:** In der Einrichtung hat sie jetzt dieselbe feste Leiste wie jede Aufgabe, und „Töne anhören“ liegt neben dem Notenbild. Vorher lagen in einem Laptopfenster von 1440 × 720 die Antworten und „Prüfen“ unter dem Rand. Eine Antwort zu wählen unterbricht den Klang nicht mehr.
- **Verkaufsfassung:** Profil, Recht, Datenschutz und Kündigung nennen Tutor, Ligen und den Tarif Max nur, wenn die Fassung sie enthält. Das Harmonik-System wirkt nur auf den Tutor und fehlt deshalb ohne ihn. Der Text der freiwilligen Statistik bleibt, weil sich die gespeicherte Einwilligung auf ihn bezieht. `release-scope.spec.mjs` prüft das.
- **Ergebnis:** Sätze zur Fehlerwiederholung stehen nur noch da, wenn es eine gab.
- **Duelle:** Nach drei eigenen Fehlern steht dort, dass die Punkte bleiben und wann das Ergebnis kommt. Bisher erschien eine falsche Fehlermeldung.
- **Tägliches Rätsel:** Die Aufgabe beginnt erst nach „Rätsel lösen“. Nach der Antwort steht die Erklärung da, vorher war die Lösung nie zu sehen.
- **Zeitreise:** Eine schon versuchte falsche Antwort ist gesperrt, jede Interviewfrage lässt sich einmal stellen. Besuchte Stationen merkt sich die App nur bis zum Schließen.
- **Tutor:** Ein verdeckter Browser-Tab bricht eine laufende Antwort nicht mehr ab.
- **Chor:** Die Markierung läuft auch beim Vorhören mit.
- **Lektionen:** Wer eine gesperrte Lektion direkt öffnet, sieht ihren Namen, den Grund und den Weg zurück. Ohne fällige Wiederholung oder erkannte Schwäche nennt die Seite das; bisher stand dort „Neue Lektionen werden vorbereitet“.
- **Bedienung mit der Tastatur:** Navigation, Listenzeilen, Klaviertasten und scrollbare Bereiche zeigen jetzt sichtbar, wo der Fokus steht. Bisher war der Rahmen dort abgeschnitten oder verdeckt. Nach einem Mausklick erscheint er nicht mehr, auch wenn das Programm den Fokus weitergibt (`focusOn`).
- **Einführungen und Artikel:** Beispiele mit mehreren Systemen stehen genau untereinander (`alignStaves`), damit die Markierung passt. Das betrifft nur die nicht veröffentlichten Stufen 3 bis 5.

## Quellen zur alten Notenschrift

Gelesen wurden nur Auszüge aus Suchergebnissen, die Seiten selbst waren nicht abrufbar. Es ist eine Selbstprüfung; die Zeitreise bleibt `entwurf` und ist im veröffentlichten Build nicht enthalten.

| Aussage in der App | Quellen |
| --- | --- |
| Quadratnoten auf vier Linien mit C-Schlüssel, im 13. Jahrhundert üblich | [Universität Basel](https://tales.nmc.unibas.ch/en/from-ink-to-sound-32/from-sound-to-ink-early-forms-of-musical-notation-188/square-notation-950), [Tufts University](https://omeka.library.tufts.edu/exhibits/show/ms24/notation), [Getty](https://getty.edu/art/exhibitions/music_masses/notation.html) |
| Hohle Rauten auf fünf Linien im 15. und 16. Jahrhundert; das offene C als Vorläufer der Taktangabe | [Williams College](https://sites.williams.edu/obrechtmass/era/notation/), [Indiana University Press](https://publish.iupress.indiana.edu/read/meter-in-music/section/ca0fab68-7443-454d-b20a-5a7a4846078f), [LilyPond-Glossar](https://lilypond.org/doc/v2.26/Documentation/music-glossary/mensuration-sign), [Wikipedia](https://en.wikipedia.org/wiki/Mensural_notation) |
| Eine 6 über dem Bass verlangt Terz und Sexte darüber | [Milne Open Textbooks](https://milnepublishing.geneseo.edu/fundamentals-function-form/chapter/21-figured-bass/), [Wikipedia](https://en.wikipedia.org/wiki/Figured_bass) |
| Stimmbücher enthalten je eine Stimme; hohe Basspassagen stehen im Tenorschlüssel | Nur aus einer früheren Suche, in der zweiten nicht bestätigt. Vor einer Freigabe belegen. |

Die Zeichen stammen aus Bravura (SMuFL). Alle Klangmodelle bleiben eigene Lehrbeispiele, keine Übertragung historischer Werke. Die Jahreszahlen der Epochen folgen dem Artikel `history.l2.period-contexts.article`.

## Prüfung

Selbstprüfung durch Claude, ohne Codex (nicht angemeldet) und ohne Testpersonen. Die Testzahlen stehen im Pull Request. Geprüft ist in Chromium, Darstellung und Bedienung der wichtigsten Seiten auch in WebKit unter Linux, dort ohne Ton und Speichern. Safari selbst, echte Geräte, Mikrofone, Stimmen und ein echter Tutor-Aufruf stehen aus.

Die Mikrofoneingabe für einzelne Töne ist mitgezogen, aber in der App derzeit nicht erreichbar: Keine Lektion verwendet diese Aufgaben mehr ([ADR 0088](0088-stufen-1-2-ohne-mikrofonaufgaben.md), [ADR 0089](0089-stufen-3-4-ohne-mikrofonaufgaben.md)). Geprüft ist sie nur mit Tests.

## Alternativen

- **Namen für Freunde:** verworfen. Selbst gewählte Namen brauchen Moderation und zeigen mehr, als [ADR 0035](0035-freundschaften-und-wochenquests.md) erlaubt.
- **Laufende Töne in der Taste statt im Notenbild zeigen:** verworfen. Das Ziel ist, Noten zu lesen; die Taste leuchtet nur dort, wo ein Klaviaturbild steht.
- **Eigene Seite je Spiel mit eigenem Stil:** verworfen. Gleiche Bausteine halten die App klein und machen den nächsten Schritt überall an derselben Stelle sichtbar.
- **Zeitreise mit echten Handschriften:** verworfen. Bilder aus Bibliotheken haben eigene Rechte und zeigen andere Töne als das Klangmodell.
