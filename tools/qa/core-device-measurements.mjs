import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const budgets = read(new URL('./budgets.json', import.meta.url));
const template = read(new URL('./device-readiness.json', import.meta.url));

export function summarizeMeasurement(input) {
  const { platform, slot } = input;
  const device = template.devices.find(
    (entry) => entry.platform === platform && entry.slot === slot,
  );
  if (!device) throw Error('Unbekannter Geräteplatz');
  function p95(key) {
    const samples = input.samples?.[key];
    if (
      !Array.isArray(samples) ||
      samples.length < 5 ||
      samples.some((sample) => !Number.isFinite(sample) || sample <= 0)
    )
      throw Error(`${key}: mindestens fünf positive Messwerte in Millisekunden erforderlich`);
    return [...samples].sort((a, b) => a - b)[Math.ceil(samples.length * 0.95) - 1];
  }
  const keyboardMs = p95('keyboardMs');
  const rhythmMs = p95('rhythmMs');
  const fields = {
    startupMs: p95('startupMs'),
    lessonOpenMs: p95('lessonOpenMs'),
    audibleLatencyMs: Math.max(keyboardMs, rhythmMs),
  };
  return {
    detail: { keyboardMs, rhythmMs },
    overBudget: Object.keys(fields).filter((key) => fields[key] >= budgets[key]),
    evidenceRow: {
      platform,
      slot,
      ...Object.fromEntries(
        ['deviceModel', 'osVersion', 'testedAt', 'reviewer', 'evidenceReference'].map((key) => {
          if (typeof input[key] !== 'string' || !input[key].trim()) throw Error(`${key} fehlt`);
          return [key, input[key].trim()];
        }),
      ),
      ...fields,
      checks: Object.fromEntries(Object.keys(device.checks).map((key) => [key, false])),
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , file] = process.argv;
  if (!file || process.argv.length !== 3)
    throw Error('Aufruf: node tools/qa/core-device-measurements.mjs <messung.json>');
  const report = summarizeMeasurement(read(file));
  console.log(JSON.stringify(report, null, 2));
  if (report.overBudget.length) process.exitCode = 1;
}
