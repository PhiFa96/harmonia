# P3.19 – Wissensbasis v2

## Artikel und Freigabe

P3.15 und P3.16 haben bereits zwölf Stufe-3- und dreizehn Stufe-4-Artikel angelegt. Jeder hat vier Originalabschnitte in Deutsch, US- und UK-Englisch. Dazu gehören Musikgeschichte und Quellenkritik (`history.l3.methods.article`, `history.l4.survey.article`). Alle 25 Artikel sind `entwurf`. Der öffentliche Katalog und Suchindex enthalten weiterhin keine dieser Texte. Die Inhalts-Pipeline und native, auf den Snapshot gebundene Quellenzitate bleiben die Freigabegrenze.

Die getrennte fachliche Prüfung nach ADR 0005 ist für alle 25 Artikel erforderlich. Besonders zu prüfen sind Funktions- und Kadenzbegriffe, modaler Grundtonbezug, Septakkord-Schreibweisen, transponierende Instrumente, Generalbass, historische Epochenbehauptungen, Edition/Aufnahme/Werkdatum und die Grenzen schematischer Sonatenform. Die Literaturhinweise in den [Stufe-3](stufe-3-vollstaendig.md)- und [Stufe-4](stufe-4-vollstaendig.md)-Übergaben sind Prüfansätze, keine bereits abgeglichenen Belege. Claudes Review muss jede Sachbehauptung und Übersetzung am Originalartikel prüfen und erst danach den Inhaltsstatus freigeben.

## Suche

`tools/knowledge-queries-v2.ts` enthält zu jedem der 25 Artikel eine direkte und eine umformulierte Frage in drei Sprachfassungen: 150 Abrufe. `pnpm check:knowledge:v2` prüft Artikel- und Sprachabdeckung ohne Datenbank. `pnpm knowledge:sync --preview` und `pnpm db:test:knowledge:v2` prüfen nach Anwendung der Migrationen die echte lokale Supabase-Suche. Der P2.18-Katalog und seine 29 alten Suchfragen bleiben eingefroren. Der separate Tutor-Katalog v2 enthält zusätzlich 50 Quellenfälle mit verlangtem Artikel und nativer Zitatprüfung.

Die bisherige PostgreSQL-Volltextsuche fand bei einer Messung 130/150 neue Fragen innerhalb des tatsächlichen 6-Dokumente-/6000-Byte-Budgets. Die additive Migration `20261020020000_knowledge_search_v2.sql` ergänzt den FTS-Rang um `pg_trgm`-Ähnlichkeit zu Titel und Abschnittsüberschrift. Die Ähnlichkeit verwendet höchstens die ersten 512 Zeichen der Frage. Die Dokumentauswahl sichert zunächst bis zu drei verschiedene Artikel und füllt dann verbleibende Plätze nach Rang. Treffer bleiben auf den exakten Katalog-Snapshot und die angefragte Sprache beschränkt; der Modelltext kommt weiterhin aus dem versionierten Katalog.

Die neue Funktion und 1014 Vorschauabschnitte wurden in einem isolierten PostgreSQL 16 mit denselben deutschen/englischen FTS-Konfigurationen geprüft: 150/150 neue Fragen und 87/87 bisherige Fragen fanden ihren Zielartikel innerhalb des Dokumentbudgets. Ein unbekanntes Thema lieferte null Treffer, ein veralteter Snapshot blieb `stale`. Das war eine Prüfung der echten SQL-Funktion und lokalen Auswahl, aber kein vollständiger Supabase-Migrations-/RLS-Test und kein Produktions-Latenzwert. Der lokale Supabase-Start dieser Cloud scheiterte beim Postgres-Image am Speicherplatz; die vollständige DB- und Tutor-API-Prüfung bleibt für den Integrationslauf offen.

`pgvector` wird für diesen Katalog vorerst nicht eingeführt: Die messbare Suchlücke ist mit FTS plus Trigramm behoben. Das ist keine Aussage über unbegrenzte freie Fragen. Bei späteren unabhängigen, fachlich geprüften Paraphrasen oder nach Inhaltsfreigabe die Trefferquote erneut messen. Erst wenn relevante Artikel dann nicht zuverlässig im Dokumentbudget erscheinen, Embedding-Modell, Datenfluss, Versionsbindung, Kosten und `pgvector` gegen die bestehende Suche prüfen.

## Antwort-Abnahme

