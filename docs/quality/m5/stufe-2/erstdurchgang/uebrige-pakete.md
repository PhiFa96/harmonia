# M5 Stufe 2: Erstdurchgang der übrigen Prüfpakete

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 11.12.2026
- **Grundlage:** `main@13404ca`, Katalog 37. Die technische Vorbereitung der Stufe 2 steht in [vorbereitung.md](../vorbereitung.md).
- **Umfang:** alle 256 Zeilen der Stufe 2, die bisher keinen Eintrag in `release-log.json` hatten. Das sind die Pakete Intervalle, Dreiklänge, Tonleitern und Tonarten, Gehörbildung (einschließlich der sieben C-Zeilen aus K2) und Geschichte, dazu ihre Ebenen, Bereiche, Einheiten und Fähigkeiten. Die Auswahl beruht auf einem Abgleich des frisch erzeugten Stufe-2-Bogens (377 Zeilen) mit `release-log.json`. Die übrigen 121 Zeilen (Notation, Rhythmus) haben bereits einen Eintrag zum aktuellen Prüfwert ([Notation](notation.md), [Rhythmus](rhythmus.md), [K2](k2-notation-rhythmus.md)).

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Bereiche | 2 | 2 | 0 |
| Ebenen | 5 | 5 | 0 |
| Einheiten | 13 | 13 | 0 |
| Fähigkeiten | 38 | 38 | 0 |
| Lektionen | 37 | 19 | 18 |
| Übungssätze | 37 | 25 | 12 |
| Einführungskarten | 111 | 100 | 11 |
| Wissensartikel | 13 | 5 | 8 |
| **Zusammen** | **256** | **207** | **49** |

Die 207 bestandenen Zeilen gehen auf `in_pruefung`, nicht auf `freigegeben`. Für eine Freigabe fehlt nach ADR 0087 der Zweitdurchgang mit einer anderen Kennung als `claude-code`. Die 49 Zeilen mit `nachbessern` bleiben `entwurf`.

## 1. Methode

- **Texte.** Gelesen wurden alle 439 Textschlüssel der 256 Datensätze in DE, en-US und en-GB, also etwa 118.000 Zeichen. Dazu wurden aus allen 64 Seeds die verschiedenen Aufgabenmuster der 37 Übungssätze ausgezogen, jeweils für Erst- und Wiederholungsaufgabe: Frage, Kontext, Optionen, Lösung, drei Hinweise und Erklärung in drei Sprachen. Sprachauffälligkeiten wurden danach mit einem Skript über alle Aufgaben gezählt, zum Beispiel britische Schreibweisen in en-US.
- **Nachrechnung.** Ein eigenes Orakel rechnet alle Aufgaben der 37 Übungssätze aus 64 Seeds nach, Erst- und Wiederholungsaufgabe. Grundlage sind Notenbild, Aufgabentext und Quellenangaben, nicht die gespeicherten Antwortfelder. Das Orakel hat eigene Tabellen für Intervalle, Dreiklänge, Tonleitern und Tonarten. Es liest die Tonhöhen aus den Partiturereignissen und den Auftrag aus dem en-US-Fragetext. Die Geschichtsaufgaben bewertet es nach eigenen Zuordnungstabellen: Epochengrenzen, Medium → Aussage, sozialer Kontext und Quellenverhältnis.
  - Zusätzlich geprüft: eindeutige Optionen; klanglich verschiedene Antworten bei Hörfragen; Hinweis 2 nach der Regel aus K1/K3 (bei zwei Optionen nennt er keine, bei mehr Optionen genau zwei einschließlich der Lösung oder er ist ein Strategiehinweis); die Wiederholung unterscheidet sich von der Erstaufgabe; bei CONTEXT_CHOICE und LISTENING_CHOICE hat die Wiederholung eine neue Antwort.
- **Notenbilder.** Die Prüfmappe der Stufe 2 wurde in Chromium aufgenommen. Angesehen wurden die Aufgabenbilder aus `chords.l2.inversions`, `chords.l2.qualities`, `intervals.l2.inversion`, `scales.l2.minor`, `scales.l2.keys`, `scales.l2.key-reading` und `aural.l2.rhythm-detail`: Akkordsatz mit Vorzeichen, Vorzeichnungen, Tonleitern über zwei Takte und punktierte Rhythmen. Befund: keiner.
- **Klang.** Siehe Abschnitt 5.

