# ADR 0089 – Stufen 3–4 ohne Mikrofonaufgaben, Chor-Einheit außerhalb des Prüfumfangs

**Status angenommen · Entscheidung Phillip am 15.12.2026, Umsetzung Claude (M5 N-M).**

## Kontext

ADR 0088 hat die acht Mikrofonaufgaben der Stufen 1–2 durch Erkennungsaufgaben ersetzt. Die Stufen 3–4 hatten bis Katalog 40 noch zwölf Mikrofonaufgaben in zwei Lektionen:
- `aural.l3.dictation.lesson3`: 2 × SIGHT_SING, 2 × PLAY_BACK;
- `aural.l4.preparation.lesson3`: 4 × SIGHT_SING, 4 × PLAY_BACK.

Dazu kommt die ganze Einheit `aural.l4.choir` (vier Lektionen, je 2 × CHOIR_PART). Phillip hat am 15.12.2026 entschieden: Die Mikrofonaufgaben der Stufen 3–4 werden wie in den Stufen 1–2 ersetzt. Die Chor-Einheit kommt aus Stufe 4 heraus und kehrt mit einem späteren Mikrofon-Release zurück.

Anders als in den Stufen 1–2 war die Singfähigkeit hier eine eigene Fähigkeit im Graphen (jeweils s3): „Tonhöhen singend oder spielend prüfen“ und „Vom Blatt singen“. Ein bloßes Ersetzen der Aufgaben hätte Fähigkeiten zurückgelassen, die keine Aufgabe mehr übt.

## Entscheidung

1. **Aufgaben.** Beide Lektionen erhalten `LISTENING_CHOICE` mit `question: melodic-memory`. Zwei Fassungen einer Melodie aus vier Tönen weichen an genau einer Stelle ab; gefragt ist die Position. Das ist eine vorhandene, geprüfte Aufgabenform aus Stufe 2.
   - `aural.l3.dictation.lesson3`: 4 Melodie- und 4 Rhythmusdiktate wie bisher, dazu 4 × `melodic-memory`.
   - `aural.l4.preparation.lesson3`: 8 × `melodic-memory`, dazu 4 Begriffsfragen wie bisher.
   - Die Länge bleibt bei 12. Beide Lektionen tragen `distinctTasks: true` wie in ADR 0088.
2. **Fähigkeiten und Karten.** Die beiden s3-Fähigkeiten beschreiben jetzt, was geübt wird:
   - Stufe 3: „Melodien hörend vergleichen“, en „Compare melodies by ear“. Die Einheit heißt „Diktat und Hörkontrolle“. Die Karte „Abweichung finden“ zeigt zwei Takte, die sich nur im dritten Ton unterscheiden.
   - Stufe 4: „Melodien im Zusammenhang hörend prüfen“, en „Check melodies in context by ear“. Die Karte „Inneres Hören“ ersetzt „Vom Blatt singen“.
   - Der Begriff „Vom Blatt singen“ bleibt als Wissensbegriff in den Begriffsfragen. Ihn zu kennen setzt kein Mikrofon voraus.
3. **Chor-Einheit.** `aural.l4.choir` bleibt im Katalog unter `aural.level-4`, weil jede Einheit eine Stufe braucht. Keine andere Fähigkeit setzt eine Chor-Fähigkeit voraus (geprüft am Katalog 40). Die Einheit gehört aber **nicht** zum Prüf- und Release-Umfang der Stufen 3–4:
   - Kein M5-Erstdurchgang und keine Freigabe, solange es kein Release mit Mikrofon gibt.
   - Ein Release-Umfang ohne `microphone` darf keine Mikrofonaufgabe veröffentlichen. Das bestehende Gate `content.microphoneExercise` in `tools/release/scope.mjs` prüft das schon und gilt auch für einen künftigen Umfang der Stufen 3–4.
   - Die Prüfwerkzeuge für die Stufen 3–4 (W3/W4) lassen Einheiten mit Mikrofon-Aufgabentypen aus der Prüfmappe weg.
4. **Tests.** `m5-n-m.test.ts` stellt sicher, dass Mikrofonaufgaben in den Stufen 3–4 nur in `aural.l4.choir` vorkommen. Er prüft außerdem, dass beide Lektionen über 64 Seeds keine doppelte Aufgabe enthalten.
   - Die Überspringregel aus ADR 0037 prüfen `voice-skip.test.ts` und `voice-schema.test.ts` jetzt an einer gekennzeichneten Testkopie des Katalogs (`src/testing/voice-fixture.ts`).
   - Im Katalog steht außerhalb der Chor-Einheit keine Lektion mit Sing- oder Nachspielaufgabe mehr.

## Folgen

- Katalog und Fähigkeitsplan 40 → 41. Zwölf Datensätze ändern ihren Prüfwert: zwei Lektionen, zwei Übungssätze, zwei Fähigkeiten, drei Karten, zwei Artikel und die Einheit `aural.l3.dictation`. Die dritte Karte ist `card-contour`; ihr Text ist genauer gefasst, damit die Wissenssuche den Diktatartikel weiter findet. Alle stehen auf `entwurf`; Prüfeinträge für die Stufen 3–4 gibt es noch nicht.
- Die Engine für SIGHT_SING, SING_INTERVAL, PLAY_BACK und CHOIR_PART bleibt unverändert. Ihre Lösungstexte prüft `answer-label.test.ts`.
- Kehrt das Mikrofon zurück, kommen Sing- und Nachspielaufgaben als eigene Lektionen mit eigener Fähigkeit zurück, mit Fachprüfung und echter Geräteabnahme (ADR 0037).
- Die Befunde A8 (Hörstufe 4 mit denselben Parametern wie Stufe 3) und G-05/A12 (Struktur) bleiben offen und gehören zu den Paketen N-D und N-S.

## Verworfene Alternativen

- **Singaufgaben behalten, nur im Release ausfiltern:** Die Lektionen würden ohne Mikrofon Fähigkeiten ausweisen, die niemand übt. Das gleiche Argument wie in ADR 0088 (B).
- **Chor-Einheit in eine eigene Stufe verschieben:** Das Schema erlaubt je Bereich nur eine Stufe je Nummer. Eine Scheinstufe würde den Lernpfad und die Stufenzählung verfälschen.
- **Chor-Einheit in Höraufgaben umbauen:** Das wäre eine neue Fähigkeit mit neuen Inhalten. Phillip hat sich für das Herausnehmen entschieden.
