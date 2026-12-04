# ADR 0087 – Freigabe nur mit gebundenem Prüfnachweis

**Status vorgeschlagen · Entwurf vom 03.12.2026.**

## Entscheidungsvorschlag

Jeder Katalogdatensatz erhält einen SHA-256-Prüfwert über kanonisches JSON. Schlüssel werden rekursiv sortiert, die Reihenfolge von Arrays bleibt erhalten und die UTF-8-Kodierung ist zwischen Node und Deno getestet. Gebunden sind Datensatzart, Inhalt einschließlich `contentVersion`, Textquellen und über i18next aufgelöste Texte in DE, en-US und en-GB samt transitiven Referenzen und Glossar. Notenquellen und Beispielparameter sind Teil des Datensatzes. Der Status gehört nicht zum Prüfwert, damit ein dokumentierter Statuswechsel keinen neuen Durchgang auslöst.

Für jeden Eintrag in einem Übungssatz, auch wenn ihn eine Lektion referenziert, gehören die Seeds 1 bis 64 zur Verhaltenssignatur. Pro Seed werden das neutrale Item, Optionen, aus der Quelle neu berechnete Lösung und Wertung, Hinweise 1–3, die Wiederholung der Engine, angezeigte Übungstexte und die `scoreTimeline`-Zeitleiste gebunden. Die Lektion bindet die Spezifikationen in Reihenfolge der Sätze einschließlich ihrer Häufigkeiten. Fehlt bei eingeschränkten Parametern eine Wiederholungsvariante, wird der Engine-Befund selbst erfasst. Eine Ausgabeänderung außerhalb der 64 Fälle kann unentdeckt bleiben.

Gemäß ADR 0005 protokollieren Erst- und Zweitprüfung getrennte Prüfkennungen und Berichte. Beide müssen denselben aktuellen Prüfwert in allen anwendbaren Bereichen bestätigen. Ein aktueller Eintrag mit `nachbessern` blockiert die Freigabe. Geänderte Inhalte, Übersetzungen oder beobachtete Engine-Ergebnisse machen frühere Einträge historisch. `check:content` und `content:publish` erzwingen den Nachweis für die gesetzten Status. Vor einer Veröffentlichung wird die ganze Referenzhülle geprüft. Wissenstexte einer Lektion werden anhand ihrer unmittelbar geübten Fähigkeiten und der frühesten Einführungsstufe ihrer Fähigkeiten zugeordnet.

## Anwendbare Bereiche

Fachlichkeit und DE, en-US sowie en-GB gelten immer. Notation gilt, sobald Beispiele oder die Aufgaben, Korrekturansichten und Eingaben der 64 festen Seeds ein Notenbild, ein Klaviaturbild oder ein Notensymbol zeigen. Klang gilt bei einem aus diesen Daten erreichbaren Wiedergabepfad für Beispiele, Frage, Erklärung, Bezugston, Einzählen oder Klick. Fehlerwiederholungen fließen in die Ableitung mit ein. Karten und Artikel tragen ihre eigene Nachweispflicht. So fordert das Protokoll Klang- und Notationsbelege gezielt für die Medien, die Prüfer tatsächlich vorfinden.

Die Bereichsmenge ist Teil des Prüfwerts und steht je Zeile im Prüfbogen. Ändert sie sich, werden frühere Einträge historisch. Protokoll und Prüfbogen verwenden Schema-Version 2.

## Grenzen

Die Zeitleiste bindet den berechneten musikalischen Ablauf. Die lokale Prüfmappe kann ihn mit Aufnahmen des App-Samplers und technischen Messungen belegen. Audiosamples, Nachhall, Audioausgabe, Fontdateien und deren Rasterisierung sind davon unabhängig und brauchen Geräte- beziehungsweise Darstellungsabnahme. Die technische Bindung gibt Auskunft über wiederholbare Prüfdaten. Prüfkennungen sind frei gewählte Bezeichner. Git, die Berichte und der unabhängige Review machen die Herkunft menschlicher Entscheidungen nachvollziehbar.

[Bedienung und Prüfablauf](../plan/m5-freigabeverfahren.md)
