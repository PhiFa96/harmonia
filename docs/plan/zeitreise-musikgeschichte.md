# P4.12 – Zeitreise durch die Musikgeschichte (interner Entwurf)

## Oberfläche und alte Notenschrift vom 25.12.2026

Die Zeitreise hat das Erscheinungsbild der App bekommen ([ADR 0098](../decisions/0098-erscheinungsbild-in-allen-bereichen.md)). Inhalte, Fragen, Lösungen, Hinweise, Klangmodelle und Freigabestand sind unverändert, neu sind nur die Bildunterschriften zur Notenschrift. Alles bleibt `entwurf`, im veröffentlichten Build fehlen die Stationen.

- **Alte Schreibweise neben der heutigen:** Jede Station zeichnet die Töne ihres Klangmodells so, wie ihre Zeit sie notiert hätte (`apps/mobile/src/history/era-notation.ts`): Quadratnoten auf vier Linien, hohle Rauten in getrennten Stimmen, Bass mit Ziffern, heutige Notenschrift. Beim Abspielen läuft die gelbe Note in beiden Bildern mit. Quellen und offene Belege stehen im ADR.
- **Vier Schritte und ein Schluss:** Szene, Gespräch, Wissensfrage, Hörfrage, danach eine Seite mit der nächsten Station. Jede Station hat eine Adresse (`/history-journey?station=baroque`), Zurück führt zur Übersicht.
- **Gespräch:** Gestellte Fragen und ihre Antworten bleiben stehen, jede Frage lässt sich einmal stellen. Eine genügt zum Weitergehen. Der Hinweis auf die erfundene Person steht unter ihrem Namen.
- **Fragen:** Eine schon versuchte falsche Antwort bleibt markiert und gesperrt. Es steht nur der neueste Hinweis da. „Weiter“ erscheint, sobald die Frage gelöst oder die Auflösung angesehen ist; eine Hörfrage lässt sich weiter ausdrücklich überspringen.
- **Besuchte Stationen** merkt sich die App nur bis zum Schließen (`apps/mobile/src/state/journey.ts`). Es gibt weiter keinen Lernnachweis und keine XP.
- **Jahreszahlen** der Epochen (`years`) folgen dem Quellenartikel `history.l2.period-contexts.article`.

Offen: Belege für Stimmbücher und Tenorschlüssel, unabhängige Fach-, Quellen- und Sprachprüfung der neuen Bildunterschriften, Screenreader und echte Geräte.

## Weiterbau: Hinweise und ausdrückliche Auflösung vom 14.11.2026

`codex/history-hints-solution-draft` bearbeitet die didaktische Nacharbeit aus der integrierten Fachprüfung v3 eigenständig auf `main@ab157e81`, ohne die übrigen offenen Entwurfs-PRs zu übernehmen. Dies ist ausdrücklich **technische P4-Vorarbeit vor der formalen Phase-4-Freigabe**. Keine Veröffentlichung oder Main-Integration; P4.01 bleibt bis F14 und Klärung der rechtlichen Voraussetzungen zurückgestellt. [ADR 0083](../decisions/0083-zeitreise-aufloesung-getrennt-von-hinweisen.md).

Alle acht zweiten Hinweise sind als eigene DE/EN-Prüfaufträge neu formuliert. Die passende Antwort und vollständige Erklärung erscheinen nach Hinweis 2 nur auf gesonderte Anforderung „Auflösung ansehen“. Der Zustand „Auflösung angesehen“ wird von einer richtig geprüften Antwort unterschieden. Die bisherige Auswahl bleibt sichtbar und gesperrt; das Ansehen zählt nicht als Versuch. Ein eigener Weiter-Knopf führt zur nächsten Frage. Hinweis 2 ist weiterhin unmittelbar nach dem ersten Fehler anforderbar, wie in ADR 0071 bewusst vorgesehen.

Hörfragen verlangen auch vor der Auflösung einen erfolgreichen Wiedergabestart. Ohne ihn bleiben Prüfen und Auflösen gesperrt; ausdrücklich überspringen ist weiterhin möglich. Weiter, Zurück und Stationswechsel setzen den flüchtigen Fragezustand zurück. Keine Speicherung, XP oder Kompetenznachweise. Quellenartikel, Fingerabdruck, Modelle, Fragen und Lösungen bleiben erhalten. Aktueller integrierter Katalog/Fähigkeitsplan **31**, verlinkter Artikel **30**, öffentlich null freigegebene Lektionen; keine Datenmigration.

