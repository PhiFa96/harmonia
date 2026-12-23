# M5: Erstdurchgang der K9-Zeilen

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 23.12.2026
- **Grundlage:** Katalog 52 ([PR-Beschreibung](k9-pr-beschreibung.md), [Prüfwertdiff](k9-pruefwertdiff.md), [ADR 0092](../../decisions/0092-groesserer-aufgabenvorrat.md))
- **Umfang:** alle 36 Zeilen mit geändertem Prüfwert, elf Übungssätze, elf Lektionen, neun Karten und fünf Wissensartikel der Stufen 1–2

**Selbstprüfung.** Claude hat die Aufgaben geschrieben und hier selbst geprüft. Codex war in dieser Umgebung nicht angemeldet und hat diesen Stand nicht gegengeprüft. Eine Prüfung durch eine Fachperson steht weiter aus. Ergebnis: 36/36 bestanden.

## Methode und Ergebnis

- **Antworten nachgerechnet.** 1.792 Antworten der elf Übungssätze (64 Seeds je Aufgabenart, Erst- und Wiederholungsaufgabe) sind mit eigenen Tabellen aus Notenbild, Tonfolge oder Werkjahr bestimmt, 0 Abweichungen. Keine Aufgabe hat mehr als eine richtige Option. Die 384 Begriffsfragen in `rhythm.l1.pulse.groups` sind nicht neu; sie nutzen die vorhandenen Begriffe `pulse` und `tempo`.
- **Epochen.** Die Werkjahre liegen mindestens 25 Jahre von den Grenzen der Übersicht entfernt. Die Zeitspannen stimmen für Mittelalter, Renaissance und Barock mit einem offenen Lehrbuch überein ([Louis Pressbooks](https://louis.pressbooks.pub/musicappreciation/chapter/introduction-to-western-music-history/)). Die Grenze zwischen Klassik und Romantik setzen Quellen verschieden an (dort 1810, bei uns 1820); die Karten schreiben deshalb „grob“, und zwischen 1790 und 1845 gibt es kein Dossier. Tanzsuiten sind für das 17. Jahrhundert belegt ([Froberger, IMSLP](https://imslp.org/wiki/Suite_in_G_major_(Froberger,_Johann_Jacob))). Die übrigen neuen Merkmale beruhen auf Allgemeinwissen und sind nicht einzeln an Literatur abgeglichen.
- **Klang.** Alle Aufnahmen der betroffenen Einheiten sind neu erzeugt und gemessen. 49 Meldungen „einsatz-fehlt“ in den geänderten Zeilen betreffen wiederholte Töne ohne Pause. An jeder dieser Stellen steigt die Energie um mindestens 1,6 dB (Median 3,6 dB). Es ist dieselbe Detektorlücke wie in früheren Durchgängen. Die übrigen Meldungen sind Nachklang in kurzen Pausen und das Verklingen hoher ganzer Noten. Gehört hat die Aufnahmen niemand.
- **Notenbild.** Beispiele der neuen Aufgabenformen sind im Web-Export bei 360 px Breite angesehen: Rhythmusauswahl, Ergänzung, Unterteilung, Ton unter der Vorzeichnung, großes System mit Tonraum ab e, Linie/Zwischenraum und Lehrdossier. Nicht jede Variante ist einzeln angesehen.

Beim Durchgang gefunden und vor dem Eintrag behoben:

- Beim Ton unter der Vorzeichnung war der Stammton in 81 % der Fälle unverändert. Wer die Vorzeichnung übersah, lag meist trotzdem richtig. Jetzt wirkt sie in rund 60 % der Aufgaben; ein Test hält das fest.
- Ein Werkjahr 1840 lag nur 20 Jahre nach der Grenze zur Romantik → 1845.

## Grenzen

- Selbstprüfung eigener Aufgaben, ohne Gegenprüfung.
- Nachrechnung und Klangauswertung waren einmalige Werkzeuge. Wiederholbar sind `packages/exercises/src/task-pool.test.ts` und das Orakel in `tools/content-review/stage-two-oracle.mjs`.
- Safari, echte Geräte und Screenreader sind nicht geprüft.
