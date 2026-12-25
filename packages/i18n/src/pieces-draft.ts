// Texte der Musikstücke (ADR 0097), Entwurf bis zur Freigabe. Reihenfolge der Hörstellen wie `spots`
// in packages/content/src/pieces-draft.ts; Prüfung in pieces.test.ts.

export const pieceMessages = {
  de: {
    pieces: {
      ode: {
        title: 'Ode an die Freude',
        work: 'Thema aus der 9. Sinfonie, 4. Satz',
        intro:
          'Im Finale seiner letzten Sinfonie lässt Beethoven Schillers Gedicht singen. Die Melodie kommt mit wenigen Tönen aus. Die meisten liegen direkt nebeneinander.',
        spot1:
          'Hier gibt es nur Tonwiederholungen und $t(glossary:melodicStep_other). Kein Sprung stört die Linie.',
        spot2:
          'Derselbe Anfang, aber ein anderer Schluss: Erst jetzt landet die Melodie auf dem Grundton D.',
        spot3:
          'Das Fis setzt einen Schlag zu früh ein und klingt über den $t(glossary:barline_one) hinweg weiter. Das überrascht, obwohl du die Melodie schon kennst.',
      },
      lindenbaum: {
        title: 'Der Lindenbaum',
        work: 'Lied aus dem Zyklus „Winterreise“, Singstimme',
        intro:
          '„Am Brunnen vor dem Tore“ kennen viele als Volkslied. Franz Schubert hat es 1827 als Kunstlied zu einem Gedicht von Wilhelm Müller geschrieben.',
        spot1:
          'Nach dem $t(glossary:pickup_one) fällt die Melodie über H, Gis und E. Das sind die drei Töne des E-Dur-Dreiklangs.',
        spot2:
          'Drei gleich lange Töne füllen einen Schlag: eine $t(glossary:triplet_one). Danach ist die Melodie zu Hause.',
        spot3:
          'Hier steht der höchste Ton des Ausschnitts. Von dort sinkt die Melodie eine ganze Oktave bis zum Schlusston.',
      },
      lascia: {
        title: 'Lascia ch’io pianga',
        work: 'Arie aus der Oper „Rinaldo“, Singstimme',
        intro:
          '„Lass mich weinen“, singt die gefangene Almirena. Händels Oper kam 1711 in London auf die Bühne.',
        spot1:
          'Nach zwei Tönen stockt die Melodie: Auf dem dritten Schlag steht jedes Mal eine $t(glossary:rest_one). Das klingt wie ein Schluchzen.',
        spot2:
          'Eine $t(glossary:triplet_one) führt hinauf zum G, dem höchsten Ton des Ausschnitts.',
        spot3:
          'Zum Schluss bewegt sich die Melodie nur noch in kleinen Schritten und kommt auf dem Grundton F zur Ruhe.',
      },
      sonata: {
        title: 'Klaviersonate in C-Dur',
        work: 'KV 545, 1. Satz, Beginn',
        intro:
          'Mozart nannte dieses Werk eine kleine Sonate für Anfänger. Hör zuerst beide Hände zusammen und dann jede für sich.',
        spot1:
          'Die rechte Hand beginnt mit C, E und G. Sie spielt also den C-Dur-Dreiklang nacheinander.',
        spot2:
          'Die linke Hand zerlegt jeden Akkord in der Folge tief, hoch, mittel, hoch. Diese Begleitung heißt Alberti-Bass.',
        spot3:
          'Links klingt jetzt kurz F-Dur, während die rechte Hand ihren höchsten Ton erreicht. Dann kehren beide zu C-Dur zurück.',
      },
      chorale: {
        title: 'O Haupt voll Blut und Wunden',
        work: 'Choral aus der Matthäus-Passion, erste zwei Zeilen',
        intro:
          'Die Melodie stammt von Hans Leo Haßler. Bach setzte sie für vier Stimmen. Jede Stimme hat dabei ihre eigene Linie. Wähle eine aus und verfolge sie.',
        spot1:
          'Die erste Zeile. Hör sie dreimal: erst alle Stimmen, dann nur den Bass, dann wieder alle.',
        spot2:
          'Der vorletzte Akkord enthält das Cis im Tenor und erzeugt Spannung. Der letzte löst sie in einen d-Moll-Dreiklang auf.',
      },
    },
  },
  'en-US': {
    pieces: {
      ode: {
        title: 'Ode to Joy',
        work: 'Theme from Symphony No. 9, 4th movement',
        intro:
          'In the finale of his last symphony, Beethoven has Schiller’s poem sung. The melody needs only a few pitches, and most of them are neighbors.',
        spot1:
          'There are only repeated notes and $t(glossary:melodicStep_other) here. No leap disturbs the line.',
        spot2:
          'The same opening with a different ending: only now does the melody land on its home note, D.',
        spot3:
          'The F♯ enters one beat early and keeps sounding across the $t(glossary:barline_one). It is a surprise even though you already know the tune.',
      },
      lindenbaum: {
        title: 'Der Lindenbaum (The Linden Tree)',
        work: 'Song from the cycle “Winterreise”, vocal line',
        intro:
          'Many people in German-speaking countries know this melody as a folk song. Franz Schubert wrote it in 1827 as an art song on a poem by Wilhelm Müller.',
        spot1:
          'After the $t(glossary:pickup_one), the melody falls through B, G♯ and E. These are the three notes of the E major triad.',
        spot2:
          'Three equal notes fill one beat: a $t(glossary:triplet_one). Then the melody arrives home.',
        spot3:
          'This is the highest note of the excerpt. From there the melody sinks a whole octave to its final note.',
      },
      lascia: {
        title: 'Lascia ch’io pianga',
        work: 'Aria from the opera “Rinaldo”, vocal line',
        intro:
          '“Let me weep,” sings the captive Almirena. Handel’s opera was first staged in London in 1711.',
        spot1:
          'After two notes the melody falters: there is a $t(glossary:rest_one) on the third beat each time. It sounds like a sob.',
        spot2: 'A $t(glossary:triplet_one) leads up to G, the highest note of the excerpt.',
        spot3:
          'At the end the melody moves only in small steps and comes to rest on its home note, F.',
      },
      sonata: {
        title: 'Piano Sonata in C major',
        work: 'K. 545, 1st movement, opening',
        intro:
          'Mozart called this work a little sonata for beginners. Listen to both hands together first, then to each one alone.',
        spot1:
          'The right hand begins with C, E and G. It plays the C major triad one note after another.',
        spot2:
          'The left hand breaks up each chord in the order low, high, middle, high. This accompaniment is called an Alberti bass.',
        spot3:
          'The left hand briefly moves to F major while the right hand reaches its highest note. Then both return to C major.',
      },
      chorale: {
        title: 'O Haupt voll Blut und Wunden (O Sacred Head)',
        work: 'Chorale from the St. Matthew Passion, first two lines',
        intro:
          'The melody is by Hans Leo Hassler. Bach set it for four voices, and each voice has a line of its own. Choose one and follow it.',
        spot1:
          'The first line. Hear it three times: all voices, then only the bass, then all voices again.',
        spot2:
          'The second-to-last chord has a C♯ in the tenor and creates tension. The last chord resolves it to a D minor triad.',
      },
    },
  },
  'en-GB': {
    pieces: {
      ode: {
        intro:
          'In the finale of his last symphony, Beethoven has Schiller’s poem sung. The melody needs only a few pitches, and most of them are neighbours.',
      },
      chorale: { work: 'Chorale from the St Matthew Passion, first two lines' },
    },
  },
} as const;
