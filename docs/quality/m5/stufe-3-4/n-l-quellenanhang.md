# M5 N-L · Quellenanhang Stufen 3–4

Stand 16.12.2026, Katalog 48, auf `main@4c6bbbd`. Letztes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)). Es schließt E-04/E-05 aus [P3.15](../../fachpruefung-phase-3/p3-15-stufe-3.md) sowie A13 und den Primärliteraturabgleich aus [P3.16](../../fachpruefung-phase-3/p3-16-stufe-4.md), soweit offene Quellen das erlauben.

## Vorgehen und Grenzen

- **Grundlage:** alle 113 Karten der Stufen 3–4 ohne `aural.l4.choir` (deutscher Text, Katalog 47). Daraus sind 33 Kernaussagen gebildet, also Definitionen, Konventionen und Zahlen. Rein methodische Hinweise („höre mehrfach“, „prüfe den tiefsten Ton“) brauchen keinen Literaturbeleg und sind nicht aufgeführt.
- **Quellen:** je Aussage zwei unabhängige Quellen, also verschiedene Autoren oder Herausgeber. Kopien desselben Lehrwerks, etwa LibreTexts- oder Pressbooks-Spiegel von Open Music Theory, zählen nicht doppelt. Wikipedia zählt höchstens als eine der zwei Quellen.
- **Wie gelesen:** Alle Seiten wurden am 16.12.2026 über das Abrufwerkzeug geöffnet, teils von Claude selbst, teils von drei Hilfsagenten (Sonnet). Das Werkzeug gibt eine Zusammenfassung der Seite zurück, nicht den Volltext. Bilder und Notenbeispiele konnte es nicht lesen. Belegt ist deshalb nur, was im Seitentext steht. Claude hat die Angaben der Hilfsagenten nicht alle wiederholt, aber die tragenden Stellen selbst nachgelesen: A04 und A09 (C-Kurs, OMT und MT21C *Figured Bass*), A13 (OMT *Sonata form*), B04 (HyperPhysics) und B05 (OMT *Chords in SATB style*), dazu alle Quellen der Gruppe C.
- **Nicht gelesen:** gedruckte Standardwerke wie Caplin, *Classical Form*, Adler, *The Study of Orchestration*, de la Motte oder Grabner. Sie werden nicht als Beleg genannt. Mehrere Wikipedia-Seiten und die VSL-Seite zur Violine waren nicht abrufbar.
- **Unabhängigkeit:** Die Bewertung ist eine Selbstprüfung durch Claude, keine unabhängige Fachprüfung nach ADR 0005. Diese folgt im Erst- und Zweitdurchgang.
- **Keine Zitate im Lerntext:** Die Karten bleiben eigene Formulierungen. Die Quellen stützen Aussagen; übernommen wird kein Text.

Kürzel der mehrfach genutzten Quellen:

| Kürzel | Werk | Adresse |
| --- | --- | --- |
| OMT | Gotham u. a., *Open Music Theory* 2 (VIVA Pressbooks) | viva.pressbooks.pub/openmusictheory |
| MT21C | Hutchinson, *Music Theory for the 21st-Century Classroom* (University of Puget Sound) | musictheory.pugetsound.edu/mt21c |
| IMT | *Interactive/Intermediate Music Theory* (Kursmaterial, GitHub Pages) | intmus.github.io |
| ISU | *Comprehensive Musicianship*, Iowa State University (Pressbooks) | iastate.pressbooks.pub/comprehensivemusicianship |
| RWU | *Western Harmonic Practice I*, Roger Williams University (Pressbooks) | rwu.pressbooks.pub/musictheory |
| C-Kurs | Skript „C-Kurs Musiktheorie“, Kurs 1 (kirchenmusikalische C-Ausbildung, ohne Autorenangabe) | klangraum-kirche.de/…/Skript-C-Kurs-1.pdf |
| WB | Wikibooks *Musiklehre* (deutsch) | de.wikibooks.org/wiki/Musiklehre |
| WP | Wikipedia (englisch, Artikel jeweils genannt) | en.wikipedia.org |
| Lumen | *Music Appreciation*, SUNY / Lumen Learning | courses.lumenlearning.com/suny-musicappreciationtheory |
| UEN | Hagen, *Music Appreciation MUSC 1010* (UEN Pressbooks) | uen.pressbooks.pub/musc1010hagen |

## Ergebnis

Urteil: **b** bestätigt, **t** teilweise (Kern belegt, ein Detail nur aus einer Quelle oder eigener Rechnung), **o** ohne zweite Quelle.

