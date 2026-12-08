import { create } from 'zustand';
import type { BillingState } from './controller.ts';
export const useBilling = create<BillingState>(() => ({
  actor: null,
  phase: 'guest',
  busy: false,
  offers: [],
  customer: null,
  status: null,
  notice: null,
}));

/** The current account must be able to buy Premium through this device's store. */
export function premiumCheckoutAvailable(billing: BillingState, owner: string) {
  return (
    billing.actor === owner &&
    billing.phase === 'ready' &&
    billing.status?.configured === true &&
    !billing.status.simulation &&
    billing.notice !== 'error' &&
    billing.offers.some((offer) => offer.tier === 'premium')
  );
}