Portable Tests, alle vier Stationen mit beiden Fragearten in DE/en-US/en-GB im App-Test, tatsächliche Vorschau-Browserproben und Deno prüfen diese Unterscheidung. Production und EAS-Beta behalten leere Stationen und Texte; der Bundleguard erfasst auch die neuen Hinweise. Konkrete Nachweise und alle fünf erforderlichen CI-Jobs stehen am finalen Commit im Entwurfs-PR.

Alle Inhalte bleiben `entwurf`. Die neuen Hinweise und die Hilfestufung brauchen unabhängige didaktische/Fach-/Sprachprüfung. Frühere Prüfungen sind keine Freigabe dieser Änderungen; Primärliteratur-, reale Hör-, Screenreader- und Geräteabnahmen bleiben offen. Die folgenden datierten Abschnitte dokumentieren den vorherigen Stand.

## Gesamtstand vom 02.11.2026 vor dieser Nacharbeit

`codex/history-journey-complete-draft` vervollständigt P4.12 technisch als eigenen Entwurf auf `main` bei `f7bc15d`. Der offene Chor-Gesamtentwurf #143 und Tutor-PR #136 sind eigenständig. Auf ausdrücklichen Nutzerauftrag findet **technische P4-Vorarbeit vor der formalen Phase-4-Freigabe** statt. Alles bleibt `entwurf` bis zur unabhängigen Fach-/Quellen-/Sprachprüfung; keine Veröffentlichung oder Bereitstellung. P4.01 bleibt bis F14 und den rechtlichen Voraussetzungen zurückgestellt. [ADR 0071](../decisions/0071-zeitreise-gesamtentwurf-mit-gestuften-hinweisen.md).

Vier Stationen behandeln **Mittelalter, Renaissance, Barock und Klassik** im ausdrücklich europäischen Überblick des vorhandenen Artikels `history.l2.period-contexts.article`. Jede Station durchläuft Szene → fiktives Interview → Wissensfrage → Hörfrage → Abschluss. Eine andere Auswahl erlaubt nach einem Fehler einen neuen Versuch; die vollständige Erklärung erscheint nach einer richtigen Antwort. Hörfragen lassen sich nach erfolgreichem Wiedergabestart prüfen oder ausdrücklich überspringen. Der Modus schreibt weder Lernnachweise noch XP.

| Befund / Teil | Technische Umsetzung | Verbleibende Abnahme |
|---|---|---|
| C15: gleichartige Fragen und Signalwort-Ablenker | Vier verschiedene Aufgaben zu Datierung, Imitation, Generalbass und Modellgröße; konkrete Verwechslungen als Ablenker | Unabhängige didaktische/Fach-/Sprachprüfung |
| C16: wiederholter Einzelhinweis | Zwei unterschiedliche Hinweise je Wissens-/Hörfrage: Denkrichtung nach Fehler 1, konkretere Eingrenzung nach Fehler 2; der zweite Hinweis ist auch nach Fehler 1 anforderbar | Didaktische und reale Screenreader-Abnahme |
| C17: kurze Modelle als Phrasen; schiefer Satz | Motive ausdrücklich von größerer Phrasen-/Periodenbildung getrennt; Satz auch im Quellenentwurf korrigiert | Fach-/Quellenprüfung |
| C18: Continuo-Spielerin | Rolle als „Fiktive Musikerin am Generalbass“ über das gemeinsame Glossar | Fach-/Sprachprüfung |
| Quellenaufruf | Exakter Abschnitt, Sprache, Version und Textfingerabdruck; Retry nach Fehler; alte Anfragen nach Wechsel/Verlassen unwirksam | Reale Bedienprüfung |
| Historische Lernvoraussetzungen | Bereits vorhandene Kette über `history.compare-sources` mit neuen Prüfungen sämtlicher betroffener Lektionen und tatsächlicher Sperren abgesichert | Unabhängige Graph-/Didaktikprüfung |
| Produktionsschutz | Leere öffentliche Aliase, Metro-Schutz und Bundleguard einschließlich beider Hinweisstufen; reale Vorschau-/Produktions-Browserproben in drei Sprachen | Release-Gates bleiben geschlossen |

