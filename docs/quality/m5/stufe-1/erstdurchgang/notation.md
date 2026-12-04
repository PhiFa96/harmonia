# M5 Stufe 1 – Erstdurchgang: Bereich Notation

- **Bereich:** notation
- **Einheiten:** `fundament.reading-and-listening`, `notation.l1.staff`, `notation.l1.keyboard`, `notation.l1.register` (66 Datensätze aus `rows-notation.json`)
- **Datum:** 2026-12-04, Durchgang „erst“
- **Prüfbereiche:** fachlich, sprache-de, sprache-en-us, sprache-en-gb (Notenbild und Klang ausgenommen; Datenfehler in Noten-IDs als fachlich mitgeprüft)
- **Ergebnis:** 63 bestanden, 3 nachbessern

## Mittel und Quellen

1. **Eigene Rechnung:** Linien-/Zwischenraumpositionen, Stammtonschritte ab g¹, Halbtonzählung an der Klaviatur, Helmholtz-Zuordnung (c¹ = C4, h = B3).
2. **Engine** (`@harmonia/theory`: pitchName, intervalBetween, MIDI) über ein Skript im Scratchpad gegen **tonal 6.4.3** (Note.midi, Interval.distance, Interval.semitones) als unabhängiges Orakel. Alle geprüften Tonhöhen A3–C6 sowie F3, C3, G3, E3, F6, B6, E♯4, F♭5, C♭5, D♯5, A♭4, C♯4, E♭4, G♭4, B♭4, A♯4, G♯4, B♯4 stimmen; alle Intervalle der gesichteten Seeds stimmen.
3. **Literatur:**
   - MT21C, Pitch: https://musictheory.pugetsound.edu/mt21c/Pitch.html (Linien/Zwischenräume, Violinschlüssel)
   - MT21C, Octave Registers: https://musictheory.pugetsound.edu/mt21c/OctaveRegisters.html (C4 = middle C, Registerwechsel nach B, c¹ auf Hilfslinie)
   - MT21C, Accidentals: https://musictheory.pugetsound.edu/mt21c/Accidentals.html (♯/♭ ein Halbton, ♮ hebt im Takt auf)
   - MT21C, Half Steps and Whole Steps: https://musictheory.pugetsound.edu/mt21c/HalfStepsAndWholeSteps.html
   - MT21C, Enharmonic Notes: https://musictheory.pugetsound.edu/mt21c/EnharmonicNotes.html (B♯ = C, F♭ = E)
   - MT21C, How to Identify Intervals: https://musictheory.pugetsound.edu/mt21c/HowToIdentifyIntervals.html (m3 = 3, M3 = 4, P4 = 5, P5 = 7 Halbtöne)
   - en.wikipedia „Helmholtz pitch notation“ (sekundär; c′ = middle C, eingestrichene Oktave)
   - de.wikipedia „Vorzeichen (Musik)“ (sekundär; Vorzeichen i. e. S. = Tonartvorzeichnung, getrennt von Versetzungszeichen)
4. **Code/Daten:** `packages/i18n/src/authored-content.json`, `packages/i18n/src/glossary.ts`, `packages/exercises/src/feedback.ts` (Hinweis-/Erklärungslogik), `packages/i18n/src/messages/en-us.ts:2071`, `packages/notation/src/layout.ts:637–652` (automatisches Auflösungszeichen), `docs/plan/oktavlagen-und-hilfslinien.md:42`, Prüfmappen-HTML unter `artifacts/quality/m5-pruefmappe/stufe-1/`.
5. **Terminologie-Scan** (Skript) aller vier Einheiten auf US/UK-Verwechslungen (staff/stave, half step/semitone, whole step/tone, measure/bar, practice/practise): keine Verwechslung gefunden.

## Ergebnis je Datensatz

