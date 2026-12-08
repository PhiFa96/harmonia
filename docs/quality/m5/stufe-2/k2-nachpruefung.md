# K2-Nachprüfliste der Stufe 2

Alle 377 Zeilen wurden mit `createProtocol(…).subject(…)` berechnet. Alt ist der Prüfwert des jüngsten Protokolleintrags mit Durchgang `erst`, bei Zeilen ohne Eintrag der Prüfwert auf `a5d4a0e`. Die maschinenlesbare Liste führt die Basis zusätzlich für jede Zeile. [JSON](k2-nachpruefung.json) · [K2-Prüfwertdiff](../k2-pruefwertdiff.md)

| Klasse | Zeilen | Bedeutung |
| --- | ---: | --- |
| A | 37 | Jüngster Eintrag mit Nachbesserung, davon 15 Notation und 22 Rhythmus |
| B | 3 | Bestanden mit inzwischen geändertem Prüfwert |
| C | 7 | Ohne Eintrag und gegen die Basis geändert, Paket Gehörbildung |
| D | 81 | Bestanden mit identischem Prüfwert, einschließlich übernommener Stufe-1-Einträge |
| Offen | 249 | Ohne Eintrag und mit unverändertem Prüfwert |

Alle A-Zeilen haben einen geänderten Prüfwert. Die 47 geänderten Prüfwerte in der Hülle ergeben mit den 5 Zeilen unter `rhythm.l4.complex.*` die 52 Änderungen des Katalogdiffs.

## Auf Entwurf zurückgesetzte Lektionen

- `notation.l2.clefs-registers.bass`
- `notation.l2.spelling.practice`
- `rhythm.l2.subdivision.apply`

## Geänderte feste Planschlüssel bei identischem Prüfwert

Der feste Mischplan enthält versionierte Wiederholungsquellen. Der Prüfwert der Lektion bindet die eigenen Übungssätze, deren Reihenfolge und Verhalten. Die Referenzen des festen Mischplans gehen in diesen Prüfwert nicht ein. Die Prüfmappe zeigt die eigenen Sätze und die Fehlerwiederholung der gezeigten Spezifikation. Sie enthält keinen Ablauf der eingestreuten Wiederholungsquellen. [Prüfwertschema](../../../decisions/0087-freigabe-nur-mit-gebundenem-pruefnachweis.md)

- `intervals.l2.qualities-build.practice`
- `intervals.l2.qualities-build.apply`
- `intervals.l2.inversion.practice`
- `scales.l2.major.practice`
- `scales.l2.major.apply`
- `scales.l2.minor.foundation`
- `scales.l2.minor.practice`
- `scales.l2.keys.foundation`
- `scales.l2.keys.practice`
- `chords.l2.qualities.foundation`
- `chords.l2.qualities.practice`
- `chords.l2.inversions.foundation`
- `aural.l3.dictation.lesson1`
- `aural.l3.dictation.lesson2`

## Datensätze

