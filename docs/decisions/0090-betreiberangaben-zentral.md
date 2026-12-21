# ADR 0090 – Betreiberangaben an einer Stelle, Rechtstexte als Vorlagen

**Status angenommen · Auftrag Phillip am 21.12.2026, Umsetzung Claude.**

## Kontext

Für Release A fehlen Betreiberangaben (Firmenname, Rechtsform, Anschrift, Kontakt, Domain, Support). Bisher lagen sie an drei Stellen: `apps/mobile/legal-readiness.json` (`operator`), `website/readiness.json` (`publicOrigin`, `supportEmail`) und die Umgebungsvariablen `EXPO_PUBLIC_LEGAL_*`. Der App-Name „Harmonia“ war in `app.config.ts` und der Website fest eingetragen. Die Rechtstexte in `docs/legal/drafts/` waren Stichpunkte mit Lücken. Phillip möchte die Angaben selbst eintragen, ohne mehrere Dateien abzugleichen.

## Entscheidung

1. **Eine Datei.** `config/betreiber.json` hält alle öffentlichen Betreiberangaben und den App-Namen. Schema, Formatprüfung und Pflichtfelder stehen in `apps/mobile/src/legal/operator.ts`, damit App-Konfiguration und Node-Werkzeuge denselben Code nutzen.
2. **Ableiten statt kopieren.** `website/readiness.json` und `legal-readiness.json` enthalten keine Betreiberangaben mehr, nur noch Freigaben und Belege. Gates, Website, Store-Paket und `app.config.ts` lesen die zentrale Datei. Die offenen Gate-Schlüssel bleiben dieselben (154 vor und nach der Änderung).
3. **Formular.** `pnpm betreiber:formular` öffnet ein lokales Formular auf 127.0.0.1, das nur diese Datei schreibt und ungültige Formate abweist.
4. **Rechtstexte als Vorlagen.** Die Entwürfe sind ausformuliert und enthalten Platzhalter. Fehlende Pflichtangaben erscheinen sichtbar markiert, fehlende freiwillige Angaben entfallen mit ihrer Zeile. Offene Rechts- und Anbieterfragen stehen als `[[offen: …]]` im Text.
5. **Entwurf bleibt Entwurf.** Jede erzeugte Seite trägt einen Entwurfshinweis und `noindex`, bis die Prüfung des Dokuments in `legal-readiness.json` belegt ist. Ein Release-Build mit offenen Stellen oder ohne Beleg bricht ab.
6. **App-Name.** Ein anderer Name wird in Website- und Store-Texten durch Ersetzen von „Harmonia“ eingesetzt; die Längenprüfung läuft danach.

## Folgen

- Eigene URLs über `EXPO_PUBLIC_LEGAL_*` haben weiter Vorrang; `pnpm betreiber:env` gibt die URLs der erzeugten Seiten aus.
- Die Widerrufsfunktion nach § 356a BGB (seit 19.06.2026) ist nicht umgesetzt. Sie ist vor dem Web-Verkauf nötig und in der Widerrufsbelehrung als offen markiert.
- Die Rechtstexte ersetzen keine Prüfung durch eine Kanzlei.
