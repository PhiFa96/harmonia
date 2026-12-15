# M5 N-S · Stufe 4: eine Fähigkeit je Lektion (Katalog 43)

## Arbeitsschritt

Drittes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)) und zweiter Teil von N-S. Es behebt Befund G-05/A12 für Stufe 4. Bisher trugen in den 13 Einheiten mit drei Lektionen alle drei Lektionen dieselben drei Fähigkeiten, dieselben vier Karten und die Titel „Begriffe verstehen / Beispiele prüfen / Im Zusammenhang anwenden“. Teils passte die Karte auch nicht zur Fähigkeit: „Alt- und Tenorschlüssel“ stand bei s3, obwohl s2 „Alt- und Tenorschlüssel lesen“ heißt.

Grundlage sind Phillips Entscheidungen vom 15.12.2026:
- „eine Fähigkeit je Lektion wie in Stufe 2“;
- „Zielbegriffe eingrenzen“;
- für Einheiten, deren Lektion 1 nur einen Begriff hat: „je einen Begriff ergänzen“.

Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@3357197` (N-S Stufe 3, #220).

`satz.l4.writing` und `aural.l4.choir` hatten schon eine Fähigkeit je Lektion und bleiben unverändert. Die Chor-Einheit liegt seit N-M außerhalb des Prüfumfangs.

## Was ändert sich?

### Engine: vier neue Begriffe

Bei vier Einheiten hat die Fähigkeit von Lektion 1 im Begriffsthema nur einen Begriff, und es gibt keinen passenden anderen Aufgabentyp. Begriffsfragen mit `targets` brauchen aber mindestens zwei Ziele, damit eine Fehlerwiederholung einen anderen Begriff fragen kann. Deshalb bekommt jede dieser Einheiten einen eigenen zweiten Begriff, mit Karte in DE, en-US und en-GB:

| Thema | Art (`kind`) | DE | en-US / en-GB |
|---|---|---|---|
| `sonata` | `secondTheme` | Seitensatz | Second theme group |
| `analysis` | `sequence` | Sequenz | Sequence |
| `orchestration` | `register` | Register | Register |
| `tuning` | `fundamental` | Grundfrequenz | Fundamental |

- Die neuen Arten stehen in `HistoryKind` (`packages/exercises/src/types.ts`) und `HISTORY_FACTS` (`knowledge.ts`). Name und Erklärung liegen in `messages/level-four-exercise.json`.
- Diese vier Themen haben jetzt fünf Begriffe. Eine Begriffsfrage zeigt weiter vier Antwortmöglichkeiten (`options()`), Zuordnen weiter drei Paare.
- Die englische Erklärung zu „Second theme group“ nennt weder „theme“ noch „group“, weil `knowledge-leak.test.ts` verlangt, dass keine Erklärung ihren Begriff verrät.

### Katalog Stufe 4

Die Lektions-IDs bleiben `lesson1/2/3`. Lektion *n* trägt genau s*n*, ebenso ihr Übungssatz und ihre Karten. Jede Karte der Einheit steht in genau einer Lektion. „unv.“ heißt: Der Übungssatz bleibt bis auf die Fähigkeitszuordnung gleich. MC = Begriffsfrage mit Zielbegriffen.

| Einheit | Lektion 1 | Lektion 2 | Lektion 3 |
| --- | --- | --- | --- |
| Mehrstimmige Partitur | Stimmen, Ausrichtung · MC ×8 | Alt-/Tenorschlüssel · Schlüssel lesen ×6, MC Schlüssel/Stimmen ×4 | Systeme · unv. |
| Komplexe Rhythmik | Unterteilung · Mittippen punktiert ×4, punktierte Dauer ×4 | Triole, Synkope · MC ×4, Mittippen Triolen ×6 | Hemiole · unv. |
| Erweiterte Akkorde | None, Alteration · MC ×8 | Septakkord-Umkehrungen · Umkehrungen schreiben ×6, MC Umkehrung/None ×4 | Lage und Verdopplung · unv. |
| Angewandte Harmonik | Zwischendominante · Stufen bestimmen ×8 | Gemeinsamer Akkord · MC gemeinsamer Akkord/Zwischendominante ×4, Stufen ×6 | Neue Tonika, Kadenz · unv. |
| Vierstimmiger Satz | Gemeinsame Töne, Leitton · MC ×8 | Parallelen · Quintparallelen ×6, MC Parallelen/Leitton ×4 | Stimmumfang · unv. |
| Generalbass | Bezifferter Bass · Bezifferung lesen ×8 | Sext-, Quartsextakkord · MC ×4, Bezifferung ×6 | Aussetzung · unv. |
| Sonatenform | Exposition, **neu** Seitensatz · MC ×8 | Durchführung, Reprise · MC ×10 | Coda · unv. |
| Werkanalyse | Motivische Arbeit, **neu** Sequenz · MC ×8 | Phrasengrenze, harmonischer Verlauf · MC ×10 | Analyse belegen · unv. |
| Jazz-Voicings | Terz und Septime · Septakkorde erkennen ×8 | Optionstöne · MC Optionstöne/Terz und Septime ×4, Septakkorde schreiben ×6 | II–V–I, Lead Sheet · unv. |
| Instrumentieren | Tonumfang, **neu** Register · MC ×8 | Verdopplung · MC Verdopplung/Tonumfang/Register ×10 | Transponierende Stimmen, Partiturkontrolle · unv. |
| Stimmungen | Obertonreihe, **neu** Grundfrequenz · MC ×8 | Reine Quinte, gleichstufige Stimmung · MC ×10 | Mitteltönige Stimmung · unv. |
| Gehörbildung | Intervalle, Vierklänge · unv. | Diktat · unv. | Inneres Hören · unv. |
| Werke einordnen | Werk und Kontext · Quellenvergleich ×8 | Edition, Aufnahme · MC ×5, Quellenvergleich ×5 | Unsicherheit · unv. |

Regeln hinter der Tabelle:
- **Zielbegriffe:** Eine Lektion fragt nur Begriffe, deren Karte in dieser oder einer früheren Lektion steht. Hat eine Fähigkeit nur einen Begriff, kommt ein schon eingeführter als zweites Ziel dazu.
- **Zuordnen (`MATCH`) und Begriffsfragen ohne Ziele:** nur dort, wo bis zu dieser Lektion alle Begriffe des Themas eine Karte hatten. In Stufe 4 ist das nur in Lektion 3 der Fall.
- **Lektion 3** bleibt die Synthese über das ganze Thema.
- **Zwei Karten wechseln die Fähigkeit nach Inhalt:**
  - „Alt- und Tenorschlüssel“ geht von s3 zu s2, deren Titel sie nennt.
  - „Leittonführung“ geht von s2 „Leittöne und Parallelen prüfen“ zu s1 „Gemeinsame Töne führen“. Gemeinsamer Ton und Leitton sind beide Führungsregeln; so hat Lektion 1 zwei Begriffe. Lektion 2 fragt den Leitton weiter als Zielbegriff ab.
- **Weitere Karten mit neuer Fähigkeit:** Die Zuordnung folgt jetzt den Fähigkeitstiteln, etwa „Vierklänge hören“ zu s1 „Intervalle und Vierklänge hören“ und „Reprise“ zu s2 „Durchführung und Reprise unterscheiden“. Die vollständige Liste steht in der Prüfwerttabelle.
- **Lektionstitel nach Inhalt** in allen drei Sprachen, als neue Werte der Schlüssel `levelFour.units.<Einheit>.lesson1–3`.

### Prüfungsvorlagen

Drei Verweise der internen Prüfungsvorlagen (`packages/content/src/exam-templates.ts`) zeigten auf Aufgaben, deren Typ sich durch die neue Lektion 1 ändert. Sie verweisen jetzt auf Lektion 2 der jeweiligen Einheit:

| Vorlage | vorher | nachher |
|---|---|---|
| `foundation` | `rhythm.l4.complex.lesson1` #0 (Begriffsfrage) | `rhythm.l4.complex.lesson2` #0 (Begriffsfrage Triole/Synkope) |
| `advanced` | `chords.l4.extensions.lesson1` #4 (Septakkord erkennen) | `chords.l4.extensions.lesson2` #0 (Septakkord-Umkehrung schreiben) |
| `advanced` | `satz.l4.voice-leading.lesson1` #4 (Quintparallelen) | `satz.l4.voice-leading.lesson2` #0 (Quintparallelen) |

Die festgeschriebenen Aufgabenarten in `exam.test.ts` ändern sich damit nur an einer Stelle, von `CHORD_IDENTIFY` zu `CHORD_BUILD`. Alle Bereiche (Theorie/Gehör) bleiben gleich.

### Fachlich nachgerechnet

Eigene Rechnung, keine Literaturprüfung, offen als Selbstprüfung gekennzeichnet:
- **Sequenz:** C–D–E, D–E–F, E–F–G hat die Intervalle große Sekunde und große Sekunde, dann große und kleine Sekunde, dann kleine und große Sekunde. Die Intervalle passen sich der Leiter an; nach der Unterscheidung reale/tonale Sequenz ist das eine tonale Sequenz.
- **Grundfrequenz:** Die Teiltöne über C4 liegen bei 1·f (C4), 2·f (C5), 3·f (G5, Oktave plus Quinte = Duodezime) und 4·f (C6). Das Beispiel zeigt genau diese vier Töne.
- **Seitensatz:** Die Tonartangaben (in Dur häufig die Dominante, in Moll häufig die parallele Durtonart) entsprechen dem verbreiteten Lehrmodell. Sie sind als „häufig“ und „in einem verbreiteten Modell“ formuliert, nicht als Regel.
- **Register:** Der Text beschreibt nur allgemein unterschiedlich klingende Lagen und nennt die Klarinette als Beispiel; Register- und Lagenbezeichnungen einzelner Instrumente sind nicht Teil der Karte.

Der Literaturabgleich folgt in N-L.

### Bewusst offen, Gegenstand von N-D

- **Angewandte Harmonik, Lektion 1:** Sie übt Zwischendominanten bisher nur über die Stufenbestimmung als Vorstufe. Eine Aufgabe, die Zwischendominanten verlangt, fehlt.
- **Wiederholung bei zwei Zielen:** Begriffsfragen mit zwei Zielen wiederholen sich innerhalb einer Lektion.
- **Weitere Einheiten:** Sonate, Analyse, Instrumentieren und Stimmungen üben in den Lektionen 1–2 nur Begriffe.

## Prüfwerte

99 Datensätze haben einen neuen Prüfwert, alle in Stufe 4, alle mit Version 43 und `entwurf`:
- 39 Lektionen und 39 Übungssätze;
- 13 Karten mit neuer Fähigkeit und 4 neue Karten;
- 4 Artikel mit neuen Abschnitten.

Für Stufe 4 gibt es noch keine Prüfeinträge; nichts fällt zurück. Außerhalb von Stufe 4 ist kein Prüfwert geändert. Die Liste hat dasselbe Skript wie bei N-M und N-S Stufe 3 erzeugt.

## Neustart aktiver Durchgänge

Alle 39 Lektionen der Stufe 4 haben neue Versionen, Fähigkeiten und zum Teil neue Mischpläne. Aktive Durchgänge müssen neu starten. Bestandene Lektionen bleiben bestanden.

## Wie wurde es geprüft?

- **Prüfungen:** `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:deno`, `check:knowledge:v2`, `check:tutor:catalogue` und `check:tutor:catalogue-v2`.
- **Weitere:** `pnpm typecheck`, `pnpm lint` (8 GB) und Prettier.
- **Vitest:** content 1.730, exercises 767, i18n 594 Tests.
- **Werkzeugtests (`pnpm test:tools`):** alle bestanden, mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium` wie bei N-S Stufe 3.
- **Neue Tests:**
  - `packages/content/src/m5-n-s4.test.ts`: Lektion *n* ↔ s*n* in allen 13 Einheiten, eigene Karten je Lektion, jede Karte in genau einer Lektion und im Artikel, Mischplan für alle 39 Lektionen. Zielbegriffe stammen nur aus eingeführten Karten; Zuordnen und Begriffsfragen ohne Ziele kommen erst, wenn alle Begriffe des Themas eingeführt sind. Über 64 Seeds fragen Begriffsaufgaben mit `targets` nur ihre Zielbegriffe, und zwar alle, also auch die vier neuen.
  - `packages/i18n/src/m5-n-s4-texts.test.ts`: drei verschiedene inhaltliche Titel je Einheit in DE, en-US und en-GB; die vier neuen Begriffe haben Namen und eine eigene Erklärung in allen drei Sprachen.
