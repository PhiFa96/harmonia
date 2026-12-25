import { PASS_PERCENT } from '@harmonia/content';
import type { LessonContent } from '@harmonia/content';
import { engineLanguage } from '@harmonia/i18n';
import { parseScore, usesGrandStaffImage } from '@harmonia/notation';
import { pulseExample } from '@harmonia/exercises';
import { ScoreView, GrandStaffView } from '@harmonia/notation/native';
import { RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import {
  AppText,
  Button,
  Card,
  Icon,
  KeySurface,
  MusicText,
  useUiTheme,
} from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { ViewInstance } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { useContentText } from '@/content/use-content-text';
import { DockBar, Docked, dockAction, useDockAcross } from './action-dock';
import { Arrive } from './arrive';
import { useExercisePlayback } from './use-exercise-playback';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import { KeyboardExample } from './keyboard-example';
import { PulseExample } from './pulse-example';
export function LessonIntroduction({
  lesson,
  onStart,
  onCardChange,
  initialCard = 0,
  onCardSave,
  hideProgress = false,
  hideContinue = false,
  disabled = false,
  showCompletionRule = false,
}: {
  readonly disabled?: boolean;
  readonly showCompletionRule?: boolean;
  readonly hideProgress?: boolean;
  readonly hideContinue?: boolean;
  readonly lesson: LessonContent;
  readonly onStart: () => void;
  readonly onCardChange: () => void;
  readonly initialCard?: number;
  readonly onCardSave?: (index: number) => void;
}) {
  const { t } = useTranslation();
  const contentText = useContentText();
  const locale = useMusicLocale();
  const { colors } = useUiTheme();
  const [index, setIndex] = useState(initialCard);
  const [exampleIndex, setExampleIndex] = useState(0);
  const [scoreWidth, setScoreWidth] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const forward = useRef<ViewInstance>(null);
  const card = lesson.introduction[index];
  if (!card) throw new Error('Einführungskarte fehlt');
  const example = card.examples[exampleIndex];
  if (!example) throw new Error('Einführungsbeispiel fehlt');
  const score = useMemo(() => parseScore(example.score), [example.score]);
  const pulse = useMemo(
    () => (example.pulse ? pulseExample(score, example.pulse.bpm) : undefined),
    [score, example.pulse],
  );
  const audio = useExercisePlayback(pulse ?? score);
  const scrollable = viewportWidth > 0 && scoreWidth > viewportWidth + 1;
  const last = index === lesson.introduction.length - 1;
  const turnTo = (next: number) => {
    audio.stop();
    setIndex(next);
    onCardSave?.(next);
    setExampleIndex(0);
    onCardChange();
    // Der Fokus bleibt auf der Taste, damit Enter weiterblättert. Zurück auf der ersten Karte
    // verschwindet die Pfeiltaste, dann übernimmt die Taste daneben.
    if (Platform.OS === 'web' && next === 0)
      (forward.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    const title = lesson.introduction[next]?.titleKey;
    // iOS kennt keine Live-Bereiche; Web und Android lesen die Überschrift von selbst vor.
    if (Platform.OS === 'ios' && title)
      AccessibilityInfo.announceForAccessibility(contentText(title));
  };
  const media = (
    <>
      {example.keyboard ? (
        <KeyboardExample
          key={`keyboard:${example.score}`}
          score={score}
          range={example.keyboard}
          showOctaves={example.keyboard.showOctaves ?? false}
        />
      ) : null}
      {pulse ? (
        <PulseExample item={pulse} />
      ) : (
        <ScrollView
          key={`score:${example.score}`}
          testID="lesson-example-scroll"
          horizontal
          contentContainerStyle={styles.score}
          onLayout={(event) => {
            setViewportWidth(event.nativeEvent.layout.width);
          }}
          onContentSizeChange={(width) => {
            setScoreWidth(width);
          }}
          // Nur ein tatsächlich scrollbares Beispiel ist ein eigener Tab-Halt.
          {...(Platform.OS === 'web' && scrollable
            ? { tabIndex: 0, 'aria-label': t('lesson.scrollExample') }
            : {})}
        >
          {usesGrandStaffImage(score, example.staffPresentation, Boolean(example.keyboard)) ? (
            <View accessible role="img" aria-label={contentText(example.captionKey)}>
              <GrandStaffView score={score} staffSpace={14} color={colors.text} />
            </View>
          ) : (
            <ScoreView
              score={score}
              staffSpace={14}
              color={colors.text}
              describeOptions={engineLanguage(locale)}
              layoutOptions={{ endBarline: 'final' }}
            />
          )}
        </ScrollView>
      )}
      {!pulse && scrollable ? (
        <AppText variant="footnote" tone="muted">
          {t('lesson.scrollExample')}
        </AppText>
      ) : null}
      <View style={styles.listen}>
        <Button
          variant="secondary"
          size="medium"
          icon={audio.playing ? 'stop' : 'speaker'}
          label={audio.playing ? t('exercise.stop') : t('lesson.example')}
          onPress={
            audio.playing
              ? audio.stop
              : () => {
                  void audio.play();
                }
          }
        />
        <AppText variant="footnote" tone="muted" style={styles.tempo}>
          {t(pulse ? 'lesson.pulseExampleTempo' : 'lesson.exampleTempo', {
            bpm: pulse?.bpm ?? EXAMPLE_BPM,
          })}
        </AppText>
      </View>
      {audio.error ? (
        <AppText tone="danger" aria-live="polite">
          {t('exercise.audioError')}
        </AppText>
      ) : null}
    </>
  );
  const caption =
    card.examples.length > 1 ? (
      <View aria-label={t('lesson.chooseExample')} role="group" style={styles.examples}>
        {card.examples.map((choice, choiceIndex) => (
          <Button
            key={choice.captionKey}
            size="medium"
            variant="secondary"
            selected={choiceIndex === exampleIndex}
            label={contentText(choice.captionKey)}
            onPress={() => {
              audio.stop();
              setExampleIndex(choiceIndex);
            }}
          />
        ))}
      </View>
    ) : (
      <MusicText variant="title3">{contentText(example.captionKey)}</MusicText>
    );
  const text = (
    <>
      <MusicText>{contentText(card.bodyKey)}</MusicText>
      {showCompletionRule && lesson.minimumChoirCorrect ? (
        <AppText>{t('path.choirRule', { percent: PASS_PERCENT })}</AppText>
      ) : null}
    </>
  );
  // Nachgeschlagen steht alles in einer Karte; als Einführung bekommt das Beispiel die eigene Bühne.
  if (hideContinue)
    return (
      <>
        {hideProgress ? null : <IntroProgress current={index} total={lesson.introduction.length} />}
        <Card style={styles.card}>
          <AppText variant="title2" aria-live="polite">
            {contentText(card.titleKey)}
          </AppText>
          {text}
          {caption}
          {media}
        </Card>
      </>
    );
  return (
    <>
      {hideProgress ? null : <IntroProgress current={index} total={lesson.introduction.length} />}
      <AppText variant="title2" aria-live="polite">
        {contentText(card.titleKey)}
      </AppText>
      <Arrive key={index} style={styles.page}>
        <Card style={styles.card}>
          {caption}
          {media}
        </Card>
        {text}
      </Arrive>
      <Docked>
        <IntroDock
          forward={forward}
          label={
            last ? t('lesson.start', { count: lesson.exercises.length }) : t('lesson.introNext')
          }
          disabled={disabled}
          onNext={() => {
            if (last) {
              audio.stop();
              onStart();
            } else turnTo(index + 1);
          }}
          {...(index > 0
            ? {
                onBack: () => {
                  turnTo(index - 1);
                },
              }
            : {})}
        />
      </Docked>
    </>
  );
}

function IntroDock({
  forward,
  label,
  disabled,
  onNext,
  onBack,
}: {
  readonly forward: RefObject<ViewInstance | null>;
  readonly label: string;
  readonly disabled: boolean;
  readonly onNext: () => void;
  /** Fehlt auf der ersten Karte. */
  readonly onBack?: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const across = useDockAcross();
  return (
    <DockBar across={across}>
      <View style={styles.actions}>
        {onBack ? (
          <KeySurface
            role="button"
            aria-label={t('lesson.introBack')}
            aria-disabled={disabled}
            disabled={disabled}
            onPress={onBack}
            face={colors.surface}
            border={colors.surfaceEdge}
            edge={colors.surfaceEdge}
            style={styles.back}
          >
            <Icon name="chevronLeft" color={colors.primaryText} strokeWidth={2.6} />
          </KeySurface>
        ) : null}
        <Button
          ref={forward}
          disabled={disabled}
          label={label}
          onPress={onNext}
          style={across ? [styles.forward, dockAction] : styles.next}
        />
      </View>
    </DockBar>
  );
}

/** Abschnitte der Einführung: gelesene und aktuelle Karten sind gefüllt. */
function IntroProgress({ current, total }: { readonly current: number; readonly total: number }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <View style={styles.progress}>
      <View aria-hidden style={styles.parts}>
        {Array.from({ length: total }, (_, part) => (
          <View
            key={part}
            style={[
              styles.part,
              { backgroundColor: part <= current ? colors.primary : colors.surfaceEdge },
            ]}
          />
        ))}
      </View>
      <AppText variant="small" tone="muted">
        {t('lesson.introProgress', { current: current + 1, total })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: SPACE.l },
  card: { gap: SPACE.m },
  examples: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  score: { flexGrow: 0, justifyContent: 'center', minWidth: '100%' },
  listen: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.m },
  tempo: { flexShrink: 1 },
  progress: { gap: SPACE.s },
  parts: { flexDirection: 'row', gap: SPACE.xs },
  part: { flex: 1, height: 6, borderRadius: RADIUS.full },
  actions: { flexDirection: 'row', flexGrow: 1, gap: SPACE.m },
  back: {
    width: TOUCH.buttonLarge,
    minHeight: TOUCH.buttonLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  next: { flex: 1 },
  forward: { marginLeft: 'auto' },
});
