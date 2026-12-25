// Aufnahmen laden und als Instrumente bereitstellen: Klavier, Streicher, Holzblock.

import type { Instrument, Sample } from '@harmonia/audio';
import { createSampler } from '@harmonia/audio';
import { Asset } from 'expo-asset';
import { Platform } from 'react-native';
import type { AudioContext } from 'react-native-audio-api';

import woodblock from '../../assets/sounds/percussion/woodblock.mp3';
import { PIANO_SAMPLES } from './piano-samples';
import { PIANO_SOUND, STRINGS_SOUND, WOODBLOCK_SOUND } from './sampler-options.ts';
import { STRING_SAMPLES } from './string-samples';

/**
 * Dekodiert eine Aufnahme. iOS/Android: react-native-audio-api nimmt das gebündelte Asset direkt
 * (auch den Sonderfall Android-Release). Web: Die Hülle braucht eine URL, die liefert expo-asset.
 */
function decode(context: AudioContext, asset: number) {
  return context.decodeAudioData(Platform.OS === 'web' ? Asset.fromModule(asset).uri : asset);
}

function loadSamples(
  context: AudioContext,
  samples: typeof PIANO_SAMPLES,
): Promise<readonly Sample[]> {
  return Promise.all(
    samples.map(async ({ midi, asset, cents }) => ({
      midi,
      cents,
      buffer: await decode(context, asset),
    })),
  );
}

export async function loadPiano(context: AudioContext): Promise<Instrument> {
  return createSampler(await loadSamples(context, PIANO_SAMPLES), PIANO_SOUND);
}

export async function loadStrings(context: AudioContext): Promise<Instrument> {
  return createSampler(await loadSamples(context, STRING_SAMPLES), STRINGS_SOUND);
}

export async function loadClick(context: AudioContext): Promise<Instrument> {
  const { midi, cents, sound } = WOODBLOCK_SOUND;
  return createSampler([{ midi, cents, buffer: await decode(context, woodblock) }], sound);
}
