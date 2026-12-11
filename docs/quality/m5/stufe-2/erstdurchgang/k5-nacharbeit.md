# M5 Stufe 2: Erstdurchgang der K5-Zeilen

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 11.12.2026
- **Grundlage:** `main@a843a1b`, Katalog 39 (Merge von K5, [PR-Beschreibung](../../k5-pr-beschreibung.md), [Prüfwertdiff](../../k5-pruefwertdiff.md)).
- **Umfang:** die 14 Zeilen der Stufe 2, deren Prüfwert K5 geändert hat. K5 hat insgesamt 38 Prüfwerte geändert. Die übrigen 24 sind Zeilen der Stufen 3 und 4: Septakkord-Sätze und ihre Lektionen, die über dieselben Vorlagen mitlaufen. Sie liegen außerhalb der Prüfmappen von M5, hatten nie einen Eintrag und sind hier nicht bewertet.

**Selbstprüfung.** Die Korrekturen aus K5 hat Claude selbst geschrieben, weil Codex keine Kapazität hatte. Dieser Erstdurchgang prüft also eigene Arbeit unter derselben Kennung `claude-code`. Er ersetzt keinen unabhängigen Blick. Der Zweitdurchgang nach ADR 0087 braucht ohnehin eine andere Kennung.

| Art | Zeilen | bestanden | nachbessern |
| --- | ---: | ---: | ---: |
| Übungssätze | 7 | 7 | 0 |
| Lektionen | 7 | 7 | 0 |
| **Zusammen** | **14** | **14** | **0** |

Die 14 Zeilen gehen auf `in_pruefung`, nicht auf `freigegeben`. Darunter sind die fünf Zeilen, die durch K5 von `in_pruefung` auf `entwurf` zurückgefallen waren:
- `chords.l2.qualities.apply.exercises`;
- `chords.l2.inversions.practice.exercises` und die Lektion `chords.l2.inversions.practice`;
- `aural.l2.triads.foundation.exercises` und die Lektion `aural.l2.triads.foundation`.

Damit ist die Einschränkung aus dem [K4-Erstdurchgang](k4-nacharbeit.md) erledigt: Die dort genannten Zeilen mit E-1 und E-3 haben jetzt einen Eintrag am korrigierten Prüfwert.

## 1. Methode

- **Texte.** Die Titel der 14 Datensätze habe ich in DE, en-US und en-GB gelesen; sie sind gegenüber Katalog 38 unverändert. Aus den 7 Übungssätzen habe ich alle Aufgabenmuster aus 64 Seeds ausgezogen, jeweils Erst- und Wiederholungsaufgabe: Frage, Kontext, Optionen, Lösung, drei Hinweise und Erklärung in drei Sprachen. Gelesen habe ich die Muster, nicht jede einzelne Aufgabe.
- **Vergleich mit dem Stand vor K5.** Ein Worktree auf `main@495f9d4` mit eigener Installation hat dieselben 1.024 Aufgaben erzeugt. Bei allen sind Aufgabe samt Partitur, Lösung, Optionen und Wertung identisch. Geändert sind nur Texte, und zwar ausschließlich diese:

| Übungssatz | geänderte Felder | Aufgaben |
| --- | --- | ---: |
| `aural.l2.triads.foundation.exercises` | Hinweis 3, Erklärung (H-12) | 128 |
| `aural.l2.triads.practice.exercises` | Hinweis 2, Hinweis 3, Erklärung (E-1, E-3, H-12) | 128 |
| `aural.l2.triads.apply.exercises` | Hinweis 2, Hinweis 3, Erklärung (E-3, H-12) | 128 |
| `chords.l2.inversions.practice.exercises` | Hinweis 2, Hinweis 3, Erklärung (E-1, E-3, H-12) | 128 |
| `chords.l2.inversions.apply.exercises` | Hinweis 3, Erklärung, nur DE (E-1) | 14 |
| `chords.l2.qualities.apply.exercises` | Hinweis 3, Erklärung, nur DE (E-1) | 128 |
| `scales.l2.keys.practice.exercises` | Hinweis 1 (E-2) | 128 |

  Die Notenbilder habe ich deshalb nicht erneut angesehen. Sie sind im [Erstdurchgang der übrigen Pakete](uebrige-pakete.md) geprüft.

