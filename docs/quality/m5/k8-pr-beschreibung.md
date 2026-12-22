# M5-K8 – Höraufgaben mit Umkehrungen bieten jede Umkehrung an

## Arbeitsschritt

Kein Issue. Phillip meldete am 22.12.2026 aus dem Einstufungstest (Aufgabe 18, Grundton B): „Hier höre ich B-Dur in Grundstellung. Gibt es aber nicht zur Auswahl.“ Grundlage ist `main@d4baac0` (#237). Katalog und Fähigkeitsplan gehen von 51 auf 52.

**Befund:** Klang und Lösung stimmten. Gespielt werden b¹ als Bezugston und danach f¹ · b¹ · d², also der B-Dur-Quartsextakkord. In der Aufnahme sind die drei Akkordtöne bis auf 1,5 dB gleich laut, der Bezugston ist vor dem Akkord verklungen. Die Auswahl zog aber vier zufällige von sechs Möglichkeiten. Die naheliegende Verwechslung, dieselbe Akkordart in Grundstellung, fehlte in 1.339 von 3.289 Aufgaben mit Umkehrung (41 %), bei den Septakkorden der Stufe 4 in 2.960 von 3.704 (80 %).

## Was ändert sich?

- **Auswahl:** Höraufgaben mit mehreren Umkehrungen zeigen die gehörte und eine zweite Akkordart, jeweils in allen gefragten Umkehrungen: sechs Antworten bei Dreiklängen, acht bei Septakkorden. Die Reihenfolge ist fest, je Umkehrung eine Zeile.
- **Klang nach der Wertung:** Grundton, Akkord, Basston allein, noch einmal der Akkord. Die Erklärung kündigt das an. Die Frage selbst klingt unverändert.
- **Freie Übungssätze:** Version 2, weil sich Aufgabenfolgen bei gleichem Seed ändern.
- Höraufgaben nur in Grundstellung und alle Aufgaben mit Notenbild bleiben gleich.

8 Prüfwerte sind geändert ([Prüfwertdiff](k8-pruefwertdiff.md)), zwei davon in Stufe 2. Aktive Durchgänge dieser vier Lektionen und aktive Einstufungstests neu starten.

## Definition of Done

- [x] Tests: `packages/exercises/src/m5-k8.test.ts` mit Phillips Aufgabe als Regressionsfall
- [x] Nachrechnung und Klangmessung: [Erstdurchgang](k8-erstdurchgang.md)
- [x] Texte in DE, en-US und en-GB

Prüfung und Korrektur durch Claude (Selbstprüfung). Eine Fachperson hat nicht geprüft, Safari und echte Geräte sind nicht geprüft.
