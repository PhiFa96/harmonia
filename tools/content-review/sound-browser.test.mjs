import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildPack } from './pack.mjs';
import { fixtureCatalogue, fixtureMessages } from './fixture.ts';
import { planSoundJobs, renderSoundPack } from './sound-pack.mjs';
import { root } from './repository.mjs';

test(
  'Chromium-Fixture-Einheit liefert bytegleiche Analyse und PCM bei zwei Läufen',
  {
    skip: !!process.env.CI && process.env.M5_CHROMIUM_FIXTURE !== '1',
  },
  async (t) => {
    const output = mkdtempSync(join(tmpdir(), 'harmonia-sound-fixture-'));
    t.after(() => rmSync(output, { recursive: true, force: true }));
    const options = {
      catalogue: fixtureCatalogue,
      messages: fixtureMessages,
      doubts: { entries: [] },
      root,
      level: 1,
      unitId: 'm5-test.unit',
      soundPrefix: '../../klang/einheiten/m5-test.unit',
    };
    const { soundJobs } = await buildPack(options);
    const jobs = planSoundJobs(soundJobs);
    assert.ok(jobs.length > 10);
    const first = await renderSoundPack(
      { ...options, outputRoot: output, soundFolder: ['first'] },
      jobs,
    );
    const second = await renderSoundPack(
      { ...options, outputRoot: output, soundFolder: ['second'] },
      jobs,
    );
    for (const subject of Object.values(first.entries)) {
      for (const file of [subject.file, subject.analysis])
        assert.deepEqual(
          readFileSync(join(first.directory, file)),
          readFileSync(join(second.directory, file)),
        );
    }
    const { files } = await buildPack({ ...options, soundIndex: first.entries });
    const html = files.get('m5-test.unit.html');
    assert.match(html, /<audio controls preload="none" src="\.\.\/\.\.\/klang\//u);
    assert.doesNotMatch(html, /<script\b|data:audio/u);
    assert.match(files.get('index.html'), /Alle Messbefunde/u);
  },
);
