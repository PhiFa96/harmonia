# M5 K3 – Prüfwertdiff

Vergleich aller 1171 bisherigen Datensätze mit dem kumulativen Stand von A–C4 gegen `4eff36d`. Beide Stände wurden mit dem jeweiligen normalisierten Katalog und `createProtocol(…).subject(…)` berechnet.

Verglichen wurden 1172 Datensätze. Geänderte bestehende Prüfwerte **74**, neue Datensätze **1**, identische Prüfwerte **1097**. Jede geänderte oder neue Zeile steht auf Version 36 und `entwurf`. Das Freigabeprotokoll ist bytegleich.

| Datensatz | Version | SHA-256 vorher | SHA-256 nachher | Grund |
| --- | --- | --- | --- | --- |
| `aural.l1.pitch-intervals.article` | 11 → 36 | `df5e0e0acbfb2f15ae987e743c695d0d8c9156b665962fbc2c34108948c7c7fc` | `b9413f625e19ca457564883b80ce4642765a224c35b453c76e15d0b0bb0bd6aa` | A10 · `content.auralPitchStart.card2Body` |
| `aural.l1.pitch-intervals.card-lower` | 11 → 36 | `46270386dc0d9a138854c745e4ecb4fc4732faec9fa2dee51d61bd0d6e866c6f` | `339c362fb4705523ee70968ab8cfb0336246fdc3a4f65a8d706ed8d9fa870684` | A10 · `content.auralPitchStart.card2Body` |
| `aural.l1.pitch-intervals.direction` | 11 → 36 | `b60364c5bc23b6b50b10df9cb68e29aed23e7f70b4f700b978659716c783c666` | `866e770ef8c8b0ce2bc9aebe9271ccb496e8f206855f7081d60f38d34158487e` | Geänderte Quellen `aural.l1.pitch-intervals.card-lower` |
| `aural.l1.pitch-intervals.intervals` | 34 → 36 | `3ed1943b52883339f0a790ea1a1e66b77d7c113e8df09a81b04384bddaa35c07` | `a55ea931b60f68b1ad420cc0986d735ce432d12403aa004b089960bbbe0fdfea` | Geänderte Quellen `aural.l1.pitch-intervals.intervals.exercises` |
| `aural.l1.pitch-intervals.intervals.exercises` | 34 → 36 | `794426db67a48ef8bea5f64bb5af20d4d5965720e06564c52f26d5de1f5c7200` | `61d0b7da3cf923e5ea69c3672f64142d284828c03c84658514b024455e66f203` | A11 und B · Artikel der Singfrage und Hörstrategie |
| `aural.l1.pulse-rhythm.article` | 11 → 36 | `3d39a7b5f42cf32018a6f1c3c83a03d005e6537731d01cbfb80c6a1d2e85b678` | `4442a019f05e8f65ce954adb59fbe1ad39481969993b22e9c6dfb6489c54334c` | A10 · `content.auralRhythmStart.card1Body`, A10 · `content.auralRhythmStart.card2Body`, A10 · `content.auralRhythmStart.card8Body` |
| `aural.l1.pulse-rhythm.card-pulse-rhythm` | 11 → 36 | `53f570af579a8a95a1be015e30b2b324aac7a925db95e80e81a71bd3adcf335d` | `87ba6425be95485957a00b2fef5ab32d19ca3a14ebce1dcecc3390793be66798` | A10 · `content.auralRhythmStart.card2Body` |
| `aural.l1.pulse-rhythm.card-steady` | 11 → 36 | `29b3728165fffb918ba6805249657c8e075f2fee20c1cb36d3a2ebfbf40a08cd` | `12a02cc4feebe7a77dbef0390111c9d752ad6d3bddbf1c1a324174f3622ad3f2` | A10 · `content.auralRhythmStart.card1Body` |
| `aural.l1.pulse-rhythm.card-values` | 11 → 36 | `30d0ecf1c4519662420adac12eaf72fd426e820258a233a58485744df4a607d1` | `5fdd8b46878325ac34ff63860dd6f099369669dd16a8476826ec74655f017b8a` | A10 · `content.auralRhythmStart.card8Body` |
| `aural.l1.pulse-rhythm.choice` | 11 → 36 | `c0f81e1fe0e04a80ad01de1cf890998f079ae9684d82b5090f7ea054ff0e9160` | `e6dbd92f74bae5ea7327aa5c1457907732a92c92805246aeeb1390f6ba362149` | Geänderte Quellen `aural.l1.pulse-rhythm.card-values` |
| `aural.l1.pulse-rhythm.pulse` | 11 → 36 | `d3618830213af14434e5e721f108bffce1c5d66005541bda6846ef2270ef8527` | `1d86001bb452accd834e182b60176f028ee7c17eb1ff972763319e2a2ccd9f43` | Geänderte Quellen `aural.l1.pulse-rhythm.card-steady`, `aural.l1.pulse-rhythm.card-pulse-rhythm` |
| `aural.l2.triads.foundation` | 13 → 36 | `3f715fab6020f1982a3d7dce69b893c65f03edabcba186c9f4d3031c398c4ced` | `1bcf555fed6c9fab8a9f6f4f10efc504e82dba6b0d0b165ed6868a2d35eda861` | Geänderte Quellen `aural.l2.triads.foundation.exercises` |
| `aural.l2.triads.foundation.exercises` | 13 → 36 | `3e985809e5423f9e0a0534b79bf9009a2ff861fb8e399eec76d59076d854d4ba` | `78beb81170575c06c7471b0e3131b402c0453766ff0a2fd526c0cda100e25192` | B · Hörstrategie bei zwei Dreiklangsoptionen |
| `history.l1.overview.article` | 34 → 36 | `1c10c63268013a86e87635a3ea2e8b372085de217533df0a385d0c4f98297ad1` | `8c3ad1a1d42eedf7dbd75971a3e654cb87453f5b439a478691555714bc0d5ed7` | A9 · `content.historyOverviewStart.card1Body`, A7 · `content.historyOverviewStart.card5Body`, A9 · `content.historyOverviewStart.card6Body` |
| `history.l1.overview.card-forces` | 34 → 36 | `0432497cca5c68e481786b51e3d4d73442742de7d9bd3e17eeec0d05aa0063ea` | `b0ccc3010ea2cecb41e19253590e096beb7bbb56745e7fd469c4af7d24eca618` | A7 · `content.historyOverviewStart.card5Body` |
| `history.l1.overview.card-purpose` | 12 → 36 | `5ed8e8af4d1a00c6c33b5df1923c35b734826cf59265e7a3272493808d1e8f08` | `2b079eddff2bdb204ec84dbefe5b43f094c4ab8a5e450b89c9bd8e1a616c0d8b` | A9 · `content.historyOverviewStart.card6Body` |
| `history.l1.overview.card-sequence` | 11 → 36 | `ae34fe10071e9b147d945b1e86d4e1b0abbc0e429ef7467a0fd200186f2ec052` | `8d721589e0113a623aacc79db019ff8b96a784c3ec42d6106bfc419855e1d21f` | A9 · `content.historyOverviewStart.card1Body` |
| `history.l1.overview.genre` | 34 → 36 | `3566de2734405d75d8ca1f29d123ee8db7894ee187f135745b78385de1ccf969` | `bce246b46ce3ad4790ea6c2d3fe2d8c97100d3a5a2b4f9fe92f0d2c42a0326e5` | Geänderte Quellen `history.l1.overview.card-forces`, `history.l1.overview.card-purpose`, `history.l1.overview.genre.exercises` |
| `history.l1.overview.genre.exercises` | 11 → 36 | `039bc5884501afa72dcd3c4d0a255b33c7ae35e2f7831503e1e0f7ee58b8b854` | `b93bd329912df26f9e98f0bf58e3f78cb74859f0f8c97de71174cccc3398af05` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l1.overview.observation` | 34 → 36 | `f4d7da55ad612b57292b5da0f905c442fe5ac64eeaf1998ac040b2f9ca391029` | `746722bf4ff96328214f3a6879d32dff606a24d60bdc7493aa6804c3208c84d3` | Geänderte Quellen `history.l1.overview.observation.exercises` |
| `history.l1.overview.observation.exercises` | 34 → 36 | `5c59c7251b63cf2bc1dddfc21c1b656f25c2c70c87751231383c850e8ddac1df` | `3287e4bebe7df37aa8169ebcf934006b31317a7ccdb01ad84fa6afd06f5673fc` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l1.overview.periods` | 34 → 36 | `2739682840015fb14e48e304f1339ad1ad76dbc1b2773ed9624778258ec84ea8` | `31e2d426bfee3660961df56423a329ab9435c7148078a879e3931a6ca087a98a` | Geänderte Quellen `history.l1.overview.card-sequence`, `history.l1.overview.periods.exercises` |
| `history.l1.overview.periods.exercises` | 34 → 36 | `777fc2fd9562be5fffcbb0a12f01fb34510ffd80457d42a1d513bcbf02381742` | `69c706c0298bcbb43e1899b7ae66834570d42e8ac9bc246468e44add0e60b82e` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l1.sources.article` | 12 → 36 | `7fe220b1b1fd8d986ef92ccc020747b1e5945fda8084e83b30aab1b2340122c0` | `7e7cc3dc4715c826e068d89600556339cc2eb9e5c80ae03d442de4f6bd55972e` | A9 · `content.historySourcesStart.card2Body`, A5 · `content.historySourcesStart.card4Body`, A6 · `content.historySourcesStart.card5Title`, A8 · `content.historySourcesStart.card7Body` |
| `history.l1.sources.card-medium` | 11 → 36 | `be1b87c5983463f4e6c58a98ee96edbceecdcc83509b1d5e81c5dc98c5f54c65` | `f92cf279ad3698c214abda4fc19e692b2990743b80e647c4cca8f26cc9cf879c` | A9 · `content.historySourcesStart.card2Body` |
| `history.l1.sources.card-notation-source` | 11 → 36 | `f6da9bcda73acf0d35e4f0cc921b2100201af0cc848cf6a5a2615bfe0bdd4c67` | `9cea060f87de016ce16eb70e23de08c74b13830112915460825dd11a4f7120f6` | A5 · `content.historySourcesStart.card4Body` |
| `history.l1.sources.card-place` | 11 → 36 | `949fe990c9c57a85812a80407fd12f2d906e8243d69e46d7f11d51763f6e7de3` | `9b348e0d929e402605802563b1d4d0e0f942839916dd72c34743c6aca57fe8df` | A8 · `content.historySourcesStart.card7Body` |
| `history.l1.sources.card-recorded-source` | 11 → 36 | `2aa3f50ac52f4104f5aa7353dfee405d0df281fa082f0258cdfa72ddbbc42ad3` | `f8732976ac43f39e056f356bc0d09f96ddcd5925bde5df40237744354d9dcac3` | A6 · `content.historySourcesStart.card5Title` |
| `history.l1.sources.context` | 12 → 36 | `9eb29bf2095c6c36ca2e38189d24609da7e6fdf591cf01655130502c174dbb01` | `6e5f31163eef112970bc5d3a888bc3d1d0b95dad3f3c4acf223f0a8e8aba7268` | Geänderte Quellen `history.l1.sources.card-place`, `history.l1.sources.context.exercises` |
| `history.l1.sources.context.exercises` | 11 → 36 | `1dd8b0f9bde6a428c7c07e66a34edbaf9e9700c4eb4dfafeabe004fc444fbf8a` | `1b4f6abe2f540ad63b54924cf482bcf8cde90c33c61f47c28b668f259a7cdeeb` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l1.sources.documents` | 11 → 36 | `7280453258b1a33894e80c66f183b076d01a79171242291322ad25da92ad0035` | `83918af0a99824c984bb4063dc2b4015d3418a16fddad15ecd0eed8ee51b5141` | Geänderte Quellen `history.l1.sources.card-notation-source`, `history.l1.sources.card-recorded-source`, `history.l1.sources.documents.exercises` |
| `history.l1.sources.documents.exercises` | 11 → 36 | `d68b1db4589f5e496a3ee0b6230cfa0da9a162b7498f871a6ceea2fdcb18e3e8` | `e785ed88e7a08dbb17fd116e74dc0233e9b080cd8a5f56149ccb4995a199250a` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l1.sources.sound` | 11 → 36 | `aa24fd71179b8abf8a7401110325883a3c906e9570fd7826d12f633065e6c8e8` | `c10749c0b746a05c7559917d4c74ae8a8c7d6d52a333eaeee7b911c372bcf47b` | Geänderte Quellen `history.l1.sources.card-medium`, `history.l1.sources.sound.exercises` |
| `history.l1.sources.sound.exercises` | 11 → 36 | `051f95de2707d2c9d5278890f8d1a4b5055fe61be4ea4f35432a56aa10fc5be5` | `366c8b5f20d0cc6005c6f890a99d78592bcb491349105ac34cb39ca68a8c9a39` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l2.period-contexts.apply` | 13 → 36 | `a8d2075cf0b0c3ea6680bd89bab21535b4bcdcaa3a31d37ccb33fc0e3f2e9f61` | `5d4b1925b72843b7ab2343ef7a7e7aed6015077e6cf4bd5148a08c9e1955e624` | Geänderte Quellen `history.l2.period-contexts.apply.exercises` |
| `history.l2.period-contexts.apply.exercises` | 13 → 36 | `62d9679946b858669e1decbd0bfa319d42d2cbed4422a4594f47364c6c1d828b` | `a52992744dc8aa2ccbdacf5d92844a8d9537c0e4c2db95fe2ec5ffe93bc98b1c` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l2.period-contexts.foundation` | 13 → 36 | `499a700a215c224751502cbfcf8298ad3a3287e40ef5bae36db02f64a3797c01` | `4e4c7a4ea76bfb8d407b08da9c7bd42a078ab5881819306e36f9b33b99b06c8e` | Geänderte Quellen `history.l2.period-contexts.foundation.exercises` |
| `history.l2.period-contexts.foundation.exercises` | 13 → 36 | `cfe26ebbb0406dae12e7bfc34bb09b79fdcb979f8f2a35503010990cc33562d7` | `13f24b3c83b889d3083d3ff64bca93231b66259e62fa23d010b0f2fbb6fef434` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `history.l2.period-contexts.practice` | 34 → 36 | `9ed5f62644ec3671b805c476f45373f2dfac448da58848952aa83025f29fa513` | `b52fa494187019178d74575ad34012cdadc31017f835b721d02954ef118e737d` | Geänderte Quellen `history.l2.period-contexts.practice.exercises` |
| `history.l2.period-contexts.practice.exercises` | 13 → 36 | `55b04ac720be4368b1925ed0abee470403eff74773e1453af38fd02fe6d2197e` | `4ff08debfd8f0cc86287f8e8cd018523177537713fff4b961128f08a9301f811` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `intervals.l1.first-qualities.article` | 10 → 36 | `a0f3bc116034c4ebfc8991233c2ccb04f606d26e09d61f8f20270d29d9ac5a0c` | `892fc0c703632d3aaed644baccd26fa2d4bb14f9d6b1216f883e44ddc3f61eb2` | A2 · `content.firstQualityStart.majorBody` |
| `intervals.l1.first-qualities.card-major` | 10 → 36 | `e1cd277f2824a4cd3968dab8c0b23985f84b4cf2d4868a6bee65f63c8a7380ed` | `34919716c50008334efeca52c89ac2b3a2fdebda34cf6c546626ce054b1cc34f` | A2 · `content.firstQualityStart.majorBody` |
| `intervals.l1.first-qualities.perfect` | 34 → 36 | `1615ec75eee1ef048054a925f7f3bf4f3a1ad0131ba72f2b20ac890943a57f06` | `12ce3677715b8855099d5aa2fc1cb3a57bd0a08f0cac6f333738c00039023547` | Geänderte Quellen `intervals.l1.first-qualities.perfect.exercises` |
| `intervals.l1.first-qualities.perfect.exercises` | 34 → 36 | `c10561886d94ef1cdde256ff5f7f6fafcc81f194bb692cbcf97504339567e443` | `967c8b72d306a2fd90a9942054890670d1a14610ebf16d711fc93ee6c51350ff` | B · Strategie bei zwei Reinheitsoptionen |
| `intervals.l1.first-qualities.thirds` | 34 → 36 | `e17ea8ab318c4e42c7f2b05ce81195a1950cb4487a3bcb314fa423741de72d5b` | `92951ca70537e4e569b5b208117b4568ceb984631a522467c9c29f9ee73f8df0` | Geänderte Quellen `intervals.l1.first-qualities.card-major`, `intervals.l1.first-qualities.thirds.exercises` |
| `intervals.l1.first-qualities.thirds.exercises` | 34 → 36 | `b225848e062de37f12f35324de9abaaf5391869c57943e68d8a56438f7876f21` | `13a7abe50d3b1b8b2636e48396619c41212b69ea86c99d7fe42864c2d2b62339` | B · Tastenschritte bei zwei Qualitäts- und Halbtonoptionen |
| `intervals.l1.size.article` | 9 → 36 | `4de43aa0d8d5b7564fdbbdd59c259c7721dd1e2939ff98cf4d285829b85acb8b` | `b08c726c9be4a905f1e1e4f793221e382cad7e73804caaa8b21b470164e103a4` | A3 · `content.intervalSizeStart.downBody`, A4 · `content.intervalSizeStart.wholeStepCaption` |
| `intervals.l1.size.card-down` | 9 → 36 | `60e58f657ee3905835bbf125cc8a8244cf9aafb5535395780e15dfa66daa19a4` | `cdeb9bd98fc740e15d172e6432415fb7c338cd1f63da13434adc20f0db16934c` | A3 · `content.intervalSizeStart.downBody` |
| `intervals.l1.size.card-step` | 9 → 36 | `6d63f56454e870e872a789dd1f9825847622850f699e6ca1521b5ea053f2c3ed` | `835927583be77d41ab499bb0f9d88d3b958d13b3db3bb86afac7bfad4e51f939` | A4 · `content.intervalSizeStart.wholeStepCaption` |
| `intervals.l1.size.direction` | 9 → 36 | `bb6cbca33a54f70f6dafcf3bfff12a67292d761cc89721ed443d517fbd43aa99` | `32749304625c3c0ebe309e841b50b4b91b9483880f07428301884cd6c5d51653` | Geänderte Quellen `intervals.l1.size.card-down` |
| `intervals.l1.size.motion` | 34 → 36 | `a63e4814afbb75033d64f68bc3198d88aab79bb7d0833c0247fa03a97f029d3c` | `cf9e5a98dc414493020380fb87b8dfdce55d9cd90c40a363585d48d0adf3ecf5` | Geänderte Quellen `intervals.l1.size.card-step` |
| `notation.l1.keyboard.accidentals` | 4 → 36 | `75b4e838e93566d8147b86171858219298a8c67cf647533a098438da7c525acb` | `322a54ca9a9f38f8ab9707bc72ee97ee2a6e803652aa11a479f5b186990e6f51` | Geänderte Quellen `notation.l1.keyboard.accidentals.exercises` |
| `notation.l1.keyboard.accidentals.exercises` | 4 → 36 | `72f5f3664d03e119586a7e9956e2d3c9e21208845afb373bc0dead7c1ee85cfe` | `c5f4c85c5e3b06a8e8d0b6c7a488f16601799ee471bf97cf866ff38199b172fe` | C3 · zweite Note mit Auflösungszeichen |
| `notation.l1.keyboard.card-steps` | 4 → 36 | `0803cf104ce6aae134ed54828af97c4184d5262d0ddd217b397548ec5da54961` | `0173c8fda79b3a19a919687056b0332844e755143a17e4b8299bca2b673a4e91` | C2 · `content.keyboardStart.stepsBody` |
| `notation.l1.keyboard.steps` | 4 → 36 | `1a21669cc19d25703245b758eb82db822e98c24900df46be839bd598e0883999` | `2bf30c5fc2fbc6a0fb0b41a2cfc7c10ad1e2e2c2a18931a625e343a1212420fb` | Geänderte Quellen `notation.l1.keyboard.card-steps`, `notation.l1.keyboard.steps.exercises` |
| `notation.l1.keyboard.steps.exercises` | 4 → 36 | `5ee01436b7e943f10ddd1453d2897a36c70a747025ce07b29b657f4aba510677` | `f530342baad90db9f09372e4195eced90af1a4b9375aa44c2c1f7a4fea0f3ee7` | C2 · markierte Ausgangstaste und Schrittweite |
| `notation.l1.staff.positions` | 3 → 36 | `9b5b8672c6cb70a9001fc2c1b1ec8db3997b3bece1090088ddfbed32156dd41e` | `2a9f9b319ed708474a427c74964882cb2275df1e864646dec22ed524744156f5` | Geänderte Quellen `notation.l1.staff.positions.exercises` |
| `notation.l1.staff.positions.exercises` | 3 → 36 | `e269de166b7c30b43282b2a56f05761ee65bb66575b10246862cfaff4ccedc55` | `0440e1c6401f570c18eff9f16084b183ae4ff93fd23f310729f020963293d77a` | C1 · Linien und Zwischenräume |
| `rhythm.l1.pulse.card-strategy` | 6 → 36 | `bf5539dfa5d1e2e8ba2129bfb60e0d5e7c6c866a6233e47d353cdcc9598ff370` | `eda577cc1fb0f70fe3155daa8c42cbe787607322367620da144c7ef72ed09feb` | A10 · `content.pulseStart.strategyBody` |
| `rhythm.l1.pulse.groups` | 6 → 36 | `99cf60dfb19f7e265524ec67f6ee314da7dda440d67d1ad3199be0c750a12b3c` | `df9ea79ebd5d39276e954da1dd467f2742ef1569d9fb21b68b852b9288ac9778` | Geänderte Quellen `rhythm.l1.pulse.card-strategy` |
| `rhythm.l1.simple-meter.article` | 8 → 36 | `bcd379067ab170d6adbcac69a760f9af0e2b6648da49676d790b82ac6112dc2c` | `7adadd3fd5b4a375fc0cc6205953b1a3341fc6acde370520a2640a2f8e009a46` | A10 · `content.simpleMeterStart.completeTitle`, A1 · `content.simpleMeterStart.restsEighthCaption` |
| `rhythm.l1.simple-meter.card-complete` | 8 → 36 | `1ea109d38f8ddffb3855c1ec08ecd17a856885521647f5d3d2bf5ae1409ae5b2` | `2bf523657456ad0cb92ac0db022852f2aa508cf8dfb5a00ec3da42683c4579be` | A10 · `content.simpleMeterStart.completeTitle` |
| `rhythm.l1.simple-meter.card-rests` | 8 → 36 | `dce5ca62e4e51682ee6cb863c75a585ef2e508a91409b727532a915f3b0a8bda` | `74d282706f2ac531e2b2aa6db143907e6645ea0a21d4c8e338571ce0c2a7f783` | A1 · `content.simpleMeterStart.restsEighthCaption` |
| `rhythm.l1.simple-meter.count-in` | 34 → 36 | `7eeff2aac946e46736ca426b950ed0d78ca1abeb7e88e437e073f09328559aee` | `fe788a8eb0be9fbaab7cbc2567de4e9d8eaef5d3d85a360ce8ed983c14da85e7` | Geänderte Quellen `rhythm.l1.simple-meter.card-complete` |
| `rhythm.l1.simple-meter.read` | 34 → 36 | `a52925cd5e73bb4453efb8a372f9335ac85f4f6b1dcb59dfe8b22daca51ac894` | `a42edb85b2677049f0632501a1010e5d3f59da6ec654fe541cc4ebc477f9f618` | Geänderte Quellen `rhythm.l1.simple-meter.card-rests` |
| `rhythm.l1.values.article` | 34 → 36 | `c3ca24f8e1e105dbb1291a4756a90d639a6e3160d18c0f8b749b6b6b93c680ed` | `bf3c25d2198782cd1c1e9b83780fc3b63a6f36401de24eb9e4598e114b4a4213` | A10 · `content.valuesStart.shortBody`, C4 · neues Wiederholungsbeispiel und Lerntext |
| `rhythm.l1.values.card-repeat` | neu → 36 | — | `fd23ae1b3d18d9769d93045024352ffd0922072ab3f954faba6de9b14ca64e63` | C4 · neues Wiederholungsbeispiel und Lerntext |
| `rhythm.l1.values.card-short` | 7 → 36 | `56748fb98656ed6d70340756ff69f560e5078e5aa6de12328371499765ba6476` | `59b9a7c9ffbe998bd45354f776d43a5cd7dd0cab30d22c1c756702ed95b58285` | A10 · `content.valuesStart.shortBody` |
| `rhythm.l1.values.fill` | 7 → 36 | `613135845fb031fd2bd9e666258149d54ff1ccae9990d8a33c8fe656298a016e` | `8ad943ad49dce9a144aedbeaf9bc939ce62faf5cb2f314e3c894825b6eb68455` | Geänderte Quellen `rhythm.l1.values.card-repeat`, `rhythm.l1.values.fill.exercises` |
| `rhythm.l1.values.fill.exercises` | 7 → 36 | `0a68463a281dd5749966bfe93265d401f9a042ab2ce66b17cde34cf11abe5e15` | `9f1c0e1d4c54308c4daee35ff61181f874bd58f76dfdee90dab1af463add737e` | C4 · vier gezeichnete Taktstriche und Eingrenzung |
| `rhythm.l1.values.notes` | 34 → 36 | `3a8cae43b4a127f22b293089179711381e6cf631f613e1fb6a8d2d126be39ad6` | `f93e108a6b7181cb2ab53da775ae942b7ab3fe92c5a93c7c13aeec6377dbd070` | Geänderte Quellen `rhythm.l1.values.card-short` |
| `world.l5.context.lesson2` | 31 → 36 | `023312295beba32a030975d9a91cd0eccc4d84bad86466f6a806d29450ee74f8` | `b372712d1814b38ebb09ede4b578df548f0c5a282e18065f26056754c7b44899` | Geänderte Quellen `world.l5.context.lesson2.exercises` |
| `world.l5.context.lesson2.exercises` | 31 → 36 | `f583a9d623e212295d8e950fc569069dc65e1028f76f0aa947251b544913631c` | `56c840ab1cc8d9190ccd4515e03a2de09c78c5fc76edea775adf777bb13fa4d5` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |
| `world.l5.context.lesson3` | 31 → 36 | `ae6373c56212e020a799b9cefbf857463e78ac8fab3bcf1f2290fbf5dedbe2f8` | `a0e2e35bd5f26385fe7fa64216d56cffc57b367a3aff112e4560a17a8eb73415` | Geänderte Quellen `world.l5.context.lesson3.exercises` |
| `world.l5.context.lesson3.exercises` | 31 → 36 | `8327f376377c46eb2a6d705129c7dcee620a1318e4c1248dd23f8f2435f1bab4` | `76fa2cc33bb2974855544ca089d6e979d939ff3f290cbd1f3d3771ed25953c05` | A9 · Großschreibung der englischen Geschichtsbegriffe in Antworten und Rückmeldung |

## C4 gegenüber dem K3-Arbeitsbranch

Diese vier Zeilen unterscheiden die beiden Arbeitsbranches. Die Lektionsversion 36 und der feste Planschlüssel von `rhythm.l1.values.fill` sind auf beiden Branches gleich. Den kumulativen Stand von Version 36 gemeinsam ausliefern. Testdurchgänge von `rhythm.l1.values.fill`, die bereits auf dem Zwischenbranch mit Version 36 begonnen wurden, vor der C4-Prüfung neu starten.

| Datensatz | SHA-256 A–C3 | SHA-256 A–C4 |
| --- | --- | --- |
| `rhythm.l1.values.article` | `60275afdd9d0e711a7dd0151b8522c59d5cda46cdfbfd4311e83ec610c6a5c66` | `bf3c25d2198782cd1c1e9b83780fc3b63a6f36401de24eb9e4598e114b4a4213` |
| `rhythm.l1.values.card-repeat` | neu | `fd23ae1b3d18d9769d93045024352ffd0922072ab3f954faba6de9b14ca64e63` |
| `rhythm.l1.values.fill` | `09b2764c70e0eccfd808bbf30154254d99495166e4df30d96ba1799db25735bb` | `8ad943ad49dce9a144aedbeaf9bc939ce62faf5cb2f314e3c894825b6eb68455` |
| `rhythm.l1.values.fill.exercises` | `5ec8cc223a3bf6a5aa3c3a61775505d0abd26370390e9aa90813af156c68a4d9` | `9f1c0e1d4c54308c4daee35ff61181f874bd58f76dfdee90dab1af463add737e` |

## Feste Mischpläne und laufende Lektionen

66 von 195 Planschlüsseln ändern sich. 69 Lektionen importieren Stufe-1-Fragen. Die Tabelle erfasst sämtliche dieser Importe sowie alle weiteren geänderten Planschlüssel. Mehrfachimporte derselben Quelle werden einmal aufgeführt. Die Versionspaare beziehen sich auf die Quellen im festen Ablauf. Die Auswahl der Wiederholungsplätze bleibt erhalten.

Ein aktiver Durchgang wird neu begonnen, wenn Lektionsversion oder gespeicherter Planschlüssel vom aktuellen Ablauf abweichen. Bei adaptiven Plänen gilt der Abgleich der gespeicherten Quellversionen.

| Lektion | Eigene Version | Importierte Stufe-1-Quellen | Weitere geänderte Importquellen | Planschlüssel |
| --- | --- | --- | --- | --- |
| `acoustics.l4.tuning.lesson1` | 17 | `intervals.l1.first-qualities.perfect` 34 → 36, `intervals.l1.first-qualities.thirds` 34 → 36, `intervals.l1.first-qualities.distance` 10, `intervals.l1.size.numbers` 9 | — | geändert |
| `acoustics.l4.tuning.lesson2` | 17 | `intervals.l1.first-qualities.perfect` 34 → 36, `intervals.l1.first-qualities.thirds` 34 → 36, `intervals.l1.first-qualities.distance` 10 | — | geändert |
| `aural.l1.pitch-intervals.direction` | 11 → 36 | — | — | geändert |
| `aural.l1.pitch-intervals.intervals` | 34 → 36 | `aural.l1.pitch-intervals.melodies` 11, `aural.l1.pitch-intervals.direction` 11 → 36, `intervals.l1.first-qualities.perfect` 34 → 36 | — | geändert |
| `aural.l1.pitch-intervals.melodies` | 11 | `aural.l1.pitch-intervals.direction` 11 → 36 | — | geändert |
| `aural.l1.pulse-rhythm.choice` | 11 → 36 | `aural.l1.pulse-rhythm.compare` 11, `aural.l1.pulse-rhythm.pulse` 11 → 36, `rhythm.l1.simple-meter.meter` 34 | — | geändert |
| `aural.l1.pulse-rhythm.compare` | 11 | `aural.l1.pulse-rhythm.pulse` 11 → 36 | — | geändert |
| `aural.l1.pulse-rhythm.pulse` | 11 → 36 | — | — | geändert |
| `aural.l2.melody.apply` | 14 | `aural.l1.pitch-intervals.intervals` 34 → 36 | — | geändert |
| `aural.l2.melody.foundation` | 34 | `aural.l1.pitch-intervals.intervals` 34 → 36, `aural.l1.pitch-intervals.direction` 11 → 36, `intervals.l1.first-qualities.perfect` 34 → 36, `intervals.l1.first-qualities.thirds` 34 → 36, `intervals.l1.first-qualities.distance` 10 | — | geändert |
| `aural.l2.melody.practice` | 13 | `aural.l1.pitch-intervals.melodies` 11, `aural.l1.pitch-intervals.direction` 11 → 36 | — | geändert |
| `aural.l2.rhythm-detail.foundation` | 35 | `aural.l1.pulse-rhythm.choice` 11 → 36, `aural.l1.pulse-rhythm.compare` 11, `aural.l1.pulse-rhythm.pulse` 11 → 36 | — | geändert |
| `aural.l2.rhythm-detail.practice` | 35 | `aural.l1.pulse-rhythm.pulse` 11 → 36 | — | geändert |
| `aural.l2.triads.apply` | 13 | — | `aural.l2.triads.foundation` 13 → 36 | geändert |
| `aural.l2.triads.foundation` | 13 → 36 | `aural.l1.pitch-intervals.melodies` 11, `aural.l1.pitch-intervals.direction` 11 → 36 | — | geändert |
| `aural.l2.triads.practice` | 13 | `aural.l1.pitch-intervals.intervals` 34 → 36, `aural.l1.pitch-intervals.melodies` 11 | `aural.l2.triads.foundation` 13 → 36 | geändert |
| `forms.l3.designs.lesson1` | 16 | `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.rests` 34 | — | identisch |
| `forms.l3.designs.lesson2` | 34 | `rhythm.l1.simple-meter.meter` 34 | — | identisch |
| `forms.l3.phrases.lesson1` | 16 | `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.rests` 34, `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `forms.l3.phrases.lesson2` | 16 | `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.rests` 34, `rhythm.l1.values.notes` 34 → 36 | — | geändert |
| `forms.l3.phrases.lesson3` | 16 | `rhythm.l1.simple-meter.meter` 34 | — | identisch |
| `history.l1.overview.genre` | 34 → 36 | `history.l1.overview.periods` 34 → 36, `history.l1.sources.context` 12 → 36, `history.l1.sources.documents` 11 → 36 | — | geändert |
| `history.l1.overview.observation` | 34 → 36 | `history.l1.overview.genre` 34 → 36, `history.l1.overview.periods` 34 → 36, `history.l1.sources.context` 12 → 36 | — | geändert |
| `history.l1.overview.periods` | 34 → 36 | `history.l1.sources.context` 12 → 36, `history.l1.sources.documents` 11 → 36, `history.l1.sources.sound` 11 → 36 | — | geändert |
| `history.l1.sources.context` | 12 → 36 | `history.l1.sources.documents` 11 → 36, `history.l1.sources.sound` 11 → 36 | — | geändert |
| `history.l1.sources.documents` | 11 → 36 | `history.l1.sources.sound` 11 → 36 | — | geändert |
| `history.l1.sources.sound` | 11 → 36 | — | — | geändert |
| `history.l2.jazz-pop-sources.apply` | 13 | `history.l1.sources.context` 12 → 36 | — | geändert |
| `history.l2.jazz-pop-sources.foundation` | 13 | `history.l1.sources.context` 12 → 36, `history.l1.sources.documents` 11 → 36, `history.l1.sources.sound` 11 → 36 | — | geändert |
| `history.l2.jazz-pop-sources.practice` | 34 | `history.l1.sources.context` 12 → 36, `history.l1.sources.documents` 11 → 36 | — | geändert |
| `history.l2.period-contexts.apply` | 13 → 36 | `history.l1.overview.genre` 34 → 36 | `history.l2.period-contexts.practice` 34 → 36, `history.l2.period-contexts.foundation` 13 → 36 | geändert |
| `history.l2.period-contexts.foundation` | 13 → 36 | `history.l1.overview.genre` 34 → 36, `history.l1.overview.periods` 34 → 36, `history.l1.sources.context` 12 → 36 | — | geändert |
| `history.l2.period-contexts.practice` | 34 → 36 | `history.l1.overview.genre` 34 → 36, `history.l1.overview.periods` 34 → 36, `history.l1.sources.context` 12 → 36 | `history.l2.period-contexts.foundation` 13 → 36 | geändert |
| `history.l3.methods.lesson1` | 16 | — | `history.l2.period-contexts.apply` 13 → 36, `history.l2.period-contexts.practice` 34 → 36 | geändert |
| `history.l3.methods.lesson2` | 16 | — | `history.l2.period-contexts.apply` 13 → 36 | geändert |
| `instruments.l3.families.lesson1` | 16 | `history.l1.sources.sound` 11 → 36 | — | geändert |
| `instruments.l3.families.lesson2` | 16 | `history.l1.sources.sound` 11 → 36 | — | geändert |
| `instruments.l3.families.lesson3` | 16 | `history.l1.sources.sound` 11 → 36 | — | geändert |
| `intervals.l1.first-qualities.distance` | 10 | `notation.l1.keyboard.steps` 4 → 36, `notation.l1.keyboard.keys` 4, `notation.l1.staff.reading` 3 | — | geändert |
| `intervals.l1.first-qualities.perfect` | 34 → 36 | `intervals.l1.first-qualities.thirds` 34 → 36, `intervals.l1.first-qualities.distance` 10, `intervals.l1.size.numbers` 9 | — | geändert |
| `intervals.l1.first-qualities.thirds` | 34 → 36 | `intervals.l1.first-qualities.distance` 10, `intervals.l1.size.numbers` 9, `notation.l1.keyboard.steps` 4 → 36, `notation.l1.keyboard.keys` 4 | — | geändert |
| `intervals.l1.size.direction` | 9 → 36 | `intervals.l1.size.numbers` 9, `notation.l1.staff.reading` 3, `notation.l1.staff.positions` 3 → 36 | — | geändert |
| `intervals.l1.size.motion` | 34 → 36 | `intervals.l1.size.direction` 9 → 36, `intervals.l1.size.numbers` 9, `notation.l1.staff.reading` 3 | — | geändert |
| `intervals.l1.size.numbers` | 9 | `notation.l1.staff.reading` 3, `notation.l1.staff.positions` 3 → 36, `notation.l1.staff.anchor` 3 | — | geändert |
| `intervals.l2.inversion.foundation` | 34 | `intervals.l1.first-qualities.perfect` 34 → 36, `intervals.l1.first-qualities.thirds` 34 → 36, `intervals.l1.first-qualities.distance` 10, `intervals.l1.size.numbers` 9 | — | geändert |
| `intervals.l2.qualities-build.foundation` | 34 | `intervals.l1.first-qualities.perfect` 34 → 36, `intervals.l1.first-qualities.thirds` 34 → 36, `intervals.l1.first-qualities.distance` 10, `intervals.l1.size.numbers` 9, `notation.l1.keyboard.accidentals` 4 → 36 | — | geändert |
| `intervals.l2.qualities-build.practice` | 34 | `intervals.l1.first-qualities.perfect` 34 → 36 | — | geändert |
| `notation.l1.keyboard.accidentals` | 4 → 36 | `notation.l1.keyboard.steps` 4 → 36, `notation.l1.keyboard.keys` 4, `notation.l1.staff.reading` 3 | — | geändert |
| `notation.l1.keyboard.steps` | 4 → 36 | `notation.l1.keyboard.keys` 4 | — | geändert |
| `notation.l1.register.ledger` | 5 | `notation.l1.register.octaves` 6, `notation.l1.staff.reading` 3, `notation.l1.staff.positions` 3 → 36 | — | geändert |
| `notation.l1.register.match` | 6 | `notation.l1.register.ledger` 5, `notation.l1.register.octaves` 6, `notation.l1.keyboard.keys` 4 | — | identisch |
| `notation.l1.register.octaves` | 6 | `notation.l1.staff.reading` 3, `notation.l1.staff.positions` 3 → 36, `notation.l1.staff.anchor` 3 | — | geändert |
| `notation.l1.staff.positions` | 3 → 36 | `notation.l1.staff.anchor` 3 | — | geändert |
| `notation.l1.staff.reading` | 3 | `notation.l1.staff.positions` 3 → 36, `notation.l1.staff.anchor` 3 | — | geändert |
| `notation.l2.clefs-registers.bass` | 35 | `notation.l1.register.ledger` 5, `notation.l1.register.octaves` 6, `notation.l1.staff.reading` 3 | — | identisch |
| `notation.l2.clefs-registers.grand` | 35 | `notation.l1.register.match` 6, `notation.l1.register.ledger` 5, `notation.l1.register.octaves` 6 | — | identisch |
| `notation.l2.clefs-registers.names` | 35 | `notation.l1.register.octaves` 6 | — | identisch |
| `notation.l2.spelling.foundation` | 34 | `rhythm.l1.values.fill` 7 → 36, `rhythm.l1.values.rests` 34, `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34, `notation.l1.register.octaves` 6 | — | geändert |
| `notation.l2.spelling.practice` | 35 | `notation.l1.keyboard.accidentals` 4 → 36, `notation.l1.keyboard.steps` 4 → 36, `notation.l1.keyboard.keys` 4 | — | geändert |
| `rhythm.l1.pulse.groups` | 6 → 36 | `rhythm.l1.pulse.tempo` 34, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l1.pulse.tempo` | 34 | `rhythm.l1.pulse.steady` 34 | — | identisch |
| `rhythm.l1.simple-meter.count-in` | 34 → 36 | `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.fill` 7 → 36, `rhythm.l1.values.rests` 34 | — | geändert |
| `rhythm.l1.simple-meter.meter` | 34 | `rhythm.l1.values.rests` 34, `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l1.simple-meter.read` | 34 → 36 | `rhythm.l1.simple-meter.count-in` 34 → 36, `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.fill` 7 → 36 | — | geändert |
| `rhythm.l1.values.fill` | 7 → 36 | `rhythm.l1.values.rests` 34, `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l1.values.notes` | 34 → 36 | `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l1.values.rests` | 34 | `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l2.dotted-tied.apply` | 35 | `rhythm.l1.simple-meter.meter` 34 | — | identisch |
| `rhythm.l2.dotted-tied.foundation` | 35 | `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l2.dotted-tied.practice` | 35 | `rhythm.l1.values.notes` 34 → 36, `rhythm.l1.pulse.steady` 34 | — | geändert |
| `rhythm.l2.subdivision.foundation` | 35 | `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.rests` 34, `rhythm.l1.values.notes` 34 → 36 | — | geändert |
| `rhythm.l2.subdivision.practice` | 35 | `rhythm.l1.simple-meter.meter` 34, `rhythm.l1.values.rests` 34 | — | identisch |
| `scales.l2.key-reading.lesson` | 28 | `notation.l1.register.octaves` 6, `notation.l1.keyboard.accidentals` 4 → 36, `notation.l1.keyboard.steps` 4 → 36, `notation.l1.keyboard.keys` 4 | — | geändert |
| `scales.l2.major.foundation` | 34 | `intervals.l1.size.numbers` 9, `notation.l1.keyboard.steps` 4 → 36, `notation.l1.keyboard.keys` 4, `notation.l1.staff.reading` 3 | — | geändert |
| `scales.l2.major.practice` | 13 | `intervals.l1.size.numbers` 9 | — | identisch |
| `world.l5.context.lesson2` | 31 → 36 | — | — | geändert |
| `world.l5.context.lesson3` | 31 → 36 | — | `world.l5.context.lesson2` 31 → 36 | geändert |