## 2. Ergebnis der Nachrechnung

37 Übungssätze mit 40 Aufgabenspezifikationen, 5.120 Aufgaben (64 Seeds, je Spezifikation Erst- und Wiederholungsaufgabe), 46.144 Einzelprüfungen. **Antwortabweichungen: 0.**

| Übungssatz | Aufgabentyp | Prüfungen | Meldungen |
| --- | --- | ---: | ---: |
| `intervals.l2.qualities-build.foundation` / `.apply` | INTERVAL_IDENTIFY_VISUAL | 1.216 / 1.216 | 0 |
| `intervals.l2.qualities-build.practice` | INTERVAL_BUILD aufwärts | 448 | 0 |
| `intervals.l2.inversion.foundation` | CONTEXT_CHOICE Umkehrung | 1.408 | 0 |
| `intervals.l2.inversion.practice` | INTERVAL_BUILD abwärts | 448 | 0 |
| `intervals.l2.inversion.apply` | CONTEXT_CHOICE Reduktion | 1.408 | 0 |
| `chords.l2.qualities.foundation` | CONTEXT_CHOICE Akkordton | 1.408 | 0 |
| `chords.l2.qualities.practice` / `.apply` | CHORD_BUILD | 448 / 448 | 0 |
| `chords.l2.inversions.foundation` | CONTEXT_CHOICE Grundton | 1.280 | 0 |
| `chords.l2.inversions.practice` | CHORD_IDENTIFY | 1.216 | 0 |
| `chords.l2.inversions.apply` | CHORD_BUILD leitereigen, CONTEXT_CHOICE leitereigen | 1.917 | 67 (C-1) |
| `scales.l2.major.foundation` | CONTEXT_CHOICE Halbtonfolge | 1.280 | 0 |
| `scales.l2.major.practice` | SCALE_BUILD | 448 | 0 |
| `scales.l2.major.apply` | CONTEXT_CHOICE Stufe | 1.340 | 68 (H-9) |
| `scales.l2.minor.foundation` / `.practice` / `.apply` | SCALE_BUILD | je 448 | 0 |
| `scales.l2.keys.foundation` | KEYSIG_IDENTIFY | 1.216 | 0 |
| `scales.l2.keys.practice` | CONTEXT_CHOICE Quintenzirkel | 1.408 | 0 |
| `scales.l2.keys.apply` | KEYSIG_IDENTIFY, CONTEXT_CHOICE Parallele | 2.496 | 0 |
| `scales.l2.key-reading` | KEYSIG_IDENTIFY | 1.216 | 0 |
| `aural.l2.triads.foundation` / `.practice` / `.apply` | CHORD_IDENTIFY gehört | je 1.472 | 0 |
| `aural.l2.melody.foundation` | INTERVAL_IDENTIFY_AURAL | 1.344 | 0 |
| `aural.l2.melody.practice` | LISTENING_CHOICE Dur/Moll | 1.280 | 0 |
| `aural.l2.melody.apply` | LISTENING_CHOICE Melodiegedächtnis | 1.408 | 0 |
| `aural.l2.rhythm-detail.foundation` | LISTENING_CHOICE punktiert | 1.408 | 0 |
| `aural.l2.rhythm-detail.practice` | LISTENING_CHOICE Unterteilung | 1.280 | 0 |
| `aural.l2.rhythm-detail.apply` | LISTENING_CHOICE Rhythmusergänzung | 1.408 | 0 |
| `history.l2.period-contexts.*` (3 Sätze) | CONTEXT_CHOICE Epoche | je 1.408 | 0 |
| `history.l2.jazz-pop-sources.foundation` | CONTEXT_CHOICE Jazzwurzeln, Quelle | 2.816 | 0 |
| `history.l2.jazz-pop-sources.practice` | CONTEXT_CHOICE Medium | 1.408 | 0 |
| `history.l2.jazz-pop-sources.apply` | CONTEXT_CHOICE Quellenvergleich | 1.408 | 0 |

