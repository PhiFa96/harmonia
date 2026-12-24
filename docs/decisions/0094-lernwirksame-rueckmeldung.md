# ADR 0094: Lernwirksame Rückmeldung und ein klarer nächster Schritt

Stand: 24.12.2026 · Status: vorgeschlagen, gilt mit dem Merge

## Anlass

Phillip will die App „lehrtechnisch und pädagogisch“ deutlich besser haben. Der Kurs hatte bereits adaptive Auswahl (ADR 0029), Wiederholung nach FSRS (ADR 0030) und Fehlerwiederholung mit neuen Aufgaben. Vier Lücken blieben:

1. Nach einem Fehler erklärte die App nur die Lösung, nicht den Unterschied zur eigenen Antwort.
2. Die passende Regel stand nur in der Einführung und war während der Aufgaben nicht erreichbar.
3. Der Abschluss zeigte eine Gesamtzahl. Was sitzt und was als Nächstes kommt, blieb offen.
4. Auf „Lernen“ standen viele gleichrangige Einstiege ohne Empfehlung.

## Entscheidung

- **Diagnose:** `diagnoseAnswer` in `packages/exercises/src/diagnosis.ts` vergleicht die gewählte mit der richtigen Antwort. Sie benennt etwa Schlüsselverwechslung, Oktavlage, Versetzungszeichen, Zählfehler, Umkehrung oder das tatsächlich gebaute Intervall. Lässt sich der Unterschied nicht sicher ableiten, erscheint nichts. Das betrifft vor allem `CONTEXT_CHOICE`, `LISTENING_CHOICE` und `METER_IDENTIFY`; dort bleibt es bei der bisherigen Erklärung.
- **Hörvergleich:** Bei Intervallen, Akkorden mit gleichem Grundton und Tonleitern lassen sich die eigene und die richtige Antwort nacheinander anhören. Es klingt immer nur ein Beispiel.
- **Regel nachlesen:** Nach einer falschen Antwort in einer Lektion öffnen sich die Wissenskarten der betroffenen Fähigkeit. Vor der Wertung gibt es sie nicht, weil das eine unerfasste Hilfe wäre. Beim zweiten Fehler derselben Fähigkeit weist die App ausdrücklich darauf hin.
- **Abschluss:** Ergebnis je Fähigkeit, getrennt nach neu und wiederholt. „Sitzt“ verlangt mindestens drei Aufgaben und 80 %. Nach dem Bestehen führt die Hauptschaltfläche zur nächsten Lektion.
- **„Heute lernen“:** höchstens drei Schritte mit Begründung: Angefangenes, Auffrischen, nächste Lektion, Nachüben. Als Auffrischung zählt nur Stoff, der an einem früheren Tag geübt wurde. Die Wiederholungsliste auf „Üben“ bleibt unverändert.
- In Prüfung, Duell, Rush und Tagesrätsel erscheinen Diagnose und Regel nicht.

## Grenzen dieser Änderung

Wertung, Freischaltung, XP, Ratings und Wiederholungsplan bleiben gleich. Katalog, Prüfwerte und Freigaben sind unverändert, weil die Diagnose in eigenen Funktionen und Texten liegt und nicht in `exerciseFeedback`.

## Belege

Gelesen wurden Zusammenfassungen und frei zugängliche Seiten, nicht alle Volltexte.

| Aussage | Quelle |
| --- | --- |
| Erklärende Rückmeldung wirkt in computergestützten Lernumgebungen stärker (0,49) als die richtige Antwort (0,32) oder bloßes Richtig/Falsch (0,05). | [Van der Kleij, Feskens & Eggen 2015](https://acuresearchbank.acu.edu.au/item/86y84/effects-of-feedback-in-a-computer-based-learning-environment-on-students-learning-outcomes-a-meta-analysis) |
| Der Informationsgehalt der Rückmeldung ist ein wichtiger Einflussfaktor (Gesamteffekt d = 0,48). | [Wisniewski, Zierer & Hattie 2020](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087) |
| Abrufübung und verteiltes Üben haben hohen Nutzen, Wiederlesen geringen. Deshalb ist die Regel ein Angebot nach dem Fehler und kein Ersatz für neue Aufgaben. | [Dunlosky u. a. 2013](https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html) |
| Der Vergleich zweier Fälle hilft beim Lernen, am stärksten bei Wahrnehmungsinhalten. | [Alfieri u. a. 2013](https://www.scinapse.io/papers/2124645092) |

Für den Hörvergleich bei Intervallen fand sich keine direkte Studie; er überträgt den allgemeinen Befund. Ob Lernende mit dieser App tatsächlich mehr behalten, ist erst mit echten Nutzungsdaten messbar.

## Prüfung

- `packages/content/src/diagnosis.test.ts` erzeugt die Auswahlaufgaben der Stufen 1–2 und prüft jede falsche Antwort in drei Sprachen. Die Klänge des Vergleichs werden mit eigener Halbtontabelle nachgerechnet.
- `packages/exercises/src/diagnosis.test.ts` prüft freie Eingaben, `packages/content/src/next-step.test.ts` Tagesplan, nächste Lektion und Ergebnis je Fähigkeit.
- Selbstprüfung durch Claude. Codex war nicht angemeldet, eine Fachperson hat nicht geprüft.

## Alternativen

- Diagnose in `exerciseFeedback` einbauen: verworfen, weil das die Prüfwerte ändert und die Freigaben zurücksetzt.
- Regel beim zweiten Fehler automatisch aufklappen: verworfen, weil „Weiter“ dann weit nach unten rutscht.
- Diagnose durch den KI-Tutor: verworfen. Der Kern erscheint ohne Tutor, und nach ADR 0002 bewertet die Engine.