| kind | id | v | Ergebnis | Kurzbefund |
|---|---|---|---|---|
| units | `fundament.reading-and-listening` | 1 | bestanden | Titel DE/US/GB korrekt und gleichbedeutend. Keine fachlichen Aussagen außer Titel. |
| lessons | `fundament.reading-and-listening.1` | 1 | bestanden | Lektionstitel korrekt. Z-5 (seltene Schreibweisen) betrifft den Übungssatz, nicht die Lektion selbst; dort bewertet. |
| knowledgeArticles | `fundament.reading-and-listening.article` | 11 | bestanden | Artikel wiederholt die drei Kartentexte und Beispiele unverändert; fachlich korrekt. Z-9/Z-10 wie bei den Karten (didaktisch). |
| knowledgeCards | `fundament.reading-and-listening.card-1` | 1 | bestanden | g¹ auf 2. Linie, ♯/♭ je ein Halbton, erniedrigtes H = B: korrekt (MT21C Accidentals; Engine pitchName). Z-9/Z-10 nur didaktisch. |
| knowledgeCards | `fundament.reading-and-listening.card-2` | 1 | bestanden | C–E = 3 Stammtöne/Terz; C–Es 3 HT klein, C–E 4 HT groß: korrekt (Engine, tonal 3m/3M; MT21C HowToIdentifyIntervals Tabelle). |
| knowledgeCards | `fundament.reading-and-listening.card-3` | 1 | bestanden | P4 = 4 Stammtöne/5 HT, P5 = 5/7 HT korrekt (tonal Interval.semitones; MT21C Tabelle). „Alle Hörfragen spielen den tieferen Ton zuerst“ an allen 16 Hör-Seeds bestätigt. |
| exerciseSets | `fundament.reading-and-listening.exercises` | 1 | **nachbessern** | Hinweis 2 der Hörintervallfragen nennt die Halbtonzahl; bei Optionen 3/4/5/7 HT ist die Hörlösung damit verraten. EN-Erklärung „The interval is perfect fourth.“ ohne Artikel. |
| skills | `interval.identify.aural` | 1 | bestanden | Titel „Abstände hören“ in allen Sprachen korrekt. Prototyp-/Graphzweifel betreffen die Curriculumstruktur, kein Fehler im Datensatz. |
| skills | `interval.identify.visual` | 1 | bestanden | Titel „Abstände lesen“ korrekt. Prototyp-/Graphzweifel betreffen die Curriculumstruktur, kein Fehler im Datensatz. |
| skills | `notation.accidentals` | 2 | bestanden | Titel korrekt (US/GB „sharp, flat and natural“). Zweifel zutreffend: Auflösungszeichen nur auf Karte/Begriffsfrage, nie im Notenbild abgefragt – Abdeckungslücke, kein Sachfehler. |
| skills | `notation.keyboard-layout` | 2 | bestanden | Titel korrekt. Zweifel „zweites Inhaltsmittel“ betrifft Graphnachweis, kein Inhaltsfehler. |
| units | `notation.l1.keyboard` | 2 | bestanden | Einheitentitel korrekt. Z-12: keine UK-„staff“-Stelle gefunden; „alteration“ und „international B“ sind verständlich. |
| lessons | `notation.l1.keyboard.accidentals` | 4 | bestanden | Lektionstitel korrekt. Seltene Schreibweisen (Ces, Fes, Eis, His) fachlich korrekt und aus -is/-es-Regel ableitbar; didaktisch anspruchsvoll. |
| exerciseSets | `notation.l1.keyboard.accidentals.exercises` | 4 | bestanden | Alle 48 geprüften Lösungen, Schrittzahlen, MIDI-Tasten und Wiederholungen korrekt (Engine + tonal). Nur Stil-/Didaktikhinweise. |
| knowledgeArticles | `notation.l1.keyboard.article` | 4 | bestanden | Fachlich korrekt (Halbton = benachbarte Taste, E–F/H–C, Cis/Des, Eis/F, Fes/E; MT21C HalfSteps, EnharmonicNotes). Z-11 und „Vorzeichen“ nur Stil. |
| knowledgeCards | `notation.l1.keyboard.card-find` | 4 | bestanden | Vorgehen (C links der Zweiergruppe, F links der Dreiergruppe) korrekt; Bedienhinweise stimmen. |
| knowledgeCards | `notation.l1.keyboard.card-groups` | 4 | bestanden | C links der Zweier-, F links der Dreiergruppe: korrekt (Klaviaturgeometrie; MT21C Pitch/OctaveRegisters Klaviaturbild). |
| knowledgeCards | `notation.l1.keyboard.card-names` | 4 | bestanden | Cis/Des/Es, H = intl. B, B = B♭, H–B eine Taste links: korrekt (Engine pitchName; Konvention CLAUDE.md). Z-7/Z-9/Z-11 Stil. |
| knowledgeCards | `notation.l1.keyboard.card-neighbors` | 4 | bestanden | E–F und H–C ohne schwarze Taste = Halbton, C–D = Ganzton: korrekt (MT21C HalfStepsAndWholeSteps; tonal 2m/2M). |
| knowledgeCards | `notation.l1.keyboard.card-same` | 4 | bestanden | Cis/Des gleiche Taste, Eis = Taste F, Fes = Taste E: korrekt (tonal Note.midi 65/64; MT21C EnharmonicNotes). „Vorzeichen“ statt „Versetzungszeichen“. |
| knowledgeCards | `notation.l1.keyboard.card-signs` | 4 | bestanden | ♯ eine Taste rechts, ♭ links, ♮ hebt auf; das ♮ vor G nach Gis setzt layout.ts automatisch: korrekt (MT21C Accidentals). „Vorzeichen“-Begriff nur Hinweis. |
| knowledgeCards | `notation.l1.keyboard.card-steps` | 4 | bestanden | Halbton = Nachbartaste, Ganzton = zwei Halbtöne/eine Taste dazwischen: korrekt (MT21C HalfStepsAndWholeSteps; tonal C–D 2M = 2 HT). |
| knowledgeCards | `notation.l1.keyboard.card-white` | 4 | bestanden | C D E F G A H, acht weiße Tasten C4–C5, Fragen C–H: korrekt (MIDI 60–72). Z-7 Formulierung „heißt das deutsche H B“ missverständlich, kein Fehler. |
| lessons | `notation.l1.keyboard.keys` | 4 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `notation.l1.keyboard.keys.exercises` | 4 | bestanden | Alle Lösungen key:60/64/67/69/71 korrekt; Wiederholung ändert die Taste. Hinweis 2 „Suche zuerst C“ bei Frage nach C ist trivial (kein Fehler). |
| lessons | `notation.l1.keyboard.steps` | 4 | bestanden | Lektionstitel korrekt (US half steps/whole steps, GB semitones/tones). |
| exerciseSets | `notation.l1.keyboard.steps.exercises` | 4 | bestanden | Definitionen Halbton/Ganzton/Zweier-/Dreiergruppe fachlich korrekt, Lösungen stimmen. Konkrete Tastenabstände werden nicht abgefragt (Hinweis). |
| units | `notation.l1.register` | 32 | bestanden | Einheitentitel korrekt („Octaves and ledger lines“ mit _cap-Form). |
| knowledgeArticles | `notation.l1.register.article` | 5 | **nachbessern** | Englischer Artikeltitel beginnt klein: „octave registers, ledger lines and piano keys“ (Glossarbegriff ohne _cap). Inhalt fachlich korrekt. |
| knowledgeCards | `notation.l1.register.card-boundary` | 5 | bestanden | Lage C bis H, h¹–c² = B4–C5 ein Halbton: korrekt (MT21C OctaveRegisters „register number changes after B“; tonal B4–C5 = 2m). |
| knowledgeCards | `notation.l1.register.card-extend` | 5 | bestanden | d¹ unter, g² über dem System ohne Hilfslinie; nächste Linienposition mit Hilfslinie: korrekt (MT21C OctaveRegisters; Engine-Positionen). |
| knowledgeCards | `notation.l1.register.card-lower` | 5 | bestanden | c¹ erste untere Hilfslinie, h Zwischenraum, a zweite Hilfslinie; a/h ohne Strich (kleine Oktave): korrekt (MT21C OctaveRegisters; en.wikipedia Helmholtz). |
| knowledgeCards | `notation.l1.register.card-match` | 6 | bestanden | Bereich a–c³ (A3–C6), c¹ ≠ c² als Tasten: korrekt (MIDI 57–84). |
| knowledgeCards | `notation.l1.register.card-names` | 5 | bestanden | c¹ = C4, c² = C5, f¹/f² verschieden: korrekt. Z-6: Beispiel c¹ mit Hilfslinie neben Text „bleibt … innerhalb der fünf Linien“ – didaktisch, kein Fehler. |
| knowledgeCards | `notation.l1.register.card-repetition` | 6 | bestanden | E4/E5 und G4/G5 je eine Oktave, verschiedene Tasten: korrekt (tonal E4–E5 = 8P, 12 HT). |
| knowledgeCards | `notation.l1.register.card-strategy` | 5 | bestanden | Vorgehen korrekt; gleicher Buchstabe in Nachbarlage = andere Taste. |
| knowledgeCards | `notation.l1.register.card-upper` | 5 | bestanden | g² Zwischenraum, a² erste, h² Zwischenraum, c³ zweite obere Hilfslinie; c³ dreigestrichen: korrekt (Engine pitchName c³ = C6). |
| lessons | `notation.l1.register.ledger` | 5 | bestanden | Lektionstitel korrekt (US staff, GB stave). |
| exerciseSets | `notation.l1.register.ledger.exercises` | 5 | bestanden | Alle Lösungen und Schrittzahlen korrekt (a = −6, h = −5, c³ = +10 von g¹; Engine + tonal). Helmholtz-Namen a/h/f³ korrekt. |
| lessons | `notation.l1.register.match` | 6 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `notation.l1.register.match.exercises` | 5 | bestanden | Alle Tasten korrekt (A3 = 57 … C5 = 72). Hinweis 2 nennt den vollständigen Zielnamen und nimmt das Lesen ab; laut Plan bewusst so (zählt als Hilfe). |
| lessons | `notation.l1.register.octaves` | 6 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `notation.l1.register.octaves.exercises` | 5 | bestanden | Lösungen e¹/f²/g¹/d²/c²/e² korrekt, jeweils mit gleichnamigem Ton in Nachbaroktave als Distraktor; Wiederholungen mit anderer Tonhöhe. |
| units | `notation.l1.staff` | 2 | bestanden | Titel DE/US/GB korrekt (GB „stave“). Z-12: keine UK-„staff“-Stelle in dieser Einheit. |
| lessons | `notation.l1.staff.anchor` | 3 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `notation.l1.staff.anchor.exercises` | 3 | bestanden | Alle 16 Items (f¹/g¹/a¹/h¹) mit korrekter Lösung und Schrittzahl; nur die angekündigten vier Namen. |
| knowledgeArticles | `notation.l1.staff.article` | 3 | **nachbessern** | Abschnitt 3 sagt „Dieser Übungssatz fragt allein den Tonnamen E“ / „only asks for the note name E“ – sachlich falsch, der Satz fragt alle Stammtöne e¹–f². |
| knowledgeCards | `notation.l1.staff.card-anchor` | 3 | bestanden | Violinschlüssel = G-Schlüssel, g¹ auf 2. Linie, Stammtöne C–H: korrekt (MT21C Pitch; Engine). |
| knowledgeCards | `notation.l1.staff.card-lines` | 3 | bestanden | Linientöne E G H D F: korrekt (Engine-Positionen; MT21C Pitch). |
| knowledgeCards | `notation.l1.staff.card-names` | 3 | bestanden | Folge wiederholt sich nach H; E/F in zwei Lagen; Name bleibt gleich: korrekt. |
| knowledgeCards | `notation.l1.staff.card-neighbors` | 3 | bestanden | f¹ 1. Zwischenraum, a¹ 2. Zwischenraum, h¹ 3. Linie: korrekt. Z-7: „Im Englischen heißt der deutsche Ton H B.“ schwer lesbar, kein Fehler. |
| knowledgeCards | `notation.l1.staff.card-reading` | 3 | bestanden | Leseroutine korrekt; Klangfolge g¹–a¹–h¹–c²–d²–c²–h¹–a¹ stimmt mit Text überein. |
| knowledgeCards | `notation.l1.staff.card-spaces` | 3 | bestanden | Zwischenraumtöne F A C E und Gesamtfolge E–F: korrekt (Engine; MT21C Pitch). |
| knowledgeCards | `notation.l1.staff.card-staff` | 3 | bestanden | Fünf Linien, vier Zwischenräume, Zählung von unten, Schlüssel bestimmt Tonhöhe: korrekt. |
| lessons | `notation.l1.staff.positions` | 3 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `notation.l1.staff.positions.exercises` | 3 | bestanden | Alle Items e¹–f² mit korrekter Lösung und Schrittzahl (Engine + tonal); Wiederholungen mit anderer Note. |
| lessons | `notation.l1.staff.reading` | 3 | bestanden | Lektionstitel korrekt. |
| exerciseSets | `notation.l1.staff.reading.exercises` | 3 | bestanden | Alle Items korrekt (identisch zum Positionssatz-Generator, 12 Aufgaben); Wiederholungen mit anderer Note. |
| skills | `notation.ledger-lines` | 2 | bestanden | Titel korrekt. G6 (redundante Kante zu notation.staff) ist eine Graphfrage, kein Inhaltsfehler. |
| skills | `notation.note-name` | 1 | bestanden | Titel korrekt. Zweifel „Hilfslinien vor Einführung“ trifft zu (c¹, his im Fundament), ist aber didaktische Reihenfolge, kein Sachfehler. |
| skills | `notation.octave-register` | 2 | bestanden | Titel korrekt. Zweifel betreffen Graphnachweis/Stufe 2, kein Inhaltsfehler. |
| skills | `notation.pitch-match` | 2 | bestanden | Titel korrekt. Redundante Kante zu octave-register (über ledger-lines erreichbar) ist Graphfrage, kein Fehler. |
| skills | `notation.semitone` | 2 | bestanden | Titel korrekt, US half step/whole step, GB semitone/tone (Glossar). Zweifel zutreffend: kein Übungsitem lässt Halb-/Ganzton an Tasten bestimmen. |
| skills | `notation.staff` | 3 | bestanden | Titel korrekt. Zweifel zutreffend: Linie/Zwischenraum wird nur indirekt über NOTE_NAME geprüft (Abdeckungslücke, kein Sachfehler). |
| skills | `notation.treble-clef` | 3 | bestanden | Titel korrekt. Screenreader-Zweifel nicht mehr reproduzierbar: feedback.ts setzt capitalizeFirst auf die Schlüsselbezeichnung. |
| skills | `notation.treble-natural` | 3 | bestanden | Titel korrekt (E4–F5 = e¹–f²). |

