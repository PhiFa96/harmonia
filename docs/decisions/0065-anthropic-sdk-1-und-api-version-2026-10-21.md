# ADR 0065: Anthropic-SDK 1.x (1.3.0) und API-Version 2026-10-21

Status: angenommen (31.10.2026)

## Kontext

Der Tutor (`supabase/functions/_shared/tutor-*.ts`) und die Werkzeuge (`tools/tutor-benchmark*`, `tools/knowledge-smoke.ts`) waren auf `@anthropic-ai/sdk` 0.133.0 gepinnt. Eine neuere Version durfte nur mit eigener Abnahme kommen (CLAUDE.md, ADR 0015). Dependabot schlug mit PhiFa96/harmonia#114 die Version 1.1.0 vor, änderte aber nur `package.json`. Die Deno-Importe `npm:@anthropic-ai/sdk@0.133.0` und die `paths` in den beiden tsconfig-Dateien wären unverändert geblieben, Node und Deno hätten danach verschiedene SDKs verwendet.

Ab 1.0.0 sendet das TypeScript-SDK die API-Version `2026-10-21` statt `2023-06-01`. Laut offiziellem Migrationsleitfaden (`platform.claude.com/docs/en/api/migration-2026-10-21`) bringt das diese Bruchstellen:

1. Sampling-Parameter (`temperature`, `top_p`, `top_k`) führen zu einem 400-Fehler.
2. `document`-Blöcke in `assistant`-Nachrichten führen zu einem 400-Fehler.
3. `text`-Blöcke mit `citations` in `user`-Nachrichten führen zu einem 400-Fehler.
4. In der Admin- und Analytics-API entfallen Felder.
5. Das SDK selbst ändert sich: `MessageParam` ist eine Union nach Rolle, API-Schlüssel gehen als `Authorization: Bearer`, ein Client hält genau ein Credential, und die Lizenz ist Apache 2.0.

## Entscheidung

- **Umstellung:** Root-`package.json`, alle `npm:`-Specifier und die tsconfig-`paths` stehen einheitlich auf 1.3.0. Abgenommen wurde zuerst 1.1.0; laut offiziellem Changelog bringen 1.2.0 und 1.3.0 nur neue Endpunkte (Message Threads, Nutzungsberichte, Claude Tag) und Bugfixes ohne Breaking Changes. Alle Prüfungen sind mit 1.3.0 wiederholt.
- **Bestandsaufnahme zu den Punkten 1–4:**
  - keine Sampling-Parameter;
  - Wissensdokumente nur in `user`-Nachrichten;
  - der gespeicherte Verlauf wird als reiner Text ohne `citations` zurückgegeben;
  - keine Admin- oder Analytics-API.
  Es war keine Codeänderung nötig.
- **Punkt 5:**
  - Die lokale Modellattrappe verengt Nachrichten ausdrücklich auf `UserMessageParam` und setzt das neue Pflichtfeld `Usage.speed`.
  - Der Client übergibt weiterhin nur `apiKey`. `authToken: null` und `webhookKey: null` zählen nicht als zweites Credential.
  - Der Host bleibt fest `https://api.anthropic.com`, ohne Proxy. Der Wechsel von `X-Api-Key` zu `Authorization: Bearer` braucht deshalb keine Anpassung; das Repo enthält keine Stelle, die `X-Api-Key` liest oder setzt.
- **Kein Tracing:** SDK 1.x schaltet OpenTelemetry-Spans und die Weitergabe des Trace-Kontexts (`traceparent`) standardmäßig ein und liest dafür `ANTHROPIC_OPEN_TELEMETRY*` aus der Umgebung. Tutor und Kalibrierwerkzeug setzen deshalb ausdrücklich `openTelemetry: { propagation: false, traces: false }`. Die Kurzform `false` würde nur die Spans abschalten. Damit bleibt der bisherige Grundsatz bestehen: keine SDK-Protokollierung und keine zusätzlichen Kopfzeilen. Unter den eng gesetzten Deno-Rechten der Proben hätte das SDK ohne diese Option beim Erzeugen des Clients mit `NotCapable` abgebrochen.
- **Lizenz:** Das SDK steht ab 1.0.0 unter Apache 2.0. Das Repo führt keine Lizenzliste der Abhängigkeiten, deshalb ist kein Eintrag anzupassen.

