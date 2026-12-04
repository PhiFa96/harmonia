# M5-Fachprüfung Stufe 1 – Erstdurchgang, Bereich Geschichte

- **Bereich:** geschichte
- **Einheiten:** `history.l1.overview`, `history.l1.sources` (40 Datensätze)
- **Datum:** 2026-12-04
- **Prüfbereiche:** fachlich, sprache-de, sprache-en-us, sprache-en-gb (Notation und Klang nicht bewertet)
- **Grundlage:** kompakte Prüftexte `m5s1d/history.l1.*.txt`, Original-HTML der Prüfmappe, Katalog (`packages/content/src/authoring.ts`), `packages/exercises/src/feedback.ts`, i18n-Nachrichten und Glossar, Vorprüfung `docs/quality/fachpruefung-stufe-1/history.md`, `graph-stufe-1.md`, `docs/plan/fachpruefung-stufe-1.md`

## Verwendete Mittel

| Kürzel | Mittel |
|---|---|
| M1 | Eigene Rechnung: Einsatzzeiten aller 16 Hörfragen der Prüfmappe ausgewertet (gemeinsamer Einsatz ja/nein) und mit der Engine-Lösung verglichen (16/16 übereinstimmend); eigene Epochen-Rangtabelle (MA < Ren < Barock < Klassik < Romantik < seit 1900) gegen alle ORDER-Lösungen. |
| M2 | Engine: `generateExercise`, `expectedAnswer`, `exerciseHints`/`hintText`, `lessonReviewItem` mit 64 Seeds je Spezifikation (12 Spezifikationen). Ergebnis: 0 Ordnungsfehler, 0 Fehlerwiederholungen mit gleicher Antwort, 0 Hinweis-2-Verrat bei Hörfragen, MC-Antworten über alle Begriffe verteilt. Skript: Scratchpad `gs/check.ts`. |
| M3 | Codelektüre der Textvorlagen (`question_ORDER`, `orderExplanation`, `order_periods_*`, `listeningExplanation_observation`) in de/en-us/en-gb und `feedback.ts` Z. 1186–1194. |
| L1 | Clark u. a., *Understanding Music: Past and Present* (offenes Lehrbuch, LibreTexts, CC BY-SA): Kap. 2.1 (Mittelalter, Kapitelkopf 800–1400, im Text 450–1450), Kap. 4.1 (Barock etwa 1600–1750), Kap. 6.1 (Romantik ab etwa 1800 aus der Literatur), Kap. 7 („1900 to today“). https://human.libretexts.org/Bookshelves/Music/Music_Appreciation/Understanding_Music_-_Past_and_Present_(Clark_et_al.) |
| L2 | Kuznetsova, *Music Appreciation II* (LibreTexts): 7.01 Chamber Music (Streichquartett = zwei Violinen, Viola, Violoncello) und 13.01 Overview of the Classical Era (Klassik 1730–1820; Streichquartett als Gattung neben Sonate, Sinfonie, Konzert). https://human.libretexts.org/Bookshelves/Music/Music_Appreciation/Music_Appreciation_II_(Kuznetsova) |
| L3 | Sekundärbeleg en.wikipedia (API-Einleitungen): „Baroque music“ (etwa 1600–1750), „Classical period (music)“ (etwa 1750–1820), „Renaissance music“ (15./16. Jh.), „Romantic music“ (19. Jh.), „String quartet“ (Komposition oder Ensemble). „Medieval music“ und de-Artikel wegen Rate-Limit nicht abrufbar. |
| L4 | Sprache: Cambridge Dictionary, English Grammar Today „Since“ und „Nouns: countable and uncountable“; Duden, Rechtschreibregeln „Anführungszeichen“ (D 5 ff., § 79). |
| L5 | `docs/plan/notation-audio-eingabe.md` Z. 182–199 (Klavier-Sampler auf Basis Salamander Grand Piano). |

## Ergebnis je Datensatz

34 bestanden, 6 nachbessern.