## Befunde im Detail

### N-1 `fundament.reading-and-listening.exercises` (v1) – nachbessern

**N-1a (fehler, fachlich, alle Sprachen): Hinweis 2 verrät die Hörlösung.**
Bei `INTERVAL_IDENTIFY_AURAL` lautet Hinweis 2 „Der Klangabstand beträgt N Halbtöne“ / „The sounding distance is N half steps (semitones)“. Die vier Antwortoptionen kleine Terz, große Terz, reine Quarte und reine Quinte haben eindeutig 3, 4, 5 und 7 Halbtöne, und Karte 3/2 lehrt genau diese Zuordnung. Wer Hinweis 2 öffnet, kann die Antwort also ohne Hören bestimmen. Nach F11 zählt eine solche Antwort trotzdem für das 80-%-Bestehen. Beleg: alle 16 Hör-Seeds der Spezifikationen 3/6/9, Hinweistexte T29/T32/T45; `feedback.ts` (Hinweis 2 = `exercise.intervalHint2` mit `semitones`); tonal `Interval.semitones('3m'|'3M'|'4P'|'5P')` = 3/4/5/7; MT21C How to Identify Intervals. Für die visuelle Variante gilt dasselbe abgeschwächt (Hinweis): Hinweis 2 legt dort ebenfalls die Lösung fest.
Vorschlag: Hinweis 2 bei Hörfragen auf eine Höraufgabe ausrichten (z. B. „Singe die Töne dazwischen mit“) oder nur die Stammtonzahl nennen.