Hinweise bleiben beim Ändern der Auswahl erhalten; das Anfordern erhöht den Versuchszähler nicht und setzt keine Antwort. Richtige Antworten sperren weitere Auswahl, zeigen die Erklärung und entfernen die Hinweise. Zurück, Weiter und Stationswechsel beginnen mit leerem Frage-/Interviewzustand. Ohne erfolgreich gestartetes Audio bleibt die Hörprüfung gesperrt, auch bei Wiedergabefehlern. Ein gestartetes Audio belegt kein vollständiges Anhören. Drei Antwortmöglichkeiten und Hilfen liefern keinen Kompetenznachweis.

Katalog/Fähigkeitsplan sind **30**, der bearbeitete P2.08-Artikel ebenfalls **30**. Andere Lektions-/Artikel-/Aufgabenversionen bleiben erhalten. Alte Quellenlinks auf Artikelversion 13 werden abgewiesen; kataloggebundene Vorschau-/Mischpläne benötigen Neustart. Keine Datenmigration. Versionen 28/29 gehören zu getrennten Chor-Branches; bei gemeinsamer Integration ist der höchste Stand mindestens 30 zu erhalten. Die im Prüfbericht genannte fehlende Quellenvergleich-Kante ist in `main` bereits vorhanden; es wird keine zusätzliche Lernvoraussetzung erfunden. Die Zeitreise bleibt ohne Fortschrittszugang intern frei wählbar.

Die Texte liegen in `packages/i18n/src/history-journey-draft.json` mit DE und EN-US sowie gezielten en-GB-Abweichungen für die britische Schreibweise; weitere englische Texte werden gemeinsam verwendet. `packages/content/src/history-journey-draft.ts` enthält ausschließlich IDs, Quellenpositionen, Lösungen und eigens verfasste Notenkurzschrift. Die Audio-Engine spielt diese Kurzschrift synthetisch. **Alle Klangmodelle sind eigene Unterrichtsbeispiele; keine historische Aufführung, Rekonstruktion oder Transkription.** Die Hörfragen prüfen direkt hörbare Eigenschaften und verlangen keine Epochenerkennung allein am Klang.

Die historischen Personen sind erfundene Rollen, keine Zitate realer Menschen. Die App kennzeichnet das redaktionelle Rollenspiel als erfunden und vorab geschrieben. Jede inhaltliche Aussage verweist auf den exakten Abschnitt des versionierten P2.08-Wissensartikels; der vorhandene Artikelbildschirm zeigt seinen Entwurfsstatus. Der Quellenlink wird mit demselben Text-Fingerabdruck wie P3.19 erzeugt und öffnet nur die passende Artikelfassung.

`@harmonia/content/history-journey` und `@harmonia/i18n/history-journey` werden für Development/Preview auf die internen Daten und für Production einschließlich EAS-Beta auf leere Daten abgebildet. Der Modus ist nur bei vorhandenen Stationen in der Übungsübersicht verlinkt. Ein Produktions-Deep-Link zeigt nur den Zustand „noch keine Station freigegeben“. Der öffentliche Katalog enthält null Lektionen. Vor einem öffentlichen Release muss der Bundleguard erneut geprüft werden. Konkrete Testzahlen und der vollständige CI-Nachweis am finalen Commit stehen im Entwurfs-PR.

Die nachfolgenden datierten Weiterbauten sind Verlauf; für C15–C18 gilt der aktuelle Gesamtstand oben. Echte Geräte-/Audio-/Screenreader-Abnahme, unabhängige Primärliteratur-/Fach-/Sprachprüfung und mindestens vier fachlich freigegebene Epochen bleiben offen. P4.12 ist als Produkt noch nicht freigegeben.

## Technischer Weiterbau vom 26.10.2026

Auf `codex/p4-12-draft-boundaries` werden die drei technischen Prüflücken aus der Nacharbeitsliste geschlossen. Dies ist ausdrücklich **technische P4-Vorarbeit vor der formalen Phase-4-Freigabe**. Grundlage ist der offene Entwurfs-PR #116 mit fünf erfolgreichen CI-Jobs. P4.01 bleibt bis F14 und Rechtsklärung zurückgestellt.

