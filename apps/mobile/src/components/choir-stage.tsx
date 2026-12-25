import type { ChoirItem } from '@harmonia/exercises';
import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, StagePanel, useUiTheme } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';
import type { useChoirTrainer } from '@/choir/use-choir-trainer';
import { ChoirHeading, ChoirScoreView } from './choir-score';
import { ChoirStatus } from './choir-status';
import { StageKey } from './stage-key';
import { useReveal } from './use-reveal';

const COUNT_IN = [1, 2, 3, 4] as const;

interface Props {
  readonly item: ChoirItem;
  readonly trainer: ReturnType<typeof useChoirTrainer>;
  readonly headphones: boolean;
  readonly onHeadphones: (worn: boolean) => void;
  /** Es gibt schon einen Durchlauf, oder der letzte ließ sich nicht auswerten. */
  readonly again: boolean;
  readonly scroll: RefObject<ScrollViewInstance | null>;
}

/** Singbühne: Noten der eigenen Stimme, darunter Anhören und Start. Beim Singen bleiben nur die Noten. */
export function ChoirStage({ item, trainer, headphones, onHeadphones, again, scroll }: Props) {
  const { t } = useTranslation();
  const { state, busy, ready, start, stop } = trainer;
  const stage = useRef<ViewInstance>(null);
  const taking = busy && state.phase !== 'preview';
  useReveal(scroll, stage, taking, true);
  return (
    <View ref={stage}>
      <StagePanel ribbon={null} style={styles.stage}>
        <ChoirHeading item={item} onStage />
        <ChoirScoreView
          item={item}
          voice={item.params.voice}
          // Schon beim Vorzählen steht die Markierung unter der ersten Note.
          note={state.phase === 'countIn' ? 0 : state.note}
          onStage
        />
        <View style={taking ? styles.taking : null}>
          {taking && state.phase !== 'singing' ? <CountIn beat={state.beat} /> : null}
          <ChoirStatus trainer={trainer} onStage />
        </View>
        {busy ? (
          <StageKey icon="close" label={t('exercise.choirStop')} onPress={stop} />
        ) : (
          <>
            <View style={styles.listen}>
              {(['solo', 'all'] as const).map((mode) => (
                <StageKey
                  key={mode}
                  icon="play"
                  label={t(mode === 'solo' ? 'exercise.choirSolo' : 'exercise.choirAll')}
                  disabled={!ready}
                  onPress={() => {
                    start(mode);
                  }}
                  style={styles.option}
                />
              ))}
            </View>
            <View style={styles.headphones}>
              <StageKey
                checked={headphones}
                label={t('exercise.choirHeadphones')}
                onPress={() => {
                  onHeadphones(!headphones);
                }}
              />
              <AppText variant="footnote" tone="onHeroMuted">
                {t('exercise.choirHeadphonesHelp')}
              </AppText>
            </View>
            <Button
              testID="choir-start"
              variant="hero"
              icon="microphone"
              label={t(again ? 'exercise.choirRetry' : 'exercise.choirStart')}
              disabled={!headphones || !ready}
              onPress={() => {
                start('backing');
              }}
            />
          </>
        )}
      </StagePanel>
    </View>
  );
}

/** Vier Zählschläge vor dem Einsatz; der laufende leuchtet gelb. */
function CountIn({ beat }: { readonly beat: number }) {
  const { colors } = useUiTheme();
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.beats}>
      {COUNT_IN.map((number) => {
        const now = number === beat;
        return (
          <View
            key={number}
            style={[
              styles.beat,
              now
                ? { borderColor: colors.accent, backgroundColor: colors.accent }
                : { borderColor: colors.onHeroMuted },
            ]}
          >
            <AppText
              variant="title3"
              role="none"
              style={{ color: now ? colors.onAccent : colors.onHeroMuted }}
            >
              {number}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: RADIUS.sheet,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.xl,
    gap: SPACE.l,
  },
  // Gleiche Höhe beim Vorzählen und beim Singen, damit „Abbrechen“ stehen bleibt
  taking: { minHeight: 80, justifyContent: 'center', gap: SPACE.m },
  beats: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.m },
  beat: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listen: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  option: { flexGrow: 1, flexBasis: 220 },
  headphones: { gap: SPACE.s },
});