**N-1b (fehler, sprache-en-us und sprache-en-gb): fehlender Artikel.**
Erklärung/Hinweis 3: „The interval is perfect fourth.“, „… is minor third.“ – richtig wäre „The interval is a perfect fourth.“ Ursache ist die gemeinsame Vorlage `exercise.intervalExplanation` in `packages/i18n/src/messages/en-us.ts:2071`, die en-GB erbt. Beleg: T30, T31, T33, T46, T59 sowie Prüfmappen-HTML.

**N-1c (hinweis, didaktisch):** Registerzweifel Z-5. 5 der 8 visuellen Erstaufgaben verwenden B♯/E♯ (his–eis¹ dreimal, eis¹–ais¹, his¹–eis²), his liegt dabei unter der Hilfslinie c¹. Die Lektion hat keine Voraussetzungen; Versetzungszeichen und Hilfslinien werden auf Karte 1 nur in einem Satz eingeführt. Fachlich korrekt (tonal: B♯3–E♯4 = 4P). Die Fehlerwiederholung his–dis¹ nach c¹–es¹ klingt identisch (MIDI 60–63).

**N-1d (hinweis):** Der NOTE_NAME-Hinweis 1 „bevor du das Versetzungszeichen liest“ erscheint auch, wenn keine Vorzeichen vorkommen (gemeinsame Vorlage; gleicher Hinweis in staff/register).

