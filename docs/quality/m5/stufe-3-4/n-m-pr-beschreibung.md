# M5 N-M · Stufen 3–4 ohne Mikrofonaufgaben (Katalog 41)

## Arbeitsschritt

Erstes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)). Grundlage ist Phillips Entscheidung vom 15.12.2026: Die Mikrofonaufgaben der Stufen 3–4 werden ersetzt wie in den Stufen 1–2, und die Chor-Einheit kommt aus Stufe 4 heraus. Festgehalten ist das in [ADR 0089](../../../decisions/0089-stufen-3-4-ohne-mikrofonaufgaben.md). Die Arbeit liegt auf `claude/quirky-fermi-bgy2k5`, Basis `main@9e92bea`.

## Was ändert sich?

- **`aural.l3.dictation.lesson3`:** 2 × SIGHT_SING und 2 × PLAY_BACK werden 4 × `LISTENING_CHOICE` `melodic-memory`. Dabei sind zwei Fassungen einer Melodie aus vier Tönen zu vergleichen, und gefragt ist die geänderte Position. Die Lektion trägt `distinctTasks: true`.
- **`aural.l4.preparation.lesson3`:** 4 × SIGHT_SING und 4 × PLAY_BACK werden 8 × `melodic-memory`. Die 4 Begriffsfragen bleiben. Auch hier gilt `distinctTasks: true`.
- **Fähigkeiten und Karten in DE, en-US und en-GB:**
  - Stufe 3, s3: „Melodien hörend vergleichen“. Die Einheit heißt jetzt „Diktat und Hörkontrolle“. Die Karte „Abweichung finden“ zeigt zwei Takte, die sich nur im dritten Ton unterscheiden (G, dann A).
  - Stufe 4, s3: „Melodien im Zusammenhang hörend prüfen“. Die Karte „Inneres Hören“ ersetzt „Vom Blatt singen“.
- **`aural.l4.choir`:** Die Einheit bleibt im Katalog unverändert, gehört aber nicht zum Prüf- und Release-Umfang. Dass ein Umfang ohne Mikrofon keine Mikrofonaufgabe veröffentlicht, prüft schon das bestehende Gate `content.microphoneExercise`.
- **Tests:**
  - Neu ist `m5-n-m.test.ts`.
  - Die Überspringregel aus ADR 0037 läuft jetzt über eine gekennzeichnete Testkopie mit dem früheren Aufgabenmix (`src/testing/voice-fixture.ts`).
  - Die Typabdeckung steht auf 25 statt 27, weil SIGHT_SING und PLAY_BACK in keinem Übungssatz mehr vorkommen. Das gilt für `content-reports.test.ts` und `tools/tutor-smoke.ts`. Ihre Lösungstexte prüft weiter `answer-label.test.ts`.

## Prüfwerte

Zwölf Datensätze haben einen neuen Prüfwert, alle mit Version 41 und `entwurf`. Für die Stufen 3–4 gibt es noch keine Prüfeinträge, also fällt nichts zurück. Die Prüfwerte der Stufen 1–2 sind unverändert. Die Liste hat ein Skript über `createProtocol().subject()` vor und nach der Änderung erzeugt.

| Datensatz | Art | Version | Prüfwert vorher | Prüfwert nachher |
| --- | --- | ---: | --- | --- |
| `aural.l3.dictation` | units | 15 → 41 | `7ee53ed88f18` | `85d78fb66d0d` |
| `aural.l3.dictation.article` | knowledgeArticles | 16 → 41 | `f8861bf8fc36` | `567f14462257` |
| `aural.l3.dictation.card-contour` | knowledgeCards | 15 → 41 | `6a8409826a2b` | `0d9424028ced` |
| `aural.l3.dictation.card-pitchcheck` | knowledgeCards | 16 → 41 | `e2793eeca7c4` | `338a3955579c` |
| `aural.l3.dictation.lesson3` | lessons | 37 → 41 | `bd7cc281157e` | `1a1cd192504a` |
| `aural.l3.dictation.lesson3.exercises` | exerciseSets | 15 → 41 | `88e0c2b435a7` | `69cffde72be3` |
| `aural.l3.dictation.s3` | skills | 15 → 41 | `3f34342e35c0` | `59b655c6032a` |
| `aural.l4.preparation.article` | knowledgeArticles | 17 → 41 | `02cc33e03ca6` | `4ab9026d37b5` |
| `aural.l4.preparation.card-sight` | knowledgeCards | 17 → 41 | `18f6df7de43b` | `cfa54827203f` |
| `aural.l4.preparation.lesson3` | lessons | 37 → 41 | `c64b876ca07e` | `82677f5f8593` |
| `aural.l4.preparation.lesson3.exercises` | exerciseSets | 17 → 41 | `396fa74c98c6` | `d453a61fae28` |
| `aural.l4.preparation.s3` | skills | 16 → 41 | `7e2fad814b67` | `4872c7fc2745` |