### Harmonik, Satz, Form

| Nr. | Aussage (Karte) | Quelle 1 | Quelle 2 | Urteil, Hinweis |
| --- | --- | --- | --- | --- |
| A01 | Modi: Ionisch = Dur, Dorisch = Moll mit großer 6, Mixolydisch = Dur mit kleiner 7, Äolisch = natürliches Moll; weiße Tasten über C, D, G, A (`scales.l3.modes.*`) | OMT, *Diatonic Modes* | IMT, *Modes* | b |
| A02 | Vier Septakkordqualitäten aus Dreiklang + Septime; leitereigene Vierklänge in Dur I/IV maj7, ii/iii/vi m7, V7, viiø7 (`chords.l3.sevenths.*`) | OMT, *Seventh Chords* | IMT, *Seventh Chords* | t: Die Stufenzuordnung steht nur bei OMT; sie ist zusätzlich mit `tonal` nachgerechnet (P3.15). |
| A03 | T = I, S = IV, D = V; Tp = vi, Sp = ii in Dur (`harmony.l3.functions.*`) | C-Kurs (Tp VI., Sp II. Stufe) | WB, *Stufen- und Funktionstheorie* | b. Beide Quellen nennen zusätzlich Dp. |
| A04 | Ganzschluss V–I, Plagalschluss IV–I, Halbschluss endet auf V, Trugschluss V–vi (`harmony.l3.cadences.*`) | C-Kurs (Ganzschluss D–T, Halbschluss T–D/S–D, Trugschluss D–Tp) | WP *Cadence*; WB *Dur-Kadenzen* (authentisch V–I, plagal IV–I, Trug meist zur VI) | b. WP nennt in Dur auch V–♭VI als Trugschluss; die Karte sagt „einfacher Trugschluss“. |
| A05 | Gemeinsamer Akkord mit zwei Stufen (a-Moll = vi in C, ii in G); Tonikalisierung lokal; Modulation durch Kadenz bestätigt (`harmony.l3.modulation.*`, `harmony.l4.applied.card-pivot`, `-confirmation`) | OMT, *Extended tonicization and modulation* | IMT, *Pivot Chords* | b. OMT beschreibt ein Kontinuum von Tonikalisierung bis Modulation; die Karten sprechen entsprechend von „eher“. |
| A06 | V⁷/x „V von x“; V⁷/V in C = D–Fis–A–C, Fis Leitton zu G, Septime C nach H (`harmony.l4.applied.card-secondary`) | OMT, *Tonicization* | MT21C, *Voice Leading Secondary Chords* (Septime stufenweise abwärts) | b. MT21C rechnet V⁷/V nicht in C vor; die Töne sind mit eigener Tabelle geprüft. |
| A07 | Vordersatz offener, Nachsatz schließt stärker; Motiv = kurze wiedererkennbare Gestalt (`forms.l3.phrases.*`) | OMT, *Phrase archetypes* | MT21C, *Period Form*; Motiv: Lumen | b. MT21C fasst die Periode weiter (entscheidend ist die schlüssigere zweite Kadenz); die Karte sagt „oft“. |
| A08 | A–B, A–B–A, Rondo A–B–A–C–A, Variation (`forms.l3.designs.*`) | Lumen, *Form* | OMT, *Rondo* | b |
| A09 | Septakkord-Umkehrungen 7, Quintsext 6/5, Terzquart 4/3, Sekund 4/2 (`chords.l4.extensions.card-inversions`) | Namen und Basston: C-Kurs; de-academic (Spiegel der dt. Wikipedia, *Septakkord*) | Ziffern: OMT, *Figured Bass* (7, 6/5, 4/3, 4/2, älter auch 2); MT21C, *Figured Bass Inversion Symbols* (6/5, 4/3, 4/2) | b. Damit ist die offene Terminologiefrage G-04 belegt. |
| A10 | None als weitere Terz über der Septime; in der Praxis fehlen Töne (`chords.l4.extensions.card-ninth`) | Ithaca College, *Extended Tertian Chords* (meist ohne Quinte) | Maricopa Open Music, *Adding Natural Extensions* | b |
| A11 | Liegende gemeinsame Töne; Leitton zur Tonika, in Mittelstimme auch abwärts zur Quinte; keine parallelen P1/P5/P8; verdeckte Parallelen eigene Regel; Abstände S–A, A–T ≤ Oktave (`satz.l4.voice-leading.*`, `satz.l4.writing.*`) | ISU, Kap. 10.1 | *Fundamentals, Function, and Form*, Guide to SATB part-writing (SUNY Geneseo) | b. Die Quellen behandeln verdeckte Parallelen milder als ein Verbot (erlaubt mit Innenstimme oder stufenweisem Sopran); das entspricht der Karte („eigene, getrennte Regel“) und dem Profil `soprano-leap`. |
| A12 | Ziffern = Intervalle über dem Bass; 6 = erste Umkehrung, 6/4 = zweite; kadenzierender 6/4 vor V (`satz.l4.figured-bass.*`) | OMT, *Figured Bass*, *Cadential 6/4* | MT21C, *The Cadential Six-Four* | b. Etikett uneinheitlich: OMT schreibt V⁶⁻⁵₄₋₃, MT21C I⁶₄ mit Dominantfunktion. Die Karte legt sich nicht fest. |
| A13 | Sonatenform: Exposition, Durchführung, Reprise, Coda; Seitensatz in Dur meist V, in Moll meist III; in der Reprise in der Tonika (`forms.l4.sonata.*`) | OMT, *Sonata form* | studyflix, *Sonatenhauptsatzform* (Lernplattform) | b. OMT nennt in Moll III **oder v**. Die Karten sagen „meist“ bzw. „häufig“ III und nennen ein „verbreitetes Modell“; das bleibt zutreffend. Deutsch heißt es auch „Seitenthema“. |
| A14 | Reale Sequenz intervallgetreu, tonale Sequenz leitereigen angepasst; Wiederholung, Versetzung, Umkehrung, Vergrößerung (`analysis.l4.score.card-sequence`, `-motivic`) | Aldwell/Schachter, Kap. 18, Begleitmaterial des San Francisco Conservatory | Lernhelfer Schülerlexikon, *Motiv und Thema* | b |

