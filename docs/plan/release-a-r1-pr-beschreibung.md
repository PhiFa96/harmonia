## Arbeitsschritt

R1 und R8 für Ziel A und Umfang Kern auf `main@984c426`. Dieser Entwurf ist die Vorlage für Claudes technische Freigabe und Entscheidung E1.

## Was ändert sich?

Der erste Implementierungscommit setzt E1 im gemeinsamen Katalog um. Der folgende Commit bindet den Release-Umfang an App- und Web-Builds, die Function-Positivlisten und die Betriebs-Gates.

## Entwurf

Claude hat R1, R8 und E5 freigegeben und E1 für den gemeinsamen Katalog entschieden. Die acht Mikrofonaufgaben werden durch vorhandene Erkennungsformen ersetzt. Phillip hat danach die begrenzte Duplikatvermeidung für die drei versionierten Lektionen bestätigt. [Freigaben in Abschnitt 7](https://github.com/PhiFa96/harmonia/blob/3da3827f13ff3029daf8bde068e8859a785532a5/docs/plan/codex-plan-release-a.md#7-freigaben-vom-08122026-claude) · [ADR 0088](https://github.com/PhiFa96/harmonia/blob/3da3827f13ff3029daf8bde068e8859a785532a5/docs/decisions/0088-stufen-1-2-ohne-mikrofonaufgaben.md)

Die Scope-Definition steht unter `packages/content/src/release-scope.json`. Produktionskonfigurationen verlangen einen expliziten Namen. Der App-Export trägt ihn in Expo-Konstanten und weist öffentliche Daten außerhalb des Umfangs ab. Gesperrte Deep Links zeigen die vorhandene 404-Ansicht. Expo Router entdeckt die Routenmodule weiterhin. Die Oberfläche blendet zugehörige Tabs, Einstiege, Aufgabenaktionen und MIDI aus. Die native Konfiguration schaltet Mikrofon und Remote-Push im Kern ab. Lokale Erinnerungen und Rhythmusübung sind aktiv. Der Entwurf eines laufenden Durchgangs gehört zum Scope seines Builds. Ältere Entwürfe ohne Scope stammen aus dem vollständigen Umfang.

`node tools/release/scope.mjs kern-v1` gibt die elf bereitzustellenden Functions aus. Der Nachweis der tatsächlichen Staging-Bereitstellung gehört zu R3. `RELEASE_SCOPE=kern-v1 pnpm p2:status --json` meldet die Scope-Ausnahmen separat. Die Rechtsprüfung für den allgemeinen KI-Bereich ist weiterhin Pflicht. Der Kern-Fingerprint bindet Manifest und Scope an den schriftlichen Prüfnachweis. Store- und Beta-Gates prüfen den veröffentlichten Katalog gegen die Abhängigkeitshülle der Einheiten und Lektionen aus Stufe 1–2. Die Prüfungen umfassen Vollständigkeit, gleiche Datensätze und den Ausschluss von Mikrofonaufgaben.

### E1 – Verhalten auf der Basis bei fehlender Mikrofonfreigabe

Der Lektionsspieler zeigt Sing- und Nachspielaufgaben regulär. Die Berechtigung wird beim Starten des Mikrofons angefragt. Bei Ablehnung zeigt die Komponente die Fehlermeldung. „Diese Mikrofonaufgabe überspringen“ bleibt als eigene Aktion verfügbar und betrifft nur die aktuelle Aufgabe. Der Fortschrittsnachweis zieht einzeln übersprungene Mikrofonaufgaben vom Nenner ab. Korrekte Erstantworten mit Hinweisen 0–2 zählen. Die separat gewertete Fehlerwiederholung erhöht die Bestehensquote des Erstversuchs nicht.

Lokale Replay-Probe mit Seed 1. Alle übrigen Aufgaben wurden mit der Engine-Lösung beantwortet. Die Mischpläne enthalten zusätzliche Wiederholungsaufgaben zu den hier genannten neuen Aufgaben.

| Lektion | Neue Aufgaben | Importierte Aufgaben | Mikrofon-Aufgaben im Mischplan | Gewertete Aufgaben nach Skip | Mindestzahl richtig |
| --- | ---: | ---: | ---: | ---: | ---: |
| `aural.l1.pitch-intervals.intervals` | 12 | 3 | 4 | 11 | 9 |
| `aural.l2.melody.foundation` | 8 | 5 | 2 | 11 | 9 |
| `aural.l2.melody.apply` | 12 | 3 | 2 | 13 | 11 |

Die 80-%-Grenze rundet zur nächsten ganzen richtigen Antwort auf. Alle drei Durchgänge bestehen im beschriebenen Replay. Der Komponententest simuliert die Berechtigungsverweigerung und prüft die Fehlermeldung sowie das Ausbleiben einer gespeicherten Antwort. Das Replay nutzt die Engine ohne Hardware.

| Variante | Neue Aufgaben und Wiederholung | Bestehen und Bewertungsgrundlage | Prüfwerte und Pläne |
| --- | --- | --- | --- |
| A · Acht Aufgaben durch fachlich passende Alternativen ersetzen | 12/8/12 neue Aufgaben. Die vorgesehenen Wiederholungsplätze bleiben. Passende Kandidaten sind Hörintervall-Erkennung, Lesen/Tonhöhe zuordnen und Melodievergleich. Claude legt die konkreten Ersatzformen und Fähigkeitszuordnungen fest. | Bei den bisherigen Importzahlen zählen 15/13/15 Aufgaben. Erforderlich sind 12/11/12 richtige Erstlösungen. Neue Antworten belegen die gewählte rezeptive Fähigkeit. | Neue Kern-Version für betroffene Sätze, Lektionen und betroffene Importe. Ersatzaufgaben und tatsächliche Auswahl müssen in die fachliche Prüfung. |
| B · Mikrofonaufgaben in Kern herausfiltern | 8/6/10 neue Aufgaben. Dadurch fällt die Stufe-2-Grundlagenlektion unter die bisherige Mindestlänge 8. Bei fünf Importen und nur sechs neuen Aufgaben die Einfügelogik und angekündigte Zahl explizit nachprüfen. | Bei unveränderten Importen ergeben sich 11/11/13 gewertete Aufgaben. Die Kern-Ausgabe benötigt eine vereinbarte Abweichung von der Längenregel. | Eigene gebundene Planschlüssel und Prüfwerte für die verkürzte Ausgabe. Importierende Lektionen und adaptive Wiederholungen greifen auf zulässige Quellenindizes der Kern-Ausgabe zu. |
| C · Strukturelle Skip-Plätze für Kern | 12/8/12 nominelle Plätze und eine sichtbare Folge mit 8/6/10 neuen Aufgaben. Client und Server müssten die deaktivierten Plätze bei Erstellung der Runde markieren. | Bei unveränderten Importen zählt die bisherige Mikrofon-Skip-Regel mit 11/11/13 Aufgaben. UI-Fortschritt und Nenner hätten unterschiedliche Aufgabenzahlen. | Trotz ähnlich aussehender Quelle braucht Kern einen eigenen Planschlüssel und eine Prüfung der ausgeführten Folge. Diese Variante scheidet für den Publish-Nachweis aus, solange sie Mikrofon-Spezifikationen ausliefert. |

Claude hat Variante A gewählt und die konkreten Ersatzformen in ADR 0088 festgelegt.

### R8 – Offene M2-Befunde

| Befund | Kern-Entscheidung | Nachweis oder weiteres Paket |
| --- | --- | --- |
| P3-30.04 | Freunde-Einladungsdomain bis zu einem späteren Umfang zurückgestellt. | Kern prüft direkte Einladungsroute und fehlende universelle Linkbindung für Freunde. |
| P3-15.02 | Messung der Klarheitsgrenze bei echten Stimmen ist Mikrofonarbeit. In R6/M6 für eine spätere Aktivierung erfassen. | In der Kern-Geräteabnahme bleiben Klaviatur und hörbarer Rhythmus einschließlich E5 relevant. |
| P3-29.01 | Relevanzgrenze der Wissenssuche betrifft den Tutor und ist zurückgestellt. | Statische Wissensartikel und ihre Navigation bleiben Teil der Kern-Abnahme. |
| Befund T, Werkzeuge 4 | Tutor-Befund bleibt beim späteren Tutor-Paket. | Die vorhandenen Werkzeug-Nachweise bleiben nachvollziehbar. |
| M2-Gerätebefunde im Kern | Offline-Wiederaufnahme, Audio, Bedienhilfen sowie Kontowechsel bleiben in R6. | Die tatsächliche Geräte- und Beta-Abnahme entscheidet über die Erfüllung. |

[Offene Befunde und Nachweise](../quality/m2-befunde/triage.md) · [Fertigstellungsplan](fertigstellung.md)


## Umsetzung E1

Katalog und Fähigkeitsplan stehen auf Version 37. Die drei Übungssätze, ihre Lektionen und weitere 17 feste Importlektionen haben Version 37 und stehen zur Prüfung auf `entwurf`. Die Versionsanhebung folgt auch Imports aus Lektionen, deren eigene Version wegen eines solchen Imports steigt. Alle 1.172 Datensätze wurden mit `createProtocol(…).subject(…)` gegen `984c426` verglichen. 23 Prüfwerte ändern sich.

Mit den acht Ersetzungen erzeugten die bestehenden Generatoren bei 64 Seeds in den drei festen Plänen 198, 8 und 1 zusätzliche Vorkommen bereits gezogener Aufgaben. Mit der ausdrücklich bestätigten, versionierten Duplikatvermeidung sind es 0, 0 und 0. Die vorigen Katalogwerte ergeben 101, 14 und 2. Gemessen wurde anhand der musikalischen Identität `itemVariantKey` in 960, 832 und 960 Erstaufgaben einschließlich Importen. Der Parameter `distinctTasks` gilt ausschließlich für die drei beschlossenen Lektionen.

| Datensatz | Version | Prüfwert vorher | Prüfwert nachher |
| --- | --- | --- | --- |
| `aural.l1.pitch-intervals.intervals` | 36 → 37 | `a55ea931b60f68b1ad420cc0986d735ce432d12403aa004b089960bbbe0fdfea` | `ee68588159f260284452a1d79e58433a7a5bcd69f8b8f6a54622c08491d33d80` |
| `aural.l1.pitch-intervals.intervals.exercises` | 36 → 37 | `61d0b7da3cf923e5ea69c3672f64142d284828c03c84658514b024455e66f203` | `65857dd4a853ece577e2a8ff5737633930e148ec4584e50ca6013647cce36f7c` |
| `aural.l2.melody.apply` | 14 → 37 | `aff501b7c99d824d195fd4fd6e8cb7c34b55f26826653af5956820f34e46cca2` | `d4507f22bb4f4775f9d22e6b2756b8754f6a1b2e426f6d962629c0618b32e9c8` |
| `aural.l2.melody.apply.exercises` | 14 → 37 | `e0208363fcb3fd223acca575824fab1312c7f918ab43ee006974367448a58700` | `b383b04ae7af60b3913456605040d7ce05a581c686e516f58b959b1c6fc39cca` |
| `aural.l2.melody.foundation` | 34 → 37 | `5295a8221245974a88a96003987f777206e811a40b896cb5df88d6961beecb09` | `2a046044f3ec06826818d26e1e977113872cb1d247866dfcee4df006f755b446` |
| `aural.l2.melody.foundation.exercises` | 34 → 37 | `ec94d178ba53dbee5f6c11833bf0c08d9f99f871ed984c54a1ae7a6386787848` | `b5c9fa7680e01cde536695835a3c7aff80fca7c1efc153b6f09c4603935384b4` |
| `aural.l2.melody.practice` | 13 → 37 | `916c44d6cc3232087dbe5451520983eef2cd58a22080d729c02da34734252779` | `41f36e2ae305f5395a57a39766f4334765b61ffd52d48b528e0e4fb1940748ee` |
| `aural.l2.triads.apply` | 13 → 37 | `df5c87be64e5f978b19da89c3e8061e6d4e6dca9d34b15259f1e219ea51e7a1a` | `7db9fe7becbf53d76be663a31c89d8e877206a0585f523d95e6cd6c55078445f` |
| `aural.l2.triads.foundation` | 36 → 37 | `1bcf555fed6c9fab8a9f6f4f10efc504e82dba6b0d0b165ed6868a2d35eda861` | `add274cacc6bbba4be863f5e5fe8c99f19fcc5ea651f204c80ea5f2055609f74` |
| `aural.l2.triads.practice` | 13 → 37 | `60b2df6058e6a2c70442bed575133d6c667492efb2c89bc2de4134a4fde3f710` | `72ddef5a3c9c02f4ca1cbd7563020861c62fcf681d6026dcf16d5130dad381ae` |
| `aural.l3.dictation.lesson1` | 16 → 37 | `9d32f99fc2ea80a9aa955b95338552ffdeba1b2352ec693c09a6958a5f86774e` | `9dca513580cac5a88d6658db8cc04090f0f048e5eda9d4197025f12634c7e34a` |
| `aural.l3.dictation.lesson2` | 16 → 37 | `01053ae7965f60acfa19734a7ce221bfd6bad4ea7291136cf594346274a0db3b` | `b21cb27eb18abfbe34e004d714f812bd50a3baded97c8cd0225cefff16ac43e2` |
| `aural.l3.dictation.lesson3` | 16 → 37 | `ec5f061dd40cc9b5b344f50c3b2f52cddc2eb20a95a8ca651297e916c8efcdf2` | `bd7cc281157ef216059fd539dcfa23caa9ebb41c3d03bdf70cfa64e69f940215` |
| `aural.l4.choir.alto.lesson` | 29 → 37 | `d9fdf59bb7a5cd908373a15ff129f74a2f4a7e02da1c466d0731d510a2b7de5b` | `baea22f77ff4b5cbfddc47f25cea876137452bcc709116711df9fc4837c1b86f` |
| `aural.l4.choir.bass.lesson` | 29 → 37 | `7d03d22eb95af21da371500ba5d612bfaf20fa94a34e32d504e8ce04e9e211ab` | `1902896cc33c3628ca25a8c9f873e71c606e0f564549b567df002add54de585c` |
| `aural.l4.choir.soprano.lesson` | 29 → 37 | `416ce5e3b06f604c08f6f406ad51ae2afb147984d05cfa3c296d444d9ec23399` | `47ab2da6f7224d49c562c84c144776ef710a131bb1f095bdf329e82248115825` |
| `aural.l4.choir.tenor.lesson` | 29 → 37 | `cd0dc3ddb5e2974169a3a043f5835b18f45b1eec0cfbdf547691db6f1a15b476` | `039811b6cf487060fdffdeb4e85ff633e55e4cd136658d5601730aecc3524ac1` |
| `aural.l4.preparation.lesson1` | 34 → 37 | `c49deceb4f548fad453eb213e90d290ed8f19d765c26541b74fa1680058960a6` | `6456105feb88994e39fd3f73e1566c3ccca5eb7df0e0932b0f422ef0d3aa5c13` |
| `aural.l4.preparation.lesson2` | 17 → 37 | `3ca8f1a9ce21ee8623a4787ac112426740f314c71f1cae8eb15789c51e84b099` | `e2b03f5f96405ee9530254345f8c513c66eb95e7946ea4ce55ad5c16b4222c50` |
| `aural.l4.preparation.lesson3` | 17 → 37 | `9ae8f28ca621f8c15263001b95d34d77c199dee70614b9721bb2468f0ed5c99e` | `c64b876ca07efacbbd5c7e0203f6f6c22c058d151a06df5def03a5df7cd686f3` |
| `rhythm.l4.complex.lesson1` | 35 → 37 | `49477855126007e8b0bc4e2ed2a7f82580cbefff4e1c32fab02d2a1993e30ef7` | `5b73070dfc3fc8d9ef6b384368ed6420d7555b68e58a0f6d45821571120a01f1` |
| `rhythm.l4.complex.lesson2` | 35 → 37 | `4eca3da5cf79b4e171dbdfa0563f40e8d8f27a63bb4f5a6e3cfb01661bd7118e` | `26b27d42e0a5368dce07c9c9dfca33d4481b4816e1e7c5210547455907ef1f0e` |
| `rhythm.l4.complex.lesson3` | 35 → 37 | `eb61373c1b2aeb7d9b888b1598ef88a9524430195660827803ad5007481b62d5` | `5af869da07f361e392f872d9d109b9bd1c3408abc15861a4b29ae833db0c1916` |

### Planschlüssel

Aufgeführt sind eigene Version und geänderte Importversionen. Die Reihenfolge und Aufgabenindizes der Importe bleiben erhalten. Laufende Pläne mit alten Versionen benötigen einen Neustart.

| Lektions-ID | Eigene Version | Importe mit alter und neuer Quellversion |
| --- | --- | --- |
| `aural.l1.pitch-intervals.intervals` | 36 → 37 | — |
| `aural.l2.melody.apply` | 14 → 37 | `aural.l2.melody.practice` 13 → 37, `aural.l2.melody.foundation` 34 → 37, `aural.l1.pitch-intervals.intervals` 36 → 37 |
| `aural.l2.melody.foundation` | 34 → 37 | `aural.l1.pitch-intervals.intervals` 36 → 37 |
| `aural.l2.melody.practice` | 13 → 37 | `aural.l2.melody.foundation` 34 → 37 |
| `aural.l2.triads.apply` | 13 → 37 | `aural.l2.triads.practice` 13 → 37, `aural.l2.triads.foundation` 36 → 37, `aural.l2.melody.practice` 13 → 37 |
| `aural.l2.triads.foundation` | 36 → 37 | `aural.l2.melody.practice` 13 → 37 |
| `aural.l2.triads.practice` | 13 → 37 | `aural.l2.triads.foundation` 36 → 37, `aural.l2.melody.practice` 13 → 37, `aural.l2.melody.foundation` 34 → 37, `aural.l1.pitch-intervals.intervals` 36 → 37 |
| `aural.l3.dictation.lesson1` | 16 → 37 | `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `aural.l3.dictation.lesson2` | 16 → 37 | `aural.l3.dictation.lesson1` 16 → 37, `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `aural.l3.dictation.lesson3` | 16 → 37 | `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37, `aural.l2.melody.apply` 14 → 37 |
| `aural.l4.choir.alto.lesson` | 29 → 37 | `aural.l3.dictation.lesson3` 16 → 37, `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37, `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `aural.l4.choir.bass.lesson` | 29 → 37 | `aural.l3.dictation.lesson3` 16 → 37, `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37, `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `aural.l4.choir.soprano.lesson` | 29 → 37 | `aural.l3.dictation.lesson3` 16 → 37, `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37, `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `aural.l4.choir.tenor.lesson` | 29 → 37 | `aural.l3.dictation.lesson3` 16 → 37, `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37, `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `aural.l4.preparation.lesson1` | 34 → 37 | `aural.l3.dictation.lesson3` 16 → 37, `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37 |
| `aural.l4.preparation.lesson2` | 17 → 37 | `aural.l4.preparation.lesson1` 34 → 37, `aural.l3.dictation.lesson3` 16 → 37, `aural.l3.dictation.lesson2` 16 → 37, `aural.l3.dictation.lesson1` 16 → 37 |
| `aural.l4.preparation.lesson3` | 17 → 37 | `aural.l4.preparation.lesson2` 17 → 37, `aural.l4.preparation.lesson1` 34 → 37, `aural.l3.dictation.lesson3` 16 → 37 |
| `rhythm.l4.complex.lesson1` | 35 → 37 | `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `rhythm.l4.complex.lesson2` | 35 → 37 | `rhythm.l4.complex.lesson1` 35 → 37, `aural.l2.melody.apply` 14 → 37, `aural.l2.melody.foundation` 34 → 37 |
| `rhythm.l4.complex.lesson3` | 35 → 37 | `rhythm.l4.complex.lesson2` 35 → 37, `rhythm.l4.complex.lesson1` 35 → 37, `aural.l2.melody.apply` 14 → 37 |

## Wie wurde es geprüft?

- Drei lokale Engine-Replays mit Seed 1, vier bzw. zwei bzw. zwei einzeln übersprungenen Mikrofonaufgaben.
- `voice-skip.test.ts` und `voice-schema.test.ts` bestanden mit 11 Tests am gemeinsamen Basiscommit.
- `microphone-answer-input.test.tsx` bestand mit drei simulierten Komponententests am Basiscommit.
- Die E1-Regressionsgruppen ergeben 94 bestandene Inhaltstests. Der Abgleich erfasste alle 1.172 Prüfwerte.
- ESLint prüfte im Integrationscheckout 1.021 eingecheckte Quelldateien in fünf Gruppen. Die Paketgraph-Prüfung bestand. Der ungeteilte Lintprozess wurde beim Speicherlimit des lokalen Containers beendet.
- Inhalts- und Sprachprüfungen, Curriculum und Typprüfung liefen lokal erfolgreich. Die Inhaltssuite des Gesamtlaufs bestand mit 1.533 Tests. Die Tutor-Simulation mit der neuen Katalogversion bestand 1.502 Prüfungen.
- 32 Release-Werkzeugtests prüften den Kern-Umfang, die Positivliste und die nativen Berechtigungen. Die Expo-Introspektion bestätigt den erzeugten iOS-Stand ohne Mikrofontext oder APS-Entitlement und die beiden Android-Sperren im Manifest. Im integrierten Kern-Export bestanden 11 Chromium-Fälle für Umfang, Medien und Website einschließlich der drei Sprachfälle mit axe.
- `pnpm check:deno` und alle 441 Werkzeugtests liefen auf R1 erfolgreich. Im Pakettestlauf bestanden 4.072 Tests in sieben Bibliotheken. Im ersten App-Lauf traten Timeouts auf. Derselbe Lektions-Navigationstest lief auch mit dem App-Quellstand von `main@984c426` in den Timeout. Im seriellen Integrationslauf bestanden die zuvor fehlgeschlagenen Suites. Der erste serielle Prozess erreichte nach 24 bestandenen Suites das Node-Speicherlimit. Die restlichen 85 Suites bestanden in sechs separaten Gruppen. Insgesamt bestanden alle 109 App-Suites. Der erste Playwright-Vorschau-Lauf wurde nach Timeouts im adaptiven Üben beendet. Im segmentierten Nachlauf bestanden 81 von 96 Fällen, 15 waren an andere Build- oder Auth-Fixtures gebunden. Dazu gehörte der isolierte Browser-Performance-Nachlauf mit 2,04 s Start und 0,72 s Lektionsöffnung (p95). Das Freigabelog blieb unverändert. Im öffentlichen Katalog wurde ausschließlich die globale Versionsnummer auf 37 nachgezogen. Er enthält weiterhin keine freigegebenen Datensätze.

## Definition of Done

- [x] Entwurf und E1-Varianten zur Entscheidung vorgelegt
- [x] M2-Restbefunde für R8 eingeordnet
- [x] Claude hat Entwurf und E1 freigegeben
- [x] Umfang in Build, App und Release-Prüfungen umgesetzt
- [ ] Review, CI, Integrations- und Betriebsabnahme

## Fachliche Prüfung

Die Ersatzformen folgen ADR 0088. Der gemeinsame Katalog enthält die zur Fachprüfung vorgesehenen Versionen. Fachliche Freigaben und echte Geräteproben gehören in die nachgelagerten Abnahmen.
