// M5 N-L (A13): Die Karte zu den Stimmumfängen nennt genau die Grenzen, die das Satzprofil prüft.
// Liegt unter tools/, weil @harmonia/i18n die Übungen nicht importieren darf.
import test from 'node:test';
import assert from 'node:assert/strict';
import authored from '../packages/i18n/src/authored-content.json' with { type: 'json' };
import { generateVoiceLeading, satbOptions } from '../packages/exercises/src/voice-leading.ts';
import { createRng, formatPitch } from '../packages/theory/src/index.ts';

test('Stimmumfänge der Karte entsprechen satbOptions', () => {
  const item = generateVoiceLeading({ level: 4, mode: 'bass', fifths: 0 }, createRng(1));
  const { ranges } = satbOptions(item);
  for (const locale of ['en-US', 'en-GB']) {
    const body = authored[locale].levelFour.units.voiceLeading.rangeBody;
    for (const voice of ['soprano', 'alto', 'tenor', 'bass']) {
      const span = `${voice} ${formatPitch(ranges[voice].min)} to ${formatPitch(ranges[voice].max)}`;
      assert.ok(body.includes(span), `${locale}: ${span}`);
    }
  }
  const de = authored.de.levelFour.units.voiceLeading.rangeBody;
  const names = { soprano: 'Sopran', alto: 'Alt', tenor: 'Tenor', bass: 'Bass' };
  for (const voice of Object.keys(names)) {
    const min = formatPitch(ranges[voice].min);
    const max = formatPitch(ranges[voice].max);
    assert.match(de, new RegExp(`${names[voice]} [^ ]+/${min} bis [^ ]+/${max}`, 'u'), voice);
  }
});