- `check:i18n` prüft jetzt die Stations- und Antworttexte einschließlich Platzhaltern und Glossarverweisen. Beide Antwortgruppen verlangen jeweils drei Zeichenketten. Der Prüfeinstieg bleibt außerhalb des öffentlichen i18n-Index und der Laufzeitressourcen.
- Metro kontrolliert aufgelöste Dateipfade einschließlich Symlinks für die internen Zeitreise-TS-/JSON-Dateien. Virtuelle Expo-Shims funktionieren weiter. Vorschau und Entwicklung erhalten die internen Stationen; öffentliche Aliase liefern leere Module.
- Der tatsächliche Produktions-Export wird auf kurze Entwurfstexte und alle acht Partituren geprüft. Bereits öffentliche Sprachwerte und freigegebene Notenbeispiele sind zulässige gemeinsame Werte.
- 481 Sprachtests, 250 Werkzeugtests, vier gezielte App-Tests und sechs Chromium-Abläufe auf tatsächlichen Vorschau-/Produktions-Webexports sind erfolgreich. Die öffentlichen Deep-Links zeigen in DE/en-US/en-GB ausschließlich die Unverfügbarkeit der Stationen. Der Vorschau-Durchgang bleibt intern spielbar. Die Produktionsprobe ist zusätzlich in CI eingebunden.
- Sprachprüfung, Typecheck, Lint und Inhaltsprüfung sind erfolgreich; der Bundleguard bestätigt fünf JS-Dateien ohne Entwurfsdaten und der Katalog null freigegebene Lektionen. Die allgemeine Sprachprüfung bereitet große Textbäume je Aufruf nur einmal auf.

[ADR 0049](../decisions/0049-zeitreise-entwuerfe-an-den-buildgrenzen-pruefen.md) beschreibt die Grenzen der Prüfungen. Die vorhandenen en-GB-Rückfalltexte, redaktionellen Fragen, Fachbegriffe und Quiz-Ablenker benötigen weiterhin gesonderte Arbeit und unabhängige Prüfung. Keine Veröffentlichung.

## Quiz und Rückmeldungen: Weiterbau vom 26.10.2026

`codex/p4-12-quiz-feedback-draft` baut auf dem offenen Entwurfs-PR #117 mit fünf erfolgreichen CI-Jobs auf. Dies ist ausdrücklich **technische P4-Vorarbeit vor der formalen Phase-4-Freigabe**. P4.01 bleibt bis F14 und den rechtlichen Voraussetzungen zurückgestellt.

- Auswahl, Rückmeldung und Versuche werden als flüchtiger, portabler Fragezustand geführt. Eine Prüfung ohne Auswahl oder erforderliche Audiofreigabe bleibt wirkungslos. Wiederholte Aktivierung prüft dieselbe Auswahl nicht erneut. Nach einem Fehler muss eine andere Antwort gewählt werden; eine richtige Antwort wird gesperrt.
- Acht eigene Hinweistexte in DE/EN begleiten Fehler. Die vollständige Erklärung ist an die richtige Antwort gebunden. Weiter, Zurück und Stationswechsel beginnen einen leeren Fragezustand; Hörfragen dürfen ausdrücklich übersprungen werden. Dieser interne Ablauf speichert keine Versuche und vergibt keine XP oder Lernnachweise.
- Die vier Wissensfragen verlangen das Anwenden der beschriebenen Grenzen auf undatierte Modelle. Die acht Antwortgruppen verwenden plausiblere Ablenker. Die Interviews sind als redaktionelles, fest geschriebenes Rollenspiel gekennzeichnet. Im deutschen Text wird „Stimmen“ verwendet; die britische Barockfassung verwendet „realisation“.
- Die Sprachprüfung verlangt drei unterschiedliche Antworttexte und vorhandene Hinweise. Sie prüft weiterhin sämtliche einzelnen Antworttexte und die aufgelöste britische Fassung.
- Sieben portable Modelltests, 483 Sprachtests, vier App-Tests und 250 Werkzeugtests sind erfolgreich. Die Browserproben prüfen in DE/en-US/en-GB Fehler, Hinweis, Korrektur und Erklärung für Wissens- und Hörfrage mit tatsächlichem Wiedergabestart. Der öffentliche Build zeigt weiterhin keine Stationen; die Inhalte bleiben Entwurf.

