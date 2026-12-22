# M5 K8 – Prüfwertdiff

Verglichen sind alle Datensätze vor und nach K8. Vorher ist `main@d4baac0` (Merge von #237), nachher der K8-Stand. Beide Stände sind mit `createProtocol(…).subject(…)` berechnet.

Ergebnis: **8** geänderte Prüfwerte, 0 neue Datensätze, alle auf Version 52. Zwei Zeilen der Stufe 2 waren `freigegeben`; die vorläufige Freigabe nach ADR 0090 gilt für ihren neuen Prüfwert nicht. Sechs Zeilen der Stufe 4 waren `in_pruefung`. Kein weiterer Datensatz verweist auf eine zurückgestufte Karte.

| Datensatz | Version | Status vorher | Prüfwert vorher | Prüfwert nachher | Grund |
| --- | --- | --- | --- | --- | --- |
| `aural.l2.triads.apply` | 51 → 52 | freigegeben | `2114d464ec41189dd0b76a7220490c0d9576c5ec4407bcbec325fe96c559e723` | `de3bbab0f3a85bd154e6e9834f683811a62d38d211b2e724dbdc15bc44507dcc` | Geänderter Übungssatz |
| `aural.l2.triads.apply.exercises` | 51 → 52 | freigegeben | `9645c3df6e72345468cc1e473b74363cc05c7701df7d7e04302afc9b42c0a727` | `aa48a61ec23b858f80afcd9f7899f058bc7a1c850d0235d2129a20cdb1e8aedb` | Auswahl, Erklärung und Klang nach der Wertung |
| `aural.l4.preparation.lesson1` | 51 → 52 | in_pruefung | `2ba1b58714af77d290cd463591ba5398b8aa805c529c270f703eaf51e5d4221e` | `34ed6e511064aeafd18366e024ea133f400d2e98fb36223137ff79d63ae3adb7` | Geänderter Übungssatz |
| `aural.l4.preparation.lesson1.exercises` | 51 → 52 | in_pruefung | `1031d3b92b227c3c748f5e45944a2c75a2e187f162e1cc628ab0b629563d7956` | `da255b615afeda24aa755171437c7b11d7407a0d91b21c89696be6d15e10cf41` | Auswahl, Erklärung und Klang nach der Wertung |
| `chords.l4.extensions.lesson3` | 51 → 52 | in_pruefung | `57c51d193f67609443a5fcd664f4468bbb00be63cdccf820620a01f91a64036d` | `b19791a57987a6e54c519b8e8b8e9b2e8ffe2475c85046ff506d344e3159a480` | Geänderter Übungssatz |
| `chords.l4.extensions.lesson3.exercises` | 51 → 52 | in_pruefung | `e19a1c5aec8ffe59927311f9436fe4fa4d6ceb0539555d3dcece7ea3263bbd8f` | `34a181e69dac64d15a96cdc58177e4888c53e60461b1608485ca5f41b23a8204` | Auswahl, Erklärung und Klang nach der Wertung |
| `jazzpop.l4.voicings.lesson3` | 51 → 52 | in_pruefung | `7cba2b7528d57b8448ee44ca6468172cebad0644c8809f34e38570dcd0329bcb` | `071ec6c1b7ddcb9d02ad496ab3b15ea43b59ed9d805f37f98b155806d818102f` | Geänderter Übungssatz |
| `jazzpop.l4.voicings.lesson3.exercises` | 51 → 52 | in_pruefung | `7e21653c9fdd705248c29823014a0bbde25288cff577ed3657ab2fe38972d136` | `bab65caf53da43d3e55bcf8a3d6eb26d4ca2b41477e53f7ee7af5b05016092b2` | Auswahl, Erklärung und Klang nach der Wertung |