Die 135 Meldungen betreffen keine Antworten. 67 sind der Textbefund C-1. 68 betreffen Hinweis 2 in `scales.l2.major.apply`: „Lies vom tatsächlichen Anfangston aus. C ist nicht in jeder Tonart Stufe 1.“ Er erwähnt die Option „Stufe 1“ allgemein, ist aber ein Strategiehinweis und grenzt die Wahl nicht ein. Ich werte ihn nicht als Befund (H-9).

Stichproben der fachlichen Regeln:
- Bei aufsteigenden Hörintervallen (`aural.l2.melody.foundation`) spielt die Quelle in allen 128 Aufgaben den tieferen Ton zuerst, so wie es die Karte `card-thirds-sixths` sagt.
- `scales.l2.keys.practice` bleibt in allen Aufgaben bei Dur, wie der Artikel ankündigt.
- `aural.l2.triads.foundation` und `.practice` verwenden nur Grundstellung. `.apply` mischt sie mit den Umkehrungen: 50 Grundstellungen, 37 Sextakkorde, 41 Quartsextakkorde.

## 3. Befunde

| Nr. | Bereich | Stelle | Befund | Vorschlag |
| --- | --- | --- | --- | --- |
| C-1 | fachlich, alle Sprachen | `chords.l2.inversions.apply`: CHORD_BUILD leitereigen (`de.ts` „Moll ist natürlich; vorgegebener Grundton …“, en „Use natural minor; given root …“), CONTEXT_CHOICE `diatonic-triad` („Moll ist hier natürlich.“ / „Minor is natural here.“) | Die Klausel zum Moll steht auch in Dur-Aufgaben, in 133 von 256 Aufgaben. Beispiel: „Welche Dreiklangart entsteht auf Stufe 7 in D-Dur …? Moll ist hier natürlich.“ In einer Dur-Aufgabe ist der Satz bedeutungslos und irritiert. | Die Klausel nur bei Molltonarten ausgeben. |
| C-2 | fachlich | `chords.l2.qualities.foundation.exercises` (CONTEXT_CHOICE `chord-member`): Frage „Welcher Ton ist hier Quinte des Dreiklangs? Die Lage kann wechseln.“ / „Its inversion can vary.“; Hinweise 1 und 2 | Alle 128 Aufgaben stehen in Grundstellung. Die Frage behauptet, die Lage könne wechseln. Das widerspricht der Karte `card-roles` („Die ersten Aufgaben zeigen Grundstellung … Akkordumkehrungen folgen in der nächsten Einheit“). | Zusatz und Umkehrungshinweise entfernen, solange die Spezifikation nur Grundstellung erzeugt. |
| C-3 | Sprache DE/EN | ebd., Hinweis 3 und Erklärung | „Die Engine bestimmt den vollständigen geschriebenen Dreiklang …“ / „The engine identifies …“ ist ein Technikbegriff im Lerntext (128 Aufgaben je Sprache). | Den Satz sachlich formulieren, etwa „Der vollständige geschriebene Dreiklang bestimmt die Rollen …“. |
| C-4 | Sprache DE | `levelTwoInversions.majorDegreesBody` („Die Schreibtask“), `levelTwoQualities.fourBody` („Die Schreibtasks dieser Lektion“) | Denglisch im Lerntext. | „Die Schreibaufgabe“, „Die Schreibaufgaben“. |
| S-1 | Sprache en-GB | `levelTwoMajor.lettersBody` | „The quaver pitch repeats the tonic“: Ersetzungsfehler. Gemeint ist der achte Ton (eighth → quaver). | en-GB-Ersetzung an dieser Stelle verhindern („The eighth pitch“). |
| S-2 | fachlich, Sprache DE/en-US | `levelTwoMajor.tonicBody` | DE „Die Grundton ist der Grundton der Tonart.“ ist ein Grammatikfehler und eine Tautologie. US/GB „The tonic is the tonic of the key.“ ist ebenfalls tautologisch. | „Die Tonika ist der Grundton der Tonart.“ / „The tonic is the key’s home note …“ |
| S-3 | Sprache DE | `signatureReading.scopeBody` | „innerhalb des Takt“ | „innerhalb des Takts“ |
| S-4 | Sprache DE/EN | Vorlagen `question_SCALE_BUILD` und `scaleExplanation` (`scales.l2.major.practice`, `scales.l2.minor.foundation/.practice/.apply`) | en „Write major ascending from G4 …“ hat kein Substantiv. Hinweis 3 und Erklärung beginnen klein: „natürliches Moll aufwärts ab e¹: …“, „major ascending from G4: …“. | Tonleiternamen als vollständige Nominalphrase einsetzen („the G major scale“) und Satzanfänge großschreiben. |
| S-5 | Sprache en-US | `levelTwoKeys.fifthsBody`, `nearbyBody`, `lesson1` („neighbours“, „Neighbouring“); `contextExplain_fifth-neighbour`; `levelTwoMelody.majorSoundBody`, `levelTwoRhythmDetail.silenceBody` („colour“); `contextSocial_neighbourhood`; `contextComparison_advertised-performed` und `contextHint2_jazz-source` („programme“) | Britische Schreibweise in en-US. Das Glossar sieht für en-US „program“ vor; die beiden Vorlagen schreiben das Wort fest aus. | US: neighbor(s), neighboring, neighborhood, color, program; en-GB behält die britischen Formen. |
| A-1 | Sprache DE | `chordAuralHint1` (`de.ts`): „auf den tiefsten Ton des $t(glossary:chord_one)“ | Ergibt „des Akkord“: Der Glossarbegriff wird im Genitiv nicht gebeugt. Betrifft alle drei Sätze von `aural.l2.triads`. | Umformulieren, etwa „Höre danach auf den Basston des Akkords“ ohne Genitiv aus dem Glossar. |
| G-1 | Sprache, fachlich | `history.l2.jazz-pop-sources.apply`, Beziehung „same-event“ mit gleichen Jahren | „Zwei Berichte datieren dieselbe Aufführung auf 1923 beziehungsweise 1923“ / „1923 and 1923, respectively“. | Für übereinstimmende Angaben einen eigenen Satz verwenden („Zwei Berichte datieren dieselbe Aufführung übereinstimmend auf 1923“). |
| G-2 | fachlich, didaktisch | ebd., `packages/exercises/src/context.ts:705` (`secondYear = year + pick([0, 1, min(100, 2026 − year)])`) | Der Abstand von 100 Jahren, oder bis 2026, erzeugt unplausible Paare: Ein Aufführungsbericht von 2017 beschreibt die „tatsächlich aufgetretene Besetzung“ einer Veranstaltung von 1917; zwei Berichte datieren dieselbe Aufführung auf 1917 und 2017; 1980 und 2026. Als Lehrfall lenkt das von der gefragten Unterscheidung ab. | Nur kleine Abstände (0–3 Jahre) erzeugen; bei „advertised-performed“ den Bericht zeitnah datieren. Zugleich DE „aus 1917“ → „aus dem Jahr 1917“. |
| G-3 | Sprache en-GB | `levelTwoJazzPopSources.communitiesBody`, `recordBusinessBody` | „musical practise“: Das Substantiv heißt auch im britischen Englisch „practice“; „practise“ ist das Verb. Ersetzungsfehler. | en-GB-Ersetzung auf das Verb begrenzen, hier „practice“. |

