import { PASS_PERCENT } from '@harmonia/content';
import type { LessonContent } from '@harmonia/content';
import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import type { ViewInstance } from 'react-native';
import { useContentText } from '@/content/use-content-text';
import { Arrive } from './arrive';
import { ExampleMedia } from './example-media';
import { StepDock } from './step-dock';
import { useExample } from './use-example';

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
  const [index, setIndex] = useState(initialCard);
  const [exampleIndex, setExampleIndex] = useState(0);
  const forward = useRef<ViewInstance>(null);
  const card = lesson.introduction[index];
  if (!card) throw new Error('Einführungskarte fehlt');
  const example = card.examples[exampleIndex];
  if (!example) throw new Error('Einführungsbeispiel fehlt');
  const player = useExample(example);
  const last = index === lesson.introduction.length - 1;
  const turnTo = (next: number) => {
    player.audio.stop();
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
  const media = <ExampleMedia example={player} caption={contentText(example.captionKey)} />;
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
              player.audio.stop();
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
      <StepDock
        ref={forward}
        label={last ? t('lesson.start', { count: lesson.exercises.length }) : t('lesson.introNext')}
        disabled={disabled}
        onNext={() => {
          if (last) {
            player.audio.stop();
            onStart();
          } else turnTo(index + 1);
        }}
        {...(index > 0
          ? {
              back: {
                label: t('lesson.introBack'),
                disabled,
                onPress: () => {
                  turnTo(index - 1);
                },
              },
            }
          : {})}
      />
    </>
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
  progress: { gap: SPACE.s },
  parts: { flexDirection: 'row', gap: SPACE.xs },
  part: { flex: 1, height: 6, borderRadius: RADIUS.full },
});
