# M5 Stufen 3–4 · Werkzeuge W3/W4 und technische Vorprüfung V3/V4

Stand 18.12.2026, Branch `claude/project-thread-oewfu6` auf `main@0e074cb`, Katalog und Fähigkeitsplan 48. Auftrag: Phillips „Ja“ vom 18.12.2026 zu den nächsten Schritten aus [plan.md](plan.md) Abschnitt 5. Katalog, Status, Texte und `release-log.json` sind unverändert; es ändern sich nur Prüfwerkzeuge, Tests und Dokumentation. Der fachliche Erstdurchgang folgt je Prüfpaket in eigenen PRs.

## 1. Werkzeuge W3/W4

Die Lücken aus [plan.md](plan.md) Abschnitt 4 und was jetzt gilt:

| Stelle | Vorher | Jetzt |
| --- | --- | --- |
| `pack-io.mjs` (`content:review-pack`, `content:sound-pack`) | `--level 1\|2` | `--level 1\|2\|3\|4` |
| `pack.mjs` | Alle Einheiten der Stufe | Einheiten mit Mikrofonaufgaben fehlen in der Mappe (ADR 0089 Nr. 3); heute nur `aural.l4.choir`. Die Startseite und `counts.excludedUnits` nennen sie. Stufen 1–2 haben keine solche Einheit, ihre Mappen bleiben gleich. |
| `pack.mjs`, `VOICE_LEADING` | Nur Aufgabenbild mit Bass beziehungsweise Sopran | Nach Wertung zusätzlich die Engine-Aussetzung im großen System, ausdrücklich als „eine mögliche Lösung“ beschriftet, weil die App nach Regeln wertet. |
| `sound-cues.ts`, `VOICE_LEADING` | Kein Klangbeleg, obwohl der Prüfbereich `klang` gilt | Klangbeleg der Beispielaussetzung, die `VoiceLeadingAnswerInput` nach der Lösung abspielt. Der Prüfwert hängt nicht an den Klangbelegen. |
| `stage-two-audit.mjs` | Fest Stufe 2 | Allgemein als `stage-audit.mjs --level 2\|3\|4 [--sample]`; `stage-two-audit.mjs` ruft es mit Stufe 2 auf. Eigene Paketeinteilung für die Stufen 3–4. |
| Nachrechnung | Nur Stufe-2-Typen | Neues `stage-three-four-oracle.mjs`, siehe Abschnitt 2. |
| `second-round-cli.mjs` | Bögen fest für Stufen 1–2 | `--prepare [--scope <Umfang>]`; die Stufen folgen aus `maximumLevel` des Release-Umfangs. Ohne Angabe gilt `kern-v1`, Ausgabe bis auf das neue Feld `release` unverändert (598 Zeilen, 259/339). |
| `release-candidate.mjs` | Fest `kern-v1` und Stufen 1–2 | Umfang als Parameter, Stufengrenze aus dem Umfang. `check-content` ruft es weiter mit `kern-v1` auf. |
| `review-packages.mjs` | – | Neu: Prüfpaketliste als Markdown aus der Vorprüfung. |

**Offen und bewusst nicht entschieden:** ein eigener Release-Umfang für die Stufen 3–4. Welche Funktionen ein solches Release enthält, ist eine Produktentscheidung (Phillip). Die Werkzeuge nehmen jeden Umfang aus `release-scope.json` an. `full-v1` umfasst Stufe 5 und die Chor-Einheit und taugt deshalb nicht als Prüfumfang. Ein künftiger Umfang muss Mikrofon ausschließen; das Gate `content.microphoneExercise` greift dann auch für die Chor-Einheit.

Die Mappen zeigen Alt- und Tenorschlüssel, zwei Stimmen in einem System, Akkorde mit vier und fünf Tönen sowie das große System der Satzaufgaben. Das ist an gerenderten Ausschnitten in Chromium angesehen worden. Die Schlüsseldarstellung ist zusätzlich nachgerechnet (Abschnitt 2, `schluessel-bild`).

## 2. Unabhängige Nachrechnung

