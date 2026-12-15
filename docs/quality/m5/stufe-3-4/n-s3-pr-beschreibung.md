# M5 N-S · Stufe 3: eine Fähigkeit je Lektion (Katalog 42)

## Arbeitsschritt

Zweites Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)), erster Teil von N-S. Es behebt Befund G-05/A12 für Stufe 3: Bisher trugen in allen zwölf Einheiten die drei Lektionen dieselben drei Fähigkeiten, dieselben vier Karten und die Titel „Begriffe und Beispiele / Zusammenhänge üben / Wissen anwenden“.

Grundlage sind Phillips Entscheidungen vom 15.12.2026: „eine Fähigkeit je Lektion wie in Stufe 2“ und „Zielbegriffe eingrenzen“. Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@d5d5d6f`.

## Was ändert sich?

### Engine: Zielbegriffe für Begriffsaufgaben

`KNOWLEDGE_MC` hat den neuen optionalen Parameter `targets`. Er grenzt die gefragten Begriffe eines Begriffsthemas ein; die übrigen Begriffe des Themas bleiben Antwortmöglichkeiten.
- **Regeln:** genau ein Thema aus `HISTORY_FACTS`, mindestens zwei verschiedene Begriffe dieses Themas, keine `presentation`. Sonst gibt es einen `RangeError`.
- **Warum mindestens zwei:** Eine Fehlerwiederholung muss einen anderen Begriff fragen können.
- **Mitgezogen:** Zod-Schema (Enum aus `HISTORY_FACTS`) und Rating-Bucket-Schlüssel.
- **Ohne `targets`:** unverändert, einschließlich der Zufallsfolge. Belegt ist das durch den Prüfwertdiff: Außerhalb der Stufe 3 ändert sich kein Prüfwert, obwohl `KNOWLEDGE_MC` in allen Stufen vorkommt.

### Katalog Stufe 3

Die Lektions-IDs bleiben `lesson1/2/3`. Lektion *n* trägt genau die Fähigkeit s*n*, ebenso ihr Übungssatz und ihre Karten. Jede Karte der Einheit steht in genau einer Lektion.

| Einheit | Lektion 1 | Lektion 2 | Lektion 3 |
| --- | --- | --- | --- |
| Modi | Ionisch, Äolisch · MC Ziel ionisch/äolisch ×8 | Dorisch, Mixolydisch · MC Ziel dorisch/mixolydisch ×6, Zuordnen ×4 | **neu** „Grundton zuerst bestimmen“ · unverändert |
| Septakkorde | vier Akkordtypen · unverändert | **neu** „Septakkorde in Terzen schichten“ · unverändert | **neu** „Leitereigene Vierklänge“ · unverändert |
| Funktionen | Tonika, Dominante · Funktionszeichen, Stufen I und V ×8 | Subdominante · unverändert | Stufe und Kontext · unverändert |
| Kadenzen | Ganz-, Plagalschluss · unverändert | Halb-, Trugschluss · unverändert | **neu** „Schluss im Tonartbezug“ · unverändert |
| Modulation | Gemeinsamer Akkord, Gemeinsamer Ton · MC Ziel ×8 | Tonikalisierung · MC Ziel Tonikalisierung/gemeinsamer Akkord ×10 | Neue Tonika · unverändert |
| Diktat | Melodieverlauf · unverändert | Rhythmus · unverändert | Abweichung finden, Diktat kontrollieren · unverändert |
| Phrasen | Motiv, Phrase · MC Ziel ×8 | Vordersatz · MC Ziel Phrase/Vordersatz ×10 | Nachsatz · unverändert |
| Formen | Zweiteilig, Dreiteilig · MC Ziel ×8 | **neu** „Wiederkehr prüfen“ · Wiederkehr A–B–A/A–B–C ×6, MC Ziel ×4 | Rondo, Variation · unverändert |
| Familien | Streicher, Holzbläser · MC Ziel ×8 | Blech, Schlagwerk · MC Ziel ×6, Zuordnen ×4 | **neu** „Wie der Ton entsteht“ · unverändert |
| Partitur | Klingend, Notiert · MC Ziel ×8 | Transposition · MC Ziel Transposition/notiert ×5, Klarinette ×5 | Partiturordnung · unverändert |
| Jazz/Pop | Lead Sheet · Septakkorde erkennen ×8 | II–V–I · MC Ziel II–V–I/Lead Sheet ×5, Septakkorde erkennen ×5 | Backbeat, Loop · unverändert |
| Geschichte | Handschrift, Edition · MC Ziel ×8 | Aufnahmedatum · MC Ziel Aufnahmedatum/Edition ×6, Quellenvergleich ×4 | Mündliche Geschichte · unverändert |

Regeln hinter der Tabelle:
- **Zielbegriffe:** Eine Lektion fragt nur Begriffe, deren Karte in dieser oder einer früheren Lektion steht. Hat eine Fähigkeit nur einen Kernbegriff, kommt ein schon eingeführter Begriff als zweites Ziel dazu.
- **Zuordnen (`MATCH`):** nur dort, wo bis zu dieser Lektion alle vier Begriffe des Themas eine Karte hatten.
- **Lektion 3:** Sie bleibt die Synthese über das ganze Thema. Ihre Übungssätze ändern nur die Fähigkeitszuordnung.
- **Neue Karten:** Sechs Fähigkeiten hatten keine passende Karte. Sie bekommen je eine eigene Karte in DE, en-US und en-GB mit eigenem Notenbeispiel, en-US/en-GB mit Glossarverweisen. Die Artikel der Einheiten erhalten dieselben Abschnitte, wie in den Stufen 2 und 4, wo jede Karte auch Artikelabschnitt ist.
- **Lektionstitel:** nach Inhalt, als neue Werte der bestehenden Schlüssel `levelThree.units.<Einheit>.lesson1–3`.

Fachlich nachgerechnet (eigene Rechnung, keine Literaturprüfung):
- Stammtöne über C/D/G/A ergeben Ionisch/Dorisch/Mixolydisch/Äolisch.
- D–F–A–C ist ein Mollseptakkord: kleine Terz, große Terz, kleine Terz.
- Leitereigene Vierklänge in C-Dur: Imaj7, ii7, iii7, IVmaj7, V7, vi7, viiø7.
- G–C ist in C-Dur V–I und in G-Dur I–IV.
- Die Querflöte ist ein Holzblasinstrument mit Anblaskante, das Saxophon eines mit Rohrblatt.

Der Literaturabgleich folgt in N-L.

### Bewusst offen, Gegenstand von N-D

- **Wiederholung bei zwei Zielen:** Begriffsfragen mit zwei Zielen wiederholen sich innerhalb einer Lektion. `distinctTasks` ist deshalb aus.
- **Jazz/Pop, Lektion 1:** Sie übt Akkordsymbole bisher nur über die Typerkennung am Notenbild. Eine Aufgabe mit Symbolen fehlt.
- **Funktionen, Lektion 1:** Sie hat mit T und D nur zwei Antwortmöglichkeiten.

N-D ersetzt diese Plätze durch Anwendungsaufgaben.

## Prüfwerte

103 Datensätze haben einen neuen Prüfwert, alle in Stufe 3, alle mit Version 42 und `entwurf`:
- 36 Lektionen und 36 Übungssätze;
- 20 Karten mit neuer Fähigkeit und 6 neue Karten;
- 5 Artikel, die neue Abschnitte bekommen.

Für Stufe 3 gibt es noch keine Prüfeinträge; nichts fällt zurück. Außerhalb von Stufe 3 ist kein Prüfwert geändert. Die Liste hat dasselbe Skript wie bei N-M erzeugt.

| Datensatz | Art | Version | Prüfwert vorher | Prüfwert nachher |
|---|---|---|---|---|
| `aural.l3.dictation.lesson1` | lessons | 37 → 42 | `9dca513580ca` | `558468698d86` |
| `aural.l3.dictation.lesson1.exercises` | exerciseSets | 15 → 42 | `07037a2a4946` | `ff7f22e8b875` |
| `aural.l3.dictation.lesson2` | lessons | 37 → 42 | `b21cb27eb18a` | `4fad83c98c47` |
| `aural.l3.dictation.lesson2.exercises` | exerciseSets | 15 → 42 | `16ea343f2bda` | `f0389f0f061f` |
| `aural.l3.dictation.lesson3` | lessons | 41 → 42 | `1a1cd192504a` | `1e041d3148e4` |
| `aural.l3.dictation.lesson3.exercises` | exerciseSets | 41 → 42 | `69cffde72be3` | `146b4427197d` |
| `chords.l3.sevenths.article` | knowledgeArticles | 16 → 42 | `f9f39c3f8f67` | `1e14113e2dd5` |
| `chords.l3.sevenths.card-context` | knowledgeCards | – → 42 | neu | `ce34f461e123` |
| `chords.l3.sevenths.card-dominantseventh` | knowledgeCards | 15 → 42 | `db7f9096ba5a` | `ea00518fee13` |
| `chords.l3.sevenths.card-halfdiminished` | knowledgeCards | 16 → 42 | `760cf3a38fb1` | `68650544586b` |
| `chords.l3.sevenths.card-minorseventh` | knowledgeCards | 15 → 42 | `5124bb4de219` | `ede11e0c0dac` |
| `chords.l3.sevenths.card-stacking` | knowledgeCards | – → 42 | neu | `911819de3b28` |
| `chords.l3.sevenths.lesson1` | lessons | 39 → 42 | `a5e084e4ea04` | `6ef03830ebb8` |
| `chords.l3.sevenths.lesson1.exercises` | exerciseSets | 39 → 42 | `255cff6c5b03` | `413df39b6204` |
| `chords.l3.sevenths.lesson2` | lessons | 40 → 42 | `f2527127804a` | `83b4bbe60e71` |
| `chords.l3.sevenths.lesson2.exercises` | exerciseSets | 40 → 42 | `f02bfb875183` | `2f858913d593` |
| `chords.l3.sevenths.lesson3` | lessons | 40 → 42 | `4dd6870761a7` | `e69b6538e0d0` |
| `chords.l3.sevenths.lesson3.exercises` | exerciseSets | 40 → 42 | `953166197eee` | `55b95cd1ab01` |
| `forms.l3.designs.article` | knowledgeArticles | 16 → 42 | `01cd527db4b9` | `80498978ba03` |
| `forms.l3.designs.card-return` | knowledgeCards | – → 42 | neu | `3835cb14ffe2` |
| `forms.l3.designs.card-ternary` | knowledgeCards | 15 → 42 | `22c4959d6972` | `2b426dec0de6` |
| `forms.l3.designs.lesson1` | lessons | 16 → 42 | `2f4035c638e1` | `4ef27b4b4b58` |
| `forms.l3.designs.lesson1.exercises` | exerciseSets | 16 → 42 | `7ee4259103c7` | `52bf2fa89728` |
| `forms.l3.designs.lesson2` | lessons | 34 → 42 | `2291805f7605` | `7d94db7c2362` |
| `forms.l3.designs.lesson2.exercises` | exerciseSets | 34 → 42 | `ad4657c6253d` | `966b483ac3cd` |
| `forms.l3.designs.lesson3` | lessons | 34 → 42 | `c0c21862f197` | `b105e1739955` |
| `forms.l3.designs.lesson3.exercises` | exerciseSets | 34 → 42 | `2fae96b566d5` | `c7cf60bcb68f` |
| `forms.l3.phrases.card-antecedent` | knowledgeCards | 15 → 42 | `b91ae283c9ec` | `449a19e194e8` |
| `forms.l3.phrases.card-phrase` | knowledgeCards | 15 → 42 | `6802e7e99b06` | `86c920bd3087` |
| `forms.l3.phrases.lesson1` | lessons | 16 → 42 | `1f6c53667e0a` | `fbe351ebf852` |
| `forms.l3.phrases.lesson1.exercises` | exerciseSets | 16 → 42 | `9e1065bdff60` | `d11f4cb2577e` |
| `forms.l3.phrases.lesson2` | lessons | 16 → 42 | `e83802c3f4b8` | `59135a3cbb10` |
| `forms.l3.phrases.lesson2.exercises` | exerciseSets | 16 → 42 | `bda7a916a10d` | `79f10467b438` |
| `forms.l3.phrases.lesson3` | lessons | 16 → 42 | `c6978da888f7` | `c6c5a95de732` |
| `forms.l3.phrases.lesson3.exercises` | exerciseSets | 16 → 42 | `d2023903e30d` | `3eb244582e16` |
| `harmony.l3.cadences.article` | knowledgeArticles | 16 → 42 | `dad82721c9df` | `15b368bd20ca` |
| `harmony.l3.cadences.card-deceptive` | knowledgeCards | 16 → 42 | `6aba240f014a` | `b47a1a930ae0` |
| `harmony.l3.cadences.card-half` | knowledgeCards | 16 → 42 | `b11550f8b3c9` | `fdfd477160a3` |
| `harmony.l3.cadences.card-keycontext` | knowledgeCards | – → 42 | neu | `e302f3554b73` |
| `harmony.l3.cadences.card-plagal` | knowledgeCards | 16 → 42 | `def0403bfa23` | `31b9e1634f3d` |
| `harmony.l3.cadences.lesson1` | lessons | 16 → 42 | `ada95d3adff4` | `81572c5a623f` |
| `harmony.l3.cadences.lesson1.exercises` | exerciseSets | 16 → 42 | `45fde056ba66` | `d8873a0ad84c` |
| `harmony.l3.cadences.lesson2` | lessons | 16 → 42 | `abd576b5490e` | `05a348e96ba9` |
| `harmony.l3.cadences.lesson2.exercises` | exerciseSets | 16 → 42 | `021afb2ff218` | `6a075dae293d` |
| `harmony.l3.cadences.lesson3` | lessons | 16 → 42 | `21030c6babcf` | `fe41040b0828` |
| `harmony.l3.cadences.lesson3.exercises` | exerciseSets | 16 → 42 | `847fcf0830d6` | `fbc90313698d` |
| `harmony.l3.functions.card-dominant` | knowledgeCards | 15 → 42 | `fcf89963776b` | `6fbfa7d5f725` |
| `harmony.l3.functions.lesson1` | lessons | 16 → 42 | `9df7bb3bcff8` | `1d691a800a97` |
| `harmony.l3.functions.lesson1.exercises` | exerciseSets | 15 → 42 | `d9e9ad0f52f9` | `baebdef26d95` |
| `harmony.l3.functions.lesson2` | lessons | 16 → 42 | `41fa755b953d` | `6f8658613551` |
| `harmony.l3.functions.lesson2.exercises` | exerciseSets | 15 → 42 | `29128dc93f8b` | `ee421c52807f` |
| `harmony.l3.functions.lesson3` | lessons | 16 → 42 | `c18745bd28a9` | `b69eaffd0b3b` |
| `harmony.l3.functions.lesson3.exercises` | exerciseSets | 15 → 42 | `3f6f978a9201` | `1aaff54ac482` |
| `harmony.l3.modulation.card-commontone` | knowledgeCards | 15 → 42 | `bcbf7c8e56f0` | `214df2c0c4ad` |
| `harmony.l3.modulation.lesson1` | lessons | 16 → 42 | `702db43f5e5b` | `757f05844a48` |
| `harmony.l3.modulation.lesson1.exercises` | exerciseSets | 16 → 42 | `35a10d28cdcb` | `10427d60a86a` |
| `harmony.l3.modulation.lesson2` | lessons | 16 → 42 | `9f123b670d04` | `e3ed77fc3318` |
| `harmony.l3.modulation.lesson2.exercises` | exerciseSets | 16 → 42 | `9f62e0e967ba` | `935b3dcb2d79` |
| `harmony.l3.modulation.lesson3` | lessons | 16 → 42 | `c6400054d9c8` | `9d8138e8bf34` |
| `harmony.l3.modulation.lesson3.exercises` | exerciseSets | 16 → 42 | `52b43e3f5146` | `2d6f72c02bb5` |
| `history.l3.methods.card-edition` | knowledgeCards | 15 → 42 | `9ae6c74543a5` | `4553cdedf453` |
| `history.l3.methods.card-recordingdate` | knowledgeCards | 15 → 42 | `e88c16072205` | `fd4d2113117e` |
| `history.l3.methods.lesson1` | lessons | 16 → 42 | `0c23ec378bf4` | `c4a6d47471c9` |
| `history.l3.methods.lesson1.exercises` | exerciseSets | 16 → 42 | `60acce8ff336` | `f08a5d8c9a0c` |
| `history.l3.methods.lesson2` | lessons | 38 → 42 | `fd7ad79c6606` | `8b6dc87198a8` |
| `history.l3.methods.lesson2.exercises` | exerciseSets | 38 → 42 | `d6356fcae36c` | `46cfd715be41` |
| `history.l3.methods.lesson3` | lessons | 38 → 42 | `de4afd4666df` | `1fb1349b0b94` |
| `history.l3.methods.lesson3.exercises` | exerciseSets | 38 → 42 | `809f3ead927b` | `ddf97ac15e8d` |
| `instruments.l3.families.article` | knowledgeArticles | 15 → 42 | `7a07b97aea4c` | `70d50f2078f2` |
| `instruments.l3.families.card-boundaries` | knowledgeCards | – → 42 | neu | `4819d4d0a635` |
| `instruments.l3.families.card-brass` | knowledgeCards | 15 → 42 | `dc33a32eb77b` | `a7f14615c40f` |
| `instruments.l3.families.card-percussion` | knowledgeCards | 15 → 42 | `5a26952b09d2` | `46a42b24fc60` |
| `instruments.l3.families.card-woodwinds` | knowledgeCards | 15 → 42 | `ebc017dafe50` | `2fdb1fef5d69` |
| `instruments.l3.families.lesson1` | lessons | 16 → 42 | `1ba1ea3d5db5` | `31a94b646097` |
| `instruments.l3.families.lesson1.exercises` | exerciseSets | 16 → 42 | `a1a4db9a1725` | `c041e493258f` |
| `instruments.l3.families.lesson2` | lessons | 16 → 42 | `d23111a91683` | `b71a90b41c61` |
| `instruments.l3.families.lesson2.exercises` | exerciseSets | 16 → 42 | `22bcca346663` | `cd901b89d9de` |
| `instruments.l3.families.lesson3` | lessons | 16 → 42 | `732ea5738b75` | `050281867d11` |
| `instruments.l3.families.lesson3.exercises` | exerciseSets | 16 → 42 | `027fa0b96c62` | `cb58ff9f0fff` |
| `instruments.l3.scores.card-transposition` | knowledgeCards | 16 → 42 | `1fddf947f1b7` | `ed25f8b4888b` |
| `instruments.l3.scores.card-writtenpitch` | knowledgeCards | 16 → 42 | `baa554ae95f6` | `aa61a6c5d4d9` |
| `instruments.l3.scores.lesson1` | lessons | 16 → 42 | `58005512c782` | `5e1520c63617` |
| `instruments.l3.scores.lesson1.exercises` | exerciseSets | 16 → 42 | `ba216886d9db` | `e506d618b19e` |
| `instruments.l3.scores.lesson2` | lessons | 34 → 42 | `6f1ce4437b4b` | `78dc7a341563` |
| `instruments.l3.scores.lesson2.exercises` | exerciseSets | 34 → 42 | `c1017fe58f2e` | `23ac56da4133` |
| `instruments.l3.scores.lesson3` | lessons | 34 → 42 | `778f446bf4b5` | `16cb6765a45c` |
| `instruments.l3.scores.lesson3.exercises` | exerciseSets | 34 → 42 | `d264704a7730` | `4fe2c25686f7` |
| `jazzpop.l3.harmony.lesson1` | lessons | 16 → 42 | `265dc357c896` | `4ca3d4946480` |
| `jazzpop.l3.harmony.lesson1.exercises` | exerciseSets | 16 → 42 | `343d3c58afa6` | `a46b0a0d2430` |
| `jazzpop.l3.harmony.lesson2` | lessons | 39 → 42 | `8070db83b12c` | `752e32c3fa76` |
| `jazzpop.l3.harmony.lesson2.exercises` | exerciseSets | 39 → 42 | `4c858047c280` | `bdede92ea33c` |
| `jazzpop.l3.harmony.lesson3` | lessons | 39 → 42 | `41a3ac2f6102` | `2c1a84a5bcca` |
| `jazzpop.l3.harmony.lesson3.exercises` | exerciseSets | 39 → 42 | `754818fae2e6` | `5d50b044c4b8` |
| `scales.l3.modes.article` | knowledgeArticles | 16 → 42 | `99eadd2d05c2` | `faa0890d7c91` |
| `scales.l3.modes.card-aeolian` | knowledgeCards | 16 → 42 | `db5cd3342c7f` | `a717ba9eb84d` |
| `scales.l3.modes.card-center` | knowledgeCards | – → 42 | neu | `6b437be55523` |
| `scales.l3.modes.card-mixolydian` | knowledgeCards | 16 → 42 | `6843967e5070` | `b70d26b07608` |
| `scales.l3.modes.lesson1` | lessons | 16 → 42 | `6245b8d0ffcb` | `099ea8faba50` |
| `scales.l3.modes.lesson1.exercises` | exerciseSets | 16 → 42 | `b930b85ad6e0` | `0ddc077fcad0` |
| `scales.l3.modes.lesson2` | lessons | 16 → 42 | `b9e48b2e780d` | `a9950a0496d0` |
| `scales.l3.modes.lesson2.exercises` | exerciseSets | 16 → 42 | `fd1e88abb8ea` | `35c107e4348f` |
| `scales.l3.modes.lesson3` | lessons | 16 → 42 | `5d82c7292c55` | `8dff27c2e6f1` |
| `scales.l3.modes.lesson3.exercises` | exerciseSets | 16 → 42 | `a7641cfce3bf` | `3c8aa77aa114` |

## Neustart aktiver Durchgänge

Alle 36 Lektionen der Stufe 3 haben neue Versionen, Fähigkeiten und zum Teil neue Mischpläne. Aktive Durchgänge müssen neu starten. Bestandene Lektionen bleiben bestanden.

## Wie wurde es geprüft?

- **Prüfungen:** `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:deno`, `check:knowledge:v2`, `check:tutor:catalogue` und `check:tutor:catalogue-v2`.
- **Weitere:** `pnpm typecheck`, `pnpm lint` (8 GB) und Prettier.
- **Vitest:** content 1.715, exercises 767, i18n 587 Tests.
- **Werkzeugtests (`pnpm test:tools`):** 404 von 405 bestanden. Der Browser-Klangtest fand lokal sein Chromium nicht, weil Playwright eine neuere Browserversion erwartet. Mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium` läuft er grün. Mit dieser Änderung hat das nichts zu tun.
- **Neue Tests:**
  - `packages/content/src/m5-n-s3.test.ts`: Lektion *n* ↔ s*n* in allen zwölf Einheiten, eigene Karten je Lektion, jede Karte in genau einer Lektion und im Artikel, Mischplan für alle 36 Lektionen mit allen neuen Aufgaben. Über 64 Seeds fragen Begriffsaufgaben mit `targets` nur ihre Zielbegriffe, und zwar alle.
  - `packages/i18n/src/m5-n-s3-texts.test.ts`: drei verschiedene inhaltliche Titel je Einheit in DE, en-US und en-GB.
  - In `knowledge.test.ts` (exercises): Gefragt werden nur Zielbegriffe, die übrigen Begriffe bleiben Optionen, ungültige Ziele werden abgewiesen.