Neue Fragen, Hinweise und Ablenker brauchen eine unabhängige Fach-/Sprachprüfung. Die Rollen sprechen weiterhin über Lehrdossiers; ihre weitere Gestaltung und die Glossararbeit bleiben offen. Audiofreigabe nach Start ist kein Nachweis vollständigen Anhörens. [ADR 0050](../decisions/0050-zeitreise-fragen-mit-hinweisen-und-erklaerungen.md).

## Glossaranbindung: Weiterbau vom 26.10.2026

`codex/p4-12-glossary-draft` baut auf dem offenen Entwurfs-PR #119 mit fünf erfolgreichen CI-Jobs auf. Dies ist ausdrücklich **technische P4-Vorarbeit vor der formalen Phase-4-Freigabe**. P4.01 bleibt bis F14 und den rechtlichen Voraussetzungen zurückgestellt.

- Die Route bezieht Stationsübersicht, Szenen, Interview, Fragen, Antworten, Hinweise und Erklärungen über `createHistoryJourneyText(locale, messages)`. Einstimmigkeit, Mehrstimmigkeit, Imitation, Generalbass, Stimme und Phrase verwenden das gemeinsame Glossar. Die Bezeichnung „Phrase“ ergänzt das Glossar mit DE/EN-Pluralformen; sie enthält keine historische Definition. US-/UK-Begriffe und die vorhandenen britischen Textabweichungen bleiben sprachgebunden.
- Die Bindung erhält Daten ausdrücklich und erzeugt eigene Textkopien in einer isolierten Inhaltsinstanz. Sie verändert weder Eingabe noch globale Laufzeitressourcen. Der öffentlich exportierte Helfer importiert keine Entwurfstexte zur Laufzeit. Ohne Station in der gewählten Sprache erfolgt kein Rückfall auf fremdsprachige Entwürfe.
- Alle 14 Textfelder einschließlich einzelner Antwortoptionen werden aufgelöst. Fehlende oder unvollständige Glossarverweise, Verweise auf andere Geschichten und unaufgelöste Platzhalter werden abgewiesen. Jede Antwortgruppe verlangt auch nach der Auflösung drei unterschiedliche Texte; `check:i18n` prüft denselben Vertrag.
- Der Bundleguard sperrt sowohl rohe Vorlagen als auch vollständig aufgelöste Entwurfstexte in allen drei Sprachen. Gemeinsame öffentliche Glossarwerte bleiben zulässig. Die Produktionsaliase bleiben leer; sämtliche privaten Geschichten und alle acht Partituren bleiben ausgeschlossen.
- 495 Sprachtests, vier gezielte App-Tests, 253 Werkzeugtests und zwölf Deno-Bindungen sind erfolgreich. Sechs Chromium-Abläufe prüfen tatsächliche Vorschau-/Produktions-Webexports in DE/en-US/en-GB, einschließlich aufgelöster Begriffe und öffentlicher Unverfügbarkeit. Der Bundleguard bestätigt fünf JS-Dateien ohne Entwurfsdaten. Typecheck, Lint und Sprach-/Inhaltsprüfungen sind erfolgreich.

Katalog/Fähigkeitsplan bleiben auf Version 23, öffentlich null Lektionen. Die sprachliche Einbettung der Begriffe, Rollen, Fragen, Hinweise und Ablenker benötigen weiterhin unabhängige Fach-/Sprachprüfung; Primärquellen- und Geräteabnahmen bleiben offen. Alle Stationen bleiben `entwurf`, keine Veröffentlichung. [ADR 0052](../decisions/0052-zeitreise-texte-mit-isolierter-glossarbindung.md).

## Auswählbare Interviews: Weiterbau vom 26.10.2026

`codex/p4-12-interview-draft` baut auf dem offenen Entwurfs-PR #123 auf. Dies ist ausdrücklich **technische P4-Vorarbeit vor der formalen Phase-4-Freigabe**. Die vier Stationen bleiben `entwurf`; P4.01 bleibt bis F14 und den rechtlichen Voraussetzungen zurückgestellt.

