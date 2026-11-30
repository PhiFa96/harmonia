import { describe, expect, it } from 'vitest';
import { createHistoryJourneyText } from './history-journey-text.ts';
import { historyJourneyMessages } from './history-journey-draft.ts';
import { RESOURCES } from './resources.ts';

const fresh = () =>
  JSON.parse(JSON.stringify(historyJourneyMessages)) as typeof historyJourneyMessages;

describe('history journey glossary rendering', () => {
  it.each(['de', 'en-US', 'en-GB'] as const)(
    '%s: resolves all fields and options in all four stories',
    (locale) => {
      const text = createHistoryJourneyText(locale, historyJourneyMessages);
      for (const era of ['medieval', 'renaissance', 'baroque', 'classical'] as const) {
        const story = text(era);
        for (const value of Object.values(story))
          for (const field of typeof value === 'string' ? [value] : value) {
            expect(field.trim()).not.toBe('');
            expect(field).not.toContain('$t(');
            expect(field).not.toContain('glossary:');
          }
        expect(story.knowledgeOptions).toHaveLength(3);
        expect(story.listeningOptions).toHaveLength(3);
        expect(story.personaPrompts).toHaveLength(3);
        expect(story.personaReplies).toHaveLength(3);
        expect(story.knowledgeHints).toHaveLength(2);
        expect(story.listeningHints).toHaveLength(2);
      }
      expect(text('medieval').scene).toContain(locale === 'de' ? 'Einstimmigkeit' : 'monophony');
      expect(text('baroque').scene).toContain(locale === 'de' ? 'Generalbass' : 'basso continuo');
      if (locale !== 'de')
        expect(text('baroque').scene).toContain(locale === 'en-GB' ? 'realisation' : 'realization');
      if (locale !== 'de') {
        expect(text('baroque').personaReplies[0]).toContain(
          locale === 'en-GB' ? 'realisation' : 'realization',
        );
        expect(text('baroque').personaReplies[1]).toContain(
          locale === 'en-GB' ? 'practise' : 'practice',
        );
      }
    },
  );
  it('uses German and US/UK terms without changing global resources or the input', () => {
    const copy = fresh();
    for (const locale of ['de', 'en-US', 'en-GB'] as const)
      copy[locale].medieval.scene = '$t(glossary:notes.half_one) / $t(glossary:measure_one)';
    const before = JSON.stringify(RESOURCES),
      original = JSON.stringify(copy);
    expect(createHistoryJourneyText('de', copy)('medieval').scene).toBe('halbe Note / Takt');
    expect(createHistoryJourneyText('en-US', copy)('medieval').scene).toBe('half note / measure');
    expect(createHistoryJourneyText('en-GB', copy)('medieval').scene).toBe('minim / bar');
    expect(JSON.stringify(RESOURCES)).toBe(before);
    expect(JSON.stringify(copy)).toBe(original);
  });
  it.each(['knowledgeHints', 'listeningHints'] as const)(
    '%s rejects missing or colliding hint stages after glossary expansion',
    (field) => {
      for (const hints of [['Only one'], ['$t(glossary:voice_one)', 'Stimme']]) {
        const copy = fresh();
        copy.de.medieval[field] = hints;
        expect(() => createHistoryJourneyText('de', copy)('medieval')).toThrow();
      }
    },
  );
  it('keeps bindings isolated from later input changes and other instances', () => {
    const copy = fresh();
    copy.de.medieval.scene = 'First private scene';
    const first = createHistoryJourneyText('de', copy);
    copy.de.medieval.scene = 'Second private scene';
    const second = createHistoryJourneyText('de', copy);
    expect(first('medieval').scene).toBe('First private scene');
    expect(second('medieval').scene).toBe('Second private scene');
    expect(first('medieval').scene).toBe('First private scene');
  });
  it('rejects missing, cross-story and incomplete references', () => {
    for (const reference of [
      '$t(glossary:missingHistoryTerm)',
      '$t(content.historyJourney.medieval.title)',
      '$t(glossary:voice_one',
      '{{unbound}}',
    ]) {
      const copy = fresh();
      copy.de.medieval.scene = reference;
      expect(() => createHistoryJourneyText('de', copy)('medieval')).toThrow();
    }
  });
  it('rejects answers that become identical after glossary expansion', () => {
    const copy = fresh();
    copy.de.medieval.knowledgeOptions = ['$t(glossary:voice_one)', 'Stimme', 'Third option'];
    expect(() => createHistoryJourneyText('de', copy)('medieval')).toThrow('distinct');
  });
  it.each(['personaPrompts', 'personaReplies'] as const)(
    '%s: rejects missing or colliding dialogue entries',
    (field) => {
      const short = fresh();
      short.de.medieval[field] = ['First', 'Second'];
      expect(() => createHistoryJourneyText('de', short)('medieval')).toThrow();
      const collision = fresh();
      collision.de.medieval[field] = ['$t(glossary:voice_one)', 'Stimme', 'Third'];
      expect(() => createHistoryJourneyText('de', collision)('medieval')).toThrow('distinct');
    },
  );
  it('does not fall back to draft copy when the selected locale has no published stories', () => {
    const empty = createHistoryJourneyText('de', { de: {}, 'en-US': {}, 'en-GB': {} });
    expect(() => empty('medieval')).toThrow('unavailable');
    const partial = createHistoryJourneyText('de', { ...historyJourneyMessages, de: {} });
    expect(() => partial('medieval')).toThrow('unavailable');
  });
});

it.each(['de', 'en-US', 'en-GB'] as const)(
  '%s: no hint contains any complete answer option',
  (locale) => {
    const text = createHistoryJourneyText(locale, historyJourneyMessages);
    const words = (input: string) =>
      input
        .normalize('NFKC')
        .toLocaleLowerCase(locale)
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
    for (const era of ['medieval', 'renaissance', 'baroque', 'classical'] as const) {
      const story = text(era);
      for (const kind of ['knowledge', 'listening'] as const)
        for (const hint of story[`${kind}Hints`])
          for (const option of story[`${kind}Options`])
            expect(' ' + words(hint) + ' ').not.toContain(' ' + words(option) + ' ');
    }
  },
);