### Instrumente, Notation, Rhythmus, Jazz/Pop

| Nr. | Aussage (Karte) | Quelle 1 | Quelle 2 | Urteil, Hinweis |
| --- | --- | --- | --- | --- |
| B01 | Vier Orchesterfamilien mit den genannten Instrumenten; Pauken mit, Becken ohne bestimmte Tonhöhe (`instruments.l3.families.*`) | Lumen, *Orchestral Instruments* | UEN | b |
| B02 | Einordnung nach Tonerzeugung: Querflöte aus Metall und Saxophon (Rohrblatt) sind Holzbläser; Blech: Lippenschwingung (`instruments.l3.families.card-boundaries`, `-brass`) | UEN (Flöte über eine Öffnung angeblasen, Saxophon Einfachrohrblatt) | Lumen (Lippen „buzzing“, Flöte meist Metall) | b. Das Wort „Anblaskante“ steht in keiner der Quellen; es ist der übliche deutsche Fachausdruck für dieselbe Sache. |
| B03 | B-Klarinette große Sekunde, Horn in F reine Quinte, Altsaxophon in Es große Sexte tiefer; Kontrabass Oktave tiefer; Name = Klang bei notiertem C (`instruments.l3.scores.*`, `instruments.l4.orchestration.card-transposing`) | IMT, *Instrument Transposition and Range* | teoria.com, *Transposing* (J. Rodríguez Alvira); Kontrabass: VSL Academy, *Double bass – Range* | b |
| B04 | Violine: tiefster Ton leere G-Saite (G3); Klarinette tief dunkel und voll, hoch heller (`instruments.l4.orchestration.card-range`, `-register`) | Violine: Violinspiration, *Violin Range*; Klarinette: *Timbre and Orchestration*, Clarinet Family | Violine: HyperPhysics (Georgia State University), *Playing Ranges of Instruments* (G3, 196 Hz); Klarinette: WP *Clarinet* (Archivkopie) | b. *Timbre and Orchestration* nennt das Chalumeau „dunkel, reich, aber hohl“. |
| B05 | SATB-Umfänge (A13, `satz.l4.voice-leading.card-range`) | siehe Tabelle unten | | t, Karte ergänzt |
| B06 | Altschlüssel c¹ auf der mittleren, Tenorschlüssel auf der vierten Linie (`notation.l4.multivoice.card-clefs`) | OMT, *Clefs* | LibreTexts, *Music Theory*, 2.06 Moveable C-Clef | b |
| B07 | Zwei Stimmen: Oberstimme Hälse nach oben, Unterstimme nach unten (`notation.l4.multivoice.card-voices`) | music-theory-practice.com, *Note stem direction* | LilyPond Notation Reference, *Multiple voices*; MuseScore-Handbuch | b. Nur Praxis- und Softwaredokumentation, kein Lehrbuch gelesen. |
| B08 | Akkolade = gleichzeitig gelesene Notensysteme mit Klammer (Glossar `system`) | LilyPond Music Glossary, *grand staff* (dt. „Akkolade“, „Klaviersystem“) und *brace* | MuseScore-Handbuch (de), *Systemklammern* | t. Im Deutschen meint „Akkolade“ teils die Klammer, teils die geklammerte Systemgruppe. Die App verwendet die zweite Bedeutung; die Karte nennt die Klammer zusätzlich. Kein deutsches Lexikon gelesen. |
| B09 | Triole 3 in der Zeit von 2; Synkope; Hemiole 3:2 als Umgruppierung (`rhythm.l4.complex.*`) | OMT, *Other Rhythmic Essentials* (Triole, Synkope) | Chenette, *Foundations of Aural Skills* (UEN), Hemiole; WP *Hemiola* | t. Synkope nur bei OMT ausdrücklich definiert. Chenette: Eine Hemiole kann auch als Taktwechsel notiert sein. Die Karte beschreibt die Hemiolen*wirkung* gegen die notierte Gruppierung und bleibt damit richtig. |
| B10 | Lead Sheet = Melodie + Akkordsymbole; II–V–I Dm7–G7–Cmaj7; Septime fällt zur Terz, Terz bleibt und wird Septime; Optionstöne 9/11/13 (`jazzpop.l3.harmony.*`, `jazzpop.l4.voicings.*`) | Lead Sheet: WP *Lead sheet*; II–V–I und Leittöne: WP *ii–V–I progression* | Lead Sheet: Berklee Today, *Why Lead Sheets?*; Qualitäten: OMT, *ii–V–I* | t. Die Leittonführung steht nur bei WP; sie ist mit eigener Tabelle nachgerechnet (Dm7–G7: C→H, F bleibt). Die Optionstöne 9/11/13 sind aus keiner gelesenen Quelle als Liste belegt; MT21C zeigt sie nur in Beispielen. F-Dur ist aus der Regel abgeleitet. |
| B11 | Backbeat: Betonung auf 2 und 4 im Vierertakt (`jazzpop.l3.harmony.card-backbeat`) | OMT, *Drumbeats* | WP *Beat (music)* | b |
| B12 | G7♭5 = G–H–Des–F (`chords.l4.extensions.card-altered`) | WP *Dominant seventh flat five chord* | pianochord.org, *G7-5* | b |