| kind | id | v | Ergebnis | Kurzbefund |
|---|---|---|---|---|
| skills | `history.context` | 2 | bestanden | Titel DE/US/GB korrekt; Voraussetzung source-types plausibel; Ort/Zeit/Anlass entspricht den Karten der Lektion context. |
| skills | `history.european-timeline` | 3 | bestanden | Titel korrekt; Voraussetzung jetzt history.context (G4 der Vorprüfung erledigt). Sechs Epochen = ORDER-/MC-Fakten. |
| skills | `history.genre-function` | 3 | bestanden | Titel nennt Gattung, Besetzung, Funktion (Anlass bleibt in context, wie empfohlen). Übersetzung „performing forces“ korrekt. |
| units | `history.l1.overview` | 3 | bestanden | Einheitstitel korrekt; Lektionsfolge Epochen → Gattung/Besetzung → Beobachtung schlüssig. Fehler liegen in Kind-Datensätzen. |
| knowledgeArticles | `history.l1.overview.article` | 12 | nachbessern | Wortgleich mit den neun Karten; übernimmt deren EN-Grammatikfehler (card-coexistence-Titel, card-evidence, card-forces). |
| knowledgeCards | `history.l1.overview.card-boundaries` | 11 | bestanden | 500–1400/1400–1600/1600–1750/1750–1820/„überwiegend 19. Jh.“ liegen in der Streuung der Literatur; Überlappung Klassik/Romantik genannt. |
| knowledgeCards | `history.l1.overview.card-coexistence` | 11 | nachbessern | DE korrekt; EN-Titel grammatisch falsch („coexist since“). Fachlich: 20./21. Jh. ohne Einheitsstil, Clark Kap. 7 „1900 to today“. |
| knowledgeCards | `history.l1.overview.card-evidence` | 12 | nachbessern | Begriff „Herkunftsangabe“/„source label“ (Vorbefund behoben) passt; EN-Satzanfang ohne Artikel. |
| knowledgeCards | `history.l1.overview.card-forces` | 11 | nachbessern | DE korrekt (2 Vl, Va, Vc); EN Kongruenzfehler „forces describes“. Streichquartett: kein Fehler, Doppelbedeutung erwähnen. |
| knowledgeCards | `history.l1.overview.card-genre` | 11 | bestanden | Oper „überwiegend gesungen + Bühnenhandlung“ (Vorbefund behoben), Sinfonie „typischerweise mehrsätzig, Orchester“ korrekt; „Vier Noten“ statt „Töne“ korrekt (3 Tonhöhen). |
| knowledgeCards | `history.l1.overview.card-hear` | 11 | bestanden | Aussagen auf Einsätze bezogen (Vorbefund behoben); Beispiele E4 r A4 bzw. (E4 B4) r A4 passen zu den Bildtexten. |
| knowledgeCards | `history.l1.overview.card-purpose` | 12 | bestanden | Anlass = Ereignis, Funktion = Zweck; Trennung korrekt (Merriam-Unterscheidung laut Vorprüfung). |
| knowledgeCards | `history.l1.overview.card-sequence` | 11 | bestanden | Folge MA–Renaissance–Barock–Klassik–Romantik–seit 1900 übereinstimmend in Clark u. a. und Wikipedia; Eurozentrik-Vorbehalt vorhanden. |
| knowledgeCards | `history.l1.overview.card-uncertain` | 11 | bestanden | Ungewissheit als korrekte Beschreibung, Modell ohne behauptete Herkunft; (F4 B4) r A4 = gemeinsamer Einsatz. |
| lessons | `history.l1.overview.genre` | 12 | bestanden | Titel DE/EN korrekt; drei Karten passend. Streichquartett-Zweifel: kein Fehler (siehe card-forces). |
| exerciseSets | `history.l1.overview.genre.exercises` | 11 | bestanden | 64 Seeds je Spezifikation: MC 4 Antworten gleichmäßig, MATCH 24 Zuordnungen, Fehlerwiederholung stets mit neuer Antwort. Definitionen eindeutig; Streichquartett nur als Frage „wer wirkt mit“ → Besetzung, kein Fehler. |
| lessons | `history.l1.overview.observation` | 12 | bestanden | Titel korrekt; Karten card-hear/-evidence/-uncertain schlüssig. Fehler im Übungssatz und in card-evidence. |
| exerciseSets | `history.l1.overview.observation.exercises` | 11 | nachbessern | Lösungen stimmen (16/16 Seeds aus Einsätzen nachgerechnet, 64 Seeds Engine), Hinweis 2 verrät nichts; Vorlage der Hörerklärung ohne Anführungszeichen. |
| lessons | `history.l1.overview.periods` | 11 | bestanden | Titel und drei Karten fachlich korrekt (Fehler nur EN-Titel card-coexistence). |
| exerciseSets | `history.l1.overview.periods.exercises` | 11 | nachbessern | Spannen/Reihenfolge korrekt (64 Seeds, 0 Ordnungsfehler); ORDER-Text grammatisch zerbrochen (Vorlage + Satz). |
| units | `history.l1.sources` | 3 | bestanden | Einheitstitel korrekt; Folge Klangerzeuger → Dokumente → Kontext schlüssig. |
| knowledgeArticles | `history.l1.sources.article` | 12 | bestanden | Wortgleich mit den neun Karten; keine Fehler, Hinweise siehe Karten (Sampler, Notentext, Aufnahme, Ort). |
| knowledgeCards | `history.l1.sources.card-dates` | 11 | bestanden | Komposition/Aufführung/Aufnahme getrennt datiert; „2026“ als fiktiver Termin gekennzeichnet. |
| knowledgeCards | `history.l1.sources.card-medium` | 11 | bestanden | Aufnahme = Wiedergabemedium korrekt. Sampler-Zweifel kein Fehler; Präzisierung empfohlen. |
| knowledgeCards | `history.l1.sources.card-mixture` | 11 | bestanden | Stimme + Instrument + Medium sauber getrennt; Chor als mehrere Singende korrekt. |
| knowledgeCards | `history.l1.sources.card-notation-source` | 11 | bestanden | Notentext klingt nicht selbst, Aufführung trifft Entscheidungen: korrekt. Zweifel „nachträgliche Niederschrift“: kein Fehler, Hinweis. |
| knowledgeCards | `history.l1.sources.card-occasion-author` | 12 | bestanden | Anlass/Urheberschaft korrekt getrennt; EN-Satzanfänge jetzt großgeschrieben (Vorbefund behoben); „Benefizkonzert“ fiktiv gekennzeichnet. |
| knowledgeCards | `history.l1.sources.card-place` | 11 | bestanden | Fiktive Ortsangabe „Stadtsaal“ klar gekennzeichnet; Ort-Zweifel kein Fehler, Hinweis auf Asymmetrie. |
| knowledgeCards | `history.l1.sources.card-producer` | 11 | bestanden | Stimmlippen (vocal folds), Saite/Membran/Luftsäule als Beispiele, Elektronik: korrekt; nicht ausschließende Kategorien ausdrücklich genannt. |
| knowledgeCards | `history.l1.sources.card-recorded-source` | 11 | bestanden | Text nennt Schnitt/Bearbeitung; Titel-Zweifel kein Fehler, „meist“ empfohlen. |
| knowledgeCards | `history.l1.sources.card-word-source` | 11 | bestanden | Bericht/Programmzettel korrekt; US program/labeled, GB programme/labelled korrekt; fiktives Programm gekennzeichnet. |
| lessons | `history.l1.sources.context` | 12 | bestanden | Titel korrekt; Ort-Zweifel kein Fehler (siehe card-place). |
| exerciseSets | `history.l1.sources.context.exercises` | 11 | bestanden | 64 Seeds je Spezifikation, Fehlerwiederholung stets mit neuer Antwort; Definitionen eindeutig. |
| lessons | `history.l1.sources.documents` | 11 | bestanden | Titel korrekt; Zweifel Notentext/Aufnahme: kein Fehler (Hinweise an den Karten). |
| exerciseSets | `history.l1.sources.documents.exercises` | 11 | bestanden | 64 Seeds: vier Definitionen trennscharf, Fehlerwiederholung stets neue Antwort; US program / GB programme korrekt. |
| lessons | `history.l1.sources.sound` | 11 | bestanden | Titel korrekt. Zweifel „Erzeugung und Medium in einer Begriffsgruppe“: kein Fehler, die Fähigkeit verlangt genau diese Unterscheidung. |
| exerciseSets | `history.l1.sources.sound.exercises` | 11 | bestanden | 64 Seeds je Spezifikation; Definitionen disjunkt (erzeugen vs. „gespeicherter Klang wird wiedergegeben“), keine mehrdeutige Lösung; Fehlerwiederholung stets neue Antwort. |
| skills | `history.listening-observation` | 3 | bestanden | G6 zutreffend, kein Fehler: Kante → source-types ist über context implizit (context ← source-types), unschädlich als sichtbare Voraussetzung. |
| skills | `history.sound-source` | 3 | bestanden | Titel „Klangerzeuger … von der Aufnahme als Wiedergabemedium unterscheiden“ trennt Erzeugung/Wiedergabe sauber; EN „Tell … from …“ idiomatisch. Wurzel, keine Voraussetzung. |
| skills | `history.source-types` | 3 | bestanden | Titel nennt alle vier Quellenarten; US programs/recognize, GB programmes/recognise korrekt. G6 betrifft die Nachfolgerkante zu listening-observation: kein Fehler. |

