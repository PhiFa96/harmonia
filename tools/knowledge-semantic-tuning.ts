// W1 tuning only. Each triplet expresses the same intent in independently worded DE/US/UK.
import { KNOWLEDGE_LOCALES } from '../packages/content/src/knowledge.ts';

type Triplet = readonly [de: string, us: string, uk: string];
const positive: readonly (readonly [string, ...Triplet])[] = [
  [
    'notation.l1.staff.article',
    'Wie erkenne ich bei den fünf Strichen, welche weiße Taste gemeint ist?',
    'How do I turn a dot on one of those five lines into a letter I can play?',
    'I can read the letter once someone gives me a starting dot. How do I work out the others on the upper set of lines?',
  ],
  [
    'notation.l1.keyboard.article',
    'Links und rechts von den Zweierpäckchen auf dem Klavier sieht alles gleich aus. Wo fange ich an?',
    'Where do I put my finger to find the letter right before the two raised keys?',
    'How can I find my way around the piano using the little groups of black keys?',
  ],
  [
    'notation.l1.register.article',
    'Wie lese ich Kreise, für die auf den fünf Strichen oben kein Platz mehr ist?',
    'What are those tiny extra lines around a dot way above the usual five?',
    'I recognise the letter on the page but I keep playing it too low. How do the little lines outside the stave tell me which one to play?',
  ],
  [
    'rhythm.l1.pulse.article',
    'Wenn die Sängerin viele Wörter dazwischen quetscht, worauf soll mein Fuß weiter wippen?',
    'My foot speeds up every time the drummer adds a fill. What should it keep following?',
    'How do I keep tapping at the same pace while the singer fits in extra syllables?',
  ],
  [
    'rhythm.l1.values.article',
    'Das kleine Kästchen hängt am Strich. Muss ich da etwas spielen oder warten und wie lange?',
    'How do I know how long to stay quiet when the little black block shows up between notes?',
    'I can play the sounds, but how do I work out how much silent time to leave so the bar adds up?',
  ],
  [
    'rhythm.l1.simple-meter.article',
    'Die Zwei vor dem ersten vollen Abschnitt war ganz leise. Wie finde ich beim gemeinsamen Anfangen rechtzeitig rein?',
    'Before we all start playing, how do I use the spoken numbers to come in on time?',
    'Someone says a few numbers before we play together. How do I use them to land on the first beat?',
  ],
  [
    'intervals.l1.size.article',
    'Ich springe von D zu F. Zähle ich beide Buchstaben mit, wenn ich sagen will, wie weit das ist?',
    'I skip E when I go from D to F. Do both ends count when I name the gap?',
    'If one letter sits between the two I play, what number do musicians give that jump?',
  ],
  [
    'intervals.l1.first-qualities.article',
    'Von C zu E fühlt sich der Abstand anders an als von D zu F. Sind das nicht beides drei Buchstaben?',
    'How can C to E be a bigger jump than D to F if I count three letter names both times?',
    'I counted the same number of letters for D to F and C to E. Why do the two gaps sound different?',
  ],
  [
    'aural.l1.pulse-rhythm.article',
    'Zwei Leute klatschen hintereinander. Wie höre ich, ob einer nur schneller ist oder die Abfolge anders macht?',
    'Two clapping clips sound similar. How do I tell if the taps fall in the same places?',
    'Can I listen for where the handclaps land instead of trying to remember how loud they were?',
  ],
  [
    'aural.l1.pitch-intervals.article',
    'Wie kann ich ohne Klavier sagen, ob die zweite gesungene Silbe höher ist oder tiefer?',
    'When someone sings twice, how do I tell which sound goes up without looking at the notes?',
    'My teacher plays two sounds behind me. How can I tell whether the second has gone down?',
  ],
  [
    'history.l1.sources.article',
    'Ich habe ein altes Foto und eine Aufnahme. Was kann jedes davon über diesen Abend verraten?',
    'What can an old concert handbill tell me that the audio from that night cannot?',
    'I found a recording and the old concert programme. Which clues can I get from each one?',
  ],
  [
    'history.l1.overview.article',
    'Wie sortiere ich drei alte Hörbeispiele grob in die richtige Reihenfolge, wenn keine Jahreszahlen dabeistehen?',
    'How can I start putting old pieces in time order just from the kind of music and where it was used?',
    'I have a few pieces from different centuries. What should I listen for before I try to put them on a timeline?',
  ],
  [
    'fundament.reading-and-listening.article',
    'Beim ersten Notenrätsel soll ich denselben Sprung einmal sehen und einmal hören. Wie verknüpfe ich die beiden Aufgaben?',
    'How can I practice spotting a gap on paper and then recognizing that same gap by ear?',
    'I can point to the second note on a page. How do I practise linking that picture to what I hear?',
  ],
  [
    'notation.l2.clefs-registers.article',
    'Beim Klavier steht das C mal zwischen den zwei Zeilenpaketen. Ist es für beide Hände dieselbe Taste?',
    'The left and right hands have different signs at the start. How can that note in between be the same piano key?',
    'The two staves look as though they each have their own middle C. Are they actually pointing to one key?',
  ],
  [
    'notation.l2.spelling.article',
    'Wieso darf ich bei derselben schwarzen Taste im Lied nicht immer denselben Buchstaben hinschreiben?',
    'When two names land on the very same black piano key, how do I know which one to put on paper?',
    'I hit the right black key, but my teacher marked the written name wrong. What decides which letter belongs there?',
  ],
  [
    'rhythm.l2.dotted-tied.article',
    'Neben meinem Notenkopf steht ein Punkt, beim nächsten ist ein Bogen. Wann soll mein Finger liegen bleiben?',
    'Does the dot next to a note do the same thing as the curved line joining it to the next one?',
    'When do I hold a sound across the bar line, and is that the same as the dot beside a crotchet?',
  ],
  [
    'rhythm.l2.subdivision.article',
    'In dem Stück passen sechs kleine Schläge hinein, aber ich spüre nur zwei große. Wie zähle ich das?',
    'The page says six over eight and I hear a two-step sway. Where do the little beats fit?',
    'Why does this tune with six little counts feel like two big beats rather than six foot taps?',
  ],
  [
    'intervals.l2.qualities-build.article',
    'Wie finde ich den zweiten Ton, wenn mir jemand erst einen Startton und dann den Namen des Sprungs gibt?',
    'If I am given the start note and told the exact kind of gap to build, how do I pick the written end note?',
    'How do I put a named gap above a given letter without choosing the wrong spelling for the top note?',
  ],
  [
    'intervals.l2.inversion.article',
    'Wenn ich den unteren Ton hochsetze, sodass er jetzt oben liegt, wie nenne ich den neuen Abstand?',
    'I swap which of the two pitches is on top by moving one up. How does that change the number of the gap?',
    'What happens to the size and kind of a gap when I lift the lower sound by eight notes?',
  ],
  [
    'scales.l2.major.article',
    'Ich kenne die weiße Reihe ab C. Wie bekomme ich denselben fröhlichen Verlauf von einer anderen Taste aus?',
    'How do I move the familiar bright C pattern to F without copying only the white keys?',
    'Starting on a different piano key, how can I keep the same pattern of big and small steps as the bright tune I know?',
  ],
  [
    'scales.l2.minor.article',
    'Warum ist bei der dunkleren Tonleiter ein Ton kurz vor der Heimkehr manchmal höher und manchmal nicht?',
    'My sad-sounding scale uses a different last step in two exercises. Why are both allowed?',
    'In the darker scale, why might the note just below home change between going up and coming down?',
  ],
  [
    'scales.l2.keys.article',
    'Wie finde ich die Mollheimat, die zu genau denselben dauerhaft erhöhten Tönen wie eine Durheimat gehört?',
    'How can two different home notes share the same bunch of marks at the left of the music?',
    'What is the link between a bright and darker key that carry the same marks on every stave?',
  ],
  [
    'scales.l2.key-reading.article',
    'Woher weiß ich beim ersten Blick auf den Notenanfang, für welche Buchstaben die kleinen Kreuze ständig gelten?',
    'At the beginning of the line I see marks on different heights. Which letter names do they affect when I play?',
    'How do I read which letters are changed by the little signs at the start of the upper stave?',
  ],
  [
    'chords.l2.qualities.article',
    'Ich staple drei Töne. Was muss ich in der Mitte verschieben, damit es weniger hell klingt?',
    'When I have three notes stacked up, what changes if I move the middle one down a piano key?',
    'How can two three-note stacks share the bottom and top sounds but have a different character?',
  ],
  [
    'chords.l2.inversions.article',
    'Das klingt immer noch nach demselben Dreierklang, obwohl unten plötzlich ein anderer Ton liegt. Wie geht das?',
    'How can the same three pitches make the same chord name when a different one is at the bottom?',
    'If the lowest pitch changes but the three letters stay, why might the chord still have the same home letter?',
  ],
  [
    'aural.l2.rhythm-detail.article',
    'Beim Hören weiß ich nicht, ob vor dem letzten Schlag eine längere Note steckt oder nur eine winzige Lücke. Wie gehe ich vor?',
    'I can tap the big beat but miss the little short sound before it. How can I listen for what is missing?',
    'How can I hear whether a sound is held or there is a separate short attack before the next strong beat?',
  ],
  [
    'aural.l2.melody.article',
    'Die Folge ist weg, bevor ich sie nachsingen kann. Wie merke ich mir kleine Tonbewegungen beim Zuhören?',
    'I forget the tune before I can sing it back. How do I listen to it in smaller bits?',
    'Rather than memorising every pitch at once, what can I listen for in the little tune my teacher plays?',
  ],
  [
    'scales.l3.modes.article',
    'Mit denselben Tasten klingt die Melodie anders, wenn ein anderer Ton der Ruhepunkt ist. Was passiert da?',
    'I play the same pool of white keys, but a different note feels like home. How can that change the sound?',
    'Why can two tunes use the same seven notes but feel different when they settle on different ones?',
  ],
  [
    'chords.l3.sevenths.article',
    'Was macht der vierte Ton oben drauf mit dem Druck, dass der Akkord sich weiterbewegen möchte?',
    'How does adding a fourth note to my three-note stack make it want to go somewhere?',
    'Why does that extra pitch on top of a three-note pile make its ending feel less settled?',
  ],
  [
    'harmony.l3.functions.article',
    'Warum fühlt sich ein Akkord wie Zuhause an und ein anderer so, als würde er mich dorthin ziehen?',
    'How do I describe the job a chord does on the way home, even when I transpose the song?',
    'If I change key, how can the chords keep doing the same jobs on the way to a resting place?',
  ],
  [
    'harmony.l3.cadences.article',
    'Woran merke ich am Ende von vier Takten, ob das wie ein Punkt oder wie ein Komma gemeint ist?',
    'The line stops for a second but still feels unfinished. What can the chords just before the pause tell me?',
    'Why does the end of one musical sentence feel like a full stop while another still wants to carry on?',
  ],
  [
    'harmony.l3.modulation.article',
    'Wann ist der kurze Ausflug zu einem neuen Ruheton lang genug, dass sich die Heimat wirklich verschoben hat?',
    'How do I tell whether a song has moved home for real or just briefly borrowed a new-sounding chord?',
    'When does a brief visit to another chord begin to sound like the music has settled somewhere new?',
  ],
  [
    'forms.l3.phrases.article',
    'Wie finde ich beim Mitsingen die Stellen, an denen die Melodie sozusagen Luft holt?',
    'How can I split a tune into pieces that sound like questions or answers?',
    'Where does a tune seem to breathe, even if nobody is singing it?',
  ],
  [
    'rhythm.l4.complex.article',
    'Die Gruppe klatscht drei gleichmäßige Schläge, ich passe zwei in dieselbe Zeit. Wie bleibt man zusammen?',
    'How do two players fit different numbers of evenly spaced taps into the same span and still meet at the end?',
    'One hand keeps making two taps while the other makes three. How can I line up their starting points?',
  ],
  [
    'satz.l4.voice-leading.article',
    'Ich ändere den Akkord. Wie kann jede einzelne Stimme trotzdem eine vernünftige kleine Melodie behalten?',
    'When the harmony changes, how do I keep each singer moving naturally instead of making them all leap?',
    'How can I join two chords so the individual parts are still comfortable to sing?',
  ],
  [
    'forms.l4.sonata.article',
    'Die Musik stellt zuerst zwei Ideen vor, zerlegt sie und bringt sie am Ende wieder. Wie deute ich die Rückkehr?',
    'Why does the second tune come back in a different place harmonically near the end of the piece?',
    'I hear an opening idea, a stretch that pulls it apart and then the beginning returns. How do I make sense of that shape?',
  ],
  [
    'acoustics.l4.tuning.article',
    'Zwei fast gleiche Töne machen ein Wabern. Was verrät mir die Geschwindigkeit davon beim Stimmen?',
    'When two strings sound nearly the same pitch, what does the speeding-up wobble tell me?',
    'Why do I hear a little pulsing sound when two pitches are almost together, and how can I use it to tune?',
  ],
  [
    'counterpoint.l5.species.article',
    'Ich soll zu einer vorgegebenen Melodie zuerst immer genau einen Ton setzen. Worauf achte ich bei den zwei Linien?',
    'My assignment gives me a fixed tune and asks for one note against each of its notes. How do I shape the two parts?',
    'When there is one sound in my new line for every sound in the tune I was given, what should I check between the lines?',
  ],
  [
    'contemporary.l5.serial.article',
    'Ich habe eine Reihenfolge aller zwölf Töne. Welche Varianten entstehen bloß durch rückwärts lesen oder Spiegeln?',
    'If I write down all twelve pitch classes in an order, how can I turn that list backwards or upside down and still use it?',
    'What ways can I reuse an ordered list of twelve sounds without simply starting the list again?',
  ],
  [
    'contemporary.l5.process.article',
    'Zwei kurze Schleifen wiederholen sich, eine rutscht langsam vor. Wie lässt sich dieser Ablauf beschreiben?',
    'Two players repeat the same tiny pattern but one gradually slips ahead. How do I mark what changes?',
    'What am I hearing when a repeated cell slowly drifts against another copy of itself?',
  ],
];

