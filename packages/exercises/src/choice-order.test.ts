import { describe, expect, it } from 'vitest';
import { keyboardOrder } from './choice-order.ts';

describe('keyboardOrder', () => {
  it('ordnet Tonnamen wie auf der Klaviatur, das deutsche H steht rechts', () => {
    expect(keyboardOrder(['B:0', 'F:0', 'A:0', 'C:0'])).toEqual(['C:0', 'F:0', 'A:0', 'B:0']);
  });

  it('ordnet Tonhöhen nach Klang und bei gleichem Klang nach Stammton', () => {
    expect(keyboardOrder(['pitch:C#5', 'pitch:Cb5', 'pitch:C5'])).toEqual([
      'pitch:Cb5',
      'pitch:C5',
      'pitch:C#5',
    ]);
    expect(keyboardOrder(['E4', 'Fb4', 'A3'])).toEqual(['A3', 'E4', 'Fb4']);
  });

  it('lässt Akkordtöne in Terzen stehen', () => {
    expect(keyboardOrder(['note:B#', 'note:E', 'note:G#'])).toEqual([
      'note:E',
      'note:G#',
      'note:B#',
    ]);
    expect(keyboardOrder(['note:Bbb', 'note:Eb', 'note:Gb'])).toEqual([
      'note:Eb',
      'note:Gb',
      'note:Bbb',
    ]);
  });

  it('lässt andere Antworten unberührt', () => {
    expect(keyboardOrder(['P5', 'M3', 'm3'])).toBeUndefined();
    expect(keyboardOrder(['interval-direction:up', 'interval-direction:down'])).toBeUndefined();
    expect(keyboardOrder(['C:0', 'interval-number:3'])).toBeUndefined();
    expect(keyboardOrder([])).toBeUndefined();
  });

  it('verändert die übergebene Liste nicht', () => {
    const choices = ['G:0', 'C:0'] as const;
    keyboardOrder(choices);
    expect(choices).toEqual(['G:0', 'C:0']);
  });
});