## Befunde im Detail

### B1 – ORDER-Text der Epochenfolge grammatisch zerbrochen (`history.l1.overview.periods.exercises`, fehler, alle drei Sprachen)

Frage, Hinweis 3 und Erklärung lauten in jedem Seed z. B. „Bringe alle Angaben in die Reihenfolge Ordne die Epochen von früher nach später.. Ordne nach der üblichen groben europäischen Epochenfolge; …“ und „Die richtige Reihenfolge Ordne die Epochen von früher nach später. lautet: Renaissance → Romantik → Musik seit 1900.“ EN entsprechend („Put all the items in order Order the periods from earlier to later..“).
Ursache (M3): `exercise.question_ORDER` = „Bringe alle Angaben in die Reihenfolge {{direction}}. {{rule}}“ und `orderExplanation` erwarten eine Wendung, wie sie bei `order_pitches_*` („von tief zu hoch“) und `order_noteValues_*` vorliegt; `order_periods_ascending/_descending` (de.ts Z. 1448 f., en-us.ts Z. 1414 f.) sind dagegen ganze Sätze. Korrektur: „von früher nach später“/„von später nach früher“ bzw. „from earlier to later“/„from later to earlier“. Fachlich ist die Aufgabe korrekt: 64 Seeds, alle Lösungen aufsteigend nach M1-Rangtabelle, 19 verschiedene Dreierfolgen, Fehlerwiederholung stets mit anderer Folge.