- **Klang.** Siehe Abschnitt 4.

## 2. Ergebnis der Nachrechnung

7 Übungssätze, 1.024 Aufgaben (64 Seeds, Erst- und Wiederholungsaufgabe). **Antwortabweichungen: 0.**

Das Orakel ist dasselbe eigene Skript wie im K4-Durchgang, mit eigenen Tabellen für Tonleitern, Dreiklänge und Quintenzirkel. Ergänzt habe ich zwei Formen, die K4 nicht enthielt:
- die visuelle Akkorderkennung;
- das Schreiben eines Dreiklangs nach Art und Basston („Write C♭ augmented triad … above C♭5“).

Das Orakel liest den Auftrag aus dem en-US-Fragetext und die Tonhöhen aus dem Notenbild, nicht aus den gespeicherten Antwortfeldern. Bei Hörfragen mit „root position“ prüft es zusätzlich, dass der erklingende Akkord in Grundstellung steht.

**Gegenprobe:** 14 eingeschleuste falsche Antworten, zwei je Übungssatz. Das Orakel hat alle 14 gemeldet.

Weitere Prüfungen ohne Meldung:
- Die Optionen sind eindeutig, und die Lösung ist unter ihnen.
- Die Wiederholung unterscheidet sich von der Erstaufgabe.
- Bei CONTEXT_CHOICE hat die Wiederholung eine neue Antwort.
- Keine Wiederholung ist unverfügbar.

## 3. Prüfung der K5-Korrekturen

- **E-1.** Im Deutschen beginnen Erklärung und Hinweis 3 nicht mehr klein. Gezählt über Hinweis 1, Hinweis 3 und Erklärung aller 1.024 Aufgaben (3.072 deutsche Texte) beginnt kein Satz klein, außer mit einem Molltonartnamen. Beispiele: „Richtig! Verminderter Dreiklang auf His: …“, „Übermäßiger Dreiklang auf Ces: …“. Molltonarten bleiben klein: „Richtig! es-Moll-Dreiklang: …“. Klein bleiben die Namen auch dort, wo sie nach einem Doppelpunkt oder mitten im Satz stehen: in der Frage („… in enger Lage: übermäßiger Dreiklang auf Ces.“), in Hinweis 2 und im Lösungstext. Das ist richtig, denn dort beginnt kein neuer Satz.
- **E-2.** Der deutsche Hinweis 1 lautet in allen 128 Aufgaben „Eine Quinte aufwärts geht auf dem Quintenzirkel einen Schritt in die Kreuzrichtung. Das kann zuerst ein vorhandenes b entfernen.“ 29 Aufgaben gehen aufwärts von F-, B- oder Es-Dur. Für sie ist der Hinweis jetzt richtig: Von B-Dur nach F-Dur entfällt ein b. Der Hinweis passt zu Hinweis 2 („… Das kann zuerst ein vorhandenes Kreuz entfernen.“) und zur Karte `fifthsBody`. en-US und en-GB ergänzen „This can first remove an existing flat.“
- **E-3.** Für jede Erkennungsaufgabe in drei Sprachen, zusammen 1.536 Fälle aus 4 Übungssätzen, habe ich die Kandidatenliste aus Hinweis 2 genau zerlegt:
  - Bei mehr als zwei Optionen nennt der Hinweis genau zwei echte, verschiedene Optionen einschließlich der Lösung. Das gilt für 1.146 Fälle mit vier und 6 Fälle mit drei Optionen.
  - Bei zwei Optionen nennt er keine. Das gilt für die 384 Fälle in `aural.l2.triads.foundation`. Dort bleibt der Strategiehinweis „Höre die Töne einzeln nach. Vergleiche den Abstand vom Grundton zur Terz …“.
  - Terz und Quinte stehen in keinem Hinweis 2 einer Erkennungsaufgabe mehr.
  - Schreibaufgaben behalten „Der Grundton ist … Von dort brauchst du …“. Das ist bei freier Eingabe ein zulässiger Hinweis.
