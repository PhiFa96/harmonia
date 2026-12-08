import type { ComponentType } from 'react';
import { enabledInRelease } from '@/content/release-scope';
import NotFoundScreen from '@/app/+not-found';

export function releaseRoute(feature: string, Screen: ComponentType) {
  function ScopedScreen() {
    return enabledInRelease(feature) ? <Screen /> : <NotFoundScreen />;
  }
  return ScopedScreen;
}
