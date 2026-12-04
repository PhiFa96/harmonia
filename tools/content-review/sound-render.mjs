import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';

export async function openSoundRenderer(root) {
  const built = await build({
    absWorkingDir: root,
    entryPoints: ['tools/content-review/sound-browser.ts'],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'HarmoniaSoundRenderer',
    loader: { '.mp3': 'dataurl' },
  });
  const executablePath =
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ??
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: built.outputFiles[0].text });
    return {
      version: browser.version(),
      async render(cue, frames) {
        const encoded = await page.evaluate(
          ({ cue, frames }) => globalThis.HarmoniaSoundRenderer.render(cue, frames),
          { cue, frames },
        );
        return Buffer.from(encoded, 'base64');
      },
      close: () => browser.close(),
    };
  } catch (error) {
    await browser.close();
    throw error;
  }
}
