# M5 Erstdurchgang Stufe 1 – Intervalle

- Bereich: `intervalle`; Einheiten `intervals.l1.size` (Abstand und Richtung) und `intervals.l1.first-qualities` (Erste Intervallqualitäten)
- Durchgang: `erst`, Prüfdatum 2026-12-04, Prüfer: Claude Code
- Prüfbereiche: `fachlich`, `sprache-de`, `sprache-en-us`, `sprache-en-gb`. `notation` und `klang` sind nicht bewertet. Die Notenquellen (Score-Strings, Tastenbereiche, Einsatztabellen) wurden trotzdem als Daten geprüft.
- Datensätze: 40 (6 Fähigkeiten, 2 Einheiten, 2 Artikel, 18 Karten, 6 Lektionen, 6 Übungssätze)
- Grundlage: Prüfmappe Stufe 1 (kompakte Texte `m5s1d/intervals.l1.*.txt`, Original-HTML unter `artifacts/quality/m5-pruefmappe/stufe-1/`), `packages/content/src/catalogue.json` (Übungsspezifikationen), `packages/i18n/src/glossary.ts`, `packages/i18n/src/messages/en-us.ts`, Vorprüfung `docs/quality/fachpruefung-stufe-1/intervals.md` sowie `graph-stufe-1.md` und `graph-stufe-2.md`

## Verwendete Mittel

