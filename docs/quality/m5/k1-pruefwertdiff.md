# M5-K1 – Prüfwertdiff

Vergleich von `main@b19e161b17ba7726989a1235e79d5bad2149f8e3` (Katalog 33) mit dem Arbeitsbranch `codex/m5-k1-stufe-1-korrekturen` (Katalog 34). Für beide Stände wurden die 1.171 Prüfwerte mit `createProtocol(…).subject(…)` aus `tools/content-review/protocol.mjs` im jeweiligen Worktree erzeugt. Die vollständigen SHA-256-Werte stehen unten.

**175 geändert, 996 gleich.** Eigener Inhalt umfasst aufgelöste Titel, Texte oder den Fähigkeitsgraphen. Vorlage umfasst gemeinsam genutzte, aufgelöste Aufgaben- und Feedbacktexte. Abhängigkeit bezeichnet eine geänderte Einführungskarte oder Übungsquelle der Lektion. Die 48 rein über die Screenreader-Vorlage betroffenen Übungssätze erhalten eigene Versionen, da das aktuelle Prüfverfahren die Notationsbeschreibung nicht direkt abbildet. Ihre Lektionsquellen sind entsprechend versioniert.

**Hinweis nach Integration (Claude Code, 04.12.2026):** Die Prüfwerte in dieser Tabelle stammen aus dem Prüfwertschema 1 auf `main@b19e161`. M5-V2 (#185) bindet zusätzlich die anwendbaren Prüfbereiche und verwendet Schema 2. Nach der Zusammenführung ändern sich deshalb alle 1.171 Prüfwerte, auch die 996 hier als gleich geführten. Für erneute Urteile gelten nur die aktuellen Prüfwerte aus einer neu erzeugten Prüfmappe. Die Tabelle grenzt weiterhin ab, welche 175 Datensätze sich inhaltlich geändert haben.

Claude braucht für diese Datensätze neue Urteile, falls alte Urteile auf die Prüfsumme der Basis gebunden waren. Zuordnung, Regressionen und Prüfgrenzen stehen in der [PR-Beschreibung](k1-pr-beschreibung.md).

| Katalogart | Datensatz | Version | Grund | Prüfwert vorher | Prüfwert nachher |
| --- | --- | ---: | --- | --- | --- |
| areas | `area.intervals` | 2 → 34 | Eigener Inhalt · `curriculum.areas.intervals` | `01ee5625614872fa86bc54a1cd66daf54386a0197d50a399f395a72736bb6af3` | `a44e480e4e790eab81be6f685e36188e6796e03c420601e262405a42524cc33d` |
| areas | `area.scales` | 2 → 34 | Eigener Inhalt · `curriculum.areas.scales` | `5c05313fc47ed4c5a0df4c80852eee85b9288b1ea1a500f9ce2a9e210d20f98e` | `4c9bb1c65932fd4898c5e61a13d63d125c00641d99861c6b2641174671f2b362` |
| units | `scales.l2.key-reading` | 28 → 34 | Eigener Inhalt · `signatureReading.unitTitle` | `fdbf17ff5200a045b2e92f73f29e6f02b3895800e02548035d4b932342d38243` | `8d7dcf5b3eb8d5a02068483381cd45342c8e9cd678d02b356e33c47d83e17b16` |
| units | `scales.l2.keys` | 2 → 34 | Eigener Inhalt · `curriculum.units.scaleKeys` | `3f5dfe99996cb4437a70bf9d7c39ad453e97ac53ddb0ccfb7a9d8aba12ed293a` | `f07f41fb9db9e0edf466e7e5b0eb0e1db2628756ea90d2411c4f558ab5164cbb` |
| skills | `aural.third-fourth-fifth` | 2 → 34 | Eigener Inhalt · E zwei direkte Voraussetzungen für Hörintervalle | `0b684d6f5588586a4345d2eaf4482bd9040e473a17b609cabc32b7a1ae8d6062` | `b9ac9e88433ea66b5603ad6d1c4864792d2551ff8640e26a0d58c9830887223a` |
| skills | `key.signature-read-treble` | 28 → 34 | Eigener Inhalt · `signatureReading.skillTitle` | `70edd1e28bf6c9bfaba314b4cfded74533d29e5faefb4892a8c6305a4088c559` | `1d1baeec05e95588030f485507b38cb3c9349a7c99b92a1c2ee32fa9bbde89d3` |
| exerciseSets | `fundament.reading-and-listening.exercises` | 1 → 34 | Vorlage · A1 Hör- und visuelle Auswahl, B1 englischer Artikel | `89cb65b8e3f7a7fd432e15b46c6b58ebdd88e4b047af0b45f44c6e406dfd0de2` | `8638d2426c122f293772abbeb6f1f243c207d60431935af91917ba1a1bfedc7c` |
| exerciseSets | `rhythm.l1.simple-meter.meter.exercises` | 8 → 34 | Vorlage · A2 Taktart-Hinweis, B2 Flexion im Tipp-Hinweis | `743446434bd358b3497745673324247c99451cae34fea0b4ec7e0bcbbca2a7dd` | `fd6561a7b945e4eece88f8db10e4774e04f5447483f8677fa92efc6e312e1b32` |
| exerciseSets | `rhythm.l1.simple-meter.count-in.exercises` | 8 → 34 | Vorlage · A2 Taktart-Hinweis, B2 Flexion im Tipp-Hinweis | `365aaf662859b24fb1ce064018c08f1d267ed8b7af24c790bb411eb9e990d2d7` | `c688a1c9c66511d3932d1569d6c436d5c45fa83a307c796ef16dcf63ec6cf0dd` |
| exerciseSets | `rhythm.l1.simple-meter.read.exercises` | 8 → 34 | Vorlage · A2 Taktart-Hinweis, B2 Flexion im Tipp-Hinweis | `26e72d44c6b3a9abdcf8a2dc4ee3d7888fb48ee03948d4b00a84779bedfd3cfb` | `6b06207063e3dc2e5d2d52240c6fcfade59c76f37f59c4dd713e288bdafa664a` |
| exerciseSets | `intervals.l1.size.motion.exercises` | 9 → 34 | Vorlage · C Großschreibung der Bewegungsoptionen | `7600a5fdc5e43e1a5c8ae49a66e27da11cb084e98e4919bfe255728e500b5556` | `2fb7a9ed2294c5b4b783bacfff0207671eb9ffb6870eb55c8e20d242bb7306f7` |
| exerciseSets | `intervals.l1.first-qualities.thirds.exercises` | 10 → 34 | Vorlage · A1 visuelle Qualitätsfrage | `95a423efd44e2b575c105637a8b18e50a430379554d9175e7c3f2b1ed712cdec` | `fd7f2c51f4024825400195741eda0644a7365b48530b522e9199edf8282e3e6e` |
| exerciseSets | `intervals.l1.first-qualities.perfect.exercises` | 10 → 34 | Vorlage · A1 visuelle Qualitätsfrage | `40ccf5a2036a753816f9d41c6a91c5bf6c39233e6e13166dc8d7f7622fb58c81` | `a0ae7e9c7d3939865de714d761f788af653dc94383e8a49dbf7a9b62002cf0b0` |
| exerciseSets | `aural.l1.pitch-intervals.intervals.exercises` | 14 → 34 | Vorlage · A1 Hörintervall-Hinweis, B1 englischer Artikel | `d41fb94ece114a9fecfe73030c0e82f07b4665ca458d7f9af30f9629c7dd82ee` | `2a42f313bb2cb9fea72fd252f294398b21c7e4a0e8ef20c6f4229fee043b5543` |
| exerciseSets | `history.l1.overview.periods.exercises` | 11 → 34 | Vorlage · B3 ORDER-Richtungswendung für Epochen | `9020dd29249ec869ab6415b1f66f4c1797a11a9b57bd67b27213fe412b782fff` | `84dc4a48e5cc48bba5dcc33c18b646563e86833fbb84e6cc63223369b001187a` |
| exerciseSets | `history.l1.overview.observation.exercises` | 11 → 34 | Vorlage · B4 Zitat der Klangbeobachtung | `1ac10d9263c2878ada6897d3d4322bd21b49efcfc4341d2de788aedd2b1c5ecb` | `3bd47a3197b32f322d89740292897d29d217214d56ea44a7ac7d83ce2f088dd4` |
| exerciseSets | `notation.l2.spelling.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `ed38aae05ebbdf82ff7e7ffaec8a89d1d7c8bb45f9cbde0ee375190b0ebb3795` | `05561b0e021fbada515d8f12b99385553b2536ea634b93f8626bdeaf1524e3cf` |
| exerciseSets | `notation.l2.spelling.practice.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `5bb743ad68269c33b9df11bf7eea1d0e86ac7a8738fb4244355a194d75040c3a` | `3c71a816495e82481c01391a7bdd31c0ae69647f81799aa067c2c23c55817bfc` |
| exerciseSets | `rhythm.l2.dotted-tied.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `fc22c4ba6d5da7cccc7bd49e725ae708344727480112a78ef158224f41a6bc11` | `313ddec43518acbbcb2a383e5a2df8a301734aaba0f916ff9acfda56e42415fb` |
| exerciseSets | `rhythm.l2.dotted-tied.practice.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `cfdf2e5078597824ab038b663f26debdf892ace7cfcd62f27c527aa1ec65a9c5` | `cc4791a5d889e4966905d75ca8355f9af077c582cc578e024a73371d32afb5e5` |
| exerciseSets | `rhythm.l2.dotted-tied.apply.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `bb818eeac6422efab91fc84f85696470712d3c233a7e621f578fd4efa3b4b02c` | `72097a178452b0b31577ab839fe9da8d9783395985ac1182e8f0ab8988c9ff64` |
| exerciseSets | `rhythm.l2.subdivision.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `f5d3dc0a6d8507073abbdf54258596d40b0611b5375c55c5a2aff6ea073202bb` | `66933308ca73d43f406b8e9b13dc14ab99618cce0bcb57849ace7a7f5234cec7` |
| exerciseSets | `rhythm.l2.subdivision.practice.exercises` | 13 → 34 | Vorlage · A2 eindeutig verräterische Gruppierung 3/4 gegen 6/8 | `4747c483df3529840888dd9fc24293942cb4808aade9f0e55b338540d09ad2d8` | `a090ac827587866623f1acc66d4f854bb7e7c71f652e5639c38d61dba0c06854` |
| exerciseSets | `rhythm.l2.subdivision.apply.exercises` | 13 → 34 | Vorlage · B2 Flexion im Tipp-Hinweis | `304fc4709116d86f9bc15f386116e19a88b7789381a6698854a9e01831c056df` | `268512845aba1b6a4d90d1aae6794f371a0d2040805fcd8b2ad14ff9570587aa` |
| exerciseSets | `intervals.l2.qualities-build.foundation.exercises` | 13 → 34 | Vorlage · A1 visuelle Auswahl, B1 englischer Artikel | `5f5347fe945d220bb2b21e13255c122f8306d6b1515010d0e6961f121d8966b8` | `6d24c70bf4abed3f8242782ba7adc6396365a70d5c3864a1bcc56f371bbb256e` |
| exerciseSets | `intervals.l2.qualities-build.practice.exercises` | 13 → 34 | Vorlage · B1 englischer Artikel in der Intervall-Erklärung | `deaf7af24bf17cd07154971f4f7e8f5cb5760fd2d6bdee71059d8aabb15b5b1d` | `6934341e5bef514e524fbdb15d0e27b22c87f6e0531056a9d84dbc2c311c8938` |
| exerciseSets | `intervals.l2.qualities-build.apply.exercises` | 13 → 34 | Vorlage · A1 visuelle Auswahl, B1 englischer Artikel | `ca53e779f0b7a1d73bed9d635100bdac34776586d56e360fad20baaf9f0e4b62` | `5eacef81c1bdf6a76dc2aca746080a25d3e4e8d5173de1af253409bde0c657d1` |
| exerciseSets | `intervals.l2.inversion.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `c8aa33ba8f1dd3f1b7d508006d30068c09e564ff4060379c4c702e540cf03f07` | `a3e6a88324b6962b859e94de777dd1c9af01298ceaa7397a74a2f56ba6c05b56` |
| exerciseSets | `intervals.l2.inversion.practice.exercises` | 13 → 34 | Vorlage · B1 englischer Artikel in der Intervall-Erklärung | `d80ea0e9dcb463cbdde63523831c428bbfebe2de4abe2ced424b9cb1efa5a601` | `188d6c00c72f88aa2a75ea82d5e8085633e9082acd1248eed65c77a829f332a4` |
| exerciseSets | `intervals.l2.inversion.apply.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `b116d18dcc032b1ba8eee8f26e2419ea84a489cf57533b4bb1516a198705ee90` | `a50c7131a0cbcb00b480ccccd547a8b0f4fc1822b70a6997bb5730ffea3ca93d` |
| exerciseSets | `scales.l2.major.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `9c52b4e56a2a7cbec9bb103340dbc070a76903da09a70606339b9a585c7e884a` | `7512b65dbc103d6f94485400957269108a81f9ca31c1913c28b4d0d2155cdfb6` |
| exerciseSets | `scales.l2.major.apply.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `5f94ec60d0c337476562f6b88f831c1a6aa400f437fe289100a6d2f253c045e2` | `1a7279281b58d34b2f542541193d62b440529f18bd81dbe3c9f17dd1b38bceac` |
| exerciseSets | `chords.l2.qualities.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `1ac0af50d0d0f161baafecd38c3c5b0f64ed7a49addcb357f47bbce0fee3ec7e` | `1e1aa81c5c8c29c70066dd60c5a3f7c12d1a49fd0cd38c58468f765bad90e0d2` |
| exerciseSets | `chords.l2.inversions.foundation.exercises` | 13 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `21e1ecb8b91605904da5cc06dfe805e69c471c9b6d55b04c0bd3333917f34731` | `db5155c9e949a730ef884d3ea225d18dfb7dff0fdb8fb33c4623f256c5b78fd7` |
| exerciseSets | `aural.l2.melody.foundation.exercises` | 14 → 34 | Vorlage · A1 Hörintervall-Hinweis, B1 englischer Artikel | `ee0e13e7b8e5eb59797934e31efe2914e676afbcfc7b9c0de85c8ebc4b5a36d7` | `b76b37fee35cd71781eaa131cca5f72f5a8d17cc538b50a4f71988d16f53ef6f` |
| exerciseSets | `forms.l3.designs.lesson2.exercises` | 16 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `931ee1949239798678ad1a78ea78ee4172856bbcf0a4809e174bf9e785b0964b` | `01e54482b41f1066f31c8ceb51089e58ab2118cd77d99afc285084ecb8caf413` |
| exerciseSets | `forms.l3.designs.lesson3.exercises` | 16 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `30354408f7b4d088175fe51835af704eddd947406f7af273476ea6c3193515c3` | `fac579c2af7222e41f51523f10c207b9101f349c616d4f4ef8b1e130ee79219f` |
| exerciseSets | `instruments.l3.scores.lesson2.exercises` | 16 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `2dd564a59fff94f8e717b77c3057416630810285a5a8aa9c7a5d0f30c53a3945` | `a8d199789a3d14ced482ad96d775dae8205a9b4ba5f31935a49cd9e6fb687600` |
| exerciseSets | `instruments.l3.scores.lesson3.exercises` | 16 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `516cc92c3ac90c7973381458b3014691ede19f964da5632dada6c2a607892db0` | `f28e7d8706f3d20b3d2f12e534ec58e4e293bfceb5c12f18f7de3a844f9011f1` |
| exerciseSets | `notation.l4.multivoice.lesson1.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `42f1c821c9c59e01109fac8d3ee65e10b88aed179027189cd2be79c852b08065` | `8245d84c0c4f6db1d8df41db1d2ab670503b8b485344f6d5c210284842c3bc50` |
| exerciseSets | `notation.l4.multivoice.lesson2.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `96afbdaa0bfff1c7e7e965676abe6cc1a6129956e11544d4f59c06fdd026dc6d` | `8ec8328f9754af73aeff85206afd5b945ef7b7b16931510ac612fc0da1f7e9ad` |
| exerciseSets | `notation.l4.multivoice.lesson3.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `16e08f913848aeeaf1232bbfe65c2a8d650fec0f8ad523897fe183c1387ddf48` | `5ce818336be586de8149ce59897c2c5a4d706667b6c084391f14998a53ffd9b6` |
| exerciseSets | `satz.l4.voice-leading.lesson1.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `7a50beaf1bce472352ce7b1e85a471fa6880c9b5b5b0ddbe14a1997354c8421a` | `044a05e07fe578ef6055c1c23d99260b4771f93aceb40b1ba43dc8c2ef117dc6` |
| exerciseSets | `satz.l4.voice-leading.lesson2.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `28900bbcec15779e4dd5996ab0d1a178070b4f7ed171d025fc9969c7fca0bd80` | `8072022bca0872e62c5db399a633354cdc852c1eb46c7e52e160c82333d2df4e` |
| exerciseSets | `satz.l4.voice-leading.lesson3.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `2831e7ab1cfbeb8569a26cd7074191abfcf46dd94515512ec8ec299368c4a49a` | `2464c6c2c376ad27dc21e995c1d46d44a6eda53d2c38108361d5cac5926eac8c` |
| exerciseSets | `satz.l4.figured-bass.lesson1.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `97c5afb34e6f531e72034a8c47fc6cf42ba7c660ce967353f2459c65508f8b20` | `7f68a291812620ab37be0cced51d8394a2734197c68792b4d0f142d29f2540d6` |
| exerciseSets | `satz.l4.figured-bass.lesson2.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `0fc106ed80db9a1a3b334bb6aca144234076a039c5405be65d84913501956ba4` | `c3846c98f7effd6c830a42f9ccd288c05af63186d840c851b2e59912f564d297` |
| exerciseSets | `satz.l4.figured-bass.lesson3.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `d3ef20a8e206c022085f403006b5d5b467a4ac4616cddb04062e6556ae594808` | `afb7d8e5f85578298ff4e2800f70df1c4a104ba689f6b472fa080ac044f572bb` |
| exerciseSets | `instruments.l4.orchestration.lesson2.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `55cda665883e2af288f9cd821a3163a456bae8f907590480ae64ed969421a5ff` | `27c16407d5b185dca86de75e817d56c79813a2ba25bb1960719809129c4ddece` |
| exerciseSets | `instruments.l4.orchestration.lesson3.exercises` | 17 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `9c65d28df76441c127419d3fb28eb644378238cfca0e7b5f6b906a34f0939966` | `47e912ab2bcd8b77bda7d907c9d402d9bf11952d237e4b82d543a84266ae1253` |
| exerciseSets | `aural.l4.preparation.lesson1.exercises` | 16 → 34 | Vorlage · A1 Hörintervall-Hinweis, B1 englischer Artikel | `f65ddbd10e50e2d7d60c5a7bbe6f34b9c15cbe1f3ad31cb1bd3fd2de36f3a0f4` | `3f637ced454e3ab92e12ca71749bdd9be46d2380b22ad9765124e264022f192b` |
| exerciseSets | `counterpoint.l5.species.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `e1afa0c0450c98d6eb24860ac716f439077a192c4516ce7b53d1165eda0314b2` | `d44e0aaca90ee0b1480ff4e6850e16528d7e621d690b0c6446822aa0a63eeebd` |
| exerciseSets | `counterpoint.l5.species.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `8f0ab59051d26a5a9801308fdc5e0706a8913dd0f057decd9a85bf9f7ac7f00b` | `9b0f366813233474e1e4a66e186cd045822ce0f58bc44e5cda11b4c4dd68bc20` |
| exerciseSets | `counterpoint.l5.species.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `69a57458ff88231d107ad2261c7723ca17a797f79aee19fea43f86bedaeb6635` | `d0cef080f597a2413a2977e6d54bfc35b355502137fd407f7207b56b97ea4d66` |
| exerciseSets | `counterpoint.l5.imitation.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `3d5b93d2a1fa05ab24743f4fb2c21bb3c2d4bb15d32154559de2eb556c820de5` | `6fd193d7b33e6fc43b894dcfdcb1e0561abe23a59dd7add73ca64295ffbbabd3` |
| exerciseSets | `counterpoint.l5.imitation.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `cdc86f1589da8bfd987099941896148d0e7adb8a4ba838d0881ebb15ab1c53bb` | `bc188d8385eb71ad08a9b926c7faecda29881ea4cca9a2b0b4f0657bd11bca83` |
| exerciseSets | `counterpoint.l5.imitation.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `ab4329750106d8d8c7e74d8593944d67289cfc93b0d8ab8c35bdfc88175616fa` | `a36d2844b7fa63065f8c39a84eae1a162fb41946a5a7bd9cbdf47247a8fcb278` |
| exerciseSets | `forms.l5.structure.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `f6c1648638f343cefabbe0b133b1392c7febcf99f578ac9f43260d20462d8f50` | `609676d72ee533bdcad5599da990ae6a2e638cb38066665e56f6186a1be86e72` |
| exerciseSets | `forms.l5.structure.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `5cd8eaccff00330535031b485a5939af1130d988d89eadc275441cb657a1478f` | `95ba76e227b376a60903cfd323c6b676eca7f1d9b32943e2deb076810935cb69` |
| exerciseSets | `forms.l5.structure.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `7ac9f095b6842843a63d5b263b99cab49339180f7926233f20443f598968b195` | `6aad2d9328898321dc8e1e75b89b6aad16ff1592ecd3bf8eee5928047480c5b3` |
| exerciseSets | `analysis.l5.methods.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `c0d3ad701ac1c8dc2bddd06375aa701b854c32a01666bbc8342dcf50a94a4fb8` | `255b58916e9cb076fdbb588a7bd733ecb5067284b9ae34f79149aba91d0639d4` |
| exerciseSets | `analysis.l5.methods.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `c3f3dde0365d14ceed09c87e89a95714bff934be1fbb52499c02ff5338183589` | `dacd355880d43e59a2f73266c759520fccf84bf3f691ca1b2f137248b81582d0` |
| exerciseSets | `analysis.l5.methods.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `c82e5505840afeac9a32e0f120039432bc6e18a705d4dc7bf1d5005de753e07c` | `c3a6e71159d866c831a07354dee5dabd4cfe261b63267a7a3db760ffe68810f9` |
| exerciseSets | `contemporary.l5.serial.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `ca159c299f8762ffac5069d32283a257cc21764844603692079d59cb842d2227` | `cdb681de9caa4dc2719b10a63140e0d83e45fab5169328d1c67f3c19ccfb9ea7` |
| exerciseSets | `contemporary.l5.serial.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `7f13bc9f5b86523c0940b1d87f9d4eb63e2f6d5802f66a41466a40a11c2b8391` | `0e7febfcf7d094ad3ba36319ef30eb367879e8e4ba241ebf12056c72b70ac0ac` |
| exerciseSets | `contemporary.l5.serial.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `eb25c1adc6ccbdd2d34bb023235ce3f525143c52b368a468439856feb1c2e7ec` | `e52c2f70e29ac9ab3f55fb90d6953329edacf250579d705e53d7c92fc1aec0ff` |
| exerciseSets | `contemporary.l5.sets.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `1e2ef2aa7151617cf041ef8400839ac2569e182a529b7d523d7c8e507867072c` | `c2f122a927ed4432176a840111a100c47b8a964176c3f8401580921db9b8f735` |
| exerciseSets | `contemporary.l5.sets.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `bb54057c8b307073f664d6c626a4673ef78b4baaf9089491b857071a3e08eb63` | `f8ad3aea1008d911e82e91f657c10ef69958c110586499a204c9137326068e8c` |
| exerciseSets | `contemporary.l5.sets.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `9b270b7cfc21566fa3c5a5b6301a75b4e507634c054e12f8689078c5fd4c6d22` | `7fcae563d4931cc9d59995cde9f796d4e7706daa8d0ce14f96295e209035ea6f` |
| exerciseSets | `contemporary.l5.process.lesson1.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `cb2fcc32f3dd631669209767dc1488ec3167c307ea702928c7ba932baa375ed7` | `1df5950ba45de26da91be0d4b9265fa16beefcca01604a35d0bacd6b796ddf87` |
| exerciseSets | `contemporary.l5.process.lesson2.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `761b28b075d23e901650bf5a586a50472f95074a0663180178dd955a6d03898f` | `83a97927b031c59a1759bf1cda5dacc804f9d6db0068c2c6bd883dfa5f0cb0e4` |
| exerciseSets | `contemporary.l5.process.lesson3.exercises` | 31 → 34 | Vorlage · F3 Schlüsselname in der Screenreader-Notationsbeschreibung | `4ebdfcb84d02fc4d79d7e53e2d657de07ee2d845de61a72a574dac882d60c015` | `0c57ef2a6e84dd75088be7ef89f7e625e7eca5d4ca69a6c81f3e7895c96535be` |
| knowledgeCards | `rhythm.l1.pulse.card-rhythm` | 6 → 34 | Eigener Inhalt · `pulseStart.rhythmBody` | `8d9dc2181ece446602242ae936ad61bb4ce8802c8eb8af92636cdd853361b339` | `b2ca386f7ba15d607b4f27d6d71ccc60665d009eae8ae46f6a954a9de0574764` |
| knowledgeCards | `rhythm.l1.pulse.card-tempo` | 6 → 34 | Eigener Inhalt · `pulseStart.tempoBody` | `eae411f6bac694c10fa2908ddb38ce926f54fa628bdbe463a3de244ba1187dec` | `635a153241cf1b2dc14899726c19b26c4c6b7695917769888e6d2e5927646a34` |
| knowledgeCards | `rhythm.l1.values.card-shapes` | 7 → 34 | Eigener Inhalt · `valuesStart.shapesBody` | `92bea0c0089a7ac97c9a0f9e969a314a89301ebb6cf1d287d029f64e01afdfcc` | `a93b416f87d8591447d69c8bb0fd490cec41d848a39124c7f4ad5c8efe13a7b9` |
| knowledgeCards | `rhythm.l1.values.card-long-rests` | 7 → 34 | Eigener Inhalt · `valuesStart.longRestsBody` | `41b390605b69ecc67ff20e0f97fff598863af48f28f794e296e86c6dec17b424` | `a5ae57fa0ae800b7d99029278b7285c319b8924f72df3558a67d04a63f969f51` |
| knowledgeCards | `rhythm.l1.values.card-short-rests` | 7 → 34 | Eigener Inhalt · `valuesStart.shortRestsCaption` | `162434c63e8ce0f1e63deb7c3baed6bddb91e79cba284234344dcb15c32bdb9e` | `3159d7e3e7a7b2ce44e8cec722cfa4aa5ff2fa282103c252773ec2d8f16b2308` |
| knowledgeCards | `history.l1.overview.card-coexistence` | 11 → 34 | Eigener Inhalt · `historyOverviewStart.card3Title` | `79e76f32f45d4f1cbf0d956eed05b1cbd775e37fd6e6d986b142dcbd7d15af78` | `5acc112e7aa4d9ce588c9d454994c40f359e22566502eac1a571726384029be4` |
| knowledgeCards | `history.l1.overview.card-forces` | 11 → 34 | Eigener Inhalt · `historyOverviewStart.card5Body` | `074cbf19bd51886207517934c2fb88dd6e2a25115f74085abfd2356cef1269f6` | `6d9bd1dc783b1a8277c36780a6df9fef233c206a4921681cdb40272daec46b9b` |
| knowledgeCards | `history.l1.overview.card-evidence` | 12 → 34 | Eigener Inhalt · `historyOverviewStart.card8Body` | `a6c32fd08787167dfd62b2c1697606a72f85d9ebb77eadcf5a2ce6e0a727577f` | `73c46b7b5e1710a11b8320edab26526544865ed8a7947605bf2f9c8a4ac07727` |
| knowledgeCards | `notation.l2.clefs-registers.card-middle` | 12 → 34 | Eigener Inhalt · `clefsStart.middleTitle` | `a58fe6dc15923ccee366b2d49139bddb95ff7979935e8f56747f2abec7660f4d` | `b86053f973bb57373041c8af7bee0ed3829a1c2a4869e1fcf68d6f8b1eacde13` |
| knowledgeCards | `scales.l2.keys.card-flats` | 13 → 34 | Eigener Inhalt · `levelTwoKeys.flatsTitle` | `406bb546a684467f54a653c3f90d1302c49763b0fec011f094f967ec935e31b5` | `605e1675ff41bc5c691733d2b5ab5035ae6cbf54994fed0710bc7f111019c5db` |
| knowledgeCards | `scales.l2.keys.card-relative` | 13 → 34 | Eigener Inhalt · `levelTwoKeys.relativeBody` | `d9c4dc77677c55e18e1a3cfb76451c900a030929009f7a8243ab782ebd6c62c6` | `350e90e03c225b0f47ec8a4eb950017a71959c12e970a60957f1b958a711d9f4` |
| knowledgeCards | `history.l2.period-contexts.card-baroque` | 13 → 34 | Eigener Inhalt · `levelTwoPeriodContexts.baroqueBody` | `ac07487991b7c2b4c0a0b3c265c1177ba42794366ed9f754e2ff29261abec1f3` | `da4e759470c36c114c26a25d0a4c1922bb829478d007a5182e6ea073fec7b4a0` |
| knowledgeCards | `history.l2.jazz-pop-sources.card-distribution` | 13 → 34 | Eigener Inhalt · `levelTwoJazzPopSources.distributionBody` | `718864c858add5cad74ea2025b81df2e38a39544924b712de203572088c3aa06` | `3477602bac468831447effe07242bfd37b30a0426cb6c6e4f4234b9955930be6` |
| knowledgeCards | `jazzpop.l4.voicings.card-twofiveone` | 17 → 34 | Eigener Inhalt · `levelFour.units.jazzVoicings.twoFiveOneTitle` | `d25e6515edad81b8fbf5a5e7df5910654d9c00db559993699d273ec619917b2c` | `4522d57e7658b2c1e0373cbd620c3a07dd9c58be6faa1fb524ce21e1ea732aff` |
| knowledgeArticles | `notation.l1.staff.article` | 3 → 34 | Eigener Inhalt · `notationStart.namesArticle` | `1ab1ff3bd4eb88321ebd28c18b894b455f7c9b99d102ff0cebd65ad6c6652f9e` | `85e3c61e65ad63ea1854c8128bef9c862c1cb54e8c02dd46079b14381ea06207` |
| knowledgeArticles | `notation.l1.register.article` | 5 → 34 | Eigener Inhalt · `registerStart.articleTitle` | `6b68ed7acda375f9d0e597bec4ed8f6040fa1ee0acb43e573a908472a43be792` | `3f80460ad1fde26926e858a8b0b40af61fdb459fe9d49c8c7eb7a83b7c58c177` |
| knowledgeArticles | `rhythm.l1.pulse.article` | 6 → 34 | Eigener Inhalt · `pulseStart.articleTitle`, `pulseStart.rhythmArticle`, `pulseStart.tempoArticle` | `2c64f05e6518ba9dfa9562b73454ecdc1f1d9733fd4db677fa3178150d714bc8` | `dd31bfb4d21bfb73daa99a7c21703da8622a45b6a73d3792a890b58e72e7d9fd` |
| knowledgeArticles | `rhythm.l1.values.article` | 7 → 34 | Eigener Inhalt · `valuesStart.longRestsBody`, `valuesStart.shapesBody`, `valuesStart.shortRestsCaption` | `294806d78edbab13d0d017819791d1d17c551589ec04e93704a9e8d3148f8b8f` | `354c4e3861345542a3dbb6aa8f1414d5477d83aadb9e0ab08c79bc2a1f0136a3` |
| knowledgeArticles | `history.l1.overview.article` | 12 → 34 | Eigener Inhalt · `historyOverviewStart.card3Title`, `historyOverviewStart.card5Body`, `historyOverviewStart.card8Body` | `c6639b77d9c7d08a308fcbd2eb801c1c89cec4552399e988633f9e10c48e3fc9` | `9631353ce27b0bff1535a55b25921f5076c30a555fbd5b6c36f8301d367b276b` |
| knowledgeArticles | `notation.l2.clefs-registers.article` | 12 → 34 | Eigener Inhalt · `clefsStart.middleTitle` | `92cb651cc251c7b1335f64b935538e70fd9000c6fa0877dcf48b959094c6439a` | `a835777b4860cadab545dd26b0ade6a327a1624b5ab73a6b6b779a8c4a4f25bb` |
| knowledgeArticles | `scales.l2.keys.article` | 13 → 34 | Eigener Inhalt · `levelTwoKeys.flatsTitle`, `levelTwoKeys.relativeBody` | `3a332a2011c70c871396894bc4013a9e4a8e24f77e6a0c68fd7b08faad274f9b` | `0db907b9252007d308eb11fc0a93318a8546a49e0e95117a84992e7a984b0faa` |
| knowledgeArticles | `history.l2.period-contexts.article` | 30 → 34 | Eigener Inhalt · `levelTwoPeriodContexts.baroqueBody` | `1591441573fe7eb14f56271bfc85c369fd20551ffb1f3024715f7e0bb9a53113` | `83cfb525042f0113cf517201be8bfcad6907d6795f62782da8fa1aae26eb38e7` |
| knowledgeArticles | `history.l2.jazz-pop-sources.article` | 13 → 34 | Eigener Inhalt · `levelTwoJazzPopSources.distributionBody` | `02ef21c62c1dfdd2c639b726227c65fc816867948ee79f13acdb4004a96f3b77` | `d03242de3530b002b824f4e2f2bf572f73a7153a6357e62b1052ab2bccb36090` |
| knowledgeArticles | `jazzpop.l4.voicings.article` | 17 → 34 | Eigener Inhalt · `levelFour.units.jazzVoicings.twoFiveOneTitle` | `82f6009802487fcc456e25919ff74d0278246222236d8c5a2411bb7c9c856fc9` | `efa183c3af2dba2df40bbaab48d7f7da2ed61be0047912b83f9f546ae7513da1` |
| lessons | `fundament.reading-and-listening.1` | 1 → 34 | Vorlage · A1 Hör- und visuelle Auswahl, B1 englischer Artikel | `e68c031ff63b0041d1d159513af7073b8fbff91965f9e4d4ceaaebcb47fd77b4` | `29e0e4b248aaa87500568a248cfedff1465cd74d25e8dfa2ce354aca30e57c5e` |
| lessons | `rhythm.l1.pulse.steady` | 6 → 34 | Abhängigkeit · `rhythm.l1.pulse.card-rhythm` | `328f9c95d91a08563c34401635a0565432fdb358669456b8c10fd4e69c9ff7a9` | `1128aca661c20c84d9516cb6b495f07c95a9f838ff05068e401925f15e3b752c` |
| lessons | `rhythm.l1.pulse.tempo` | 6 → 34 | Abhängigkeit · `rhythm.l1.pulse.card-tempo` | `72547ef83248e1c42b3af2e10dbe195b9b39741e75c7c839185fbc37b5e5728f` | `45e40a1ab3df495e8bd305ad3acb97d21510af966d8aa7e6f9d6152a7df32eb1` |
| lessons | `rhythm.l1.values.notes` | 7 → 34 | Abhängigkeit · `rhythm.l1.values.card-shapes` | `3af14b6db3c806d2d6ab390428fe24d7f339f245c0f1136d992dc6ffaddcb9c9` | `ddb05076920d5cc7d7c99db2237d9ea4f185fe639b813ee6359b2cfd5e391a30` |
| lessons | `rhythm.l1.values.rests` | 7 → 34 | Abhängigkeit · `rhythm.l1.values.card-long-rests`, `rhythm.l1.values.card-short-rests` | `47759483a01fb59be98f578e2e0b388d308a170e3640cc084a43cd8525709de9` | `03cf2c9e24f291b585c4fda513da8f9196dcacae35e9bdef638dedbeceaabcf0` |
| lessons | `rhythm.l1.simple-meter.meter` | 8 → 34 | Vorlage · A2 Taktart-Hinweis, B2 Flexion im Tipp-Hinweis | `d7a779d0f88ae8ccf425fc60dd31b56b6463bbbee213ef46d86341617f34f3b7` | `87f55536593013e7bb092d41b413464e4d1a647ffe756ac8d67724afb49bb933` |
| lessons | `rhythm.l1.simple-meter.count-in` | 8 → 34 | Vorlage · A2 Taktart-Hinweis, B2 Flexion im Tipp-Hinweis | `05046ad2c69c6a0146ff5ab0119ba195e3f8d0e02d52715cf4b2f095fb8ae69f` | `dc915fbe19f1a1ed72ddc2badd46057f681f83877c7fffe13e66e276a08b7d81` |
| lessons | `rhythm.l1.simple-meter.read` | 8 → 34 | Vorlage · A2 Taktart-Hinweis, B2 Flexion im Tipp-Hinweis | `770d5db4cd9fe4f9a3d73ea86f4ce02ff7d21e902a7b4d9ee27a97e6a9c8e103` | `2bd76f6de778a3e46f2f891f44fec0f656c2e378b617b479636ad945f8ec4144` |
| lessons | `intervals.l1.size.motion` | 9 → 34 | Vorlage · C Großschreibung der Bewegungsoptionen | `25cdcc8d607e78b1c762fc7f84ccce7820b75a8c72ac9a18b374824f75bc9897` | `7a772e378abfa4f50e36f19ec6b0f1e0b0bc6bf8f724ef4867940063072edb4f` |
| lessons | `intervals.l1.first-qualities.thirds` | 10 → 34 | Vorlage · A1 visuelle Qualitätsfrage | `15f3e542ec0a78996d916749a178fae2ee4900525b3817320e3df2484c3e32c1` | `7f33931d4e2e9c7510a2b411f4e8fd127910f287709ce8f2e7d27c0ca7fc224e` |
| lessons | `intervals.l1.first-qualities.perfect` | 10 → 34 | Vorlage · A1 visuelle Qualitätsfrage | `2e26f5518df7fb62eb496511b0f4e4dfa11d36a71e6ccab53230d409c45a92b7` | `da4bd29ac7b806fccfe92d93f67ceadab731703f80a02f954e62ac5267346885` |
| lessons | `aural.l1.pitch-intervals.intervals` | 14 → 34 | Vorlage · A1 Hörintervall-Hinweis, B1 englischer Artikel | `28300032f91ecadfdfd6042d50d69f27739115df728479cb4c685b43a1826373` | `d24ef896a65ec2c08fe41dfcab27e81c0de390c81d6c352b7d1c3249a1d043c9` |
| lessons | `history.l1.overview.periods` | 11 → 34 | Vorlage · B3 ORDER-Richtungswendung für Epochen | `58758f2e42e5d7ed55986ccddfcdc6365aafbbbc2822a562c05215597ae1e415` | `0c97d064e968d43cd87e27828909016f6ca6ed965bf5e97afadfeb671a339523` |
| lessons | `history.l1.overview.genre` | 12 → 34 | Abhängigkeit · `history.l1.overview.card-forces` | `802d20bbff10772487d58ae1fb80920cadd5c7fd0b5affa12095657697efb694` | `261065c2cf57bb7c99c32e947631318a90223d176efd25dd523eba34a9212882` |
| lessons | `history.l1.overview.observation` | 12 → 34 | Vorlage · B4 Zitat der Klangbeobachtung | `b13fde7489f6c5b51ee23c88491e239ad9e34455306ef6ac1e59e7eedcb855aa` | `03fea033f935fe72fcb285ff3f99c1470b9abc715f3e549db584f8f940b0e363` |
| lessons | `notation.l2.clefs-registers.bass` | 12 → 34 | Abhängigkeit · `notation.l2.clefs-registers.card-middle` | `6a6a682aeb993de7971c70c0f6193cea2076243b852908167c02f5ce89c19fdc` | `49540abc6ebe72a49721cfe71b8b6fb031215fe41790c45034555d3d12f9acee` |
| lessons | `notation.l2.spelling.foundation` | 13 → 34 | Abhängigkeit · `notation.l2.spelling.foundation.exercises` | `dd0470a29b1d0a250cca94f1e912a2f0b9528b7087ea6cde866d68c5b1965349` | `17977acef31af1340eb25af76912215c7505fcdf9854fee468adf26a9794cda4` |
| lessons | `notation.l2.spelling.practice` | 13 → 34 | Abhängigkeit · `notation.l2.spelling.practice.exercises` | `e38518b58e77060312c53998865216367846e817049674e25121e52635615606` | `b1474761dfb1f06320f345ebc3096378804789a351b33f23b7d5d0dddf63d59c` |
| lessons | `rhythm.l2.dotted-tied.foundation` | 13 → 34 | Abhängigkeit · `rhythm.l2.dotted-tied.foundation.exercises` | `996855b163cf9d39e7fe6b08cd5d3842264315a6a2a7f8ed5340a56d281c06eb` | `41a1ae83c41a6361c873ed4169d721fd8a4cb348df30a629465c09e627c30c84` |
| lessons | `rhythm.l2.dotted-tied.practice` | 13 → 34 | Abhängigkeit · `rhythm.l2.dotted-tied.practice.exercises` | `52b810fffd65e1580bb6af66563b12e386c995a23d14789864be19ee2379a111` | `862933eaf57d64a7e494152ea07054ca696c12f5bd4db6a230f3e4caaf668f53` |
| lessons | `rhythm.l2.dotted-tied.apply` | 13 → 34 | Abhängigkeit · `rhythm.l2.dotted-tied.apply.exercises` | `34e423e391c2222e950b5efb0c962959e099ceff594e79b3a0e00cd0d851e087` | `40de344bd29c1789c698f202f7612bd4bbbf04bfc0eb0872f594e3c14d8a1a46` |
| lessons | `rhythm.l2.subdivision.foundation` | 13 → 34 | Abhängigkeit · `rhythm.l2.subdivision.foundation.exercises` | `0ccc88c84e5f15fe85f50c9551792156317f1b60ee5d796a26b838124ad09f69` | `a69d878512082aedb49653bd60ee9448e5589180aa7299c92373ccedf3f6de8e` |
| lessons | `rhythm.l2.subdivision.practice` | 13 → 34 | Vorlage · A2 eindeutig verräterische Gruppierung 3/4 gegen 6/8 | `becadfa083a5b18804191fc7b9c40511c2f20384fd4836e3492e0117116f8734` | `31ecc9bd98e4e732be2dd40916a8d259309c923856ae02d1004a200fe8e1846b` |
| lessons | `rhythm.l2.subdivision.apply` | 13 → 34 | Vorlage · B2 Flexion im Tipp-Hinweis | `3db7a54c862db26e4bbecf30355fb70341869b62b8b728a079f284768aeef79a` | `3742e27a73bc90c48d2f46350e320aa18179a9b25a119b968eb654009934a834` |
| lessons | `intervals.l2.qualities-build.foundation` | 13 → 34 | Vorlage · A1 visuelle Auswahl, B1 englischer Artikel | `0060fc92e4b253b8134e552ffa48416b5ed0b3dde8983e0e78ec63f60ac980a1` | `2229c29eb111e9f0804a1ea90ae0cefeccaac58f7cd6be9380396bf915cedbfc` |
| lessons | `intervals.l2.qualities-build.practice` | 13 → 34 | Vorlage · B1 englischer Artikel in der Intervall-Erklärung | `cf82399525e21d2bb64c8a29e80c6a12a1e8460dd09a0ea34da06dd62649f068` | `428d4b4a848281ecbb2315d50c26cacc40fe7e10da6b9f99dabc9a4bb88aae62` |
| lessons | `intervals.l2.qualities-build.apply` | 13 → 34 | Vorlage · A1 visuelle Auswahl, B1 englischer Artikel | `35f9d7e412307da9af25ef46888dc302b90f94028f203ed5e2fad9911cb2d399` | `c55a137a60ec9f7517668b1e3352ef8eb976cb15b5d8dbf1d0d2d8f75a26e0bc` |
| lessons | `intervals.l2.inversion.foundation` | 13 → 34 | Abhängigkeit · `intervals.l2.inversion.foundation.exercises` | `b94fe226360285161247aedb65f375e96a88a25a8fcef9b16c970a118d9c2935` | `c618b50c55ac6a43a9461c4ce30839877d34825078f3bb509ada666f7771cdf0` |
| lessons | `intervals.l2.inversion.practice` | 13 → 34 | Vorlage · B1 englischer Artikel in der Intervall-Erklärung | `339a2955639ef91317e5a05c1a05493a29092cd2e80751154cb7fbdec8d6031a` | `431d9e7b171e0703ffa8747f15f5c2ff7d7f84f62eef96d2dca85db7d5797c45` |
| lessons | `intervals.l2.inversion.apply` | 13 → 34 | Abhängigkeit · `intervals.l2.inversion.apply.exercises` | `22827a710c5b343821e02af11719f2f4ed439e109f7381b5807eccefddf4c5eb` | `ce1bef7c03adf1e11ed85350c4de29190fb420eacfd63c67532925d717c0c2aa` |
| lessons | `scales.l2.major.foundation` | 13 → 34 | Abhängigkeit · `scales.l2.major.foundation.exercises` | `70964fe5ebb5fca51965c74101e2b3e2fb146d6e051e090c9ddd11497588b876` | `5cc47d0f47ffaf937f2c928ec981312e602c33312373ac5eee997e723a4717e0` |
| lessons | `scales.l2.major.apply` | 13 → 34 | Abhängigkeit · `scales.l2.major.apply.exercises` | `576a37746514e7c9c737fa3698b0894504e82c47da9fea2571800b603b1dfdbe` | `54193675981e018efbff50b3df86134535776368890f2260a07470cc15ca2522` |
| lessons | `scales.l2.keys.foundation` | 13 → 34 | Abhängigkeit · `scales.l2.keys.card-flats` | `68d4ae2cf600105783f135cc48026378e0613c5d55b22f919b487dded7549ef2` | `a1bd603343fb73cacdf2a260e17e40dfa82eb8786caf7fc274a61d51c258536d` |
| lessons | `scales.l2.keys.apply` | 13 → 34 | Abhängigkeit · `scales.l2.keys.card-relative` | `9c50c29e6954d4921569b9a48219f0432f6e943a7e6ab4b0f53c85d28d35d7a7` | `00ca6c694921528b9ee6fbecf537460173fdf8f21d1982d671178dc534c94fbd` |
| lessons | `chords.l2.qualities.foundation` | 13 → 34 | Abhängigkeit · `chords.l2.qualities.foundation.exercises` | `97c1edb105366c4f7e253f65644c83481ba773412854dee011092d985eeb64a5` | `56d9eed7d76105020891dc4782e5cff4c97dca9fa180bd9b1e1a9942b9402188` |
| lessons | `chords.l2.inversions.foundation` | 13 → 34 | Abhängigkeit · `chords.l2.inversions.foundation.exercises` | `59be1b190ec905a948bbc70f98c2cda13d7cd9259eaf86846195561096f7f12f` | `220fe754522ff51aff32e1d9ad1f3a503bfbed42c91e2e43781e6cbf22b7364a` |
| lessons | `aural.l2.melody.foundation` | 14 → 34 | Vorlage · A1 Hörintervall-Hinweis, B1 englischer Artikel | `2460b4935d9d4d3b85e9949283465d1958f7e6053b38e3d28a900ea60707a5d2` | `cf75d86f0e9ff2a045105fabeb3fccb08e78e592f5be6ae0a3d03f89fbc3b1bd` |
| lessons | `history.l2.period-contexts.practice` | 13 → 34 | Abhängigkeit · `history.l2.period-contexts.card-baroque` | `0028040a1f2e89383920e4309ebc6064dd73419d54787aa86b6f6a571478dbe4` | `103b9d46458705557b717256ed62d9ba0dd6931dea34da63e35708c5ef2cc334` |
| lessons | `history.l2.jazz-pop-sources.practice` | 13 → 34 | Abhängigkeit · `history.l2.jazz-pop-sources.card-distribution` | `ed92e8708ecb88467c5a08388126d5b130378825ac4422ee5f116fb2b56624df` | `cf661d37adb66175508fc8747cee4dfd1f9931545b99f47052a912cc0c05145f` |
| lessons | `forms.l3.designs.lesson2` | 16 → 34 | Abhängigkeit · `forms.l3.designs.lesson2.exercises` | `5df88a0c660a31f6ecde38d6d1d32fdbb0a832ba20a856566aca1042bab58c8a` | `776b443a4f3783390e61672f5ce0b7ea59f597aea5f9596b1c114aff73f32b94` |
| lessons | `forms.l3.designs.lesson3` | 16 → 34 | Abhängigkeit · `forms.l3.designs.lesson3.exercises` | `eddba7c525b8797172dfb4d7802afe91f40ff9fa77e79d504ad7605bf520533e` | `2286c22296951567db75b53f51d854275463fd38e2dab241264bcc0ebccbe6f1` |
| lessons | `instruments.l3.scores.lesson2` | 16 → 34 | Abhängigkeit · `instruments.l3.scores.lesson2.exercises` | `61ef6c8b09d902a995312d009e3b775d28f9be4e1d88712de6c53a369aedd9d2` | `91d543393aa2fa5731a6449a2ef87e6b920b6ee28afbff3be22de4b245904544` |
| lessons | `instruments.l3.scores.lesson3` | 16 → 34 | Abhängigkeit · `instruments.l3.scores.lesson3.exercises` | `685c1d0cd3253f273676a2a83ea2723644d801862f27fba4eb0f9e562a9faa9c` | `d4e036c8fc7bb91d9e510566802a9464a53c1f8f55ffd06e160b92207bf10f83` |
| lessons | `notation.l4.multivoice.lesson1` | 17 → 34 | Abhängigkeit · `notation.l4.multivoice.lesson1.exercises` | `9c23557821febcf196a8c2f90f430cafbbdc91679282954cc600547f68902501` | `eb4ca060fcacdb99ca89f536a86ddb70ed6a32cbbd04d53cf36e20d743f23682` |
| lessons | `notation.l4.multivoice.lesson2` | 17 → 34 | Abhängigkeit · `notation.l4.multivoice.lesson2.exercises` | `ca8293c0b574efe8a3833ea68c0087a07acf05875a9bec5e4866098d93a6cb9b` | `313a12d1c4e776c6723cfb7c34565de0702fb67cd1a0db7270b2a5d171cf032b` |
| lessons | `notation.l4.multivoice.lesson3` | 17 → 34 | Abhängigkeit · `notation.l4.multivoice.lesson3.exercises` | `1750b5fc21afadd1e2b7789c0ba9fe2b5f85651a455176fb19b1e7b2b45657f2` | `14b75e025cf12df5df17ba442720b0c4e63734e8fd3059b7c51540c5fccdb45b` |
| lessons | `satz.l4.voice-leading.lesson1` | 17 → 34 | Abhängigkeit · `satz.l4.voice-leading.lesson1.exercises` | `d1dfd95a791e9d8aff8ace5e6ba6e9922d94045afc24a36c6145805e433681df` | `326916397e3c252b8413abbfb7c82f56dc646b375d9b28ad2f76c95709802414` |
| lessons | `satz.l4.voice-leading.lesson2` | 17 → 34 | Abhängigkeit · `satz.l4.voice-leading.lesson2.exercises` | `049511a844e27d99c2059f6d75cea72bd788e807454a4dbd390098f4bc00b074` | `d02172e4e57d1df66663edcb463ba4bea429ee5560e4d78c37658294fb26ace6` |
| lessons | `satz.l4.voice-leading.lesson3` | 17 → 34 | Abhängigkeit · `satz.l4.voice-leading.lesson3.exercises` | `62f87e158b721cff127111fe0deee94310a58583c22a43fe75be99ccc5511255` | `429848befafdf80ae527033da18fa22cc069d6200e742653e54fdd81920eabec` |
| lessons | `satz.l4.figured-bass.lesson1` | 17 → 34 | Abhängigkeit · `satz.l4.figured-bass.lesson1.exercises` | `43d7db15c10aaafe107cbb452972121d9053fe928581645d3af160924158fd38` | `d76e632dfe732256939a86bfbf6b54b17f89c3f325931d9ee5b0fc2e022c3ea5` |
| lessons | `satz.l4.figured-bass.lesson2` | 17 → 34 | Abhängigkeit · `satz.l4.figured-bass.lesson2.exercises` | `b1848316d384802d771f1ca5e7d43ac4e4920bdb5aa9d60629da99624cbeb4f7` | `f0700727b13e2287df25a1074c9228eda8d473dba8684fe423d9bc490dbfb0d7` |
| lessons | `satz.l4.figured-bass.lesson3` | 17 → 34 | Abhängigkeit · `satz.l4.figured-bass.lesson3.exercises` | `0f00eacee2254ef3b9557c17ce537c16169ef8f50e06bed649ab575a73efdd05` | `e07396b570099ab9b4f4fd6f6131f9102a88c45433caf1314061f25b073a3551` |
| lessons | `jazzpop.l4.voicings.lesson1` | 17 → 34 | Abhängigkeit · `jazzpop.l4.voicings.card-twofiveone` | `6a0b330b89ee8e5d35cb437b5ed59eb0fe000a984b647316ed1bfb7f65ae9ef4` | `91384f843c5031bc0b194fc339041ec8c3d57f45bc34f8f174c7c0b319db8784` |
| lessons | `jazzpop.l4.voicings.lesson2` | 17 → 34 | Abhängigkeit · `jazzpop.l4.voicings.card-twofiveone` | `13a75f507894cbe90f1cf22c5905db6fe050c8d7b51446484da3b531443958f2` | `5a5674fd4eff5a9ec38135a5b06c55a94962a8df258c1629bf60c9be60dbb01c` |
| lessons | `jazzpop.l4.voicings.lesson3` | 17 → 34 | Abhängigkeit · `jazzpop.l4.voicings.card-twofiveone` | `1b4f63007af845132a9bc95c7996f9673a1306ddd21a78283441059cd81fb7c2` | `09b1f22e4fa96efc7cf6fe7d6315e535d10f96d6944617b6e08742e5a1b0c39c` |
| lessons | `instruments.l4.orchestration.lesson2` | 17 → 34 | Abhängigkeit · `instruments.l4.orchestration.lesson2.exercises` | `2a24fbec0b664fc122a9a5a9cd2ee0b8a9ad5de3b49be8b769893b749d124f31` | `41383eed58e76bf3ac4342f070c020db85fa2f29c4adfda954d9f73a63cbfc9b` |
| lessons | `instruments.l4.orchestration.lesson3` | 17 → 34 | Abhängigkeit · `instruments.l4.orchestration.lesson3.exercises` | `0450e664028d3222c926afaa9602278c5302f487fd62116fc8c7db3cbbae70a3` | `b600878ec8745d189c37a153831447beee951230b7ce5af65aec576560c23255` |
| lessons | `aural.l4.preparation.lesson1` | 17 → 34 | Vorlage · A1 Hörintervall-Hinweis, B1 englischer Artikel | `536c7a281aa050f348e6e17a1901fee602c75451619fd01a90ec53558d49a0d0` | `87a569208891bf7276ca99b13ab6786593fb19e4496deb73b3d90207c3850f95` |
| lessons | `counterpoint.l5.species.lesson1` | 31 → 34 | Abhängigkeit · `counterpoint.l5.species.lesson1.exercises` | `df80718968619531dec438e6e76e8603647793865b60aa837ac80bfb1fe7f5a2` | `761f678280051a27485fe878ae0bad19db5ee0657bdd7704dd08910fb47cc179` |
| lessons | `counterpoint.l5.species.lesson2` | 31 → 34 | Abhängigkeit · `counterpoint.l5.species.lesson2.exercises` | `3db08211fa0c4b68da241d5f1e871bc214937403af60f41dc399529ea9c0dce8` | `6d3a0b503f3f2bd5d23ea014920b38ba60cebdedb722aa9e47a8959f5d09898a` |
| lessons | `counterpoint.l5.species.lesson3` | 31 → 34 | Abhängigkeit · `counterpoint.l5.species.lesson3.exercises` | `4e82a4422e75e4287ae86aa901801a736a4996af237c3bce0694ab228c2d2a87` | `a9ae873d797a3f31813fb161b81d68c42b614be51bb1dd14bff8b076944fc5d5` |
| lessons | `counterpoint.l5.imitation.lesson1` | 31 → 34 | Abhängigkeit · `counterpoint.l5.imitation.lesson1.exercises` | `72c498c86449b8f2972fe984cb230a2ad8fc5545d1f5bee8b95363694ccbd16b` | `7406f29e2ef13bedc3f7ca48d96d7c393ce9ad4911413a03461d8a3d26bb5c6c` |
| lessons | `counterpoint.l5.imitation.lesson2` | 31 → 34 | Abhängigkeit · `counterpoint.l5.imitation.lesson2.exercises` | `8b1f9d740b0b4b401c1dba1f5adad9a1b91a39f22b07e6863fca14764d7feb6c` | `20987e537eb1120dd6e7d63e08e2e313593a9e637e84b289ff46fea19e73642f` |
| lessons | `counterpoint.l5.imitation.lesson3` | 31 → 34 | Abhängigkeit · `counterpoint.l5.imitation.lesson3.exercises` | `b575fc684d504388d8299a1494a20432998f8b3806d58d52daba837412707583` | `10cc54da9226843b2df46ccf3f4fcfdf9761a88b134a65c975a3729098f6c4dc` |
| lessons | `forms.l5.structure.lesson1` | 31 → 34 | Abhängigkeit · `forms.l5.structure.lesson1.exercises` | `6f12ea799fec6b45414efbd3937273e851f992444d142862934d003415c5a879` | `94c29206877fc766923df97c3e1346093e12887a69446f6e7b26488264173e32` |
| lessons | `forms.l5.structure.lesson2` | 31 → 34 | Abhängigkeit · `forms.l5.structure.lesson2.exercises` | `77d7f187970f7aa0377441133b83c059852cebe9b2e272819468932f093cba22` | `96f6b85ff3bade287a3edfce7582870af206711826588289e67d7f349c57eac4` |
| lessons | `forms.l5.structure.lesson3` | 31 → 34 | Abhängigkeit · `forms.l5.structure.lesson3.exercises` | `c0283cecc3a39711c9d7f3200deca81781e11f8da6098832f3f6f60906cd79f4` | `5efab1126ccfb955995c8f2fad1e96b4ac26b79e929acd9ed5213c41a623949a` |
| lessons | `analysis.l5.methods.lesson1` | 31 → 34 | Abhängigkeit · `analysis.l5.methods.lesson1.exercises` | `f5c8ea09417419b0c9a848d63f070806282d2351502b8ee391aab9be58e2f3ec` | `6d5aa1992c579f76f887c3236050d29fc3f1b35ca221c4fb80a11f3f5723f4ba` |
| lessons | `analysis.l5.methods.lesson2` | 31 → 34 | Abhängigkeit · `analysis.l5.methods.lesson2.exercises` | `ab6c03540dc5a1a34a8f8266eac5e41d7db934c6f525391f16958a26f5f20128` | `8c0ae0c9f135f190fe0cfe2ba63cafb8494c81ad0d6d97a7a92c968dc6c08572` |
| lessons | `analysis.l5.methods.lesson3` | 31 → 34 | Abhängigkeit · `analysis.l5.methods.lesson3.exercises` | `8359edc8a0b765abeb2673d7f272e9b3e2328bc3a0834b08db9ae030372f349e` | `1cf5a6b3083af3a20842e29368adadea8714002ed53a07c7c3ecc30d4db16bb6` |
| lessons | `contemporary.l5.serial.lesson1` | 31 → 34 | Abhängigkeit · `contemporary.l5.serial.lesson1.exercises` | `c3dc562617893b908ce0f4269a20718ae3b6ec2452183b9c669afb662e4b8e6a` | `63ef54e006876b97c50ac8d47f82d11914f1190891f5aa54f02287fa2713f8ca` |
| lessons | `contemporary.l5.serial.lesson2` | 31 → 34 | Abhängigkeit · `contemporary.l5.serial.lesson2.exercises` | `6d6cf6af43c02af1b7a07e58689a98a162edd24848729368a8dca27df4893389` | `a6192db340f944afce76d5028238158afd48ef0b1a78112a5ad11227188f3ae6` |
| lessons | `contemporary.l5.serial.lesson3` | 31 → 34 | Abhängigkeit · `contemporary.l5.serial.lesson3.exercises` | `1f9a81d0f2f73f30a79d754f666a4853ef75e40d2284da1db0c63d7cf8c51b36` | `b320137eb275d9ae75be79941c063d19114517752941df96a046e3b71268fa3d` |
| lessons | `contemporary.l5.sets.lesson1` | 31 → 34 | Abhängigkeit · `contemporary.l5.sets.lesson1.exercises` | `0f5b063ec84f8da0a38ab0d66dbfc6c98aa81b76d0e225f9f738821837548a51` | `3772c3257bf0da11c4a9664b5dfc41c205956a56816df50a16654d29d03f29dd` |
| lessons | `contemporary.l5.sets.lesson2` | 31 → 34 | Abhängigkeit · `contemporary.l5.sets.lesson2.exercises` | `c4cbba28a0a2299be1667092874efd4a8ed0af65294d5139f60ea7673addd15f` | `309b0b8a7976e0802461cc2f229be78961e37331fd27b0c83136dcdc4ecbf097` |
| lessons | `contemporary.l5.sets.lesson3` | 31 → 34 | Abhängigkeit · `contemporary.l5.sets.lesson3.exercises` | `9800f964f7106e586a389882dfe78cd40332d502c4de26422b05ed3ae4e8ec57` | `e8efd0b5fc8343686c3f06798d4dda529155d9abae3f456d5e1c5ea8cabab5b4` |
| lessons | `contemporary.l5.process.lesson1` | 31 → 34 | Abhängigkeit · `contemporary.l5.process.lesson1.exercises` | `6ca54232fd641dc1bd3094d1403a76e496570e03af8bb149185cf26a51c9ffd5` | `fc75ad72de7c537f11a6e92b34c8583ebca553ee3e2a899087969f86b8801623` |
| lessons | `contemporary.l5.process.lesson2` | 31 → 34 | Abhängigkeit · `contemporary.l5.process.lesson2.exercises` | `b982f16d0aa5b3f2865b46229333b6253b192d16b10f0dab08484254905d2553` | `20bf12167726deac5331156852c23f79d5c216f9d0c52e95c8e82ff46a26e6ca` |
| lessons | `contemporary.l5.process.lesson3` | 31 → 34 | Abhängigkeit · `contemporary.l5.process.lesson3.exercises` | `e82e28745a88639b031ee9aeb14689f510b25442ec4c9b53ec22a8f1a47a859d` | `7fed0654a49b58197e46b401717ce840386c277f9234d2367e89705c7555ddee` |

## Mischpläne und aktive Durchgänge

Der Vergleich aller 195 kanonischen `flow:1`-Pläne ergibt 57 gleiche Pläne, 79 Pläne mit neuer Lektionsversion und 59 weitere Pläne mit neuen Wiederholungsquellen oder Quellversionen. Die folgenden 59 Lektionsprüfwerte bleiben gleich. Die Auflösung der alten Planschlüssel schlug in allen 59 Fällen fehl.

- `rhythm.l1.pulse.groups`
- `rhythm.l1.values.fill`
- `aural.l1.pulse-rhythm.choice`
- `notation.l2.clefs-registers.grand`
- `notation.l2.clefs-registers.names`
- `notation.l2.spelling.apply`
- `scales.l2.major.practice`
- `scales.l2.minor.foundation`
- `scales.l2.minor.practice`
- `scales.l2.minor.apply`
- `scales.l2.keys.practice`
- `chords.l2.qualities.practice`
- `chords.l2.qualities.apply`
- `chords.l2.inversions.practice`
- `chords.l2.inversions.apply`
- `aural.l2.rhythm-detail.foundation`
- `aural.l2.rhythm-detail.practice`
- `aural.l2.rhythm-detail.apply`
- `aural.l2.melody.practice`
- `aural.l2.melody.apply`
- `aural.l2.triads.practice`
- `history.l2.period-contexts.foundation`
- `history.l2.period-contexts.apply`
- `history.l2.jazz-pop-sources.apply`
- `scales.l3.modes.lesson1`
- `scales.l3.modes.lesson2`
- `chords.l3.sevenths.lesson1`
- `chords.l3.sevenths.lesson2`
- `harmony.l3.functions.lesson1`
- `harmony.l3.functions.lesson2`
- `aural.l3.dictation.lesson1`
- `aural.l3.dictation.lesson2`
- `forms.l3.phrases.lesson1`
- `forms.l3.phrases.lesson2`
- `forms.l3.phrases.lesson3`
- `forms.l3.designs.lesson1`
- `instruments.l3.scores.lesson1`
- `history.l3.methods.lesson1`
- `history.l3.methods.lesson2`
- `rhythm.l4.complex.lesson1`
- `rhythm.l4.complex.lesson2`
- `forms.l4.sonata.lesson1`
- `forms.l4.sonata.lesson2`
- `instruments.l4.orchestration.lesson1`
- `acoustics.l4.tuning.lesson1`
- `acoustics.l4.tuning.lesson2`
- `acoustics.l4.tuning.lesson3`
- `aural.l4.preparation.lesson2`
- `aural.l4.preparation.lesson3`
- `satz.l4.writing.bass.lesson`
- `satz.l4.writing.soprano.lesson`
- `satz.l4.writing.functions.lesson`
- `satz.l5.writing.bass.lesson`
- `satz.l5.writing.soprano.lesson`
- `satz.l5.writing.functions.lesson`
- `aural.l4.choir.soprano.lesson`
- `aural.l4.choir.alto.lesson`
- `aural.l4.choir.tenor.lesson`
- `aural.l4.choir.bass.lesson`
