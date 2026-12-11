# Codex-Auftrag R: Erste veröffentlichte App (Ziel A, Umfang „Kern“)

Stand 08.12.2026, `main@984c426`. Verfasst von Claude Code nach den Entscheidungen von Phillip im Gespräch vom 08.12.2026. Dieser Auftrag ersetzt nicht [fertigstellung.md](fertigstellung.md); er konkretisiert dessen Meilensteine M3–M7 für den technischen Anteil.

## 1. Entscheidungen vom 08.12.2026

| Punkt | Entscheidung |
| --- | --- |
| Umfang der ersten App | **Kern:** Stufen 1–2 mit Onboarding, Einstufung, Lernpfad, Lektionen, Wiederholung (FSRS), gezieltem Üben, freien Übungssätzen, Wissensartikeln, Serie/XP/Tagesziel, lokalen Erinnerungen, Gast und Konto, Datenschutz/Export/Löschung, Inhaltsmeldungen. |
| Ausgeschaltet bis zu späteren Updates | KI-Tutor, Ligen, Rush, Duelle, tägliches Rätsel, Freunde/Quests, Mikrofon (Stimmgerät, Sing- und Nachspielaufgaben), MIDI, Server-Push. Ebenso alle P4-Bereiche: Chor, Satzwerkstatt, Zeitreise, Schule, Zertifikate, Stufe 5, Prüfungsmodus. |
| Plattformen | iOS, Android und Web gleichzeitig. |
| Bezahlung | Download kostenlos. Wie vereinbart (F06/ADR 0020): Lernen ist zunächst frei, die regenerierende Lernenergie begrenzt später, Premium hebt die Grenze auf. |
| Externe Voraussetzungen | Im Repository ist keine eingetragen: `tools/release/readiness.json` hat für Supabase-Produktion, EAS-Projekt, Betreiber und alle elf Betriebsabnahmen `null` beziehungsweise `false`. |

**Annahme zur Bezahlung (am 10.12.2026 durch E3 präzisiert, siehe Abschnitt 8):** Die Lernenergie ist nur aktiv, wenn auch der Kauf tatsächlich möglich ist. Steht der Checkout beim Start noch nicht (Preise F08, Anbieterkonten, Sandbox-Abnahme), erscheint die App vollständig kostenlos und die Energie bleibt aus. Eine Sperre ohne Kaufmöglichkeit darf es nicht geben.

## 2. Wer was macht

| Zuständig | Aufgaben |
| --- | --- |
| **Codex** | Alles Technische in den Paketen R0–R8 unten. Übergibt getestete Arbeitsbranches mit PR-Beschreibung. |
| **Claude Code** | Fachprüfung Stufen 1–2 (Erst- und Zweitdurchgang), Fachentscheidungen, Review, PR, CI und Merge der Codex-Branches. |
| **Phillip** | Betreiber, Name/Domain, Konten bei Apple, Google, Expo, Supabase, RevenueCat und weiteren Anbietern, Preise F08, Rechtsprüfung durch Fachleute, echte Geräte, Beta mit 30–100 Personen, Veröffentlichungsentscheidung, 72 Stunden Launch-Beobachtung. |

Codex kann diese Punkte nicht ersetzen: keine Rechtsprüfung, keine Fachfreigabe, keine Kontoanlage, keine echten Geräte- oder Beta-Nachweise, keine Veröffentlichung. Die Gates bleiben so lange rot, bis echte Belege vorliegen. Kein Gate darf durch Vorlagen, Platzhalter oder Simulationen grün werden.

## 3. Pakete für Codex

Reihenfolge: R0 und R1 zuerst, weil alle anderen darauf aufbauen. Danach R2–R8, soweit sie voneinander unabhängig sind, auf getrennten Branches. Jeder Branch basiert auf dem aktuellen `main`.

### R0 – Bestandsaufnahme und Checkliste für Phillip

Branch `codex/release-a-r0-voraussetzungen`.

