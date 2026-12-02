import { Platform } from 'react-native';
import type { AudioContext } from 'react-native-audio-api';

/** Die Latenzkorrektur nutzt die vom Browser gemeldeten Werte. Native Messungen stehen aus. */
export function webAudioLatency(context: AudioContext): { base?: number; output?: number } {
  if (Platform.OS !== 'web') return {};
  const { baseLatency, outputLatency } = context;
  return {
    ...(typeof baseLatency === 'number' ? { base: baseLatency } : {}),
    ...(typeof outputLatency === 'number' ? { output: outputLatency } : {}),
  };
}
