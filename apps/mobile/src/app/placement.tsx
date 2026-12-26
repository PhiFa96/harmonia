import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { currentPlacementTask, PLACEMENT_MAX } from '@harmonia/exercises';
import {
  bank,
  discardPlacement,
  dispatchPlacement,
  initializePlacement,
  selectPlacement,
  startPlacement,
  startTemporaryPlacement,
  usePlacementState,
} from '@/state/placement';
import { resumePlacement } from '@/placement/model';
import type { PlacementReplay } from '@/placement/model';
import { useContentText } from '@/content/use-content-text';
import { DockBar, Docked } from '@/components/action-dock';
import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { DetailRow } from '@/components/detail-row';
import { ExerciseTask } from '@/components/exercise-task';
import { Page } from '@/components/page';
import { ProblemCard } from '@/components/problem-card';
import { PlacementResults } from '@/components/placement-results';
import { PlacementStatus } from '@/components/placement-status';
import { useAuthState } from '@/auth';
import { initializeLearning, startTemporaryLearning, useLearningState } from '@/state/learning';

/** Fünf Noten für die Stufen des Kurses; eine davon wird der Startpunkt. */
const START_NOTES = [1, 3, 4, 6, 7].map((position, index) => ({
  position,
  accent: index === 2,
  faint: index > 2,
}));
const RULES = [
  { icon: 'clock', key: 'placement.ruleTime' },
  { icon: 'bulb', key: 'placement.ruleHints' },
  { icon: 'headphones', key: 'placement.ruleHearing' },
  { icon: 'star', key: 'placement.ruleXp' },
] as const;

