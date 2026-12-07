# M5-K2 – Prüfwertdiff

Vergleich von `createProtocol(…).subject(…)` für alle 1.171 Datensätze gegen `a5d4a0e` (Head von #198).

Geänderte Prüfwerte **52**, identische Prüfwerte **1119**. Der Abgleich erfasst auch die geänderten Versionen der Lektionen, deren Einführungskarten sich geändert haben.

| Datensatz | Version alt → neu | Prüfwert Basis | Prüfwert K2 | Grund |
| --- | --- | --- | --- | --- |
| `aural.l2.rhythm-detail.apply` | 13 → 35 | `5bc968832ef6d35de8ac0d3f2dbfb8f4efd0dd66c25d9ac157cb9fdefad4b31d` | `662512bd6442fc48fe3e3ae8572cafc559f1847227988ad71f1cebb98269a939` | Geänderte Lektionsquellen `aural.l2.rhythm-detail.card-silence`. |
| `aural.l2.rhythm-detail.article` | 13 → 35 | `2183a4450a9e4d3efc6f1f01bdc6213128b4041013f33a49ca906eda70d5c9e8` | `89e6fb188ee07ef9ab6b5e0ab99ccab6cbf29d7522bf5c73627e6f2e1aad737c` | R2 – Dieselben britischen Artikel und die Schreibung „metre“. |
| `aural.l2.rhythm-detail.card-long-short` | 13 → 35 | `73fdeb1019821154b783bb8d0254a05bfc2e655cea66e7c6d9796e81a054201f` | `8ea114de703694ab24a529800d69deb0b7bedadd4c4b339390e101c4e0130bed` | R2 – Britischer Artikel vor „quaver“ aus der Katalogprüfung. |
| `aural.l2.rhythm-detail.card-silence` | 13 → 35 | `c0315584ed3cc522c7ea74c6426d73ca988b008293b37a5e5fc9ed52e82815d8` | `79d82163bf08bea421c4c54fcc694f0602043e149cc7d51ae057cfc9fb9bb65a` | R2 – Britischer Artikel vor „quaver rest“ aus der Katalogprüfung. |
| `aural.l2.rhythm-detail.card-three-parts` | 13 → 35 | `2e939ae2b19d70a7458082978ff6d56e35a46f81433837046cfe8a83e3a53956` | `667b3ae7c4133271b950b289eb018fdaf56c684035f30c38ff44c327316b6faa` | R2 – Britische Schreibung „metre“ aus der Katalogprüfung. |
| `aural.l2.rhythm-detail.foundation` | 13 → 35 | `57c52ccd90725006cc81b56501c461d2711b6f53808080cbc660b7a0506d0088` | `8d2a850ee12f7367ac4101f3130de0d8bad10a61431aff18459e048bf1964c45` | Geänderte Lektionsquellen `aural.l2.rhythm-detail.card-long-short`. |
| `aural.l2.rhythm-detail.practice` | 13 → 35 | `73d672b8f4f3472964783c299ce2a216c349aa3ca9c0cf42460923f789a17b16` | `46f73187821ffbac7e4a91e62f5e2f6bbc5809929d2f89350ffffa44d7a3bb7a` | Geänderte Lektionsquellen `aural.l2.rhythm-detail.card-three-parts`. |
| `notation.l2.clefs-registers.article` | 34 → 35 | `85bd58636ae508d9f2cb5de407a49b1be879b4dd96eebb17a9163fc70fcef07d` | `fe5df698313b4748ead56985672c9cb39162a1cd7299152117989b8c6a39c6ef` | N1, N2, N4, N7 – Geteilte korrigierte Lerntexte und neue Klammer. |
| `notation.l2.clefs-registers.bass` | 34 → 35 | `bba0efa47bf766cf31d7d38131aa024ccd8fb0927b16d78586a86dce7339a14c` | `34305b86efe3b2b2c500134ce7d8a4050d17285ca024a5b2197f6eacd556f0fd` | Geänderte Lektionsquellen `notation.l2.clefs-registers.card-anchor`, `notation.l2.clefs-registers.card-middle`. |
| `notation.l2.clefs-registers.card-anchor` | 12 → 35 | `faa6cfb033068e1c84ef22142c022cb2ce8c65ede0e07bbeaae380c8e0bb4b3c` | `9c07ebddf29dc87a83d1d5b238eb64ced75ced29f8b8dd86db23f86b7409193b` | N1 – Genitiv des Bassschlüssels. |
| `notation.l2.clefs-registers.card-find` | 12 → 35 | `84463b96fcd6779a682601b6186dbc05205f6ffc71367e28b03aeb674ff20e77` | `b632b25eb0a274a7f928a56db9c6ee4f6fb30e43cdc0bfcb67634864d7c7a57e` | N2, N7 – US-Verbform und geschweifte Klammer. |
| `notation.l2.clefs-registers.card-middle` | 34 → 35 | `684bed35f72d01345fda492c9afa423b1d2cf6feae9dd1b16f86acfea2db248c` | `9dfb33e0d4333f53c333d423b662b07365201224c374a88daada26bf64bea56b` | N4 – Lagefrage ohne Reihenfolgezusage. |
| `notation.l2.clefs-registers.card-pair` | 12 → 35 | `43a702d84ddc52c6e6ddc61739ca8c9ed48842b63687a0b6d0c727b8f4190922` | `c1052f248c562afc6decd2329b943f4d4aa7b24ff5a43b4c7f54c3883ee2689f` | N7 – Geschweifte Klammer im Lernbild. |
| `notation.l2.clefs-registers.card-science` | 12 → 35 | `c8dc6570920f1cfae156a9466bf7819fd87d2c520e621f59fa3ebf918d6c61b3` | `070c93b74bad5d8ce2b7fa331ad855d2c6f7cc35012f561b6c3af91dcc22c2d0` | N4 – Übersetzen in beide Richtungen. |
| `notation.l2.clefs-registers.card-shared` | 12 → 35 | `c8534edd4d7d7754f6a7638517f2b3af6b48f1c4f92bda5de10ae421ddfe9209` | `54da03d911f34c7af7a23e22aac4195081d29b0cb21d14a17f85b61cc5b07395` | N7 – Geschweifte Klammer im Lernbild. |
| `notation.l2.clefs-registers.grand` | 12 → 35 | `1fcf0e36d6418888f5444770fec663aa162c655401f5bf26cd93878c436fb69d` | `eb6ff0443e0bc6376768d574144d932e72cb7af689a5cc7ba6fd0149b2426efc` | Geänderte Lektionsquellen `notation.l2.clefs-registers.card-find`, `notation.l2.clefs-registers.card-pair`, `notation.l2.clefs-registers.card-shared`, `notation.l2.clefs-registers.grand.exercises`. |
| `notation.l2.clefs-registers.grand.exercises` | 12 → 35 | `97323777f8ded96ba17af1a9f9ea3fde82adb928941526a5070a6177c0220b25` | `2d714f64e3482156d79ed796a2460bdd0aa3b29ee4594c3fd7fe29499e5f11b3` | N5, N7 – Britische Aufgabenvorlagen und Klammer der KEY_FIND-Partitur. |
| `notation.l2.clefs-registers.names` | 12 → 35 | `82d4e5dfdc22b4e269d78ce3a5e89c3d6b98be4a5fe307938a830e3cde96de9c` | `8ff07003ff5ad2b8f7f3377d198c8c73055f9e69ca139891e2942e82b124057b` | Geänderte Lektionsquellen `notation.l2.clefs-registers.card-science`, `notation.l2.clefs-registers.names.exercises`. |
| `notation.l2.clefs-registers.names.exercises` | 12 → 35 | `47b3c1708cd8dc068dbbe750b113193dfbeb5caf6370592fa7e5ac215c7e16ee` | `89b8e4dec804b6f0cbfcda2fc51eaf846af18038d7311001ac540a2ab0ff816b` | N6 – Lösungsschlüssel nach Tonlage. |
| `notation.l2.spelling.apply` | 13 → 35 | `751c3bfc87b5b89baa188276c98e43a821037af2e8c6055761ae95eb179918eb` | `69358e9c3f974d276e22235feb075b06bb92d33bd59811a14cbf341f419a104e` | Geänderte Lektionsquellen `notation.l2.spelling.apply.exercises`. |
| `notation.l2.spelling.apply.exercises` | 13 → 35 | `651a5a70d9f4b4404b1ec57c01ea86e0febf74e4899a122c735ba7b228edbb33` | `07138515db497255032eac7b775e86236908c1d24c8928a4bd030731bd182c3a` | N5 – Britische NOTE_PLACE-Frage. |
| `notation.l2.spelling.article` | 13 → 35 | `becb3ee87e49f8d3b60415211b0ec39238c9559edaedc133196d2d089e8debd7` | `ca24d60d7416a975fd6b348f918e8a7febef7a718339c5cde635e314deb8cf6c` | N3 – Derselbe korrigierte US-Text. |
| `notation.l2.spelling.card-edges` | 13 → 35 | `7e26f9773e54893c883ce4e7a3f7d13004c18be38b16af1eb6679c8c6ad863f3` | `3bf5ddacc95221f882f23390b45a7be02458a88f3239f51e5ceaf17b82f72b8d` | N3 – US-Schreibung „color“. |
| `notation.l2.spelling.practice` | 34 → 35 | `3f11e601707d7a8a143d286634b6cd3831406fce711ffbd013a828b5c344bfca` | `9d2dc9926c7591d9283631a26d2fdcb86e003ed6132c28c5ac8807587b48c10f` | Geänderte Lektionsquellen `notation.l2.spelling.card-edges`. |
| `rhythm.l2.dotted-tied.apply` | 34 → 35 | `4a3090bb42da5c65b0bbc7d457f120d5407aebbf911a002b667146559d593ba8` | `4fbae5e3fe81ebaabe23d9fce18b7400f52b2587118d802b1098cc0b0a9795bf` | Geänderte Lektionsquellen `rhythm.l2.dotted-tied.apply.exercises`, `rhythm.l2.dotted-tied.card-crossbar`, `rhythm.l2.dotted-tied.card-syncopation`. |
| `rhythm.l2.dotted-tied.apply.exercises` | 34 → 35 | `887c303e07db7b7705f3004cf32ca1e546b9afce8cd64e75d471df09f1262913` | `e5c0171874f1d686c06c42028960bab33e88d5b1e995e93413951b97dc0ff7cd` | R1–R5 – Britischer Titel und Hinweis, neue Bindungs- und Synkopenquellen, ganzzahlige Anzeige und Erklärung am Beispiel. |
| `rhythm.l2.dotted-tied.article` | 13 → 35 | `ea2054b7300ae835bb052b7fc4ad8cb8acb25bd3bbd8cef6cd260572c123db66` | `6a32409b1438e2d1384f88e9d95692314c072182560539be3f956af0c99fd81c` | R1, R3, R9 – Britische Dauerbegriffe, Vergleichsbild und Versetzungszeichen. |
| `rhythm.l2.dotted-tied.card-compare` | 13 → 35 | `0335699785a5eb52414dabc85e59db44f5971658d2fed7ba3a6470bc3756cbcf` | `f2d1765c5b2c4c3479ec006a0a47446d9f8219839ec6bae472569408d448726d` | R3 – Noten und Pausen zeigen die Taktmitte. |
| `rhythm.l2.dotted-tied.card-crossbar` | 13 → 35 | `492ea120d251084abcdd352b931b0c929d2d2fc87af2234b16d2bfc3d383876a` | `82b832428d6b57444ec650ea6b28ac1a3b6416d17d6dd5506be73d0d7a7554b0` | R9 – Fachbegriff für das fortgeltende Versetzungszeichen. |
| `rhythm.l2.dotted-tied.card-dot` | 13 → 35 | `5fd95b2bee158a801c18496f7201db23745ca10d94d99d889c9dfa3a790c7e25` | `480aa616d74a3829df84a3dbf7a25337598947cd31c6e27d41680ede9ddf846f` | R1 – Britische Schreibung „metre“. |
| `rhythm.l2.dotted-tied.card-eighth` | 13 → 35 | `3fb67f41dac043d097e29c53d60eea891394fb88077b5f097969ee51d699c808` | `86731508e1cfa921f7c0d538087409ca241fcb853687ff9db08a9ddcae280a4b` | R1 – Britischer Notenwert „semiquavers“. |
| `rhythm.l2.dotted-tied.card-fraction` | 13 → 35 | `54521c982c86b23fcfbc167cba2c875ddb2592fa4cb5c664b7de910179770828` | `a645fa54d6211b884026c5b988730db44237fcb920b15314c3d12bd2136e7d0b` | R1 – „Minim“, korrekter Bruch und Verb „measure“. |
| `rhythm.l2.dotted-tied.card-syncopation` | 13 → 35 | `13b5967586c035f0facfc17159259e727aaf240291c4ee47ed3e0994f0a7108c` | `0339ae600020b287430dbac7e79a1bb9fde82f601a5b62fc649b7e621620dece` | R9 – „Zweite Achtel“ in der deutschen Bildunterschrift. |
| `rhythm.l2.dotted-tied.foundation` | 34 → 35 | `e8ac23bea7bc99a110c0c19c8e2cf52872aa43d1ec6de1f8b7a9260aec8528d3` | `64f591cc0b1b75397a52b0cdfebb9cdeea45274277cc94c4d7ea887c821b0ee6` | Geänderte Lektionsquellen `rhythm.l2.dotted-tied.card-dot`, `rhythm.l2.dotted-tied.card-eighth`, `rhythm.l2.dotted-tied.card-fraction`, `rhythm.l2.dotted-tied.foundation.exercises`. |
| `rhythm.l2.dotted-tied.foundation.exercises` | 34 → 35 | `fe3afc0322d804c087bb01db5ae09fda8f591b259f2abb9a724646649cf3333d` | `ac633c3e71c5adc15c30cdc5255d9ca327cce5c6d06ae82470c0dc63ea535902` | R3, R4 – Pausengruppierung und ganzzahlige Anzeige. |
| `rhythm.l2.dotted-tied.practice` | 34 → 35 | `c7ccd43d94b32c35094e2e608be99b68f58a9514fccd8fe4f119eda07f671270` | `14ef313d2832f6526276658cc38b5b0585b73fcfda511d5b7a0cbcfa75d86965` | Geänderte Lektionsquellen `rhythm.l2.dotted-tied.card-compare`, `rhythm.l2.dotted-tied.practice.exercises`. |
| `rhythm.l2.dotted-tied.practice.exercises` | 34 → 35 | `70b38f782271a96c2243a2784653a4ee77120b3c313dd74ac3f6aad5c66af06c` | `687f834410a261e535344d1e22d45494d814455652c17cd8a9752c1aba8c615b` | R3, R4 – Bindungsquelle mit sichtbarer Taktmitte und ganzzahlige Anzeige. |
| `rhythm.l2.subdivision.apply` | 34 → 35 | `7ef544f073fa98a76fb9764e983720f349177dc497e7309f07608e42f58a1522` | `ff649fd2dea10f132da7ad35d3a1be689b0ff8d4840a54adee37f9bb5e68e6c3` | Geänderte Lektionsquellen `rhythm.l2.subdivision.card-distinguish`, `rhythm.l2.subdivision.card-group`. |
| `rhythm.l2.subdivision.article` | 13 → 35 | `69bddc37f6a348bc92df780adf15a2fe31435f81c64a014bf77c8674eb03424c` | `37b1739eec73f9cdce5be5003be30a4031c38d504bc28830245b2783321a5d5c` | R1 – Geteilte britische Takt- und Dauerausdrücke. |
| `rhythm.l2.subdivision.card-distinguish` | 13 → 35 | `8daf03c99d5f62209000746ad8a286cb19fecd8c7f2727b5672e94e51e5bb916` | `ecd70622306b04ee710d9f4cb72dba391aafcff253409284bf6bda4d04228091` | R1 – Britische Schreibung „metre“. |
| `rhythm.l2.subdivision.card-group` | 13 → 35 | `467f0e6622a33c568711f66a2d46e8cc532f53742a7ab25ac830dbb1e3fd7029` | `c686862a51fe435236453025520d36212892e7d5e743e6cadbcb697b92f6e9d5` | R1 – Britische Notenwerte in der Bildunterschrift. |
| `rhythm.l2.subdivision.card-simple` | 13 → 35 | `2c29f608564a5161250ec3bca60b02c88108a52f3184f105d0779bc312a71b12` | `595e36e7926291f0f65523ede36ab5bdc7a7ad3e95152682cd56423abfca58c3` | R1 – Britische Schreibung „metre“. |
| `rhythm.l2.subdivision.card-three` | 13 → 35 | `bb3edd4714b247634f4a6738c2a6482e92d7f53b145673ae84e86bffa08b2646` | `aa070fb324b53b97a9ad6e12bdb7fb5822ba8d651bea06f385c4da76da15f55a` | R1 – Britische Schreibung „metre“. |
| `rhythm.l2.subdivision.foundation` | 34 → 35 | `d3b304bf969752acb80a9012c0352800911ede3f52bc311be9bb7fc767aa4383` | `cbaf9cdae6d145a30d4000a570c92cbfab6d43a96d5889bef850a7db9299ff68` | Geänderte Lektionsquellen `rhythm.l2.subdivision.card-three`, `rhythm.l2.subdivision.foundation.exercises`. |
| `rhythm.l2.subdivision.foundation.exercises` | 34 → 35 | `99d20e232351210c200f44c3708dd3b3aa24eaa54bd8e46857fea6f23618e867` | `31c765fe736b44e21c8f66431516ac1ad9db919c25285eb5be261c00078eb7e6` | R2, R4 – Britischer Triolenhinweis und ganzzahlige Anzeige. |
| `rhythm.l2.subdivision.practice` | 34 → 35 | `a040f280db99fced2a0caddfa68eefaf2aa6179fad083e460af6bd9363228e18` | `e9161e432ce9390efd6942b05d9811b14407436725ea262fb938b1efacb857bb` | Geänderte Lektionsquellen `rhythm.l2.subdivision.card-simple`, `rhythm.l2.subdivision.practice.exercises`. |
| `rhythm.l2.subdivision.practice.exercises` | 34 → 35 | `b0c8df17a347940e33894d5ae93805c63d2c91e2949fc981b05163cdbc314d9a` | `b84385a62aa096f195996bfca18840b2630241142449ecd6900e033eede69645` | R7 – Zwei Ablenker, zwei Hinweisoptionen und eigenes Ratingprofil. |
| `rhythm.l4.complex.article` | 17 → 35 | `a58640f6dcb9556bbc0439f1ac80c3db61c5d2a1d2ab5b7ae29ef327f657b53d` | `02f054675a3e449a29891ef2c5de5748c611c1776ae74d9c6e809161e93b577c` | R2 – Dieselbe korrigierte Triolen-Bildunterschrift. |
| `rhythm.l4.complex.card-tuplet` | 17 → 35 | `99a9907a967df4ee6917358381889cd1ba7734f59ad520fabd40121da66b9b10` | `789a544838165a903e6b113961b427bd0778f0455633924ca2c68946ba0804ad` | R2 – Britischer Artikel vor dem aufgelösten Glossarwert „quaver“. |
| `rhythm.l4.complex.lesson1` | 17 → 35 | `7407f99307f5b35038d03a3d45aafcc76c53e54c250d6d34296bff743091ba99` | `49477855126007e8b0bc4e2ed2a7f82580cbefff4e1c32fab02d2a1993e30ef7` | Geänderte Lektionsquellen `rhythm.l4.complex.card-tuplet`. |
| `rhythm.l4.complex.lesson2` | 17 → 35 | `c1760e5e5514f00474144b270f39f817d80c0f5b7287567dec5e2e4a50c64145` | `4eca3da5cf79b4e171dbdfa0563f40e8d8f27a63bb4f5a6e3cfb01661bd7118e` | Geänderte Lektionsquellen `rhythm.l4.complex.card-tuplet`. |
| `rhythm.l4.complex.lesson3` | 17 → 35 | `c9e7f215e50c728f962c2e16c525bed02fc0058c7f027d2fe958e8e8c13bb29e` | `eb61373c1b2aeb7d9b888b1598ef88a9524430195660827803ad5007481b62d5` | Geänderte Lektionsquellen `rhythm.l4.complex.card-tuplet`. |

## Feste Mischpläne mit geändertem Planschlüssel

14 Lektionen behalten ihren Prüfwert und bekommen durch aktualisierte Wiederholungsquellen einen anderen Schlüssel.

- `aural.l3.dictation.lesson1`
- `aural.l3.dictation.lesson2`
- `chords.l2.inversions.foundation`
- `chords.l2.qualities.foundation`
- `chords.l2.qualities.practice`
- `intervals.l2.inversion.practice`
- `intervals.l2.qualities-build.apply`
- `intervals.l2.qualities-build.practice`
- `scales.l2.keys.foundation`
- `scales.l2.keys.practice`
- `scales.l2.major.apply`
- `scales.l2.major.practice`
- `scales.l2.minor.foundation`
- `scales.l2.minor.practice`