**B05, SATB-Umfänge** (wissenschaftliche Notation, C4 = c¹):

| Stimme | OMT, *Chords in SATB style* | ISU, Kap. 10.1 | RWU, *Spacing, Voicing and Doubling* | Satzprofil der App |
| --- | --- | --- | --- | --- |
| Sopran | C4–G5 | C4–G5 | C4–G5 | C4–G5 |
| Alt | G3–D5 | G3–D5 | G3–D5 | G3–D5 |
| Tenor | C3–G4 | C3–G4 | C3–F4 | C3–G4 |
| Bass | F2–D4 | G2–D4 | E2–C4 | E2–C4 |

Sopran und Alt sind einheitlich, der Tenor fast. Beim Bass weichen die Lehrwerke ab. Das Profil `p4.10-root-position-v1` (`satbOptions` in `packages/exercises/src/voice-leading.ts`) prüft E2–C4. Das entspricht RWU, liegt im Gesamtrahmen aller drei Quellen und wird nicht geändert, weil es die Bewertung bestehender Aufgaben bestimmt. **Korrektur:** Die Karte `satz.l4.voice-leading.card-range` nennt jetzt genau diese vier Umfänge und weist auf die abweichenden Bassgrenzen anderer Lehrwerke hin (F2 oder G2 bis D4). Damit ist A13 für den Stimmsatz geschlossen. Für die Instrumente bleibt es bei der Untergrenze der Violine; obere Grenzen nennt die Karte bewusst nicht.

### Akustik, Quellen und Geschichte