export default function PlacementScreen() {
  const { t } = useTranslation(),
    learning = useLearningState(),
    owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  if (learning.phase !== 'ready' || learning.scope !== owner)
    return (
      <Page title={t('placement.title')}>
        {learning.phase === 'error' ? (
          <>
            <ProblemCard
              text={t('path.loadError')}
              action={{
                label: t('onboarding.retry'),
                disabled: false,
                onPress: () => {
                  void initializeLearning();
                },
              }}
            />
            <Button
              variant="ghost"
              label={t('onboarding.temporary')}
              onPress={startTemporaryLearning}
            />
          </>
        ) : (
          <AppText tone="muted" aria-live="polite">
            {t('path.loading')}
          </AppText>
        )}
      </Page>
    );
  return <OwnedPlacementScreen key={owner} />;
}
function OwnedPlacementScreen() {
  const { t } = useTranslation(),
    text = useContentText(),
    router = useRouter(),
    store = usePlacementState();
  const scroll = useRef<ScrollViewInstance>(null),
    question = useRef<ViewInstance>(null);
  useEffect(() => {
    void initializePlacement();
  }, []);
  const snapshot = store.data.active ?? store.data.last;
  const replay = useRef<PlacementReplay | undefined>(undefined);
  const restored = useMemo(() => {
    if (!snapshot || !bank.areas.length) return { state: null, error: false };
    try {
      replay.current = resumePlacement(bank, snapshot, replay.current);
      return { state: replay.current.state, error: false };
    } catch {
      return { state: null, error: true };
    }
  }, [snapshot]);
  const state = restored.state,
    task = state ? currentPlacementTask(state) : undefined,
    item = task?.session.items[0];
  const area = bank.areas.find((a) => a.id === task?.areaId);
  useFocusEffect(
    useCallback(() => {
      scroll.current?.scrollTo({ y: 0, animated: false });
      if (Platform.OS === 'web')
        (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      else AccessibilityInfo.announceForAccessibility(t('placement.title'));
    }, [state?.index, state?.ended, restored.error]),
  );
  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const progress = t('placement.progress', {
    current: (state?.index ?? 0) + 1,
    max: PLACEMENT_MAX,
  });
  const running = store.phase === 'ready' && !restored.error && !state?.ended;
  const taking = running && !!item;
  // Vor dem Start nennt die Bühne den Titel, die Kopfzeile braucht ihn dann nicht.
  const starting = running && !item && bank.areas.length > 0;
  const results = store.phase === 'ready' && !restored.error && !!state?.ended;
  return (
    <Page
      ref={scroll}
      title={t('placement.title')}
      titleHidden={starting}
      spread={results}
      headerSpread
    >
      {store.phase === 'error' ? (
        <ProblemCard
          text={t('placement.loadError')}
          action={{
            label: t('onboarding.retry'),
            disabled: false,
            onPress: () => {
              void initializePlacement();
            },
          }}
        />
      ) : store.phase !== 'ready' ? (
        <AppText tone="muted" aria-live="polite">
          {t('onboarding.loading')}
        </AppText>
      ) : !bank.areas.length ? (
        <Card>
          <AppText>{t('placement.unavailable')}</AppText>
        </Card>
      ) : restored.error ? (
        <>
          <ProblemCard text={t('placement.changed')} />
          <Button
            label={t('placement.restart')}
            onPress={() => {
              startPlacement();
            }}
          />
          <Button
            variant="ghost"
            label={t('onboarding.temporary')}
            onPress={startTemporaryPlacement}
          />
          {store.data.active ? (
            <Button variant="ghost" label={t('placement.discard')} onPress={discardPlacement} />
          ) : null}
        </>
      ) : state?.ended ? (
        <>
          <PlacementResults state={state} titleRef={question} />
          <Button
            variant="secondary"
            label={t('placement.retake')}
            onPress={() => {
              startPlacement();
            }}
          />
        </>
      ) : task && item ? (
        <>
          <ExerciseTask
            key={`${state?.seed ?? ''}:${String(state?.index)}`}
            session={task.session}
            {...(snapshot
              ? {
                  reportSource: {
                    kind: 'placement' as const,
                    bankKey: snapshot.bankKey,
                    seed: snapshot.seed,
                    actions: [...snapshot.actions],
                  },
                }
              : {})}
            item={item}
            answer={snapshot?.answer ?? null}
            question={question}
            scroll={scroll}
            progressText={progress}
            progressLabel={t('placement.progressLabel')}
            progressValue={(state?.index ?? 0) / PLACEMENT_MAX}
            {...(area ? { progressNote: text(area.titleKey) } : {})}
            hearingPausedText={t('placement.hearingPaused')}
            continueLabel={t('onboarding.continue')}
            onSelect={selectPlacement}
            onCheck={(answer) => {
              dispatchPlacement({ type: 'answer', answer });
            }}
            onHint={() => {
              dispatchPlacement({ type: 'hint' });
            }}
            onSkip={() => {
              dispatchPlacement({ type: 'skip' });
            }}
            onNext={() => {
              dispatchPlacement({ type: 'next' });
            }}
          />
          <View style={styles.footer}>
            <AppText variant="footnote" tone="muted" style={styles.center}>
              {t('placement.pauseHint')}
            </AppText>
            <Button variant="ghost" size="medium" label={t('placement.pause')} onPress={close} />
            <Button
              variant="ghost"
              size="medium"
              label={t('placement.finishEarly')}
              onPress={() => {
                dispatchPlacement({ type: 'finish' });
              }}
            />
          </View>
        </>
      ) : (
        <>
          <BannerStage wide={false} notes={START_NOTES}>
            <View ref={question} {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}>
              <BannerTitle>{t('placement.title')}</BannerTitle>
            </View>
            <AppText tone="onHeroMuted">{t('placement.intro')}</AppText>
          </BannerStage>
          <Card style={styles.card}>
            {RULES.map(({ icon, key }) => (
              <DetailRow key={key} icon={icon} text={t(key)} />
            ))}
          </Card>
          <Docked>
            <DockBar>
              <Button
                label={t('placement.start')}
                onPress={() => {
                  startPlacement();
                }}
              />
            </DockBar>
          </Docked>
        </>
      )}
      <PlacementStatus />
      {taking ? null : (
        <Button variant="ghost" size="medium" label={t('placement.close')} onPress={close} />
      )}
    </Page>
  );
}
const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  footer: { gap: SPACE.s },
  center: { textAlign: 'center' },
});
