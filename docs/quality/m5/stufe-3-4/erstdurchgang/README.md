# M5 Erstdurchgang Stufen 3–4 – Übersicht

- Durchgang `erst`, Prüfdatum 2026-12-18, Prüfkennung `claude-code`, Grundlage `main@233eb65`, Katalog 48.
- **Selbstprüfung:** Claude hat die Stufen 3–4 in der Nacharbeit N3/N4 selbst überarbeitet. Alle Einträge prüfen also eigene Arbeit. Den unabhängigen Nachweis erbringt erst der Zweitdurchgang durch eine Person mit anderer Kennung (ADR 0087).
- Methode und Vorprüfung: [vorbereitung.md](../vorbereitung.md). Jedes Paket hat einen Bericht und einen Prüfbogen (`.json`), der mit `pnpm content:review --record` eingetragen ist.

## Ergebnis

Alle 425 Entwurfszeilen der Stufen 3–4 sind eingetragen. **291 sind bestanden** und stehen jetzt auf `in_pruefung`, **134 sind `nachbessern`** und bleiben `entwurf`. Freigegeben ist nichts. Die Chor-Einheit `aural.l4.choir` bleibt nach ADR 0089 ohne Prüfdurchgang.

| Stufe | Paket | Zeilen | bestanden | nachbessern | Bericht |
| --- | --- | ---: | ---: | ---: | --- |
| 3 | Notation, Rhythmus und Intervalle | 0 | – | – | alle Zeilen schon mit gültigem Eintrag |
| 3 | Harmonik | 83 | 42 | 41 | [stufe-3-harmonik.md](stufe-3-harmonik.md) |
| 3 | Hören | 16 | 8 | 8 | [stufe-3-hoeren.md](stufe-3-hoeren.md) (PR #229) |
| 3 | Formen | 33 | 16 | 17 | [stufe-3-formen.md](stufe-3-formen.md) |
| 3 | Instrumente und Jazz/Pop | 50 | 33 | 17 | [stufe-3-instrumente-jazzpop.md](stufe-3-instrumente-jazzpop.md) |
| 3 | Geschichte | 16 | 5 | 11 | [stufe-3-geschichte.md](stufe-3-geschichte.md) |
| 4 | Notation und Rhythmus | 32 | 22 | 10 | [stufe-4-notation-rhythmus.md](stufe-4-notation-rhythmus.md) |
| 4 | Harmonik | 32 | 28 | 4 | [stufe-4-harmonik.md](stufe-4-harmonik.md) |
| 4 | Hören | 16 | 12 | 4 | [stufe-4-hoeren.md](stufe-4-hoeren.md) |
| 4 | Formen, Analyse und Satz | 80 | 68 | 12 | [stufe-4-formen-analyse-satz.md](stufe-4-formen-analyse-satz.md) |
| 4 | Instrumente, Akustik und Jazz/Pop | 51 | 41 | 10 | [stufe-4-instrumente-akustik-jazzpop.md](stufe-4-instrumente-akustik-jazzpop.md) |
| 4 | Geschichte | 16 | 16 | 0 | [stufe-4-geschichte.md](stufe-4-geschichte.md) |
| | **Summe** | **425** | **291** | **134** | |

Nachgerechnet hat das V3-Orakel alle berechenbaren Aufgaben der 64 Seeds ohne Abweichung; Begriffs-, Zuordnungs- und Dokumentaufgaben habe ich gelesen. Alle Klangmeldungen der Vorprüfung sind nachgemessen: Es sind Detektorlücken bei wiederholten Tönen, Schwebungen im Ausklang oder Nachklang unter 5 ms über der Grenze. Kein Klangbefund führt zu `nachbessern`.

## Befunde für die Nacharbeit

| Nr. | Art | Kurzbeschreibung | Bericht |
| --- | --- | --- | --- |
| H3-1 | Barrierefreiheit, Sprache | Platzhalter-Bildunterschriften („Eigenes schematisches Notenbeispiel“ an 29 Stellen, dazu Varianten in Jazz/Pop und Geschichte) als Überschrift und `aria-label` | alle Stufe-3-Berichte |
| H3-2 | Didaktik | 10 Rhythmusdiktate aus 6 Mustern ohne `distinctTasks` | Hören S3 |
| H3-3 | Didaktik | Vierklänge in der Tonart ohne Anwendungsaufgabe | Harmonik S3 |
| H3-4 | en-GB | Kadenznamen in Lerntexten weichen von den Aufgaben ab (perfect/imperfect/interrupted) | Harmonik S3 |
| H3-5 | DE | `rondoBody` „nicht automatisch für gleich lange Takte“ | Formen S3 |
| H3-6 | en | „measure 1, 3 and 5“ im Singular | Formen S3 |
| H3-7 | en | „motive“ und „motif“ nebeneinander | Formen S3 |
| H3-8 | Didaktik | Familiengrenzen ohne Anwendungsaufgabe | Instrumente S3 |
| H3-9 | Fach, Sprache | Kartentitel als Begriffsoptionen, die nicht zur Definition passen | Instrumente, Geschichte S3 |
| H3-10 | Fach | Lead-Sheet-Karte nennt nur G7, Aufgaben fragen m7, maj7, ø7 | Instrumente S3 |
| H3-11 | Didaktik | II–V–I ohne Folge in den Aufgaben | Instrumente S3 |
| H4-1 | Fach, Sprache | „Mehrere Systeme“ trotz Begriff „Akkolade“ | Notation S4 |
| H4-2 | Didaktik | Akkoladen ohne Anwendungsaufgabe | Notation S4 |
| H4-3 | Didaktik | keine Synkopen- oder Hemiolen-Tippaufgabe | Notation S4 |
| H4-4 | Didaktik | Lage und Verdopplung ohne Anwendungsaufgabe | Harmonik S4 |
| H4-5 | Didaktik | neue Tonika bestätigen ohne Anwendungsaufgabe | Harmonik S4 |
| H4-6 | Didaktik | 5 Rhythmusdiktate aus 6 Mustern ohne `distinctTasks` | Hören S4 |
| H4-7 | Fach | Begriff „Vom Blatt singen“ nach ADR 0089 | Hören S4 |
| H4-8 | Fach, DE | verdeckte Parallelen: „beide Stimmen … springen“ | Formen/Satz S4 |
| H4-9 | Didaktik | Stimmumfang ohne Anwendungsaufgabe | Formen/Satz S4 |
| H4-10 | Fach | Parallelen über Halbtonzahl 7/12 definiert | Formen/Satz S4 |
| H4-11 | Fach, Sprache | Satzaufgaben zeigen Lernenden „Entwurf“ und „keine fachliche Freigabe“ | Formen/Satz S4 |
| H4-12 | en-GB | „leading tone“ in den Satzrückmeldungen | Formen/Satz S4 |
| H4-13 | Didaktik | Jazz-Voicings ohne Führung von Terz und Septime, Optionstöne oder II–V–I | Instrumente/Akustik/Jazz S4 |
| H4-14 | en | „partial 1 1 times as fast“ | Instrumente/Akustik/Jazz S4 |
| H4-15 | Fach | Hinweis 1 führt bei gleichstufigen Quinten zur falschen Option | Instrumente/Akustik/Jazz S4 |

Die Hinweise h3-a bis h4-u stehen in den Berichten und beeinflussen das Ergebnis nicht.

## Offen für den Zweitdurchgang

- N-L hat für B08 (Akkolade), B10 (Optionstöne, Führung von Terz und Septime), C02 (Cent) und C04 (Alberti-Figur vor Alberti) je nur eine Literaturquelle gefunden und einen Abgleich mit einem gedruckten Lehrwerk vermerkt. Das habe ich nicht nachgeholt.
- Nach der Nacharbeit fallen die betroffenen Zeilen mit neuem Prüfwert auf `entwurf` zurück und brauchen einen neuen Erstdurchgang.
