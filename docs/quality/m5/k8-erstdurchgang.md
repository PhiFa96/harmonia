# M5: Erstdurchgang der K8-Zeilen

- **Durchgang:** `erst`
- **Prüfkennung:** `claude-code`
- **Datum:** 22.12.2026
- **Grundlage:** Katalog 52 ([PR-Beschreibung](k8-pr-beschreibung.md), [Prüfwertdiff](k8-pruefwertdiff.md))
- **Umfang:** alle 8 Zeilen mit geändertem Prüfwert: je ein Übungssatz und eine Lektion aus `aural.l2.triads.apply`, `chords.l4.extensions.lesson3`, `jazzpop.l4.voicings.lesson3` und `aural.l4.preparation.lesson1`

**Selbstprüfung.** Claude hat die Änderung geschrieben und hier selbst geprüft. Eine Prüfung durch eine Fachperson steht weiter aus.

## Methode und Ergebnis

Alle 8 Zeilen sind bestanden.

- **Nachgerechnet:** 512 Aufgaben (64 Seeds, Erst- und Wiederholungsaufgabe, vier Übungssätze) nur aus den klingenden MIDI-Tönen und eigenen Akkordtabellen, ohne die Akkorderkennung der Engine. In jeder Aufgabe passt genau eine Option, und sie ist die hinterlegte Lösung. 0 Abweichungen.
- **Auswahl:** Jede Aufgabe zeigt zwei Akkordarten in allen gefragten Umkehrungen. Die Lösung steht an jeder Stelle der Auswahl, bei den Dreiklängen je Stelle in 17 bis 28 von 128 Aufgaben.
- **Klang:** 48 Aufgaben (24 Dreiklänge, 24 Septakkorde) in Chromium mit den Klavierproben der App aufgenommen, jeweils Frage und Klang nach der Wertung. Alle Akkordtöne erklingen, unter dem tiefsten Akkordton liegt kein weiterer Ton (mindestens 29 dB Abstand), der Basston erklingt allein, nichts übersteuert (Spitze 0,70). Safari und echte Geräte sind nicht geprüft.
- **Texte:** Frage, Optionen, Hinweise und Erklärung je einer Aufgabe je Übungssatz in DE, en-US und en-GB gelesen.
- **Ansicht:** Sechs Antworten bei 390 Punkten Breite in Chromium angesehen: zwei Spalten, je Umkehrung eine Zeile.

Offen: Acht Antworten bei Septakkorden (Stufe 4) sind viel für ein kleines Telefon. Diese Lektionen sind nicht öffentlich; eine Kürzung ist vor ihrer Freigabe zu entscheiden.
