# R7 – Inhaltsfreigabe des Kern-Katalogs vorbereiten

Die Prüfmappen wurden mit dem E1-Stand (Katalog 37) neu erzeugt. Die erste Stufe enthält den K3-Stand. Die leeren Erstbögen gehören jeweils zur Stufenmappe. Der zusätzliche Zweitbogen enthält jede ID der gemeinsamen Abhängigkeitshülle genau einmal. Er hat die feste Runde `zweit` und das leere Feld `reviewer` für die Prüfkennung.

| Stufe | Einheiten | Lektionen | Aufgabenbeispiele | Datensätze im Erstbogen |
| --- | ---: | ---: | ---: | ---: |
| 1 | 13 | 37 | 624 | 259 |
| 2 | 17 | 49 | 456 | 377 |

Die lokalen Läufe von `content:sound-pack` erzeugten 1.421 Einträge für Stufe 1 und 1.206 für Stufe 2. Die automatischen Analysen markierten 138 bzw. 105 Einträge als Befund und 2 bzw. 140 als nicht prüfbar. Tondateien, Analyse, Hörliste und HTML liegen unter `artifacts/quality/m5-pruefmappe/stufe-{1,2}/klang/`. Die K3-Liste mit 60 automatischen Fundstellen verweist auf den historischen Lauf. Klangbefunde gehen zur Hörprüfung. [K3-Klangbefunde](../quality/m5/k3-klangbefunde-release-a.md)

## Trockenlauf und Zweitbogen

Nach Integration in einem Checkout mit R1 und R7 ausführen. Bis dahin den E1-Quellcheckout über `--source /pfad/zum/r1-checkout` angeben. Der Quellcheckout muss installiert sein. Private Prüfdaten unter `artifacts/quality/` ablegen.

```sh
mkdir -p artifacts/quality/release-a
pnpm --silent content:publish --dry-run > artifacts/quality/release-a/kern-trockenlauf.json
pnpm --silent content:publish --dry-run --second-review-sheet > artifacts/quality/release-a/pruefbogen-zweit-kern.json
```

Der Trockenlauf nutzt die Kern-Abhängigkeitshülle aus R1 und dieselbe öffentliche Projektion wie `content:publish`. Der Prüfteil liest echte Nachweise. Die Projektion setzt Status ausschließlich in einer Speicherkopie für das Szenario nach vollständig bestandenem Erst- und Zweitdurchgang. Sie gibt 598 Datensätze aus, darunter 86 Lektionen und 30 Wissensartikel (13 für Stufe 1, 17 für Stufe 2). Der Lauf bricht bei Datensätzen außerhalb der Kern-Hülle, Wissensartikeln außerhalb von Stufe 1–2 und Mikrofon-Aufgabentypen ab. Auf dem geprüften Stand fehlen für alle 598 Datensätze vollständige Erst- und Zweitnachweise.

## Katalog nach Freigabe einfrieren

Erst- und Zweitdurchgang im normalen M5-Verfahren mit ihren jeweiligen Prüfkennungen und Belegen erfassen. Anschließend den Trockenlauf aus dem dann freigegebenen Quellcheckout neu erzeugen. Das Feld `roots` liefert die Wurzel-IDs für die bestehende transaktionale Freigabe. Die folgenden Befehle setzen ein vollständiges, geprüftes Protokoll und die Entscheidung zur Inhaltsfreigabe voraus.

```sh
node -e 'console.log(require("./artifacts/quality/release-a/kern-trockenlauf.json").roots.join("\n"))' > artifacts/quality/release-a/kern-wurzeln.txt
xargs pnpm content:release --plan < artifacts/quality/release-a/kern-wurzeln.txt
xargs pnpm content:release --apply < artifacts/quality/release-a/kern-wurzeln.txt
pnpm check:content
RELEASE_SCOPE=kern-v1 pnpm p2:status
```

Der bestehende Freigabebefehl prüft die Nachweise erneut und übernimmt Status sowie öffentliche Artefakte in einer Transaktion. Danach den öffentlichen Diff mit der Kern-Hülle abgleichen und den geprüften Commit referenzieren. Für den geprüften Ausgangsstand bleiben Freigabelog, Autorenstatus und öffentliche Artefakte unverändert.

## Integration der vorbereiteten Paketbranches

R1–R7 liegen jeweils auf `main@984c426`. Eine lokale Kombination wurde in der vorgesehenen Reihenfolge geprüft. Beim Übernehmen der Paketbranches sind zwei überlappende Änderungen zusammenzuführen.

- R3, `apps/mobile/app.config.ts`: Katalogimport von R1 neben EAS- und Betreiberbindung aus R3 behalten. Android übernimmt die öffentliche Paket-ID und zugleich die von R1 gesetzten Sperren für Mikrofon und Remote-Push. R5 verwendet den Release-Umfang bei der Rechtsprüfung.
- R6, `tools/beta/readiness.mjs`: R6 bindet diese Beta an `kern-v1` und benennt die Checkout-Freigabe. Für die Inhaltsprüfung die von R1 bereitgestellten Funktionen `parseCatalogue` und `publishedScopeProblems` behalten. Rechts- und KI-Prüfpunkte nach Kern-Umfang filtern und die konkrete Build-Bindung an `runtimeProblems` weiterreichen.