### N-2 `notation.l1.staff.article` (v3) – nachbessern

**N-2a (fehler, fachlich, alle Sprachen): Registerzweifel Z-8 bestätigt.**
T58: „Dieser Übungssatz fragt allein den Tonnamen E.“ / „This exercise set only asks for the note name E.“ Tatsächlich fragen die Übungssätze `notation.l1.staff.positions/reading.exercises` alle Stammtöne e¹–f² (Seeds u. a. E4, G4, D5, E5, C5, F5). Gemeint ist offenbar „nur den Buchstaben, nicht die Oktavlage“. Der Satz widerspricht der Lektion und den Aufgaben.
Vorschlag: „Dieser Übungssatz fragt nur den Buchstaben (z. B. E), nicht die Oktavlage.“

**N-2b (hinweis, sprache-en-gb):** T56 GB „Later, positions outside the stave need ledger lines.“ verallgemeinert zu stark, denn d¹ und g² liegen außerhalb des Systems ohne Hilfslinie (vgl. `notation.l1.register.card-extend`). DE („weiter entfernte Positionen“) und US („farther beyond the staff“) sind richtig.

### N-3 `notation.l1.register.article` (v5) – nachbessern

**N-3a (fehler, sprache-en-us und sprache-en-gb): Titel beginnt klein.**
Gerendert: „octave registers, ledger lines and piano keys“. Ursache: `registerStart.articleTitle` in `authored-content.json` (en-US Zeile 2187, en-GB Zeile 4117) verwendet `$t(glossary:octaveRegister_other)` statt der vorhandenen Form `octaveRegister_other_cap`; der Einheitentitel nutzt dagegen korrekt die `_cap`-Form. Im Deutschen ist der Titel korrekt („Oktavlagen, Hilfslinien und Klaviertasten“). Beleg: Prüfmappen-HTML.
Inhalt sonst fachlich korrekt (Hilfslinienpositionen a/h/c¹ und a²/h²/c³, Helmholtz-Striche, Oktave = 12 Halbtöne; MT21C Octave Registers, en.wikipedia Helmholtz).

