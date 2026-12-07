import {
  layoutGrandStaff,
  layoutScore,
  keyboardMidi,
  parseScore,
  scoreTimeline,
  usesGrandStaffImage,
  validateScore,
} from '../packages/notation/src/index.ts';
import { pulseExample } from '../packages/exercises/src/index.ts';

// Dieselbe Prüfung für Inhaltsproduktion und Pipeline-Tests, ohne Datei-/Netzwerkzugriff.
export function validateContentExample(source, keyboard, pulse, staffPresentation) {
  const score = parseScore(source);
  if (validateScore(score).length > 0)
    throw new Error('Notenbeispiel ist rhythmisch oder strukturell ungültig');
  if (
    staffPresentation !== undefined &&
    (staffPresentation !== 'parts' || score.staves.length !== 2 || keyboard)
  )
    throw new Error('Separate Stimmen benötigen zwei Systeme ohne Klaviatur-Zielbild');
  if (score.staves.length === 2) {
    // Dieselbe Regel wie Einführung, Artikel und Prüfmappe; geprüft wird das tatsächlich
    // gezeichnete Layout. Klaviatur-Zielbilder behalten ihren Einzelton-Vertrag und müssen
    // deshalb immer als großes Lernbild zeichenbar sein.
    if (keyboard || usesGrandStaffImage(score, staffPresentation)) layoutGrandStaff(score);
    else layoutScore(score);
  }
  if (pulse) pulseExample(score, pulse.bpm);
  if (
    keyboard &&
    scoreTimeline(score, { bpm: 90 }).tones.some(({ pitch }) => {
      const midi = keyboardMidi(pitch);
      return midi < keyboard.first || midi > keyboard.last;
    })
  )
    throw new Error('Notenbeispiel liegt außerhalb des Klaviatur-Ausschnitts');
}