// The first 12 intents are plausible lexical distractors near the music catalogue.
const near: readonly Triplet[] = [
  [
    'Wie zählt der Schiedsrichter die Sekunden beim Boxen?',
    'How does a boxing referee count a knockdown?',
    'When does a referee start counting after a boxer is knocked down?',
  ],
  [
    'Ist dieser Blauton auf dem Bildschirm wärmer oder kälter?',
    'Which shade of blue looks warmer on a phone display?',
    'What makes a blue colour look warm under the shop lights?',
  ],
  [
    'Wie treffe ich in einer Beschwerde den richtigen Ton?',
    'How can I make my complaint sound firm without being rude?',
    'What tone should I take in a letter to the council about the bins?',
  ],
  [
    'Was sollte ich für ein gebrauchtes Digitalpiano bezahlen?',
    'Is this used keyboard worth buying with a broken display?',
    'How much should I budget for a second-hand digital piano?',
  ],
  [
    'Wie wechsle ich den klemmenden Knopf an meiner Trompete?',
    'How can I fix a valve that sticks on my trumpet?',
    'My trumpet valve will not return after I press it. How should I get it repaired?',
  ],
  [
    'Wie war die Kindheit eines bekannten Opernsängers?',
    'Where did this famous opera singer grow up?',
    'Which school did the well-known opera singer go to as a child?',
  ],
  [
    'Darf ich zehn Sekunden aus einem Lied in meinem Werbevideo verwenden?',
    'Is a short song clip legal in an ad I put online?',
    'Can I use a few seconds of this song in a commercial video without permission?',
  ],
  [
    'Wie kündige ich mein Familienabo beim Musikstreaming?',
    'Where do I cancel the family plan on my music streaming account?',
    'How can I end my family music subscription before the next bill?',
  ],
  [
    'Welcher Vorhang dämpft das Echo im leeren Treppenhaus?',
    'Which curtains cut the echo in a concrete stairwell?',
    'What material should I add to stop voices echoing in a communal stairway?',
  ],
  [
    'Was ist eine sinnvolle Schrittzahl pro Minute beim Joggen?',
    'What cadence should I run at to avoid getting tired too soon?',
    'How many steps a minute should a new runner aim for?',
  ],
  [
    'Wer besitzt die Rechte an der Aufnahme eines alten Konzerts?',
    'Who owns the rights to footage of a concert recorded by the venue?',
    'Does a venue own the copyright in a live gig recording it made?',
  ],
  [
    'Welcher Messwert zeigt, ob die Klimaanlage zu laut für das Büro ist?',
    'What noise level should I measure for an office air conditioner?',
    'How can I tell whether the hum from the office ventilation exceeds the allowed limit?',
  ],
];
const unrelated: readonly Triplet[] = [
  [
    'Wie lange bleibt gekochter Reis im Kühlschrank haltbar?',
    'Can I still eat rice I cooked two days ago?',
    'How long can cooked rice keep in the fridge?',
  ],
  [
    'Wie schicke ich eine zu kleine Jacke an den Händler zurück?',
    'What is the easiest way to return a jacket that does not fit?',
    'How do I send back an online coat order that came up too small?',
  ],
  [
    'Welche Tomaten wachsen auf einem schattigen Balkon?',
    'Can any tomato variety grow on a shaded patio?',
    'Is there a tomato that will do well with hardly any sun on my balcony?',
  ],
  [
    'Warum tropft Wasser aus der Kühlschranktür?',
    'What causes a refrigerator door to leak water?',
    'What should I check when water drips out of my fridge door?',
  ],
  [
    'Wie organisiere ich Dateien für eine gemeinsame Steuererklärung?',
    'How should I organize receipts for a joint tax return?',
    'What is a sensible way to organise receipts for a tax return with my partner?',
  ],
  [
    'Wie bekomme ich Sand aus einem Rucksack?',
    'How do I clean beach sand out of a backpack?',
    'What is the best way to get the sand out of my rucksack after a trip?',
  ],
  [
    'Wann lohnt sich eine Regenjacke statt eines Schirms?',
    'When is a rain jacket more practical than an umbrella?',
    'In what conditions should I take a waterproof instead of a brolly?',
  ],
  [
    'Was heißt es, wenn die Spülmaschine dreimal piepst?',
    'Why does my dishwasher beep three times after I close the door?',
    'What do three beeps from a dishwasher mean when a wash should start?',
  ],
];

function localized([de, us, uk]: Triplet) {
  return [
    { locale: KNOWLEDGE_LOCALES[0], question: de },
    { locale: KNOWLEDGE_LOCALES[1], question: us },
    { locale: KNOWLEDGE_LOCALES[2], question: uk },
  ];
}

export const tuning = {
  positive: positive.flatMap(([article, ...questions]) =>
    localized(questions).map(({ locale, question }) => ({ locale, article, question })),
  ),
  negative: [near, unrelated].flatMap((questions, group) =>
    questions.flatMap((row) =>
      localized(row).map(({ locale, question }) => ({
        locale,
        article: null,
        question,
        near: group === 0,
      })),
    ),
  ),
};
