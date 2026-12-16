# M5 Stufen 3–4 · Nacharbeit N3/N4: Arbeitsplan

Stand 15.12.2026, Katalog 40, nach dem Merge von K6. Grundlage sind [plan.md](plan.md), die Prüfberichte [P3.15](../../fachpruefung-phase-3/p3-15-stufe-3.md) und [P3.16](../../fachpruefung-phase-3/p3-16-stufe-4.md) sowie eine Bestandsaufnahme der zurückgestellten Befunde am Stand `d55394e`, mit Stichproben nachgeprüft.

## Entscheidungen Phillip (15.12.2026)

1. Die Stufen 3–4 werden jetzt vorbereitet, parallel zum Zweitdurchgang der Stufen 1–2.
2. Zuerst kommt die Nacharbeit, danach die Werkzeuge und die M5-Vorprüfung.
3. Mikrofonaufgaben werden wie in den Stufen 1–2 (ADR 0088) durch Erkennungsaufgaben ersetzt. Die Einheit `aural.l4.choir` kommt aus Stufe 4 heraus. Sie bleibt als Entwurf im Code und kehrt mit einem späteren Mikrofon-Release zurück.
4. Claude setzt um. Die Erstdurchgänge sind deshalb wieder offen gekennzeichnete Selbstprüfungen.
5. Die Struktur folgt Stufe 2: Jede Lektion übt genau eine Fähigkeit mit eigenen Karten (Kette s1 → s2 → s3) und hat einen inhaltlichen Titel.
6. Die Aufgabendeckung wird gemischt geschlossen. Anwendungsaufgaben entstehen mit vorhandenen Typen (neue `CONTEXT_CHOICE`- und `LISTENING_CHOICE`-Quellen). Wo keine sinnvolle Aufgabenform besteht, werden die Ziele ehrlich auf „Begriffe zuordnen“ abgeschwächt.

## Stand der zurückgestellten Befunde

Inzwischen behoben (nicht mehr bearbeiten): G-03, G-11, E-01, E-02/E-03 (Stichproben), Glossar Kadenzen, A2, A6, A7 (Hauptkante).

Noch offen:

| Paket | Befunde |
| --- | --- |
| S Struktur | G-05, A12 (alle 25 Einheiten der Stufen 3–4 außer `satz.l4.writing` und `aural.l4.choir`) |
| D Aufgabendeckung | G-06, G-13, A8, dazu G-04 (Septakkord-Umkehrungen erst nach eigener Karte) |
| M Mikrofon | `aural.l3.dictation.lesson3` (2 SIGHT_SING, 2 PLAY_BACK), `aural.l4.preparation.lesson3` (4/4), Einheit `aural.l4.choir`. G-10 entfällt damit. |
| B Beispiele und Texte | G-07b/d (Backbeat, Orchesterfamilien, Pivot in L3 und L4), A3, A13, B3, B5, B10, B11, B12 |
| G Glossar und Graph | Leitton, Subdominante, Dominante, Tp/Sp, Tonikalisierung; A7-Rest (`analysis.l4.score.s1` ← Sonate, `history.l4.survey.s1` ← Analyse) |
| L Literatur | E-04/E-05 und Primärliteraturabgleich der Kernaussagen (je zwei unabhängige Quellen nach ADR 0005, keine Zitate fremder Texte) |

## Reihenfolge und PR-Schnitt

Jedes Paket ist ein eigener PR mit grüner CI. Katalog und Fähigkeitsplan werden je PR um eins erhöht. Alle Datensätze bleiben `entwurf`. Für die Stufen 3–4 gibt es noch keine Prüfeinträge, deshalb fällt nichts zurück.

