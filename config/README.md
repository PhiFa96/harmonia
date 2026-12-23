# Betreiberangaben an einer Stelle

`config/betreiber.json` ist die einzige Stelle für Firmenname, Rechtsform, Anschrift, Kontakt, Support-Adresse, Web-Adresse und App-Name. Alles andere liest von hier:

| Wo es erscheint | Wie |
| --- | --- |
| Impressum, Datenschutzerklärung, AGB, Widerrufsbelehrung (DE/EN) | `docs/legal/drafts/*.md` sind Vorlagen mit Platzhaltern; `pnpm legal:drafts` und `pnpm website:build` setzen die Angaben ein. |
| Website unter `/about/` und `/about/legal/` | Support-Adresse, kanonische Adressen, Fußzeilen-Links und Rechtsseiten. |
| Store-Prüfpaket (`pnpm store:prepare`) | App-Name in allen Store-Texten, Marketing-, Support- und Datenschutz-URL. |
| App (`apps/mobile/app.config.ts`) | App-Name je Variante (z. B. „Harmonia (Vorschau)“). |
| Freigabe-Gates (`check:legal`, `check:storefront`, `check:beta`, `p2:status`) | Prüfen die Pflichtangaben aus dieser Datei; die Belege der Kanzlei bleiben in `apps/mobile/legal-readiness.json`. |

## Eintragen über das Admin-Konto (empfohlen)

In der App unter **Profil → Firmendaten (Admin)**. Der Eintrag erscheint nur, wenn du mit einem Admin-Konto angemeldet bist (ADR 0093). Speichern prüft dieselben Formate wie das Formular und hält einen Verlauf aller Änderungen.

Einmalig dein Konto als Admin eintragen: im Supabase-Dashboard unter *SQL Editor*, nachdem du dich in der App einmal mit deiner E-Mail angemeldet hast:

```sql
insert into public.operator_admins(user_id)
select id from auth.users where email = 'deine@adresse.de';
```

Vor jedem Build übernimmt `pnpm betreiber:pull` den gespeicherten Stand in diese Datei (braucht `EXPO_PUBLIC_SUPABASE_URL` und `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). `pnpm betreiber:pull --check` meldet nur, ob die Datei abweicht. Danach die Datei wie gewohnt committen.

## Eintragen über das lokale Formular

Ohne Server geht es über das Formular:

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