Ein gefundener Artikel allein belegt noch keine korrekte Tutorantwort. Die 50 neuen Quellenfälle brauchen unabhängige Katalog- und Antwortreviews sowie einen echten Lauf mit geprüftem Anthropic-Modell/Tarif. Jede fachliche oder historische Behauptung muss durch den konkreten zitierten Abschnitt gedeckt sein; ohne geeignete Quelle muss der Tutor die Lücke benennen. Solange alle Artikel Entwürfe sind, bleiben sie nur in der lokalen Vorschau verfügbar. Claude Code übernimmt Fachreview, CI, Migration und PR-Integration; Codex erstellt hier weder PR noch Merge.

Der vollständige v2-Katalog umfasst nach P3.19 **315 Fälle**. Mit zwei synthetischen Varianten in drei Sprachfassungen liefen **1.890/1.890** Dialoge technisch durch. Die Bewertung meldet `reviewed: 0`, `releaseEligible: false` und keine Rollen- oder Kontingentempfehlung. Typprüfung, Lint, Wissensbasis-Smoke, Benchmark-Smoke und der unveränderte P2.18-Katalog bestanden lokal. Diese Zahlen messen keine Qualität echter Tutorantworten.

## Fachfremde Suchfragen (M2, 30.11.2026)

Der Negativkatalog enthält je 20 Fragen auf Deutsch, US- und UK-Englisch. Ohne
Aufgaben- oder Fähigkeitskontext soll das an den Tutor übergebene Dokumentpaket
leer bleiben. `pnpm db:test:knowledge:v2` gibt die Quote aus. Mit
`pnpm db:test:knowledge:v2 --strict-negatives` werden die fehlgeschlagenen Fälle
mit ihren Artikelkennungen als Testfehler ausgegeben.

Für die Schwellenmessung wurde der aktuelle Vorschauindex in eine separate
PostgreSQL-17.12-Instanz eingespielt. Pro Messpunkt änderte sich nur die
Trigramm-Bedingung der aktuellen Suchfunktion. Bewertet wurde das Ergebnis
von `selectKnowledgeChunks` mit unverändertem Dokumentbudget.

| Trigramm-Schwelle | Ohne Quellen (DE) | Ohne Quellen (US) | Ohne Quellen (UK) | Positivfälle im Dokumentpaket |
| --- | --- | --- | --- | --- |
| 0,25 | 0/20 | 0/20 | 0/20 | 285/285 |
| 0,35 | 2/20 | 5/20 | 4/20 | 285/285 |
| 0,50 | 4/20 | 5/20 | 5/20 | 285/285 |
| 0,75 | 4/20 | 5/20 | 5/20 | 285/285 |
| 1,00 | 4/20 | 5/20 | 5/20 | 285/285 |

Die 285 Positivfälle umfassen 87 ältere und 198 neue Abfragen
(150 für Stufen 3–4 und 48 für Stufe 5). Bei 1,00 ist der
Trigramm-Zulassungspfad vollständig deaktiviert, und 46 Fragen erhalten
weiterhin Quellen über die Volltextsuche. Deren Treffer bleiben bei jeder
niedrigeren Schwelle ebenfalls zulässig. P3-29.01 bleibt offen und die
Suchfunktion behält 0,25.

## Relevanzgrenze (30.11.2026)

Die Abdeckung und der Suchrang trennen die Themenfragen und fachfremden
Fragen in der Vorschau nicht zuverlässig. Kein Kandidat erfüllte die beiden
Vorgaben für den Abstimmungssatz. P3-29.01 bleibt offen. Der laufende Tutor
verwendet die bestehende Zulassungsregel.