- Alle externen Bindungen erfassen, die der Kern-Release braucht. Quellen sind `tools/release/readiness.json`, `apps/mobile/app.config.ts`, `apps/mobile/eas.json`, `supabase/config.toml`, die Umgebungsvariablen in `apps/mobile/src/types/env.d.ts` und die Release-, Beta-, Store- und Rechts-Gates.
- Ergebnis `docs/plan/release-a-voraussetzungen.md`: je Voraussetzung, was sie ist, wer sie anlegt, welche Angabe zurück ins Repository kommt (nie ein Geheimnis) und welches Gate sie freigibt. Schritt für Schritt für Phillip, getrennt nach Apple, Google, Expo/EAS, Supabase (EU, Staging und Produktion), RevenueCat, Domain/DNS/Hosting, E-Mail-Versand (SMTP) und Absturzüberwachung.
- Wo noch kein Anbieter gewählt ist (Web-Hosting, Absturzüberwachung nativ, SMTP), zwei bis drei Möglichkeiten mit Datenschutz- und Kostenfolgen nennen. Nichts davon einbauen, bevor Phillip entschieden hat.

**Fertig, wenn** jeder offene Eintrag aus `pnpm p2:status --json` einer Zeile der Checkliste zugeordnet ist.

### R1 – Release-Umfang „Kern“ technisch verankern

Branch `codex/release-a-r1-umfang`. Vor der Umsetzung einen kurzen Entwurf im Branch ablegen (Abschnitt „Entwurf“ der PR-Beschreibung), den Claude freigibt.

1. **Ein versionierter Umfang** (zum Beispiel `release-scope: kern-v1`) legt fest, welche Funktionen aktiv sind. Er gilt gleich in App, Web-Export, Edge Functions und Gates. Keine verstreuten Einzelschalter.
2. **App:** Im Kern-Umfang erscheinen Tutor- und Liga-Tab, Rush, Duell, Rätsel, Freunde, Stimmgerät, MIDI-Auswahl und alle P4-Routen nicht. Deep Links darauf führen auf die vorhandene 404-Ansicht. Prüfen, dass der Produktions-Export diese Bereiche nicht erreichbar macht; wo Metro sie ohne großen Umbau auslassen kann, auslassen.
3. **Server:** Functions ausgeschalteter Funktionen werden im Kern-Release nicht bereitgestellt oder antworten mit einem festen Fehler. Die Deploy-Liste je Umfang steht in einer Datei, nicht im Kopf.
4. **Gates scopefähig machen:** `tools/release/check.mjs`, die Store-, Beta- und KI-Gates fragen Nachweise nur für aktive Funktionen ab, zum Beispiel Tutor-Kalibrierung, Tutor-Tagesbudget und Server-Push. Nicht anwendbare Punkte erscheinen mit Begründung als „nicht im Umfang kern-v1“ und werden nicht gelöscht. Die KI-Verordnungsprüfung für den allgemeinen Bereich bleibt Pflicht. Ob Kern ohne Tutor darunter fällt, entscheidet die Rechtsprüfung, nicht das Gate.
5. **Mikrofonaufgaben in Stufen 1–2.** Drei Übungssätze enthalten sie: `aural.l1.pitch-intervals.intervals.exercises` (SING_INTERVAL, SIGHT_SING), `aural.l2.melody.foundation.exercises` (SIGHT_SING) und `aural.l2.melody.apply.exercises` (PLAY_BACK). Zuerst den Ist-Ablauf ohne Mikrofonfreigabe dokumentieren. Danach Varianten mit ihren Folgen für Länge 8/10/12, Planschlüssel, Prüfwerte und Bestehensregel vorschlagen. **Claude entscheidet** vor der Umsetzung (E1 unten). Prüfwert und Planschlüssel müssen den Umfang binden: Was geprüft wurde, ist genau das, was ausgeliefert wird.
6. Tests in DE, en-US und en-GB: Komponenten- und Routentests, eine Produktions-Browserprobe für fehlende Tabs, gesperrte Deep Links und ausgeschaltete Functions, Gate-Tests für beide Umfänge.

**Fertig, wenn** ein Produktions-Export mit `kern-v1` nur den Kern zeigt, alle Gates den Umfang auswerten und Katalog sowie Prüfwerte außerhalb von E1 unverändert sind.

### R2 – Lernenergie und Premium für drei Plattformen

Branch `codex/release-a-r2-premium`.