1. **N-M Mikrofon** (klein, zuerst): Die Singaufgaben werden durch Erkennungsaufgaben derselben Fähigkeit ersetzt, nach dem Muster von ADR 0088 mit `distinctTasks`. Die Einheit `aural.l4.choir` wird aus `aural.level-4` gelöst. Wie, wird vorher am Code geklärt: eigene Ebene außerhalb des Stufenumfangs oder ein anderer Weg, den `buildPack` und der Lernpfad schon kennen. Dazu kommt ein Nachtrag zu ADR 0088 oder ein neues ADR.
2. **N-S Struktur**, je Einheit:
   - Lektion *n* ↔ Fähigkeit s*n*; die Karten werden nach Inhalt zugeordnet.
   - Fähigkeiten ohne passende Karte erhalten eine neue, eigene Karte in DE, en-US und en-GB mit Glossarverweisen.
   - Lektionstitel nach Inhalt.
   - Bestehenskette und Mischpläne prüfen.
   - Umsetzung in zwei PRs (Stufe 3, dann Stufe 4), weil die Lektions- und Kartenzahlen sich ändern.
   - **Stand 15.12.2026:** Stufe 3 ist umgesetzt, Katalog 42 ([PR-Beschreibung](n-s3-pr-beschreibung.md)). Neuer Parameter `targets` für Begriffsaufgaben, sechs neue Karten. Stufe 4 folgt im selben Muster. Wo Lektionen 1–2 Begriffsfragen mit zwei Zielen wiederholen, ersetzt N-D sie durch Anwendungsaufgaben.
   - **Stand 15.12.2026, Stufe 4:** umgesetzt, Katalog 43 ([PR-Beschreibung](n-s4-pr-beschreibung.md)). Auf Phillips Entscheidung „je einen Begriff ergänzen“ kommen vier neue Begriffe mit Karte dazu (Seitensatz, Sequenz, Register, Grundfrequenz). Drei Verweise der Prüfungsvorlagen zeigen jetzt auf Lektion 2. Damit ist N-S abgeschlossen. Offen für N-D: eine Aufgabe zu Zwischendominanten in Angewandte Harmonik L1.
3. **N-D Aufgabendeckung**: je Einheit mindestens eine Aufgabe, die das Fähigkeitsziel verlangt. Kandidaten mit vorhandenen Typen:
   - Modus am Notenbild (CONTEXT_CHOICE);
   - Zwischendominante in einer Folge;
   - Formverlauf mit ≥ 3 Optionen;
   - Quellenarten Handschrift/Edition/Zeitzeugnis;
   - Bezifferung am Akkord;
   - Umfang „passt / passt nicht“ mit belegten Umfängen (A13);
   - Septakkorde in Lektion 1 nur in Grundstellung (G-04).

   Neue Quellen erhalten Generator, unabhängiges Orakel (`tonal` oder eigene Tabelle) und Tests nach dem Muster der bestehenden `context.ts`-Quellen.
   - **Stand 15.12.2026, Stufe 3:** umgesetzt, Katalog 44 ([PR-Beschreibung](n-d3-pr-beschreibung.md)). Sieben neue Quellen: `mode-identify`, `common-chord`, `leading-tone-target`, `motif-relation`, `period-ending`, `edition-evidence` und `lead-sheet-symbol`; dazu der Parameter `scaleModes`. G-04: Septakkorde der Stufe 3 nur in Grundstellung. Drei Ziele sind ehrlich abgeschwächt. Offen für N-B/G: Instrumentenfamilien L1 und Partituren L1. Funktionen L1 bleibt bewusst bei T/D. Nächstes Paket: N-D Stufe 4.
   - **Stand 15.12.2026, Stufe 4:** umgesetzt, Katalog 45 ([PR-Beschreibung](n-d4-pr-beschreibung.md)). Damit ist N-D abgeschlossen. Acht neue Quellen: `simultaneous-note`, `chord-extension`, `secondary-dominant`, `common-tone`, `sonata-key-plan`, `sonata-section`, `partial-interval` und `tuning-frequency`. Dazu werden `common-chord`, `motif-relation`, `period-ending` und `CADENCE_IDENTIFY` mitgenutzt. Vier Ziele sind ehrlich abgeschwächt (Sonatenform s3, Analyse s3, Instrumentieren s1–s2). Offen für N-B/G bzw. N-L: Instrumentieren L1 und A13. Nächstes Paket: N-B/G.