### B2 – Hörerklärung ohne Anführungszeichen (`history.l1.overview.observation.exercises`, fehler, alle drei Sprachen)

Hinweis 3 und Erklärung: „Mindestens zwei Töne beginnen zugleich ist im Klangbeispiel überprüfbar.“ / „At least two notes begin together can be checked …“. Die Antwortaussage ist ein vollständiger Satz und wird ohne Kennzeichnung als Subjekt eingebettet; der Satz hat damit zwei finite Verben. Angeführte Äußerungen stehen in Anführungszeichen (L4 Duden § 79). Ursache: Vorlage `listeningExplanation_observation` („{{answer}} ist …“). Vorschlag: „Die Aussage „{{answer}}“ ist im Klangbeispiel überprüfbar.“ Fachlich ist die Aufgabe korrekt (M1 16/16, M2 64 Seeds; Hinweis 2 ist allgemein und verrät die Lösung nicht; Distraktoren „sicher 1750“/„sicher in einer Kirche“ sind korrekt als unbelegt).

### B3 – EN-Kongruenzfehler in `card-forces` (und Artikel)

„The performing forces describes participating voices and instruments.“ – Plural-Subjekt mit Singularverb. Vorschlag: „Performing forces are the voices and instruments taking part.“ DE fachlich korrekt (Streichquartett 2 Vl, Va, Vc: L2 7.01, L3).

### B4 – EN-Artikel fehlt in `card-evidence` (und Artikel)

„Source label may give place, date or authorship.“ – zählbares Substantiv im Singular ohne Determinativ (L4 Cambridge). Vorschlag: „A source label may give …“. Die Umstellung von „Quellenangabe“ auf „Herkunftsangabe/source label“ aus der Vorprüfung ist umgesetzt.

### B5 – EN-Tempusfehler im Titel `card-coexistence` (und Artikel)

„Many styles coexist since 1900“ – mit „since“ und bis heute andauerndem Zustand steht im Englischen das present perfect (L4 Cambridge „Since“). Vorschlag: „Many styles have coexisted since 1900“. Inhalt fachlich korrekt (L1 Kap. 7 „1900 to today“; kein Einheitsstil).

### B6 – Artikel `history.l1.overview.article`

Wortgleich mit den neun Karten (Prüftext verweist je Abschnitt auf dieselben Texte) und übernimmt B3–B5; Korrektur gemeinsam mit den Karten.