- Die vorhandenen Bausteine (ADR 0019/0020, `apps/mobile/src/billing/`) auf den Kern-Umfang prüfen: Paywall, Restore, Kündigungseingang, Anbieterlinks. Premium-Texte nennen nur aktive Funktionen, also keinen Tutor und keine Ligen.
- Kopplung umsetzen und testen: Ohne verfügbaren Checkout ist die Energie aus (Annahme oben). Ein Test belegt, dass keine Sperre ohne Kaufmöglichkeit entstehen kann, auch nicht bei Anbieterfehlern oder offline.
- Web-Kauf: den vorgesehenen Weg über RevenueCat Web prüfen und dokumentieren, was für Web im Vergleich zu den Stores fehlt.
- Keine Preise erfinden. Produkt-IDs und Preise kommen aus Phillips Entscheidung F08 und den Anbieterkonten.
- Einen Ablaufplan für die echten Sandbox-Tests anlegen (Kauf, ausstehende Zahlung, Restore, Kündigung, Ablauf, Erstattung, Gerätewechsel), mit Belegfeldern für `approvals.billingAndCancellation`.

### R3 – Produktionsbetrieb vorbereiten (M4, technischer Teil)

Branch `codex/release-a-r3-betrieb`.

- EAS: Profile development, preview und production; Kanäle für Over-the-air-Updates; App-IDs nur als Konfiguration aus `readiness.json` und nie hart eingetragen. Prüfen, dass Updates eine nicht passende native Laufzeit nicht erreichen.
- Supabase: Bereitstellungsablauf für Staging und Produktion mit Migrationsreihenfolge, Functions des Kern-Umfangs, Secrets-Liste ohne Werte, Scheduler-Vorlagen nur für aktive Funktionen (Retention, kein Liga- oder Push-Cron).
- Web: Export mit COOP/COEP-Headern für SQLite/WASM und Website. Eine anbieterneutrale Header-Beschreibung, einen Adapter erst nach Phillips Hostingwahl (R0).
- Proben als Skripte mit Anleitung: Sicherung und Wiederherstellung, Rollback (App, Web, Datenbank), Monitoring-Alarm (`pnpm operations:monitor`). Was nur in der echten Umgebung geht, bekommt Belegfelder statt Erfolgsmeldung.
- Absturzüberwachung erst nach Phillips Anbieterwahl einbauen; vorher nur die Einbaustelle und die Datenschutzangaben vorbereiten.

### R4 – Store, Website und Medien

Branch `codex/release-a-r4-store`.

- Storetexte, Website und Support in DE, en-US und en-GB auf den Kern-Umfang kürzen: kein Tutor, keine Ligen, keine Duelle, kein Singen. Feldbudgets weiter prüfen (`pnpm check:storefront`).
- Apple-Datenschutzangaben und Google „Datensicherheit“ aus den tatsächlichen Datenflüssen des Kern-Umfangs ableiten, mit einer Tabelle Datenart → Zweck → Anbieter → Speicherdauer. Das ist eine Vorlage für die Rechtsprüfung, keine Freigabe.
- Screenshot- und Video-Pipeline für native Medien: Android im Emulator, falls in der Umgebung möglich, iOS über EAS-Build oder eine Anleitung für Phillips Mac. Web-Referenzbilder neu für Kern. Nur echte Aufnahmen; Platzhalter bleiben als offen markiert.

### R5 – Rechtsunterlagen technisch vorbereiten

Branch `codex/release-a-r5-recht`.

- Entwürfe in `docs/legal/` auf Kern und Freemium abgleichen: Datenschutzerklärung, AGB/Nutzungsbedingungen, Widerruf bei digitalen Abos, Impressum mit Platzhaltern für die Betreiberdaten, Liste der Auftragsverarbeiter und Übermittlungen. Nicht aktive Funktionen herausnehmen oder klar als „nicht in dieser Version“ kennzeichnen.
- `pnpm check:legal` an den Umfang anpassen. `check:legal:release` bleibt ohne echte Prüfbelege rot.
- Kein Text gilt als geprüft. Das Paket liefert eine geordnete Prüfunterlage für die Kanzlei.

### R6 – Geräte- und Beta-Abnahme vorbereiten (M6, technischer Teil)

Branch `codex/release-a-r6-geraete`.