- **Gegenprobe:** Gegen `main@3357197` schlagen 18 von 28 Strukturtests und 6 von 7 Texttests fehl.
- **Angepasste Erwartungen:**
  - Karten 402 → 406, Beispiele 465 → 469.
  - Wissensabschnitte je Sprache 380 → 384, gesamt 1.140 → 1.152, davon Stufe 4: 156 → 168.
  - `knowledge-leak.test.ts`: 116 → 120 Begriffe in den Themen der Stufen 3–5.
  - `level-four-complete.test.ts` prüft Lektion *n* ↔ s*n* und fünf Karten in den vier Einheiten mit neuem Begriff.
  - Der Test zu `targets` in `m5-n-s3.test.ts` erlaubt jetzt Lektionen 1–2 der Stufen 3 und 4.
  - Die Prüfungsvorlagen sind wie oben beschrieben angepasst.
  - Der Tutor-Katalog v2 ist neu erzeugt; einige simulierte Fälle zu Stufe-4-Lektionen haben dadurch andere Ausgangsaufgaben.
- **App-Tests vollständig** (`apps/mobile`, `jest --runInBand`, 4 GB): 109 Suiten mit 862 Tests, davon war einer rot. `learning-path.test.tsx` suchte in Stufe 4 noch den Knopf „Begriffe verstehen öffnen“. Er sucht jetzt „Gemeinsame Töne und Leitton öffnen“; die Datei läuft danach mit 19/19 grün. Ein vollständiger zweiter Lauf steht aus und wird von der CI übernommen.
- **Wissenssuche:** Lokaler Nachbau von `search_knowledge` auf PostgreSQL 16 mit den Abschnitten von `main` und von diesem Stand. Kein Zielartikel der 66 deutschen und 66 englischen Fragen ändert seinen Rang. Deutsch: 66/66 unter den ersten drei. Englisch: 65/66, unverändert; die Ausnahme bleibt „plagal close“ (Stufe 3, Rang 4).

