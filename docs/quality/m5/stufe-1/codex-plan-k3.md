# M5 Stufe 1 – Auftrag K3 für Codex: Nacharbeit Texte, Hinweise und Abdeckung (08.12.2026)

Der Auftrag setzt die Hinweise aus den Stufe-1-Durchgängen um. Diese wurden dort bewusst nicht als Fehler gewertet:
- [Erstdurchgang Schema 1](erstdurchgang/README.md) und seine Bereichsberichte;
- [Erstdurchgang Schema 2](erstdurchgang-v2/README.md);
- Hinweis 3 im [K2-Bericht](../stufe-2/erstdurchgang/k2-notation-rhythmus.md#6-hinweise).

Phillip hat am 08.12.2026 den Umfang „Texte und Hinweise plus Abdeckungslücken“ gewählt. Basis ist `main@4eff36d` oder neuer, Katalog und Fähigkeitsplan 35.

| Paket | Inhalt | Ändert Prüfwerte |
| --- | --- | --- |
| A | Texte und Sprache Stufe 1 | ja |
| B | Hinweis 2 bei Aufgaben mit nur zwei Antwortmöglichkeiten | ja, auch außerhalb Stufe 1 möglich |
| C1 | Linie und Zwischenraum abfragen | ja |
| C2 | Halb- und Ganzton an Tasten abfragen | ja |
| C3 | Auflösungszeichen im Notenbild | ja |
| C4 | Wiederholungszeichen (Notation, Klang, Wissensbegriffe) | ja |

Branch: `codex/m5-k3-stufe-1-nacharbeit`. Ein Branch für A–C. Falls C4 wegen des Notationsumfangs (Satz, Zeitleiste, Klang) deutlich größer wird als die anderen Pakete, C4 als eigenen Branch `codex/m5-k3-wiederholungszeichen` auf dem K3-Branch abzweigen und das in der Übergabe sagen. Nicht stillschweigend weglassen.

Für den ganzen Auftrag gilt (AGENTS.md):
- Codex übergibt einen getesteten Arbeitsbranch und eine PR-Beschreibung unter `docs/quality/m5/k3-pr-beschreibung.md`. PR, CI, Review und Merge übernimmt Claude Code.
- Kein Status auf `freigegeben`, keine Einträge im Freigabeprotokoll (`packages/content/src/release-log.json`). Urteile trägt nur Claude ein.
- Fachliche Konventionen sind unten festgelegt (ADR 0005). Bei einem Widerspruch zu Literatur oder Engine nicht selbst entscheiden: In der Übergabe als offene Frage an Claude aufführen.
- Keine Modellkennungen im Repository. Nichts als geprüft, gehört oder gemessen beschreiben, was nicht tatsächlich lief.
- Texte immer über `packages/i18n` (DE zuerst, dann en-US, en-GB nur für britische Abweichungen), Fachbegriffe über das Glossar.

---

## Paket A – Texte und Sprache

Alle Stellen außer A9 und A10 sind am 08.12.2026 auf `main@4eff36d` im aktuellen Text nachgeschlagen. Die Vorschläge sind Claudes fachliche Vorgabe. Formulierungsvarianten mit gleichem Inhalt sind zulässig.

1. **Achtelpause** – `content.simpleMeterStart.restsEighthCaption` (Karte `rhythm.l1.simple-meter.card-rests`, Beispiel `treble | 2/4 | r/8 G4/8 G4/4`). Bisher: „Erste Achtelhälfte still, …“ / „First half of the beat silent, …“.
   - DE: „Achtelpause auf 1, Note auf „und“, Note auf 2.“
   - en-US: „Eighth rest on 1, note on “and”, note on 2.“
   - en-GB: „Quaver rest on 1, note on “and”, note on 2.“ Notenwertnamen möglichst über das Glossar.
2. **Terzen im Notenbild** – `content.firstQualityStart.majorBody`. Der Satz „Zwei Terzen sehen daher nicht zwangsläufig unterschiedlich weit auseinander aus.“ ist zu schwach, und „daher“ ist nicht begründet. Ersetzen durch:
   - DE: „Kleine und große Terz sehen im Notenbild gleich weit auseinander aus; erst der Halbtonabstand unterscheidet sie.“
   - en-US: „Minor and major thirds look equally far apart on the staff; only the half-step distance tells them apart.“
   - en-GB: „… on the stave; only the semitone distance …“.
   Gilt im Rahmen dieser Einheit (natürliche Noten, Violinschlüssel). Den Artikel `intervals.l1.first-qualities.article` mitziehen, falls er denselben Satz enthält.
3. **Richtung statt Umkehrung** – `content.intervalSizeStart.downBody`. „wenn du die Reihenfolge umkehrst“ / „when you reverse the order“ erinnert an die Intervallumkehrung. Ersetzen durch:
   - DE: „wenn du die beiden Töne vertauschst“
   - EN: „when you swap the two notes“
4. **en-GB Ganzton** – `content.intervalSizeStart.wholeStepCaption` en-GB: „F4–G4: a step of a tone.“ (bisher „a step with a tone distance“). en-US darf zu „F4–G4: a whole step.“ vereinfacht werden; DE bleibt.
5. **Notentext** – `content.historySourcesStart.card4Body`: „legt … fest“ / „specify“ schließt nachträgliche Niederschriften aus.
   - DE: „hält … fest“
   - EN: „records pitches, durations and further instructions in symbols“
   Der Rest bleibt.
6. **Aufnahme** – `content.historySourcesStart.card5Title`:
   - DE: „Eine Aufnahme dokumentiert meist eine Darbietung“
   - EN: „A recording usually documents a performance“
   Den Text der Karte `card-recorded-source` daraufhin lesen, ob er zum Titel passt; er nennt bereits Schnitt und Bearbeitung.
7. **Streichquartett** – `content.historyOverviewStart.card5Body` (Karte `card-forces`): einen Satz ergänzen, dass „Streichquartett“ sowohl die Besetzung als auch eine Gattung bezeichnet; in dieser Frage ist die Besetzung gemeint. EN entsprechend („string quartet“ names both the ensemble and a genre).
8. **Ort** – `content.historySourcesStart.card7Body` (Karte `card-place`). Den Ort allgemeiner fassen, parallel zur Zeitangabe:
   - DE: „Der Ort fragt nach dem Wo eines bestimmten Ereignisses, etwa einer Aufführung, einer Aufnahme oder einer Niederschrift.“
   - EN entsprechend.
   Die Aufgaben in `history.l1.sources.context.exercises` müssen danach eindeutig bleiben. Mit 64 Seeds prüfen.
9. **Weitere Geschichtshinweise** – Stellen über `docs/quality/m5/stufe-1/erstdurchgang/geschichte.md` (Tabelle „Zweifel“ und „Hinweise ohne Fehler“) suchen; noch nicht nachgeschlagen:
   - `card-medium`: Die Lehrmodelle werden über einen Klavier-Sampler wiedergegeben. Ergänzen: „eigene Klavier-Lehrmodelle, mit Klavierproben wiedergegeben, keine historischen Darbietungen“.
   - `card-purpose`: ein unbegründetes „deshalb“.
   - `card-sequence`: EN-Satzbau.
   - Systemisch: Glossarbegriffe am Zeilenanfang von Hinweis 3 und Erklärung kleingeschrieben („genre: The question is …“). Über die vorhandene `_cap`-Form aus K1 lösen.
   Nur ändern, was im aktuellen Text noch vorkommt. Jede Stelle in der Übergabe mit Schlüssel, alt und neu nennen.
10. **Stilhinweise Rhythmus und Gehör** – im aktuellen Text noch vorhanden:
    - `rhythm.l1.pulse.card-strategy` EN „record again without a score“ ist mehrdeutig. Gemeint ist ohne Wertung bzw. ohne Notenbild; die Bedeutung aus DE übernehmen.
    - `rhythm.l1.simple-meter.card-complete` en-US „is no pickup“ → „is not a pickup“, en-GB „is not an anacrusis“ bzw. Glossarbegriff.
    - `rhythm.l1.values.card-short` DE „eine Viertel-Viertel“ auflösen.
    - `aural.l1.pulse-rhythm.card-steady` DE „zählen alle Schläge derselben Gruppe“ glätten.
    - `card-values` „denselben vollständigen Vier-Viertel-Takt“ glätten.
    - `aural.l1.pitch-intervals.card-lower` DE „Stelle dir keine leisere Lautstärke als tiefere Tonhöhe vor“ positiv formulieren: „Tiefer heißt nicht leiser: Achte auf die Tonhöhe, nicht auf die Lautstärke.“
    - `card-pulse-rhythm` EN-Satzbau (Stelle in `erstdurchgang/gehoer.md`).
11. **Singfrage** – `question_SING_INTERVAL` DE: „singe von dort eine {{interval}} aufwärts“ statt „das Intervall {{interval}}“. Alle deutschen Intervallnamen sind Feminina, „eine“ passt also immer. EN-Vorlage mit Artikel („sing a perfect fourth upwards“) über den vorhandenen Artikelmechanismus aus K1 (`intervalExplanation`). Gilt für alle Stufen, die `SING_INTERVAL` verwenden.

**Tests Paket A.** Für jede Änderung einen Regressionstest im Stil von `packages/exercises/src/m5-k1-feedback.test.ts` bzw. den Inhaltstests: Der alte Wortlaut kommt nicht mehr vor, der neue Kern schon, in allen drei Sprachen. Für A11 alle Intervallnamen der Engine in DE mit „eine“ und in EN mit korrektem Artikel.

---

## Paket B – Hinweis 2 bei nur zwei Antwortmöglichkeiten

**Befund.** Seit K1 engt Hinweis 2 die Wahl auf zwei Antworten ein. Hat die Aufgabe nur zwei Optionen, nennt Hinweis 2 beide und hilft nicht. In Stufe 1 betrifft das 1.152 von 4.992 Hinweistexten (64 Seeds × Erstaufgabe und Wiederholung × 3 Sprachen):
- 768 Hörintervalle;
- 384 Terzen (`intervals.l1.first-qualities.thirds.exercises`, visuelle Qualitätsfrage kleine/große Terz).
Weitere Fälle mit zwei Optionen: `KNOWLEDGE_MC` zu Taktstrichen in `rhythm.l1.values.fill.exercises`; Auftaktfragen Ja/Nein, die Hinweise sind dort aber typspezifisch.

**Regel.** Hat eine Auswahlaufgabe genau zwei Optionen, ist Hinweis 2 ein typspezifischer Strategiehinweis. Er nennt weder Lösung noch Optionen und verrät die Lösung nicht. Bei drei und mehr Optionen bleibt die Eingrenzung aus K1.

**Schritte.**
1. In `packages/exercises/src/feedback.ts` die Auswahl von Hinweis 2 von der Optionszahl abhängig machen. Neue Vorlagen DE/en-US/en-GB:
   - Visuelle Terz: „Zähle die Tastenschritte vom unteren zum oberen Ton. Achte darauf, ob E–F oder H–C dazwischenliegt: Dort ist der Schritt nur ein Halbton.“ EN mit „B–C“ und „half step“ bzw. „semitone“.
   - Hörintervall: „Singe den ersten Ton innerlich nach und dann den zweiten. Vergleiche den Sprung mit den Klangbeispielen der Karten dieser Lektion.“ Darf keine Halbtonzahl nennen (Regression zu Befund Z1 aus Stufe 1).
   - Taktstrichbegriffe: entfällt, wenn C4 die Begriffsmenge vergrößert. Sonst ein Hinweis, der auf das Aussehen verweist (dünn/dick, Punkte), ohne den gesuchten Begriff zu nennen.
2. Prüfen, welche Übungssätze der Stufen 2–5 Aufgaben mit zwei Optionen und der K1-Eingrenzung haben. Gilt die Regel dort ebenfalls, ändern sich deren Prüfwerte. Diese Sätze in der Übergabe vollständig auflisten.

**Tests Paket B.**
- Über alle Spezifikationen aller Stufen mit 64 Seeds, Erstaufgabe und Fehlerwiederholung, in allen drei Sprachen:
  - Bei genau zwei Optionen enthält Hinweis 2 keine der beiden Optionsbeschriftungen und keine Halbtonzahl.
  - Bei drei und mehr Optionen enthält Hinweis 2 genau zwei Optionen, darunter die Lösung (K1-Verhalten unverändert).
- Die Zählung 1.152 → 0 für Stufe 1 in der Übergabe belegen.

---

## Paket C – Abdeckungslücken

Gemeinsame Vorgaben:
- **Keine neuen Lektionen** und keine Änderung des Fähigkeitsgraphen oder der Lektionslängen 8/10/12. Neue Aufgabenformen ersetzen Anteile bestehender Übungssätze.
- Neue Formen nur über **neue, ausdrücklich gesetzte Parameter** (z. B. `presentation`). Ohne Parameter erzeugen Generatoren dieselben Aufgaben und dieselbe Zufallsfolge wie bisher (Muster ADR 0048/0060). So bleiben alte Seeds, Ratings-Rückrechnung, Wiederholungsfragen fremder Mischpläne und die Einstufungsbank reproduzierbar.
- Antworten sind sprachneutrale IDs. Die Bewertung leitet sich aus der Quelle ab (Tonhöhe bzw. Notenbild), nie aus gespeicherten Metadaten.
- Die Fehlerwiederholung muss eine andere fachliche Antwort verlangen.
- Hinweise 1–2 verraten nichts (Regel aus B gilt).
- Fragebilder und Screenreader-Beschreibungen nennen die Zielantwort nicht.
- Neue Ratingprofile für neue Antwortmengen getrennt halten (`rating-buckets.ts`).
- Einführungskarten bzw. Lerntext: neu nur dort, wo die bestehenden Karten den abgefragten Begriff nicht einführen.

### C1 – Linie und Zwischenraum

- **Ort.** `notation.l1.staff.positions.exercises`: bisher 10 × `NOTE_NAME`, neu 6 × `NOTE_NAME` und 4 × Positionsfrage.
- **Form.** `NOTE_NAME` mit neuem Parameter `question: 'staff-position'`. Eine Note im Violinschlüssel, Bereich E4–F5 (keine Hilfslinien), Frage: „Wo steht die Note?“
- **Antworten.** IDs `line:1`–`line:5` und `space:1`–`space:4`, gezählt von unten. Diese Konvention führt die Karte `notation.l1.staff.card-staff` bereits ein („Zähle die Linien von unten nach oben“), auch MT21C „The Staff“.
- **Optionen.** Vier Optionen: die Lösung, die beiden Nachbarpositionen und eine weitere. Die Position wird aus dem Notensatz berechnet (Stammtonabstand zu E4, gerade = Linie, ungerade = Zwischenraum) und im Test gegen `layoutScore` geprüft: Notenkopf-y auf Linie bzw. zwischen zwei Linien.
- **Beschriftungen.**
  - DE: „2. Linie“, „3. Zwischenraum“.
  - en-US/en-GB: „2nd line“, „3rd space“.
  - Glossar: line, space; en-GB „stave“, wo das System genannt wird.
- **Fehlerwiederholung.** Andere Position.

### C2 – Halb- und Ganzton an Tasten

- **Ort.** `notation.l1.keyboard.steps.exercises`: bisher 6 × `KNOWLEDGE_MC` + 4 × `KEY_FIND` (`presentation: name`), neu 4 × `KNOWLEDGE_MC` + 6 × Schrittaufgabe.
- **Form.** `KEY_FIND` mit `presentation: 'step'`. Auf der Klaviatur ist eine Ausgangstaste markiert (nur Stammtöne). Frage: „Finde die Taste einen Halbton/Ganzton über/unter der markierten Taste.“
- **Antwort.** `key:<MIDI>` = Ausgang ± 1 bzw. ± 2. Gewertet wird die MIDI-Höhe; welche Schreibweise die Taste hätte, spielt keine Rolle. Ausgangs- und Zieltaste liegen im festen Ausschnitt C4–H4 (60–71). Der Generator wählt nur passende Kombinationen.
- **Pflichtfälle in der Stichprobe.** E→F und H→C als Halbton zwischen weißen Tasten, außerdem Ganzton über eine schwarze Taste (E→Fis). Die Karte `notation.l1.keyboard.card-steps` führt Halb- und Ganzton ein; prüfen, ob sie den Fall E–F/H–C ausdrücklich zeigt, sonst ergänzen.
- **Fehlerwiederholung.** Andere Zieltaste.
- **Hinweis 2.** Strategisch („Zähle jede Taste, auch die schwarzen; ein Ganzton sind zwei Halbtonschritte“), ohne Zielnamen.

### C3 – Auflösungszeichen im Notenbild

- **Ort.** `notation.l1.keyboard.accidentals.exercises`: bisher 4 × `NOTE_NAME` (`maxAccidentals: 1`), neu 2 × `NOTE_NAME` wie bisher + 2 × Auflösungsfrage.
- **Form.** `NOTE_NAME` mit `presentation: 'natural'`. Ein Takt mit zwei Noten gleichen Stammtons: zuerst mit ♯ oder ♭, danach ohne. Der Notensatz setzt vor die zweite Note automatisch das Auflösungszeichen (`packages/notation/src/layout.ts`, Logik um Z. 637–652). Frage: „Wie heißt die zweite Note?“
- **Antworten.**
  - Lösung: der Stammton.
  - Garantiert falsche Option: der alterierte Name der ersten Note.
  - Die übrigen Optionen wie bisher.
- **Tests.**
  - Das Layout enthält vor der zweiten Note das SMuFL-Zeichen `accidentalNatural` (U+E261).
  - Die Engine-Lösung stimmt mit der MIDI-Höhe der zweiten Note überein.
  - Gegenprobe mit `tonal`, nur in `*.tonal.test.ts`.
- **Bereich.** E4–F5, keine Hilfslinien. Deutsche Namen mit H, international B.

### C4 – Wiederholungszeichen

**Fachliche Vorgabe.**
- Wiederholungszeichen „Anfang“ und „Ende“: Doppelstrich mit zwei Punkten.
- Fehlt das Anfangszeichen, wird ab dem Anfang des Stücks wiederholt.
- In diesem Auftrag gibt es nur eine einfache Wiederholung: ein Abschnitt, genau zweimal gespielt, keine Volta-Klammern, kein D.C./D.S.
- Glossar:
  - DE: „Wiederholungszeichen“
  - en-US: „repeat sign“
  - en-GB: vorläufig ebenfalls „repeat sign“. Claude prüft im Erstdurchgang, ob „repeat mark“ im britischen Unterricht verbreiteter ist. Die Wahl nicht selbst entscheiden.

**Schritte.**
1. **Notation.**
   - Kurzschrift (`packages/notation/src/shorthand.ts`) und Layout (`layout.ts`) für Wiederholungsstriche am Taktanfang und Taktende.
   - SMuFL-Zeichen `repeatLeft` / `repeatRight`. Codepunkte aus der SMuFL-Tabelle bzw. der eingebundenen Bravura-Metadaten belegen, nicht aus dem Gedächtnis.
   - Nur ein System und eine Stimme.
   - Schema (`packages/content`) weist alles andere ab.
2. **Zeitleiste und Klang.**
   - `scoreTimeline` spielt den Abschnitt zweimal.
   - Test: Gesamtdauer = Dauer vor dem Abschnitt + 2 × Abschnitt + Dauer danach.
   - Notenanfänge in der zweiten Runde verschoben, Pausen erhalten.
   - Karten mit ♩ = 90 wie bisher.
   - `RHYTHM_TAP` und andere Übungen bekommen **keine** Wiederholungszeichen.
3. **Wissensbegriffe.**
   - Thema `barlines` um `repeatStart` und `repeatEnd` erweitern; bisher `single`, `final`.
   - Neu nur hinter einem Parameter (z. B. `barlineKinds` oder `includeRepeats: true`). Ohne Parameter bleiben zwei Begriffe und die alte Zufallsfolge.
   - Mit vier Begriffen sind `MATCH` und ein Hinweis 2 mit Eingrenzung möglich.
   - `KNOWLEDGE_MC` mit `presentation: 'symbol'` für Taktstriche: Das Zeichen wird allein gezeigt, analog `DurationSymbol`.
4. **Ort.** `rhythm.l1.values.fill.exercises`: 4 × `KNOWLEDGE_MC` `barlines` mit den neuen Begriffen; die beiden Taktlückenteile bleiben.
5. **Karte.**
   - Eine neue Karte in `rhythm.l1.values.fill`, ein Beispiel im 4/4.
   - Zwei Takte, einer davon mit Wiederholungszeichen, vollständig hörbar.
   - Der Artikel `rhythm.l1.values.article` bekommt einen Abschnitt.
   - Die Lektion behält 12 Aufgaben.
6. **Prüfmappe** (`tools/content-review/pack.mjs`) und **Klangaufnahme** (`content:sound-pack`): Die Wiederholung muss dort sichtbar und hörbar sein. Die Klangmessung erwartet die verdoppelten Einsätze.
7. **App:** `ScoreView` bzw. das Notenbild zeichnet die neuen Striche, dazu Web-Browserprobe und axe-Lauf für die Karte.

---

## Versionierung

- Katalog und Fähigkeitsplan 35 → 36. Jeder geänderte Datensatz und jede Lektion mit geänderter Quelle bzw. Karte → 36. Muster K1/K2: `docs/quality/m5/k1-pr-beschreibung.md`, `k2-pruefwertdiff.md`.
- `curriculum-plan.json` nur dann ändern, wenn sich Fähigkeitszuordnungen ändern. Das ist nicht vorgesehen: Die neuen Formen gehören zu `notation.staff`, `notation.semitone`, `notation.accidentals` und `rhythm.barlines`.
- Aktive Durchgänge mit geänderter Version oder geändertem Mischplan sind neu zu starten. In der Übergabe festhalten, wie bei K1 und K2.
- Mischpläne (Lektionsablauf, P2.12): Prüfen, welche Lektionen Stufe-1-Aufgaben als Wiederholungsfragen importieren. Deren `planKey` bzw. Version ändert sich ggf. mit. Liste in der Übergabe.

## Abnahme

- `pnpm lint` (lokal mit `NODE_OPTIONS=--max-old-space-size=8192`), `pnpm typecheck`, `pnpm test`, `pnpm check:i18n`, `pnpm check:content`, `pnpm check:curriculum`, `pnpm check:deno`, `pnpm test:tools`, Web-Build. Browserproben mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.
- Regressionstests je Punkt, Zuordnung „Punkt → Datensatz → Test“ in der PR-Beschreibung.
- Unabhängige Nachrechnung der neuen Formen über 64 Seeds:
  - C1: Position aus dem Layout;
  - C2: MIDI-Differenz;
  - C3: Zeichen im Layout und MIDI;
  - C4: Zeitleiste.
  Ergebnis mit Zählung in der Übergabe.
- Prüfmappe Stufe 1 neu erzeugen (`pnpm content:review-pack --level 1`), ebenso Stufe 2, falls Paket B oder A11 dort Prüfwerte ändert. Klangaufnahmen für alle geänderten Datensätze mit Partitur neu erzeugen.
- `docs/quality/m5/k3-pruefwertdiff.md`: alle geänderten Prüfwerte aller Stufen mit Grund. `docs/quality/m5/k3-pr-beschreibung.md` mit Zuordnungstabelle und der Liste offener Fragen an Claude.
- Das Freigabeprotokoll bleibt unverändert. Alle Zeilen mit geändertem Prüfwert brauchen danach einen neuen Erstdurchgang durch Claude. Stufe 1 steht heute vollständig auf `in_pruefung`; der Zweitdurchgang mit anderer Kennung kommt erst danach.

## Nicht Teil des Auftrags

- **Registerzweifel Z-5** (seltene Schreibweisen his/eis in `fundament.reading-and-listening`, visuelle Intervalle ohne Voraussetzungen): bleibt Hinweis. Eine Einschränkung bräuchte einen neuen Generatorparameter und gehört in einen eigenen Auftrag.
- **Hinweis zur Reinheitsfrage:** Die erste Spezifikation von `intervals.l1.first-qualities.perfect` ist über die Nummer allein lösbar. Bleibt Hinweis.
- Titelgleichheit „Grundlagen“ (Bereich `fundament` und Stufe 2).
- Volta-Klammern, D.C./D.S., Wiederholungen in Übungsaufgaben, mehrstimmige Wiederholungen.
- Echte Geräte, Screenreader und menschliches Hören (M6).