1. **Eigene Rechnung.** Ein Parser liest alle 208 Übungsaufgaben der Prüfmappe: 104 Seeds und je eine Fehlerwiederholung. Für jede Aufgabe werden die zwei Tonhöhen, die Optionen, die Engine-Lösung, die Hinweise 1–3 und die Erklärung in DE/US/GB erfasst. Ein Prüfskript berechnet daraus selbst die Stammtondistanz (Nummer = |Δ Stammtonposition| + 1), die MIDI-Differenz (Halbtöne), die Richtung und die Bewegungsart (1 = Wiederholung, 2 = Schritt, ≥ 3 = Sprung). Außerdem rekonstruiert es die Stammtonfolge in deutscher (h, ¹/²) und internationaler Schreibung.
2. **`tonal` 6.4.3** als unabhängiges Orakel (`Interval.distance`, `Note.midi`): Für jede Aufgabe, für alle Karten-Beispiele und als Tabelle aller Stammton-Intervalle C–H werden Qualität und Halbtonzahl gegengerechnet.
3. **Literatur.** Abgerufen wurden:
   - Hutchinson, *Music Theory for the 21st-Century Classroom* (MT21C): §1.1 Pitch (<https://musictheory.pugetsound.edu/mt21c/Pitch.html>), §2.1 Half Steps and Whole Steps (`HalfStepsAndWholeSteps.html`), §5.1/5.1.1/5.1.2 Introduction to Intervals (`IntervalsIntroduction.html`) und §26.5 Rules of Melody (`RulesOfMelody.html`).
   - Open Music Theory, Quelltexte `intervals.md` und `cantusFirmus.md`, Commit `a907aa0…` (<https://raw.githubusercontent.com/openmusictheory/openmusictheory.github.io/a907aa015f7ec54b925ddb070d2d36aecd0dc705/intervals.md>).
   - Wikipedia (de „Tritonus“, en „Tritone“, „Steps and skips“) war in diesem Lauf nicht erreichbar (HTTP 429). Für die Tritonus-Terminologie gilt deshalb der Sekundärbeleg aus der Vorprüfung, gestützt durch die eigene Ganzton-Rechnung und die OMT-Tabelle.

**Ergebnis der Rechnung.** Die Engine-Lösung stimmt in 208 von 208 Aufgaben mit der eigenen Rechnung und mit `tonal` überein. Jede Lösung steht unter den Optionen, keine Option ist doppelt. Hinweis 3 und die Erklärung („Richtig! / …“) sind in allen drei Sprachen textgleich. Tonnamen, Stammtonfolgen (auch abwärts), Nummern und Halbtonzahlen in Hinweis 3 stimmen. Alle Tonhöhen sind Stammtöne im Bereich e¹–f² (MIDI 64–77). Jede Fehlerwiederholung verwendet ein anderes Tonpaar und verlangt eine andere Antwort. Hinweise 1–2 sind in jeder Spezifikation aufgabenunabhängige Regeln und nennen weder Töne noch Lösung.

## Ergebnis je Datensatz

| kind | id | v | Ergebnis | Kurzbefund |
| --- | --- | --- | --- | --- |
| skills | interval.direction | 2 | bestanden | Zweites Mittel jetzt vorhanden |
| skills | interval.generic-size | 2 | bestanden | Titelumfang passt; Zweifel betrifft Nachfolger |
| skills | interval.perfect-fourth-fifth-octave | 2 | bestanden | – |
| skills | interval.semitone-distance | 3 | bestanden | Vorbefund (Kante, Titel) umgesetzt |
| skills | interval.steps-leaps | 2 | bestanden | Hinweis: skip/leap-Konvention |
| skills | interval.thirds | 2 | bestanden | – |
| units | intervals.l1.first-qualities | 2 | bestanden | – |
| knowledgeArticles | intervals.l1.first-qualities.article | 10 | bestanden | Zweifel behoben; Hinweis wie card-major |
| knowledgeCards | intervals.l1.first-qualities.card-black-keys | 10 | bestanden | – |
| knowledgeCards | intervals.l1.first-qualities.card-larger | 10 | bestanden | – |
| knowledgeCards | intervals.l1.first-qualities.card-major | 10 | bestanden | Hinweis: Satz zur Optik schwach |
| knowledgeCards | intervals.l1.first-qualities.card-minor | 10 | bestanden | – |
| knowledgeCards | intervals.l1.first-qualities.card-octave | 10 | bestanden | – |
| knowledgeCards | intervals.l1.first-qualities.card-perfect | 10 | bestanden | – |
| knowledgeCards | intervals.l1.first-qualities.card-third-number | 10 | bestanden | Zweifel behoben |
| knowledgeCards | intervals.l1.first-qualities.card-transitions | 10 | bestanden | – |
| knowledgeCards | intervals.l1.first-qualities.card-tritone | 10 | bestanden | Zweifel behoben; optionale Präzisierung |
| lessons | intervals.l1.first-qualities.distance | 10 | bestanden | – |
| exerciseSets | intervals.l1.first-qualities.distance.exercises | 10 | bestanden | 32/32 Aufgaben korrekt |
| lessons | intervals.l1.first-qualities.perfect | 10 | bestanden | – |
| exerciseSets | intervals.l1.first-qualities.perfect.exercises | 10 | bestanden | 48/48 korrekt; Hinweis: Spez. 1 über Nummer allein lösbar |
| lessons | intervals.l1.first-qualities.thirds | 10 | bestanden | – |
| exerciseSets | intervals.l1.first-qualities.thirds.exercises | 10 | bestanden | 32/32 korrekt; Hinweis 2 greift vor |
| units | intervals.l1.size | 2 | bestanden | – |
| knowledgeArticles | intervals.l1.size.article | 9 | bestanden | skip/leap kein Fehler |
| knowledgeCards | intervals.l1.size.card-count | 9 | bestanden | – |
| knowledgeCards | intervals.l1.size.card-down | 9 | bestanden | Hinweis: „Reihenfolge umkehren“ vs. Umkehrung |
| knowledgeCards | intervals.l1.size.card-large | 9 | bestanden | – |
| knowledgeCards | intervals.l1.size.card-leap | 9 | bestanden | skip/leap kein Fehler |
| knowledgeCards | intervals.l1.size.card-repeat | 9 | bestanden | Hörprobe offen (Klang nicht im Durchgang) |
| knowledgeCards | intervals.l1.size.card-same | 9 | bestanden | – |
| knowledgeCards | intervals.l1.size.card-small | 9 | bestanden | – |
| knowledgeCards | intervals.l1.size.card-step | 9 | bestanden | Hinweis: GB-Bildunterschrift holprig |
| knowledgeCards | intervals.l1.size.card-up | 9 | bestanden | – |
| lessons | intervals.l1.size.direction | 9 | bestanden | – |
| exerciseSets | intervals.l1.size.direction.exercises | 9 | bestanden | 32/32 korrekt |
| lessons | intervals.l1.size.motion | 9 | bestanden | – |
| exerciseSets | intervals.l1.size.motion.exercises | 9 | bestanden | 32/32 korrekt; Hinweise: Doppelung, EN-Kleinschreibung |
| lessons | intervals.l1.size.numbers | 9 | bestanden | – |
| exerciseSets | intervals.l1.size.numbers.exercises | 9 | bestanden | 32/32 korrekt |

Summe: 40 bestanden, 0 nachbessern.

## Befunde im Detail

### Fachliche Kernaussagen (alle bestätigt)

**Intervallnummer** (card-count, card-small, card-large, numbers-/direction-Übungen). Die Nummer zählt die Stammtonpositionen einschließlich beider Enden. Beispiele: e¹–g¹ = e–f–g = 3; e¹–d² = 7; e¹–e² = 8.

- Rechnung: 64 Nummernaufgaben, davon 16 abwärts, mit 0 Abweichungen. `tonal` liefert 3m, 7m, 8P, abwärts z. B. `-7M` mit `num` 7.
- Literatur: OMT `intervals.md`, Abschnitt zum generischen Intervall: Nur Buchstabennamen zählen, beide Töne werden mitgezählt. MT21C §5.1.1 nennt Nummer und Qualität als zwei Bestandteile des Intervallnamens.

**Richtung** (card-up, card-down, card-same, direction-Übungen). Ist der zweite Notenkopf höher, geht es aufwärts; ist er tiefer, abwärts; dieselbe Position bedeutet dieselbe Tonhöhe.

- Rechnung: In 32 Richtungsaufgaben stimmt das MIDI-Vorzeichen mit der Engine überein.
- Literatur: MT21C §1.1 (höher/tiefer) und §5.1 (melodische Intervalle: Töne nacheinander).

**Halbtonzählung ab 0** (card-transitions, card-black-keys, card-larger, distance-Übungen). Ein Halbton ist der Abstand zur nächsten Taste. Beispiele: F–G 2, G–H 4, e¹–a¹ 5, e¹–e² 12 Halbtöne.

- Rechnung: In 96 Halbtonaufgaben stimmen die MIDI-Differenzen.
- Literatur: MT21C §2.1 definiert den Halbton als Abstand zur nächsten Taste. OMT `intervals.md` zählt das chromatische Intervall C4–E4 als C♯, D, D♯, E, also 4.
- Datenprüfung: Die Tastenbereiche aller 15 Karten-Beispiele (`keyboard.first/last`) entsprechen den MIDI-Werten der Score-Töne.

**Kleine/große Terz** (card-third-number, card-minor, card-major, thirds-Übungen).

- Rechnung: Die Tabelle aller Stammton-Terzen zeigt ausschließlich m3 = 3 und M3 = 4 Halbtöne. E–G, A–C, H–D und D–F sind klein; C–E, F–A und G–H sind groß. Dasselbe liefert `tonal`.
- Literatur: OMT-Tabelle (Spalte 3rd: i3 = m3, i4 = M3) und MT21C §5.1.2.

**Reine Quarte, Quinte und Oktave** (card-perfect, card-octave, perfect-Übungen). Es gilt 4/5, 5/7 und 8/12. Die Stammton-Quarten sind alle P4 mit Ausnahme von F–H (A4, 6 Halbtöne). Die Stammton-Quinten sind alle P5 mit Ausnahme von H–F (d5, 6 Halbtöne).

- Rechnung: eigene Tabelle und `tonal`.
- Literatur: MT21C §5.1.2 nennt die Ausnahme der Quarten und Quinten zwischen B und F. In der OMT-Tabelle stehen A4 und d5 beide bei i6.

**Tritonus** (card-tritone, perfect-Übungen Spez. 2/3).

- F–G–A–H besteht aus drei Ganztönen (2 + 2 + 2 Halbtöne). Das ist der Tritonus im engeren Sinn.
- H–C–D–E–F besteht aus 1 + 2 + 2 + 1 Halbtönen. Die Summe ist ebenfalls 6, es sind aber keine drei Ganztöne. Deshalb ist H–F nur im weiteren Sinn ein Tritonus.
- Die Karte gibt das korrekt wieder. In der Ja/Nein-Prüfung auf reine Intervalle sind alle Nein-Fälle A4/d5 mit 6 Halbtönen; die Engine antwortet dort 16 von 16 Mal „Nein“.

### Hinweise ohne Fehlerstatus

1. **card-major (und Artikel first-qualities), DE/US/GB.**
   - Befund: Der Satz „Zwei Terzen sehen daher nicht zwangsläufig unterschiedlich weit auseinander aus“ ist wahr, aber zu schwach. Kleine und große Terz sehen im Notenbild immer gleich weit aus. MT21C §5.1.1: Ungerade Intervalle liegen stets Linie–Linie oder Zwischenraum–Zwischenraum; `tonal` liefert für E4–G4 und F4–A4 dieselbe Stammtondistanz. Außerdem folgt das „daher“ nicht aus dem vorangehenden Beispiel G–H.
   - Vorschlag: „Kleine und große Terz sehen im Notenbild gleich weit auseinander aus; erst der Halbtonabstand unterscheidet sie.“ Für US/GB sinngemäß, mit „staff“ beziehungsweise „stave“.
   - Ein Enharmonik-Hinweis ist hier nicht nötig, weil die Einheit nur Stammtöne verwendet und Nummer und Halbtonzahl immer gemeinsam genannt werden.
2. **card-down, DE/EN.**
   - Befund: „Eine Terz bleibt eine Terz, wenn du die Reihenfolge umkehrst“ meint das Vertauschen der beiden Töne. Das Wort „umkehren“ erinnert aber an die Intervall-Umkehrung (Terz → Sexte; OMT `intervals.md`, Inversion, Summe 9), die später behandelt wird.
   - Vorschlag: „…wenn du die beiden Töne vertauschst“ (EN „swap the two notes“). card-octave („in umgekehrter Reihenfolge“) ist weniger missverständlich.
3. **card-leap, steps-leaps, size.article, EN.** Die Konvention „ab der Terz Sprung“ ist mit „in dieser Einheit“ ausdrücklich begrenzt. Ein optionaler EN-Halbsatz könnte die skip-Variante erwähnen (siehe Registerzweifel).
4. **card-tritone, DE (optional).** Präziser wäre: „im engeren Sinn die übermäßige Quarte, bei Stammtönen nur F–H“. Kein Fehler, weil die Qualitätsnamen laut Karte ausdrücklich später folgen.
5. **card-step, en-GB.** „a step with a tone distance“ klingt holprig; besser „a step of a tone“. Der Ausdruck ist korrekt, und der Glossarbegriff (tone) stimmt.
6. **size.motion.exercises.**
   - Spezifikation 1 (Richtung) erzeugt mit denselben Seeds exakt dieselben 16 Aufgaben wie Spezifikation 2 der vorangehenden Richtungslektion (`intv/table.tsv`). Das ist zulässig, aber wenig abwechslungsreich.
   - EN: Die Antwortoptionen „leap“, „step“ und „repeated note“ beginnen klein (`intervalMotion*` = `$t(glossary:melodicLeap_one)` usw.), die Richtungsoptionen dagegen groß („Ascending“). Das Glossar bietet `_one_cap` an. Es ist kein Rechtschreibfehler; zur Vereinheitlichung mit dem Befund `area.intervals` (Bereich Bereiche/Stufen) vormerken. Dieselbe Kleinschreibung haben „major third“ und „perfect fifth“ in den Qualitätsfragen.
7. **first-qualities.thirds.exercises.** Hinweis 2 der Qualitätsfragen (T92, gemeinsam mit der Folgelektion genutzt) nennt schon reine Quarte, Quinte und Oktave, obwohl diese erst in der nächsten Lektion eingeführt werden. Das verrät nichts, wirkt aber vorgreifend.
8. **first-qualities.perfect.exercises.**
   - Spezifikation 1 bietet nur P4/P5/P8 an (`catalogue.json`). Die Frage verlangt Nummer und Halbtonabstand, sie ist aber allein über die Nummer lösbar. Optional einen Ablenker mit gleicher Nummer ergänzen, etwa A4 bei F–H.
   - Hinweis 1 nennt nur die vierte und fünfte Stammtonposition, nicht die Oktave. Das ist unschädlich.
   - Hinweis 2 („Ein Abstand von 6 Halbtönen erfüllt keine dieser Bedingungen“) ist eine allgemeine Regel. Die Lernenden müssen trotzdem selbst zählen; die Lösung wird nicht verraten.

### Sprache

- **DE.** Keine Grammatik- oder Rechtschreibfehler. Deutsche Tonnamen (h, Ais/Fis/Gis) und Helmholtz-Lagen (e¹, d²) stimmen in allen 208 Aufgaben.
- **en-US.** half step/whole step, staff, color, Recognize.
- **en-GB.** semitone/tone, stave, colour, Recognise, „three tones“ im Tritonus-Text.

Diese Begriffe sind in allen geprüften Texten konsistent. Unterschiede zwischen US und GB gibt es nur bei Glossarbegriffen.

## Registerzweifel

| Datensatz | Zweifel (Quelle) | Urteil | Begründung |
| --- | --- | --- | --- |
| interval.generic-size | Intervallnamen/-qualitäten als mögliche Voraussetzung, Titelumfang, Zugänglichkeit ohne Notenlesen (`graph-stufe-2.md` 2a) | kein Fehler | Die Nummer geht der Qualität voraus (MT21C §5.1.1, OMT: generisches vor spezifischem Intervall). Der Titel „Prime bis Oktave“ deckt die Aufgaben P1–P8 ab. Die Aufgaben sind Notenbildaufgaben, daher ist `notation.treble-natural` die richtige Voraussetzung. Der Quellbefund betrifft die Nachfolger `aural.simple-intervals` und `interval.simple-qualities`, nicht diesen Datensatz. |
| interval.direction | zweites Inhaltsmittel fehlt (`graph-stufe-1.md` §2) | kein Fehler | Jetzt doppelt belegt: (1) eigene MIDI-Rechnung und `tonal` für alle 32 Richtungsaufgaben und 16 Abwärts-Nummernaufgaben; (2) MT21C §1.1 und §5.1. |
| interval.steps-leaps | Abgrenzung Schritt/Sprung variiert in englischen Quellen (`graph-stufe-1.md` §1) | kein Fehler | MT21C §26.5 behandelt leaps bis zur Quarte als eigene Klasse („Leaps larger than a 4th…“). OMT `cantusFirmus.md` spricht von „small leaps“ und „large leaps (fourth or larger)“, die Terz ist also ein kleiner Sprung. Die Alternative skip = Terz existiert. Die verbreitetere Konvention ist gewählt und auf die Einheit begrenzt. Im Deutschen ist Schritt = Sekunde unstrittig. |
| card-repeat | Hörprobe zu zwei getrennten Einsätzen steht aus (`intervals.md`) | offen | Klang ist nicht Teil dieses Durchgangs. Die Quelldaten sind schlüssig: `F4/2 F4/2` ohne Haltebogen, Einsätze bei 0 s und 1,333 s. |
| card-leap | skip/leap uneinheitlich (`intervals.md`) | kein Fehler | wie steps-leaps; optionaler EN-Halbsatz |
| size.article | skip/leap uneinheitlich (`intervals.md`) | kein Fehler | Der Artikel übernimmt den Kartentext; wie card-leap |
| card-third-number | Halbtonzahl der Terzen auf Stammtöne eingrenzen (`intervals.md`) | kein Fehler (umgesetzt) | Der Text sagt jetzt „Bei den natürlichen Terzen dieser Einheit … drei oder vier“. Das stimmt: alle sieben Stammton-Terzen sind m3 oder M3, d3/A3 kommen nicht vor. |
| card-major | Satz zum gleich großen Abstand; Enharmonik (`intervals.md`) | kein Fehler | Der Satz ist wahr, aber schwach; Umformulierung empfohlen (Hinweis 1). Enharmonik ist bei Stammtönen nicht berührt. |
| card-tritone | Satz zu H–F/F–H vermischt Halbtonzahl und Reihenfolge (`intervals.md`) | kein Fehler (umgesetzt) | Der Text sagt jetzt „H–F umfasst ebenso viele Halbtöne wie F–H“ und „denselben Halbtonabstand und verschiedene Intervallnummern“. Die frühere Formulierung „klingt wie“ ist entfernt. Belege: `tonal` 4A/5d, je 6 Halbtöne. |
| first-qualities.article | Tritonus-Satz (`intervals.md`) | kein Fehler (umgesetzt) | wie card-tritone |
| first-qualities.article | Terzen nur bei Stammtönen (`intervals.md`) | kein Fehler (umgesetzt) | wie card-third-number |

Bilanz: 11 Zweifel geprüft. 10 sind kein Fehler, darunter 4 bereits umgesetzte Korrekturen. 1 bleibt offen (Klang); bestätigt wurde keiner.

## Offene Punkte

- **Klang** (card-repeat und alle Notenbeispiele): Ob zwei getrennte Einsätze tatsächlich hörbar sind, ist nicht prüfbar. Dafür ist eine Geräte- beziehungsweise Hörprobe nötig.
- **Notation**: In der kompakten Fassung sind Notenbild und markierte Klaviertasten der Übungen nicht sichtbar. Geprüft wurden nur die Datenquellen (Score-Strings, MIDI-Tastenbereiche der Karten); bei den Übungen auch das, was die Prüfmappe an Tonhöhen ausgibt.
- **Literatur**: Wikipedia war in diesem Lauf nicht erreichbar (HTTP 429). Die engere und weitere Bedeutung von „Tritonus“ ist durch die eigene Ganzton-Rechnung und die Vorprüfung gestützt, aber nicht durch eine erneut gelesene Primär- oder Lexikonquelle. Eine deutschsprachige Lehrbuchquelle zur Tritonus-Terminologie fehlt weiterhin.
- **Stichprobe**: Geprüft wurden die 8 Seeds je Spezifikation der Prüfmappe mit Fehlerwiederholung. Weitere Seeds wurden nicht erzeugt; die Vorprüfung hatte bereits 42 000 generierte Aufgaben gegengerechnet.
- **Vereinheitlichung**: Die Großschreibung der EN-Antwortoptionen (Glossar `_one` vs. `_one_cap`) sollte gemeinsam mit dem Befund zu `area.intervals` entschieden werden.
