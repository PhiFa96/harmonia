import {
  layoutGrandStaff,
  layoutScore,
  keyboardExampleTargets,
  parseScore,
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
  const grand = usesGrandStaffImage(score, staffPresentation, Boolean(keyboard));
  if (grand) layoutGrandStaff(score);
  else if (score.staves.length === 2) layoutScore(score);
  if (pulse) pulseExample(score, pulse.bpm);
  const targets = keyboard ? keyboardExampleTargets(score, keyboard) : undefined;
  if (targets?.outside.length)
    throw new Error('Notenbeispiel liegt außerhalb des Klaviatur-Ausschnitts');
  return { image: grand ? 'grand' : 'score', midi: targets?.midi ?? [] };
}
