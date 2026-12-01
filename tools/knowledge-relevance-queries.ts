import { knowledgeQueries } from './knowledge-queries.ts';
import { upperLevelKnowledgeQueries } from './knowledge-queries-v2.ts';
import { levelFiveKnowledgeQueries } from './knowledge-queries-level-five.ts';
import { knowledgeNegativeQueries } from './knowledge-negative-queries.ts';

export const locales = ['de', 'en-US', 'en-GB'] as const;
type Locale = (typeof locales)[number];

export interface RelevanceQuery {
  locale: Locale;
  question: string;
  article: string | null;
}
function localized(locale: Locale, [de, us, uk]: readonly [string, string, string]) {
  return locale === 'de' ? de : locale === 'en-US' ? us : uk;
}

const laterArticles = [...upperLevelKnowledgeQueries, ...levelFiveKnowledgeQueries].flatMap(
  ({ article, de, us, uk, deAlternate, usAlternate, ukAlternate }) => [
    { article, de, us, uk },
    { article, de: deAlternate, us: usAlternate, uk: ukAlternate },
  ],
);
export const tuning = {
  positive: locales.flatMap((locale) =>
    [...knowledgeQueries, ...laterArticles].map(({ article, de, us, uk }) => ({
      locale,
      article,
      question: localized(locale, [de, us, uk ?? us]),
    })),
  ),
  negative: locales.flatMap((locale) =>
    knowledgeNegativeQueries.map((questions) => ({
      locale,
      question: localized(locale, questions),
      article: null,
    })),
  ),
} satisfies Record<string, RelevanceQuery[]>;