## Neustart aktiver Durchgänge

Aktive Durchgänge der beiden Lektionen müssen neu gestartet werden, weil sich Version und Mischplan geändert haben.

## Wie wurde es geprüft?

Lokal am Stand dieses PRs:

| Prüfung | Ergebnis |
| --- | --- |
| `pnpm check:content` | grün (0 freigegebene Lektionen) |
| `pnpm check:i18n`, `check:curriculum` | grün |
| `pnpm check:tutor:catalogue` / `check:tutor:catalogue-v2` | grün (245 / 315 Fälle) |
| `pnpm check:deno` | grün (Typabdeckung im Tutor-Werkzeugtest 25) |
| Vitest `content` / `exercises` / `i18n` | 1.682 / 765 / 583 grün |
| `pnpm test:tools` | 405 + 43 grün |
| `pnpm typecheck`, `pnpm lint` (8 GB), Prettier | grün |
| App-Tests vollständig (`jest --runInBand`, 4 GB) | grün: 109 Suiten, 862 Tests |

**Gegenprobe:** `m5-n-m.test.ts` lief in einem eigenen Arbeitsbaum gegen `main@9e92bea`. Dort schlagen alle drei Tests fehl: Die Mikrofonaufgaben stehen noch in den Übungssätzen, und `distinctTasks` fehlt.

**Nicht geprüft:** Klang und Notenbild der neuen Aufgaben auf Geräten. Die Aufgabenform `melodic-memory` ist dieselbe wie in `aural.l2.melody.apply` (Stufe 2). Dort hat sie den Erstdurchgang bestanden und steht auf `in_pruefung`. Die fachliche Prüfung der Stufen 3–4 folgt erst nach der Nacharbeit.

## Nächster Schritt

Paket N-S: Lektionsstruktur der Stufe 3 wie in Stufe 2, also eine Fähigkeit je Lektion mit eigenen Karten.

## Nachtrag während der CI

**Wissenssuche.** Der Supabase-Job meldete in `db:test:knowledge:v2`, dass die deutsche Frage „Wie schreibe ich gehörten Rhythmus und Tonhöhen auf?“ den Artikel `aural.l3.dictation.article` nicht mehr im Dokumentbudget findet. Die Ursache war diese Änderung: Bisher traf die Frage nur über die entfernte Karte „Tonhöhe prüfen“. Die Korrektur ist ein genauerer Satz in der Karte „Melodieverlauf notieren“, denn beim Diktat schreibt man gehörte Tonhöhen auf:
- DE: „Im einfachen Diktat schreibst du vier gehörte Tonhöhen auf“;
- en-US und en-GB: „In the short dictation you write down four pitches you hear“.

Damit ändert sich ein zwölfter Prüfwert, `card-contour`. Geprüft habe ich an einem lokalen Nachbau der Suchfunktion `search_knowledge` aus der Migration `20261022200000`, auf PostgreSQL 16 mit den Abschnitten des aktuellen Vorschauindex:
- Die ersten vier Artikel der nachgebauten Rangliste sind genau die vier Artikel, die die CI gefunden hat.
- Vorher stand der Artikel auf Rang 8, nachher auf Rang 2.
- Alle 66 deutschen Fragen der Stufen 3–5 treffen ihren Artikel unter den ersten drei verschiedenen Artikeln.
- Bei den englischen Fragen fehlt nach diesem strengeren Maß nur `harmony.l3.cadences` („plagal close“). Dieser Artikel ist unverändert, und in der CI besteht die Frage über das volle Dokumentbudget.
- Die beiden englischen Diktatfragen stehen auf Rang 2 und Rang 1.

**Zeitgrenze.**
Der Job „Lint, Typen, Tests“ war am ersten Stand rot. Grund war `release-e1.test.ts`, der nach 5.000 ms abbrach. Derselbe Fehler steht auf `main@9e92bea`. Dessen Quellbaum ist identisch mit dem #218-Head, an dem derselbe Test grün in 2,3 s lief. Ursache ist also die Laufzeitschwankung der Runner bei einem rechenintensiven Test, nicht dieser PR. Der Test bekommt eine eigene Grenze von 30 s, wie es `adaptive.test.ts` schon tut. Damit wird auch `main` wieder grün.