### Epochengrenzen (card-boundaries, card-sequence, periods.exercises) – bestanden

| Epoche | Harmonia | L1 Clark u. a. | L2/L3 | Urteil |
|---|---|---|---|---|
| Mittelalter | etwa 500–1400 | Kapitelkopf 800–1400, Text 450–1450 | Vorprüfung W1 (Wikipedia „c. 500–1400“) | innerhalb der Streuung, „etwa“ und Regionsvorbehalt genannt |
| Renaissance | 1400–1600 | Kap. 3 (Zeitleiste 1440–1603) | L3: 15. und 16. Jh. | übereinstimmend |
| Barock | 1600–1750 | etwa 1600–1750 | L3: etwa 1600–1750 | übereinstimmend |
| Klassik | etwa 1750–1820 | Haydn/Mozart/Beethoven | L2: 1730–1820; L3: 1750–1820 | anerkannte Konvention; DE „Wiener Klassik“ enger (Hinweis) |
| Romantik | überwiegend 19. Jh. („ungefähr 1800–1900“) | ab etwa 1800 | L3: 19. Jh. | übereinstimmend; Überlappung mit Klassik ausgewiesen |
| Musik seit 1900 | 20./21. Jh., kein Einheitsstil | Kap. 7 „1900 to today“ | – | übereinstimmend |

Die Reihenfolge ist in allen Quellen identisch; die Engine-Lösungen folgen ihr ausnahmslos (M1/M2).

### Gattung/Funktion/Besetzung/Anlass, Quellenkritik – bestanden

Definitionen Gattung (Art von Werk; Oper überwiegend gesungen mit Bühnenhandlung; Sinfonie typischerweise mehrsätzig, Orchester), Besetzung (Mitwirkende), Anlass (konkretes Ereignis) und Funktion (Zweck) sind trennscharf; MC und MATCH haben je Seed genau eine Lösung (M2). Beobachtung/Herkunftsangabe/Schlussfolgerung/Ungewissheit sind korrekt unterschieden; Klangähnlichkeit oder ungeprüfte Beschriftung begründen keine Gewissheit. Fiktive Angaben („Fiktives Programm“, „Stadtsaal“, „2026“, „Benefizkonzert“) sind in DE/US/GB jedes Mal als fiktiv bezeichnet; keine realen Namen, Werke, Orte oder Daten werden als Tatsache behauptet. Alle Klangbeispiele tragen „Eigenes Klavier-Lehrmodell“; Hörfragen und Karten sagen ausdrücklich „keine historische Aufnahme“.

### Hinweise ohne Fehler (Auswahl)

- `card-forces`: Doppelbedeutung „Streichquartett“ (Besetzung und Gattung, L2 7.01 + 13.01, L3) erwähnen; Orchester präziser als größeres Ensemble mit mehrfach besetzten Streicherstimmen.
- `card-medium`: Klangbeispiele sind per Software abgespielte gespeicherte Klaviertöne (L5); ein Satz dazu wäre ehrlich und lehrreich.
- `card-notation-source`, `documents.exercises`: „legt fest“ deckt Transkriptionen nicht ab; „hält … fest“ vorschlagen.
- `card-recorded-source`: Titel „dokumentiert meist eine Darbietung“.
- `card-place`, `context.exercises`: Ort auf Ereignis allgemein erweitern (Asymmetrie zur Zeitkarte); EN „The place/time asks …“ personifiziert.
- `card-purpose`: „deshalb“ logisch unpassend; `card-sequence` EN „cannot be dated from it“ unklar.
- EN-Glossarbegriffe kleingeschrieben am Zeilenanfang von Hinweis 3/Erklärung („genre: The question is …“, „music since 1900: …“) und „music since 1900“ neben großgeschriebenen Epochennamen – systemisch, Hinweis.

## Registerzweifel