// Authored independently of the score distributions. Only evaluate after a rule qualifies.
const holdoutPositive = [
  [
    'notation.l1.staff.article',
    'Wie erkenne ich beim ersten Lesen, ob ein Notenkopf zwischen zwei Linien liegt oder direkt auf einer Linie sitzt, und was erklärt mir dabei das Zeichen am linken Rand?',
    'When I open a score I can see dots on and between lines, but how can I work out which letter each dot means from the sign at the left?',
    'What do I use to name the little dots on and between the lines if the sign at the start of the stave is my only clue?',
  ],
  [
    'notation.l1.keyboard.article',
    'Wieso fehlt zwischen E und F eine schwarze Taste?',
    'Why is the space from B to C so small on a piano?',
    'Why are E and F neighbours on the piano with no black key in between?',
  ],
  [
    'rhythm.l1.pulse.article',
    'Gleichmäßig mitklopfen lernen',
    'Steady tapping beat',
    'Keep tapping evenly',
  ],
  [
    'intervals.l1.size.article',
    'Warum muss ich beim Abstand von F nach A auch das F mitzählen?',
    'What number do I call the distance from D to G if I count both letters at the ends?',
    'How do I count from F up to B if the first letter I play counts as one?',
  ],
  [
    'history.l1.sources.article',
    'Wenn ich wissen möchte, wie eine Komposition früher geklungen hat, was kann ich aus dem damaligen Notendruck und aus einer viel später entstandenen Einspielung jeweils lernen?',
    'If I have an old printed score and a new recording of the same piece, what different sorts of evidence do those two things give me?',
    'I have a printed copy from the composer’s lifetime and a recording made a century later, so how should I use each one as evidence?',
  ],
  ['notation.l2.spelling.article', 'Gis oder As?', 'G-sharp versus A-flat', 'G sharp or A flat?'],
  [
    'rhythm.l2.dotted-tied.article',
    'Wie schreibe ich einen Klang auf, der über den Taktstrich hinweg weitergehen soll, ohne dass man ihn danach noch einmal anschlägt?',
    'How do I write a sound that starts at the end of one measure and should still be ringing in the next without anyone playing it again?',
    'What tells a player to keep one note sounding across a bar line instead of starting it again?',
  ],
  [
    'scales.l2.major.article',
    'Warum brauche ich für D-Dur ein Cis, auch wenn ich auf C anfange, mir die Abstände auf der Klaviatur vorzustellen?',
    'Which piano keys make D sound like the same pattern as the scale starting on C, just a whole step higher?',
    'How can I move the pattern from C to D and keep the same arrangement of tones and semitones?',
  ],
  [
    'scales.l2.minor.article',
    'Warum höre ich in manchen a-Moll-Stücken ein Gis und in anderen einfach ein G?',
    'Why does a tune in A minor sometimes use G-sharp rather than G?',
    'Why do some tunes in A minor sharpen the note just below A?',
  ],
  [
    'chords.l2.inversions.article',
    'Bleibt ein C-Dur-Dreiklang derselbe Akkord, wenn unten plötzlich ein E erklingt?',
    'What changes when I play E under G and C, instead of keeping C at the bottom?',
    'If I move the C in a C major chord to the top, what do I call the new arrangement?',
  ],
  [
    'scales.l3.modes.article',
    'Welche weißen Tasten spiele ich, wenn D sich wie mein Zuhause anfühlen soll?',
    'If I use the white keys but make D feel like home, what kind of scale does that give me?',
    'What makes a tune on the white piano keys feel different when D is where it keeps coming home?',
  ],
  [
    'chords.l3.sevenths.article',
    'Wieso klingt der vierte Ton über einem Dreiklang je nach Abstand ganz anders?',
    'What is the difference between adding B and adding B-flat to a C major triad?',
    'What does changing the highest note from B to B flat do to a four-note chord built on C?',
  ],
  [
    'harmony.l3.cadences.article',
    'Wie erkenne ich am Ohr, ob ein Satz am Ende angekommen ist oder noch weitergehen möchte?',
    'How can I hear whether a phrase has come to rest or is still asking for another chord?',
    'How do I tell an ending that sounds like a full stop from one that still needs a reply?',
  ],
  [
    'forms.l3.designs.article',
    'Wenn dieselbe Melodie nach verschiedenen Zwischenteilen immer wiederkehrt, wie kann ich das Muster einer solchen Abfolge kurz beschreiben?',
    'What is the usual name for a piece that keeps bringing back the same tune between a series of different episodes?',
    'A tune keeps coming back in between several different sections, so how can I describe the overall plan without writing out every note?',
  ],
  [
    'rhythm.l4.complex.article',
    'Wie kann ich fünf Schläge in einen Takt einteilen, damit ich beim Spielen nicht verloren gehe?',
    'How can I count five beats by breaking them into a group of two and a group of three?',
    'What is a practical way to count a bar with five beats using smaller groups?',
  ],
  [
    'satz.l4.figured-bass.article',
    'Was sagen mir die kleinen Zahlen unter einem Bass darüber, welche Töne darüber erklingen sollen?',
    'How do I turn the little numbers printed under a bass note into notes above it?',
    'What do the little figures below the lowest line tell a keyboard player to put above it?',
  ],
  [
    'forms.l4.sonata.article',
    'Was unterscheidet den Teil mit der Rückkehr der Themen von dem Teil, in dem sie zerlegt und verändert werden?',
    'How do I tell which part of a movement plays around with the themes and which part finally brings them home?',
    'When the main tunes return near the end of a movement, how does that passage differ from the middle section where those tunes are developed?',
  ],
  [
    'counterpoint.l5.species.article',
    'Warum darf ich in einer Übung mit zwei gleichzeitig klingenden Stimmen nicht jeden Abstand auf der betonten Zählzeit stehen lassen?',
    'Why can’t I leave just any interval between the two lines in a note-against-note exercise?',
    'When I write one note against each note of a given line, how do I know which vertical distances the exercise permits?',
  ],
  [
    'contemporary.l5.serial.article',
    'Was bedeutet es, eine Reihe von zwölf Tonhöhen so zu verwenden, dass sie auch andersherum oder mit umgedrehter Richtung auftauchen kann?',
    'How can a piece keep the order of twelve pitches recognizable while turning the pattern upside down or playing it backward?',
    'How can a composer keep a series of all twelve pitches recognisable when it appears backwards or with each move turned upside down?',
  ],
  [
    'contemporary.l5.process.article',
    'Warum klingen zwei gleiche Schleifen plötzlich verschieden, wenn eine davon ein kleines bisschen schneller abgespielt wird?',
    'What happens if I start the same loop twice and let one copy move very slightly ahead of the other over time?',
    'Why do two copies of the same repeating pattern produce new sounds when one gradually moves ahead of the other?',
  ],
] as const;
const holdoutNegative = [
  [
    'Wo kann ich günstig Konzertkarten kaufen?',
    'Where can I get cheaper tickets for a concert next summer?',
    'Where can I buy affordable tickets for a gig next month?',
  ],
  [
    'Welche Kopfhörer rutschen beim Joggen nicht?',
    'best headphones for running',
    'What headphones stay put when I go for a run?',
  ],
  [
    'Wie spät ist es in Wien?',
    'What time is it in Vienna right now?',
    'What’s the local time in Vienna this evening?',
  ],
  [
    'Wie viel Spielzeit ist für Kinder am Nachmittag sinnvoll?',
    'How much time should kids spend playing outside after school?',
    'play time for kids',
  ],
  [
    'Wie finde ich einen ruhigen Platz in der Bibliothek?',
    'How can I reserve a quiet room at the public library?',
    'How do I book a quiet study room in a library?',
  ],
  [
    'Wie stelle ich beim Radiowecker die Uhr?',
    'How do I reset the clock on my old radio alarm?',
    'How do I set the time on a clock radio?',
  ],
  [
    'Kann ich Fahrräder in der Straßenbahn mitnehmen?',
    'Can I bring my bike on the streetcar?',
    'Can I take my bicycle on the tram at weekends?',
  ],
  [
    'Welches Brett ist für das Servieren von Käse geeignet?',
    'What kind of board should I use to serve cheese?',
    'What sort of board is best for serving cheese?',
  ],
  [
    'Wann ist die nächste Abholung der Altpapiertonne?',
    'When does the city pick up recycling in my neighborhood?',
    'When is the next paper recycling collection on my street?',
  ],
  [
    'Wie lege ich die erste Zeile in meiner Tabelle fest?',
    'How do I freeze the top row in a spreadsheet?',
    'How do I keep the top row visible in a spreadsheet?',
  ],
  [
    'Wie bekomme ich Flecken aus einem weißen Hemd?',
    'How do I remove a coffee stain from a white shirt?',
    'What removes a tea stain from a white shirt?',
  ],
  [
    'Wie schärfe ich eine stumpfe Gartenschere?',
    'How do I sharpen dull pruning shears?',
    'How do I sharpen a pair of blunt secateurs?',
  ],
  [
    'Wo beantrage ich einen neuen Reisepass?',
    'Where do I apply for a replacement passport?',
    'Where can I renew my expired passport?',
  ],
  [
    'Wie messe ich den Reifendruck beim Auto?',
    'How do I check tire pressure at a gas station?',
    'How do I check tyre pressures at a petrol station?',
  ],
  [
    'Welche Unterlagen brauche ich für den Mietvertrag?',
    'What paperwork do I need to rent an apartment?',
    'What paperwork do I need to rent a flat?',
  ],
  [
    'Wie entferne ich Kalk aus dem Wasserkocher?',
    'How do I descale an electric kettle?',
    'What do I use to remove limescale from a kettle?',
  ],
  [
    'Ist der Park bei starkem Regen geöffnet?',
    'Does the park close when there’s heavy rain?',
    'Will the park be open during heavy rain?',
  ],
  [
    'Kann ich eine gelieferte Jacke im Laden zurückgeben?',
    'Can I return an online clothing order at the store?',
    'Can I return a coat I bought online to the shop?',
  ],
  [
    'Warum beschlägt das Badezimmerfenster nach dem Duschen?',
    'Why does my bathroom mirror fog up after a shower?',
    'Why does the bathroom window mist up after a shower?',
  ],
  [
    'Wie gebe ich das Gepäck am Flughafen auf?',
    'How do I check a bag at the airport?',
    'Where do I drop off my luggage at the airport?',
  ],
] as const;

export const holdout = {
  positive: locales.flatMap((locale) =>
    holdoutPositive.map(([article, ...questions]) => ({
      locale,
      article,
      question: localized(locale, questions),
    })),
  ),
  negative: locales.flatMap((locale) =>
    holdoutNegative.map((questions) => ({
      locale,
      article: null,
      question: localized(locale, questions),
    })),
  ),
} satisfies Record<string, RelevanceQuery[]>;
