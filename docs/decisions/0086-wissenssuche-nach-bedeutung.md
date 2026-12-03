# ADR 0086 – Wissenssuche nach Bedeutung

**Status vorgeschlagen · Entwurf vom 02.12.2026.** Entscheidung nach Fachreview und unabhängigem Prüfsatz. P3-29.01 bleibt offen.

## Kontext

Die Wortsuche verfehlt bereits viele frei formulierte Fragen. Eine Schwelle kann vorhandene Kandidaten aussortieren. Fehlende Kandidaten lassen sich so nicht gewinnen. W1 vergleicht den bestehenden Pfad, kuratierte Themenbegriffe, eine Rangfusion, lokale Vektorsuche und eine simulierte Verzeichnisauswahl. Der öffentliche Index enthält null Artikel. Eine spätere Freigabe der 29 Artikel aus Stufe 1–2 betrifft Ziel A. [Messung und Grenzen](../plan/wissenssuche-semantik.md)

## Vorschlag

Als nächsten Kandidaten eine lokal berechnete mehrsprachige Vektorsuche mit versionierten Absatz-Embeddings gegen dieselbe Basis und eine hybride Rangfusion messen. V1 darf als Vergleichspfad dienen. Die alleinige Fusion mit V1 scheitert im W1-Abstimmungssatz an der Positivquote. Die Modellgewichte waren in der Cloud gesperrt. Ressourcenbedarf und Gleichwertigkeit in DE, en-US und en-GB sind vor einem Produktentscheid offen.

Für einen ausreichend guten Kandidaten Schwelle und Modellrevision vor der unabhängigen Prüfung festschreiben. Claude formuliert und nutzt einen eigenen Prüfsatz einmalig. Die Abnahme verlangt insgesamt mindestens 95 % Positivfälle und 90 % leere Negativfälle. Je Sprache gelten mindestens 90 % und 85 %. Der Zugriffsschutz der Vorschau und die kanonische Quellenauflösung bleiben Bedingungen für jede spätere Umsetzung.

## W2-Stand vom 03.12.2026

In der Codex-Umgebung scheiterte der Modellzugriff an der Netzrichtlinie. Claude hat die vorab festgelegte Messung danach selbst ausgeführt. Keine Variante qualifiziert sich: Der beste Punkt (Wortsuche + E5, Cosinus 0,84) findet 59/120 Zielartikel bei 59/60 leeren Negativpaketen. Die englische GTE-Variante erreicht 42/80 und 40/40. Ohne Schwelle landet das Ziel nur in 64/120 Paketen, die Rangfolge ist also der Engpass. E5 überschreitet zudem beim Kaltstart das gehostete Budget von 2 s CPU und 256 MB. Kleine lokale Embeddingmodelle scheiden damit als Lösung für P3-29.01 aus. Es gibt keine eingefrorene W2-Regel, der versiegelte Prüfsatz blieb ungenutzt. [W2-Nachweise und Messregeln](../plan/wissenssuche-semantik.md#w2--lokale-vektorsuche-03122026)

## Folgen und Alternativen

- Lokale Vektoren vermeiden eine zusätzliche Übermittlung von Nutzerfragen. Die Eignung im gemeinsamen Edge-CPU-Budget muss gemessen werden. Ein getrennt betriebener lokaler Dienst wäre eine eigene Architektur- und Betriebsentscheidung.
- Eine modellgestützte Auswahl aus dem Verzeichnis ist ein eigener Kandidat. Simulator, Preisrechnung und Referenztokenizer belegen Mechanik und Größenordnung. Die Qualitäts-, Cache- und Kostenabnahme mit realem Modell bleibt separat.
- Ein externer Embedding-Anbieter erfordert in M3 eine Entscheidung zu Datenfluss, AV-Vertrag und Übermittlungen. Die Kostenannahme für einen Anbieter ist dokumentiert.
- Die Vorstudie beschränkt sich auf Messwerkzeuge und Entscheidungstexte. Produktmigration, Tutorversionswechsel und Freigabe von Kataloginhalten sind spätere Entscheidungen.