- Maestro-Abläufe für iOS und Android im Kern-Umfang: Onboarding, Einstufung, Lektion mit Fehlerwiederholung, Wiederaufnahme nach App-Wechsel, Konto anlegen und abmelden, Export, Löschung, Paywall bei Energie 0 (nur falls aktiv). Lauffähig gegen einen Build; das tatsächliche Ausführen auf Geräten bleibt Phillips Abnahme.
- Messskripte und Anleitung für App-Start unter 3 s, Lektionsöffnung unter 1 s und hörbare Latenz bei Klaviatur und Rhythmus. Belegformat passend zu `qa:release` und den vier Geräteplätzen.
- Beta-Werkzeuge (`check:beta`, `beta:*`) auf den Kern-Umfang und alle drei Plattformen abgleichen: TestFlight, Play interner Test, geschützte Web-Beta. Testhinweise DE/en-US/en-GB ohne ausgeschaltete Funktionen.
- Bedienhilfen: Prüfliste für VoiceOver, TalkBack, Web-Screenreader, große Schrift und reduzierte Bewegung mit konkreten Schritten je Kernansicht.

### R7 – Inhaltsfreigabe technisch begleiten (M5)

Branch `codex/release-a-r7-inhalte`. Ohne fachliche Urteile.

- Prüfmappen Stufe 1 (K3-Stand) und Stufe 2 neu erzeugen, einschließlich Klangmappe. Die 60 automatischen Klangbefunde aus K3 als Liste mit Messwert und Fundstelle aufbereiten.
- Leeren Zweitdurchgangsbogen für alle Datensätze der Stufen 1–2 vorbereiten, getrennt vom Erstdurchgang, mit eigenem Feld für die Prüfkennung.
- `content:publish` als Trockenlauf: Was würde nach vollständigem Erst- und Zweitdurchgang veröffentlicht? Abhängigkeitshülle, öffentlicher Katalog, öffentliche Wissensartikel. Nachweisen, dass kein Datensatz der Stufen 3–5 und keine Mikrofonaufgabe gegen E1 hineinrutscht.
- Den Release-Kandidaten so vorbereiten, dass ein freigegebener Katalog ohne Codeänderung eingefroren werden kann.

### R8 – Restbefunde einordnen

Im PR von R1 mitliefern, kein eigener Branch.

- Offene M2-Punkte dem Kern-Umfang zuordnen: P3-30.04 (Einladungsdomain, nur Freunde → zurückgestellt), P3-15.02 (Messung → R6/M6), P3-29.01 (Wissenssuche, nur Tutor → zurückgestellt), Befund T Werkzeuge 4 (Tutor → zurückgestellt). Ergänzen, falls weitere auftauchen.
- Was den Kern betrifft, wird behoben oder als eigenes Paket vorgeschlagen.

## 4. Entscheidungen, die Codex nicht trifft

| Nr. | Frage | Wer |
| --- | --- | --- |
| E1 | Umgang mit den Mikrofonaufgaben in drei Übungssätzen der Stufen 1–2 | Claude, nach Codex' Entwurf in R1 |
| E2 | Hosting für Web, Absturzüberwachung, E-Mail-Versand | Phillip, nach R0 |
| E3 | Preise und Produkte (F08), Startzeitpunkt der Lernenergie | Phillip, entschieden am 10.12.2026 (Abschnitt 8): Start mit Kauf, Premium 3,99 €/Monat und 29,99 €/Jahr |
| E4 | Betreiber, Name, Domain, Supportadresse (F15/F16) | Phillip mit Beratung |
| E5 | Rhythmus-Übungsmodus (P3.12): bleibt an, weil er Teil des bewerteten Rhythmusablaufs der Stufen 1–2 ist; Abnahme der Latenz in M6 | Claude (vorläufig: an) |

## 5. Arbeitsweise und Abnahme

- Pro Paket ein Branch auf aktuellem `main` mit vorbereiteter PR-Beschreibung nach Repository-Vorlage. Codex erstellt keine PRs und merged nicht. Claude übernimmt Review, PR, CI und Merge.
- Vollständige lokale Prüfungen am Ende: `pnpm lint` (mit `NODE_OPTIONS=--max-old-space-size=8192`), `pnpm typecheck`, `pnpm test`, `pnpm check:content`, `pnpm check:i18n`, `pnpm check:deno`, `pnpm qa:web`, dazu die vom Paket berührten Gates. Ergebnisse mit Zahlen in die PR-Beschreibung.
- UI-Texte in DE, en-US und en-GB über `packages/i18n`. Katalog, Prüfwerte und Inhalte nur in R1/E1 und nur nach Claudes Entscheidung ändern. Keine Statusänderung auf `freigegeben`.
- Keine Geheimnisse, Schlüssel oder personenbezogenen Daten im Repository.
- Nichts als geprüft, abgenommen oder live behaupten, was nicht tatsächlich durchgeführt wurde. Simulationen heißen Simulation.