Zum Hinweis 2 in K1/K3: Alle übrigen Hinweise 2 halten die Regel ein, siehe Abschnitt 2.

## 4. Hinweise ohne Fehlerstatus

| Nr. | Stelle | Hinweis |
| --- | --- | --- |
| H-1 | `levelTwoQualitiesBuild.familiesBody` | „In dieser Stufe lernst du einfache Intervalle bis zur Oktave“. Stufe 2 behandelt in `intervals.l2.inversion.apply` auch zusammengesetzte Intervalle. Besser: „In dieser Einheit“. |
| H-2 | `levelTwoMajor.patternBody` (DE) | „Der Halbton liegt zwischen Stufe 3–4 und 7–8“: Es sind zwei Halbtonschritte, also Plural. |
| H-3 | `scales.l2.key-reading` (en-US) | Schreibweise „B flat“ neben „B-flat“ in anderen Texten. Vereinheitlichen. |
| H-4 | `listeningHint2` (alle LISTENING_CHOICE) | Der allgemeine Hinweis nennt auch in reinen Hörfragen „historische Aussagen brauchen zusätzliche Quellen“. Er wird schon in Stufe 1 verwendet und dort akzeptiert; ein formspezifischer Hinweis 2 wäre genauer. |
| H-5 | `aural.l2.triads.foundation/.practice` | Die Frage lautet „Welche Art und Umkehrung hörst du?“, obwohl beide Sätze nur Grundstellung verwenden. Die Optionen nennen keine Umkehrung, die Antwort ist also eindeutig. |
| H-6 | `history.l2.period-contexts` | Uneinheitliche Großschreibung des Merkmals nach dem Doppelpunkt: „Erweiterte Chromatik“ / „Expanded chromaticism“ gegenüber „elektronische Klangerzeugung“. |
| H-7 | CHORD_BUILD (en) | „Write C minor triad in close position“ ohne Artikel; „Write a C minor triad …“ liest sich besser. |
| H-8 | `levelTwoRhythmDetail.silenceBody` (DE) | „Nicht mögliche Instrumentenfarben, sondern der Rhythmus ist gefragt“ ist missverständlich, besser „Nicht vermutete Klangfarben …“. Der Datensatz ist ohnehin wegen S-5 auf `nachbessern`. |
| H-9 | `scales.l2.major.apply`, Hinweis 2 | Strategiehinweis mit „Stufe 1“, siehe Abschnitt 2. |
| H-10 | `scales.l2.major.foundation` (en-US) | Die Antwortbezeichnung „Semitone steps“ steht in en-US neben „half steps“ in den Hinweisen. Fachlich richtig, sprachlich uneinheitlich. |

