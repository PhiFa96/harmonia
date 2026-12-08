import { isAuralExercise, isKeySignatureItem, isKnowledgeItem } from '@harmonia/exercises';
import type { ExerciseItem, feedbackMedia } from '@harmonia/exercises';

export function questionMedium(item: ExerciseItem, showSolution = false) {
  if (item.type === 'CONTEXT_CHOICE') return 'context';
  if (item.type === 'KNOWLEDGE_MC' && item.presentation) return 'symbol';
  if (item.type === 'RHYTHM_TAP' && item.presentation === 'pulse') return 'pulse';
  if (
    isKnowledgeItem(item) ||
    (item.type === 'KEY_FIND' && (item.presentation === 'name' || item.presentation === 'step')) ||
    (item.type === 'NOTE_NAME' && item.presentation === 'octave-name') ||
    [
      'NOTE_PLACE',
      'INTERVAL_BUILD',
      'SCALE_BUILD',
      'KEYSIG_BUILD',
      'CHORD_BUILD',
      'VOICE_LEADING',
      'CHOIR_PART',
    ].includes(item.type)
  )
    return 'none';
  if (
    item.type !== 'LISTENING_CHOICE' &&
    (item.type === 'RHYTHM_TAP' ||
      !isAuralExercise(item) ||
      item.type === 'SING_INTERVAL' ||
      item.type === 'SIGHT_SING' ||
      showSolution)
  )
    return 'score';
  return 'audio';
}

export function feedbackCanPlay(item: ExerciseItem, media: ReturnType<typeof feedbackMedia>) {
  return (
    item.type !== 'CHOIR_PART' &&
    item.type !== 'VOICE_LEADING' &&
    !isKnowledgeItem(item) &&
    (!isKeySignatureItem(item) || !!media.audio) &&
    (item.type !== 'CONTEXT_CHOICE' || !!media.audio)
  );
}