| Zweifel | Datensätze | Urteil | Begründung |
|---|---|---|---|
| G6 „Direkte Kanten, die bereits über andere Pfade erreicht werden können“ | `history.listening-observation`, `history.source-types` | kein Fehler | Zutreffend beobachtet: listening-observation ← source-types ist über listening-observation ← context ← source-types implizit. Fachlich unschädlich; als sichtbare Voraussetzung dokumentieren oder entfernen. |
| „Streichquartett erscheint allein als Besetzung; Gebrauch als Gattungsbezeichnung steht zur Prüfung“ | `history.l1.overview.genre`, `card-forces`, `genre.exercises` | kein Fehler (Hinweis) | Das Wort bezeichnet Ensemble und Gattung (L2 7.01/13.01, L3). Die Inhalte verwenden es nur in der Frage „wer wirkt mit“, wo „Besetzung“ richtig ist, und sagen nirgends, es sei keine Gattung („nicht automatisch eine Gattung“). Ergänzung der Doppelbedeutung empfohlen. |
| „Offen sind Formulierungen zu Aufnahmequellen, Orts- und Zeitangaben, Klavier-Sampler und Besetzungsbeispiel“ | `card-forces`, `sources.sound`, `card-medium`, `card-recorded-source`, `card-place` | kein Fehler (je Teil Hinweis) | Aufnahmequellen: Text nennt Schnitt/Bearbeitung; Ort/Zeit: Zeit korrekt dreigeteilt, Ort enger (Hinweis); Sampler: Aussage nicht falsch, aber unvollständig (L5); Besetzungsbeispiel: siehe Streichquartett. |
| „Aufgaben stellen Erzeugung und Wiedergabemedium in eine Begriffsgruppe“ | `sources.sound`, `sound.exercises` | kein Fehler | Die Fähigkeit lautet ausdrücklich „Klangerzeuger … von der Aufnahme als Wiedergabemedium unterscheiden“; die vier Definitionen sind disjunkt (erzeugen vs. „gespeicherter Klang wird wiedergegeben“), M2 findet in 64 Seeds keine mehrdeutige Lösung. |
| „Beschreibung der eigenen Klavier-Lehrmodelle lässt die Wiedergabe über Sampler offen“ | `card-medium` | kein Fehler (Hinweis) | „Eigens erstellte Klavier-Lehrmodelle, keine historischen Darbietungen“ ist wahr; die Sampler-Wiedergabe (L5) wird nicht erwähnt. Präzisierung empfohlen. |
| „Formulierung zu Notentexten kann nachträgliche Niederschriften ausschließen“ | `sources.documents`, `card-notation-source` | kein Fehler (Hinweis) | Präskriptive Notation ist die Standardbedeutung; die Karte verweist für historische Quellen auf Ausgabe/Überlieferung. „Hält … fest“ würde Transkriptionen einschließen. |
| „Titel und Aufgabendefinition zu Aufnahmen können Schnitt und Studioarbeit zu wenig berücksichtigen“ | `sources.documents`, `card-recorded-source` | kein Fehler (Hinweis) | Der Kartentext nennt Bearbeitung und Schnitt; Titel/Definition sind Vereinfachungen, die die Abgrenzung der vier Quellenarten nicht verfälschen. „Meist“ empfohlen. |
| „Ortsangabe wird enger an die Aufführung geknüpft als die Zeitangabe“ | `sources.context`, `card-place`, `context.exercises` | kein Fehler (Hinweis) | Asymmetrie besteht tatsächlich; im fiktiven Beispiel ist der Ort ein Aufführungsort, die Aufgaben sind eindeutig. Verallgemeinerung („Ort eines bestimmten Ereignisses“) empfohlen. |

Bilanz: 8 Zweifel, 0 bestätigt als Fehler, 8 kein Fehler (davon 6 mit Verbesserungshinweis), 0 offen.

## Offene Punkte

- Notenbild und Klang nicht bewertet (Auftrag); die Noten-IDs aller Beispiele passen zu ihren Bildtexten (Pause, gemeinsamer Einsatz, Tonzahl), keine Datenfehler gefunden.
- Wikipedia-Artikel „Medieval music“ sowie de-Artikel „Streichquartett“/„Orchester“ wegen Rate-Limit nicht abrufbar; Mittelalter-Spanne stützt sich auf L1 und die Vorprüfung (W1). Standardliteratur (Grout/Burkholder, Grove, MGG) nicht eingesehen.
- Seeger 1958 (präskriptiv/deskriptiv) und Studioaufnahme-Literatur nur aus der Vorprüfung übernommen, nicht neu gelesen.
- B1/B2 sind Vorlagenfehler; ob andere Bereiche dieselben Vorlagen (ORDER mit Satz-Richtung, `listeningExplanation_observation`) nutzen, wurde hier nicht geprüft.
- Darstellung in der App (Großschreibung, Zeilenumbruch der Hinweise) nicht auf Geräten geprüft.
