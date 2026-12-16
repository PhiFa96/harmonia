# M5 N-L: Literaturabgleich der Stufen 3–4 (Katalog 48)

Letztes Paket der Nacharbeit N3/N4 ([Arbeitsplan](n3-n4-arbeitsplan.md)), auf `main@4c6bbbd`. Es gleicht die Kernaussagen der Karten der Stufen 3–4 mit offenen Lehrwerken und Fachseiten ab und schließt A13 (Stimmumfänge).

## Was ändert sich?

- **Quellenanhang** [n-l-quellenanhang.md](n-l-quellenanhang.md): 33 Kernaussagen aus 113 Karten, je zwei unabhängige Quellen.
  - 25 bestätigt, 7 teilweise, eine ohne zweite Quelle (methodisch), keine widersprochen.
  - Abweichende Konventionen sind vermerkt, etwa die Bassgrenzen im SATB-Satz, die Seitensatztonart v in Moll und das Etikett des kadenzierenden Quartsextakkords.
- **Karte `satz.l4.voice-leading.card-range`** (A13), DE, en-US und en-GB: Sie nennt jetzt die Umfänge, die das Satzprofil `p4.10-root-position-v1` prüft (Sopran C4–G5, Alt G3–D5, Tenor C3–G4, Bass E2–C4). Dazu kommt der Hinweis, dass andere Lehrwerke den Bass etwa F2 oder G2 bis D4 setzen. Das Profil selbst ist unverändert.
- Katalog, Fähigkeitsplan und öffentliche Daten stehen auf 48.

## Prüfwerte

- **Geändert:** 2 Datensätze, beide Stufe 4, `entwurf`, Version 48: `satz.l4.voice-leading.card-range` und `satz.l4.voice-leading.article`.
- **Unverändert:** alle übrigen 1.180 Datensätze. Keine `in_pruefung`-Zeile ist betroffen.
- **Methode:** alle Prüfwerte mit `createFingerprints` vor und nach der Änderung berechnet und verglichen.

## Neustart aktiver Durchgänge

Nicht nötig. Es ändern sich nur Karte und Artikel, keine Lektion und kein Übungssatz.

## Wie wurde es geprüft?

- **Quellen:** Seiten über das Abrufwerkzeug gelesen, teils von drei Hilfsagenten (Sonnet), die tragenden Stellen von Claude selbst. Das Werkzeug liefert Zusammenfassungen, keine Volltexte. Gedruckte Standardwerke sind nicht gelesen und werden nicht als Beleg genannt. Selbstprüfung, keine unabhängige Fachprüfung.
- **Neue Tests:**
  - `packages/content/src/m5-n-l.test.ts`: Katalog 48, genau die zwei Datensätze auf 48.
  - `packages/i18n/src/m5-n-l-texts.test.ts`: Die Umfänge stehen in allen drei Sprachen in der Karte.
  - `tools/m5-n-l.test.mjs`: Die Umfänge der englischen und deutschen Karte entsprechen den Grenzen aus `satbOptions`. Ändert jemand das Profil, schlägt der Test fehl.
- **Angepasst:** `m5-n-b4.test.ts` prüft Version 47 jetzt als Mindestwert, wie in den Paketen davor.
- **Prüfbefehle** (Exitcode 0): `pnpm check:content`, `check:i18n`, `check:curriculum`, `check:content:fingerprint`, `check:tutor:catalogue`, `check:tutor:catalogue-v2`, `check:knowledge:v2`.
- **Paket-Tests:** content 1.844, i18n 670.
- **Statische Prüfungen:** `pnpm typecheck` und `pnpm lint` (8 GB), Exitcode 0; Prettier.
- **Weitere Tests:** exercises 829; `pnpm test:tools` 444 + 43; `pnpm check:deno` Exitcode 0.
- **App-Tests** (`apps/mobile`, `jest --runInBand`): 890 von 890 in 109 Testdateien.
