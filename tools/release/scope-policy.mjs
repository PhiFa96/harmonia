import { buildReleaseScope, releaseFeature } from '../../packages/content/src/release-scope.ts';
import { legalFeatureRequirements } from './legal-scope.mjs';

export function gateScope() {
  return buildReleaseScope(process.env.RELEASE_SCOPE, false);
}

const exclusions = [
  ['remotePush', 'approvals.pushDelivery'],
  ['tutor', 'dailyTutorBudgetNanoUsd'],
  ['tutor', 'approvals.tutorLiveCalibration'],
  ['tutor', 'tutor.current real accepted calibration'],
  ...legalFeatureRequirements,
];

export function scopeExclusions(scope) {
  return exclusions
    .filter(([feature]) => !releaseFeature(scope, feature))
    .map(([feature, requirement]) => ({
      requirement,
      feature,
      reason: 'nicht im Umfang ' + scope,
    }));
}

export function applicableProblems(problems, scope, prefix = '') {
  const excluded = new Set(scopeExclusions(scope).map(({ requirement }) => requirement));
  return problems.filter(
    (key) => !excluded.has(prefix + key) && !excluded.has((prefix + key).replace(/^store\./u, '')),
  );
}