- **H-12.** Erkennungsaufgaben erklären ohne „Beim Schreiben zählen …“ / „Written answers require …“. Die Schreibaufgaben in `chords.l2.inversions.apply` und `chords.l2.qualities.apply` behalten den Satz.
- **Sprachregeln.** Ein Skript hat alle 1.024 Aufgaben mit den exportierten Regeln aus `tools/check-content-language.mjs` gezählt. Geprüft wurden:
  - britische Schreibweisen in en-US;
  - „practise“ als Substantiv in en-GB;
  - „task“ im Deutschen;
  - zusätzlich „Engine“, „des Akkord“, „des Takt“ und „Die Grundton“.

  Ergebnis: 0 Treffer.

## 4. Klang

Die Klangmappe der Stufe 2 habe ich am Prüfwert von Katalog 39 neu aufgenommen. Die Gesamtzählung ist unverändert: 961 ok, 105 Befund, 140 nicht prüfbar.

Für die K5-Datensätze gibt es 128 Aufnahmen zu den 7 Übungssätzen, alle am aktuellen Prüfwert. Lektionen haben keine eigenen Aufnahmen.
- 80 Aufnahmen sind ok, ohne Meldung.
- 48 sind nicht prüfbar: Akkordklänge in `chords.l2.inversions.practice`, `chords.l2.inversions.apply` und `chords.l2.qualities.apply`. Das ist dieselbe Klasse wie im ersten Durchgang.

Den Klang habe ich gemessen, nicht gehört. Er ist gegenüber Katalog 38 unverändert, weil keine Aufgabe und keine Partitur geändert ist (Abschnitt 1).

## 5. Hinweise ohne Fehlerstatus

Neue Hinweise gibt es nicht. Weiter offen in diesen Zeilen:
- **H-7:** en-US/en-GB „Write C♭ augmented triad in close position …“ ohne Artikel (`chords.l2.qualities.apply.exercises`). Dieselbe Vorlage verwenden auch Septakkord-Aufgaben der Stufen 3 und 4.
- **H-13:** en-US „towards“ in `scales.l2.keys.practice.exercises`.

Bei einer von 128 Aufgaben in `chords.l2.inversions.practice` stehen alle vier Optionen in Grundstellung, obwohl die Frage auch nach der Umkehrung fragt. Die Frage bleibt richtig, denn die Antwort lautet „Grundstellung“. Ich führe das nicht als Hinweis.

Weiterhin offen aus den früheren Durchgängen: H-1, H-2, H-3, H-6, H-10 und H-11.

## 6. Zuordnung

| Zeile | Ergebnis | K5 |
| --- | --- | --- |
| `aural.l2.triads.foundation(.exercises)` | bestanden | H-12 |
| `aural.l2.triads.practice(.exercises)` | bestanden | E-1, E-3, H-12 |
| `aural.l2.triads.apply(.exercises)` | bestanden | E-3, H-12 |
| `chords.l2.inversions.practice(.exercises)` | bestanden | E-1, E-3, H-12 |
| `chords.l2.inversions.apply(.exercises)` | bestanden | E-1 |
| `chords.l2.qualities.apply(.exercises)` | bestanden | E-1 |
| `scales.l2.keys.practice(.exercises)` | bestanden | E-2 |

Die Bemerkung je Zeile steht im Prüfbogen und damit in `release-log.json`.

## 7. Grenzen

- Selbstprüfung eigener Korrekturen (siehe oben).
- Orakel, Auszüge und Vergleich waren einmalige Werkzeuge außerhalb des Repositorys. Wiederholbar sind:
  - die Prüfmappe (`pnpm content:review-pack --level 2`, `pnpm content:sound-pack --level 2`);
  - der Regressionstest `packages/content/src/m5-k5.test.ts`;
  - dieser Bericht.
- Die Notenbilder habe ich nicht erneut angesehen, weil sich keine Partitur geändert hat (Abschnitt 1).
- Die 24 mitgeänderten Zeilen der Stufen 3 und 4 sind nicht bewertet.

## 8. Nächster Schritt

Für alle 14 Zeilen ist der Zweitdurchgang mit einer anderen Kennung als `claude-code` offen. Vorher sollten keine weiteren Änderungen an den gemeinsamen Akkordvorlagen erfolgen, sonst ändern sich die Prüfwerte erneut.
