import levelFiveExercise from './level-five-exercise.json' with { type: 'json' };
import choirExercise from './choir-exercise.json' with { type: 'json' };
import partWritingExercise from './part-writing-exercise.json' with { type: 'json' };
// Englisch (UK): nur Abweichungen von en-US, der Rest kommt aus en-US.
// Fachbegriffe (crotchet, bar …) nicht hier, sondern im Glossar überschreiben.

import type { PartialMessages } from './types.ts';
import { contentMessages } from '@harmonia/i18n/content-messages';
import levelThreeExercise from './level-three-exercise.json' with { type: 'json' };
import levelFourExercise from './level-four-exercise.json' with { type: 'json' };

export const enGB = {
  mastery: {
    newSkills: 'Newly practised',
  },
  today: {
    weaknessTitle: 'Practise your weak spots',
    weaknessAction: 'Practise now',
  },
  adaptive: {
    weaknessTitle: 'Practise weak skills',
    weaknessEmpty:
      'First answer a few questions independently. Once a skill you have reached has at least two answers, you can practise it here.',
    weaknessStart: 'Start focused practice',
    practiceResult:
      'Your independent answers help select future questions. This practice session does not unlock lessons or award XP or coins.',
  },
  operatorAdmin: {
    field_operator_representative: 'Authorised representative',
  },
  tuner: {
    dockNote: 'Your sound is analysed on this device only.',
  },
  friends: {
    ownMotif: 'Your $t(glossary:motif): {{notes}}. This is how friends recognise you.',
  },
  billing: {
    ends: 'Cancelled. Access until {{date}}.',
    renewal:
      'Renews automatically at the displayed price until cancelled. The purchase confirmation shows the binding terms.',
    canceled: 'Purchase cancelled.',
  },
  tutor: {
    practice: 'Practise freely',
    error_unavailable: 'The AI tutor is currently unavailable. You can continue practising.',
  },
  motivation: {
    goalReached: 'Daily goal reached. Well practised!',
    remindersBody:
      'A friendly reminder at your chosen local time if you have not practised today. At most one per day, with quiet hours from 9 PM to 8 AM.',
    travel: 'Your streak accounts for time zone changes when travelling.',
  },
  content: contentMessages['en-GB'],
  flow: {
    mixRepeat_one: '{{count}} revision question',
    mixRepeat_other: '{{count}} revision questions',
    errorPractice: 'Practise mistakes with a new variation',
  },
  learn: {
    unavailable: 'New lessons are being prepared. You can already practise freely.',
  },
  exam: {
    programTitle: 'Programme',
    leaveHint: 'The clock keeps running. A cancelled attempt is not saved and cannot be resumed.',
  },
  path: {
    // M5-K6 H-13: en-US schreibt toward, en-GB behält towards.
    passed: 'Passed: {{correct}} of {{total}} tasks count towards unlocking.',
    testedHint:
      'Available through your placement estimate. You can practise these lessons at any time; they count as passed only after a passing attempt.',
  },
  placement: {
    unavailable:
      'The placement test needs reviewed course exercises. None are available in this app version yet. You can practise freely meanwhile.',
    testedHint:
      'Units estimated as tested remain available for optional practice. They do not count as completed lessons.',
  },
  profile: {
    licenses: 'Licences',
    fsrsLicense:
      'Review scheduling: ts-fsrs 6.0.1 © 2026 Open Spaced Repetition, MIT License. Full licence text under Legal & information.',
  },
  piano: {
    settings: 'Customise',
  },
  exercise: {
    ...choirExercise['en-GB'],
    ...partWritingExercise['en-GB'],
    // Stufen 3 und 4: Aufgaben-, Hinweis- und Erklärtexte mit britischer Schreibweise.
    ...levelThreeExercise['en-GB'],
    ...levelFourExercise['en-GB'],
    ...levelFiveExercise['en-GB'],
    // M5 N-D4: britische Schreibweise.
    contextPartials: 'Idealised partials {{lower}} and {{upper}} above the same fundamental',
    // M5 N-D3: semitone statt half step.
    'contextExplain_leading-tone-target':
      '{{altered}} is not part of C major and moves up a semitone to the next note. This points to a possible new tonic; only a cadence and what follows can confirm it.',
    // M5-K4 S-5: en-US schreibt neighbor/program, en-GB behält die britischen Formen.
    contextSocial_neighbourhood:
      'Fictional neighbourhood report, {{year}}: African American musicians organise local performances and exchange musical ideas within their community.',
    'contextHint2_source-comparison_advertised-performed':
      'A programme states what is planned. A report describes what happened. Check which role each claim has.',
    'contextExplain_source-comparison_advertised-performed':
      'The programme documents only the announcement; the report describes the performance itself. What was planned and what happened are different claims, even when the years match.',
    'contextComparison_advertised-performed':
      'A programme from {{year}} advertises performing forces. A report from {{secondYear}} describes the forces that actually performed at the same event.',
    // M5-K6 H-13: en-US schreibt toward/upward, en-GB behält towards/upwards.
    'contextHint1_fifth-neighbour':
      'An ascending fifth shifts the signature one step towards sharps. This can first remove an existing flat.',
    'contextHint2_fifth-neighbour':
      'Moving down a fifth goes one step towards flats. This can first remove an existing sharp.',
    question_SING_INTERVAL: 'Listen to the starting pitch, then sing {{interval}} upwards.',
    voiceHint1_SING_INTERVAL:
      'Listen to the starting pitch and hum along. The number in the $t(glossary:interval_one) name tells you how many note names to count upwards.',
    knowledgeHint_scales:
      'Compare consecutive semitone steps upwards. Classical melodic minor is explicitly considered in its ascending form here.',
    'contextExplain_fifth-neighbour':
      'Neighbouring circle-of-fifths positions differ by exactly one signature step. Tonic and mode are considered together.',
    'contextHint2_popular-source_programme':
      'Is a programme printed before or after the event? Consider what it therefore cannot know yet.',
    'contextHint2_jazz-source':
      'A recording documents its recorded sound; a programme an announcement; a report its author’s view.',
    listeningExplanation_observation:
      'The statement ‘{{answer}}’ can be checked in the sound example. Date and performance venue cannot be established from it alone. This is an original piano teaching model, not a historical recording.',
    harmonyStart: 'Practise harmony and dictation',
    tonalityStart: 'Practise scales and key signatures',
    tonalityIntro:
      'Twelve questions: identify and write major and minor scales, recognise key signatures and build them yourself.',
    // Britische Kadenznamen, siehe Glossar (cadenceAuthentic usw.).
    cadence_authentic: 'Perfect cadence (V–I)',
    cadence_half: 'Imperfect cadence (I–V)',
    cadence_deceptive: 'Interrupted cadence (V–vi)',
    intro:
      'Practise note names and intervals. Choose an answer and check it. Hints guide you step by step.',
    hearingPaused:
      'Listening questions are skipped in this practice set. You can practise them with headphones in your next set.',
    rhythmPracticeFinished: 'Practice round complete. Practise again or switch to the test run.',
    rhythmPracticeIntro:
      'Practise the $t(glossary:measure_one) without scoring, slower if you like. Practising counts as help for this question.',
    // Stufe 2: britische Fachwörter in neuen Quellenaufgaben.
    'contextQuestion_crossbar-duration':
      'How many crotchet values does the first pitch last across the bar line?',
    'contextHint1_crossbar-duration':
      'Follow the tie into the next bar. Silence before the first pitch is not part of its sounding duration.',
    'contextHint2_crossbar-duration':
      'Add the last note value of the first bar and its tied continuation at the start of the second.',
    'contextExplain_crossbar-duration':
      'The bar line does not interrupt the tie. There is only one onset; both note values add to one sounding duration.',
    'question_listening_rhythm-completion':
      'Listen to the complete bar. Which cell supplies the missing fourth crotchet beat in the written outline?',
    'listeningExplanation_rhythm-completion':
      'The first three crotchet beats match the outline. The final cell is compared with the actual sound of beat four. Answer: {{answer}}.',
    listeningOutline: 'Outline: beat four is missing. Each option spans one crotchet value.',
    contextEvent: 'Bar {{measure}}, event {{index}}: {{duration}}. {{positions}}',
    contextFraction: '{{fraction}} × crotchet value',
    'contextFeature_dance-suite': 'suite of stylised dances',
    'contextFeature_programme-music': 'orchestral work with an extramusical programme',
    'contextQuestion_accidental-scope':
      'Name note {{target}}, including its octave. Check bar lines, naturals and register.',
    'contextHint1_accidental-scope':
      'An accidental applies within the bar to the same letter name in the same octave.',
    'contextHint2_accidental-scope':
      'At the bar line, the key signature applies again. A natural cancels the alteration previously in force.',
    'contextExplain_accidental-scope':
      'The target note’s actual spelling accounts for the accidental state in its bar and register.',
    'contextQuestion_dotted-duration': 'How many crotchet values does the first dotted note last?',
    'contextHint2_dotted-duration':
      'Dotted quaver = quaver + semiquaver; dotted crotchet = crotchet + quaver.',
    'contextQuestion_tied-duration':
      'How many crotchet values does the first pitch last, including all its ties?',
    'contextHint2_tied-duration':
      'Add only the tied note values. Exclude rests; crossing a bar line does not end the tie.',
    'contextExplain_tied-duration':
      'The checked tie chain has one onset. Its continuous duration is the sum of its tied values, including across a bar line.',
    contextQuestion_syncopation:
      'Does a note start between crotchet beats and continue past the next beat?',
    contextHint2_syncopation:
      'A quaver on the second half alone is insufficient: its sound must cross the following beat.',
    contextExplain_syncopation:
      'This introductory question checks whether a pitch starting between beats continues across the following crotchet beat.',
    'contextQuestion_triplet-duration':
      'How many crotchet values do the first three quavers under the triplet number 3 occupy together?',
    'contextHint1_triplet-duration':
      'A quaver triplet has three equal quavers in the time of two ordinary quavers.',
    'contextHint2_triplet-duration':
      'Each triplet quaver is 1/3 of a crotchet. Add the three triplet notes, excluding the following note.',
    'contextExplain_triplet-duration':
      'The 3:2 ratio shortens each quaver to two thirds of its ordinary value. Three together equal exactly one crotchet value.',
    'contextHint1_scale-pattern': 'Count piano-key steps: tone = 2, semitone = 1.',
    'contextHint2_scale-pattern': 'A major scale has its semitones between degrees 3–4 and 7–8.',
    // Ende Stufe 2.
    question_NOTE_PLACE:
      'Write {{note}} on the empty $t(glossary:staff_one). Check its accidental and octave.',
    grandStaffHint1:
      'Find the $t(glossary:staff_one) containing the note. The upper $t(glossary:staff_one) uses the $t(glossary:trebleClef_one); the lower one uses the $t(glossary:bassClef_one).',
    grandStaffHint2:
      'C4/c¹ lies on the first $t(glossary:ledgerLine_one) below the upper $t(glossary:staff_one) and the first above the lower $t(glossary:staff_one). Both spellings belong to the same key.',
    grandStaffDescription:
      'Grand stave: treble clef above, bass clef below. {{description}} The $t(glossary:staff_one) in {{silent}} contains a whole-bar rest.',
    type_interval_semitones: 'Count semitones',
    question_interval_semitones:
      'How many semitones separate the two written pitches? Count the moves between adjacent piano keys. The starting key counts as 0.',
    question_interval_quality:
      'What is the full name of the written interval? Check its number and distance in semitones.',
    question_interval_perfect:
      'Is the written interval a perfect fourth, perfect fifth or perfect octave? Check both its number and semitone distance.',
    intervalReadingExplanation_perfect:
      '{{from}} → {{to}}: interval number {{count}}, sounding distance {{distance}}. A perfect fourth has 5 semitones, a perfect fifth 7 and a perfect octave 12. Number and distance must both fit. Answer: {{answer}}.',
    intervalReadingHint_semitones_1:
      'Begin at the first marked key with 0. Each move to the next key counts 1, regardless of key colour.',
    intervalReadingHint_semitones_2:
      'E to F and B to C have no intervening black key: one semitone. Other adjacent white keys have a black key between them: two semitones.',
    intervalReadingHint_quality_1:
      'Count the letter-name positions first, including the start and destination. Then find the semitone distance between the pitches.',
    intervalReadingHint_perfect_1:
      'A fourth or fifth letter-name position alone is not enough. Also check the number of semitones.',
    intervalReadingHint_perfect_2:
      'Compare number and distance: fourth 4 with 5 semitones, fifth 5 with 7, octave 8 with 12. A distance of 6 semitones meets none of these conditions.',
    intervalReadingHint_direction_1:
      'Read the left notehead first, then the right. Compare their height on the stave.',
    knowledgeStart: 'Practise knowledge, matching and ordering',
    knowledgeHistoryDefinition_evidence_metadata:
      'A labelled source gives authorship, place or date, for example; its reliability must be checked separately.',
    knowledgeHint_meters:
      'Distinguish the number of denominator units from the number of beats. In compound metres, three units form one beat.',
    rhythmStart: 'Practise rhythm and metre',
    type_PICKUP_IDENTIFY: 'Recognise an $t(glossary:pickup_one)',
    question_PICKUP_IDENTIFY:
      'Is the first notated bar before the first bar line an upbeat? Compare its duration with the following complete bar.',
    pickupYes: 'Yes, an upbeat',
    pickupNo: 'No, a complete bar',
    pickupExplanation:
      '{{meter}} holds {{capacity}} × one crotchet value. Before the first bar line: {{first}} × one crotchet value. {{answer}}. The second bar shows the full length.',
    pickupDescription:
      'Time signature {{meter}}. First bar before the bar line: {{events}} A complete bar follows.',
    pickupHint2:
      'Compare that sum with the full length of the bar, here {{count}} crotchets. Two quavers equal one crotchet.',
    pickupScroll: 'Scroll the notation sideways to see the full following bar.',
    meterHint1:
      'The numerator gives the number of units; the denominator gives their note value. In 6/8, 9/8 and 12/8, three quavers form one beat.',
    chordStart: 'Recognise and write chords',
    chordIntro:
      'Nine questions: write major, minor, diminished and augmented triads with inversions, recognise them in notation and identify them by ear.',
    type_CHORD_IDENTIFY: 'Recognise $t(glossary:chord_other)',
    question_INTERVAL_BUILD:
      'Write the second note: {{interval}} from {{from}}. Place it in the empty second bar.',
  },
  lesson: {
    scrollKeyboardExample:
      'Scroll the piano keyboard sideways to see all labelled octave registers.',
    overview:
      'Your first lesson: ten reading and listening questions. Learn the basics, practise with hints and revisit mistakes with new notation examples.',
    restart: 'Practise lesson again',
    latestDate: 'Practised on {{date}}',
    loadError: 'Saved results could not be loaded. You can still practise.',
  },
} as const satisfies PartialMessages;
