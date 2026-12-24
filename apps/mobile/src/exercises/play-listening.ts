import type { AudioEngine, Playback } from '@harmonia/audio';
import type { ListeningItem } from '@harmonia/exercises';
import { listeningTimeline } from '@harmonia/exercises';
import { playTones } from './play-tones.ts';

/** Fragen nach Tonhöhen; alle anderen fragen nach Rhythmus oder nennen das Klavier im Text. */
const PITCH_QUESTIONS: readonly ListeningItem['question'][] = [
  'pitch-direction',
  'melody-compare',
  'melodic-memory',
  'scale-mode',
];

/** Vergleichsbeispiele gemeinsam auf der Audio-Uhr planen und nur eigene Stimmen stoppen. */
export function playListening(engine: AudioEngine, item: ListeningItem): Playback {
  return playTones(
    engine,
    listeningTimeline(item),
    engine.context.currentTime + 0.05,
    PITCH_QUESTIONS.includes(item.question) ? {} : { keys: true },
  );
}
