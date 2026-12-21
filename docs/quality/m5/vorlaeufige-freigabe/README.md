# Vorläufige Freigabe Stufen 1–2 (21.12.2026)

Grundlage: [ADR 0090](../../../decisions/0090-vorlaeufige-freigabe-nach-erstdurchgang.md), Entscheidung Phillip vom 21.12.2026 („Ja, vorläufig freigeben“).

## Umfang

Die Hülle des Release-Umfangs `kern-v1` (`packages/content/src/release-scope.json`, Stufen 1–2): 598 Datensätze, 259 in Stufe 1 und 339 in Stufe 2. Alle standen vor der Freigabe auf `in_pruefung` mit bestandenem Erstdurchgang unter `claude-code` zum aktuellen Prüfwert und ohne aktuellen Eintrag `nachbessern`.

Die Erstdurchgänge und ihre Befunde:

- Stufe 1: [Erstdurchgang K3](../stufe-1/erstdurchgang-k3/README.md)
- Stufe 2: [Notation](../stufe-2/erstdurchgang/notation.md), [Rhythmus](../stufe-2/erstdurchgang/rhythmus.md), [übrige Pakete](../stufe-2/erstdurchgang/uebrige-pakete.md), [K4](../stufe-2/erstdurchgang/k4-nacharbeit.md), [K5](../stufe-2/erstdurchgang/k5-nacharbeit.md)
- Stufen 1–2 nach K6: [Erstdurchgang K6](../k6-erstdurchgang.md)

## Was diese Freigabe nicht ist

- Kein Zweitdurchgang. Alle Prüfungen sind Selbstprüfungen von Claude; die unabhängige Prüfung durch eine Fachperson ist zurückgestellt, nicht erledigt.
- Bewusst offen aus den Erstdurchgängen: H2, H-4 und H-9 (Hinweise ohne fachlichen Fehler, siehe K6).
- Keine Aussage zu Geräten, Klangausgabe auf echter Hardware, Recht oder Store.

## Nachweis

`pnpm content:release --plan` meldet für alle 598 Datensätze „Nachweise vollständig (vorläufig, ADR 0090)“. `pnpm content:release --apply` setzt sie auf `freigegeben` und erzeugt den öffentlichen Katalog neu.
