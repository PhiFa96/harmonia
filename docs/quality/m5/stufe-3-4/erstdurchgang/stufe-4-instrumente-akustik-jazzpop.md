# M5 Erstdurchgang Stufe 4 – Prüfpaket Instrumente, Akustik und Jazz/Pop

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`.
- **Selbstprüfung:** Claude hat diese Einheiten in der Nacharbeit N3/N4 selbst überarbeitet: N-S (eine Fähigkeit je Lektion, neue Begriffe Register und Grundfrequenz), N-D4 (`partial-interval`, `tuning-frequency`, abgeschwächte Ziele beim Instrumentieren), N-B4 (Teiltöne, Cent, Violine G3, Horn in F und Altsaxophon in Es) und N-L. Dieser Durchgang prüft also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person (ADR 0087).
- Grundlage `main@233eb65`, Katalog und Fähigkeitsplan 48. Prüfmappe und Klang mit 64 Seeds aus der Vorprüfung ([vorbereitung.md](../vorbereitung.md)).

Das Paket hat 62 Zeilen. Elf davon gehören zur Stufe 3 (`area.instruments`, `area.jazzpop` und neun Fähigkeiten aus `instruments.l3.*` und `jazzpop.l3.harmony`). Sie stehen im [Paket Instrumente und Jazz/Pop der Stufe 3](stufe-3-instrumente-jazzpop.md). **Eingetragen werden die übrigen 51** aus `instruments.l4.orchestration`, `acoustics.l4.tuning` und `jazzpop.l4.voicings`, dazu drei Bereichsstufen und `area.acoustics`.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereich | 1 | 1 | 0 |
| Bereichsstufen | 3 | 3 | 0 |
| Einheiten | 3 | 3 | 0 |
| Fähigkeiten | 9 | 9 | 0 |
| Lektionen | 9 | 4 | 5 |
| Übungssätze | 9 | 4 | 5 |
| Karten | 14 | 14 | 0 |
| Artikel | 3 | 3 | 0 |
| **Summe** | **51** | **41** | **10** |

## 1. Methode

- Alle Katalogtexte und Begriffsdefinitionen habe ich in DE, en-US und en-GB gelesen, von den Aufgabentexten jede Vorlage aus den 64 Seeds.
- Das V3-Orakel hat ohne Abweichung nachgerechnet: `partial-interval` (Verhältnis der Teiltöne, gekürzt), `tuning-frequency` (reine Quinte ·3/2, gleichstufige ·2^(7/12)), `clarinet-transposition` sowie `CHORD_IDENTIFY` und `CHORD_BUILD` für Septakkorde.
- Begriffs- und Zuordnungsfragen rechnet das Orakel nicht nach; ich habe Definitionen, Optionen und Hinweise gelesen.
- Zahlen in den Karten habe ich selbst nachgerechnet: 1200·log₂(3/2) ≈ 701,96 Cent; 2^(1/12) ≈ 1,05946; reine große Terz 1200·log₂(5/4) ≈ 386,3 Cent; 200 Hz·2^(7/12) ≈ 299,66 Hz.
- Notenbeispiele: Alle 14 Kartenquellen habe ich gegen Beschriftung und Text gelesen, unter anderem:
  - Teiltöne über C2: C2, C3, G3, C4, E4, also 2:1, 3:2, 4:3, 5:4.
  - Horn in F: notiert C, D klingt F, G eine reine Quinte tiefer; Altsaxophon in Es: notiert C, D klingt Es, F eine große Sexte tiefer.
  - II–V–I in F-Dur: Gm7–C7–Fmaj7 mit Terz und Septime; F→E und B→A abwärts, B und E liegend.
  - Terz und Septime: Dm7 (F, C) nach G7 (F, H); C→H, F liegt.
- Literatur: N-L hat für B10 (Optionstöne 9/11/13 als Liste, Führung von Terz und Septime) und C02 (Cent) je nur eine Literaturquelle gefunden und den Abgleich mit einem gedruckten Lehrwerk für den Erstdurchgang vermerkt. Die Leittonführung und alle Cent-Werte habe ich selbst nachgerechnet; den Abgleich mit einem gedruckten Lehrwerk habe ich nicht nachgeholt, er bleibt für den Zweitdurchgang offen.
- Klang: 20 × `einsatz-zusaetzlich` in den Jazz-Lektionen. In L1–L2 liegt die Meldung im Ausklang eines einzelnen Septakkords, ohne Anstieg über 2 kHz. In L3 liegt sie 40 ms nach dem Akkordeinsatz bei 0,952 s, also im Anschlag selbst. Die übrigen Aufnahmen sind `ok` oder mehrstimmig und damit nicht einzeln prüfbar.

## 2. Befunde (nachbessern)

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| H4-13 | fachlich | `jazzpop.l4.voicings.lesson1–3` | Die drei Lektionen üben dieselben Septakkordaufgaben wie `chords.l4.extensions`: L1 bestimmt 8 einzelne Septakkorde im Notenbild, L2 schreibt 6, L3 bestimmt 8 nach Gehör, jeweils mit klassischen Umkehrungsnamen. Keine Aufgabe zeigt die Führung von Terz und Septime (Ziel s1), Optionstöne (s2) oder eine II–V–I-Folge (s3). Gleicher Fall wie H3-11 in Stufe 3. | L1: Kontextquelle „Welcher Ton von Dm7 wird zur Terz von G7?“; L2: die vorhandene Quelle `chord-extension`; L3: eine II–V–I-Folge in wechselnden Tonarten mit Frage nach Tonart oder Stufe. Oder die Ziele ehrlich abschwächen. |
| H4-14 | sprache-en-us, sprache-en-gb | `contextExplain_partial-interval` (en), Übungssatz `acoustics.l4.tuning.lesson1` | „Partial 3 vibrates 3 times and partial 1 1 times as fast as the fundamental.“ „1 times“ ist falsch; außerdem ist Teilton 1 die Grundfrequenz selbst. Das betrifft jede Aufgabe mit Teilton 1, in den Seeds 96 von 256 Erklärungen. Im Deutschen ist „1-mal so schnell“ ungewohnt, aber verständlich. | Eigene Fassung für den unteren Teilton 1: „Partial 3 vibrates at 3 times the fundamental; partial 1 is the fundamental itself.“ DE entsprechend „Teilton 1 ist die Grundfrequenz selbst.“ |
| H4-15 | fachlich | `contextHint1_tuning-frequency`, Übungssatz `acoustics.l4.tuning.lesson2` | Hinweis 1 lautet immer „Eine reine Quinte hat das Frequenzverhältnis 3:2. Multipliziere die untere Frequenz also mit 3 und teile durch 2.“ Bei der Frage nach der gleichstufigen Quinte (in den Seeds 61 von 128) führt das genau zur falschen Option, z. B. 300 Hz statt 299,7 Hz. Erst Hinweis 2 korrigiert. | Getrennte Hinweise je Frageart, für die gleichstufige Quinte etwa „Sieben gleichstufige Halbtöne: Multipliziere mit 2^(7/12) ≈ 1,498.“ |

**Zuordnung zu den Zeilen:** H4-13 betrifft die drei Lektionen und Übungssätze von `jazzpop.l4.voicings`, H4-14 Lektion 1 und H4-15 Lektion 2 von `acoustics.l4.tuning`, jeweils mit Übungssatz.

## 3. Hinweise (ohne Einfluss auf das Ergebnis)

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| h4-n | `instruments.l4.orchestration.lesson2` | Der Lektionstitel lautet noch „Verdopplungen vergleichen“, das in N-D4 abgeschwächte Ziel „Verdopplungen erklären“. Die Aufgaben passen zum Ziel, der Titel verspricht mehr. |
| h4-o | Begriff `orchestration:transposing` | Die Option heißt „Transponierende Stimmen“, die Definition beginnt mit „Instrumente, bei denen …“. Stimme (Part) und Instrument sind nicht dasselbe; wie H3-9, aber hier verständlich. |
| h4-p | Karte `instruments.l4.orchestration.card-score` | „Zwei halbe Noten im Bassschlüssel: C und G“ zeigt keine Partitur. Die Beschriftung sagt ehrlich, was zu sehen ist; wie h4-g. |
| h4-q | `jazzpop.l4.voicings`, Aufgabentexte | Im Jazzkontext heißen die Akkorde „Mollseptakkord auf G als Sekundakkord“. Akkordsymbole wie Gm7/F, die die Karte zum Lead Sheet einführt, kommen in den Aufgaben nicht vor. Gehört zu H4-13. |
| h4-r | `acoustics.l4.tuning.lesson3`, Ziel s3 „Stimmungssysteme einordnen“ | Der Übungssatz hat nur Begriffsfragen und Zuordnungen. Das passt zum Wortlaut „einordnen“, eine Anwendung wäre etwa „Welche Stimmung hat reine Terzen?“. |