## Folgen

- **Lokal grün:**
  - `typecheck` für Functions und Tools;
  - `check:tutor` (1266 simulierte Prüfungen), `check:knowledge` (1157), `check:tutor:benchmark` (49) und `check:tutor:catalogue`;
  - `test:tools` (236 + 38).
  Alle laufen mit ersetztem Transport.
- **Nicht geprüft:**
  - kein echter API-Aufruf unter `2026-10-21`, weil eine sichere Schlüsselbindung fehlt;
  - keine Kosten- und Qualitätsmessung;
  - `db:test:tutor` läuft nur in der CI.
- **Offen:** Vor dem ersten Produktiveinsatz `pnpm check:tutor:live` ausschließlich manuell mit sicherer Bindung ausführen. Die echte Kalibrierung des Prompts v5 ist ohnehin offen.
- **Künftige Upgrades:** Ein weiteres Major-Upgrade braucht wieder eine eigene Abnahme. Dabei sind alle drei Orte (package.json, `npm:`-Specifier, tsconfig-`paths`) gemeinsam zu ändern.

## Nachtrag T7a (01.12.2026)

Root-Manifest und Lockfile, die sieben Dateien mit `npm:`-Importen sowie
beide TypeScript-`paths` verwenden gemeinsam SDK 1.14.0.

- Der [Changelog 1.4.0–1.14.0](https://github.com/anthropics/anthropic-sdk-typescript/blob/sdk-v1.14.0/CHANGELOG.md)
  nennt keine als Breaking Change gekennzeichnete Umstellung. Die für den
  Tutor relevante Verhaltensänderung in 1.9.0 weist ungültige Zeichen in
  gestreamtem Werkzeug-JSON ab. Gültiges und unvollständiges JSON wird wie
  zuvor verarbeitet. 1.5.0 und 1.11.0 ändern die SSE-Verarbeitung für bessere
  Leistung. Die Änderungen an Fehlerklassen und -codes erfordern keine
  Anpassung der Tutor- oder Batch-Aufrufer.
- Im Vergleich der veröffentlichten Typdefinitionen sind `Usage`,
  `MessageDeltaUsage`, `TextCitation` samt Zeichen-, Seiten- und Blockzitaten
  sowie `StopReason` gleich. Die simulierten Tutor- und Wissensläufe prüfen
  Streaming, Werkzeugfortsetzungen, Zitate und die Statusabbildung. Der
  Kostentest behält 400 Cache-Lesetokens, 600 5-Minuten-Schreibtokens und
  5.950.000 Nano-USD über zwei Runden bei.
- In 1.9.0 entfällt der alte Beta-Header für `beta.messages.batches`, und
  1.13.0 ergänzt einen Fehlercode für die Batch-Erstellung und korrigiert
  Beta-Request-Typen. Die Kalibrierwerkzeuge verwenden `messages.batches`
  ohne Beta-Header. Der lokale Transporttest baut weiterhin eine Batch-Anfrage
  und liest die simulierten Ergebnisse.
- Der Standardheader `anthropic-version: 2026-10-21` und Bearer-Auth sind
  in beiden Anfragen der simulierten Tutor-Fortsetzung geprüft. 1.12.0
  korrigiert das Zusammenführen von `ANTHROPIC_CUSTOM_HEADERS` mit
  `defaultHeaders` bei `Headers`- oder Array-Eingaben. Tutor und Batch-Werkzeug
  setzen keine solchen Standardheader.
- `openTelemetry: { propagation: false, traces: false }` bleibt an beiden
  Client-Konstruktoren wirksam. Der SDK-Quellvergleich zeigt dieselbe
  Abschaltoption für Spans und Trace-Kontext, keine zusätzlichen Kanäle im
  verwendeten Messages- und Batch-Client. Der simulierte Tutor-Transport
  prüft die Abwesenheit von `traceparent`, `tracestate` und `baggage`.
  SDK-Logging bleibt im Tutor auf `off`.

Ein echter Anthropic-Aufruf mit SDK 1.14.0 und API-Version `2026-10-21`
sowie die Live-Kosten- und Modellabnahme bleiben offen. In diesem Auftrag
stand keine Schlüsselbindung zur Verfügung.
