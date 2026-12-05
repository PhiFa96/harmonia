import { spawnSync } from 'node:child_process';
import { SAMPLE_RATE } from './sound-plan.ts';

import { SOUND_MARKER } from './sound-marker.mjs';

export function decodePcm(pcm) {
  const samples = new Float32Array(pcm.length / 2);
  for (let i = 0; i < samples.length; i++) {
    const value = pcm.readInt16LE(i * 2);
    samples[i] = value / (value < 0 ? 32768 : 32767);
  }
  return samples;
}
export function wavBytes(pcm) {
  const marker = Buffer.from(SOUND_MARKER + '\0', 'ascii');
  const label = Buffer.alloc(8 + marker.length + (marker.length % 2));
  label.write('m5sp');
  label.writeUInt32LE(marker.length, 4);
  marker.copy(label, 8);
  const header = Buffer.alloc(36);
  header.write('RIFF');
  header.writeUInt32LE(36 + label.length + pcm.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  const data = Buffer.alloc(8);
  data.write('data');
  data.writeUInt32LE(pcm.length, 4);
  return Buffer.concat([header, label, data, pcm]);
}

function withFlacSampleCount(flac, sampleCount) {
  if (
    flac.length < 42 ||
    flac.toString('ascii', 0, 4) !== 'fLaC' ||
    (flac[4] & 0x7f) !== 0 ||
    flac.readUIntBE(5, 3) !== 34
  )
    throw new Error('FLAC STREAMINFO fehlt');
  if (!Number.isSafeInteger(sampleCount) || sampleCount < 1 || sampleCount >= 2 ** 36)
    throw new RangeError(`Ungültige FLAC-Samplezahl: ${sampleCount}`);

  // FFmpeg cannot update STREAMINFO on a pipe. Its lower 36 bits store the total samples.
  const sampleMask = (1n << 36n) - 1n;
  const fields = flac.readBigUInt64BE(18);
  const output = Buffer.from(flac);
  output.writeBigUInt64BE((fields & ~sampleMask) | BigInt(sampleCount), 18);
  return output;
}

export function flacBytes(pcm) {
  const result = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      's16le',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      '1',
      '-i',
      'pipe:0',
      '-metadata',
      `comment=${SOUND_MARKER}`,
      '-c:a',
      'flac',
      '-threads',
      '1',
      '-f',
      'flac',
      'pipe:1',
    ],
    { input: pcm, maxBuffer: pcm.length + 2 ** 20 },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString());
  return withFlacSampleCount(result.stdout, pcm.length / 2);
}