Die Rhythmusbilder in `aural.l2.rhythm-detail` zeigen im 4/4 eine punktierte Viertel ab Zählzeit 2 (Viertel – punktierte Viertel – Achtel – Viertel). Das entspricht der in K2 belegten und in `auditBarMiddle` hinterlegten Regel. Kein Befund.

## 5. Klang

`pnpm content:sound-pack --level 2` in Chromium am aktuellen Prüfwert. 1.206 Aufnahmen, davon 754 zu 155 Datensätzen im Umfang. Alle Prüfwerte der Aufnahmen stimmen mit dem Bogen überein.

| Ergebnis | Aufnahmen im Umfang |
| --- | ---: |
| ok | 574 |
| nicht prüfbar | 140 |
| einsatz-fehlt | 29 (32 Einsätze) |
| nachklang | 11 |

- **nicht prüfbar:** Bei gleichzeitig klingenden Akkordtönen gibt es keine einzeln messbare Tonhöhe (Dreiklangkarten, Hörakkorde, eine Geschichtskarte). Das ist eine Grenze der Messung, kein Befund.
- **einsatz-fehlt:** Gemeldet sind gleiche Tonwiederholungen (G4 in den Rhythmusmodellen) und anders als in Stufe 1 auch Tonleiterschritte (zum Beispiel F4 nach E4 in der Durtonleiter). Alle 32 fehlenden Einsätze habe ich unabhängig nachgemessen. 60 ms nach dem erwarteten Zeitpunkt zeigt eine eigene Tonhöhenmessung (`pitchy`, 4.096 Samples) in allen 32 Fällen genau die erwartete Tonhöhe mit Clarity 1,00. Der Effektivpegel steigt am erwarteten Einsatz um 13 bis 78 %. Die Töne erklingen also; der Einsatzdetektor erkennt den Anstieg bei gebundenem Nachklang des vorigen Tons nicht. Kein Befund.
- **nachklang:** Höchstens 5,1 ms über dem Grenzwert in notierten Pausen und höchstens 1,1 ms in der A/B-Trennpause. Das ist dieselbe Klasse wie in Stufe 1 (dort bis 9,5 ms). Kein Befund.
- Ein Höreindruck ist in dieser Umgebung nicht möglich. Die Bewertung beruht auf den Messungen.

## 6. Zuordnung