## Nächster Schritt

N-S ist damit abgeschlossen. Es folgen N-D (Anwendungsaufgaben statt wiederholter Begriffsfragen, Zwischendominanten-Aufgabe), N-B/G und N-L.

## Prüfwerttabelle

| Einheit | Lektionen | Übungssätze | Karten mit neuer Fähigkeit | neue Karten | Artikel |
|---|---|---|---|---|---|
| `acoustics.l4.tuning` | 3 | 3 | equal | fundamental | 1 |
| `analysis.l4.score` | 3 | 3 | harmonic | sequence | 1 |
| `aural.l4.preparation` | 3 | 3 | chords, dictation | – | 0 |
| `chords.l4.extensions` | 3 | 3 | altered | – | 0 |
| `forms.l4.sonata` | 3 | 3 | recapitulation | secondtheme | 1 |
| `harmony.l4.applied` | 3 | 3 | – | – | 0 |
| `history.l4.survey` | 3 | 3 | recording | – | 0 |
| `instruments.l4.orchestration` | 3 | 3 | – | register | 1 |
| `jazzpop.l4.voicings` | 3 | 3 | – | – | 0 |
| `notation.l4.multivoice` | 3 | 3 | alignment, clefs | – | 0 |
| `rhythm.l4.complex` | 3 | 3 | syncopation | – | 0 |
| `satz.l4.figured-bass` | 3 | 3 | sixfour | – | 0 |
| `satz.l4.voice-leading` | 3 | 3 | leading, parallels | – | 0 |
| **Summe** | 39 | 39 | 13 | 4 | 4 |

