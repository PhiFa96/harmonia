# Betreiberangaben an einer Stelle

`config/betreiber.json` ist die einzige Stelle für Firmenname, Rechtsform, Anschrift, Kontakt, Support-Adresse, Web-Adresse und App-Name. Alles andere liest von hier:

| Wo es erscheint | Wie |
| --- | --- |
| Impressum, Datenschutzerklärung, AGB, Widerrufsbelehrung (DE/EN) | `docs/legal/drafts/*.md` sind Vorlagen mit Platzhaltern; `pnpm legal:drafts` und `pnpm website:build` setzen die Angaben ein. |
| Website unter `/about/` und `/about/legal/` | Support-Adresse, kanonische Adressen, Fußzeilen-Links und Rechtsseiten. |
| Store-Prüfpaket (`pnpm store:prepare`) | App-Name in allen Store-Texten, Marketing-, Support- und Datenschutz-URL. |
| App (`apps/mobile/app.config.ts`) | App-Name je Variante (z. B. „Harmonia (Vorschau)“). |
| Freigabe-Gates (`check:legal`, `check:storefront`, `check:beta`, `p2:status`) | Prüfen die Pflichtangaben aus dieser Datei; die Belege der Kanzlei bleiben in `apps/mobile/legal-readiness.json`. |

## Eintragen

Am bequemsten über das Formular:

```sh
pnpm betreiber:formular
```

Dann `http://127.0.0.1:4787/` öffnen, ausfüllen und speichern. Das Formular läuft nur auf dem eigenen Rechner, prüft Formate (E-Mail, https-Adresse, USt-IdNr.) und schreibt nur diese Datei. Unten im Formular stehen Vorschauen der Rechtstexte mit den eingetragenen Angaben.

Die Datei lässt sich auch direkt bearbeiten. Leere Angaben bleiben `null`, nicht `""`.

```sh
pnpm betreiber:status   # zeigt, welche Pflichtangaben noch fehlen
pnpm betreiber:env      # gibt die EXPO_PUBLIC_LEGAL_*-URLs für EAS und den Web-Build aus
pnpm legal:drafts       # schreibt die ausgefüllten Entwürfe nach artifacts/legal/ (Markdown und HTML)
```

## Felder

Pflicht für die Veröffentlichung: App-Name, Firmenname, Rechtsform, Straße, PLZ, Ort, Land, E-Mail, Support-Adresse, Web-Adresse. Bei UG, GmbH und anderen juristischen Personen zusätzlich die vertretungsberechtigte Person. Registergericht und Registernummer nur zusammen.

Freiwillig: Telefon, Register, USt-IdNr., inhaltlich verantwortliche Person, eigene Datenschutz-Adresse (sonst gilt die Impressums-E-Mail), datenschutzbeauftragte Person. Fehlt eine freiwillige Angabe, entfällt die zugehörige Zeile in den Texten.

Ein anderer App-Name als „Harmonia“ wird in Website- und Store-Texten automatisch eingesetzt. Die 30-Zeichen-Grenze der Stores wird geprüft. Die Markenprüfung bleibt eine eigene Freigabe (`website/readiness.json`, `approvals.brand`).

## Was diese Datei nicht ist

Keine Zugangsdaten, Schlüssel oder privaten Belege hier eintragen. Die Datei ist öffentlich im Repository und in der App. Ein vollständiger Eintrag ist keine rechtliche Freigabe: Die Texte bleiben als Entwurf gekennzeichnet, bis die Prüfung je Dokument in `apps/mobile/legal-readiness.json` belegt ist.