- **Gegenprobe:** Gegen `main@d5d5d6f` schlagen 13 von 14 Strukturtests und 3 von 4 Titeltests fehl. Übrig bleiben die beiden Tests, die nur die Zahl der Einheiten prüfen.
- **Angepasste Erwartungen:**
  - Karten 396 → 402, Beispiele 459 → 465.
  - Wissensabschnitte je Sprache 374 → 380, gesamt 1.122 → 1.140, davon Stufe 3: 144 → 162.
  - `knowledge-v2-smoke.ts` vergleicht die Abschnittszahl jetzt mit dem Katalog statt mit der festen Zahl 4.
  - `level-three-complete.test.ts` prüft Lektion *n* ↔ s*n* statt „jede Lektion trägt alle drei Fähigkeiten“.
  - Der Tutor-Katalog v2 ist neu erzeugt. Sechs simulierte Fälle zu den Modi-Lektionen haben dadurch andere Ausgangsaufgaben.
- **App-Tests vollständig** (`apps/mobile`, `jest --runInBand`, 4 GB): 109 Suiten mit 862 Tests, davon war einer rot. `learning-path.test.tsx` suchte in Stufe 3 noch den Knopf „Begriffe und Beispiele öffnen“. Er sucht jetzt „Ionisch und Äolisch öffnen“; die Datei läuft danach mit 19/19 grün. Ein vollständiger zweiter Lauf steht aus.
- **Wissenssuche:** Lokaler Nachbau von `search_knowledge` auf PostgreSQL 16, mit den Abschnitten von `main` und von diesem Stand. Kein Zielartikel der 66 deutschen und 66 englischen Fragen ändert seinen Rang.
  - Deutsch: 66/66 unter den ersten drei Artikeln.
  - Englisch: 65/66, unverändert gegenüber `main`. Die Ausnahme ist „plagal close“ auf Rang 4. Diese Frage besteht in der CI über das volle Dokumentbudget.

## Nächster Schritt

N-S für Stufe 4 im selben Muster, danach N-D (Anwendungsaufgaben statt wiederholter Begriffsfragen), N-B/G und N-L.