Lektionen übernehmen die Befunde ihres Übungssatzes und ihrer Einführungskarten. Artikel teilen die Textschlüssel ihrer Karten.

| Befund | Datensätze mit `nachbessern` |
| --- | --- |
| C-1 | `chords.l2.inversions.apply.exercises`, Lektion `chords.l2.inversions.apply` |
| C-2, C-3 | `chords.l2.qualities.foundation.exercises`, Lektion `chords.l2.qualities.foundation` |
| C-4 | `chords.l2.inversions.article`, `chords.l2.inversions.card-major-degrees`, `chords.l2.qualities.article`, `chords.l2.qualities.card-four` und die Lektionen mit diesen Karten |
| S-1, S-2 | `scales.l2.major.article`, `scales.l2.major.card-letters`, `scales.l2.major.card-tonic` und die Lektionen mit diesen Karten |
| S-3 | `scales.l2.key-reading.article`, `scales.l2.key-reading.card-scope`, Lektion `scales.l2.key-reading.lesson` |
| S-4 | `scales.l2.major.practice.exercises`, `scales.l2.minor.foundation/.practice/.apply.exercises` und ihre Lektionen |
| S-5 | `scales.l2.keys.article`, `.card-fifths`, `.card-nearby`, `scales.l2.keys.practice.exercises`; `aural.l2.melody.article`, `.card-major-sound`; `aural.l2.rhythm-detail.article`, `.card-silence`; `history.l2.jazz-pop-sources.foundation.exercises`, `.apply.exercises` und die zugehörigen Lektionen |
| A-1 | `aural.l2.triads.foundation/.practice/.apply.exercises` und ihre Lektionen |
| G-1, G-2 | `history.l2.jazz-pop-sources.apply.exercises`, Lektion `history.l2.jazz-pop-sources.apply` |
| G-3 | `history.l2.jazz-pop-sources.article`, `.card-communities`, `.card-record-business` und die Lektionen mit diesen Karten |

Die genaue Zuordnung je Zeile mit den Befundnummern steht in den Bemerkungen des Prüfbogens und damit in `release-log.json`. Ebenen, Bereiche, Einheiten und Fähigkeiten haben keine eigenen Befunde und sind bestanden.

## 7. Grenzen

- Das Orakel und die Auszugsskripte waren einmalige Werkzeuge außerhalb des Repositorys. Wiederholbar ist der Durchgang über die Prüfmappe (`pnpm content:review-pack --level 2`, `pnpm content:sound-pack --level 2`) und diesen Bericht.
- Die historischen Sachaussagen der Karten (Jazzanfänge, Migration, Epochenmerkmale) habe ich gegen mein Fachwissen gelesen. Ein Primärliteraturabgleich fand in diesem Durchgang nicht statt. Die Texte formulieren durchgehend vorsichtig und kennzeichnen ihre Dossiers als fiktiv.
- Der Klang wurde gemessen, nicht gehört.
- Die Notenbilder wurden stichprobenweise angesehen (Abschnitt 1), nicht alle 64 Seeds jeder Seite.

## 8. Nacharbeit

Die Befunde C-1 bis G-3 sowie H-5 und H-8 sind in K4 behoben (11.12.2026). Siehe [PR-Beschreibung](../../k4-pr-beschreibung.md) und [Prüfwertdiff](../../k4-pruefwertdiff.md). Die 57 geänderten Zeilen stehen auf Version 38 und `entwurf`. Sie brauchen einen neuen Erstdurchgang.

Der neue Erstdurchgang der 49 Stufe-2-Zeilen aus K4 steht in [k4-nacharbeit.md](k4-nacharbeit.md): 40 sind bestanden, 9 sind `nachbessern`. Dabei sind drei Befunde aufgefallen, die dieser Durchgang übersehen hatte: E-1 (Kleinschreibung des Akkordnamens am Satzanfang), E-2 (deutscher Hinweis zur Quinte aufwärts) und E-3 (Hinweis 2 verrät Terz und Quinte). Sie betreffen auch die Zeilen `chords.l2.qualities.apply.exercises`, `chords.l2.inversions.practice.exercises` und die Lektion `chords.l2.inversions.practice`, die noch auf `in_pruefung` stehen.
