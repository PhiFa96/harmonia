import Constants from 'expo-constants';
import { releaseFeature, releaseScope } from '@harmonia/content/release-scope';

const configuredScope: unknown = Constants.expoConfig?.extra?.['releaseScope'];
export const appReleaseScope =
  configuredScope === undefined ? 'full-v1' : releaseScope(configuredScope);

export function enabledInRelease(feature: string) {
  return releaseFeature(appReleaseScope, feature);
}
