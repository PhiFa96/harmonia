import type { BillingOffer } from '@/billing/model';
import { compareAnnual } from '@/billing/plans';

const offer = (
  period: BillingOffer['period'],
  value: number,
  currency = 'EUR',
  tier: BillingOffer['tier'] = 'premium',
): BillingOffer => ({
  id: `${tier}:${period}`,
  tier,
  period,
  price: String(value),
  amount: { value, currency },
});
/** Intl setzt vor das Währungszeichen ein geschütztes Leerzeichen. */
const plain = (text: string | undefined) => text?.replace(/\s/g, ' ');

describe('compareAnnual', () => {
  it('converts the annual price and compares it with twelve months', () => {
    const annual = offer('annual', 29.99);
    const german = compareAnnual(annual, [offer('monthly', 3.99), annual], 'de');
    expect(plain(german?.perMonth)).toBe('2,50 €');
    expect(german?.saving).toBe(37);
    expect(compareAnnual(annual, [offer('monthly', 3.99), annual], 'en-US')?.perMonth).toBe(
      '€2.50',
    );
  });

  it('never rounds in favor of the offer', () => {
    const annual = offer('annual', 24.01);
    const compared = compareAnnual(annual, [offer('monthly', 2.5), annual], 'de');
    expect(plain(compared?.perMonth)).toBe('2,01 €');
    expect(compared?.saving).toBe(19);
    expect(plain(compareAnnual(offer('annual', 24), [], 'de')?.perMonth)).toBe('2,00 €');
  });

  it('claims a saving only against the same tier in the same currency', () => {
    const annual = offer('annual', 29.99);
    expect(compareAnnual(annual, [annual], 'de')?.saving).toBeNull();
    expect(compareAnnual(annual, [offer('monthly', 2.4), annual], 'de')?.saving).toBeNull();
    expect(compareAnnual(annual, [offer('monthly', 3.99, 'USD'), annual], 'de')?.saving).toBeNull();
    expect(
      compareAnnual(annual, [offer('monthly', 9.99, 'EUR', 'max'), annual], 'de')?.saving,
    ).toBeNull();
  });

  it('uses the smallest unit of the currency', () => {
    const annual = offer('annual', 4801, 'JPY');
    expect(plain(compareAnnual(annual, [], 'de')?.perMonth)).toMatch(/^401 /);
  });

  it('stays silent without a usable amount', () => {
    expect(compareAnnual(offer('monthly', 3.99), [], 'de')).toBeNull();
    expect(compareAnnual(offer('annual', 29.99, '€'), [], 'de')).toBeNull();
    expect(
      compareAnnual({ id: 'y', tier: 'premium', period: 'annual', price: '29,99 €' }, [], 'de'),
    ).toBeNull();
  });
});
