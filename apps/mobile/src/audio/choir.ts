import { createAudioEngine, createChoirSampler } from '@harmonia/audio';
import { AudioContext, AudioManager } from 'react-native-audio-api';
import { Platform } from 'react-native';

import { webAudioLatency } from './latency';

/** Dedicated instrument/context: a late piano download cannot replace the choir sound. */
export function createChoirAudio(referenceHz: number) {
  if (Platform.OS === 'ios')
    AudioManager.setSystemOptions({
      ios: { category: 'playback', mode: 'default', options: ['mixWithOthers'] },
    });
  const context = new AudioContext();
  const engine = createAudioEngine(context, {
    referenceHz,
    volume: 0.65,
    instrument: createChoirSampler(context),
    timers: {
      setInterval: (cb, ms) => setInterval(cb, ms),
      clearInterval: (id) => {
        clearInterval(id as number);
      },
    },
    reportedLatency: () => webAudioLatency(context),
  });
  return { engine, close: () => context.close() };
}