### Hinweise ohne Nachbesserungsbedarf (Auswahl)

- **`notation.l1.keyboard.card-signs` / `card-same` / `article` (sprache-de):** „Doppelte Vorzeichen“, „wie lange ein Vorzeichen gilt (bis zum Taktende)“, „Ein Vorzeichen bedeutet nicht immer eine schwarze Taste“. Der Glossarbegriff ist „Versetzungszeichen“; „Vorzeichen“ bezeichnet streng die Tonartvorzeichnung, die gerade nicht am Taktende erlischt (de.wikipedia „Vorzeichen (Musik)“). Umgangssprachlich verbreitet, deshalb Hinweis. Die Kartenaussage zum ♮ vor G nach Gis ist korrekt; `layout.ts:637–652` setzt das Auflösungszeichen automatisch.
- **`notation.l1.keyboard.card-names` / `card-white` / `notation.l1.staff.card-neighbors`:** Z-7 „Im Englischen heißt H dagegen B“ bzw. „Im Englischen heißt der deutsche Ton H B.“ – fachlich korrekt, aber schwer lesbar; „International heißt dieser Ton B“ wäre klarer. Z-9: „mit Be“ weicht vom Glossar „b“ ab. Z-11: Meta-Sätze über „Daten und Bewertung“ ohne Lernwert.
- **`notation.l1.keyboard.steps.exercises`:** Das Lektionsziel Halb-/Ganzton wird nur über Begriffsdefinitionen geprüft; die KEY_FIND-Items wiederholen weiße Tasten. Keine Aufgabe lässt einen konkreten Tastenabstand bestimmen (Abdeckungslücke).
- **`notation.l1.keyboard.keys.exercises`:** Hinweis 2 „Suche zuerst <Zielton>“ wiederholt nur die Frage.
- **`notation.l1.keyboard.accidentals.exercises` (en-US/en-GB):** „Equally sounding spellings belong to the same key“ ist unidiomatisch; Lösungszeilen beginnen mit kleingeschriebenem Glossarbegriff („flat: Lowers…“) – Glossarformat, vertretbar.
- **`notation.l1.register.match.exercises`:** Hinweis 2 („Suche zuerst a“ / „First find A3“) nennt den vollständigen Zielnamen und erspart den Leseschritt. Das ist in `docs/plan/oktavlagen-und-hilfslinien.md:42` bewusst so entschieden (gilt als Hilfe), deshalb kein Fehler.
- **`notation.l1.register.card-names`:** Z-6, das Beispiel c¹/c² zeigt eine Hilfslinie, obwohl der Text die erste Lektion auf das System ohne Hilfslinien begrenzt.
- **`fundament.reading-and-listening.card-1/-2/article`:** Z-9 (b-Zeichen und Ton B direkt nebeneinander), Z-10 (Halbton vor seiner Definition auf Karte 3 verwendet).

