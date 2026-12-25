import { describe, expect, it } from 'vitest';

import { checkTranslations } from './check.ts';
import { contentTranslator } from './instance.ts';
import { pieceMessages } from './pieces-draft.ts';
import { RESOURCES } from './resources.ts';

describe('Texte der Musikstücke', () => {
  it('sind vollständig und nutzen nur vorhandene Glossarbegriffe', () => {
    const withPieces = (locale: 'de' | 'en-US' | 'en-GB') => ({
      ...RESOURCES[locale],
      pieces: pieceMessages[locale],
    });
    expect(
      checkTranslations({
        de: withPieces('de'),
        'en-US': withPieces('en-US'),
        'en-GB': withPieces('en-GB'),
      }),
    ).toEqual([]);
  });
  it.each(['de', 'en-US', 'en-GB'] as const)('%s: alle Texte sind auflösbar', (locale) => {
    const translate = contentTranslator(locale, pieceMessages);
    for (const [id, piece] of Object.entries(pieceMessages.de.pieces))
      for (const field of Object.keys(piece))
        expect(translate(`content.pieces.${id}.${field}`)).not.toMatch(/\$t\(|\{\{/u);
  });
  it('en-GB nutzt britische Begriffe', () => {
    expect(contentTranslator('en-GB', pieceMessages)('content.pieces.lindenbaum.spot1')).toContain(
      'upbeat',
    );
  });
});