`stage-three-four-oracle.mjs` bestimmt die Antwort aus der sichtbaren oder hörbaren Quelle, nicht aus den Metadaten des Items und nicht mit der Theorie-Engine. Grundlage sind eigene Tabellen über Stammton und Halbton aus der Stufe-2-Nachrechnung. `tonal` ist das zweite Mittel (ADR 0005).

| Aufgabe | Eigene Regel | Zweites Mittel |
| --- | --- | --- |
| `CHORD_IDENTIFY`, `CHORD_BUILD` mit Septakkorden und Umkehrungen | Terzschichtung: Grundton ist der Ton, über dem alle Töne die Intervalle einer Akkordart bilden; Lage aus dem Basston. Höraufgaben nutzen nur den erklingenden Bezugston. | `tonal` Chord |
| `FUNCTION_ANALYSIS` | Stufe = Stammtonabstand Grundton–Tonika + 1; Akkordart muss der leitereigenen Stufe entsprechen. | eigene Dur/Moll-Tabelle |
| `CADENCE_IDENTIFY` | Letzte zwei Stufen: V–I authentisch, IV–I plagal, V–vi Trugschluss, Ende auf V Halbschluss. | – |
| `MELODY_DICTATION`, `RHYTHM_DICTATION` | Tonhöhen beziehungsweise Notenwerte der hörbaren Partitur; Eingabevorrat und Taktfüllung. | eigene Dauertabelle |
| `VOICE_LEADING` | Mehrere Lösungen sind richtig. Geprüft wird die Engine-Aussetzung gegen eigene Regeln: Vorgaben unverändert, Umfänge der Karte `satz.l4.voice-leading.card-range`, vollständige Akkordtöne, Basston, keine Stimmkreuzung, Abstand Oberstimmen ≤ Oktave, kein verdoppelter Leitton, keine Quint- oder Oktavparallelen, Leitton im Sopran der Kadenz steigt. | – |
| 20 der 22 `CONTEXT_CHOICE`-Quellen der Stufen 3–4 (`dotted-duration` über die Stufe-2-Regel) | z. B. Modus aus der Halbtonfolge, gemeinsamer Akkord zweier Quintnachbarn, Leittonauflösung, Motivbeziehung nach Stammtonschritten, Periodenschluss, Bogenform, B-Klarinette, Zusatzton über dem Dominantseptakkord, Zwischendominante, gemeinsamer Ton, Parallelquinten, Generalbassziffern, Sonaten-Tonartplan als verbreitetes Modell, Teiltonverhältnis über Cent, Quintfrequenz rein und gleichstufig, Gleichzeitigkeit zweier Stimmen über Einsatzzeiten, Alt- und Tenorschlüssel aus der gezeichneten Notenkopfposition. | `tonal` Scale, Chord, transpose |

Nicht nachgerechnet werden Begriffsaufgaben (`KNOWLEDGE_MC`, `MATCH`) und die Dokumentquellen `edition-evidence` und `source-comparison`. Ihre Antwort folgt aus einer Zuordnungstabelle, deren fachliche Richtigkeit im Erstdurchgang zu prüfen ist; eine zweite Tabelle wäre keine unabhängige Prüfung.

## 3. Ergebnis V3/V4 mit 64 Seeds

Mappen und Klang mit `--all-seeds`, Aufnahmen als FLAC in Chromium 158.0.8127.88. Erst- und Wiederholaufgabe je Seed.

| | Stufe 3 | Stufe 4 |
| --- | ---: | ---: |
| Zeilen im Prüfbogen | 272 | 342 |
| davon schon mit gültigem Erstnachweis (Stufen 1–2) | 74 | 78 |
| davon `entwurf`, noch zu prüfen | 198 | 264 |
| Spezifikationen | 70 | 87 |
| Aufgaben | 8.960 | 11.136 |
| unabhängig nachgerechnet | 4.352 | 4.864 |
| Satzaufgaben nach eigenen Regeln geprüft | – | 1.152 |
| nicht nachgerechnet (Begriffe, Dokumente) | 4.608 | 5.120 |
| Abweichungen | **0** | **0** |
| geprüfte Texte (Katalog / Aufgaben, drei Sprachen) | 1.626 / 284.928 | 1.890 / 346.368 |
| technische Befunde (fehlende Texte, Schlüssel, Bilder, Klanglinks) | **0** | **0** |
| Aufnahmen ok / befund / nicht prüfbar | 2.649 / 107 / 1.704 | 2.972 / 401 / 3.144 |