**Codex' Anteil ist fertig, wenn** `pnpm p2:status --json` im Umfang `kern-v1` nur noch Punkte zeigt, die echte Konten, Rechtsprüfung, Fachfreigabe, Geräte, Beta oder Phillips Entscheidung brauchen, und jeder davon in der Checkliste aus R0 mit Zuständigkeit steht.

## 6. Parallel: Claude

1. Erstdurchgang der 75 in K3 geänderten oder neuen Datensätze der Stufe 1. Dabei en-GB „repeat sign“ oder „repeat mark“ entscheiden und die 60 Klangbefunde ansehen.
2. Erstdurchgang der vier offenen Prüfpakete der Stufe 2: Intervalle und Akkorde (89), Tonleitern und Vorzeichnungen (71), Hören (68), Geschichte und Kontext (47). Dazu die sieben C-Zeilen der Gehörbildung.
3. Zweitdurchgang der Stufen 1–2 in einer getrennten Sitzung mit eigener Prüfkennung und eigenem Bericht.
4. E1 und E5 entscheiden; Review und Merge der Codex-Branches.

## 7. Freigaben vom 08.12.2026 (Claude)

**R0** (`codex/release-a-r0-voraussetzungen`, `9543008`): angenommen. Eine Korrektur: Die App meldet sich per E-Mail-Code an (P2.09), nicht per Magic Link. Der SMTP-Test in Schritt 7 prüft deshalb die zweisprachige Code-Mail aus der eigenen Vorlage, Bestätigung und Zustellung bei mehreren Postfachanbietern.

**E1:** Entschieden in [ADR 0088](../decisions/0088-stufen-1-2-ohne-mikrofonaufgaben.md). Variante A im gemeinsamen Katalog, keine Kern-Fassung:

- `aural.l1.pitch-intervals.intervals`: gemischte Spezifikation 2 → 6, SING_INTERVAL und SIGHT_SING entfallen.
- `aural.l2.melody.foundation`: INTERVAL_IDENTIFY_AURAL 6 → 8, SIGHT_SING entfällt.
- `aural.l2.melody.apply`: LISTENING_CHOICE `melodic-memory` 10 → 12, PLAY_BACK entfällt.
- Katalog und Fähigkeitsplan 37. Versionen und Planschlüssel der drei Lektionen und aller importierenden Lektionen nachziehen. Prüfwertdiff wie in K3 (vorher/nachher je Datensatz) und Planschlüsseldiff in die PR-Beschreibung.
- Nachweise: über 64 Seeds keine zwei identischen Aufgaben in einem Durchgang der drei Lektionen (Anzahl vorher/nachher angeben); Fehlerwiederholungen weiter mit anderer Antwort oder Klangquelle; Einstufung, freie Übungssätze, gezieltes Üben und FSRS-Quellen der Stufen 1–2 ohne Mikrofon-Aufgabentyp.

**R1-Entwurf** (`codex/release-a-r1-umfang`, `9539ee5`): angenommen mit diesen Vorgaben:

1. Durch E1 entfällt die „gebundene Sicht mit E1-Übungen“. Der Umfang begrenzt Stufen und Funktionen; der veröffentlichte Katalog bleibt der eine geprüfte Katalog. Das Kern-Gate vergleicht die tatsächliche Stufe-1/2-Abhängigkeitshülle und stellt fest, dass sie keinen Mikrofon-Aufgabentyp enthält.
2. Der Umfang ist eine Build-Konstante, die beim Export gegen das Manifest geprüft wird. Kein Laufzeitschalter, den Client oder Nutzer ändern können. Ein Produktionsbau ohne gültigen Umfang bricht ab.
3. Server: Bereitstellung nur aus der Positivliste. Für ausgeschaltete Functions genügt, dass sie in Kern-Umgebungen nicht bereitgestellt werden; der Nachweis gegen Staging gehört zu R3.
4. Native Kern-Builds ohne Mikrofon-Berechtigungstext und ohne Remote-Push-Berechtigung; lokale Erinnerungen bleiben. MIDI-Abhängigkeiten nur, soweit sie ohne Mikrofon keine Berechtigung anfordern.
5. Es gibt keine Produktionsnutzer aus einem früheren Umfang. Laufende Pläne aus Entwicklungs- oder Beta-Builds werden beim Umfangswechsel neu gestartet; eine Migration ist nicht nötig.
6. Bundle-Auslassung nur, wo Expo Router das ohne Umbau erlaubt. Maßgeblich ist, dass gesperrte Routen nicht erreichbar sind.
7. E1 und R1 als getrennte Commits auf demselben Branch, E1 zuerst. So kann Claude die Katalogänderung fachlich getrennt prüfen.

**R8:** angenommen wie vorgelegt.

**E5:** Rhythmus-Übungsmodus bleibt an.

Danach R1 umsetzen, dann R2–R7 wie vereinbart. E2 und E3 liegen bei Phillip.

## 8. Entscheidung E3 vom 10.12.2026 (Phillip)

**Release A startet mit Kaufmöglichkeit.** Lernenergie und Premium sind vom ersten Tag an aktiv. Es bleibt das in F06/ADR 0020 festgelegte Modell:

- Kostenlos: Stufen 1–2 (`freeMaxLevel: 2`) mit regenerierender Lernenergie. Die Startwerte sind 30 Punkte und ein Punkt alle zehn Minuten (änderbare Policy-Werte, keine Tarifzusage).
- Premium: unbegrenzte Lernenergie. Weitere Stufen und der Tutor kommen erst mit späteren Releases. Premium-Texte nennen im Umfang `kern-v1` nur die Energie (R2).
- Die Kopplung aus R2 bleibt als Schutz: Ist der Kauf beim Start oder später nicht tatsächlich möglich (Anbieterfehler, fehlende Rechtstexte, offline), gibt es keine Grenze. Seit PhiFa96/harmonia#208 gilt das auch für Gäste.

Damit gehören zu den Startvoraussetzungen, nicht mehr zu einem späteren Update:

1. ~~Preise F08~~ entschieden (siehe unten). Produkte mit diesen Preisen anlegen; Codex erfindet keine Produktkennungen, bevor Name und App-IDs feststehen.
2. Produkte in App Store Connect und Play Console, Angebote und Web-Checkout in RevenueCat, öffentliche SDK-Keys je Plattform, Webhook-Secret serverseitig ([Checkliste](release-a-voraussetzungen.md), Schritt 5).
3. Rechtstexte für Kauf, Widerruf und Kündigung mit Abnahme (R5, `approvals.billingAndCancellation`).
4. Echte Sandbox-Abnahme nach dem R2-Ablaufplan auf iOS, Android und Web.
5. In der Produktions-Policy `checkoutEnabled: true` erst nach 1–4 setzen.

### F08 Preise (10.12.2026, Phillip)

Premium für Release A: **3,99 € im Monat, 29,99 € im Jahr** (Jahresabo etwa 37 % günstiger). Begründung: Premium hebt in `kern-v1` nur die Energiegrenze auf; ein niedriger Einstiegspreis passt dazu. Zur Orientierung lagen am 10.12.2026 nur Sekundärangaben vor: Duolingo Super (mit Musikkurs) rund 16,49 € im Monat, EarMaster rund 5,50 $ im Monat, Einzel-Apps wie Tenuto oder Complete Ear Trainer als Einmalkauf um 5–7 $. Diese Angaben sind nicht im Store geprüft.

- Kein Probezeitraum zum Start; die regenerierende Gratisenergie übernimmt diese Rolle.
- Keine Einmalkauf-Option in Release A (ADR 0019 sieht nur Monat/Jahr vor).
- Mit Stufe 3+ oder Tutor ist ein neuer Preis vorgesehen. Bestehende Abos behalten dann ihren Preis.
- Apple- und Google-Programm für kleine Entwickler (15 % Provision) vor dem Start beantragen.
- Die Euro-Preise gelten für die Eurozone. Preise anderer Länder setzt Phillip im jeweiligen Store, ausgehend von diesen Werten.