| Datensatz | Paket | Klasse | Alter Prüfwert | Neuer Prüfwert | Befunde |
| --- | --- | --- | --- | --- | --- |
| `area.aural` | aural | D | `507f36d902f232575b9756a0250c5275e5d7c48fd86335a0fc00a6185c3b6953` | `507f36d902f232575b9756a0250c5275e5d7c48fd86335a0fc00a6185c3b6953` | – |
| `area.chords` | chords | offen | `f6acfc46fe9bc10969d881d24e5eb4d40928f5954132bb75130ecd52ec66b7d0` | `f6acfc46fe9bc10969d881d24e5eb4d40928f5954132bb75130ecd52ec66b7d0` | – |
| `area.history` | history | D | `aa415fdec847912b1349b108886c67f0e4e25870c49d9a6d008baa8f86ad7d97` | `aa415fdec847912b1349b108886c67f0e4e25870c49d9a6d008baa8f86ad7d97` | – |
| `area.intervals` | intervals | D | `c4f326cf32113ced1b108b7879c38df7e4a2ad1f8e37bb8c430008e126a3de1c` | `c4f326cf32113ced1b108b7879c38df7e4a2ad1f8e37bb8c430008e126a3de1c` | – |
| `area.notation` | notation | D | `1bf61db670baae7e4ba48c411f7db8fb9915aa02545968f7276133393cdae649` | `1bf61db670baae7e4ba48c411f7db8fb9915aa02545968f7276133393cdae649` | – |
| `area.rhythm` | rhythm | D | `213f8c79405a63081d5d7fe3e657b9cb5e956fc8b0f4f5bb8d54241e2747de92` | `213f8c79405a63081d5d7fe3e657b9cb5e956fc8b0f4f5bb8d54241e2747de92` | – |
| `area.scales` | scales | offen | `924dcbfa57c536d53ea9a14da24d178c16c7e0daf83f57b8e999b54a29a0c3fe` | `924dcbfa57c536d53ea9a14da24d178c16c7e0daf83f57b8e999b54a29a0c3fe` | – |
| `aural.l2.melody` | aural | offen | `bd76b4683d666878d3a2365c2e6f98d6f57779fd227ff80fd2a27f09485e57aa` | `bd76b4683d666878d3a2365c2e6f98d6f57779fd227ff80fd2a27f09485e57aa` | – |
| `aural.l2.melody.apply` | aural | offen | `aff501b7c99d824d195fd4fd6e8cb7c34b55f26826653af5956820f34e46cca2` | `aff501b7c99d824d195fd4fd6e8cb7c34b55f26826653af5956820f34e46cca2` | – |
| `aural.l2.melody.apply.exercises` | aural | offen | `e0208363fcb3fd223acca575824fab1312c7f918ab43ee006974367448a58700` | `e0208363fcb3fd223acca575824fab1312c7f918ab43ee006974367448a58700` | – |
| `aural.l2.melody.article` | aural | offen | `cdc23c24d8be7a943641bf8ee32096ea4485ac74d95220e7509d3f2a1ddc3c55` | `cdc23c24d8be7a943641bf8ee32096ea4485ac74d95220e7509d3f2a1ddc3c55` | – |
| `aural.l2.melody.card-frame` | aural | offen | `a0c9f85b0f6b0b76078b67a9250b765cfbbbebdd287eab254cb90ee4691d8798` | `a0c9f85b0f6b0b76078b67a9250b765cfbbbebdd287eab254cb90ee4691d8798` | – |
| `aural.l2.melody.card-locate` | aural | offen | `30a28b043461346b756fc497b294797124d7475cb23834fcfb87c7903f6cdfc3` | `30a28b043461346b756fc497b294797124d7475cb23834fcfb87c7903f6cdfc3` | – |
| `aural.l2.melody.card-major-sound` | aural | offen | `579f2cff603bf70d36a895be65e1a172d76c782342a9ed4f6fe41e432bfc8590` | `579f2cff603bf70d36a895be65e1a172d76c782342a9ed4f6fe41e432bfc8590` | – |
| `aural.l2.melody.card-minor-sound` | aural | offen | `c1e13ff6c5f219c6a496396bf5368deecc29eb18a00b8a1f8bf07c79754a2f27` | `c1e13ff6c5f219c6a496396bf5368deecc29eb18a00b8a1f8bf07c79754a2f27` | – |
| `aural.l2.melody.card-remember` | aural | offen | `82919b334724472ee4fabcccb1d82a3a7b3e11b6e0e66287bdecfbf73d85221f` | `82919b334724472ee4fabcccb1d82a3a7b3e11b6e0e66287bdecfbf73d85221f` | – |
| `aural.l2.melody.card-review-memory` | aural | offen | `a5aa3d13f25a75e7ef4f1734f3e49f27afde44029b7461ee63159d38220bf5ed` | `a5aa3d13f25a75e7ef4f1734f3e49f27afde44029b7461ee63159d38220bf5ed` | – |
| `aural.l2.melody.card-seconds` | aural | offen | `8de6eb366124c7087a8020dcae8e12d8c577054ec5da3dd43fec43241634117a` | `8de6eb366124c7087a8020dcae8e12d8c577054ec5da3dd43fec43241634117a` | – |
| `aural.l2.melody.card-thirds-sixths` | aural | offen | `fa4fe9a760c70844cd7174bfcba8230b16d84df657beda009d4dbb0ae7461a5f` | `fa4fe9a760c70844cd7174bfcba8230b16d84df657beda009d4dbb0ae7461a5f` | – |
| `aural.l2.melody.card-transpose-ear` | aural | offen | `3f56c287afba9f3f1f4164c45ac8acc012bbeb43c173a68cc01c99711a76ef3b` | `3f56c287afba9f3f1f4164c45ac8acc012bbeb43c173a68cc01c99711a76ef3b` | – |
| `aural.l2.melody.foundation` | aural | offen | `5295a8221245974a88a96003987f777206e811a40b896cb5df88d6961beecb09` | `5295a8221245974a88a96003987f777206e811a40b896cb5df88d6961beecb09` | – |
| `aural.l2.melody.foundation.exercises` | aural | offen | `ec94d178ba53dbee5f6c11833bf0c08d9f99f871ed984c54a1ae7a6386787848` | `ec94d178ba53dbee5f6c11833bf0c08d9f99f871ed984c54a1ae7a6386787848` | – |
| `aural.l2.melody.practice` | aural | offen | `916c44d6cc3232087dbe5451520983eef2cd58a22080d729c02da34734252779` | `916c44d6cc3232087dbe5451520983eef2cd58a22080d729c02da34734252779` | – |
| `aural.l2.melody.practice.exercises` | aural | offen | `1fcb9c996c2823e94d3be35b4afbac4dd3d18fb62907f08e214612cb14fdd563` | `1fcb9c996c2823e94d3be35b4afbac4dd3d18fb62907f08e214612cb14fdd563` | – |
| `aural.l2.rhythm-detail` | aural | offen | `8c3736964a209e414e98d2fc62d2d433b281c1df1fbed923d3e5ae5dbca2e3f6` | `8c3736964a209e414e98d2fc62d2d433b281c1df1fbed923d3e5ae5dbca2e3f6` | – |
| `aural.l2.rhythm-detail.apply` | aural | C | `5bc968832ef6d35de8ac0d3f2dbfb8f4efd0dd66c25d9ac157cb9fdefad4b31d` | `662512bd6442fc48fe3e3ae8572cafc559f1847227988ad71f1cebb98269a939` | R2 |
| `aural.l2.rhythm-detail.apply.exercises` | aural | offen | `7447097f8e0ec04e76a82889e9f07c1dbdd94c0493384d0dca4e8de9f9177037` | `7447097f8e0ec04e76a82889e9f07c1dbdd94c0493384d0dca4e8de9f9177037` | – |
| `aural.l2.rhythm-detail.article` | aural | C | `2183a4450a9e4d3efc6f1f01bdc6213128b4041013f33a49ca906eda70d5c9e8` | `89e6fb188ee07ef9ab6b5e0ab99ccab6cbf29d7522bf5c73627e6f2e1aad737c` | R2 |
| `aural.l2.rhythm-detail.card-complete` | aural | offen | `c82bce776346bb7ef72b3caa6121534d7cba2fc772a5cc4f397ba761eff30e50` | `c82bce776346bb7ef72b3caa6121534d7cba2fc772a5cc4f397ba761eff30e50` | – |
| `aural.l2.rhythm-detail.card-long-short` | aural | C | `73fdeb1019821154b783bb8d0254a05bfc2e655cea66e7c6d9796e81a054201f` | `8ea114de703694ab24a529800d69deb0b7bedadd4c4b339390e101c4e0130bed` | R2 |
| `aural.l2.rhythm-detail.card-outline` | aural | offen | `b29b9828e66be547a63dfd8445f634c77bc3344c72f2d4fa91dc652284e13833` | `b29b9828e66be547a63dfd8445f634c77bc3344c72f2d4fa91dc652284e13833` | – |
| `aural.l2.rhythm-detail.card-short-long` | aural | offen | `99c52315ecd8408bf6b3ab43c3e058d1b9dd2f60bd1d82b3a093948830d1da20` | `99c52315ecd8408bf6b3ab43c3e058d1b9dd2f60bd1d82b3a093948830d1da20` | – |
| `aural.l2.rhythm-detail.card-silence` | aural | C | `c0315584ed3cc522c7ea74c6426d73ca988b008293b37a5e5fc9ed52e82815d8` | `79d82163bf08bea421c4c54fcc694f0602043e149cc7d51ae057cfc9fb9bb65a` | R2 |
| `aural.l2.rhythm-detail.card-small-values` | aural | offen | `f4e6ec0ad73c4be7ea17c0fc609f245e975ee9ae7f4683e38a77c588d137e955` | `f4e6ec0ad73c4be7ea17c0fc609f245e975ee9ae7f4683e38a77c588d137e955` | – |
| `aural.l2.rhythm-detail.card-tempo-reference` | aural | offen | `64eeb8229c9e991733f45956be3752498acf55a8230edb0bea48611e4a45bc32` | `64eeb8229c9e991733f45956be3752498acf55a8230edb0bea48611e4a45bc32` | – |
| `aural.l2.rhythm-detail.card-three-parts` | aural | C | `2e939ae2b19d70a7458082978ff6d56e35a46f81433837046cfe8a83e3a53956` | `667b3ae7c4133271b950b289eb018fdaf56c684035f30c38ff44c327316b6faa` | R2 |
| `aural.l2.rhythm-detail.card-two-parts` | aural | offen | `1f2b5a51ccf7227736a75b5920fa21565b1b3da98d4557e81fe24873599d546a` | `1f2b5a51ccf7227736a75b5920fa21565b1b3da98d4557e81fe24873599d546a` | – |
| `aural.l2.rhythm-detail.foundation` | aural | C | `57c52ccd90725006cc81b56501c461d2711b6f53808080cbc660b7a0506d0088` | `8d2a850ee12f7367ac4101f3130de0d8bad10a61431aff18459e048bf1964c45` | R2 |
| `aural.l2.rhythm-detail.foundation.exercises` | aural | offen | `1181d9c353723e60aa8c78f6e117abe73c6ccd94c48c06198bfe860eea75646a` | `1181d9c353723e60aa8c78f6e117abe73c6ccd94c48c06198bfe860eea75646a` | – |
| `aural.l2.rhythm-detail.practice` | aural | C | `73d672b8f4f3472964783c299ce2a216c349aa3ca9c0cf42460923f789a17b16` | `46f73187821ffbac7e4a91e62f5e2f6bbc5809929d2f89350ffffa44d7a3bb7a` | R2 |
| `aural.l2.rhythm-detail.practice.exercises` | aural | offen | `302a36477d484e514c312ff4ef56af4e2237071e2090ebe27415702a0d3dafff` | `302a36477d484e514c312ff4ef56af4e2237071e2090ebe27415702a0d3dafff` | – |
| `aural.l2.triads` | aural | offen | `b9115fcc8f7ad237a64fe34de62ad44b78924c2cf85f5f76c50a5be18f8cbcad` | `b9115fcc8f7ad237a64fe34de62ad44b78924c2cf85f5f76c50a5be18f8cbcad` | – |
| `aural.l2.triads.apply` | aural | offen | `df5c87be64e5f978b19da89c3e8061e6d4e6dca9d34b15259f1e219ea51e7a1a` | `df5c87be64e5f978b19da89c3e8061e6d4e6dca9d34b15259f1e219ea51e7a1a` | – |
| `aural.l2.triads.apply.exercises` | aural | offen | `32b223c47b4509b8574b6605c63eb0e06bc0d1ef0a1633d5de8926603212e0d8` | `32b223c47b4509b8574b6605c63eb0e06bc0d1ef0a1633d5de8926603212e0d8` | – |
| `aural.l2.triads.article` | aural | offen | `1b853e064dd7fd320042a14f8ce25ac7125fedf469f7be903ef682e4c1a76576` | `1b853e064dd7fd320042a14f8ce25ac7125fedf469f7be903ef682e4c1a76576` | – |
| `aural.l2.triads.card-augmented-ear` | aural | offen | `59c691f6e8d57e87dc04e2b6751f46abade0b3b527b606c6f42681f5b27eab2a` | `59c691f6e8d57e87dc04e2b6751f46abade0b3b527b606c6f42681f5b27eab2a` | – |
| `aural.l2.triads.card-bass-ear` | aural | offen | `0ba515ebf8135859b03bf7b47319bcd8297faba5e1c1b99bb4b4759098c9e2c1` | `0ba515ebf8135859b03bf7b47319bcd8297faba5e1c1b99bb4b4759098c9e2c1` | – |
| `aural.l2.triads.card-close-position` | aural | offen | `4c0e4e94de029cdf721227c2271fd80dbb95e8eb5a76af0e8f43a88af9d725bb` | `4c0e4e94de029cdf721227c2271fd80dbb95e8eb5a76af0e8f43a88af9d725bb` | – |
| `aural.l2.triads.card-compare-four` | aural | offen | `794c2ce3f84e0cf7a139d19ebf62a1ee591a746c8ef10b9afaa4382fb1652e74` | `794c2ce3f84e0cf7a139d19ebf62a1ee591a746c8ef10b9afaa4382fb1652e74` | – |
| `aural.l2.triads.card-diminished-ear` | aural | offen | `71b1767d9ef1d0eaebeaa5d1401385eb4329393fd96eaa840e8eeffac5390d45` | `71b1767d9ef1d0eaebeaa5d1401385eb4329393fd96eaa840e8eeffac5390d45` | – |
| `aural.l2.triads.card-hear-third` | aural | offen | `27f41f4b254c781b26b2addfd1230619c00c51fd4a6a2538bfae3a28de357a76` | `27f41f4b254c781b26b2addfd1230619c00c51fd4a6a2538bfae3a28de357a76` | – |
| `aural.l2.triads.card-quality-position` | aural | offen | `d8e64751f8fec256b504ac460198abe4154de33bbcefc8d700b5466928c20ba4` | `d8e64751f8fec256b504ac460198abe4154de33bbcefc8d700b5466928c20ba4` | – |
| `aural.l2.triads.card-root-reference` | aural | offen | `5342354281ccab37182bf50fe80203d3d74177413389d60319cbd7d5ce34be38` | `5342354281ccab37182bf50fe80203d3d74177413389d60319cbd7d5ce34be38` | – |
| `aural.l2.triads.card-whole-chord` | aural | offen | `c7dc419b7c26f8b378596cc0349910d8a0c35f1d8f0795c6c80d5044ca9d780b` | `c7dc419b7c26f8b378596cc0349910d8a0c35f1d8f0795c6c80d5044ca9d780b` | – |
| `aural.l2.triads.foundation` | aural | offen | `3f715fab6020f1982a3d7dce69b893c65f03edabcba186c9f4d3031c398c4ced` | `3f715fab6020f1982a3d7dce69b893c65f03edabcba186c9f4d3031c398c4ced` | – |
| `aural.l2.triads.foundation.exercises` | aural | offen | `3e985809e5423f9e0a0534b79bf9009a2ff861fb8e399eec76d59076d854d4ba` | `3e985809e5423f9e0a0534b79bf9009a2ff861fb8e399eec76d59076d854d4ba` | – |
| `aural.l2.triads.practice` | aural | offen | `60b2df6058e6a2c70442bed575133d6c667492efb2c89bc2de4134a4fde3f710` | `60b2df6058e6a2c70442bed575133d6c667492efb2c89bc2de4134a4fde3f710` | – |
| `aural.l2.triads.practice.exercises` | aural | offen | `36842e24903b4b177596f2704fdcb65b28f303742cc14f76fc1e5f1e67bbc158` | `36842e24903b4b177596f2704fdcb65b28f303742cc14f76fc1e5f1e67bbc158` | – |
| `aural.level-2` | aural | offen | `7875f851ea8f4f9f3fec45a5ec1c9ce2997d1ca784e6ee5c739898e9835941d5` | `7875f851ea8f4f9f3fec45a5ec1c9ce2997d1ca784e6ee5c739898e9835941d5` | – |
| `aural.major-minor-scale` | aural | offen | `082f269fdaf9160c4acb10cf802fffa97296a36f4730857b444f083594baa8b1` | `082f269fdaf9160c4acb10cf802fffa97296a36f4730857b444f083594baa8b1` | – |
| `aural.melodic-memory` | aural | offen | `0f0565e24d58b38d6c5e3238131932b446a7a5ee6d7e53db590db085d4542eef` | `0f0565e24d58b38d6c5e3238131932b446a7a5ee6d7e53db590db085d4542eef` | – |
| `aural.pitch-direction` | aural | D | `077a97ec94150427c8b60d9a2cdfd74f254bdc40d97d9b298efb5feffed0afc5` | `077a97ec94150427c8b60d9a2cdfd74f254bdc40d97d9b298efb5feffed0afc5` | – |
| `aural.pulse` | aural | D | `04ce515ad8d97f33191b02cff283bb58340aeda61b9127b7c2228175211ada0c` | `04ce515ad8d97f33191b02cff283bb58340aeda61b9127b7c2228175211ada0c` | – |
| `aural.rhythm-choice-basic` | aural | D | `c98950b499ca57dac0d06d75c01fb078aef092b8b91168992f423f3bba98fa5c` | `c98950b499ca57dac0d06d75c01fb078aef092b8b91168992f423f3bba98fa5c` | – |
| `aural.rhythm-choice-dotted` | aural | offen | `fc2548d419b9858a28a6b9ddbb921b1e98e5b1d6ab591857321a96a68a7bdff1` | `fc2548d419b9858a28a6b9ddbb921b1e98e5b1d6ab591857321a96a68a7bdff1` | – |
| `aural.rhythm-completion` | aural | offen | `5a83cefc0decc79d1b5798216716333903f114181f251ebec2cf44a6dc53abaf` | `5a83cefc0decc79d1b5798216716333903f114181f251ebec2cf44a6dc53abaf` | – |
| `aural.same-different-melody` | aural | D | `357f6121e63d076bfb33890185948c086b211d5a0dff8beed12c5965d10f3dde` | `357f6121e63d076bfb33890185948c086b211d5a0dff8beed12c5965d10f3dde` | – |
| `aural.same-different-rhythm` | aural | D | `0a9eb6af6b02161e2538a129e51f1ddee5b1538538892c78a48af2886a18ca69` | `0a9eb6af6b02161e2538a129e51f1ddee5b1538538892c78a48af2886a18ca69` | – |
| `aural.simple-compound-pulse` | aural | offen | `c7eed16f0c0780cf293a1a53645b5b69110b73e65d8d70e4da9d6710dccec402` | `c7eed16f0c0780cf293a1a53645b5b69110b73e65d8d70e4da9d6710dccec402` | – |
| `aural.simple-intervals` | aural | offen | `47423761cfe9db501a4643e995db7ff8badb9d90cf91d891f40f778a65c2c955` | `47423761cfe9db501a4643e995db7ff8badb9d90cf91d891f40f778a65c2c955` | – |
| `aural.third-fourth-fifth` | aural | D | `c921fb9bcf01d7f6c84a3f32db707d4c069d82caed66f5ad42b1fd22b08c9fe0` | `c921fb9bcf01d7f6c84a3f32db707d4c069d82caed66f5ad42b1fd22b08c9fe0` | – |
| `aural.triad-inversions` | aural | offen | `43c960b02e7eb354b925612070ea97a4e0340c39c25e8417f684ee1c337b6062` | `43c960b02e7eb354b925612070ea97a4e0340c39c25e8417f684ee1c337b6062` | – |
| `aural.triad-major-minor` | aural | offen | `6d4f8af251e4f5fce2e1b88f9963813e45491628455c84b9396bc94bf25977ee` | `6d4f8af251e4f5fce2e1b88f9963813e45491628455c84b9396bc94bf25977ee` | – |
| `aural.triad-quality` | aural | offen | `84ba023a4bbf62d8403eef6dc021966f6219e0994b733c0b97f74fafc33fff31` | `84ba023a4bbf62d8403eef6dc021966f6219e0994b733c0b97f74fafc33fff31` | – |
| `chord.diatonic-triads` | chords | offen | `bd2151c4d6f46197919d7e32216275504fd11a75b60db4dd39d6d4b754c3d5c4` | `bd2151c4d6f46197919d7e32216275504fd11a75b60db4dd39d6d4b754c3d5c4` | – |
| `chord.diminished-augmented` | chords | offen | `7766d9d0dabe5743f7b72ea5bb8eff313a2f1eba992a9a6226ccf4e70f4d32b3` | `7766d9d0dabe5743f7b72ea5bb8eff313a2f1eba992a9a6226ccf4e70f4d32b3` | – |
| `chord.inversions` | chords | offen | `ac9e16f8a35ed41a74419f11d568f23e363e2825bf4224387d6a09b88ad3d32b` | `ac9e16f8a35ed41a74419f11d568f23e363e2825bf4224387d6a09b88ad3d32b` | – |
| `chord.major-minor` | chords | offen | `e6a910c6de2c22c9233488b9587c89cb9f258743a9947fa40e33b366e72fdd68` | `e6a910c6de2c22c9233488b9587c89cb9f258743a9947fa40e33b366e72fdd68` | – |
| `chord.root-and-bass` | chords | offen | `81c188e06f2910419cd5d9fc7354c44defc2a00dce0a5c5b5473653415e2f698` | `81c188e06f2910419cd5d9fc7354c44defc2a00dce0a5c5b5473653415e2f698` | – |
| `chord.triad-structure` | chords | offen | `6093f261989d66c29c17466fe2dba9c0fb62a7c5b3e242ac8e8365b55fcfb806` | `6093f261989d66c29c17466fe2dba9c0fb62a7c5b3e242ac8e8365b55fcfb806` | – |
| `chords.l2.inversions` | chords | offen | `0556d6304de8a8463cee0f15e878517472a25491969a3e4d3ab13b9e63dc727b` | `0556d6304de8a8463cee0f15e878517472a25491969a3e4d3ab13b9e63dc727b` | – |
| `chords.l2.inversions.apply` | chords | offen | `fda2ff41639ce4fc50b944078d5abef2ac58b68c39fbb687162aaa99e645c692` | `fda2ff41639ce4fc50b944078d5abef2ac58b68c39fbb687162aaa99e645c692` | – |
| `chords.l2.inversions.apply.exercises` | chords | offen | `c36ae82be6890952e7179fa9109827c74bfc50a5edbe18a10111ad5d17531b9e` | `c36ae82be6890952e7179fa9109827c74bfc50a5edbe18a10111ad5d17531b9e` | – |
| `chords.l2.inversions.article` | chords | offen | `930cd59d681b822bd19dfa2c3e2e6331f8564a2d02b35fc9e0a1b7decc98019c` | `930cd59d681b822bd19dfa2c3e2e6331f8564a2d02b35fc9e0a1b7decc98019c` | – |
| `chords.l2.inversions.card-diatonic` | chords | offen | `9d5f6378c8e24f1d18719c6fb483fde557e1b2674c4bfc5e94400ca3a47bfb6d` | `9d5f6378c8e24f1d18719c6fb483fde557e1b2674c4bfc5e94400ca3a47bfb6d` | – |
| `chords.l2.inversions.card-first` | chords | offen | `41219459f3585b9fe82cef4709379da1124efbfb7fd6bed5475fcb9d515c66b5` | `41219459f3585b9fe82cef4709379da1124efbfb7fd6bed5475fcb9d515c66b5` | – |
| `chords.l2.inversions.card-fixed-role` | chords | offen | `e66708199d434065d1af6eddf84f832decf86d58b71f633909027632e2b53426` | `e66708199d434065d1af6eddf84f832decf86d58b71f633909027632e2b53426` | – |
| `chords.l2.inversions.card-major-degrees` | chords | offen | `b5eec467a529866b0d7346f790b435e2d35007aff8d4f86a5913acd43234664a` | `b5eec467a529866b0d7346f790b435e2d35007aff8d4f86a5913acd43234664a` | – |
| `chords.l2.inversions.card-minor-degrees` | chords | offen | `1883b1e58be4c35142c14b32b1aed57d785f1835a00f60c718493c9b524eccab` | `1883b1e58be4c35142c14b32b1aed57d785f1835a00f60c718493c9b524eccab` | – |
| `chords.l2.inversions.card-recognize` | chords | offen | `bdcc95f4bdaf60fa1155865209deb9d471d5f7030b40059a525acd8516fe8518` | `bdcc95f4bdaf60fa1155865209deb9d471d5f7030b40059a525acd8516fe8518` | – |
| `chords.l2.inversions.card-reorder` | chords | offen | `c71b184aae24dcaa1cb329357c76ccf58384bdca6b7a1e4baccee6fdc51a9916` | `c71b184aae24dcaa1cb329357c76ccf58384bdca6b7a1e4baccee6fdc51a9916` | – |
| `chords.l2.inversions.card-root-bass` | chords | offen | `123a74a836b09439bd4eb6c55e0811b7779ce462263efda56fc0002dd93591de` | `123a74a836b09439bd4eb6c55e0811b7779ce462263efda56fc0002dd93591de` | – |
| `chords.l2.inversions.card-second` | chords | offen | `4544f48e9132bec3deb6ee6895ce3226654afaa6f8fdcf8bc26f56371fff2acb` | `4544f48e9132bec3deb6ee6895ce3226654afaa6f8fdcf8bc26f56371fff2acb` | – |
| `chords.l2.inversions.foundation` | chords | offen | `1dc2cea023724b479c762860bace08adbb7be9b3573492141336f20aebadf736` | `1dc2cea023724b479c762860bace08adbb7be9b3573492141336f20aebadf736` | – |
| `chords.l2.inversions.foundation.exercises` | chords | offen | `7b6c7e3f57fbe13c6587ce5c05716e86ed0a057a589f920053d458ce46f385c7` | `7b6c7e3f57fbe13c6587ce5c05716e86ed0a057a589f920053d458ce46f385c7` | – |
| `chords.l2.inversions.practice` | chords | offen | `32531c77c72ffe5e69ebf40c79f4b4f8291739549ee7f8a3832ac3b05c3c5016` | `32531c77c72ffe5e69ebf40c79f4b4f8291739549ee7f8a3832ac3b05c3c5016` | – |
| `chords.l2.inversions.practice.exercises` | chords | offen | `405e25109846531908458cba72a525953115e51fd3fd37c7b2910e1dd459aaf2` | `405e25109846531908458cba72a525953115e51fd3fd37c7b2910e1dd459aaf2` | – |
| `chords.l2.qualities` | chords | offen | `fb9103cbae067f9d6a9c41656e4d3ddf666d92a07d8737969c11bdaab149f0d5` | `fb9103cbae067f9d6a9c41656e4d3ddf666d92a07d8737969c11bdaab149f0d5` | – |
| `chords.l2.qualities.apply` | chords | offen | `b93482c27e6e37f3d59fe5d6254830043c0f9c362aced403974796d4e404fd9b` | `b93482c27e6e37f3d59fe5d6254830043c0f9c362aced403974796d4e404fd9b` | – |
| `chords.l2.qualities.apply.exercises` | chords | offen | `c93ad209bd4ffdaeff28ca5c43c3044d18ad4f19f16563fedb63ba2420445e30` | `c93ad209bd4ffdaeff28ca5c43c3044d18ad4f19f16563fedb63ba2420445e30` | – |
| `chords.l2.qualities.article` | chords | offen | `4fdaa63ee5f3586d532acca935c031a5c4475ba2f02c382854809ba236582a02` | `4fdaa63ee5f3586d532acca935c031a5c4475ba2f02c382854809ba236582a02` | – |
| `chords.l2.qualities.card-augmented` | chords | offen | `c00cef7265295e058c614da448f30d2f989ad764d8303cf189094653307a1643` | `c00cef7265295e058c614da448f30d2f989ad764d8303cf189094653307a1643` | – |
| `chords.l2.qualities.card-diminished` | chords | offen | `370b665165ebfb95768329be0a73451c618680d0a086a396fc26dd5ef859a877` | `370b665165ebfb95768329be0a73451c618680d0a086a396fc26dd5ef859a877` | – |
| `chords.l2.qualities.card-fifth` | chords | offen | `03dea8959c0f9211e0877475cf1288ea09d608698995ec80ba83e1268361f8f3` | `03dea8959c0f9211e0877475cf1288ea09d608698995ec80ba83e1268361f8f3` | – |
| `chords.l2.qualities.card-four` | chords | offen | `4f1b267ddc2824dd796a49662382e5b89cff481c1159178df7b0415452fbd741` | `4f1b267ddc2824dd796a49662382e5b89cff481c1159178df7b0415452fbd741` | – |
| `chords.l2.qualities.card-major` | chords | offen | `ebc0c3d8cfacb6ed1c9c9d4e095e436833c683703260f1fed343b402d099ac33` | `ebc0c3d8cfacb6ed1c9c9d4e095e436833c683703260f1fed343b402d099ac33` | – |
| `chords.l2.qualities.card-minor` | chords | offen | `837dec32f06a975804ee30fa6f53d99560a58803f2340952568eba6255a2eeac` | `837dec32f06a975804ee30fa6f53d99560a58803f2340952568eba6255a2eeac` | – |
| `chords.l2.qualities.card-roles` | chords | offen | `0f7dcd341606db964e609a4ba9881b6e22067d2a9657f22a8d54588a0d41835e` | `0f7dcd341606db964e609a4ba9881b6e22067d2a9657f22a8d54588a0d41835e` | – |
| `chords.l2.qualities.card-stack` | chords | offen | `4a2bfaf6dbcf44f29e3642ece30640cfad045316835f2e529a28e23f1f460622` | `4a2bfaf6dbcf44f29e3642ece30640cfad045316835f2e529a28e23f1f460622` | – |
| `chords.l2.qualities.card-write-chord` | chords | offen | `f6c37bc59162106d2249d9f33cb5600f98e07220a2a6a6d70225e574f3394223` | `f6c37bc59162106d2249d9f33cb5600f98e07220a2a6a6d70225e574f3394223` | – |
| `chords.l2.qualities.foundation` | chords | offen | `e42277769946e140a58349a9528e6e90fbe52850bbd3cd079683df4cee239ca9` | `e42277769946e140a58349a9528e6e90fbe52850bbd3cd079683df4cee239ca9` | – |
| `chords.l2.qualities.foundation.exercises` | chords | offen | `d97d4e44fd9ab20b7f59270f6156c3e5ecd29904799543d17da85d70c03007b7` | `d97d4e44fd9ab20b7f59270f6156c3e5ecd29904799543d17da85d70c03007b7` | – |
| `chords.l2.qualities.practice` | chords | offen | `e0b21568b1096520102e04c177fa0e4d31f26d2dfe7c700859ac6f0940e75c8b` | `e0b21568b1096520102e04c177fa0e4d31f26d2dfe7c700859ac6f0940e75c8b` | – |
| `chords.l2.qualities.practice.exercises` | chords | offen | `f9f450ddd183e261ff1d399447c2cfa84ace2452abf95a5ff522a790ae0d0840` | `f9f450ddd183e261ff1d399447c2cfa84ace2452abf95a5ff522a790ae0d0840` | – |
| `chords.level-2` | chords | offen | `104ca8e4c589f7e54b9cf8b6df43d2641ddc501c887682b148d9d8f848b269c9` | `104ca8e4c589f7e54b9cf8b6df43d2641ddc501c887682b148d9d8f848b269c9` | – |
| `history.baroque-classical` | history | offen | `142d4198d4f89aa13bc7a677c2b08b3fa39b088b7b9d24d5f4abd528f36a11ee` | `142d4198d4f89aa13bc7a677c2b08b3fa39b088b7b9d24d5f4abd528f36a11ee` | – |
| `history.compare-sources` | history | offen | `d9a74f06b882e87735d3861ea9d0aa99577818b8b999dabb912017f16770a0b0` | `d9a74f06b882e87735d3861ea9d0aa99577818b8b999dabb912017f16770a0b0` | – |
| `history.context` | history | D | `b73877ce83e2528f06cdb261d34e97e73952b5beb0ff6db1008f2e78ef5602a0` | `b73877ce83e2528f06cdb261d34e97e73952b5beb0ff6db1008f2e78ef5602a0` | – |
| `history.european-timeline` | history | D | `2563fd346f1e31428986008fd4a34dd092b66df58e4f5f3577f78052b8ac7e63` | `2563fd346f1e31428986008fd4a34dd092b66df58e4f5f3577f78052b8ac7e63` | – |
| `history.genre-function` | history | D | `42432cf1b1a26e5827fea5b56094d7d06f0763b1dff5314701f884be40af3dd1` | `42432cf1b1a26e5827fea5b56094d7d06f0763b1dff5314701f884be40af3dd1` | – |
| `history.jazz-roots` | history | offen | `109f9bcd0b31e6b866d5950d1d232c54bd351222cf7c9bb7447ac13655b6005d` | `109f9bcd0b31e6b866d5950d1d232c54bd351222cf7c9bb7447ac13655b6005d` | – |
| `history.l2.jazz-pop-sources` | history | offen | `96707eb2368cd30ace02e86b948be6dd52b5bed2efa7864e64604eaf4b0516ad` | `96707eb2368cd30ace02e86b948be6dd52b5bed2efa7864e64604eaf4b0516ad` | – |
| `history.l2.jazz-pop-sources.apply` | history | offen | `d1c13f84ff9d7c01788d83380e9462e703465660d5a55e8eb4d0295abbe71e2d` | `d1c13f84ff9d7c01788d83380e9462e703465660d5a55e8eb4d0295abbe71e2d` | – |
| `history.l2.jazz-pop-sources.apply.exercises` | history | offen | `cc6f55bed97d298f13a6be5e1897f2bc9c0d248a830b00435deba0d5ef8960ce` | `cc6f55bed97d298f13a6be5e1897f2bc9c0d248a830b00435deba0d5ef8960ce` | – |
| `history.l2.jazz-pop-sources.article` | history | offen | `2d195d3fec1ebbb6d0f01f165330e57bb675f3625a82fcd6cd80ed53590d82dc` | `2d195d3fec1ebbb6d0f01f165330e57bb675f3625a82fcd6cd80ed53590d82dc` | – |
| `history.l2.jazz-pop-sources.card-communities` | history | offen | `810a39ce1951401253b7dcc27da2dbd7a5fece00b0598d53fcede3cc76549d13` | `810a39ce1951401253b7dcc27da2dbd7a5fece00b0598d53fcede3cc76549d13` | – |
| `history.l2.jazz-pop-sources.card-dates` | history | offen | `97101adcbddde70556fb67a6d57a7eefe676430267bb1a7a405a77f0ad09917b` | `97101adcbddde70556fb67a6d57a7eefe676430267bb1a7a405a77f0ad09917b` | – |
| `history.l2.jazz-pop-sources.card-distribution` | history | offen | `27ff5274145b7c05f31975eb9b7cc4a72ae11109d4d8143ebb108a1b97c0728e` | `27ff5274145b7c05f31975eb9b7cc4a72ae11109d4d8143ebb108a1b97c0728e` | – |
| `history.l2.jazz-pop-sources.card-intent` | history | offen | `b2dd6b618ee44dc11c0c2bbc71ee027dbc81d42e6816a2cc2abd360e7a7f3208` | `b2dd6b618ee44dc11c0c2bbc71ee027dbc81d42e6816a2cc2abd360e7a7f3208` | – |
| `history.l2.jazz-pop-sources.card-migration` | history | offen | `7de79cd5036ec84c467cc2f1afe38232de1aea27535f0c74344280fbac579988` | `7de79cd5036ec84c467cc2f1afe38232de1aea27535f0c74344280fbac579988` | – |
| `history.l2.jazz-pop-sources.card-popular` | history | offen | `8202aa662d1ebad3a07b271c53f5d36838ecaa76f03e08e58e1309b2a7519722` | `8202aa662d1ebad3a07b271c53f5d36838ecaa76f03e08e58e1309b2a7519722` | – |
| `history.l2.jazz-pop-sources.card-production` | history | offen | `3c5a5dbc267d0ea1a204072b8192a379891984650fff77ca8949b0f69e1ec27e` | `3c5a5dbc267d0ea1a204072b8192a379891984650fff77ca8949b0f69e1ec27e` | – |
| `history.l2.jazz-pop-sources.card-record-business` | history | offen | `cfd3588baa42787179957b7affd14b305bc5b0e4ebdc825ca1b1133f7815afe2` | `cfd3588baa42787179957b7affd14b305bc5b0e4ebdc825ca1b1133f7815afe2` | – |
| `history.l2.jazz-pop-sources.card-uncertainty` | history | offen | `e2c09a1b6252ee318332cccd0be072376f42c106e6d9edd1521ae190afb63179` | `e2c09a1b6252ee318332cccd0be072376f42c106e6d9edd1521ae190afb63179` | – |
| `history.l2.jazz-pop-sources.foundation` | history | offen | `c1c5905a0ba6f9b7728c0dfa3b348640b81b41c03de2d899771e2e0f08f5c3f0` | `c1c5905a0ba6f9b7728c0dfa3b348640b81b41c03de2d899771e2e0f08f5c3f0` | – |
| `history.l2.jazz-pop-sources.foundation.exercises` | history | offen | `5054da58efa20cbf51f4dd1a88bc3ba0e997f4f9d1cc45c50fcd074276cdc797` | `5054da58efa20cbf51f4dd1a88bc3ba0e997f4f9d1cc45c50fcd074276cdc797` | – |
| `history.l2.jazz-pop-sources.practice` | history | offen | `e543b175c16d0942cecbd9c80a15c659ae03e60eb9a19ea8325af3cd0b46b27c` | `e543b175c16d0942cecbd9c80a15c659ae03e60eb9a19ea8325af3cd0b46b27c` | – |
| `history.l2.jazz-pop-sources.practice.exercises` | history | offen | `78a51556bd082a33586f11fa6440a22b776e807f6c3b584fc87067c6a3379ed2` | `78a51556bd082a33586f11fa6440a22b776e807f6c3b584fc87067c6a3379ed2` | – |
| `history.l2.period-contexts` | history | offen | `375076ecb96d34f5596ad4c56eb88d46aad87b148776b3edf855d90ed0a3ba66` | `375076ecb96d34f5596ad4c56eb88d46aad87b148776b3edf855d90ed0a3ba66` | – |
| `history.l2.period-contexts.apply` | history | offen | `a8d2075cf0b0c3ea6680bd89bab21535b4bcdcaa3a31d37ccb33fc0e3f2e9f61` | `a8d2075cf0b0c3ea6680bd89bab21535b4bcdcaa3a31d37ccb33fc0e3f2e9f61` | – |
| `history.l2.period-contexts.apply.exercises` | history | offen | `62d9679946b858669e1decbd0bfa319d42d2cbed4422a4594f47364c6c1d828b` | `62d9679946b858669e1decbd0bfa319d42d2cbed4422a4594f47364c6c1d828b` | – |
| `history.l2.period-contexts.article` | history | offen | `02d3b698320e5ffbb2e02074771c508cd7f0c1f014533729ca9efc45fc54bb95` | `02d3b698320e5ffbb2e02074771c508cd7f0c1f014533729ca9efc45fc54bb95` | – |
| `history.l2.period-contexts.card-baroque` | history | offen | `872028a1c1d371dad1b0a596f35efc17b13b9e5a9948053016932442a73819b8` | `872028a1c1d371dad1b0a596f35efc17b13b9e5a9948053016932442a73819b8` | – |
| `history.l2.period-contexts.card-baroque-classical` | history | offen | `22561008bcd27a76fc604d635916e96f236540e619789407d88af806533189ec` | `22561008bcd27a76fc604d635916e96f236540e619789407d88af806533189ec` | – |
| `history.l2.period-contexts.card-classical` | history | offen | `8bedd31068c018a986e73e82a0bc44154c9288b2c2474ffdb864a85c0ebfac75` | `8bedd31068c018a986e73e82a0bc44154c9288b2c2474ffdb864a85c0ebfac75` | – |
| `history.l2.period-contexts.card-first-context` | history | offen | `c827e054f1dfe79d907376cee7af5ba0ae655f343851a4dbfc2f5f2150db0414` | `c827e054f1dfe79d907376cee7af5ba0ae655f343851a4dbfc2f5f2150db0414` | – |
| `history.l2.period-contexts.card-limits` | history | offen | `c9cd47e8b3c0637b54c3b9e397b77b48c2643efe866dc10a50cbf1ab46628432` | `c9cd47e8b3c0637b54c3b9e397b77b48c2643efe866dc10a50cbf1ab46628432` | – |
| `history.l2.period-contexts.card-medieval` | history | offen | `01e234e1b72c983d31dd1dc0aca51c48b4ab3bf5b3e555bbe10fc37ec72eba63` | `01e234e1b72c983d31dd1dc0aca51c48b4ab3bf5b3e555bbe10fc37ec72eba63` | – |
| `history.l2.period-contexts.card-renaissance` | history | offen | `dfe8f8f77e7cff5b507805654d536f0927862c87f086db08b15329dda40ae3f7` | `dfe8f8f77e7cff5b507805654d536f0927862c87f086db08b15329dda40ae3f7` | – |
| `history.l2.period-contexts.card-romantic` | history | offen | `ff9953d8d2bfaa15fef9b1ee6bcf4b8d8b0a6878b47c870486d449491f0c8a96` | `ff9953d8d2bfaa15fef9b1ee6bcf4b8d8b0a6878b47c870486d449491f0c8a96` | – |
| `history.l2.period-contexts.card-since1900` | history | offen | `8aa01ccbeae153c2d84d33fad92f9eb69d6b8d5829fd61ddf23d1d9ab73f8584` | `8aa01ccbeae153c2d84d33fad92f9eb69d6b8d5829fd61ddf23d1d9ab73f8584` | – |
| `history.l2.period-contexts.foundation` | history | offen | `499a700a215c224751502cbfcf8298ad3a3287e40ef5bae36db02f64a3797c01` | `499a700a215c224751502cbfcf8298ad3a3287e40ef5bae36db02f64a3797c01` | – |
| `history.l2.period-contexts.foundation.exercises` | history | offen | `cfe26ebbb0406dae12e7bfc34bb09b79fdcb979f8f2a35503010990cc33562d7` | `cfe26ebbb0406dae12e7bfc34bb09b79fdcb979f8f2a35503010990cc33562d7` | – |
| `history.l2.period-contexts.practice` | history | offen | `9ed5f62644ec3671b805c476f45373f2dfac448da58848952aa83025f29fa513` | `9ed5f62644ec3671b805c476f45373f2dfac448da58848952aa83025f29fa513` | – |
| `history.l2.period-contexts.practice.exercises` | history | offen | `55b04ac720be4368b1925ed0abee470403eff74773e1453af38fd02fe6d2197e` | `55b04ac720be4368b1925ed0abee470403eff74773e1453af38fd02fe6d2197e` | – |
| `history.level-2` | history | offen | `b50639114b0ee0d38fe4e403aa0bd7b686efcfca5fafeb1e648d9035e3105fd0` | `b50639114b0ee0d38fe4e403aa0bd7b686efcfca5fafeb1e648d9035e3105fd0` | – |
| `history.medieval-renaissance` | history | offen | `3ffa77c762262502eaff03d237538942dc083cd2dfd5034e50a6c8a9ef536df7` | `3ffa77c762262502eaff03d237538942dc083cd2dfd5034e50a6c8a9ef536df7` | – |
| `history.popular-contexts` | history | offen | `2c9858105aa4f39d9ab7d29046f56f28b9c37de18bb4a3d71da37b8761f7d63a` | `2c9858105aa4f39d9ab7d29046f56f28b9c37de18bb4a3d71da37b8761f7d63a` | – |
| `history.romantic-modern` | history | offen | `4555dc5a14876d07958b6d4708301e75c2371ba94b630322bfc961698eca7e90` | `4555dc5a14876d07958b6d4708301e75c2371ba94b630322bfc961698eca7e90` | – |
| `history.sound-source` | history | D | `4e47d60a960156f59bba44e217c0c61280895ad79bdc3ef7595984cefa45c0f3` | `4e47d60a960156f59bba44e217c0c61280895ad79bdc3ef7595984cefa45c0f3` | – |
| `history.source-types` | history | D | `55584a357f5fe23f3032a4d487f8608ce4a5aeb7fa25bdd44f9263550c1bba48` | `55584a357f5fe23f3032a4d487f8608ce4a5aeb7fa25bdd44f9263550c1bba48` | – |
| `interval.build` | intervals | offen | `bc93e891f33c05db1073748be17c8315c06c5ebce23f325d5b2a2bb3a4482c81` | `bc93e891f33c05db1073748be17c8315c06c5ebce23f325d5b2a2bb3a4482c81` | – |
| `interval.descending` | intervals | offen | `e205b0ee7ddecbf923ddbe21c92e3259fa39ae571faa9ddb4b1230e59a49c576` | `e205b0ee7ddecbf923ddbe21c92e3259fa39ae571faa9ddb4b1230e59a49c576` | – |
| `interval.direction` | intervals | D | `fab7f59bc5407ba214b0343945b2c0b169ce4655f9bc420fd94a39cbfc439640` | `fab7f59bc5407ba214b0343945b2c0b169ce4655f9bc420fd94a39cbfc439640` | – |
| `interval.enharmonic-distinction` | intervals | offen | `c3f1984e0abba734b5f39d767e90124b6fd041974247cf39fdb4ad6da2f46e6f` | `c3f1984e0abba734b5f39d767e90124b6fd041974247cf39fdb4ad6da2f46e6f` | – |
| `interval.generic-size` | intervals | D | `c0a6233058d0e0bcfb97992b9a1bf60bc59fb465248c0f9246b462b1fb26d531` | `c0a6233058d0e0bcfb97992b9a1bf60bc59fb465248c0f9246b462b1fb26d531` | – |
| `interval.inversion` | intervals | offen | `25407d93da6a24394d85170e6b7797e8d435e2a5d7c3b248066baadd0bd6aa3a` | `25407d93da6a24394d85170e6b7797e8d435e2a5d7c3b248066baadd0bd6aa3a` | – |
| `interval.perfect-fourth-fifth-octave` | intervals | D | `1a07e99a9fb0264df81dc7d8c7024b78d6001ef4f52e5d673b84174c491fa1c3` | `1a07e99a9fb0264df81dc7d8c7024b78d6001ef4f52e5d673b84174c491fa1c3` | – |
| `interval.semitone-distance` | intervals | D | `674975385eeb2a79c81dd67143ccea2fb158271a30527c512bf56f3d22925bab` | `674975385eeb2a79c81dd67143ccea2fb158271a30527c512bf56f3d22925bab` | – |
| `interval.simple-compound` | intervals | offen | `4074e16b69e2d3ee6722a640a5418efd3d9851da86ec68c9dda51c6eba1b5c2c` | `4074e16b69e2d3ee6722a640a5418efd3d9851da86ec68c9dda51c6eba1b5c2c` | – |
| `interval.simple-qualities` | intervals | offen | `267330f4a0c06a8fceb1112c48a95ba5c5dfae7afbcefe397cd10d43e5b145b7` | `267330f4a0c06a8fceb1112c48a95ba5c5dfae7afbcefe397cd10d43e5b145b7` | – |
| `interval.thirds` | intervals | D | `de45c4879fc85ab3e1bac49fb217656a2b1d788e10f1d1f29a78259dc0bffae3` | `de45c4879fc85ab3e1bac49fb217656a2b1d788e10f1d1f29a78259dc0bffae3` | – |
| `intervals.l2.inversion` | intervals | offen | `586d97745e0a2be14812b385b4baa2fda86cc2b29765d4b2278c90889cc07b36` | `586d97745e0a2be14812b385b4baa2fda86cc2b29765d4b2278c90889cc07b36` | – |
| `intervals.l2.inversion.apply` | intervals | offen | `587843d9980877a707568de68d129f3c4be449876ca6fbe01c10405a409ccce5` | `587843d9980877a707568de68d129f3c4be449876ca6fbe01c10405a409ccce5` | – |
| `intervals.l2.inversion.apply.exercises` | intervals | offen | `c8e9bc75de1898adf46a3a425caa4880e212a98446059d01c791c46a7531273f` | `c8e9bc75de1898adf46a3a425caa4880e212a98446059d01c791c46a7531273f` | – |
| `intervals.l2.inversion.article` | intervals | offen | `748eeabf5c8910da11569df2ec952f425edac78ed54f935d16280f99f7fe9e84` | `748eeabf5c8910da11569df2ec952f425edac78ed54f935d16280f99f7fe9e84` | – |
| `intervals.l2.inversion.card-compound` | intervals | offen | `56b803890ef7c9c7cc3c5d29adb655aa8b423742ee6f15a80c3e6998266ae28f` | `56b803890ef7c9c7cc3c5d29adb655aa8b423742ee6f15a80c3e6998266ae28f` | – |
| `intervals.l2.inversion.card-descending` | intervals | offen | `cf4d5eec881e7ccdd8b82fa01545b6fd253819137bcac21ea4e534551f449c95` | `cf4d5eec881e7ccdd8b82fa01545b6fd253819137bcac21ea4e534551f449c95` | – |
| `intervals.l2.inversion.card-down-check` | intervals | offen | `a701b448b71bf40cd55653482317d88bb948c03a960d2cfafe725bbdf0c740f6` | `a701b448b71bf40cd55653482317d88bb948c03a960d2cfafe725bbdf0c740f6` | – |
| `intervals.l2.inversion.card-down-quality` | intervals | offen | `8a7c10abca6fa1d90bcfbd41937f61d0d2848ca0e63cd96abd54f58e17bfd9bf` | `8a7c10abca6fa1d90bcfbd41937f61d0d2848ca0e63cd96abd54f58e17bfd9bf` | – |
| `intervals.l2.inversion.card-invert` | intervals | offen | `fc194a4dfd395ffda9eb8632d692bcfdf679eb78d5b9c5606cbdafdfdc3958c6` | `fc194a4dfd395ffda9eb8632d692bcfdf679eb78d5b9c5606cbdafdfdc3958c6` | – |
| `intervals.l2.inversion.card-nine` | intervals | offen | `4722bd7c48702657ef77cef49b62cadbed9d8fd891ecbea412ea3eb40e80c932` | `4722bd7c48702657ef77cef49b62cadbed9d8fd891ecbea412ea3eb40e80c932` | – |
| `intervals.l2.inversion.card-octaves` | intervals | offen | `d47293f920de9f85d522d9e55ec1569039fd771d563bd9c9019a6cebbacf3afb` | `d47293f920de9f85d522d9e55ec1569039fd771d563bd9c9019a6cebbacf3afb` | – |
| `intervals.l2.inversion.card-quality` | intervals | offen | `9c1bde2cf8fd50313e5565b5d3637939858e4db7e91633bc43a34a98f1ff79c4` | `9c1bde2cf8fd50313e5565b5d3637939858e4db7e91633bc43a34a98f1ff79c4` | – |
| `intervals.l2.inversion.card-reduce` | intervals | offen | `7821201c920ae9f7ac3ea0662e1ec42eacd39109d9d31c4a0e068c9622761ac7` | `7821201c920ae9f7ac3ea0662e1ec42eacd39109d9d31c4a0e068c9622761ac7` | – |
| `intervals.l2.inversion.foundation` | intervals | offen | `bf7ad97b17b06e48f9d1552a5dbcdf4e85f4d4694bbc34982c77e04efacec627` | `bf7ad97b17b06e48f9d1552a5dbcdf4e85f4d4694bbc34982c77e04efacec627` | – |
| `intervals.l2.inversion.foundation.exercises` | intervals | offen | `c065994f36ea36bbd0e21639c7073fe6d17852a39cd35d40676b69c81e3cf75c` | `c065994f36ea36bbd0e21639c7073fe6d17852a39cd35d40676b69c81e3cf75c` | – |
| `intervals.l2.inversion.practice` | intervals | offen | `624f68a7652a9c23e5e103cd3b966a1d726060ae35bb2b43f2fd7a6a1510350d` | `624f68a7652a9c23e5e103cd3b966a1d726060ae35bb2b43f2fd7a6a1510350d` | – |
| `intervals.l2.inversion.practice.exercises` | intervals | offen | `d435b2ee5f5aaff9299ac95bae9ae075820cced96cc640dd408dbfa099bd9c31` | `d435b2ee5f5aaff9299ac95bae9ae075820cced96cc640dd408dbfa099bd9c31` | – |
| `intervals.l2.qualities-build` | intervals | offen | `49eae2f7891cf378fe42ea1002e61fbebd5ef0614e0d4dad6a50306f42a6f64a` | `49eae2f7891cf378fe42ea1002e61fbebd5ef0614e0d4dad6a50306f42a6f64a` | – |
| `intervals.l2.qualities-build.apply` | intervals | offen | `002d43e9a081c640d96482f984ed8a1248f9e1c90bd796f85b0b081df0dbb05c` | `002d43e9a081c640d96482f984ed8a1248f9e1c90bd796f85b0b081df0dbb05c` | – |
| `intervals.l2.qualities-build.apply.exercises` | intervals | offen | `146f4d89eac0d884f8fc8fa549985327c7c77cd171bba6caae43de423a50b2aa` | `146f4d89eac0d884f8fc8fa549985327c7c77cd171bba6caae43de423a50b2aa` | – |
| `intervals.l2.qualities-build.article` | intervals | offen | `c406f8804aecc84f1ce04cd67a92a24f56ce830ebd08f5927ce5d005bea13100` | `c406f8804aecc84f1ce04cd67a92a24f56ce830ebd08f5927ce5d005bea13100` | – |
| `intervals.l2.qualities-build.card-build-check` | intervals | offen | `f122562b2b345cd7d513b54cf73b673d1b84c2871b346372cc91dd05e2424300` | `f122562b2b345cd7d513b54cf73b673d1b84c2871b346372cc91dd05e2424300` | – |
| `intervals.l2.qualities-build.card-build-number` | intervals | offen | `b9c08f90edc0ec1f7312ce6d9a171932077a599ba9fde22cb30acbfaefeeddf0` | `b9c08f90edc0ec1f7312ce6d9a171932077a599ba9fde22cb30acbfaefeeddf0` | – |
| `intervals.l2.qualities-build.card-build-quality` | intervals | offen | `302f877ace2e1b2a14eee994a016f6c6576bc71e9eb8ea7059e5e61ba41d396b` | `302f877ace2e1b2a14eee994a016f6c6576bc71e9eb8ea7059e5e61ba41d396b` | – |
| `intervals.l2.qualities-build.card-context` | intervals | offen | `0a10bc41a5f64756ad3752e4fb0407e04f1ca77d14552c9fa10a3227f0b29aad` | `0a10bc41a5f64756ad3752e4fb0407e04f1ca77d14552c9fa10a3227f0b29aad` | – |
| `intervals.l2.qualities-build.card-families` | intervals | offen | `93c0119a862ca4e7ae2282f2620dc50c916830fdae05fd1481bc069d1f136e0d` | `93c0119a862ca4e7ae2282f2620dc50c916830fdae05fd1481bc069d1f136e0d` | – |
| `intervals.l2.qualities-build.card-number` | intervals | offen | `2ea2587ba139d3f49747626ed6c8d44aa22776f7a5e479e95461b2bcf4a86eb2` | `2ea2587ba139d3f49747626ed6c8d44aa22776f7a5e479e95461b2bcf4a86eb2` | – |
| `intervals.l2.qualities-build.card-qualities` | intervals | offen | `b73332dec1712d1e6e279adba34fbc0683b89c6d560283aa250214fd892b79fe` | `b73332dec1712d1e6e279adba34fbc0683b89c6d560283aa250214fd892b79fe` | – |
| `intervals.l2.qualities-build.card-third-fourth` | intervals | offen | `9300d627f07b82f905a3b989ed926f017fdb5be2deb23ad249d3519a81f4b3c8` | `9300d627f07b82f905a3b989ed926f017fdb5be2deb23ad249d3519a81f4b3c8` | – |
| `intervals.l2.qualities-build.card-tritone` | intervals | offen | `ab602a6c10eab8ed3e6f28f2b4805051b6e26139a81a0cf4638b0cdf5fde4957` | `ab602a6c10eab8ed3e6f28f2b4805051b6e26139a81a0cf4638b0cdf5fde4957` | – |
| `intervals.l2.qualities-build.foundation` | intervals | offen | `b89f9c1c91e8f5479868d59448a552d807037c44a9a6b1918c77662ab4c31f5b` | `b89f9c1c91e8f5479868d59448a552d807037c44a9a6b1918c77662ab4c31f5b` | – |
| `intervals.l2.qualities-build.foundation.exercises` | intervals | offen | `262a4b11d770c06784eafbdc83ad9dd151a088cfa8f55dbc3e4884af3768c2db` | `262a4b11d770c06784eafbdc83ad9dd151a088cfa8f55dbc3e4884af3768c2db` | – |
| `intervals.l2.qualities-build.practice` | intervals | offen | `5882a1c242295014a63d8d4068105bf4b6515283b392c315ab51847f9a79c8e1` | `5882a1c242295014a63d8d4068105bf4b6515283b392c315ab51847f9a79c8e1` | – |
| `intervals.l2.qualities-build.practice.exercises` | intervals | offen | `eb5497f78ea8fecd09b1c2cacc504ed364557ba8f5f4fb16f342a01b2cd18422` | `eb5497f78ea8fecd09b1c2cacc504ed364557ba8f5f4fb16f342a01b2cd18422` | – |
| `intervals.level-2` | intervals | offen | `485a03f581c95456dfad83fae875b9d21150c12ff41efde24493bba8f581c895` | `485a03f581c95456dfad83fae875b9d21150c12ff41efde24493bba8f581c895` | – |
| `key.fifths` | scales | offen | `f1e4ba03a26dcb3506610ef06d2b919767e07dffcb92dcfce97416cacc754ea6` | `f1e4ba03a26dcb3506610ef06d2b919767e07dffcb92dcfce97416cacc754ea6` | – |
| `key.relative` | scales | offen | `b4e420cc822340124e431df35f63b69500a724e55f8559fade4657a8c43461b3` | `b4e420cc822340124e431df35f63b69500a724e55f8559fade4657a8c43461b3` | – |
| `key.signature-major` | scales | offen | `a7c0cfb3c8dc636bf3a90bd679f972317ae0439cd581bfc92852356c22577310` | `a7c0cfb3c8dc636bf3a90bd679f972317ae0439cd581bfc92852356c22577310` | – |
| `key.signature-minor` | scales | offen | `41fdd688073680e4adfef54052a4fed348cebcb4e656ee8c1cf0113bf10378e9` | `41fdd688073680e4adfef54052a4fed348cebcb4e656ee8c1cf0113bf10378e9` | – |
| `key.signature-read-treble` | scales | offen | `71c7098f1103f767f5a8302f5e211a336a03020d81bd40ce438501f5523d6440` | `71c7098f1103f767f5a8302f5e211a336a03020d81bd40ce438501f5523d6440` | – |
| `notation.accidental-scope` | notation | D | `787f4e075791fcbb5506a98bc93f9c58b885bf7e612093a5301d037edead91ae` | `787f4e075791fcbb5506a98bc93f9c58b885bf7e612093a5301d037edead91ae` | – |
| `notation.accidentals` | notation | D | `7b3da23b82abd60b28c6c110dcf9455167cc030e154b1ffade0c7a7bcb1fe5dd` | `7b3da23b82abd60b28c6c110dcf9455167cc030e154b1ffade0c7a7bcb1fe5dd` | – |
| `notation.bass-natural` | notation | D | `06da4f1aed7f64f80389522f694440d5d39dcd0848213268af6323f9319881c8` | `06da4f1aed7f64f80389522f694440d5d39dcd0848213268af6323f9319881c8` | – |
| `notation.enharmonic-spelling` | notation | D | `3b6885a729c7f09528ec50011d4c74425a58b75be24f035fce5919fcd2beab98` | `3b6885a729c7f09528ec50011d4c74425a58b75be24f035fce5919fcd2beab98` | – |
| `notation.grand-staff` | notation | D | `5c4a4bcf3647606c8afdbe987e4b9e91c6f745ff40d187be6869f63db8faa950` | `5c4a4bcf3647606c8afdbe987e4b9e91c6f745ff40d187be6869f63db8faa950` | – |
| `notation.keyboard-layout` | notation | D | `0912635605a070655ee932258d2336895fb0f1c2fea183b91a279d85cd692947` | `0912635605a070655ee932258d2336895fb0f1c2fea183b91a279d85cd692947` | – |
| `notation.l2.clefs-registers` | notation | D | `eec10c6aa27dfee38cbefff41c0ca6ae458d3102cee5fd4efc27ce72a1b048d3` | `eec10c6aa27dfee38cbefff41c0ca6ae458d3102cee5fd4efc27ce72a1b048d3` | – |
| `notation.l2.clefs-registers.article` | notation | A | `85bd58636ae508d9f2cb5de407a49b1be879b4dd96eebb17a9163fc70fcef07d` | `fe5df698313b4748ead56985672c9cb39162a1cd7299152117989b8c6a39c6ef` | N1, N2, N4, N7 |
| `notation.l2.clefs-registers.bass` | notation | B | `bba0efa47bf766cf31d7d38131aa024ccd8fb0927b16d78586a86dce7339a14c` | `34305b86efe3b2b2c500134ce7d8a4050d17285ca024a5b2197f6eacd556f0fd` | N1, N4 |
| `notation.l2.clefs-registers.bass.exercises` | notation | D | `427bedd1f57f4eebe5026703385577dbca025e21390c212c26ec658dbc75f934` | `427bedd1f57f4eebe5026703385577dbca025e21390c212c26ec658dbc75f934` | – |
| `notation.l2.clefs-registers.card-anchor` | notation | A | `faa6cfb033068e1c84ef22142c022cb2ce8c65ede0e07bbeaae380c8e0bb4b3c` | `9c07ebddf29dc87a83d1d5b238eb64ced75ced29f8b8dd86db23f86b7409193b` | N1 |
| `notation.l2.clefs-registers.card-find` | notation | A | `84463b96fcd6779a682601b6186dbc05205f6ffc71367e28b03aeb674ff20e77` | `b632b25eb0a274a7f928a56db9c6ee4f6fb30e43cdc0bfcb67634864d7c7a57e` | N2, N7 |
| `notation.l2.clefs-registers.card-helm` | notation | D | `4521b75f94d0709446115bc0a45fd3a627a10947eea004ec9858baeaa5f448de` | `4521b75f94d0709446115bc0a45fd3a627a10947eea004ec9858baeaa5f448de` | – |
| `notation.l2.clefs-registers.card-ladder` | notation | D | `59fa3202a4b163c76acfcafcbbda7dc560b123949b93f657d185bfc71f1aa7fb` | `59fa3202a4b163c76acfcafcbbda7dc560b123949b93f657d185bfc71f1aa7fb` | – |
| `notation.l2.clefs-registers.card-letters` | notation | D | `4ecb72d67ee9608688a9bb44a7a7b53fcf0ab3a1850cf790230c862df4a9926d` | `4ecb72d67ee9608688a9bb44a7a7b53fcf0ab3a1850cf790230c862df4a9926d` | – |
| `notation.l2.clefs-registers.card-middle` | notation | A | `684bed35f72d01345fda492c9afa423b1d2cf6feae9dd1b16f86acfea2db248c` | `9dfb33e0d4333f53c333d423b662b07365201224c374a88daada26bf64bea56b` | N4 |
| `notation.l2.clefs-registers.card-pair` | notation | A | `43a702d84ddc52c6e6ddc61739ca8c9ed48842b63687a0b6d0c727b8f4190922` | `c1052f248c562afc6decd2329b943f4d4aa7b24ff5a43b4c7f54c3883ee2689f` | N7 |
| `notation.l2.clefs-registers.card-science` | notation | A | `c8dc6570920f1cfae156a9466bf7819fd87d2c520e621f59fa3ebf918d6c61b3` | `070c93b74bad5d8ce2b7fa331ad855d2c6f7cc35012f561b6c3af91dcc22c2d0` | N4 |
| `notation.l2.clefs-registers.card-shared` | notation | A | `c8534edd4d7d7754f6a7638517f2b3af6b48f1c4f92bda5de10ae421ddfe9209` | `54da03d911f34c7af7a23e22aac4195081d29b0cb21d14a17f85b61cc5b07395` | N7 |
| `notation.l2.clefs-registers.grand` | notation | A | `1fcf0e36d6418888f5444770fec663aa162c655401f5bf26cd93878c436fb69d` | `eb6ff0443e0bc6376768d574144d932e72cb7af689a5cc7ba6fd0149b2426efc` | N2, N5, N7 |
| `notation.l2.clefs-registers.grand.exercises` | notation | A | `97323777f8ded96ba17af1a9f9ea3fde82adb928941526a5070a6177c0220b25` | `2d714f64e3482156d79ed796a2460bdd0aa3b29ee4594c3fd7fe29499e5f11b3` | N5, N7 |
| `notation.l2.clefs-registers.names` | notation | A | `82d4e5dfdc22b4e269d78ce3a5e89c3d6b98be4a5fe307938a830e3cde96de9c` | `8ff07003ff5ad2b8f7f3377d198c8c73055f9e69ca139891e2942e82b124057b` | N4, N6 |
| `notation.l2.clefs-registers.names.exercises` | notation | A | `47b3c1708cd8dc068dbbe750b113193dfbeb5caf6370592fa7e5ac215c7e16ee` | `89b8e4dec804b6f0cbfcda2fc51eaf846af18038d7311001ac540a2ab0ff816b` | N6 |
| `notation.l2.spelling` | notation | D | `a2650a058a5905690622493bfab373a493e40cfe9047f73678ac12f047ea4e63` | `a2650a058a5905690622493bfab373a493e40cfe9047f73678ac12f047ea4e63` | – |
| `notation.l2.spelling.apply` | notation | A | `751c3bfc87b5b89baa188276c98e43a821037af2e8c6055761ae95eb179918eb` | `69358e9c3f974d276e22235feb075b06bb92d33bd59811a14cbf341f419a104e` | N5 |
| `notation.l2.spelling.apply.exercises` | notation | A | `651a5a70d9f4b4404b1ec57c01ea86e0febf74e4899a122c735ba7b228edbb33` | `07138515db497255032eac7b775e86236908c1d24c8928a4bd030731bd182c3a` | N5 |
| `notation.l2.spelling.article` | notation | A | `becb3ee87e49f8d3b60415211b0ec39238c9559edaedc133196d2d089e8debd7` | `ca24d60d7416a975fd6b348f918e8a7febef7a718339c5cde635e314deb8cf6c` | N3 |
| `notation.l2.spelling.card-bass` | notation | D | `51a4ba90524a7d838a07a1ca807fbd47b4ecf95ae25d5e9cd892e0f05aa1fa2c` | `51a4ba90524a7d838a07a1ca807fbd47b4ecf95ae25d5e9cd892e0f05aa1fa2c` | – |
| `notation.l2.spelling.card-check` | notation | D | `8dee0551da96b8a91e7cbd9a2ef75db10bd2d7e7cb142d2da712a7929c93d49e` | `8dee0551da96b8a91e7cbd9a2ef75db10bd2d7e7cb142d2da712a7929c93d49e` | – |
| `notation.l2.spelling.card-edges` | notation | A | `7e26f9773e54893c883ce4e7a3f7d13004c18be38b16af1eb6679c8c6ad863f3` | `3bf5ddacc95221f882f23390b45a7be02458a88f3239f51e5ceaf17b82f72b8d` | N3 |
| `notation.l2.spelling.card-enharmonic` | notation | D | `55ed3622fbe96c813e2f330027594e4872d5b14bf35676e36706b80dc2693fce` | `55ed3622fbe96c813e2f330027594e4872d5b14bf35676e36706b80dc2693fce` | – |
| `notation.l2.spelling.card-natural` | notation | D | `39007b8f55d12ca3fab5f86a78fae86ba1f38282f32dac6c3e55d94c19c48ba0` | `39007b8f55d12ca3fab5f86a78fae86ba1f38282f32dac6c3e55d94c19c48ba0` | – |
| `notation.l2.spelling.card-reset` | notation | D | `c9120ffec27fbd1baf3eb63172926f07a7569f85757abb8086b21034fb82523e` | `c9120ffec27fbd1baf3eb63172926f07a7569f85757abb8086b21034fb82523e` | – |
| `notation.l2.spelling.card-scope` | notation | D | `c34ee1927c5b5b3d18f40204530215c5bb55c0166cd1c8df9e677de5dbfda9ba` | `c34ee1927c5b5b3d18f40204530215c5bb55c0166cd1c8df9e677de5dbfda9ba` | – |
| `notation.l2.spelling.card-spelling` | notation | D | `fe2d542b986dd9952d520752f1d47fb9e797bc4b9be74404bd26d7f91eea5f60` | `fe2d542b986dd9952d520752f1d47fb9e797bc4b9be74404bd26d7f91eea5f60` | – |
| `notation.l2.spelling.card-write` | notation | D | `eba0d97fb780b26c8e82df18b43a4cd596f3e8da81dba2c66f9132a868bda4c3` | `eba0d97fb780b26c8e82df18b43a4cd596f3e8da81dba2c66f9132a868bda4c3` | – |
| `notation.l2.spelling.foundation` | notation | D | `00878ae4810644e67d25a11f8695e506a86f0a8485c6d49dff1b8447787a2a9d` | `00878ae4810644e67d25a11f8695e506a86f0a8485c6d49dff1b8447787a2a9d` | – |
| `notation.l2.spelling.foundation.exercises` | notation | D | `c0ae149ebb6db27cdb3aaa7cfa75a230172717acc43b7ec0df3159e2d37c3518` | `c0ae149ebb6db27cdb3aaa7cfa75a230172717acc43b7ec0df3159e2d37c3518` | – |
| `notation.l2.spelling.practice` | notation | B | `3f11e601707d7a8a143d286634b6cd3831406fce711ffbd013a828b5c344bfca` | `9d2dc9926c7591d9283631a26d2fdcb86e003ed6132c28c5ac8807587b48c10f` | N3 |
| `notation.l2.spelling.practice.exercises` | notation | D | `07ed524649ea345aace49f16fbf2077ac969209247d7a02072e3e4b17be7fdca` | `07ed524649ea345aace49f16fbf2077ac969209247d7a02072e3e4b17be7fdca` | – |
| `notation.ledger-lines` | notation | D | `dc371ec08dfe8b6a5129b4821dec9599c0a018eeedcaa178b394911b0353753c` | `dc371ec08dfe8b6a5129b4821dec9599c0a018eeedcaa178b394911b0353753c` | – |
| `notation.level-2` | notation | D | `a91d8ab10590623a1882f29f743f997a3c9bcc1553bf721cf029edc361f7067a` | `a91d8ab10590623a1882f29f743f997a3c9bcc1553bf721cf029edc361f7067a` | – |
| `notation.octave-register` | notation | D | `5bc3cffed75af8a800af757775ce5d1765624578b893f580c3d00ba87920db95` | `5bc3cffed75af8a800af757775ce5d1765624578b893f580c3d00ba87920db95` | – |
| `notation.octave-systems` | notation | D | `020d01f7b2e1eb4e4227eb6bf534cfe3d3584516da8021fea135dd07f811b5fb` | `020d01f7b2e1eb4e4227eb6bf534cfe3d3584516da8021fea135dd07f811b5fb` | – |
| `notation.pitch-match` | notation | D | `357e4201e97ed122dba880e7aec88c12b1517bdab5cbd85ef0c3d5a79d9e207f` | `357e4201e97ed122dba880e7aec88c12b1517bdab5cbd85ef0c3d5a79d9e207f` | – |
| `notation.semitone` | notation | D | `fac339a360942487c1695db07b9c2be0fdf6c369ea2dc36f35dd8cf2e5e3df6d` | `fac339a360942487c1695db07b9c2be0fdf6c369ea2dc36f35dd8cf2e5e3df6d` | – |
| `notation.staff` | notation | D | `a2f0e290e4a31ea600de9322b91add60ee3874fd06fa7208075f3eff7fa865ef` | `a2f0e290e4a31ea600de9322b91add60ee3874fd06fa7208075f3eff7fa865ef` | – |
| `notation.treble-clef` | notation | D | `a8c79865662431e5e407291d9ec8370fdf7128034da1290f7f6a904a943746ed` | `a8c79865662431e5e407291d9ec8370fdf7128034da1290f7f6a904a943746ed` | – |
| `notation.treble-natural` | notation | D | `111170279a97d16a49b5e1bb56f47f7d617dad9b9b162de15eb93536cbd9fdcb` | `111170279a97d16a49b5e1bb56f47f7d617dad9b9b162de15eb93536cbd9fdcb` | – |
| `notation.write-pitch` | notation | D | `491d32ba276373bd6f5b48852af98b8282cb92366b3393b7c1dc7cecbcc031f0` | `491d32ba276373bd6f5b48852af98b8282cb92366b3393b7c1dc7cecbcc031f0` | – |
| `rhythm.barlines` | rhythm | D | `6fe70951707a68db8a77d1312231ceb1f881df480fdf9e268018a627a3516137` | `6fe70951707a68db8a77d1312231ceb1f881df480fdf9e268018a627a3516137` | – |
| `rhythm.beat-group` | rhythm | D | `c27dbe57bd7bec2926a064c79e045d2bb7ddd8db94146e52f215ffaf0af4b88e` | `c27dbe57bd7bec2926a064c79e045d2bb7ddd8db94146e52f215ffaf0af4b88e` | – |
| `rhythm.compound-meter` | rhythm | D | `131975459a844bdb1debd46bfe101c1926b1c04301283d1e487b11416f6dd11e` | `131975459a844bdb1debd46bfe101c1926b1c04301283d1e487b11416f6dd11e` | – |
| `rhythm.dotted-and-tied` | rhythm | D | `ad42b69d7927253d4b518501ce63d9a129ea04751f59acf76f19b9ffd521aae2` | `ad42b69d7927253d4b518501ce63d9a129ea04751f59acf76f19b9ffd521aae2` | – |
| `rhythm.dotted-values` | rhythm | D | `b14d7658c7168bc726ff2926cc5d48606b1fdf7b45df2e0fe5e9cc2c3d60da07` | `b14d7658c7168bc726ff2926cc5d48606b1fdf7b45df2e0fe5e9cc2c3d60da07` | – |
| `rhythm.group-6-8` | rhythm | D | `2897528b5b5ff656bdd2d3e62c4211a926c94391fd4f66e7c17408b05cb7f8d0` | `2897528b5b5ff656bdd2d3e62c4211a926c94391fd4f66e7c17408b05cb7f8d0` | – |
| `rhythm.l2.dotted-tied` | rhythm | D | `e9a98bfcd5aca11a6a16e8a542a90f442b0a2349f191d78a310746d46e113944` | `e9a98bfcd5aca11a6a16e8a542a90f442b0a2349f191d78a310746d46e113944` | – |
| `rhythm.l2.dotted-tied.apply` | rhythm | A | `4a3090bb42da5c65b0bbc7d457f120d5407aebbf911a002b667146559d593ba8` | `4fbae5e3fe81ebaabe23d9fce18b7400f52b2587118d802b1098cc0b0a9795bf` | R1, R2, R3, R4, R5, R9 |
| `rhythm.l2.dotted-tied.apply.exercises` | rhythm | A | `887c303e07db7b7705f3004cf32ca1e546b9afce8cd64e75d471df09f1262913` | `e5c0171874f1d686c06c42028960bab33e88d5b1e995e93413951b97dc0ff7cd` | R1, R2, R3, R4, R5 |
| `rhythm.l2.dotted-tied.article` | rhythm | A | `ea2054b7300ae835bb052b7fc4ad8cb8acb25bd3bbd8cef6cd260572c123db66` | `6a32409b1438e2d1384f88e9d95692314c072182560539be3f956af0c99fd81c` | R1, R3, R9 |
| `rhythm.l2.dotted-tied.card-chain` | rhythm | D | `0f89199f769f14f69806d41a574847f5f4c22aca068cef938cc81bebcb497b90` | `0f89199f769f14f69806d41a574847f5f4c22aca068cef938cc81bebcb497b90` | – |
| `rhythm.l2.dotted-tied.card-compare` | rhythm | A | `0335699785a5eb52414dabc85e59db44f5971658d2fed7ba3a6470bc3756cbcf` | `f2d1765c5b2c4c3479ec006a0a47446d9f8219839ec6bae472569408d448726d` | R3 |
| `rhythm.l2.dotted-tied.card-count` | rhythm | D | `6e84142731a94ae9cdaed0a40b0eb390300c738578d23579e38d7033ecf21e84` | `6e84142731a94ae9cdaed0a40b0eb390300c738578d23579e38d7033ecf21e84` | – |
| `rhythm.l2.dotted-tied.card-crossbar` | rhythm | A | `492ea120d251084abcdd352b931b0c929d2d2fc87af2234b16d2bfc3d383876a` | `82b832428d6b57444ec650ea6b28ac1a3b6416d17d6dd5506be73d0d7a7554b0` | R9 |
| `rhythm.l2.dotted-tied.card-dot` | rhythm | A | `5fd95b2bee158a801c18496f7201db23745ca10d94d99d889c9dfa3a790c7e25` | `480aa616d74a3829df84a3dbf7a25337598947cd31c6e27d41680ede9ddf846f` | R1 |
| `rhythm.l2.dotted-tied.card-eighth` | rhythm | A | `3fb67f41dac043d097e29c53d60eea891394fb88077b5f097969ee51d699c808` | `86731508e1cfa921f7c0d538087409ca241fcb853687ff9db08a9ddcae280a4b` | R1 |
| `rhythm.l2.dotted-tied.card-fraction` | rhythm | A | `54521c982c86b23fcfbc167cba2c875ddb2592fa4cb5c664b7de910179770828` | `a645fa54d6211b884026c5b988730db44237fcb920b15314c3d12bd2136e7d0b` | R1 |
| `rhythm.l2.dotted-tied.card-syncopation` | rhythm | A | `13b5967586c035f0facfc17159259e727aaf240291c4ee47ed3e0994f0a7108c` | `0339ae600020b287430dbac7e79a1bb9fde82f601a5b62fc649b7e621620dece` | R9 |
| `rhythm.l2.dotted-tied.card-tie` | rhythm | D | `c34e5f8b66175aa48616a0b0e529f3e3ed5d26163cd9e6c31bb61701d526b56c` | `c34e5f8b66175aa48616a0b0e529f3e3ed5d26163cd9e6c31bb61701d526b56c` | – |
| `rhythm.l2.dotted-tied.foundation` | rhythm | A | `e8ac23bea7bc99a110c0c19c8e2cf52872aa43d1ec6de1f8b7a9260aec8528d3` | `64f591cc0b1b75397a52b0cdfebb9cdeea45274277cc94c4d7ea887c821b0ee6` | R1, R3, R4 |
| `rhythm.l2.dotted-tied.foundation.exercises` | rhythm | A | `fe3afc0322d804c087bb01db5ae09fda8f591b259f2abb9a724646649cf3333d` | `ac633c3e71c5adc15c30cdc5255d9ca327cce5c6d06ae82470c0dc63ea535902` | R3, R4 |
| `rhythm.l2.dotted-tied.practice` | rhythm | A | `c7ccd43d94b32c35094e2e608be99b68f58a9514fccd8fe4f119eda07f671270` | `14ef313d2832f6526276658cc38b5b0585b73fcfda511d5b7a0cbcfa75d86965` | R3, R4 |
| `rhythm.l2.dotted-tied.practice.exercises` | rhythm | A | `70b38f782271a96c2243a2784653a4ee77120b3c313dd74ac3f6aad5c66af06c` | `687f834410a261e535344d1e22d45494d814455652c17cd8a9752c1aba8c615b` | R3, R4 |
| `rhythm.l2.subdivision` | rhythm | D | `4476486c90c0959c2cb0ef4e93407ec6a5d9731929c06d4e043ee1e2c37c83c5` | `4476486c90c0959c2cb0ef4e93407ec6a5d9731929c06d4e043ee1e2c37c83c5` | – |
| `rhythm.l2.subdivision.apply` | rhythm | B | `7ef544f073fa98a76fb9764e983720f349177dc497e7309f07608e42f58a1522` | `ff649fd2dea10f132da7ad35d3a1be689b0ff8d4840a54adee37f9bb5e68e6c3` | R1 |
| `rhythm.l2.subdivision.apply.exercises` | rhythm | D | `83c83c4a1213eccc52ba7127c09595383cdfda32137af67f56dee3f5d8f1974d` | `83c83c4a1213eccc52ba7127c09595383cdfda32137af67f56dee3f5d8f1974d` | – |
| `rhythm.l2.subdivision.article` | rhythm | A | `69bddc37f6a348bc92df780adf15a2fe31435f81c64a014bf77c8674eb03424c` | `37b1739eec73f9cdce5be5003be30a4031c38d504bc28830245b2783321a5d5c` | R1 |
| `rhythm.l2.subdivision.card-compound` | rhythm | D | `29995cbbd28e0c0e29b2a1a39a012f9117001ed7a05cee392c152f6010a066ec` | `29995cbbd28e0c0e29b2a1a39a012f9117001ed7a05cee392c152f6010a066ec` | – |
| `rhythm.l2.subdivision.card-distinguish` | rhythm | A | `8daf03c99d5f62209000746ad8a286cb19fecd8c7f2727b5672e94e51e5bb916` | `ecd70622306b04ee710d9f4cb72dba391aafcff253409284bf6bda4d04228091` | R1 |
| `rhythm.l2.subdivision.card-equal` | rhythm | D | `572bb88cd7b76061c696edbe81c316329ee747a0d90770d1ea899bf089a5999a` | `572bb88cd7b76061c696edbe81c316329ee747a0d90770d1ea899bf089a5999a` | – |
| `rhythm.l2.subdivision.card-group` | rhythm | A | `467f0e6622a33c568711f66a2d46e8cc532f53742a7ab25ac830dbb1e3fd7029` | `c686862a51fe435236453025520d36212892e7d5e743e6cadbcb697b92f6e9d5` | R1 |
| `rhythm.l2.subdivision.card-rests` | rhythm | D | `c92499e9d1b57fcdf559fd0eeae421fd1a6e74e5ea69fa79f4a760c57001f71e` | `c92499e9d1b57fcdf559fd0eeae421fd1a6e74e5ea69fa79f4a760c57001f71e` | – |
| `rhythm.l2.subdivision.card-same-total` | rhythm | D | `fd7e7fffbf7231dd170c4648add9f92f5e2cc35764e8ed9b569aaf63e432c89b` | `fd7e7fffbf7231dd170c4648add9f92f5e2cc35764e8ed9b569aaf63e432c89b` | – |
| `rhythm.l2.subdivision.card-simple` | rhythm | A | `2c29f608564a5161250ec3bca60b02c88108a52f3184f105d0779bc312a71b12` | `595e36e7926291f0f65523ede36ab5bdc7a7ad3e95152682cd56423abfca58c3` | R1 |
| `rhythm.l2.subdivision.card-tap` | rhythm | D | `d7a0bfbf677c83f2538c52822bf91f5bc0422f5848329b7de7d5f05d9940e5b9` | `d7a0bfbf677c83f2538c52822bf91f5bc0422f5848329b7de7d5f05d9940e5b9` | – |
| `rhythm.l2.subdivision.card-three` | rhythm | A | `bb3edd4714b247634f4a6738c2a6482e92d7f53b145673ae84e86bffa08b2646` | `aa070fb324b53b97a9ad6e12bdb7fb5822ba8d651bea06f385c4da76da15f55a` | R1 |
| `rhythm.l2.subdivision.foundation` | rhythm | A | `d3b304bf969752acb80a9012c0352800911ede3f52bc311be9bb7fc767aa4383` | `cbaf9cdae6d145a30d4000a570c92cbfab6d43a96d5889bef850a7db9299ff68` | R1, R2, R4 |
| `rhythm.l2.subdivision.foundation.exercises` | rhythm | A | `99d20e232351210c200f44c3708dd3b3aa24eaa54bd8e46857fea6f23618e867` | `31c765fe736b44e21c8f66431516ac1ad9db919c25285eb5be261c00078eb7e6` | R2, R4 |
| `rhythm.l2.subdivision.practice` | rhythm | A | `a040f280db99fced2a0caddfa68eefaf2aa6179fad083e460af6bd9363228e18` | `e9161e432ce9390efd6942b05d9811b14407436725ea262fb938b1efacb857bb` | R1, R7 |
| `rhythm.l2.subdivision.practice.exercises` | rhythm | A | `b0c8df17a347940e33894d5ae93805c63d2c91e2949fc981b05163cdbc314d9a` | `b84385a62aa096f195996bfca18840b2630241142449ecd6900e033eede69645` | R7 |
| `rhythm.level-2` | rhythm | D | `fbda08910b3c66648905b62c1b3b2e9ce4c885178eb44d53489dc750ccd5c48a` | `fbda08910b3c66648905b62c1b3b2e9ce4c885178eb44d53489dc750ccd5c48a` | – |
| `rhythm.measure-fill` | rhythm | D | `1e7e222776fec57b03925d5c87147b55d04e112d533f48b8bba4428e195445cc` | `1e7e222776fec57b03925d5c87147b55d04e112d533f48b8bba4428e195445cc` | – |
| `rhythm.meter-simple` | rhythm | D | `02d3c8f462890e8bac3b6b2c3e25631c251362557d63387f51bdd7037f31ba21` | `02d3c8f462890e8bac3b6b2c3e25631c251362557d63387f51bdd7037f31ba21` | – |
| `rhythm.note-values` | rhythm | D | `e6e786fb457394311c47daf8f17c870a77e184ffe049cc1decaca7e95b8f8cdf` | `e6e786fb457394311c47daf8f17c870a77e184ffe049cc1decaca7e95b8f8cdf` | – |
| `rhythm.pulse` | rhythm | D | `b2865e5c62af3df58f3a31590705897e497dd92b7cf3fbefb3201237d6dd275f` | `b2865e5c62af3df58f3a31590705897e497dd92b7cf3fbefb3201237d6dd275f` | – |
| `rhythm.read-basic` | rhythm | D | `ce7380149dba9ed03c84ea90f07c86815514f586c12bccea27f2277154b6f0fd` | `ce7380149dba9ed03c84ea90f07c86815514f586c12bccea27f2277154b6f0fd` | – |
| `rhythm.rests` | rhythm | D | `6056f5f544c0b453dbcbe8733c4f421b5aef003225eaf6685d0cef96ebab094d` | `6056f5f544c0b453dbcbe8733c4f421b5aef003225eaf6685d0cef96ebab094d` | – |
| `rhythm.syncopation-basic` | rhythm | D | `2a9bb05d6cd5764ac20756ddddbe7a468a694ee5545f264e702dd0e5ee279498` | `2a9bb05d6cd5764ac20756ddddbe7a468a694ee5545f264e702dd0e5ee279498` | – |
| `rhythm.ties` | rhythm | D | `b01922a52c8ed1367c24b8bca33abd113c65b5cc56d35c81cca8d15cd5c875b2` | `b01922a52c8ed1367c24b8bca33abd113c65b5cc56d35c81cca8d15cd5c875b2` | – |
| `rhythm.triplet` | rhythm | D | `5813e278f21189cc7572487968e41e1d2561e05e95a8fff03eb76bd2e63e9a58` | `5813e278f21189cc7572487968e41e1d2561e05e95a8fff03eb76bd2e63e9a58` | – |
| `scale.harmonic-minor` | scales | offen | `bc54ca7c3be723013d20353d5000db401e160f43ae172095ed7ed3c193eef376` | `bc54ca7c3be723013d20353d5000db401e160f43ae172095ed7ed3c193eef376` | – |
| `scale.major-build` | scales | offen | `dfbdaa026bba710649607f49c40044c129a8753f60010ca4a3708232a3a878ae` | `dfbdaa026bba710649607f49c40044c129a8753f60010ca4a3708232a3a878ae` | – |
| `scale.major-pattern` | scales | offen | `15db8603acea6263e8db88c587f5d37ef8fa079bc147de3de58a0f3917e89c43` | `15db8603acea6263e8db88c587f5d37ef8fa079bc147de3de58a0f3917e89c43` | – |
| `scale.melodic-minor` | scales | offen | `e5ddad6d3bb6d0118e42f13333f9f5848c1ba4d74eef8f0e4fcc6f7d05c32589` | `e5ddad6d3bb6d0118e42f13333f9f5848c1ba4d74eef8f0e4fcc6f7d05c32589` | – |
| `scale.natural-minor` | scales | offen | `a2e7140e734836faaa50f9ce27c48eddb2ace791e002bef98e469259d008fa2c` | `a2e7140e734836faaa50f9ce27c48eddb2ace791e002bef98e469259d008fa2c` | – |
| `scale.tonic` | scales | offen | `cd9a4ef58c2dc7adf83a16efec51d892a0bdcf4fc129891395104399d000127c` | `cd9a4ef58c2dc7adf83a16efec51d892a0bdcf4fc129891395104399d000127c` | – |
| `scales.l2.key-reading` | scales | offen | `75095f0dba92f5fecb0d124a9c8b732637cce589a580cef1c91bb983602160d1` | `75095f0dba92f5fecb0d124a9c8b732637cce589a580cef1c91bb983602160d1` | – |
| `scales.l2.key-reading.article` | scales | offen | `959ee73da9a37fcb95d5cefa123706c53903b1cd7d412ce908cdb48d59db5c2e` | `959ee73da9a37fcb95d5cefa123706c53903b1cd7d412ce908cdb48d59db5c2e` | – |
| `scales.l2.key-reading.card-flats` | scales | offen | `884ba83834f3043b8b8add4dd293c0ceb43df61ebdd363489bd654656a61bff5` | `884ba83834f3043b8b8add4dd293c0ceb43df61ebdd363489bd654656a61bff5` | – |
| `scales.l2.key-reading.card-scope` | scales | offen | `1cc6185fa21b58270cb0206552c8997ade260aee415aa45ad36adf2360bcf5e2` | `1cc6185fa21b58270cb0206552c8997ade260aee415aa45ad36adf2360bcf5e2` | – |
| `scales.l2.key-reading.card-sharps` | scales | offen | `0dc6f863c779bbb922477a9f32a9d2cdfd903accb39fca701d4a3da73fb7797f` | `0dc6f863c779bbb922477a9f32a9d2cdfd903accb39fca701d4a3da73fb7797f` | – |
| `scales.l2.key-reading.exercises` | scales | offen | `3967e04e83a8276e984afe9c5ea353e938ecf05b8be863513db26ef0447ca54d` | `3967e04e83a8276e984afe9c5ea353e938ecf05b8be863513db26ef0447ca54d` | – |
| `scales.l2.key-reading.lesson` | scales | offen | `0e94e23f1b09852d228c8512b14f8d6fae7fc10325abf2f4785da202509155df` | `0e94e23f1b09852d228c8512b14f8d6fae7fc10325abf2f4785da202509155df` | – |
| `scales.l2.keys` | scales | offen | `dd61a01f00bbfccf37d55455ef6c49ad98cd5cd3266c78476e4d41c5d35bb4c5` | `dd61a01f00bbfccf37d55455ef6c49ad98cd5cd3266c78476e4d41c5d35bb4c5` | – |
| `scales.l2.keys.apply` | scales | offen | `718b18e0779718f18702b1f4ca740e46ee18a2726d43a1bf8daf2e2af164b2bd` | `718b18e0779718f18702b1f4ca740e46ee18a2726d43a1bf8daf2e2af164b2bd` | – |
| `scales.l2.keys.apply.exercises` | scales | offen | `44d3e967639d42bc6dc989fe9fa37217da8467e0658ec345994c09202bcac752` | `44d3e967639d42bc6dc989fe9fa37217da8467e0658ec345994c09202bcac752` | – |
| `scales.l2.keys.article` | scales | offen | `a6aec4cc7ca33c6fc7d13c358f9c56f80100f6cb99173713abc0bbf1352f69c6` | `a6aec4cc7ca33c6fc7d13c358f9c56f80100f6cb99173713abc0bbf1352f69c6` | – |
| `scales.l2.keys.card-backwards` | scales | offen | `ad659a10ae1c2fc0a731784bb7e8662f2f58c4da32069604507401a5dae56b03` | `ad659a10ae1c2fc0a731784bb7e8662f2f58c4da32069604507401a5dae56b03` | – |
| `scales.l2.keys.card-fifths` | scales | offen | `71ac1bfdeeac2c7912c4e53820e958cbaad2875348f880a4961f72ca84044e4d` | `71ac1bfdeeac2c7912c4e53820e958cbaad2875348f880a4961f72ca84044e4d` | – |
| `scales.l2.keys.card-flats` | scales | offen | `84c79dfc3bc24b1bb9209a63b1faab5d0d1a682b5bed83ff44c0937aac8cc4f4` | `84c79dfc3bc24b1bb9209a63b1faab5d0d1a682b5bed83ff44c0937aac8cc4f4` | – |
| `scales.l2.keys.card-minor-keys` | scales | offen | `8d43b582e865a386482665588bea8fb261c1f7f93a877696d4acf950150fa78c` | `8d43b582e865a386482665588bea8fb261c1f7f93a877696d4acf950150fa78c` | – |
| `scales.l2.keys.card-nearby` | scales | offen | `625eb63f482a6caec4c121c5406e05ae2f5d563ab3297b58db6d107d6074e2a5` | `625eb63f482a6caec4c121c5406e05ae2f5d563ab3297b58db6d107d6074e2a5` | – |
| `scales.l2.keys.card-parallel` | scales | offen | `b9692377e4a52a06ea520567c61f2ee851b6160a5195d12845898121c8d5b5d8` | `b9692377e4a52a06ea520567c61f2ee851b6160a5195d12845898121c8d5b5d8` | – |
| `scales.l2.keys.card-relative` | scales | offen | `09a1f386172837d245f480d40f40c6546a82dd03dbd09d68df3814d9e2793086` | `09a1f386172837d245f480d40f40c6546a82dd03dbd09d68df3814d9e2793086` | – |
| `scales.l2.keys.card-sharps` | scales | offen | `e3bfc8b631cf0441a16c7c512d796480067ec16cc3660f2319b08384819d597d` | `e3bfc8b631cf0441a16c7c512d796480067ec16cc3660f2319b08384819d597d` | – |
| `scales.l2.keys.card-signature` | scales | offen | `b69a58846ae5289ecc63c3aaf1aac07ab438f8c0ecd5a1ffdfd5bb6e35323842` | `b69a58846ae5289ecc63c3aaf1aac07ab438f8c0ecd5a1ffdfd5bb6e35323842` | – |
| `scales.l2.keys.foundation` | scales | offen | `29f33f602943219537120475221988a0d12b2f2591e2c5619b3398bd8563f32e` | `29f33f602943219537120475221988a0d12b2f2591e2c5619b3398bd8563f32e` | – |
| `scales.l2.keys.foundation.exercises` | scales | offen | `628b7573b75d0bce5a0a5d15370446f460e27490883d402b72a23a34962fb134` | `628b7573b75d0bce5a0a5d15370446f460e27490883d402b72a23a34962fb134` | – |
| `scales.l2.keys.practice` | scales | offen | `2f3721487f4dc5c95b5a9bc83dd6c8ce7a36557f16ac3c28b3a16b3f052c0f04` | `2f3721487f4dc5c95b5a9bc83dd6c8ce7a36557f16ac3c28b3a16b3f052c0f04` | – |
| `scales.l2.keys.practice.exercises` | scales | offen | `6447e0c04d6da485109e8de3ad00f8951f0203c3ef738304e609e0ee1d8e2014` | `6447e0c04d6da485109e8de3ad00f8951f0203c3ef738304e609e0ee1d8e2014` | – |
| `scales.l2.major` | scales | offen | `b6962aa92714744206795a95803d98a5d49f6b6375ad059264064089ce3963d9` | `b6962aa92714744206795a95803d98a5d49f6b6375ad059264064089ce3963d9` | – |
| `scales.l2.major.apply` | scales | offen | `37b755aea4cc7901eb2d670b824811fa00ec3ef21bbd788a900ab1893c5a6c70` | `37b755aea4cc7901eb2d670b824811fa00ec3ef21bbd788a900ab1893c5a6c70` | – |
| `scales.l2.major.apply.exercises` | scales | offen | `87c5d2c5711a96e39eef6005fd44ba1c24fda4b2e197bee058a4f0b7d7d358ae` | `87c5d2c5711a96e39eef6005fd44ba1c24fda4b2e197bee058a4f0b7d7d358ae` | – |
| `scales.l2.major.article` | scales | offen | `976517e0b94b95cefb5e865149abf8a286b68b6054e5bd3fc4e9954dfcc37f51` | `976517e0b94b95cefb5e865149abf8a286b68b6054e5bd3fc4e9954dfcc37f51` | – |
| `scales.l2.major.card-build` | scales | offen | `b9d3614fd09c74c4b368e624d63d4db7ad7db1d804c013b93a0e011436439534` | `b9d3614fd09c74c4b368e624d63d4db7ad7db1d804c013b93a0e011436439534` | – |
| `scales.l2.major.card-check` | scales | offen | `d502cdb992bb49b468f56d842d6f64bf15917a569bc10c88dd18aaedad63cea9` | `d502cdb992bb49b468f56d842d6f64bf15917a569bc10c88dd18aaedad63cea9` | – |
| `scales.l2.major.card-degrees` | scales | offen | `488619c06058c0076e206130f4831c0346a9347853bbe6d315e03b35fd966dfc` | `488619c06058c0076e206130f4831c0346a9347853bbe6d315e03b35fd966dfc` | – |
| `scales.l2.major.card-letters` | scales | offen | `96169475bd402f674395b9c81c047cfd55f80160f7745063a93788746fbeee83` | `96169475bd402f674395b9c81c047cfd55f80160f7745063a93788746fbeee83` | – |
| `scales.l2.major.card-pattern` | scales | offen | `708356b6790c07be25cd39532de7a8e8a462de668e02b4772ab117acc3a6d57e` | `708356b6790c07be25cd39532de7a8e8a462de668e02b4772ab117acc3a6d57e` | – |
| `scales.l2.major.card-relation` | scales | offen | `4c17c9e8a47ccf8fb0c424647b238ac805985c685d915e00b009d80056660a04` | `4c17c9e8a47ccf8fb0c424647b238ac805985c685d915e00b009d80056660a04` | – |
| `scales.l2.major.card-three` | scales | offen | `05e69a4e5d33a5be52189e0d397ef6e1f10c494123d070acbdb277e2e2550cd6` | `05e69a4e5d33a5be52189e0d397ef6e1f10c494123d070acbdb277e2e2550cd6` | – |
| `scales.l2.major.card-tonic` | scales | offen | `13c578aceb066eedaba6e4cd6589b60a7ada84de149005f49684628407e2dd77` | `13c578aceb066eedaba6e4cd6589b60a7ada84de149005f49684628407e2dd77` | – |
| `scales.l2.major.card-transpose` | scales | offen | `366d096768d11227606da4116a97e313888ac649ddb7fac636a9919fefca3719` | `366d096768d11227606da4116a97e313888ac649ddb7fac636a9919fefca3719` | – |
| `scales.l2.major.foundation` | scales | offen | `cd9c286659e1129221822cab1b88618fd0dc518d3b6cf0dddd3ec26ad6b2b0e4` | `cd9c286659e1129221822cab1b88618fd0dc518d3b6cf0dddd3ec26ad6b2b0e4` | – |
| `scales.l2.major.foundation.exercises` | scales | offen | `54e4d7d7286349880d15cad8c1ec2c67b004c89a399775badcd7269070b0101f` | `54e4d7d7286349880d15cad8c1ec2c67b004c89a399775badcd7269070b0101f` | – |
| `scales.l2.major.practice` | scales | offen | `c3f41b5cc0e30ee7616892ec65f706adfd343c349a4d03e6f720d1895f54615f` | `c3f41b5cc0e30ee7616892ec65f706adfd343c349a4d03e6f720d1895f54615f` | – |
| `scales.l2.major.practice.exercises` | scales | offen | `5d28be8a54fc3d3d55164f1c55a01fd08e5d3959dd29f83686f885a785372913` | `5d28be8a54fc3d3d55164f1c55a01fd08e5d3959dd29f83686f885a785372913` | – |
| `scales.l2.minor` | scales | offen | `3df306c66baf74773d26dbf457b877c23e93f01778182379ce8e1b0d3e3c83cd` | `3df306c66baf74773d26dbf457b877c23e93f01778182379ce8e1b0d3e3c83cd` | – |
| `scales.l2.minor.apply` | scales | offen | `69e6261a32a753498940915483fcfa8a018d20d677c6ca716effc9383d0be938` | `69e6261a32a753498940915483fcfa8a018d20d677c6ca716effc9383d0be938` | – |
| `scales.l2.minor.apply.exercises` | scales | offen | `013454015e773c9620e9d21e49da39864b29c14cd800c0eeff520e90be73a3de` | `013454015e773c9620e9d21e49da39864b29c14cd800c0eeff520e90be73a3de` | – |
| `scales.l2.minor.article` | scales | offen | `3e5471762c05b105762e1914f835699ba1d9d8089c1eb02db51818d50d05e5c2` | `3e5471762c05b105762e1914f835699ba1d9d8089c1eb02db51818d50d05e5c2` | – |
| `scales.l2.minor.card-augmented-second` | scales | offen | `8e4d7078c1388d43608afcef3f4180757fc57997a8b28145ae32e671fb5d7b7b` | `8e4d7078c1388d43608afcef3f4180757fc57997a8b28145ae32e671fb5d7b7b` | – |
| `scales.l2.minor.card-convention` | scales | offen | `afbaaa322819e9ef9ae567dee0c85d44a0a98d388a38f03a05e35a93a7d69fb6` | `afbaaa322819e9ef9ae567dee0c85d44a0a98d388a38f03a05e35a93a7d69fb6` | – |
| `scales.l2.minor.card-melodic-down` | scales | offen | `d2f2a0085e1cfca729bd32f9fc9d951565a77b1bdcb302964c1bc1c94e7573c0` | `d2f2a0085e1cfca729bd32f9fc9d951565a77b1bdcb302964c1bc1c94e7573c0` | – |
| `scales.l2.minor.card-melodic-up` | scales | offen | `27c70c0260a1562863c6bd026aba096d266b3675a9bcce3eaa20c1d2215affe8` | `27c70c0260a1562863c6bd026aba096d266b3675a9bcce3eaa20c1d2215affe8` | – |
| `scales.l2.minor.card-minor-signature` | scales | offen | `19c0eb097a427947fab82045224d082e674573175a083d5524986d25acc01ebd` | `19c0eb097a427947fab82045224d082e674573175a083d5524986d25acc01ebd` | – |
| `scales.l2.minor.card-natural` | scales | offen | `e4b3cabdffa836f5d7e55e17c720cf9b8662fe4354a3970fc2d5351fde9a1329` | `e4b3cabdffa836f5d7e55e17c720cf9b8662fe4354a3970fc2d5351fde9a1329` | – |
| `scales.l2.minor.card-raise` | scales | offen | `f893916bba674b62df91e074d056b2d50aacccdbe8e74eabd7195b05b7739b57` | `f893916bba674b62df91e074d056b2d50aacccdbe8e74eabd7195b05b7739b57` | – |
| `scales.l2.minor.card-seventh` | scales | offen | `8b19728a566a676107bfecd9ed4b1c4b2ff916d45e432e0022b91e4a96a68d44` | `8b19728a566a676107bfecd9ed4b1c4b2ff916d45e432e0022b91e4a96a68d44` | – |
| `scales.l2.minor.card-third` | scales | offen | `76b7e8321d84f94762b0ca91687b372ac74d7071b59157effe3f43c92de1bc6a` | `76b7e8321d84f94762b0ca91687b372ac74d7071b59157effe3f43c92de1bc6a` | – |
| `scales.l2.minor.foundation` | scales | offen | `c746ec589d0c60bfd2434bc7d9baa365f30bde2712c19fd56f3fcbfe68bae2eb` | `c746ec589d0c60bfd2434bc7d9baa365f30bde2712c19fd56f3fcbfe68bae2eb` | – |
| `scales.l2.minor.foundation.exercises` | scales | offen | `4297179b3b74a677b133227e46fa44d5c20f7107b85a94fa4dae0cdfcca66dca` | `4297179b3b74a677b133227e46fa44d5c20f7107b85a94fa4dae0cdfcca66dca` | – |
| `scales.l2.minor.practice` | scales | offen | `0bcd0eb8bb51cb834881dcd1ecdb91bd633799b9d658793836895f4079c4d95b` | `0bcd0eb8bb51cb834881dcd1ecdb91bd633799b9d658793836895f4079c4d95b` | – |
| `scales.l2.minor.practice.exercises` | scales | offen | `2b8d562662c7e4de75068a5c09564018012ff1483065b3df3815d056b98b9997` | `2b8d562662c7e4de75068a5c09564018012ff1483065b3df3815d056b98b9997` | – |
| `scales.level-2` | scales | offen | `9de23924a0f495b6a11c6bfa65c106c1b1a2d2d7bf5c03594e526dafe7b4b153` | `9de23924a0f495b6a11c6bfa65c106c1b1a2d2d7bf5c03594e526dafe7b4b153` | – |