4. **N-B/G Beispiele, Texte, Glossar, Graph**: Rest der Liste oben. Mehrstimmige Beispiele, wo die Notation sie kann; sonst wird das Beispiel gestrichen oder ehrlich beschriftet.
   - **Stand 16.12.2026, Glossar, Graph, Stufe 3:** umgesetzt, Katalog 46 ([PR-Beschreibung](n-bg3-pr-beschreibung.md)). Acht Glossarbegriffe für die harmonischen Funktionen, in den Texten der Stufen 3–4 als Verweis eingesetzt; aufgelöster Text unverändert außer en-GB „leading note“/„tonicisation“. Graph: Werkanalyse setzt Formen und Kadenzen der Stufe 3 voraus, der Geschichtsüberblick nur noch die Quellenmethoden. Zehn Beispiele der Stufe 3 zeigen jetzt ihre Karte (zwei Systeme, Akkordsymbole, Funktionszeichen am Pivot). Instrumentenfamilien L1 und Partituren L1 bleiben ohne Anwendungsaufgabe. Nächstes Paket: N-B4 (Stufe 4, Katalog 47), danach N-L.
   - **Stand 16.12.2026, Stufe 4:** umgesetzt, Katalog 47 ([PR-Beschreibung](n-b4-pr-beschreibung.md)); damit ist N-B/G abgeschlossen. Glossarbegriff „Akkolade“ (`system`) gegen „Notensystem“ (B11). Zwölf Beispiele zeigen jetzt ihre Karte: zwei Stimmen, Akkolade, Synkope über Zählzeit 3 und Taktstrich, Generalbassziffern, Teiltöne, Cent, Stimmabstand, Violinumfang (A3, B3). Reprise mit Tonartplan als verbreitetes Modell (B5), Stimmungen mit Verhältnissen, Teilton/Oberton und Cent (B10). B12: 14 Karten der Angewandten Harmonik, Jazz-Voicings, Instrumentierung, Werkanalyse, Geschichte und Diktat haben eine eigene Aussage über Stufe 3 hinaus. 43 Prüfwerte geändert, alle Stufe 4. Nächstes Paket: N-L.
5. **N-L Literatur**: Kernaussagen gegen zwei unabhängige Quellen; Ergebnis als Quellenanhang, ohne behaupteten Zugriff auf nicht gelesene Werke.
   - **Stand 16.12.2026:** umgesetzt, Katalog 48 ([Quellenanhang](n-l-quellenanhang.md), [PR-Beschreibung](n-l-pr-beschreibung.md)); damit ist die Nacharbeit N3/N4 abgeschlossen. 33 Kernaussagen: 25 mit zwei unabhängigen offenen Quellen bestätigt, 7 teilweise, eine methodisch ohne Beleg, keine widersprochen. A13: Die Karte zu den Stimmumfängen nennt jetzt die geprüften Grenzen des Satzprofils (S C4–G5, A G3–D5, T C3–G4, B E2–C4) und die abweichenden Bassgrenzen anderer Lehrwerke. Zwei Prüfwerte geändert. Gedruckte Standardwerke sind nicht gelesen; das bleibt Teil der unabhängigen Fachprüfung.

Danach folgen W3/W4 (Werkzeuge), V3/V4 (Vorprüfung) und die Erstdurchgänge, wie in [plan.md](plan.md) Abschnitt 5.

## Prüfung je PR

`pnpm check:content`, `check:i18n`, `check:curriculum`, `check:deno`, Vitest (content, exercises, i18n), Lint/Typen, **die vollständigen App-Tests** (`apps/mobile`, `jest --runInBand`; die Lehre aus K6), Tutor-Kataloge v1/v2, `content:publish` und `curriculum:render`.