Zusammen sind es **425 verschiedene Datensätze im Entwurf**; 109 Zeilen der Stufe 3 stehen auch im Stufe-4-Bogen, weil Stufe 4 auf ihnen aufbaut. Die Chor-Einheit ist nicht enthalten.

Vergleiche mit dem zweiten Mittel: `tonal-akkord` 2.304 / 2.048, `tonal-modus` 384, `tonal-transposition` 256 / 128, `tonal-intervall` 128 / 128, `tonal-quintfall` 128, `leitereigene-stufe` 512 / 384, `schluessel-bild` 256, alle ohne Abweichung.

**Gegenprobe.** `stage-three-four.test.mjs` prüft die eigenen Tabellen an Grenzfällen (C–E–G♯ gegen C–E–A♭, C–E–G–B♭ gegen C–E–G–A♯, halbverminderter Septakkord, Cm7 in zweiter Umkehrung), alle vier Schlüssel am gezeichneten Bild und eingeschleuste Satzfehler (Oktavparallelen, Stimmkreuzung, akkordfremder Ton). Er rechnet außerdem 16 Seeds aller Stufe-3/4-Sätze nach.

**Klang.** Die Messbefunde stehen je Aufnahme in [klangbefunde-stufe-3.tsv](klangbefunde-stufe-3.tsv) und [klangbefunde-stufe-4.tsv](klangbefunde-stufe-4.tsv). Häufungen, die der Erstdurchgang bewerten muss:
- `einsatz-fehlt` bei Rhythmusdiktaten (`aural.l3.dictation.lesson2/3`, `aural.l4.preparation.lesson2`, je 62): Die Diktate wiederholen denselben Ton. Bei Stufe 2 waren solche Meldungen nachgemessene Detektorlücken; hier ist das noch nicht nachgemessen.
- `einsatz-zusaetzlich` bei Generalbass (3 × 165), Zweistimmigkeit (102) und Akkorderweiterungen (44): Mehrtönige Klänge mit tiefem Bass. Noch nicht nachgemessen.
- `nachklang` in `rhythm.l4.complex.lesson1` (75).
- „nicht prüfbar“ betrifft vor allem Akkorde und Satzaufgaben, für die der Detektor keine Einzeltonhöhe misst. Sie stehen in der Hörliste.

## 4. Prüfpakete

Je Stufe sechs Pakete: [Stufe 3](pruefpakete-stufe-3.md), [Stufe 4](pruefpakete-stufe-4.md). Voraussetzungen aus den Stufen 1–2 bleiben im Paket ihres Fachbereichs; Zeilen mit gültigem Erstnachweis bekommen keinen neuen Eintrag.

## 5. Grenzen

- Selbstprüfung: Claude hat die Werkzeuge gebaut und die Inhalte der Nacharbeit N3/N4 umgesetzt. Der Erstdurchgang wird deshalb wie bei K4–K6 als Selbstprüfung gekennzeichnet; der Zweitdurchgang braucht eine Person mit anderer Kennung.
- Die Nachrechnung bestätigt Antworten gegenüber der Quelle. Ob eine Aufgabe ihr Lernziel trifft, ob Texte fachlich und sprachlich stimmen und ob die Zuordnungstabellen der Begriffs- und Dokumentaufgaben richtig sind, entscheidet erst der Erstdurchgang.
- Die Mappen sind lokal erzeugt (`artifacts/` ist nicht eingecheckt). Reproduktion:

```bash
export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=<Chromium>
for l in 3 4; do
  pnpm content:review-pack --level $l
  pnpm content:sound-pack --level $l --all-seeds
  pnpm content:review-pack --level $l --all-seeds
  node tools/content-review/stage-audit.mjs --level $l
done
```

Laufzeit auf vier Kernen: rund 9 Minuten Klang für Stufe 3 und 14 Minuten für Stufe 4.
