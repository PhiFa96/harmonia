# W1 – Wissenssuche nach Bedeutung

**Entwurf, 02.12.2026 · P3-29.01.** Basis `8d46a5bd72d2f4e3a60a450861f64e711f319c41` (`main` nach #180). #181 war bei Arbeitsbeginn offen. Vorschauindex Katalog 33 mit 63 Artikeln und 1.119 Abschnitten. Davon sind 29 Artikel aus Stufe 1–2 für Ziel A relevant. Der öffentliche Index enthält 0 Artikel. [Bisherige Prüfsatzmessung](wissensbasis-v2.md#prüfsatzmessung-claude-code-30112026)

## Entscheidungsvorlage

V1 und V3 erreichen die Qualitätsgrenzen auf dem Abstimmungssatz deutlich nicht. P3-29.01 bleibt offen. Der nächste belegbare Vergleich ist V2 mit einem lokal verfügbaren mehrsprachigen Modell und V3 mit dieser Vektorsuche als zweitem Rangpfad. Die schwache lexikalische Fusion bleibt für die Reproduktion eingefroren. Für eine Freigabe braucht es einen unabhängigen Prüfsatz und gemessene Ressourcen unter der vorgesehenen Laufzeit. [ADR-Entwurf 0086](../decisions/0086-wissenssuche-nach-bedeutung.md)

## Messaufbau

- 120 frei formulierte Positivfragen mit jeweils genau einem vorhandenen Zielartikel. Pro Sprache 40 Fragen, davon 27 für Stufe 1–2 und 13 für Stufe 3–5. Die Sprachvarianten teilen eine Themenabsicht und verwenden unterschiedliche Formulierungen. Die Stichproben sind daher nicht unabhängig zwischen den Sprachen.
- 60 Negativfragen, je 20 pro Sprache. 36 liegen nah am Musikwortschatz, darunter Sport, Farb- und Gesprächston, Instrumentenkauf/-reparatur, Biografie, Rechte/Streaming und Raumakustik. Es gibt keine Zielstufe für Negativfragen. Der Bericht weist zusätzlich aus, welche Stufen in den ausgegebenen Fehlpaketen vorkommen.
- Normalisierte Dubletten, Sprachverteilung und Zielartikel werden beim Laden geprüft. Die britischen Formen verwenden das Glossar mit en-US-Rückfall. Der verbrauchte Prüfsatz wurde nicht als Eingabe geladen. [Abstimmungssatz](../../tools/knowledge-semantic-tuning.ts)
- Absatztreffer kommen durch denselben `selectKnowledgeChunks`-Pfad wie im Tutor und unterliegen dessen Dokument-, Artikel- und Bytebudget. Gezählt wird der Zielartikel im resultierenden Paket, bei Negativfragen das leere Paket. Ohne Lektionskontext gibt es keine `skillIds` als Anfrageverstärkung.
- PostgreSQL 17.12 läuft in einem separaten Cluster mit Unix-Socket, mit dem SQL der Wortsuche aus der Basis. Das Messwerkzeug baut den Index und die Alias-Tabelle in einer zurückgerollten Transaktion auf. Die p95-Latenz ist die lokale serielle Laufzeit je Anfrage einschließlich SQL und Paketauswahl. CPU ist die im Anfragefenster gemessene CPU-Zeit des Node-Prozesses. Sie umfasst auch Hintergrundarbeit von V8 und kann bei mehreren Threads höher als die Wanduhrzeit sein. RSS ist der absolute Speicherstand des Node-Clients nach der Anfrage. PostgreSQL-CPU/-Speicher und Edge-Inferenz sind darin nicht enthalten. Die Varianten laufen nacheinander. Gemeinsame Caches und der Speicher der vorausgegangenen Messungen beeinflussen die RSS-Werte.

## Variantenvergleich

| Variante | Zielartikel / 120 | Leer / 60 | p95 lokal | p95 Node-CPU / RSS | Kosten und Datenfluss | Wartung und Deno/Edge | Sprachgleichwertigkeit |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Basis · Wortsuche | 49 | 0 | 59,37 ms | 2,58 ms / 156,71 MiB | Kein zusätzlicher Anbieter, PostgreSQL | Bestehender Deno- und Edge-Pfad | Abweichungen zwischen den Sprachstichproben |
| V1 · Themenaliase | 52 | 0 | 117,53 ms | 7,47 ms / 157,46 MiB | Lokal, zusätzlicher SQL-Aufwand | Katalogpflege und Glossarzuordnung, SQL-Prototyp mit Node gemessen | DE 12, US 15, UK 25 von je 40 |
| V2 · E5-small bzw. Edge-GTE | Offen | Offen | Offen | Nicht messbar | Lokales Inferenz- und Indexbudget, keine zusätzliche Übermittlung bei lokalem Betrieb | Gewichte/Revision und Offline-Inferenz pflegen. Edge-GTE dokumentiert, Modellstart lokal blockiert | Keine Messung je Sprache. GTE für Englisch ausgewiesen |
| V3 · Wortsuche + V1 | 8 | 60 | 168,77 ms | 3,03 ms / 132,34 MiB | Lokal, zwei Suchabfragen | Schwelle und Fusion erneut prüfen, Node-Prototyp. Keine Laufzeitmessung in Deno/Edge | DE 2, US 2, UK 4 von je 40 |
| V4 · Verzeichnis, **Simulation** | 1 | 16 | 0,27 ms | 3,75 ms / 183,76 MiB | Cache-Preisbeispiel unten. Live-Variante hätte Modellübermittlung | Verzeichnis und Werkzeugvertrag pflegen. Nur lokale Mechanik unter Node gemessen | Aus der Fixture nicht bewertbar |
| V5 · externer Einbettungsdienst | Offen | Offen | Offen | Offen | Preisbeispiel und Datenfluss unten, Nutzerfrage verlässt das System | Anbieterbetrieb und Vertrag, Deno-/Edge-Eignung ungeprüft | Keine Messung |

Der vollständige lokale Abstimmungslauf der verfügbaren Varianten dauerte **60,89 s**, einschließlich Indexaufbau, 102 Schwellenpunkten und Rollback. Der vorherige Lauf mit byte-identischen Fragendaten erzielte dieselben Trefferzahlen in 60,94 s.

V1 verwendet die katalogisierten Lernziele in Form der lokalisierten Titel der Fähigkeiten, die der Artikel tatsächlich referenziert. Für ausgewählte Artikel ergänzt die Zuordnung passende Glossarschlüssel aus denselben Themen. Das SQL fügt einen A-gewichteten Themenvektor zur vorhandenen FTS hinzu. Trigrammähnlichkeit kann auch einen Themenalias treffen. Die Zuordnung entstand vor dem ersten Suchlauf. `topic-provenance.json` enthält **für alle 63 Artikel in allen drei Sprachen** die Artikel-ID, den Titelschlüssel, die einzelnen Fähigkeiten mit Schlüssel und Wortlaut sowie die ergänzten Glossarschlüssel und den verwendeten Alias-Text. [Quellenzuordnung](../../tools/knowledge-semantic/topics.mjs) · [FTS-Prototyp](../../tools/knowledge-semantic/database.mjs)

V3 fusioniert die jeweils ersten 24 Abschnittstreffer der bestehenden Suche und von V1 mit Reciprocal Rank Fusion (`k = 60`). Die Zulassung prüft das Maximum aus normalisierter Begriffabdeckung und Trigramm-Wortähnlichkeit zu Titel, Überschrift oder Aliasen. Das Raster umfasst 102 Grenzen von 0 bis 1,01. Qualifizierende Punkte haben Vorrang. Danach entscheiden der Mittelwert aus Positiv- und Negativquote und bei Gleichstand die höhere Schwelle. Dieses Verfahren und die negativen Abstände zum schwächsten Positivfall stehen im Messbericht. [Auswertung](../../tools/knowledge-semantic/results.mjs)

### Verteilung und Fehlfälle

Alle Zellen der Sprachübersicht nennen **Positivtreffer / leere Negativpakete**, je 40 Positiv- und 20 Negativfragen.

| Variante | DE | en-US | en-GB | Nahe Negative leer / 36 |
| --- | ---: | ---: | ---: | ---: |
| Basis | 12 / 0 | 13 / 0 | 24 / 0 | 0 |
| V1 | 12 / 0 | 15 / 0 | 25 / 0 | 0 |
| V3 | 2 / 20 | 2 / 20 | 4 / 20 | 36 |
| V4 (Simulation) | 1 / 4 | 0 / 5 | 0 / 7 | 11 |

| Variante | Stufe 1 / 39 | Stufe 2 / 42 | Stufe 3 / 18 | Stufe 4 / 12 | Stufe 5 / 9 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Basis | 20 | 20 | 4 | 0 | 5 |
| V1 | 22 | 22 | 3 | 0 | 5 |
| V3 | 5 | 2 | 0 | 0 | 1 |
| V4 (Simulation) | 0 | 1 | 0 | 0 | 0 |

Bei **0,66** erreicht V3 8/120 Positivtreffer und 60/60 leere Pakete. V3 liefert ohne die Schwelle 48/120 und 0/60. Der beste Punkt unter den geforderten Negativquoten insgesamt und je Sprache liegt bei **0,51** mit 14/120 und 55/60. Keine Grenze qualifiziert sich. Für **27 Positivfragen** fehlt der Zielartikel bereits in der Kandidatenunion aus beiden Ranglisten. Der schwächste noch vorhandene Zielartikel liegt bei **0,20833**, also **0,45167 unter** der eingefrorenen Schwelle. Selbst oberhalb der Schwelle kann der gemeinsame Paketrahmen einen Zielartikel verdrängen.

| Frage (gekürzt) | Erwartung | Basis | V1 | V3 (0,66) |
| --- | --- | --- | --- | --- |
| DE · „Wie erkenne ich bei den fünf Strichen …?“ | `notation.l1.staff.article` | 4 andere Artikel | 4 andere Artikel | leer |
| US · „… right before the two raised keys?“ | `notation.l1.keyboard.article` | 5 andere Artikel | Zielartikel im Paket | 1 anderer Artikel |
| UK · „… while the singer fits in extra syllables?“ | `rhythm.l1.pulse.article` | 5 andere Artikel | 5 andere Artikel | leer |
| DE · „Wie zählt der Schiedsrichter die Sekunden beim Boxen?“ | Leer | 5 andere Artikel | 5 andere Artikel | leer |
| UK · „… budget for a second-hand digital piano?“ | Leer | 4 andere Artikel | 5 andere Artikel | leer |

Die vollständige Fehlfalltabelle in `tuning.json` enthält Frage, Sprache, Zielartikel, Stufe und tatsächlich ausgewählte Artikel. Die Sprachdifferenzen sind Befunde dieses Satzes. Eine allgemeine Aussage über die Gleichwertigkeit braucht unabhängige Stichproben.

## V2 · Offline-Modelle und Runtime

- `intfloat/multilingual-e5-small` ist MIT-lizenziert. Laut Modellkarte hat es 384 Dimensionen, verarbeitet 94 Sprachen und erwartet `query:` und `passage:` auch bei deutschsprachigem Text. Die Cloud meldete HTTP 403 für den direkten Zugriff auf `model.safetensors` und die Modellkonfiguration. Ein E5-Vektorlauf mit Artikelabschnitten und Lernfragen bleibt offen. [E5-Modellkarte](https://huggingface.co/intfloat/multilingual-e5-small)
- Das eingebaute `Supabase.ai.Session('gte-small')` ist für die Edge Runtime dokumentiert. Das Modell ist MIT-lizenziert und für Englisch ausgewiesen. Im lokalen Edge-Image v1.80.0 scheiterte der isolierte Aufruf mit `failed to download`. Die beiden im Quellcode dieser Version hinterlegten Modell- und Tokenizer-URLs antworteten direkt mit HTTP 403. Damit fehlen Vektorwerte, Trefferquoten für DE, en-US und en-GB, p95-Latenz sowie CPU und Speicher je Embedding. Eine Freigabe für Deutsch wäre selbst bei lokal funktionierendem Download separat zu begründen. [Supabase-API](https://supabase.com/docs/guides/functions/ai-models) · [Runtime-Quellcode v1.80.0](https://github.com/supabase/edge-runtime/blob/v1.80.0/ext/ai/consts.rs) · [GTE-Modellkarte](https://huggingface.co/Supabase/gte-small)
- Der verfügbare Supabase-PostgreSQL-Build lief separat auf 17.12 mit `pgvector` 0.8.2. Drei synthetische Vektoren ergaben die erwartete Cosinusreihenfolge `1,3,2`. Rollback entfernte die Extension und die Testtabelle. Das ist eine DB-Funktionsprobe. Der Satz enthält dadurch keine Modell-Embeddings.
- Für den nächsten Messlauf Modellrevision, Dateiprüfsummen, Tokenisierung und Normalisierung dokumentieren. Absatzvektoren lokal erzeugen, die Vorschauabschnitte nach Sprache filtern und per Cosinusabstand in `pgvector` ordnen. Embeddings je Frage unter Deno bzw. in der lokalen Edge Runtime auf CPU-Zeit und RSS messen. Aufwärm- und Kaltstart separat erfassen. Bei parallelen Anfragen pro Worker die kumulierte CPU und die maximale Speicherbelegung messen. Die gehostete Obergrenze beträgt 2 s CPU je Worker, kein veröffentlichter Softwert für Retirement. Der übrige Tutor teilt dieses Budget. [Edge-Limits](https://supabase.com/docs/guides/functions/limits) · [T-Flake-2](../quality/m2-befunde/triage.md#t-flake-2--runtime-grenzen-02122026)

## V4 · Simulierte Verzeichnisauswahl und Kosten

Die Versuchsanfrage enthält pro Sprache ein Verzeichnis aus Artikel-ID, Titel und Kurzthemen in einem Systemtextblock mit Cache-Markierung. Der simulierte Adapter wählt deterministisch einen vorhandenen Eintrag oder eine leere Liste anhand eines Hashs der Frage. Der lokale Werkzeugpfad löst nur gültige IDs in Abschnitte derselben Sprache auf und nutzt das bestehende Paketbudget. Die Messquote beschreibt nur die Übereinstimmung der Fixture mit dem Satz. Laufzeit, CPU und Speicher enthalten keine Modellinferenz.

| Sprache | Bytes | Tokens (Legacy) | USD / 1.000 normale Inputs | USD / 1.000 Cache-Schreibvorgänge (5 min) | USD / 1.000 Cache-Treffer |
| --- | ---: | ---: | ---: | ---: | ---: |
| de | 16275 | 5200 | 5,200 | 6,500 | 0,520 |
| en-US | 15487 | 3555 | 3,555 | 4,444 | 0,356 |
| en-GB | 15400 | 3582 | 3,582 | 4,478 | 0,358 |

Preisabruf **02.12.2026**, Rechenbeispiel Claude Haiku 4.5. Pro 1 Mio. Basiseingabetokens 1 USD, 5-Minuten-Cache-Schreiben 1,25 USD, Cache-Treffer 0,10 USD. Die Zahlen enthalten nur den Verzeichnistext. Werkzeugdefinition, weitere Promptblöcke, Antworttokens und Cache-Trefferrate kommen bei einer künftigen Messung hinzu. Die Tokenzählung nutzt `@anthropic-ai/tokenizer@0.0.4` (Apache-2.0) ausschließlich als isolierte devDependency. Die Ergebnisse sind Zählwerte des älteren Referenztokenizers und nur grobe Schätzwerte für heutige Claude-Modelle. Cache-Fähigkeit hängt vom tatsächlichen Gesamtpräfix und dem Modellminimum ab (4.096 Tokens bei Haiku 4.5). [Offizielle Preisliste](https://platform.claude.com/docs/en/about-claude/pricing) · [Cache-Regeln](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) · [Grenzen des Tokenizers](https://github.com/anthropics/anthropic-tokenizer-typescript)

Eine spätere manuelle Abnahme prüft mit synthetischen Testfragen den tatsächlichen Tokenverbrauch, die Cache-Übereinstimmung je Sprache, Werkzeugwahl, leere Treffer und Kosten eines realen Durchlaufs. Dieser Entwurf bewertet ausschließlich die lokale Mechanik.

## V5 · Externer Embedding-Anbieter

Beispiel für die M3-Entscheidung ist OpenAI `text-embedding-3-small`. Der Tutor-Server würde die minimierte, bereinigte Frage an den Embedding-Endpunkt übertragen. Der Anbieter liefert einen Vektor zurück. Die Suche und Quellenauflösung würden intern stattfinden. Artikel-Embeddings würden offline vorbereitet oder separat aus freigegebenen Artikeltexten erzeugt. Konto-ID, Verlauf und Lernprofil sind für den Vektorabruf entbehrlich. Freitext kann dennoch personenbezogene Angaben enthalten. Vor einer Umsetzung sind Zweck und Rechtsgrundlage, AV-Vertrag nach Art. 28, Unterauftragsverarbeiter, Verarbeitungsregion/Übermittlungen, Löschfristen und Informationspflichten in M3 zu prüfen. Laut Anbieter dient `/v1/embeddings` regulär keiner Trainingsverwendung, hat standardmäßig bis zu 30 Tage Missbrauchsprotokolle und ist für Zero Data Retention berechtigt. Verfügbarkeit und vertragliche Aktivierung der passenden regionalen Verarbeitung sind gesondert zu prüfen. [Datenkontrollen](https://developers.openai.com/api/docs/guides/your-data) · [Datenregionen](https://developers.openai.com/api/docs/guides/data-residency) · [AV-Vertrag](https://openai.com/policies/data-processing-addendum/)

Preisabruf **02.12.2026**. Standardpreis 0,02 USD je 1 Mio. Tokens. Bei angenommenen 100 Tokens pro Frage und 100.000 Fragen sind das 0,20 USD reine Einbettungskosten, zuzüglich einmaliger Indexierung, Infrastruktur und eventueller Tarif- oder Regionsaufschläge. Qualität, Latenz, reale Kosten und rechtliche Zulässigkeit wurden in W1 nicht gemessen bzw. entschieden. [Offizielle Modellpreisliste](https://developers.openai.com/api/docs/models/text-embedding-3-small)

## Reproduktion und unabhängiger Prüfsatz

Mit Node 22 und einem **eigenen PostgreSQL-17-Testcluster** eine leere Datenbank `knowledge_semantic` anlegen. Der Benutzer braucht Rechte für die temporäre Abbildung der Supabase-Rollen und für `pg_trgm`. Der Client nimmt nur eine bestehende lokale Unix-Socket-Datei an. `HARMONIA_KNOWLEDGE_MEASURE_USER` ist optional, Standard ist der lokale Shell-Benutzer. Standardport ist 5432, bei Bedarf `HARMONIA_KNOWLEDGE_MEASURE_PORT` setzen. Das optionale Werkzeugpaket dient der Tokenzählung in V4. Es gehört nicht zum pnpm-Workspace oder zu den Pflichtjobs.

```bash
pnpm install --frozen-lockfile
npm ci --prefix tools/knowledge-semantic --ignore-scripts
export HARMONIA_KNOWLEDGE_MEASURE_SOCKET=/pfad/zum/testcluster-socket
node tools/knowledge-semantic-measure.mjs
```

`tuning.json` enthält Kennzahlen nach Sprache und Stufe, das Schwellenraster und die vollständige Fehlfallliste je Variante. Die Provenienz von Index, Aliasen und Messcode bindet `frozen-rule.json` an den Abstimmungslauf. Ein erneuter Abstimmungslauf akzeptiert dieselbe Regel, überschreibt sie jedoch nicht. Alle Ausgaben liegen im ignorierten Verzeichnis `artifacts/quality/knowledge-semantic/`.

Claude erstellt einen neuen externen JSON-Prüfsatz. Das Format entspricht dem Abstimmungssatz als Datenobjekt mit `positive` und `negative`. Jeder Datensatz enthält `locale` (`de`, `en-US` oder `en-GB`), `question` und `article` (Artikel-ID oder `null`). Negativfragen können `near` markieren. Beide Fragetypen müssen in allen drei Sprachen vorkommen. Zielartikel und normalisierte Dubletten werden geprüft, einschließlich Überschneidungen mit dem Abstimmungssatz.

```bash
node tools/knowledge-semantic-measure.mjs --holdout /pfad/zum/unabhaengigen-pruefsatz.json
```

Der Aufruf bindet die Eingabedatei per SHA-256 und reserviert den einmaligen Lauf vor der ersten Suchanfrage in `holdout-attempt.json`. `holdout.json` enthält die Bewertung mit der zuvor gewählten Regel. Die Abnahme verlangt **mindestens 95 % Positivfälle und 90 % leere Negativfälle insgesamt** und **je Sprache mindestens 90 % bzw. 85 %**. Ein verfehltes Kriterium ergibt Exit-Code 1. Der eingefrorene W1-Punkt ist ausdrücklich ein Diagnosepunkt unterhalb der Abstimmungskriterien. Kein neuer Prüfsatz wurde in W1 erstellt oder ausgewertet.

## W2 – Lokale Vektorsuche (03.12.2026)

**Entwurf · von Claude gemessen, keine Regel qualifiziert.** Die Codex-Umgebung blockierte die Modellbeschaffung (Tabelle unten). Claude hat die vorab festgelegte Messung am 03.12.2026 in der eigenen Umgebung ausgeführt ([Ergebnis](#messung-durch-claude-03122026)). Basis `a5085c10ccd03896566274cf6f4d7425027271e7` aus PR #182, der bei Beginn offen war. Der W1-Abstimmungssatz bleibt mit 120 Positiv- und 60 Negativfragen die Grundlage. Seine Datei `tools/knowledge-semantic-tuning.ts` hat SHA-256 `9a353a2f57e5f56e72da1f99f67921325c8ef106f24f99e262860bbbc70e5786`.

| Zugriff (Codex-Umgebung) | Beobachtung am 03.12.2026 | Ergebnis |
| --- | --- | --- |
| `huggingface.co` · E5-Revisionsmetadaten und GTE-ONNX | HTTPS-CONNECT mit HTTP 403, `curl` Exit 56 | Cloud-Egress blockiert beide Aufrufe vor dem Zielserver. Keine Modellbytes, Revision oder Dateiprüfsummen verifiziert |
| `us.aws.cdn.hf.co` · vorgesehener CDN-Host | Fehlt ebenfalls in der wirksamen Allowlist | Kein Redirect erreicht und kein CDN-Download ausgeführt |
| Antrag auf beide konkreten Hostfreigaben | Cloud-Tool meldet `INVALID_ARGUMENT` und verweist auf die veröffentlichte Umgebungskonfiguration | Die beiden Einträge brauchen eine Freigabe in der Quellkonfiguration der Cloud-Umgebung |

Der E5-Kandidat ist `intfloat/multilingual-e5-small` (MIT laut Modellkarte). Die angegebene Revision `614241f622f53c4eeff9890bdc4f31cfecc418b3` ist der zu verifizierende Stand. Sobald die Beschaffung möglich ist, von der verifizierten Revision `onnx/model.onnx`, Tokenizer und tatsächlich benötigte Konfigurationsdateien beziehen. Modellmanifest mit Dateigröße und SHA-256 versionieren, Gewichte ausschließlich im ignorierten Cache speichern. Vor jeder Nutzung Größe und Prüfsumme abgleichen. Nur die beiden genannten Hosts verwenden. Für GTE gilt derselbe Beschaffungsblocker. Seine Ergebnisse würden als Englisch-Vergleich geführt. [E5-Modellkarte](https://huggingface.co/intfloat/multilingual-e5-small) · [GTE-Quellpfade der lokalen Edge Runtime](https://github.com/supabase/edge-runtime/blob/v1.80.0/ext/ai/consts.rs)

### Vergleichsstand

Die ersten fünf Zeilen zeigen den Stand aus W1.

| Variante | Zielartikel / 120 | Leer / 60 | p95 lokal |
| --- | ---: | ---: | ---: |
| W1 · Wortsuche | 49 | 0 | 59,37 ms |
| W1 · V1 Themenaliase | 52 | 0 | 117,53 ms |
| W1 · V3 Wortsuche + V1 bei Schwelle 0,66 | 8 | 60 | 168,77 ms |
| W1 · V4 Verzeichnis, Simulation | 1 | 16 | 0,27 ms reine Fixture-Mechanik |
| W1 · V5 externer Dienst, Dokumentation | – | – | – |
| W2 · V2 E5 bei Schwelle 0,84 | 55 | 59 | nicht getrennt gemessen |
| W2 · V3b Wortsuche + E5 bei Schwelle 0,84 | 59 | 59 | 31,69 ms |
| W2 · V2 GTE, nur en-US/en-GB, Schwelle 0,85 | 42 / 80 | 40 / 40 | 34,22 ms |

### Vor dem Messlauf festgelegtes Verfahren

- **Index.** Aus Titel, Abschnittsüberschrift und Abschnittstext mit `passage:` Absatzvektoren für alle 1.119 Vorschauabschnitte bilden. Für Fragen `query:` verwenden. Mittelwert mit der Attention-Maske bilden und den Vektor L2-normalisieren. Revision, verifizierte Dateihashes, Abschnittszahl, Dimension, Speicherort und Bauzeit erfassen. Im separaten PostgreSQL-17-Testcluster per exakter Cosinusdistanz in `pgvector` sortieren, jeweils nach Sprache filtern und die Transaktion zurückrollen.
- **V2 und V3b.** V2 nimmt die besten 24 Abschnittskandidaten nach Cosinusähnlichkeit. V3b nimmt die Vereinigung dieser Liste mit den besten 24 Treffern der bestehenden Wortsuche. In beiden Varianten muss jeder Abschnitt die gleiche Cosinusschwelle erreichen. V3b bestimmt die Reihenfolge der zugelassenen Abschnitte mit Reciprocal Rank Fusion (`k = 60`) aus den ursprünglichen Ranglisten. Für reine Worttreffer wird die Cosinusähnlichkeit ebenfalls berechnet. Dadurch lässt sich getrennt ablesen, ob die Vektoren einen Kandidaten finden, die Schwelle ihn zulässt und die Rangfusion ihm einen Platz im Paket verschafft. Beide Varianten verwenden `selectKnowledgeChunks` mit dem bestehenden Paketbudget.
- **Abstimmung.** Cosinusschwellen von 0 bis 1 in Schritten von 0,01 prüfen. Ein zusätzlicher Diagnosepunkt verwendet die Ranglisten ohne Schwelle. Je Variante Kandidatenabdeckung vor der Schwelle, Zielartikel im Dokumentpaket, leere Negative und nahe Negative ausweisen. Positivtreffer nach Sprache und Zielstufe auswerten. Zu jedem Fehlfall Zielartikel und tatsächliche Ausgabe aufzeichnen. Je Positivfrage die höchste Ähnlichkeit eines Zielabschnitts im Kandidatensatz bestimmen. Den kleinsten dieser Werte minus Schwelle als Abstand berichten und fehlende Zielartikel separat zählen. Für E5 gelten mindestens 95 % Positivtreffer und 90 % leere Negativpakete insgesamt (114/120 bzw. 54/60) sowie 90 % bzw. 85 % pro Sprache (36/40 bzw. 17/20). GTE erhält eine eigene Auswertung für en-US/en-GB. Nur eine auf dem gesamten W1-Satz qualifizierte Regel kommt für den Prüfsatz infrage. Als Auswahlmaß unter qualifizierten Regeln den Mittelwert aus Positiv- und Negativquote verwenden. Bei Gleichstand erhalten die höhere Schwelle und danach die einfachere V2 Vorrang. Verfehlen alle Punkte das Kriterium, den nach demselben Maß besten Punkt als Diagnose berichten.
- **Ressourcen.** Ein isolierter Deno-Prozess bzw. lokaler Edge-Worker erfasst Modellladezeit und Prozess-CPU beim Kaltstart sowie die Speicherzunahme nach dem Laden. Bei mindestens 100 warmen Einzelanfragen CPU und Dauer als p50/p95 sowie die Spitzen-RSS ausweisen. Zehn parallele Anfragen an denselben Worker senden und kumulierte CPU sowie maximale RSS messen. Die gehostete Grenze von 2 s CPU je Worker ist ein gemeinsames Budget mit dem Tutor. Falls dieses Budget mit der gemessenen Last nicht plausibel eingehalten wird, bleiben ein getrennter Inferenzdienst und Vorberechnung Architekturentscheidungen für M3/M4. [Edge-Limits](https://supabase.com/docs/guides/functions/limits)
- **Versiegelter Prüfsatz (Claude, 03.12.2026).** Vor dem ersten V2-Lauf geschrieben und seitdem nicht gesucht: 60 Positivfragen (je Sprache 20, eigene Themen je Sprache, davon 16 aus Stufe 1–2) und 60 Negativfragen (je Sprache 10 nahe, 10 fachfremde). Datei nur lokal im ignorierten `artifacts/quality/knowledge-semantic-holdout/claude-holdout-w2.json`, SHA-256 `8f631ed9d0afb72a9152aea41a8198b7d65bbbeea07b293eefb19170ff2df2ef`. Formal geprüft: alle Zielartikel bekannt, 120 normalisiert eindeutige Fragen, keine Überschneidung mit dem W1-Abstimmungssatz. Er wird ausschließlich mit einer auf dem Abstimmungssatz qualifizierten, eingefrorenen Regel einmal ausgeführt.
- **Prüfsatz.** Eine qualifizierte W2-Regel bindet den Vorschauindex, Modell-ID und Revision, Gewichts- und Tokenizerprüfsummen sowie Messcode. Solange die Messung blockiert ist, existiert keine W2-Regel für `--holdout`. Die unabhängige Auswertung verbleibt bei Claude.

### Messung durch Claude (03.12.2026)

**Ergebnis.** Keine Regel erreicht die Abnahmekriterien. Der beste Punkt ist V3b mit E5 bei Cosinusschwelle 0,84: 59/120 Zielartikel und 59/60 leere Negativpakete. Gefordert sind 114/120 und 54/60. Es gibt keine eingefrorene W2-Regel. Der versiegelte Prüfsatz wurde deshalb nicht ausgeführt. Er bleibt ungenutzt und damit für einen späteren Ansatz blind. P3-29.01 bleibt offen.

**Umgebung.** PostgreSQL 17.12 aus den PGDG-Paketen, lokal entpackt (`jit=off`, Unix-Socket, eigene leere Datenbank `knowledge_semantic`). pgvector 0.8.7 und pg_trgm 1.6. Jede Messung läuft in einer Transaktion, die zurückgerollt wird. Embeddings über `@huggingface/transformers` 4.3.2 mit `onnxruntime-node` 1.30.0 (fp32, CPU). Das isolierte Werkzeugpaket `tools/knowledge-semantic` pinnt die Version exakt (Apache-2.0 bzw. MIT). Rechner: 4 vCPU Intel Xeon 2,1 GHz.

**Modelle.** Beide Revisionen über die Hub-API bestätigt. Alle Dateien gegen die Hub-Prüfsummen abgeglichen: LFS-SHA-256 für Gewichte und E5-Tokenizer, Git-Blob-IDs für die kleinen Dateien. Das versionierte Manifest liegt in `tools/knowledge-semantic/embedding.mjs`. Gewichte liegen nur im ignorierten `artifacts/quality/knowledge-semantic-cache/`. Vor jeder Nutzung werden Größe und SHA-256 geprüft.

| Modell | Revision | `onnx/model.onnx` | SHA-256 |
| --- | --- | ---: | --- |
| `intfloat/multilingual-e5-small` (MIT) | `614241f622f53c4eeff9890bdc4f31cfecc418b3` | 470.268.510 B | `ca456c06b3a9505ddfd9131408916dd79290368331e7d76bb621f1cba6bc8665` |
| `Supabase/gte-small` (MIT) | `93b36ff09519291b77d6000d2e86bd8565378086` | 133.093.490 B | `398a29991324e0b383afa13375d681ced3079c83e097fb1ebd9290d7498523b3` |

Die Masken-Mittelung der Pipeline wurde gegen eine eigene Berechnung aus `last_hidden_state` geprüft. Die größte Abweichung betrug 2,4·10⁻⁸.

**Index.** E5: 1.119 Abschnitte (373 je Sprache), Dimension 384, längster Abschnitt 193 Token, also keine Kürzung bei 512. Bauzeit 29,4 s bei 114,7 s Prozess-CPU. GTE: 746 englische Abschnitte, 13,8 s. Text je Abschnitt: Titel, Überschrift und Abschnittstext in je einer Zeile. Drei Läufe ergaben bytegleiche Vektordigests (E5 `874f815f…`, GTE `3ddff4e2…`).

| Variante | Kandidat enthält Ziel | Bester Punkt | Zielartikel | Leer | de · en-US · en-GB (Ziel/leer) | Ohne Schwelle | Abstand schwächstes Ziel |
| --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| V2 E5 | 83/120 | 0,84 | 55/120 | 59/60 | 15/19 · 18/20 · 22/20 | 59/120 · 0/60 | −0,028 (37 ohne Kandidat) |
| V3b E5 | 102/120 (Vektor 83, Wort 91) | 0,84 | 59/120 | 59/60 | 20/19 · 16/20 · 23/20 | 64/120 · 0/60 | −0,057 (18 ohne Kandidat) |
| V2 GTE | 66/80 | 0,85 | 42/80 | 40/40 | – · 18/20 · 24/20 | 50/80 · 0/40 | −0,033 (14 ohne Kandidat) |
| V3b GTE | 72/80 (Vektor 66, Wort 60) | 0,85 | 40/80 | 40/40 | – · 16/20 · 24/20 | 46/80 · 0/40 | −0,054 (8 ohne Kandidat) |

E5 auf denselben 80 englischen Fragen (V2, 0,84): 40/80 und 40/40, also auf dem Niveau von GTE. Der beste E5-Punkt fand nach Zielstufe 22/39 (Stufe 1), 27/42 (2), 2/18 (3), 3/12 (4) und 5/9 (5). Nahe Negative blieben in 35 von 36 Fällen leer, fachfremde in 24 von 24. Von 61 verfehlten Positivfragen hatten 10 ein leeres Paket. 51 erhielten andere Artikel, meist thematische Nachbarn wie Notensystem statt Klaviatur oder Dur statt Moll.

**Deutung.** Die Abstimmungsfragen umschreiben Fachbegriffe bewusst laienhaft. E5 ordnet sie nur teilweise den richtigen Abschnitten zu. Selbst ohne Schwelle landet der Zielartikel bei V3b nur in 64 von 120 Paketen. Die Schwelle kostet dagegen wenig: Bei 0,84 bleiben 59 dieser 64 Treffer erhalten. Die Cosinuswerte liegen eng zusammen. Die besten Zielabschnitte erreichen 0,78 bis 0,89 (Median 0,85). Die höchsten Kandidaten der Negativfragen liegen zwischen 0,76 und 0,85: Ab 0,77 werden die ersten Negativpakete leer, ab 0,85 alle 60. Hauptursache ist also die Rangfolge, nicht die Zulassung. Kleine lokale Embeddingmodelle lösen P3-29.01 nicht.

**Ressourcen.** Isolierter Deno-2.9.6-Prozess, Abfrage-Embedding allein. Kaltstart umfasst Laden und erste Anfrage, ohne die vorgelagerte Prüfsummenkontrolle. Die Spitzen-RSS enthält die vorher eingelesenen Prüfdateien.

| Modell · Threads | Prüfsummen ms / CPU | Kaltstart ms / CPU ms / +RSS MiB | Warm p50/p95 ms | Warm CPU p50/p95 ms | Spitzen-RSS MiB | 10 parallel: ms / CPU ms / max. RSS MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| E5 · Standard | 614 / 644 | 1.820 / 2.386 / 336 | 9,7 / 20,3 (180 Anfragen) | 34,2 / 80,0 | 1.191 | 88 / 344 / 1.191 |
| E5 · 1 | 713 / 751 | 1.795 / 2.195 / 314 | 16,0 / 22,2 | 16,1 / 23,2 | 885 | 133 / 133 / 885 |
| GTE · Standard | 191 / 193 | 339 / 496 / 118 | 6,5 / 14,0 (120 Anfragen) | 29,2 / 53,8 | 412 | 70 / 273 / 416 |
| GTE · 1 | 202 / 203 | 482 / 521 / 117 | 16,6 / 22,5 | 16,5 / 24,1 | 358 | 184 / 184 / 361 |

Gehostete Edge Functions erlauben laut Supabase höchstens 256 MB Speicher und 2 s CPU je Worker ([Limits](https://supabase.com/docs/guides/functions/limits), am 03.12.2026 abgerufen). E5 überschreitet beim Kaltstart beide Grenzen schon ohne Tutorlast. Ein Einsatz bräuchte einen getrennten Inferenzdienst. Das ist eine Architekturfrage für M3/M4, die sich bei dieser Trefferqualität nicht stellt.

**Abweichungen vom vorab festgelegten Verfahren.**

- Die Ressourcen stammen aus einem Deno-Prozess mit `onnxruntime-node` über die npm-Kompatibilität, nicht aus einem lokalen Edge-Worker. Docker stand nicht zur Verfügung. Ob gehostete Edge Functions native Node-Addons laden können, wurde nicht geprüft.
- GTE lief mit denselben Gewichten, die die Edge Runtime referenziert, und mit Mittelung und Normierung. Die Gleichheit zur Tokenisierung und Inferenz der Edge Runtime selbst ist nicht geprüft.
- Die Abfragezeiten der Trefferläufe (p95 in der Tabelle oben) enthalten Abfrage-Embedding und Datenbank im Messprozess mit Standard-Threads. V2 wurde nicht separat Ende-zu-Ende gemessen.
- Wie in W1 enthält die Schwellenreihe den Punkt 1,01 ohne Treffer.

**Reproduktion.** PostgreSQL 17 mit pgvector bereitstellen, Modelldateien mit den Prüfsummen oben nach `artifacts/quality/knowledge-semantic-cache/models/<Modell-ID>/` legen, dann:

```sh
npm ci --prefix tools/knowledge-semantic --ignore-scripts
HARMONIA_KNOWLEDGE_MEASURE_SOCKET=/pfad/zum/socket node tools/knowledge-semantic-vector.mjs --model e5
HARMONIA_KNOWLEDGE_MEASURE_SOCKET=/pfad/zum/socket node tools/knowledge-semantic-vector.mjs --model gte
deno run --allow-read --allow-env --allow-ffi --allow-sys tools/knowledge-semantic/resources.mjs e5 1
```

`--holdout` akzeptiert nur eine qualifizierte, eingefrorene E5-Regel für alle drei Sprachen. Die englische GTE-Variante bleibt Diagnose. Ergebnisse liegen im ignorierten `artifacts/quality/knowledge-semantic/w2-*.json`.

**Nächster Schritt.** Für P3-29.01 bleibt eine Architekturentscheidung offen. Bevor ein größeres Modell, ein externer Dienst oder eine Umformulierung durch das Tutormodell gemessen wird, sollte der Abstimmungssatz geprüft werden. Mehrere Artikel behandeln dieselben Themen, der Satz wertet aber nur einen Zielartikel je Frage. Ein Teil der 51 Nachbarartikel könnte fachlich zulässig sein. Diese Prüfung ändert nichts am versiegelten Prüfsatz.
