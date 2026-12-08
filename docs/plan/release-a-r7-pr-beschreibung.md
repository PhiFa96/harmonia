# R7 – Inhaltsfreigabe des Kern-Katalogs vorbereiten

Die Prüfmappen wurden mit dem E1-Stand (Katalog 37) neu erzeugt. Die erste Stufe enthält den K3-Stand. Die leeren Erstbögen gehören jeweils zur Stufenmappe. Der zusätzliche Zweitbogen enthält jede ID der gemeinsamen Abhängigkeitshülle genau einmal. Er hat die feste Runde `zweit` und das leere Feld `reviewer` für die Prüfkennung.

| Stufe | Einheiten | Lektionen | Aufgabenbeispiele | Datensätze im Erstbogen |
| --- | ---: | ---: | ---: | ---: |
| 1 | 13 | 37 | 624 | 259 |
| 2 | 17 | 49 | 456 | 377 |

Die Klangmappen werden mit `content:sound-pack --level 1` und `content:sound-pack --level 2` erzeugt. Tondateien, Analyse, Hörliste und HTML liegen unter `artifacts/quality/m5-pruefmappe/stufe-{1,2}/klang/`. Die K3-Liste mit 60 automatischen Fundstellen verweist auf den historischen Lauf. Klangbefunde gehen zur Hörprüfung. [K3-Klangbefunde](../quality/m5/k3-klangbefunde-release-a.md)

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