<details><summary>Alle 99 Datensätze</summary>

| Datensatz | Art | Version | Prüfwert vorher | Prüfwert nachher |
|---|---|---|---|---|
| `acoustics.l4.tuning.article` | knowledgeArticles | 17 → 43 | `f649b262d280` | `c59780e98861` |
| `acoustics.l4.tuning.card-equal` | knowledgeCards | 17 → 43 | `b7c392e19c5f` | `4f6401227bd1` |
| `acoustics.l4.tuning.card-fundamental` | knowledgeCards | – → 43 | neu | `4a951bac769c` |
| `acoustics.l4.tuning.lesson1` | lessons | 17 → 43 | `90d9dd8db621` | `9dc516a708c2` |
| `acoustics.l4.tuning.lesson1.exercises` | exerciseSets | 17 → 43 | `367df65c3b68` | `040520aac561` |
| `acoustics.l4.tuning.lesson2` | lessons | 17 → 43 | `79b328a3c270` | `2fa2c3a07176` |
| `acoustics.l4.tuning.lesson2.exercises` | exerciseSets | 17 → 43 | `2c3f4df813b7` | `24d4d1f4e40e` |
| `acoustics.l4.tuning.lesson3` | lessons | 17 → 43 | `df6ddae225db` | `4994021df7fd` |
| `acoustics.l4.tuning.lesson3.exercises` | exerciseSets | 17 → 43 | `791dce562464` | `f416d2350bab` |
| `analysis.l4.score.article` | knowledgeArticles | 17 → 43 | `505352056a4f` | `cbe748ba693e` |
| `analysis.l4.score.card-harmonic` | knowledgeCards | 17 → 43 | `0b1c6ee0f30f` | `b383bbb418f2` |
| `analysis.l4.score.card-sequence` | knowledgeCards | – → 43 | neu | `e5599924d301` |
| `analysis.l4.score.lesson1` | lessons | 17 → 43 | `4673e37e8de7` | `a7c285562b5d` |
| `analysis.l4.score.lesson1.exercises` | exerciseSets | 17 → 43 | `7dba7f0ce6c6` | `a111d91798a3` |
| `analysis.l4.score.lesson2` | lessons | 17 → 43 | `95d5f33a57d1` | `43baa5452eaa` |
| `analysis.l4.score.lesson2.exercises` | exerciseSets | 17 → 43 | `10d809fa2ec6` | `586343f24bc3` |
| `analysis.l4.score.lesson3` | lessons | 17 → 43 | `432cdd0a4c48` | `90d321cbeeb8` |
| `analysis.l4.score.lesson3.exercises` | exerciseSets | 17 → 43 | `a2e38f1e95c0` | `470dbba9113a` |
| `aural.l4.preparation.card-chords` | knowledgeCards | 17 → 43 | `d18b1bc24239` | `b4c06664be63` |
| `aural.l4.preparation.card-dictation` | knowledgeCards | 17 → 43 | `6b240f3b5204` | `0834d2ecd8ba` |
| `aural.l4.preparation.lesson1` | lessons | 39 → 43 | `42854fc2bf81` | `dea78df28083` |
| `aural.l4.preparation.lesson1.exercises` | exerciseSets | 39 → 43 | `709b1723f1ea` | `6e92d4c696d2` |
| `aural.l4.preparation.lesson2` | lessons | 37 → 43 | `e2b03f5f9640` | `e20df2bae865` |
| `aural.l4.preparation.lesson2.exercises` | exerciseSets | 16 → 43 | `8d1ad83e1886` | `7c6245b4f374` |
| `aural.l4.preparation.lesson3` | lessons | 41 → 43 | `82677f5f8593` | `684ab8174203` |
| `aural.l4.preparation.lesson3.exercises` | exerciseSets | 41 → 43 | `d453a61fae28` | `48890dfd928a` |
| `chords.l4.extensions.card-altered` | knowledgeCards | 17 → 43 | `62e1be499e25` | `11b9dbced7cb` |
| `chords.l4.extensions.lesson1` | lessons | 39 → 43 | `ce279e66dd0e` | `ca0c602baa14` |
| `chords.l4.extensions.lesson1.exercises` | exerciseSets | 39 → 43 | `b7eed4863eb5` | `fe3ed045a655` |
| `chords.l4.extensions.lesson2` | lessons | 40 → 43 | `50b807dbcb2d` | `a00fa905248f` |
| `chords.l4.extensions.lesson2.exercises` | exerciseSets | 40 → 43 | `a532bded8264` | `710001157dcf` |
| `chords.l4.extensions.lesson3` | lessons | 39 → 43 | `8685bd78656b` | `ed570d456ccc` |
| `chords.l4.extensions.lesson3.exercises` | exerciseSets | 39 → 43 | `7002debc46b1` | `d2c79702e0e4` |
| `forms.l4.sonata.article` | knowledgeArticles | 17 → 43 | `0f112c918301` | `c486bccbc20b` |
| `forms.l4.sonata.card-recapitulation` | knowledgeCards | 17 → 43 | `6f2c5ee8d4eb` | `4b762fb16d0e` |
| `forms.l4.sonata.card-secondtheme` | knowledgeCards | – → 43 | neu | `7b0f00dcd840` |
| `forms.l4.sonata.lesson1` | lessons | 17 → 43 | `65216c7b35a3` | `691932ac91fa` |
| `forms.l4.sonata.lesson1.exercises` | exerciseSets | 17 → 43 | `99a90e1097fa` | `91572bf5cb15` |
| `forms.l4.sonata.lesson2` | lessons | 17 → 43 | `7cb75e573e64` | `8bedafc771d5` |
| `forms.l4.sonata.lesson2.exercises` | exerciseSets | 17 → 43 | `0d6c34772f37` | `2f2c6c99efc2` |
| `forms.l4.sonata.lesson3` | lessons | 17 → 43 | `2e2d99d5f4ea` | `cffcf8ec6eca` |
| `forms.l4.sonata.lesson3.exercises` | exerciseSets | 17 → 43 | `8398d69fffe8` | `228c9c801825` |
| `harmony.l4.applied.lesson1` | lessons | 17 → 43 | `b47e5fee4c38` | `831133296043` |
| `harmony.l4.applied.lesson1.exercises` | exerciseSets | 17 → 43 | `d344ea28f908` | `5ec564741b8f` |
| `harmony.l4.applied.lesson2` | lessons | 17 → 43 | `69381bee297d` | `ee65907ad5a1` |
| `harmony.l4.applied.lesson2.exercises` | exerciseSets | 17 → 43 | `fda469a4c789` | `812ce91becc7` |
| `harmony.l4.applied.lesson3` | lessons | 17 → 43 | `237182ce2f54` | `4edbcd233b89` |
| `harmony.l4.applied.lesson3.exercises` | exerciseSets | 17 → 43 | `63c2da4622ca` | `2d3f8bc605e6` |
| `history.l4.survey.card-recording` | knowledgeCards | 17 → 43 | `e358e36a0aa3` | `704be57a207f` |
| `history.l4.survey.lesson1` | lessons | 17 → 43 | `5fc19d497902` | `3b157c3ab2a9` |
| `history.l4.survey.lesson1.exercises` | exerciseSets | 17 → 43 | `82b6625072a6` | `b9f1bd906b5c` |
| `history.l4.survey.lesson2` | lessons | 38 → 43 | `0a80c1ad0acd` | `6d5790d8acaa` |
| `history.l4.survey.lesson2.exercises` | exerciseSets | 38 → 43 | `6a39e8705cc1` | `c6608a0e4fba` |
| `history.l4.survey.lesson3` | lessons | 38 → 43 | `cd4974d7a3d4` | `3dc4fb95fc70` |
| `history.l4.survey.lesson3.exercises` | exerciseSets | 38 → 43 | `cd954d33356c` | `48089b378e6b` |
| `instruments.l4.orchestration.article` | knowledgeArticles | 17 → 43 | `070f419fc9bb` | `0e33a84a6ab0` |
| `instruments.l4.orchestration.card-register` | knowledgeCards | – → 43 | neu | `622847fe0755` |
| `instruments.l4.orchestration.lesson1` | lessons | 17 → 43 | `ba28825be5c1` | `9b3f9e35232c` |
| `instruments.l4.orchestration.lesson1.exercises` | exerciseSets | 17 → 43 | `fad8024b8716` | `4ee58f13fe93` |
| `instruments.l4.orchestration.lesson2` | lessons | 34 → 43 | `6e97befdbb38` | `2d813c3e1826` |
| `instruments.l4.orchestration.lesson2.exercises` | exerciseSets | 34 → 43 | `3c48b93d5a3b` | `f06ca4649fbb` |
| `instruments.l4.orchestration.lesson3` | lessons | 34 → 43 | `7c5847e4ff84` | `c0364cd4fee7` |
| `instruments.l4.orchestration.lesson3.exercises` | exerciseSets | 34 → 43 | `6db716b02c98` | `9262acfef1fd` |
| `jazzpop.l4.voicings.lesson1` | lessons | 39 → 43 | `4da7d6eaf4fa` | `319bb6c957d2` |
| `jazzpop.l4.voicings.lesson1.exercises` | exerciseSets | 39 → 43 | `a91f510de081` | `44059e996441` |
| `jazzpop.l4.voicings.lesson2` | lessons | 40 → 43 | `a2c50b87b720` | `55d8a0fd2286` |
| `jazzpop.l4.voicings.lesson2.exercises` | exerciseSets | 40 → 43 | `61551cc99598` | `dbf3fd950105` |
| `jazzpop.l4.voicings.lesson3` | lessons | 39 → 43 | `759e6af86f77` | `5e53730844e5` |
| `jazzpop.l4.voicings.lesson3.exercises` | exerciseSets | 39 → 43 | `d7ebe1b44e35` | `6eee981b07f0` |
| `notation.l4.multivoice.card-alignment` | knowledgeCards | 17 → 43 | `f6941be71602` | `f3c269a9d9cb` |
| `notation.l4.multivoice.card-clefs` | knowledgeCards | 17 → 43 | `a4cd972e21c9` | `368b15b29e73` |
| `notation.l4.multivoice.lesson1` | lessons | 34 → 43 | `1f0ef7405bd2` | `34680880d252` |
| `notation.l4.multivoice.lesson1.exercises` | exerciseSets | 34 → 43 | `4e868fb01544` | `fad65e0a5456` |
| `notation.l4.multivoice.lesson2` | lessons | 34 → 43 | `0d599ed56380` | `bb5ea9d09fd3` |
| `notation.l4.multivoice.lesson2.exercises` | exerciseSets | 34 → 43 | `ff5c435cb750` | `1eadcbd6aa4d` |
| `notation.l4.multivoice.lesson3` | lessons | 34 → 43 | `04a1e10cb2ea` | `6ffed0f1a548` |
| `notation.l4.multivoice.lesson3.exercises` | exerciseSets | 34 → 43 | `12fcd36d7e49` | `760a72c47573` |
| `rhythm.l4.complex.card-syncopation` | knowledgeCards | 17 → 43 | `5ff92167567d` | `71ffe25e45fa` |
| `rhythm.l4.complex.lesson1` | lessons | 37 → 43 | `5b73070dfc3f` | `380418598121` |
| `rhythm.l4.complex.lesson1.exercises` | exerciseSets | 17 → 43 | `c5cd2d78fa50` | `cfcefc14b00a` |
| `rhythm.l4.complex.lesson2` | lessons | 37 → 43 | `26b27d42e0a5` | `91d1fd860b85` |
| `rhythm.l4.complex.lesson2.exercises` | exerciseSets | 17 → 43 | `935c7c41a542` | `f0a1d030beef` |
| `rhythm.l4.complex.lesson3` | lessons | 37 → 43 | `5af869da07f3` | `99dcc1d1c55e` |
| `rhythm.l4.complex.lesson3.exercises` | exerciseSets | 17 → 43 | `e6a9691f0cf0` | `a5c5269af10e` |
| `satz.l4.figured-bass.card-sixfour` | knowledgeCards | 17 → 43 | `7ac798ac9282` | `36e1162edf38` |
| `satz.l4.figured-bass.lesson1` | lessons | 34 → 43 | `69bd6087c0ca` | `a87247902842` |
| `satz.l4.figured-bass.lesson1.exercises` | exerciseSets | 34 → 43 | `b45c4e721d0d` | `d0ee889f55b9` |
| `satz.l4.figured-bass.lesson2` | lessons | 34 → 43 | `0432fe89853d` | `08da8055db4b` |
| `satz.l4.figured-bass.lesson2.exercises` | exerciseSets | 34 → 43 | `47b64dc83bc2` | `da76ae71b174` |
| `satz.l4.figured-bass.lesson3` | lessons | 34 → 43 | `d08cea8616ec` | `90a5e916be71` |
| `satz.l4.figured-bass.lesson3.exercises` | exerciseSets | 34 → 43 | `2165b27dbe02` | `52d1f982d587` |
| `satz.l4.voice-leading.card-leading` | knowledgeCards | 17 → 43 | `1cc879325ec1` | `e01c9abb2169` |
| `satz.l4.voice-leading.card-parallels` | knowledgeCards | 17 → 43 | `64e501702d65` | `2a4fda233639` |
| `satz.l4.voice-leading.lesson1` | lessons | 34 → 43 | `66bfa6048f29` | `a04df681195f` |
| `satz.l4.voice-leading.lesson1.exercises` | exerciseSets | 34 → 43 | `bb3531884418` | `60e8e8a81607` |
| `satz.l4.voice-leading.lesson2` | lessons | 34 → 43 | `58098ef5cd8d` | `1244af2a9db7` |
| `satz.l4.voice-leading.lesson2.exercises` | exerciseSets | 34 → 43 | `9411209a8f1e` | `17caa1d18a45` |
| `satz.l4.voice-leading.lesson3` | lessons | 34 → 43 | `139ca55f0de4` | `d99207346043` |
| `satz.l4.voice-leading.lesson3.exercises` | exerciseSets | 34 → 43 | `24546c88ceae` | `58656e7f02df` |

</details>