### Fachlich bestätigt (Auswahl)

- Linien E G H D F, Zwischenräume F A C E im Violinschlüssel; g¹ auf der zweiten Linie (MT21C Pitch; Engine).
- c¹ = C4 auf der ersten unteren Hilfslinie, h = B3 im Zwischenraum darunter, a = A3 auf der zweiten Hilfslinie; a²/c³ auf erster/zweiter oberer Hilfslinie; d¹ und g² ohne Hilfslinie (MT21C Octave Registers; Engine, tonal).
- Registerwechsel nach H/B: h¹–c² = B4–C5 ein Halbton (tonal 2m).
- E–F und H–C ohne schwarze Taste = Halbton; C–D = Ganzton; Cis = Des, Eis = F, Fes = E, His = C (MT21C Half Steps, Enharmonic Notes; tonal Note.midi).
- C–Es 3 / C–E 4 Halbtöne, P4 = 5, P5 = 7 (MT21C; tonal).
- Alle Hörintervalle aufsteigend, „tieferer Ton zuerst“ an allen 16 Hör-Seeds bestätigt.
- Alle Engine-Lösungen, MIDI-Tasten und Stammtonschritte der gesichteten Seeds stimmen; Fehlerwiederholungen haben eine andere Tonhöhe; jede Optionsliste enthält die Lösung.
- US/UK: staff/stave, half step/semitone, whole step/tone, practice/practise überall richtig; kein UK-„staff“ (Z-12).

## Registerzweifel

52 Zweifelsinstanzen aus den vier Einheitsdateien wurden einzeln beurteilt.