**Ergebnis nach Prüfsatz (Claude Code, 30.11.2026):** Die beste Grenze mit
allen 285 Positivfällen wurde am unabhängigen Prüfsatz abgelehnt und nicht
übernommen. Der Prüfsatz ist damit verbraucht.
[Prüfsatzmessung](#prüfsatzmessung-claude-code-30112026).

### Abstimmungssatz

PostgreSQL 17.12 mit dem Katalog-33-Vorschauindex. In jeder Zeile zählen
Positivfälle mit erwartetem Artikel im Dokumentpaket und Negativfragen mit
leerem Paket. Vorausgesetzt sind 285/285 Positivfälle und mindestens 57/60
leere Negativfälle.

| Kandidat | Abdeckung `c` | Mindestscore `s` | Positivfälle | Negative ohne Quellen |
| --- | --- | --- | --- | --- |
| Bestehende Suche | | | 285/285 | 0/60 |
| K1 Volltextabdeckung | 0,34 | | 285/285 | 39/60 |
| K1 Volltextabdeckung | 0,50 | | 285/285 | 39/60 |
| K1 Volltextabdeckung | 0,67 | | 285/285 | 44/60 |
| K2 plus Präfix ab vier Zeichen | 0,34 | | 285/285 | 39/60 |
| K2 plus Präfix ab vier Zeichen | 0,50 | | 285/285 | 39/60 |
| K2 plus Präfix ab vier Zeichen | 0,67 | | 285/285 | 44/60 |
| K3 Mindestscore | | 0 | 285/285 | 14/60 |
| K3 höchste Grenze mit allen Positivfällen | | 3,516667¹ | 285/285 | 54/60 |
| K3 beste Abdeckung bei mindestens 57 leeren Negativen | | 3,770670¹ | 280/285 | 57/60 |
| K4 für jedes der drei `c` aus K2 | 0,34 / 0,50 / 0,67 | 3,516667¹ | 285/285 | 54/60 |
| K4 für jedes der drei `c` aus K2 | 0,34 / 0,50 / 0,67 | 3,770670¹ | 280/285 | 57/60 |

¹ Zur Darstellung gerundet. Für K3 und alle drei K4-Varianten muss
`s` streng über `3.7688171466191607` liegen, damit wenigstens 57
Negativfragen leer bleiben. Mindestens eine Positivfrage verliert bereits
oberhalb von `3.516666758060455` alle Abschnitte ihres Zielartikels.
Die beste gemessene Grenze mit 57 leeren Negativen war
`3.770669827858607`. Das Werkzeug prüfte 4.749 Konfigurationen. Exakte
Treffer und Fähigkeiten bleiben bei K1/K2 unabhängige Zulassungspfade.
Bei K3/K4 gilt der Mindestscore für Treffertypen ohne Fähigkeitsbezug.
Trigramm-Ähnlichkeit über 0,25 lässt in den Kandidaten nur bei zusätzlicher
Lexemabdeckung oder exakter Übereinstimmung zu.

Der öffentliche Index wurde separat mit demselben Katalog geladen. Er
enthält null freigegebene Abschnitte und liefert für den Abstimmungssatz
leere Pakete. Das ist ein Nachweis für die leere Veröffentlichung und
liefert keine Aussage zur Relevanz bei einem befüllten öffentlichen Index.

#### Fehlfälle am besten Punkt mit 57 leeren Negativen

| Sprache | Frage | Erwarteter Artikel | Gelieferte Artikel |
| --- | --- | --- | --- |
| DE | Wie schreibe ich gehörten Rhythmus und Tonhöhen auf? | `aural.l3.dictation.article` | `aural.l1.pulse-rhythm.article`, `aural.l2.rhythm-detail.article` |
| US, UK | What chord progression makes a plagal close? | `harmony.l3.cadences.article` | leer |
| US, UK | What does the overtone series explain about a pure fifth? | `acoustics.l4.tuning.article` | leer |
| DE | Wie zähle ich beim Tennis die Punkte? | leer | `rhythm.l2.dotted-tied.article`, `aural.l2.rhythm-detail.article` |
| US, UK | How does tennis scoring work? | leer | `analysis.l4.score.article`, `aural.l1.pulse-rhythm.article`, `analysis.l5.methods.article` |

### Unabhängiger Prüfsatz

[`tools/knowledge-relevance-queries.ts`](../../tools/knowledge-relevance-queries.ts)
enthält je 60 neue Positiv- und Negativfragen, gleichmäßig auf DE, US und
UK verteilt. Geprüft wurden Anzahl, Dublettenfreiheit, Fragewortlängen und
vorhandene Zielartikel. Bis zur Übergabe von Codex wurden keine
Prüfsatzfragen an die Suche geschickt; die einmalige Auswertung steht unter
[Prüfsatzmessung](#prüfsatzmessung-claude-code-30112026). `--holdout` verlangt eine auf dem Abstimmungssatz akzeptierte
und zum Index passende gespeicherte Regel. Für eine spätere Freigabe muss
diese Regel auf dem Prüfsatz mindestens 57/60 Positivfälle und 54/60 leere
Negativfälle erreichen.

### Reproduktion und nächster Versuch

Für das Messwerkzeug eine leere lokale Datenbank `knowledge_relevance`
im eigenen PostgreSQL-17-Testcluster mit dem Benutzer von `initdb`
anlegen. Das Werkzeug richtet `pg_trgm` und die benötigten Testrollen
transaktional ein. Die Spuren und Ergebnisse
werden unter `artifacts/quality/knowledge-relevance/` gespeichert.
`tuning-features.jsonl` enthält beide Lanes, Rohmerkmale und die
ausgewählten Artikel. Die Schlüssel `1` und `4` unter `hits` bezeichnen
die Mindestlänge der Lexeme für Präfixsuche. `tuning.json` enthält die Grenzwerte, Kennzahlen und
Fehlfälle für die Score-Grenzen. Das Werkzeug prüft die Rohtreffer und
Ränge gegen den produktiven SQL-Stand im lokalen Datenbankabbild und
führt die Datenbankeinrichtung in einer zurückgerollten Transaktion aus.

```bash
HARMONIA_KNOWLEDGE_MEASURE_SOCKET=/pfad/zum/postgres-socket \
  HARMONIA_KNOWLEDGE_MEASURE_PORT=5432 node tools/knowledge-relevance-measure.mjs
```

### Prüfsatzmessung (Claude Code, 30.11.2026)

**Reproduktion.** Auf einem separaten PostgreSQL 16 mit demselben
Werkzeug und Katalog 33 ergeben sich dieselben Kennzahlen wie auf
PostgreSQL 17.12: 285/285 Positivfälle und 54/60 leere Negativfälle bei
`s = 3.516666758060455`, 280/285 und 57/60 bei `s = 3.770669827858607`.

**Vorgehen.** Die Auswahlregel des Werkzeugs wurde von 57 auf mindestens
54 leere Negativfälle gesenkt. Damit wählt der Abstimmungslauf K3 mit
`s = 3.516666758060455` (285/285, 54/60) und friert die Regel ein. Erst
danach wurde `--holdout` einmal ausgeführt. Die gesenkte Regel steht im
Werkzeug, damit die Auswertung reproduzierbar bleibt.

| Prüfsatz, je 60 Fragen | Positivfälle mit Zielartikel | Negativfälle ohne Quellen |
| --- | --- | --- |
| Bestehende Suche | 28/60 | 1/60 |
| K3, `s = 3.516666758060455` | 19/60 | 56/60 |
| Abnahmekriterium | mindestens 57/60 | mindestens 54/60 |

**Entscheidung nach ADR 0005: nicht übernommen.** P3-29.01 bleibt offen.

- Die Grenze liegt genau am schwächsten Positivfall des Abstimmungssatzes
  und ist an diesen angepasst. Am Prüfsatz verlieren neun weitere
  Positivfälle ihren Zielartikel.
- Entscheidend ist die geringe Trefferquote der bestehenden Suche bei frei
  formulierten Fragen: 28 von 60. Die Abstimmungsfragen verwenden
  überwiegend den Wortlaut der Artikel. Beispiele ohne Zielartikel bereits
  in der bestehenden Suche: „Welche weißen Tasten spiele ich, wenn D sich
  wie mein Zuhause anfühlen soll?“ (Kirchentonarten), „Gis oder As?“
  (Schreibweise) und „Why is the space from B to C so small on a piano?“
  (Klaviatur).
- Eine Score- oder Abdeckungsgrenze kann fehlende Treffer nicht
  herstellen. Eine Lösung braucht eine Suche, die Bedeutung statt
  Wortlaut vergleicht, oder einen anderen Zulassungsweg. Das ist eine
  eigene Architekturfrage für ein späteres Paket, ohne Zusage.
- Der Prüfsatz in `tools/knowledge-relevance-queries.ts` ist verbraucht.
  Ein neuer Ansatz braucht neue, unabhängig formulierte Prüffragen.
- Der öffentliche Index ist leer. Der Befund betrifft die Vorschau und
  wird für Ziel A relevant, sobald Stufe-1/2-Artikel freigegeben werden.

Die Rohdaten (`tuning.json`, `holdout.json`) liegen wie vorgesehen nur
lokal unter `artifacts/quality/knowledge-relevance/` und werden nicht
eingecheckt.

**Nächster Schritt.** Ein Dokumentfilter vor `knowledgeDocuments`, wie
er vor der Prüfsatzmessung vorgeschlagen wurde, reicht allein nicht aus.
Er kann nur vorhandene Treffer aussortieren und die geringe Trefferquote
frei formulierter Fragen (28/60) nicht erhöhen. Offen ist deshalb ein
bedeutungsbasierter Such- oder Zulassungsweg, gemessen an einem neuen,
unabhängig formulierten Prüfsatz. Verfahren und gegebenenfalls benötigte
Anbieter sind noch nicht entschieden (Architekturfrage, ohne Zusage).
Ein Dokumentfilter kann dabei als zusätzliche Stufe gegen fachfremde
Treffer weiter sinnvoll sein. Der vorhandene Hinweis ohne Quellen ist im
Tutor und in der App geprüft.
