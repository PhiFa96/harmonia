import { Platform } from 'react-native';
import { AudioManager, AudioRecorder } from 'react-native-audio-api';
import { PitchFramer } from '@harmonia/audio/pitch-detection';
import { MicrophoneError } from './types';
import type { MicrophoneSession, OnMicrophoneError, OnPcmFrame } from './types';

/** Native PCM callback only. File output is never enabled. */
export async function startMicrophone(
  onFrame: OnPcmFrame,
  onError: OnMicrophoneError,
  options: { readonly headphones?: boolean } = {},
): Promise<MicrophoneSession> {
  const permission = await AudioManager.requestRecordingPermissions();
  if (permission !== 'Granted') throw new MicrophoneError('permission');
  let recorder: AudioRecorder | undefined;
  let stopped = false;
  let closing: Promise<void> | undefined;
  const isStopped = (): boolean => stopped;
  const restorePlayback = () => {
    if (Platform.OS !== 'ios') return;
    AudioManager.setSystemOptions({
      ios: { category: 'playback', mode: 'default', options: ['mixWithOthers'] },
    });
  };
  const stop = () => {
    if (closing) return closing;
    stopped = true;
    closing = (async () => {
      try {
        recorder?.clearOnAudioReady();
        recorder?.clearOnError();
        await recorder?.stop();
      } finally {
        restorePlayback();
      }
    })();
    return closing;
  };
  try {
    if (Platform.OS === 'ios') {
      AudioManager.setSystemOptions({
        ios: {
          category: 'playAndRecord',
          mode: 'measurement',
          options: options.headphones ? ['mixWithOthers'] : ['defaultToSpeaker', 'mixWithOthers'],
        },
      });
    }
    recorder = new AudioRecorder();
    const framer = new PitchFramer();
    recorder.onError(() => {
      if (stopped) return;
      void stop().catch(() => undefined);
      onError('interrupted');
    });
    const callback = recorder.onAudioReady(
      { sampleRate: 48000, bufferLength: 2048, channelCount: 1 },
      (event) => {
        if (stopped || event.buffer.numberOfChannels < 1) return;
        framer.push(
          event.buffer.getChannelData(0),
          event.buffer.sampleRate,
          // SDK 1.0.2 emits the first sample's counter. PitchFramer takes the block end (ADR 0081).
          (event.when + event.buffer.length / event.buffer.sampleRate) * 1000,
          (samples, rate, atMs) => {
            onFrame(samples, rate, atMs, 'buffered');
          },
        );
      },
    );
    if (callback.status === 'error') throw new MicrophoneError('unavailable');
    const started = await recorder.start();
    if (started.status === 'error') throw new MicrophoneError('unavailable');
    // onError can stop the recorder while its start promise is still pending.
    if (isStopped()) throw new MicrophoneError('interrupted');
    return { stop };
  } catch (error) {
    await stop().catch(() => undefined);
    throw error;
  }
}
