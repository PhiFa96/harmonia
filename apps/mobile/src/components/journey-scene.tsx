import type { HistoryStop } from '@harmonia/content';
import type { HistoryJourneyText } from '@harmonia/i18n';
import { engineLanguage } from '@harmonia/i18n';
import { describeScore, followPlan, layoutScore, parseScore } from '@harmonia/notation';
import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, MusicText, StagePanel } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import { useLocale } from '@/i18n';
import { Columns } from './columns';
import { EraScore } from './era-score';
import { FollowedScore } from './followed-score';
import { ProblemCard } from './problem-card';
import { ScoreFit } from './score-fit';
import { SourceLink } from './source-link';
import { StepDock } from './step-dock';
import { usePiecePlayback } from './use-piece-playback';
import { useWide } from './use-wide';

const LAYOUT_OPTIONS = { endBarline: 'final' } as const;

/** Erster Schritt einer Station: das Klangmodell, wie man es damals und wie man es heute schreibt */
export function JourneyScene({
  stop,
  copy,
  onNext,
}: {
  readonly stop: HistoryStop;
  readonly copy: HistoryJourneyText;
  readonly onNext: () => void;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const wide = useWide();
  const score = useMemo(() => parseScore(stop.sceneScore), [stop.sceneScore]);
  const plan = useMemo(() => followPlan(score, EXAMPLE_BPM, LAYOUT_OPTIONS), [score]);
  const audio = usePiecePlayback(score, plan, EXAMPLE_BPM);
  const step = audio.step === null ? undefined : plan.steps[audio.step];
  // Seit der Klassik sieht die Notenschrift aus wie heute; ein zweites Bild zeigte dasselbe noch einmal.
  const modern = stop.id === 'classical';
  const listen = (
    <View style={styles.listen}>
      <Button
        variant="hero"
        icon={audio.playing ? 'stop' : 'play'}
        label={t(audio.playing ? 'historyJourney.stop' : 'historyJourney.play')}
        onPress={
          audio.playing
            ? audio.stop
            : () => {
                void audio.play({ from: 0, to: plan.measureSeconds.length - 2 });
              }
        }
        style={wide ? styles.playWide : null}
      />
      <MusicText variant="footnote" tone="onHeroMuted">
        {copy.modelCaption}
      </MusicText>
    </View>
  );
  return (
    <>
      <StagePanel ribbon={null} style={[styles.stage, wide ? styles.stageWide : null]}>
        <View style={[styles.side, wide ? styles.half : null]}>
          <View style={styles.titles}>
            <AppText variant="small" tone="onHeroMuted">
              {t('historyJourney.years', stop.years)}
            </AppText>
            <MusicText variant={wide ? 'display' : 'title1'} tone="onHero">
              {copy.title}
            </MusicText>
          </View>
          {wide ? listen : null}
        </View>
        <View style={wide ? styles.half : null}>
          <EraScore
            era={stop.id}
            score={score}
            beat={step ? (step.atSeconds * EXAMPLE_BPM) / 60 : null}
            {...(modern
              ? {
                  label: describeScore(score, engineLanguage(locale))
                    .map(({ text }) => text)
                    .join('; '),
                }
              : {})}
          />
        </View>
        {wide ? null : listen}
      </StagePanel>
      {audio.error ? <ProblemCard text={t('historyJourney.audioError')} /> : null}
      <Columns
        first={
          <View style={[styles.text, wide ? styles.beside : null]}>
            <MusicText>{copy.scene}</MusicText>
            <SourceLink source={stop.source} flush />
          </View>
        }
        second={
          <Card style={styles.text}>
            <AppText variant="title3">{t('historyJourney.oldNotation')}</AppText>
            <MusicText>{copy.notationCaption}</MusicText>
            {modern ? null : (
              <>
                <AppText variant="title3" style={styles.next}>
                  {t('historyJourney.newNotation')}
                </AppText>
                <ScoreFit width={layoutScore(score, LAYOUT_OPTIONS).width + 2} max={12}>
                  {(staffSpace) => (
                    <FollowedScore
                      score={score}
                      step={step}
                      staffSpace={staffSpace}
                      layoutOptions={LAYOUT_OPTIONS}
                    />
                  )}
                </ScoreFit>
              </>
            )}
          </Card>
        }
      />
      <AppText variant="footnote" tone="muted">
        {t('historyJourney.draft')}
      </AppText>
      <StepDock label={t('historyJourney.next')} onNext={onNext} />
    </>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, padding: SPACE.l, gap: SPACE.l },
  stageWide: { flexDirection: 'row', alignItems: 'center', padding: SPACE.xxl, gap: SPACE.xxl },
  half: { flex: 1 },
  side: { gap: SPACE.xl },
  titles: { gap: SPACE.xs },
  listen: { gap: SPACE.m },
  playWide: { alignSelf: 'flex-start', minWidth: 260 },
  text: { gap: SPACE.m },
  // Der Text beginnt auf der Höhe der Überschrift in der Karte daneben.
  beside: { paddingTop: SPACE.l },
  next: { marginTop: SPACE.s },
});
