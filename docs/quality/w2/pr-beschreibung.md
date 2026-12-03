## Arbeitsschritt

W2 · Lokale Vektorsuche für P3-29.01. Basis `a5085c10ccd03896566274cf6f4d7425027271e7` aus PR #182, bei Start offen. Branch `codex/w2-knowledge-vector-search`.

## Was ändert sich?

- Dokumentierter Modellbeschaffungsblocker. HTTPS-CONNECT zu `huggingface.co` endet mit HTTP 403 (`curl` Exit 56). `us.aws.cdn.hf.co` fehlt ebenfalls in der wirksamen Cloud-Allowlist. Der Antrag auf die beiden Hostfreigaben wurde von der veröffentlichten Umgebungskonfiguration zurückgewiesen.
- Messregeln vorab festgelegt. V2 verwendet die ersten 24 Cosinustreffer, V3b zusätzlich eine Rangfusion mit der Wortsuche. Der W1-Abstimmungssatz ist bytegleich. Der ADR-Entwurf 0086 bleibt vorgeschlagen.

## Wie wurde es geprüft?

Die W1-Bezugswerte sind 49/120 und 0/60 (Wortsuche), 52/120 und 0/60 (V1) sowie 8/120 und 60/60 (V3). Der W2-Lauf endet an der Modellbeschaffung. Die Build-, Treffer-, Ressourcen- und Prüfsummenmessungen folgen nach der Freigabe. [W2-Messregeln und Vergleichstabelle](https://github.com/PhiFa96/harmonia/blob/codex/w2-knowledge-vector-search/docs/plan/wissenssuche-semantik.md#w2--lokale-vektorsuche-03122026)

`pnpm lint` mit 8.192 MiB, `pnpm typecheck`, `pnpm format:check`, `pnpm check:content` und `pnpm check:i18n` bestanden. `pnpm test:tools` meldete 346/346 plus 39/39 bestandene Tests. Der Inhaltscheck meldete 195 interne und 0 freigegebene Lektionen.

## Abnahme

- [x] Netzblocker und Vergleichsstand dokumentiert.
- [x] Messverfahren und Abnahmekriterien vorab beschrieben.
- [ ] Modellrevision, Gewichte und Tokenizer verifizieren.
- [ ] V2 und V3b auf dem W1-Satz messen und Worker-Budget prüfen.
- [ ] Nur bei erreichter Abstimmungsqualität eine W2-Regel einfrieren. Claude führt den unabhängigen Prüfsatz einmalig aus.
- [ ] GitHub-CI und Review durch Claude.