| Zweifel | betroffene Datensätze | Urteil | Begründung |
|---|---|---|---|
| Z-5 seltene Schreibweisen (His, Eis, Ces, Fes) vor Einführung | fundament .1, .exercises; keyboard.accidentals(.exercises) | kein Fehler (Hinweis) | fachlich korrekt (tonal), über -is/-es-Regel ableitbar; im Fundament didaktisch früh |
| Z-6 Beispiel mit Hilfslinie trotz „innerhalb der Linien“ | register.card-names | kein Fehler (Hinweis) | Beispiel illustriert c¹/c², nicht die Aufgabenmenge |
| Z-7 Formulierung „Im Englischen heißt H B“ | keyboard.card-names, card-white; staff.card-neighbors | kein Fehler (Hinweis) | sachlich richtig, schwer lesbar |
| Z-8 „fragt allein den Tonnamen E“ | staff.article | **bestätigt** | widerspricht den Übungssätzen (alle Stammtöne e¹–f²) |
| Z-9 b (Zeichen) / B (Ton) / „Be“ | fundament card-1, article; keyboard.card-names, card-signs | kein Fehler (Hinweis) | Glossarkonsistenz, sachlich richtig |
| Z-10 Halbton vor Definition | fundament card-1, card-2, article | kein Fehler (Hinweis) | Reihenfolge, Karte 3 holt es nach |
| Z-11 Meta-Sätze „Daten/Bewertung“ | keyboard.card-names, article; register.article | kein Fehler (Hinweis) | ohne Lernwert, nicht falsch |
| Z-12 UK „staff“ / „alteration“ / „international B“ | staff-, keyboard-Einheit | kein Fehler | Scan ohne Treffer, Ausdrücke verständlich |
| Graph G3/G6/G7, Prototyp-Überschneidung, redundante Kanten | Fähigkeiten interval.identify.*, notation.note-name, notation.staff, treble-*, ledger-lines, octave-register, pitch-match | kein Fehler | Curriculumstruktur, keine Inhaltsaussage |
| „Hilfslinien vor Einführung“ | notation.note-name | kein Fehler (trifft zu) | c¹ im Fundament, his in Intervallseeds; didaktisch |
| Screenreader-Kleinschreibung des Schlüsselnamens | notation.treble-clef | kein Fehler | `feedback.ts` setzt `capitalizeFirst` |
| Linie/Zwischenraum nicht direkt abgefragt | notation.staff | **offen** (Abdeckungslücke bestätigt) | nur indirekt über NOTE_NAME |
| Halb-/Ganzton nicht an Tasten abgefragt | notation.semitone, keyboard.steps.exercises | **offen** (Abdeckungslücke bestätigt) | nur Definitionen und weiße Tasten |
| Auflösungszeichen nur auf Karte/Begriffsfrage | notation.accidentals | **offen** (Abdeckungslücke bestätigt) | kein Notenbild mit ♮ in Aufgaben |
| zweites Inhaltsmittel / Stufe-2-Zuordnung „Vorzeichengeltung“ | keyboard-layout, octave-register | kein Fehler für diese Datensätze | Graphnachweis, Zuordnung zu Stufe 2 |

Bilanz: 1 bestätigt (Z-8), 3 Abdeckungslücken offen (notation.staff, notation.semitone, notation.accidentals; nicht als „nachbessern“ gewertet, weil die Datensätze selbst korrekt sind), alle übrigen kein Fehler, teils mit Hinweis.

## Offene Punkte

- **Nebenbefunde außerhalb meiner Zeilen:**
  - Die Hinweis-2-Logik (Halbtonzahl) und die fehlende Artikelgrammatik in `exercise.intervalExplanation` (en-US/en-GB) wirken sehr wahrscheinlich ebenso in `intervals.l1.*` und den Hörbereichen anderer Prüfer.
  - DE-Fähigkeitstitel `key.signature-read-treble`: „mit bis zu zwei Kreuze oder b“ – richtig „Kreuzen“ (Dativ).
  - `packages/exercises/src/context-text.ts:295` (CONTEXT_CHOICE, Stufe 2) setzt den Schlüsselnamen im Screenreader-Text nicht groß, anders als `feedback.ts`.
- **Nicht geprüft bzw. nicht prüfbar:** Notenbild und Klang (laut Auftrag ausgenommen); tatsächliche Screenreader- und Gerätedarstellung; OMT-Primärtexte nicht abgerufen (MT21C als Hauptquelle); einige Wikipedia-Abrufe (Ledger line, Scientific pitch notation, de „Tonbezeichnung“) wegen Abrufbegrenzung leer, die Aussagen sind durch MT21C, Engine und tonal gedeckt.
- **Abdeckungslücken** (s. Registerzweifel): Linie/Zwischenraum, Halb-/Ganzton an Tasten, Auflösungszeichen im Notenbild – Produktentscheidung, ob Stufe 1 diese Fähigkeiten direkt abprüfen soll.
