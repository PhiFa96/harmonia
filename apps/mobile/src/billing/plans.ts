import type { BillingOffer } from './model.ts';

export interface AnnualComparison {
  /** Umgerechneter Preis je Monat in der Sprache der App, nie abgerundet */
  readonly perMonth: string;
  /** Ganze Prozent, die das Jahr weniger kostet als zwölf Monate; `null` ohne Vorteil oder Vergleich */
  readonly saving: number | null;
}

/** Jahrespreis je Monat und im Vergleich zum Monatsabo desselben Zugangs. Reine Zusatzangabe. */
export function compareAnnual(
  annual: BillingOffer,
  offers: readonly BillingOffer[],
  locale: string,
): AnnualComparison | null {
  const { amount } = annual;
  // Ohne erkannte Währung liefert der Store statt des Codes ein Symbol.
  if (annual.period !== 'annual' || !amount || !/^[A-Z]{3}$/.test(amount.currency)) return null;
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency: amount.currency });
  const unit = 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2);
  const perMonth = Math.ceil((amount.value / 12) * unit - 1e-6) / unit;
  const monthly = offers.find(
    (offer) => offer.tier === annual.tier && offer.period === 'monthly',
  )?.amount;
  const saving =
    monthly?.currency === amount.currency && monthly.value > 0
      ? Math.floor((1 - amount.value / (12 * monthly.value)) * 100 + 1e-6)
      : 0;
  return { perMonth: format.format(perMonth), saving: saving > 0 ? saving : null };
}
