import type { HistoryEraId, HistoryStop } from '@harmonia/content';
import { historyStops } from '@harmonia/content/history-journey';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, MelodyProgress, MusicText } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { nextStation } from '@/history/stations';
import { useHistoryText } from '@/history/use-history-text';
import { useJourney } from '@/state/journey';
import { BannerTitle } from './banner-stage';
import { JourneyInterview } from './journey-interview';
import { JourneyQuestion } from './journey-question';
import { JourneyScene } from './journey-scene';
import { JourneyStage } from './journey-stage';
import { Page } from './page';
import { StartDock } from './start-dock';
import { ProgressLine } from './task-progress';

const STEPS = ['scene', 'interview', 'knowledge', 'listening'] as const;

/** Eine Station der Zeitreise: Szene, Gespräch, Wissensfrage und Hörfrage. Zurück beginnt ein Schritt neu. */
export function JourneyStation({ stop }: { readonly stop: HistoryStop }) {
  const { t } = useTranslation();
  const text = useHistoryText();
  const copy = useMemo(() => text(stop.id), [stop.id, text]);
  const visit = useJourney((state) => state.visit);
  /** Nach dem letzten Schritt ist die Station beendet. */
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const onStage = step === undefined || step === 'scene';
  const scroll = useRef<ScrollViewInstance>(null);
  const start = useRef<ViewInstance>(null);
  const shown = useRef(index);
  const heading = t(step ? `historyJourney.${step}` : 'historyJourney.completeTitle');
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web')
      (start.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    else if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(heading);
  }, [heading, index]);
  const go = {
    onNext: () => {
      if (index === STEPS.length - 1) visit(stop.id);
      setIndex(index + 1);
    },
    onBack: () => {
      setIndex(index - 1);
    },
  };
  return (
    <Page
      ref={scroll}
      title={copy.title}
      // Am Anfang und am Ende steht der Titel auf der Bühne.
      titleHidden={onStage}
      spread={onStage}
      headerSpread
    >
      <View
        ref={start}
        aria-label={heading}
        {...(Platform.OS === 'web' ? { role: 'group', tabIndex: -1 } : {})}
      >
        {step ? <StepProgress index={index} name={heading} /> : null}
      </View>
      {step === undefined ? (
        <StationEnd stop={stop} title={copy.title} onBack={go.onBack} />
      ) : step === 'scene' ? (
        <JourneyScene stop={stop} copy={copy} onNext={go.onNext} />
      ) : step === 'interview' ? (
        <JourneyInterview stop={stop} copy={copy} scroll={scroll} {...go} />
      ) : (
        <JourneyQuestion key={step} kind={step} stop={stop} copy={copy} scroll={scroll} {...go} />
      )}
    </Page>
  );
}

/** Eine Note je Schritt; beendete sind gefüllt, die gelbe ist gerade dran. */
function StepProgress({ index, name }: { readonly index: number; readonly name: string }) {
  const { t } = useTranslation();
  const count = t('historyJourney.step', { current: index + 1, total: STEPS.length });
  return (
    <View style={styles.progress}>
      <MelodyProgress
        steps={STEPS.map((_, step) => (step < index ? 'solved' : 'open'))}
        current={index}
        label={t('historyJourney.progress')}
        valueText={count}
      />
      <ProgressLine note={name} text={count} />
    </View>
  );
}

function StationEnd({
  stop,
  title,
  onBack,
}: {
  readonly stop: HistoryStop;
  readonly title: string;
  readonly onBack: () => void;
}) {
  const { t } = useTranslation();
  const visited = useJourney((state) => state.visited);
  const next = nextStation(visited, stop.id);
  const overview = {
    label: t('historyJourney.finish'),
    onPress: () => {
      if (router.canGoBack()) router.back();
      else router.replace('/history-journey');
    },
  };
  return (
    <>
      <JourneyStage celebrate next={next} visited={visited}>
        <BannerTitle live>{t('historyJourney.completeTitle')}</BannerTitle>
        <MusicText tone="onHeroMuted">{title}</MusicText>
      </JourneyStage>
      <AppText tone="muted">{t('historyJourney.complete')}</AppText>
      <Button
        size="medium"
        variant="ghost"
        icon="chevronLeft"
        label={t('historyJourney.back')}
        onPress={onBack}
        style={styles.back}
      />
      <StartDock
        note={t('historyJourney.visitedCount', {
          visited: visited.length,
          total: historyStops.length,
        })}
        action={
          next === null
            ? overview
            : {
                label: t('historyJourney.nextStation'),
                onPress: () => {
                  travel(next);
                },
              }
        }
        other={next === null ? undefined : overview}
      />
    </>
  );
}

/** Die nächste Station ersetzt diese; Zurück führt von jeder Station zur Übersicht. */
const travel = (station: HistoryEraId) => {
  router.replace({ pathname: '/history-journey', params: { station } });
};

const styles = StyleSheet.create({
  progress: { gap: SPACE.s },
  back: { alignSelf: 'flex-start', marginLeft: -SPACE.xl },
});
