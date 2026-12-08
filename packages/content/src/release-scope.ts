import manifest from './release-scope.json' with { type: 'json' };

export type ReleaseScopeId = keyof typeof manifest;

export function releaseScope(value: unknown): ReleaseScopeId {
  if (value === 'kern-v1' || value === 'full-v1') return value;
  throw new Error('Release-Umfang muss kern-v1 oder full-v1 sein');
}

export function buildReleaseScope(value: unknown, production: boolean): ReleaseScopeId {
  return !production && (value === undefined || value === '') ? 'full-v1' : releaseScope(value);
}

interface ReleaseManifest {
  readonly maximumLevel: number;
  readonly disabledFeatures: readonly string[];
  readonly functions: readonly string[];
}
export const releaseManifest = (scope: ReleaseScopeId): ReleaseManifest => manifest[scope];

export function releaseFeature(scope: ReleaseScopeId, feature: string) {
  return !releaseManifest(scope).disabledFeatures.includes(feature);
}

export function microphoneExercise(type: string) {
  return ['SIGHT_SING', 'SING_INTERVAL', 'PLAY_BACK', 'CHOIR_PART'].includes(type);
}