- Drei auswählbare Fragen je Station öffnen eigene fest geschriebene Antworten in DE/EN. Die erfundenen Rollen handeln in der Ich-Perspektive innerhalb ihrer Lehrszene. Die sichtbare Kennzeichnung erklärt weiterhin, dass Person und Aussagen erfunden sind und der Dialog redaktionell geschrieben ist. Es gibt keinen Modellaufruf oder freien Chat.
- Eine Frage genügt für den nächsten Schritt; weitere Fragen sind freiwillig. Auswahl und Zahl der unterschiedlichen gestellten Fragen sind sichtbar. Wiederholung zählt dieselbe Frage nicht erneut. Schritt-/Stationswechsel setzen den flüchtigen Dialogzustand zurück; es gibt keine Speicherung, Lernnachweise oder XP.
- `personaPrompts` und `personaReplies` ersetzen die bisherigen beiden Dialogtexte. Die isolierte Sprachbindung und `check:i18n` verlangen jeweils drei unterschiedliche Einträge und prüfen die Glossarauflösung. Die britischen Antworten verwenden „realisation“ und „practise“; die gemeinsame US-Fassung verwendet „realization“ und „practice“.
- Quellenabschnitte, Artikelfingerabdrücke, Szenen, Klangmodelle, Quizlösungen und Katalog/Fähigkeitsplan Version 24 bleiben unverändert. Die Rollendialoge sind keine historischen Zitate oder belegten Rekonstruktionen. Der vorhandene Entwurfsartikel bleibt fachlicher Hintergrund; neue Dialoge und Rollenperspektiven brauchen gesonderte Prüfung.
- Neun portable Ablauf-, 502 Sprach-, neun App- und 265 Werkzeugtests sind erfolgreich. Zwölf Sprach-/Stationsbindungen mit Auswahlzustand sind unter Deno ausgeführt. Sechs tatsächliche Vorschau-/Produktions-Browserfälle prüfen sämtliche zwölf Fragen je Sprache, Antwort-/Auswahlwechsel, leere Rückkehr, Axe/schmale Ansicht, vorhandenen Quiz-/Audioablauf und öffentliche Unverfügbarkeit.
- Typecheck, Lint/Paketgraph sowie Sprach-/Inhalts- und Formatprüfung sind erfolgreich. Der Bundleguard bestätigt fünf öffentliche JS-Dateien ohne Entwurfsdaten; zusätzliche Fixtures sperren rohe und aufgelöste Interviewantworten. Die Produktionsaliase liefern weiterhin leere Stationen und Texte.

Alle neuen Fragen, Antworten und Übersetzungen benötigen unabhängige Fach-/Sprachprüfung. Primärquellen-, Hör-, Screenreader- und Geräteabnahmen bleiben offen. Keine Veröffentlichung. [ADR 0056](../decisions/0056-auswaehlbare-fragen-in-der-zeitreise.md).

## Quellen und offene Abnahme

| Station | Quellenabschnitt (Artikel `history.l2.period-contexts.article`, P2.08) | Offene Fachprüfung |
|---|---:|---|
| Mittelalter | 0 | Werkjahr 1250 und Grenzen der einstimmigen Modellierung |
| Renaissance | 1 | Werkjahr 1550, Polyphonie und Grenze der modellhaften Zweistimmigkeit |
| Barock | 3 | Werkjahr 1720, Generalbass-Begriff und Klangmodell |
| Klassik | 4 | Werkjahr 1780, Phrasenmerkmal und Epochengrenzen |

Der verwendete Wissensartikel (aus P2.08; der versionierte Abschnittslink stammt aus P3.19) und die neuen Texte sind `entwurf`. Der Artikel wurde noch nicht unabhängig gegen Primärliteratur geprüft. Das Quellenreview muss Aussagen, Übersetzungen und die Aussagegrenze der Modelle getrennt beurteilen. Danach sind echte Hör-, Screenreader- und Geräteprüfungen auf iOS, Android und Web erforderlich. Bis dahin bleiben die vier Stationen intern; **keine Epoche ist fachlich freigegeben**. Auch Phase 3 und Phase 4 bleiben nach ihren bestehenden Start- und Abschlussbedingungen offen. P4.01 wartet weiter auf F14 und die rechtlichen Voraussetzungen.
