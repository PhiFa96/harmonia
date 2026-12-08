import { buildReleaseScope, releaseFeature } from '../../packages/content/src/release-scope.ts';

export function gateScope() {
  return buildReleaseScope(process.env.RELEASE_SCOPE, false);
}

const exclusions = [
  ['remotePush', 'approvals.pushDelivery'],
  ['tutor', 'dailyTutorBudgetNanoUsd'],
  ['tutor', 'approvals.tutorLiveCalibration'],
  ['tutor', 'tutor.current real accepted calibration'],
  ['tutor', 'legal.approvals.anthropicDpa'],
  ['tutor', 'aiAct.tutor.classification'],
  ['phaseFour', 'aiAct.satb-feedback.classification'],
  ['phaseFour', 'aiAct.history-fiction.classification'],
  ['phaseFour', 'aiAct.advanced-analysis.classification'],
  ['microphone', 'aiAct.voice-training.classification'],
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