| Nr. | Aussage (Karte) | Quelle 1 | Quelle 2 | Urteil, Hinweis |
| --- | --- | --- | --- | --- |
| C01 | Teiltöne bei ganzzahligen Vielfachen; 1. Teilton = Grundfrequenz, 1. Oberton = 2. Teilton; 2:1, 3:2, 4:3, 5:4; 3. Teilton Duodezime (`acoustics.l4.tuning.card-harmonics`, `-fundamental`) | Simon Fraser University, *Handbook for Acoustic Ecology*, „Harmonic“ | WP *Harmonic series (music)* | b. Beide Quellen unterscheiden harmonische Teiltöne von nicht ganzzahligen; die Karte spricht von einer „idealisierten periodischen Schwingung“. |
| C02 | 100 Cent je gleichstufigem Halbton, 1200 je Oktave; reine Quinte ≈ 702, gleichstufige 700 Cent; Halbton 2^(1/12) ≈ 1,0595; in 12-TET nur die Oktave rein (`-purefifth`, `-equal`) | Simon Fraser University, Gotfrit, *Cents* | eigene Rechnung: 1200·log₂(3/2) = 701,955; 2^(1/12) = 1,059463; 2^(7/12) = 1,4983 ≠ 1,5 | t. Zweite Literaturquelle nicht abrufbar (WP *Cent* gesperrt). Die Zahlen sind mathematisch eindeutig. |
| C03 | Mitteltönig: bevorzugt Terzen, ungleiche Verteilung, mehrere Varianten (`-meantone`) | WP *Meantone temperament* (¼-Komma: reine große Terz; Varianten ⅓, ⅕, ⅙ …; Wolfsquinte) | Saha, Universität Zürich, *Commas* (C–E rein, Wolf As–Eis) | b |
| C04 | Alberti-Bass in der Klassik verbreitet, früher und später belegt (`history.l4.survey.card-context`) | WP *Alberti bass* (Alberti 1710–1740/46, nicht der Erste; Mozart; Beethoven) | teoria.com, *Alberti bass* (Name, Definition) | t. Dass die Figur vor Alberti vorkommt, steht nur bei WP. |
| C05 | Kritische Ausgabe kennzeichnet Zusätze (Klammern, Kleinstich) und begründet Lesarten im kritischen Bericht (`history.l3.methods.card-edition`, `history.l4.survey.card-edition`) | Breitkopf & Härtel, *Breitkopf Urtext* (Kleinstich, eckige Klammern, Fußnoten; kritischer Bericht) | G. Henle, *What is Urtext?* (Quellenbewertung, Critical Report) | b |
| C06 | Interview: Perspektiven, aber Erinnerungs- und Auswahlprozesse; mit anderen Quellen vergleichen (`history.l3.methods.card-oralhistory`) | Roy Rosenzweig Center for History and New Media, *History Matters*, Interpreting oral history | Science History Institute, *How Oral History Opens Up the Past* | b |
| C07 | Aufnahmedatum ≠ Werkdatum; Handschrift als Überlieferungsstufe (`history.l3.methods.*`, `history.l4.survey.card-recording`) | – | – | o. Quellenkritische Grundregel, keine fachliche Einzelbehauptung. Kein Beleg gesucht. |

## Ergebnis in Zahlen

- 33 Aussagen: 25 bestätigt, 7 teilweise, 1 ohne zweite Quelle (C07, methodisch).
- **Widersprochen:** keine Aussage.
- **Geändert:** eine Karte, `satz.l4.voice-leading.card-range` (A13), in DE, en-US und en-GB.
- **Bewusst nicht geändert:**
  - Hemiole (B09): Eine notierte Hemiole als Taktwechsel ist möglich, die Karte beschreibt die Wirkung gegen die notierte Gruppierung.
  - Sonatenform in Moll (A13): Die Seitensatztonart v ist seltener als III; „meist“ bzw. „häufig“ bleibt richtig.
  - „Anblaskante“ (B02) und „Akkolade“ (B08): übliche deutsche Fachwörter, Sache belegt.
- **Für den Erstdurchgang vermerkt:** B10 Optionstöne und Leittonführung, B08 Akkolade, C02 zweite Literaturquelle für Cent, C04 Vorkommen vor Alberti. Hier sollte die prüfende Person mit einem gedruckten Lehrwerk gegenlesen.

## Offen nach N-L

- E-05 ist durch N-B/G weitgehend erledigt (Flöte, Saxophon, Kontrabass). Harfe, Klavier und Bratschenschlüssel nennt die Familienkarte weiter nicht; das ist für die Familienzuordnung der Stufe 3 nicht nötig.
- Der Abgleich mit gedruckten Standardwerken bleibt Aufgabe der unabhängigen Fachprüfung.
