# M5 – Freigabe nur mit gebundenem Prüfnachweis

Arbeitsbranch `codex/m5-v1-freigabeprotokoll` auf `main@dfd721b`. PR #183 war beim Start noch offen. Claude übernimmt PR, CI, technische Durchsicht und unabhängige fachliche Durchgänge.

## Änderungen

- SHA-256-Prüfwerte über alle acht Katalogarten binden pro Datensatz Inhalt, Texte, Glossar, Notenquellen und bei Übungen die Generator- und Engine-Ausgaben auf 64 festen Seeds. Node und Deno erzeugen byteidentische kanonische Daten.
- `content:review` importiert ausgefüllte Prüfbögen. `content:release` plant anhand der Katalogreferenzen und veröffentlicht nach zwei gültigen Durchgängen die vollständige Abhängigkeitshülle. `check:content` und `content:publish` erzwingen den Nachweis für den gesetzten Status.
- `content:review-pack` erzeugt lokale HTML-Arbeitsunterlagen samt JSON-Prüfbogen. Die Mappe zeigt Graphkontext, Karten, Artikel, Aufgaben und Prüfwerte. Das Register hält offene Quellenbefunde für die Fachprüfung fest.
- Alle 1171 Datensätze bleiben `entwurf`. Das Protokoll ist leer, der öffentliche Katalog enthält null Lektionen. Katalog-, Generator-, Engine- und Inhaltsversionen sind unverändert.

## Erzeugte Prüfmappen

Gezählt wurden die Einträge des aktuellen Katalogs und seiner Abhängigkeitshülle. Die Beispielzahlen zählen Erstaufgaben. Zu jeder Aufgabe gehört zusätzlich ihre Fehlerwiederholung.

| Stufe | Einheiten | Lektionen | Spezifikationen | Beispielaufgaben | Karten | Artikel | Prüfbogenzeilen | Laufzeit | Größe |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 13 | 37 | 78 | 624 | 106 | 13 | 258 | 12,0 s | 14.361.060 Byte |
| 2 | 17 | 49 | 59 | 472 | 147 | 17 | 377 | 14,3 s | 14.951.999 Byte |

Der Test zieht je Stufe fünf Aufgaben mit einem festen Zufallsseed. Direkter Generator- und Engine-Aufruf bestätigen Lösung, Optionen, Übersetzungen, Hinweise und Erklärung in der Mappe. Die Prüfmappen liegen unter `artifacts/quality/m5-pruefmappe/`. `index.html` zeigt den jeweiligen Einstieg.

## Übergabe

- [Ablauf und Befehle](../../plan/m5-freigabeverfahren.md)
- [ADR 0087, Entwurf](../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)
- [Register offener Zweifel](offene-zweifel.json)

## Prüfprotokoll

- Beide vollständigen Mappen und der Lauf mit `--unit fundament.reading-and-listening` wurden erzeugt. Chromium hat die eingebettete Bravura-Schrift und die SVGs geladen.
- `content:release --plan fundament.reading-and-listening.1` listete zwölf Datensätze mit ausstehenden Durchgängen. `--apply` wies denselben Umfang ab. Der Arbeitsstand blieb unverändert.
- `pnpm lint` mit `NODE_OPTIONS=--max-old-space-size=8192`, `pnpm typecheck`, `pnpm check:content`, `pnpm check:i18n` und `pnpm check:deno` sind bestanden. `pnpm check:content:bundle` hat 50 JavaScript-Dateien und die HTML-Dateien des frischen Produktions-Exports geprüft.
- `pnpm test:tools` bestand in beiden Testgruppen mit insgesamt 395 Tests. Darunter sind die M5-Fixtures sowie die zehn Stichproben der echten Mappen.
- Der erste `pnpm test`-Lauf traf das Zeitlimit im Dreiklangtest. Der Wiederholungslauf mit einem Vitest-Worker bestand alle 3.995 Pakettests. Im parallelen App-Lauf bestanden 106 von 108 Suiten. Der Navigationstest in `lesson.test.tsx` traf das Zeitlimit und bestand einzeln. Der Worker für `level-two-complete.test.tsx` erreichte den Standard-Heap. Die isolierte Suite bestand alle 43 Fälle in einem Jest-Prozess mit `NODE_OPTIONS=--max-old-space-size=6144`. Damit sind alle App-Fälle über die Läufe hinweg geprüft. Der unveränderte Vollaufruf endete wegen der genannten Ressourcenlimits mit einem Fehlercode.
