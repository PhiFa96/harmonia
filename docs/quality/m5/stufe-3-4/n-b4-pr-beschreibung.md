# M5 N-B/G · Stufe 4: Beispiele und vertiefte Karten (Katalog 47)

## Arbeitsschritt

Siebtes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)), zweiter Teil von N-B/G; damit ist N-B/G abgeschlossen. Es bearbeitet aus der Fachprüfung [`p3-16-stufe-4.md`](../../fachpruefung-phase-3/p3-16-stufe-4.md):

- **A3:** Beispiele, die ihre Karte nicht zeigen (Mehrstimmigkeit, Generalbass, Stimmungen, Umfänge);
- **B3:** Synkope ohne Mehrwert gegenüber Stufe 2;
- **B5:** Reprise ohne Tonartplan;
- **B10:** Stimmungen: Verhältnisse, Teilton/Oberton, Cent;
- **B11:** „System“ doppeldeutig neben „Notensystem“;
- **B12:** Karten, die Stufe 3 nur verkürzt wiederholen. Nach Phillips Entscheidung „Karten vertiefen“ bekommt jede eine eigene Aussage über Stufe 3 hinaus, mit Notenbeispiel.

Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@9163914` (N-BG3, #224).

## Was ändert sich?

### Glossar: Akkolade (B11)

Neuer Eintrag `system` in `packages/i18n/src/glossary.ts`, Kategorie `notation`: DE „Akkolade“, en-US und en-GB „system“. Das Glossar nennt die einzelne Fünflinie schon „Notensystem“ (`staff`, en-GB „stave“); „System“ allein war deshalb doppeldeutig. Die Einheit Mehrstimmigkeit verwendet jetzt den Verweis, Fähigkeit und Lektion 3 heißen „Akkoladen im Partiturverlauf verfolgen“ bzw. „Akkoladen verfolgen“. Ein Test verbietet freies „System“ in den deutschen Texten der Stufe 4.

### Beispiele (A3, B3)

Jedes geänderte Beispiel steht auf der Karte und gleich im Artikelabschnitt. Zweisystemige Beispiele mit getrennten Stimmen verwenden `staffPresentation: 'parts'`.

| Karte | Neu |
|---|---|
| Mehrstimmigkeit: zwei Stimmen | ein System, Oberstimme Halbe (Hals nach oben), Unterstimme Viertel (Hals nach unten) |
| Mehrstimmigkeit: Akkolade | zwei Systeme in Violin- und Bassschlüssel über zwei Takte (`parts`) |
| Komplexe Rhythmen: Synkope | Bindungen über Zählzeit 3 und über den Taktstrich; der Text nennt den Unterschied zu Stufe 2 |
| Generalbass: Basston | Bass C–E mit Ziffer 6 am E (`@fn:6`) |
| Generalbass: Sextakkord | Oberstimmen G–C über E mit 6 (`parts`) |
| Generalbass: Quartsextakkord | G-Bass mit 6/4, danach 5/3 |
| Generalbass: Aussetzung | dreistimmige Aussetzung über C–E (6) ohne Parallelen, in Gegenbewegung (`parts`) |
| Stimmungen: Teiltöne | Teiltöne 1–5 über C2: C2, C3, G3, C4, E4 (`parts`) |
| Stimmungen: reine Quinte | C, dann C–G zusammen; Beschriftung 3:2, etwa 702 Cent |
| Stimmungen: gleichstufig | vier Halbtöne C–E; Beschriftung 400 gegen etwa 386 Cent |
| Satz: Stimmumfang | gut verteilter C-Dur-Satz, dann Gegenbeispiel mit mehr als einer Oktave zwischen Alt und Tenor (`parts`) |
| Instrumentieren: Tonumfang | A3 und G3 der Violine; G3 ist die leere G-Saite |

### Reprise und Stimmungen (B5, B10)

- **Reprise:** Der Text beschreibt ein verbreitetes Modell: Hauptsatz, Überleitung, Seitensatz und Schlussgruppe kehren zurück; der Seitensatz, in der Exposition in Dur meist in der Dominanttonart und in Moll meist in der Durparallele, steht nun in der Haupttonart. Das Beispiel zeigt dasselbe Motiv mit Leitton Fis in G-Dur und mit Leitton H in C-Dur. Einzelne Werke weichen ab; das sagt der Text.
- **Stimmungen:**
  - Teilton und Oberton sind unterschieden: Der erste Teilton ist die Grundfrequenz, der erste Oberton der zweite Teilton.
  - Die Verhältnisse 2:1, 3:2, 4:3 und 5:4 stehen bei ihren Intervallen.
  - Cent ist als Maß eingeführt (100 je gleichstufigem Halbton, 1200 je Oktave).
  - Die gleichstufige Stimmung nennt 2^(1/12) ≈ 1,0595.
  - Mitteltönig: mehrere Varianten, kein einzelnes Verhältnis.

### Vertiefte Karten (B12)

| Einheit | Karte | Neue Aussage und Beispiel |
|---|---|---|
| Angewandte Harmonik | Zwischendominante | V⁷/V – V – I mit Funktionszeichen; Fis als Leitton zu G |
| | Pivot | IV – V – I=V – V⁷ – I: der C-Dur-Akkord ist Tonika in C und Dominante in F |
| | Bestätigung | Die neue Tonart gilt erst nach einer Kadenz in ihr: IV – V⁷ – I in G |
| | Kadenz | Ganzschluss mit doppelter Deutung (V=I, I=IV); Tonikaparallele und Subdominantparallele über das Glossar |
| Jazz-Voicings | II–V–I | Leittonstimmen (Terz und Septime) wandern in Halbtönen; Gm7 – C7 – Fmaj7 mit Bass (`parts`) |
| | Leadsheet | Melodie mit C – Am – Dm7 – G7, Bass liefert Grundton und Quinte bzw. Septime (`parts`) |
| Instrumentieren | Transposition | zwei Beispiele: Horn in F (reine Quinte tiefer) und Altsaxophon in Es (große Sexte tiefer), je notiert und klingend (`parts`) |
| Werkanalyse | Motivische Arbeit | Motiv, Umkehrung und Vergrößerung in vier Takten |
| | Belege | V⁷–I als nachprüfbarer Beleg einer Kadenz |
| Geschichtsüberblick | Kontext | Alberti-Bass unter einer Melodie (`parts`) als Merkmal, nicht als Datierung |
| | Ausgabe | dieselbe Zerlegung einmal mit E, einmal mit Es: eine Lesart ändert das Tongeschlecht |
| | Aufnahme, Unsicherheit | Beschriftungen ehrlich auf „Lehrmodell“ gesetzt |
| Gehörbildung | Diktat | zweitaktige Melodie; Schwerpunkte zuerst notieren (C, C, A, E) |

Die Artikel bestehen aus den Kartenabschnitten; sie haben im Schema keinen eigenen Einleitungsabsatz. Sie werden deshalb über die vertieften Karten eigenständig.

### Texte

Neue und geänderte Texte stehen in DE, en-US und en-GB (`authored-content.json`, 55 Schlüssel unter `levelFour.units`). Fachbegriffe kommen aus dem Glossar, etwa `cadenceAuthentic` (DE „Ganzschluss“, en-US „authentic cadence“, en-GB „perfect cadence“). en-GB schreibt „realisation“, „idealised“, „neighbouring“, „labelled“ und „centre“; en-US hat keine dieser Formen (Test).

## Prüfwerte

- **Geändert:** 43 Datensätze, alle in Stufe 4, alle `entwurf`, Version 47:
  - 28 Karten, 12 Artikel;
  - Fähigkeit, Lektion und Übungssatz `notation.l4.multivoice.s3`/`lesson3` (Titel mit „Akkolade“).
- **Neu oder entfernt:** keine Datensätze.
- **Unverändert:** Stufen 1, 2, 3 und 5. Keine `in_pruefung`-Zeile ist betroffen.
- **Methode:** Vergleich aller Prüfwerte mit `main@9163914`. Kein Datensatz steht auf Version 47, ohne dass sich sein Prüfwert geändert hat.

## Neustart aktiver Durchgänge

Nur `notation.l4.multivoice.lesson3` muss neu starten. Geänderte Karten anderer Lektionen erscheinen ohne Neustart.

## Wie wurde es geprüft?

- **Prüfbefehle** (Exitcode 0):
  - `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:reviews`, `check:knowledge:v2`, `check:tutor:catalogue`, `check:tutor:catalogue-v2` (v2 neu erzeugt), `check:deno`;
  - `content:publish` und `curriculum:render`.
- **Statische Prüfungen:** `pnpm typecheck` und `pnpm lint` (8 GB), jeweils mit geprüftem Exitcode; Prettier.
- **Tests:**
  - Vitest: content 1.843, exercises 829, i18n 668, alle bestanden.
  - `pnpm test:tools` mit `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium`: 442 von 443 im ersten Lauf. Gescheitert ist `tools/content-review/pack.test.mjs`, das die zweisystemigen `parts`-Bilder der Prüfmappe zählt: jetzt 38 statt 18. Die Zahl ist angepasst, danach 9/9 in dieser Datei.
  - App-Tests (`apps/mobile`, `jest --runInBand`, 4 GB): 889 von 890 in 109 Dateien. Gescheitert ist `staff-presentation.test.tsx` mit seiner festen Liste von `parts`-Artikelbeispielen. Die Liste kennt jetzt die zehn aus Stufe 4; dieselbe Datei rendert jedes davon einzeln, und alle bestehen. Danach ist die Datei grün.
- **Neue Tests:**
  - `packages/content/src/m5-n-b4.test.ts`: 28 geänderte Karten auf Version 47, zwei Transpositionsbeispiele auf Karte und Artikel, geänderte zweisystemige Beispiele als `parts`, Katalog 47 nur mit Stufe-4-Datensätzen auf 47.
  - `packages/i18n/src/m5-n-b4-texts.test.ts`: Glossar `system`, kein freies „System“ in Stufe 4 (DE), en-US- und en-GB-Schreibweisen, Auflösung aller Texte der Stufe 4, eingesetzte Glossarbegriffe.
  - `tools/m5-n-b4-examples.test.mjs` (29 Tests): liest die Beispiele mit dem Notationsparser und rechnet nach, siehe unten.
- **Gegenprobe auf `main@9163914`:** Die neuen Tests scheitern dort (content 4/4, tools 29/29, i18n 6/10). Die vier übrigen i18n-Tests prüfen, dass alle Texte auflösen; sie bestehen auch dort, wie erwartet.
- **Angepasste bestehende Tests:**
  - `level-two-complete.test.ts`: 470 statt 469 Kartenbeispiele (zweites Transpositionsbeispiel).
  - `m5-n-bg3.test.ts`: Katalog mindestens 46 statt genau 46.
  - `tools/content-review/pack.test.mjs`: 38 statt 18 `parts`-Bilder.
  - `apps/mobile/__tests__/staff-presentation.test.tsx`: Liste der `parts`-Artikelbeispiele um Stufe 4 ergänzt.
- **Wissenssuche:** Nachbau der Suchfunktion auf PostgreSQL 16, alle 66 Fragen der Stufen 3–5 in DE und en-US, `main` gegen diesen Stand. Alle Zielartikel bleiben unter den ersten drei, wo sie es vorher waren. Zwei rücken einen Platz ab (2 → 3), weil die vertieften Texte der Angewandten Harmonik bzw. des Geschichtsüberblicks dieselben Wörter enthalten:
  - DE „Woran erkenne ich eine neue Tonika statt bloßer Tonikalisierung?“ (Modulation);
  - en-US „Is the pattern A–B–A–C–A enough to identify a historical work as a rondo?“ (Formen, Stufe 5).

  Die Suche gibt Abschnitte aus den ersten drei Artikeln immer mit; beide bleiben also im Ergebnis. Eine en-US-Frage (Plagalschluss) steht auf beiden Ständen auf Platz 4. en-GB ist nicht gesondert gemessen; die Texte unterscheiden sich dort nur in der Schreibweise.
- **Fachlich nachgerechnet** (Selbstprüfung durch Claude, keine unabhängige Fachprüfung), in `tools/m5-n-b4-examples.test.mjs` aus den geparsten Noten:
  - Teiltöne: Abstand zum Grundton = round(12 · log2 n) für n = 1–5.
  - Cent: 1200 · log2(3/2) ≈ 702, 1200 · log2(5/4) ≈ 386, 2^(1/12) ≈ 1,0595, vier Halbtöne = 400.
  - Generalbass: Intervalle über dem Bass ergeben 6, 6/4 und 5/3; die Aussetzung hat keine Quint- oder Oktavparallelen und bewegt Außenstimmen gegenläufig.
  - Transpositionen: 7 Halbtöne/Quinte (Horn in F) und 9 Halbtöne/Sexte (Altsaxophon in Es).
  - Reprise: Motiv um eine Quinte versetzt, Leitton Fis in G-Dur und H in C-Dur.
  - Funktionen: V⁷/V hat die Intervallstruktur [4, 7, 10]; der Pivotakkord C-Dur liegt in C- und F-Dur, C⁷ nur in F-Dur.
  - Jazz: In Gm7 – C7 – Fmaj7 liegen Terz und Septime über dem Bass (3/10, 4/10, 4/11 Halbtöne); die Melodietöne des Leadsheets gehören zu ihren Akkordsymbolen.
  - Synkope: Einsätze auf 1,5 und 3,5, gebunden über 2 bzw. 4.
  - Motiv, Umkehrung und Vergrößerung; Alberti-Muster; die beiden Ausgaben unterscheiden sich nur im zweiten Ton; Schwerpunkte des Diktats.
  - Die neuen Beispiele sind als SVG gerendert und angesehen.
- **Offen für N-L** (Literatur): die Abstandsregel im vierstimmigen Satz, der tiefste Violinton, der Tonartplan der Reprise, die Angaben zu Stimmungen und die englischen Entsprechungen von Tp/Sp. Die Texte formulieren diese Punkte als verbreitete Konvention bzw. Modell.

## Grenzen

- Alle Inhalte bleiben `entwurf`; nichts ist fachlich freigegeben.
- A13 (belegte Stimm- und Tonumfänge) folgt in N-L. Die Umfangskarten nennen nur die leere G-Saite der Violine als feste Grenze und sagen, dass obere Grenzen je nach Lehrwerk abweichen.
- Klänge sind Klavierklang, keine Instrumentenproben; die Beschriftungen sagen das.

## Nächstes Paket

N-L: Kernaussagen gegen zwei unabhängige Quellen, einschließlich A13, B5, B10 und der Tonartfolge der Sonatenform aus N-D4.
