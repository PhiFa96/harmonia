# Design-Richtung (P0.07)

- **Stand:** 25.12.2026, Fassung v1 ([ADR 0095](../decisions/0095-erscheinungsbild-notenband-und-tasten.md)), auf alle Bereiche ausgeweitet mit [ADR 0098](../decisions/0098-erscheinungsbild-in-allen-bereichen.md). Die Fassung v0 vom 03.10.2026 legte Farben, Schrift und Bewegung fest; v1 ergänzt Notenband, Tasten, Bühne und breite Fenster.
- **Entschieden von:** Claude. Phillip hat die Design-Richtung am 03.10.2026 vollständig übertragen („Du machst alles. Sehr schön modern und animiert.“) und am 24.12.2026 ein deutlich stärkeres Erscheinungsbild beauftragt. Einwände sind jederzeit möglich und werden dann hier nachgetragen.
- **Umsetzung:** Tokens und Bausteine in `packages/ui`, Seitenbausteine in `apps/mobile/src/components`. Es gelten die Werte im Code (`packages/ui/src/tokens.ts`), dieses Dokument erklärt sie. Alle Bausteine zeigt die Galerie (`/gallery`, nur in der Entwicklung).
- **Entwürfe von v0:** [Design-Leinwand](https://claude.ai/artifact/EP3RA5PQr2hNtn9dPhwEk6) (privat, nur für Phillip freigegeben)

![Die App auf dem Handy](bilder/design-app-handy.jpg)

![Die App auf dem Laptop](bilder/design-app-laptop.jpg)

## Leitidee

**Modern, freundlich, in Bewegung.** Harmonia soll sich leicht anfühlen wie eine Lern-App für jeden Tag und trotzdem ernsthaft mit Musik umgehen. Das Notenbild steht im Mittelpunkt. Farbe und Bewegung erklären, was passiert: richtig, falsch, geschafft, weiter.

## Erkennungsmerkmale

Drei Dinge kommen aus der Musik und bedeuten überall dasselbe:

1. **Notenband.** Fünf Notenlinien fließen durch die App (`StaffRibbon`), Noten darauf sind Schritte. Der Lernpfad ist ein senkrechtes Notensystem, der Fortschritt einer Lektion eine Melodie mit einer Note je Aufgabe: gefüllt gelöst, hohl noch zu üben. Die **gelbe Note** heißt immer „hier geht es weiter“ oder „jetzt“.
2. **Tasten.** Was sich antippen lässt, steht auf einer dunkleren Unterkante, sinkt beim Antippen ein und hebt sich unter dem Mauszeiger (`KeySurface`). Eine gewählte Antwort bleibt gedrückt. Antworten mit Notennamen sehen aus wie weiße Tasten und stehen in deren Reihenfolge.
3. **Eine violette Bühne je Seite.** Sie trägt das Wichtigste der Seite, meist den nächsten Schritt (`StagePanel`). Der Knopf darauf ist eine weiße Taste. Eine zweite Bühne würde beide schwächen.

Daraus folgen zwei Regeln für alles, was klingt:

- **Was klingt, leuchtet gelb:** die Note im Notenbild, die Taste auf der Klaviatur, der Schlag im Pulsbild. Die Stelle kommt aus der Audio-Uhr.
- **Was du spielst, steht sofort als Note da.** Der Name steht darunter, nie an ihrer Stelle.

## Prinzipien

1. **Noten zuerst.** Das Notenbild hat Vorrang: viel Raum, ruhiger Grund, nichts liegt über der Aufgabe. Farbe sparsam einsetzen, damit Hervorhebungen wirken.
2. **Bewegung erklärt.** Jede Animation zeigt eine Änderung oder den nächsten Schritt. Kurz und federnd, nie Selbstzweck. Mit „Bewegung reduzieren“ bleibt nur Überblenden.
3. **Ermutigend.** Fehler sind Lernmomente: erklären statt bestrafen, kein Zeitdruck, keine Schuldgefühle ([motivation-und-social.md](motivation-und-social.md)). Erfolge sichtbar feiern.
4. **Für alle lesbar.** Text mindestens 4,5 : 1, Bedienelemente mindestens 3 : 1 (WCAG 2.2 AA). Farbe nie allein, immer mit Symbol und Text. Touch-Ziele ab 48 pt, mit der Klaviatur als einziger Ausnahme. Schrift wächst mit der Systemeinstellung.
5. **Hell und dunkel gleichwertig.** Beide Modi sind eigens abgestimmt, nicht invertiert. Im Dunkelmodus entsteht Tiefe durch hellere Flächen statt Schatten.
6. **Klang ist Inhalt.** Ton und Bild laufen synchron (die klingende Note leuchtet). Kurze Töne bei Antworten regelt [ADR 0096](../decisions/0096-klang-instrumente-und-vortrag.md); sie sind abschaltbar und nie mit Übungstönen zu verwechseln.
7. **Der nächste Schritt ist immer sichtbar.** „Prüfen“, Rückmeldung und „Weiter“ stehen in einer festen Leiste, die Hauptaktion einer Seite auf der Bühne.

## Farben

Ein violett-blaues Primär (Marke, Aktionen, „aktiv“), ein warmes Bernstein als Akzent (Belohnung, Serie, XP), Blaugrün für richtig, Rotorange für falsch. Die Grautöne sind leicht violett getönt, damit alles zusammenpasst.

| Rolle | Hell | Dunkel | Verwendung |
|---|---|---|---|
| Grund | `#F6F5FB` | `#0F0E17` | Bildschirmhintergrund |
| Fläche | `#FFFFFF` | `#1A1926` | Karten, Leisten, Tab-Leiste |
| Versenkt | `#EDEBF5` | `#252336` | Spuren (Fortschritt), gesperrte Elemente. Dunkel in P1.06 von `#13121C` aufgehellt: Die Spur war im Browser auf dem Grund kaum zu sehen |
| Linie | `#E1DEEC` | `#2C2A3C` | Trennlinien, Ränder ohne Bedeutung |
| Linie kräftig | `#8A86A0` | `#77738F` | Ränder, die ein Bedienelement erkennbar machen (Eingabefeld, Schalter aus) |
| Text | `#1A1830` | `#F3F2FA` | Fließtext, Notentinte |
| Text leise | `#5C5873` | `#A9A5BF` | Nebentexte, Beschriftungen |
| Primär | `#5B3FD9` | `#8E7BFF` | Hauptknopf, aktive Note, Fortschritt |
| Auf Primär | `#FFFFFF` | `#0F0E17` | Text auf Primär |
| Primär als Text | `#5136CC` | `#A797FF` | Links, Zweitknöpfe |
| Primär weich | `#ECE8FF` | `#2A2550` | Ausgewählte Antwort, Chips |
| Akzent | `#F5A524` | `#FFC14D` | Serie, XP, Belohnung (nur als Fläche oder Symbol) |
| Akzent als Text | `#8F5300` | `#FFC967` | Text in Akzentfarbe |
| Richtig | `#0B7768` | `#34D1AE` | Richtige Note, Erfolgsleiste |
| Richtig weich | `#E1F3EF` | `#0F2F29` | Hintergrund der Erfolgsleiste |
| Falsch | `#C43A1E` | `#FF6B57` | Falsche Note, Fehlerleiste |
| Falsch weich | `#FCEAE5` | `#3A1C16` | Hintergrund der Fehlerleiste |
| Akzent weich | `#FFF1D6` | `#3A2B0F` | Hinterlegung für Serie und Belohnung |
| Bühne | `#5B3FD9` → `#3F27A8` | `#4330B0` → `#2A1D78` | Verlauf der violetten Bühne |
| Auf Bühne | `#FFFFFF` / `#E3DCFF` | `#FFFFFF` / `#D6CEFF` | Text und Nebentext auf der Bühne |
| Unterkanten | je Farbe dunkler | je Farbe dunkler | `primaryEdge`, `accentEdge`, `successEdge`, `dangerEdge`, `surfaceEdge`: reiner Schmuck, nie das einzige Merkmal eines Zustands |

Auf Richtig, Falsch und Akzent steht im Hellmodus Weiß (Akzent: dunkler Text), im Dunkelmodus der dunkle Grund. Gelb bleibt der nächsten Note und Belohnungen vorbehalten.

### Prüfung

- **Kontrast:** 42 Farbpaare aus `CONTRAST_PAIRS`, jeweils hell und dunkel, mit zwei unabhängigen Mitteln berechnet: eigene Umsetzung der WCAG-Formel (relative Leuchtdichte) und `wcagContrast` aus [culori](https://culorijs.org/) 4.0.2. Beide Werte stimmen überein, alle Paare erfüllen die Grenze. Auswahl:

| Paar | Hell | Dunkel | Grenze |
|---|---|---|---|
| Text auf Grund | 15,9 : 1 | 17,2 : 1 | 4,5 |
| Text leise auf Grund | 6,3 : 1 | 8,1 : 1 | 4,5 |
| Text leise auf Versenkt | 5,8 : 1 | 6,4 : 1 | 4,5 |
| Auf Primär / Primär | 6,7 : 1 | 5,9 : 1 | 4,5 |
| Primär als Text auf Primär weich | 6,4 : 1 | 5,8 : 1 | 4,5 |
| Richtig auf Fläche | 5,5 : 1 | 9,0 : 1 | 4,5 |
| Richtig auf Richtig weich | 4,7 : 1 | 7,5 : 1 | 4,5 |
| Falsch auf Fläche | 5,3 : 1 | 6,2 : 1 | 4,5 |
| Falsch auf Falsch weich | 4,5 : 1 | 5,5 : 1 | 4,5 |
| Akzent als Text auf Fläche | 6,2 : 1 | 11,4 : 1 | 4,5 |
| Linie kräftig auf Fläche | 3,5 : 1 | 3,8 : 1 | 3 |
| Nebentext auf Bühne (heller Rand) | 5,1 : 1 | 6,2 : 1 | 4,5 |
| Gelbe Note auf Bühne (heller Rand) | 3,3 : 1 | 5,7 : 1 | 3 |
| Umriss der gelben Note auf Grund | 3,1 : 1 | 6,7 : 1 | 3 |

- **Farbfehlsichtigkeit:** Richtig und Falsch mit den Machado-Matrizen von culori simuliert (Protanopie, Deuteranopie, Tritanopie) und den Abstand in OKLab gemessen. Der erste Entwurf mit klassischem Grün und Rot lag bei Deuteranopie bei 0,04 (hell) bzw. 0,03 (dunkel), also kaum unterscheidbar. Mit Blaugrün und Rotorange sind es 0,12 bzw. 0,12, bei den anderen Formen 0,13 bis 0,37. Die Bedeutung hängt trotzdem nie an der Farbe allein (Symbol, Text, Haptik).
- **Seit P1.06** prüft `packages/ui/src/tokens.test.ts` bei jedem Push alle Paare aus `CONTRAST_PAIRS` (eigene Formel, culori als Gegenprobe) und den Abstand Richtig/Falsch bei Farbfehlsichtigkeit. Die Hervorhebungsfarben im Notenbild sind Richtig, Falsch und Primär; ein Test der App prüft, dass `packages/notation` dieselben Werte nutzt.

## Schrift

**Figtree** (SIL Open Font License 1.1, über `@expo-google-fonts/figtree`) für alle Texte, in den Stärken 400, 600, 700 und 800. Jede Stärke ist eine eigene Schriftdatei. Im Web kommt deshalb kein `fontWeight` dazu, Safari würde die Schrift sonst künstlich verfetten.

Verglichen wurden neun freie Schriften. Gemessen mit fontTools an den TTF-Dateien der Expo-Pakete, verglichen im Browser:

| Schrift | Mittellänge | ẞ korrekt | Hochzahlen ¹²³⁴⁵ | Tabellenziffern | Größe je Schnitt |
|---|---|---|---|---|---|
| **Figtree** | 0,500 em | ja | ja | ja | 39 KB |
| Plus Jakarta Sans | 0,536 em | nein, zeigt „SS“ | ja | ja | 92 KB |
| Manrope | 0,540 em | ja | ja | ja | 94 KB |
| Sora | 0,534 em | nein, zeigt „SS“ | ⁴⁵ fehlen | ja | 56 KB |
| DM Sans | 0,504 em | ja | ⁴⁵ fehlen | nein | 55 KB |
| Outfit | 0,475 em | ja | ⁴⁵ fehlen | ja | 53 KB |
| Lexend | 0,525 em | ja | ja | nein | 76 KB |
| Nunito | 0,484 em | ja | ja | nein | 129 KB |
| Bricolage Grotesque | 0,517 em | ja | ja | ja | 88 KB |

Gründe für Figtree: freundlich-geometrisch und gut lesbar, korrektes großes ẞ, Hochzahlen für die Oktavlagen (c¹ bis c⁵), Tabellenziffern für XP und Zeiten, kleinste Dateien. Manrope wäre die Alternative mit größerer Mittellänge, ist aber mehr als doppelt so groß.

**Größen** (pt, Zeilenhöhe in Klammern):

| Stufe | Größe | Stärke | Beispiel |
|---|---|---|---|
| Aussage | 52 (60) | 800, −0,025 em | Satz neben der Einrichtung auf breiten Fenstern |
| Display | 34 (40) | 800 | Titel auf breiten Fenstern, Ergebnis im Ring |
| Titel 1 | 28 (34) | 800 | Seitentitel, „Lektion geschafft!“ |
| Titel 2 | 22 (28) | 700 | Aufgabenstellung, Rückmeldung, Abschnitte |
| Titel 3 | 18 (24) | 700 | Karten, kleinere Abschnitte |
| Text | 17 (24) | 400 | Fließtext, Antworten |
| Klein | 15 (20) | 600 | Zahlen, Hinweise |
| Fußnote | 13 (18) | 400 | Nebeninfos |
| Überzeile | 12 (16) | 700, Großbuchstaben, +0,08 em | „INTERVALLE BILDEN“ |

Alle Texte skalieren mit der Systemschrift. Layouts müssen bei 200 % lesbar bleiben (umbrechen statt abschneiden). Im Web verhindert `text-wrap-style`, dass ein einzelnes Wort in der letzten Zeile steht, und bricht Überschriften gleichmäßig um.

**Musikzeichen:**

- Notenbilder zeichnet die eigene Engine mit **Bravura** (SMuFL, SIL OFL 1.1). Im Übungsbereich mindestens 14 pt je Zwischenraum. Die Notentinte ist die Textfarbe.
- Kreuz, Be und Auflösungszeichen fehlen in allen neun geprüften Textschriften. Bravura selbst taugt im Fließtext nicht: Es setzt die Zeichen wie im Notensystem mittig auf die Grundlinie, im Browser standen sie dadurch zu tief (geprüft in P1.06).
- Im Fließtext nutzen wir deshalb **Bravura Text** (Steinberg, SIL OFL 1.1), die SMuFL-Schrift für Text: ♭ ♮ ♯ stehen dort auf der Grundlinie und sind so hoch wie Großbuchstaben. Die volle Schrift hat 3 MB. Wir binden nur eine Teilmenge von 16 KB ein (♭ ♮ ♯ und das Doppelkreuz), erzeugt mit `tools/make-accidental-font.py`.
- Bravura hat einen reservierten Schriftnamen. Eine veränderte Fassung, etwa eine Teilmenge, darf nicht „Bravura“ heißen. Die Teilmenge heißt deshalb „Harmonia Accidentals“, Copyright und Lizenz bleiben in der Datei, der Lizenztext liegt daneben. Bravura für Notenbilder binden wir unverändert ein.
- Die Unicode-Doppelzeichen 𝄪 und 𝄫 stehen in Bravura Text tiefgestellt. `MusicText` ersetzt 𝄪 durch das SMuFL-Doppelkreuz (1,3-fach) und 𝄫 durch zwei Be. Der Screenreader liest den Originaltext.

## Formen, Abstände, Ebenen

- **Abstände:** Raster von 4 pt: 4, 8, 12, 16, 24, 32, 48. Bildschirmrand 20 pt.
- **Breiten:** Bis 900 pt ist der Inhalt höchstens 560 pt breit und zentriert. Ab 900 pt steht die Navigation links, der Inhalt wird bis 920 pt breit und bekommt zwei Spalten oder eine Randspalte von 344 pt. Lektionen und Einrichtung behalten eine schmale Lesespalte. Die Leiste einer Lektion nutzt die Breite, die der Einrichtung bleibt so schmal wie die Spalte.
- **Radien:** 8 Markierungen, 12 Eingaben, 16 Knöpfe und Antworten, 20 Karten, 28 Bühnen und Blätter von unten, rund für Chips und Schalter.
- **Tasten:** 4 pt Unterkante, 3 pt Weg beim Antippen, 1 pt Anheben unter dem Mauszeiger (`KEY`).
- **Ebenen:** Im Hellmodus weiche, leicht violett getönte Schatten unter ruhigen Karten. Im Dunkelmodus keine Schatten, höhere Ebenen sind heller. Was sich antippen lässt, hat eine Unterkante statt eines Schattens.
- **Touch-Ziele:** mindestens 48 × 48 pt, Hauptknöpfe 56 pt hoch. Einzige Ausnahme sind die Tasten der Klaviatur: Weiße Tasten sind mindestens 44 pt (Finger) bzw. 32 pt (Maus) breit, damit der ganze Ausschnitt ohne Schieben zu sehen ist. Größere Tasten stehen unter „Anpassen“.
- **Symbole:** Linien-Symbole mit 2 pt Strich und runden Enden, gefüllt für den aktiven Tab. Eigener kleiner Satz in `packages/ui` (`Icon`). Bibliotheken in P1.06 geprüft und verworfen:
  - Phosphor (MIT) hat Musik-Symbole und Füllvarianten. Einzelimporte liefern aber TypeScript-Quelltext, der unsere strengen Typregeln verletzt (`exactOptionalPropertyTypes`). Der Gesamtimport zieht alle rund 1.500 Symbole ins Bundle, weil Metro hier nicht tree-shaked.
  - Lucide (ISC) hat nur Linien und dasselbe Problem mit dem Gesamtimport.

## Bewegung

**Werte** (Umsetzung mit Reanimated 4):

| Was | Wert |
|---|---|
| Antippen | 100 ms |
| Zustandswechsel, Hereingleiten | 200 ms |
| Ein- und Ausblenden | 280 ms |
| Feier | bis 900 ms, danach Ruhe |
| Feder „sanft“ | Dämpfung 20, Steifigkeit 180 |
| Feder „federnd“ (Feedback) | Dämpfung 12, Steifigkeit 220 |
| Feder „straff“ (Tasten) | Dämpfung 38, Steifigkeit 700 |
| Ende einer Feder | bei 1 % des Wegs |
| Kurve hinein | `cubic-bezier(0.33, 1, 0.68, 1)` |
| Kurve hinaus | `cubic-bezier(0.55, 0, 1, 0.45)` |
| Kurve durch | `cubic-bezier(0.65, 0, 0.35, 1)` |

**Die wichtigsten Animationen:**

| Moment | Bewegung | Reduziert |
|---|---|---|
| Antippen | Taste sinkt 3 pt auf ihre Kante und federt zurück; Flächen ohne Kante gehen auf 96 % | kurz abdunkeln |
| Richtig | Antwort wird blaugrün, Leiste gleitet 28 pt herein, Haken springt auf, die Note im Fortschritt hüpft | Farbwechsel |
| Falsch | dasselbe in Rotorange, die richtige Taste springt hoch. Kein Wackeln, nie rot blinkend | Farbwechsel |
| Nächste Aufgabe, nächste Frage der Einrichtung | gleitet 28 pt herein, beim Zurückgehen von links, und ist dabei sofort bedienbar | steht sofort da |
| Fortschritt | die Notenlinien färben sich bis zur nächsten Note | springt auf den neuen Wert |
| Lektion geschafft | der Ring füllt sich, Noten fliegen einmal 900 ms als Konfetti | Ring gefüllt, kein Konfetti |
| Höraufgabe | die Notenlinien hinter dem Knopf schwingen wie Saiten, solange es klingt | Linien werden heller |
| Mittippen | die gelbe Taste sinkt bei jedem Schlag ein und leuchtet kurz auf | nur das Leuchten |
| Beispiele, Stücke, Satz und Chor | eine gelbe Marke folgt der klingenden Stelle, geplant auf der Audio-Uhr ([ADR 0006](../decisions/0006-audio-grundlage.md)); ein zu breites Notenbild schiebt sich mit | gleich, die Marke wechselt ohnehin ohne Gleiten |
| Tutor schreibt | die gelbe Note wandert über ein kleines Notenband, solange die Antwort kommt | die Note bleibt stehen |
| Uhr einer Prüfung oder eines Spiels | der Zeitbalken wird jede Sekunde kürzer; in den letzten zehn Sekunden wechseln Uhr und Balken in die Falsch-Farbe | springt auf den neuen Wert |
| Einrichtung | die Noten der Tonleiter lassen sich anspielen, die Linien schwingen 900 ms nach | nur Farbwechsel |

**Zur Ruhe kommen:** Eine Feder schwingt mathematisch lange unsichtbar nach. Sie endet deshalb bei 1 % ihres Wegs; „Weiter“ und die Antworten stehen so nach rund 0,3 Sekunden still statt nach 0,7.

**Schleifen** gibt es drei, alle an einen Vorgang gebunden: die Notenlinien einer Höraufgabe, solange sie klingt, die wandernde Note, solange der Tutor schreibt, und das gelbe Licht auf dem Startbildschirm im Web, solange die App lädt. Die gelbe Note auf dem Lernpfad und auf dem ersten Bildschirm atmet zweimal (je 2,4 s) und ruht dann: So bleibt die Bewegung unter den fünf Sekunden aus WCAG 2.2.2 und belastet das Gerät nicht dauerhaft.

**Nichts rutscht nach:** Eine Seite erscheint in einem Stück. Das Startbild bleibt, bis Lernstand und Tagesziel da sind, höchstens zwei Sekunden (`useStartData`). Karten, deren Inhalt vom Server kommt, zeigen bis dahin den letzten Stand. Ein Hinweis auf eine Wartezeit erscheint erst nach 0,4 Sekunden (`WaitNote`), sonst blitzt er nur auf.

**Text nicht einblenden:** Halb durchsichtiger Text verfehlt während der Blende den Kontrast. Blöcke gleiten deshalb höchstens herein.

**Bewegung reduzieren:** folgt der Systemeinstellung (`AccessibilityInfo` von React Native, reagiert auf Änderungen während die App läuft; im Web `prefers-reduced-motion`) und lässt sich in der App zusätzlich einschalten. Dann gibt es keine Bewegung über Strecken, keine Schleifen und kein Konfetti, nur Überblenden bis 150 ms und Farbwechsel.

**Haptik** (`expo-haptics`, in den Einstellungen abschaltbar). Im Web vibriert sie über den Browser, wo das Gerät es kann, am Desktop gar nicht:

- Antippen von Antworten und Tasten: leichter Impuls
- Richtig: Erfolgs-Rückmeldung
- Falsch: Warn-Rückmeldung. Sie ist kürzer als die Fehler-Rückmeldung (im Web zwei statt drei Impulse) und passt zum Prinzip „ermutigend“.

**Klang:** Die Gestaltung fügt keine Geräusche hinzu. Töne bei Antworten und ihre Abschaltung regelt [ADR 0096](../decisions/0096-klang-instrumente-und-vortrag.md).

## Marke

![App-Symbol](../../apps/mobile/public/icon-192.png)

- **Idee:** Zwei verbundene Noten bilden ein H. Der Balken ist der Querstrich und steigt an. Die zweite Note in Akzentfarbe steht für die zweite Stimme: zwei Stimmen, ein Klang. Dahinter läuft das Notenband.
- **Eine Quelle:** `tools/brand/art.mjs` zeichnet alles aus dem [Zeichen](bilder/logo-zeichen.svg) und den Farbtokens. `pnpm brand:build` erzeugt daraus die Symbole für iOS (hell, dunkel, eingefärbt), Android (adaptiv, einfarbig, Benachrichtigung) und Browser, das Startbild, das Web-Manifest und die Startseite im Web. Nach einer Änderung des App-Namens in `config/betreiber.json`, der Farben oder in `tools/brand` neu ausführen; `tools/brand/brand.test.mjs` meldet ein veraltetes Manifest, eine veraltete Startseite und fehlende oder falsch große Bilder.
- **E-Mail mit dem Anmeldecode:** `tools/brand/email.mjs` erzeugt `supabase/templates/email-code.html` aus App-Name, Farbtokens und Texten (`emailCode` in `packages/i18n`), ebenfalls mit `pnpm brand:build`. Der Code steht auf einer Taste vor dem Notenband, darunter dieselbe Anweisung auf Deutsch und Englisch. Mailprogramme laden Bilder und Schriften nicht von selbst, deshalb kommt die Vorlage ohne beides und ohne Links aus.
- **Wortmarke:** Zeichen links, App-Name in Figtree 800 mit −0,02 em Laufweite (`Logo` in `packages/ui`).
- **Kleinste Größe:** 16 px (geprüft bei 16, 32, 64 und 160 px, auf hellem und dunklem Grund). Das Browser-Symbol verzichtet dafür auf das Notenband.

## Kern-Screens

| Screen | Entscheidungen |
|---|---|
| **Einrichtung** | Eine Frage pro Screen, große Antwortkarten. Auf der Bühne liegt eine Tonleiter, die man anspielen kann; ihre gelbe Note zeigt den Schritt. Auf breiten Fenstern steht links die Bühne mit einem Satz zur App, rechts die Frage. Die erste Aufgabe hat dieselbe feste Leiste wie jede andere; Frage, Notenbild, Hörtaste, Antworten und „Prüfen“ passen zusammen in ein Fenster von 1440 × 720. |
| **Lernen** | Oben die Bühne „Heute lernen“ mit genau einem Knopf für die nächste Lektion, darunter der Lernpfad als Notensystem mit Titel und Stand je Einheit. Tagesziel, Einstufung und Filter stehen auf breiten Fenstern in der Randspalte. |
| **Aufgabe** | Fortschritt als Melodie, Frage, Notenbild, Antworten. „Hinweis“ und „Prüfen“ stehen fest unten; ein Hinweis erscheint in dieser Leiste, und die Antworten bleiben darüber sichtbar. Notennamen sind Klaviertasten, kurze Antworten stehen nebeneinander, auf breiten Fenstern drei oder vier in einer Zeile, lange untereinander. Auf dem Laptop zeigen Ziffern an den Antworten die passende Zifferntaste. |
| **Höraufgabe** | Violette Bühne mit großem Abspielknopf, dahinter die schwingenden Notenlinien. „Gerade nicht hören“ bleibt sichtbar (F12, [ADR 0006](../decisions/0006-audio-grundlage.md)). |
| **Eingabe** | Das Notenbild zeigt jede Eingabe sofort. Vorzeichen, Oktave und Löschen liegen als Tasten nebeneinander, die Klaviatur passt in die Breite. Schwarze Tasten tragen für den Screenreader beide Namen (cis¹ oder des¹). |
| **Rückmeldung** | Leiste in Richtig- bzw. Falsch-Farbe mit Symbol, Überschrift, Begründung und „Weiter“ an derselben Stelle wie „Prüfen“. Notenbild, Antworten und der Unterschied zur eigenen Antwort bleiben auf dem Laptop zusammen sichtbar. Wer die Regel nachliest, sieht sie sofort: Die Seite rückt sie über die Leiste, und die Begründung macht ihr so lange Platz. |
| **Ergebnis** | Bühne mit Ring, Satz und Belohnungen, darunter Können je Fähigkeit und Zahlen. Sätze zur Wiederholung stehen nur da, wenn es eine gab. Die nächste Lektion steht als Knopf in der Leiste. |
| **Üben** | Eine Bühne für den gemischten Übungssatz, darunter die Themen als gleich große Karten, dann „Gemeinsam und im Wettbewerb“ und „Vertiefen und ausprobieren“. Es erscheinen nur Bereiche, die im Build enthalten sind. |
| **Profil** | Bühne mit Name, Ziel und Anmeldung, darunter Kennzahlen als Kacheln und Einstellungen als Listen. |
| **Kaufseite** | Leistungen, Laufzeit, Preis und Verlängerung stehen klar da, „Käufe wiederherstellen“ ist sichtbar. Beide Laufzeiten liegen als Tasten nebeneinander, der volle Preis ist die größte Zahl. Umgerechneter Monatspreis und Ersparnis erscheinen nur, wenn der Anbieter Betrag und Währung liefert; der Monatspreis wird auf-, die Ersparnis abgerundet. Vorausgewählt ist das kürzere Abo. Gekauft wird nur in der festen Leiste, daneben steht immer ein ruhiger Rückweg. Kein Countdown, keine vorausgewählten Tricks ([monetarisierung.md](monetarisierung.md)). |

### Bereiche außerhalb des Lernpfads

Alle folgen demselben Aufbau: Startseite mit Bühne, Lauf ohne Ablenkung, Ergebnis mit dem nächsten Schritt.

| Bereich | Entscheidungen |
|---|---|
| **Theorie-Rush, Duelle** | Spielmodus als Tasten, darunter Regeln und Bestenliste. Im Lauf stehen Uhr, Punkte und drei Noten für die erlaubten Fehler fest oben; jeder Fehler leert eine Note. Im Duell zeigt ein Balken, wer vorn liegt. |
| **Ligen** | Sieben Noten von pp bis fff auf einem Band, das wie ein Crescendo wächst; die eigene Liga ist gelb. Die Rangliste nennt Aufstieg, Ligaerhalt und Abstieg mit Pfeil und Text. |
| **Tägliches Rätsel** | Die Woche ist ein Notenbild: eine Note je Tag, je schwerer, desto höher. Gelb ist heute, Haken zeigen die laufende Serie. |
| **Freunde** | Statt eines Namens hat jede Person ein Motiv aus vier Tönen. Die Wochenquest steigt als Tonleiter. Entfernen und Blockieren liegen in einem Blatt mit Nachfrage. |
| **Tutor** | Ein Gespräch: Frage rechts, Antwort links, das Feld unten in der Leiste mit der Zahl der Fragen für heute. Ohne Abo steht dort ein vorbereitetes Beispiel, das auch so heißt. |
| **Stimmgerät** | Der gehörte Ton steht als gelbe Note auf den Linien: seine Höhe sagt, welcher Ton es ist, seine Seite, wie genau er sitzt. Der letzte Ton bleibt blass stehen. |
| **Frei spielen** | Jede Taste wird sofort zur Note, mit Namen und Abstand zum vorigen Ton. Acht Töne bleiben stehen. Am Laptop spielen auch die Buchstabentasten. |
| **Wissensartikel** | Ein Abschnitt je Ansicht, Inhaltsverzeichnis und Weiterblättern in der Leiste. Die gelbe Note steht beim offenen Abschnitt, der zitierte ist gekennzeichnet. |
| **Prüfung** | Uhr und Zeitbalken fest oben, Hinweise bei fünf Minuten und einer Minute. Der Fortschritt zeigt nur, wie weit man ist, nicht was richtig war. |
| **Diktat** | Eine Klaviatur oder Notenwerte als Tasten; jede Eingabe steht sofort auf den Linien, ein Pfeil zeigt den nächsten Platz. |
| **Vierstimmiger Satz** | Partitur mit Funktionen darunter, Taktasten für die gewählte Stimme. Befunde führen zu ihrer Stelle, gleiche stehen zusammen. Fehlende Töne bleiben leer, ohne Pausenzeichen. |
| **Chor** | Vier Stimmen untereinander wie in einer Partitur. Beim Singen bleiben nur die eigenen Noten und vier Vorzähler auf der Bühne, danach zeigt jede Note ihren Verlauf. |
| **Zeitreise** | Ein Band durch die Epochen, jede in der Notenschrift ihrer Zeit; die fünfte Linie kommt nach dem Mittelalter dazu. Beim Hören läuft die gelbe Note in der alten und der heutigen Schreibweise mit. |
| **Stufe 5** | Übersicht nach Einheiten, ein angefangener Durchgang steht oben auf der Bühne. |

## Bausteine

Neue Seiten setzen sich aus diesen Teilen zusammen. Alles aus `packages/ui` und die wichtigsten Teile der App zeigt die Galerie.

| Aufgabe | Bausteine |
|---|---|
| Seite | `Page` (mit `pinned` für alles, was oben stehen bleibt), `SubPage`, `Section`, `Grid`, `Columns`, `SideColumn` |
| Bühne | `StagePanel`, `BannerStage` (Notenband mit eigenen Noten), `RestStage` (unterbrochen), `ResultStage` (Ergebnis), `ListenStage` (Höraufgabe), `AccountStage` (braucht ein Konto) |
| Tasten | `Button`, `KeyCard`, `ChoiceKeys` (Antworten), `TimeKeys` (Dauer), `TopicTile` (Bereich öffnen), `StageKey` (ruhige Taste auf der Bühne), `SettingKey` (Symbol), `Segments` |
| Feste Leiste | `Docked`, `StartDock` (Start), `StepDock` (Blättern), `CheckDock` und `FeedbackDock` (Aufgabe) |
| Noten | `ScoreFit` (passt sich ein), `ExampleMedia` (Lernbeispiel mit Klang), `ListenScore` (Notenbild mit Hörtaste daneben), `FollowedScore` (mitlaufende Markierung), `ColumnStaff` (eine Eingabe je Spalte), `GrandScore` (vier Stimmen), `NoteNames`, `StaffRibbon` |
| Lauf | `HudRow`, `GameClock`, `TimeBar`, `ScoreCount`, `Lives`, `TaskProgress` |
| Meldungen | `FeedbackBanner` (richtig, falsch, gezeigt), `ProblemCard`, `ProblemLine`, `WaitNote` (es dauert noch), `BottomSheet` für Rückfragen |

- **Texte nennen nur, was die Fassung enthält.** Was zu Tutor, Ligen und anderen abschaltbaren Bereichen gehört, steht hinter `enabledInRelease`.
- **Rückfragen** stehen in einem Blatt. Weitermachen ist die große Taste, der Schritt mit Folgen die flache.
- **Kürzere Ansicht am Handy:** Nebentasten wie „Rückgängig“ werden zu Symbolen mit demselben Namen für den Screenreader.
- **Schwarze Tasten** sind beim Spielen mindestens 24 pt breit, auch zwischen schmalen weißen (WCAG 2.5.8).
- **Tastaturfokus:** Der Rahmen steht im Web außen (`tools/brand/page.mjs`). Er liegt innen, wo ihn eine Kante abschneidet oder der Nachbar verdeckt: bei Zeilen in Karten (`focusInside`), scrollbaren Bereichen (`scrollStop`) und in der Navigation. Klaviertasten haben einen doppelten Rahmen, weil sie weiß, schwarz, violett oder gelb sein können. `quality.spec.mjs` vergleicht an jedem Halt das Bild mit und ohne Rahmen. Setzt das Programm den Fokus, dann nur über `focusOn`: Der Rahmen erscheint, wenn zuletzt die Tastatur benutzt wurde, nach einem Mausklick bleibt er weg. Safari gibt angeklickten Tasten keinen Fokus und würde ihn sonst zeichnen.

## Website

Die Startseite unter `/about/` verwendet dieselben Regeln: eine Bühne, Tasten, Notenband, Gelb für „hier geht es weiter“. Farben, Maße und Dauer kommen als CSS-Variablen aus den Tokens, die Zeichnungen aus `packages/ui/src/ribbon.ts`. Aufbau, Bilder und Befehle stehen in [store-auftritt-und-website.md](store-auftritt-und-website.md).

## Offen

- Name und Marke (P0.03, F16): Der Name ist ein Arbeitstitel. Nach der Entscheidung genügt `pnpm brand:build`.
- Prüfung in Safari und auf echten Geräten: Lesbarkeit der Schrift, Haptik, Bewegung, Ton, Symbol und Startbild in nativen Builds. Bisher lief die App nur in Chromium und in WebKit unter Linux.
- Eindruck echter Lernender: Bisher hat nur Claude die Gestaltung bewertet.
