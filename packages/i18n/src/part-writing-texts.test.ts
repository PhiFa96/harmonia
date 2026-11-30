import { expect, it } from 'vitest';
import authored from './authored-content.json' with { type: 'json' };
import { createI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

const LOCALES = ['de', 'en-US', 'en-GB'] as const;
function instance(locale: AppLocale) {
  const i18n = createI18n(locale);
  i18n.addResourceBundle(locale, 'translation', { content: authored[locale] }, true, true);
  return i18n;
}

it.each(LOCALES)('zeigt die G7-Bildunterschrift ohne Entwurfsprofil in %s', (locale) => {
  const caption = instance(locale).t('content.partWriting.caption5' as never);
  expect(caption).toMatch(/G7.*(?:C-Dur|C major)\./);
  expect(caption).not.toMatch(/Entwurfsprofil|draft profile/i);
  expect(caption).not.toMatch(/interne Abnahme|separate validation|real devices/i);
});

it.each([
  ['en-US', 'Realize the given functions.', 'Measure 2', 'Four-part realization'],
  ['en-GB', 'Realise the given functions.', 'Bar 2', 'Four-part realisation'],
] as const)('rendert die Satzwerkstatt in %s', (locale, prompt, bar, realization) => {
  const i18n = instance(locale);
  expect(i18n.t('exercise.satbMode_functions')).toBe(prompt);
  expect(i18n.t('exercise.satbBar', { bar: 2 })).toBe(bar);
  expect(i18n.t('exercise.satbAnswer')).toBe(realization);
});
