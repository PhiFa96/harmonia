import type { PracticeSet } from '@harmonia/exercises';
import { historyStops } from '@harmonia/content/history-journey';
import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Chip, Icon, KeyCard, StagePanel, useUiTheme } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { enabledInRelease } from '@/content/release-scope';
import { ChoirEntry } from './choir-entry';
import { DailyPuzzleEntry } from './daily-puzzle-entry';
import { DuelEntry } from './duel-entry';
import { IconTile } from './entry-card';
import { ExamEntry } from './exam-entry';
import { FriendsEntry } from './friends-entry';
import { Grid } from './grid';
import { LevelFiveEntry } from './level-five-entry';
import { PartWritingEntry } from './part-writing-entry';
import { PiecesEntry } from './pieces-entry';
import { ReviewEntry, useDueReviews } from './review-entry';
import { RushEntry } from './rush-entry';
import { TunerEntry } from './tuner-entry';
import { useWide } from './use-wide';
import { WeaknessEntry } from './weakness-entry';

/** Übungssätze der Startseite; „mini“ gehört zur Einrichtung. */
export type MenuSet = Exclude<PracticeSet, 'mini'>;

const TOPICS = [
  { set: 'pitch', icon: 'pencil', text: 'construction' },
  { set: 'tonality', icon: 'steps', text: 'tonality' },
  { set: 'chords', icon: 'chord', text: 'chord' },
  { set: 'rhythm', icon: 'rhythm', text: 'rhythm' },
  { set: 'harmony', icon: 'ear', text: 'harmony' },
  { set: 'knowledge', icon: 'book', text: 'knowledge' },
] as const satisfies readonly {
  readonly set: MenuSet;
  readonly icon: IconName;
  readonly text: string;
}[];

const READING_TYPES = [
  { type: 'NOTE_NAME', icon: 'note' },
  { type: 'INTERVAL_IDENTIFY_VISUAL', icon: 'eye' },
  { type: 'INTERVAL_IDENTIFY_AURAL', icon: 'ear' },
] as const satisfies readonly { readonly type: string; readonly icon: IconName }[];

/** Kachel eines Übungssatzes: Symbol, Titel, Inhalt. Die ganze Kachel ist die Taste. */
function TopicTile({
  icon,
  title,
  text,
  disabled = false,
  onPress,
}: {
  readonly icon: IconName;
  readonly title: string;
  readonly text?: string;
  readonly disabled?: boolean;
  readonly onPress: () => void;
}) {
  const { colors } = useUiTheme();
  return (
    <KeyCard
      label={title}
      face={colors.surface}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      disabled={disabled}
      onPress={onPress}
      style={styles.tile}
    >
      <IconTile icon={icon} />
      <View style={styles.texts}>
        <AppText variant="title3">{title}</AppText>
        {text === undefined ? null : (
          <AppText variant="footnote" tone="muted">
            {text}
          </AppText>
        )}
      </View>
      <View aria-hidden style={styles.chevron}>
        <Icon name="chevronRight" size={20} strokeWidth={2.4} color={colors.borderStrong} />
      </View>
    </KeyCard>
  );
}

/** Notenzeile hinter dem Einstieg: Sie läuft unter dem Text hindurch, die Noten stehen rechts im Freien. */
const RIBBONS = {
  narrow: {
    gap: 10,
    opacity: 0.22,
    wave: (width: number, height: number): Wave => ({
      axis: 'x',
      center: height * 0.83,
      amplitude: height * 0.05,
      length: width * 1.2,
      phase: 2.6,
    }),
    notes: [
      { at: 0.82, position: 2 },
      { at: 0.93, position: 5, accent: true },
    ],
  },
  wide: {
    gap: 14,
    opacity: 0.22,
    wave: (width: number, height: number): Wave => ({
      axis: 'x',
      center: height * 0.56,
      amplitude: height * 0.12,
      length: width * 0.9,
      phase: 1.1,
    }),
    notes: [
      { at: 0.67, position: 0 },
      { at: 0.755, position: 2 },
      { at: 0.84, position: 4 },
      { at: 0.925, position: 7, accent: true },
    ],
  },
} as const;

/** Auf schmaleren Fenstern reicht der Knopf bis an die Noten heran. */
const NOTES_FROM = 375;

/** Der gemischte Satz zum schnellen Einstieg */
function ReadingStage({
  disabled,
  onStart,
}: {
  readonly disabled: boolean;
  readonly onStart: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const wide = useWide();
  const { width } = useWindowDimensions();
  const ribbon = RIBBONS[wide ? 'wide' : 'narrow'];
  return (
    <StagePanel
      ribbon={width < NOTES_FROM ? { ...ribbon, notes: [] } : ribbon}
      style={styles.stage}
    >
      <View style={styles.stageTexts}>
        <AppText variant="title2" style={{ color: colors.onHero }}>
          {t('exercise.title')}
        </AppText>
        <AppText style={{ color: colors.onHeroMuted }}>{t('exercise.intro')}</AppText>
      </View>
      <View style={styles.chips}>
        {READING_TYPES.map(({ type, icon }) => (
          <Chip key={type} tone="hero" icon={icon} label={t(`exercise.type_${type}`)} />
        ))}
      </View>
      <Button
        variant="hero"
        icon="play"
        label={t('exercise.start')}
        disabled={disabled}
        onPress={onStart}
        style={styles.stageAction}
      />
    </StagePanel>
  );
}

/** Bereiche außerhalb des ersten Release-Umfangs; jeder prüft seine Freigabe selbst. */
function MoreEntries() {
  const { t } = useTranslation();
  const entries = [
    enabledInRelease('rush') ? <RushEntry key="rush" /> : null,
    enabledInRelease('exam') ? <ExamEntry key="exam" /> : null,
    enabledInRelease('duel') ? <DuelEntry key="duel" /> : null,
    enabledInRelease('dailyPuzzle') ? <DailyPuzzleEntry key="puzzle" /> : null,
    enabledInRelease('friends') ? <FriendsEntry key="friends" /> : null,
    enabledInRelease('phaseFour') ? <LevelFiveEntry key="five" /> : null,
    enabledInRelease('microphone') ? <TunerEntry key="tuner" /> : null,
    enabledInRelease('phaseFour') ? <PartWritingEntry key="writing" /> : null,
    enabledInRelease('phaseFour') ? <ChoirEntry key="choir" /> : null,
    enabledInRelease('phaseFour') && historyStops.length ? (
      <TopicTile
        key="history"
        icon="globe"
        title={t('historyJourney.title')}
        onPress={() => {
          router.push('/history-journey');
        }}
      />
    ) : null,
  ].filter((entry) => entry !== null);
  return entries.length ? <View style={styles.more}>{entries}</View> : null;
}

/** Startseite des Tabs „Üben“: Wiederholen, gezielt üben oder ein Thema frei wählen. */
export function PracticeMenu({
  pending,
  onStart,
}: {
  /** Ein Start wird gerade geprüft; solange nimmt die Seite keinen zweiten an. */
  readonly pending: boolean;
  readonly onStart: (set: MenuSet) => void;
}) {
  const { t } = useTranslation();
  const wide = useWide();
  const { learned } = useDueReviews();
  const columns = wide ? 2 : 1;
  const own = (
    <Grid columns={columns}>
      <ReviewEntry />
      <WeaknessEntry />
    </Grid>
  );
  return (
    <>
      {learned ? own : null}
      <ReadingStage
        disabled={pending}
        onStart={() => {
          onStart('reading');
        }}
      />
      <AppText variant="title2" style={styles.heading}>
        {t('exercise.topics')}
      </AppText>
      <Grid columns={columns}>
        {TOPICS.map(({ set, icon, text }) => (
          <TopicTile
            key={set}
            icon={icon}
            title={t(`exercise.${text}Start`)}
            text={t(`exercise.${text}Intro`)}
            disabled={pending}
            onPress={() => {
              onStart(set);
            }}
          />
        ))}
        <TopicTile
          icon="keyboard"
          title={t('exercise.noteInput')}
          text={t('exercise.noteInputIntro')}
          onPress={() => {
            router.push('/note-input');
          }}
        />
      </Grid>
      {learned ? null : (
        <>
          <AppText variant="title2" style={styles.heading}>
            {t('exercise.later')}
          </AppText>
          {own}
        </>
      )}
      <PiecesEntry />
      <MoreEntries />
    </>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: SPACE.s },
  stage: { borderRadius: RADIUS.sheet, padding: SPACE.xl, gap: SPACE.l },
  stageTexts: { gap: SPACE.xs, maxWidth: LAYOUT.maxContentWidth },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  stageAction: { alignSelf: 'flex-start' },
  tile: { flexGrow: 1, flexDirection: 'row', gap: SPACE.m, padding: SPACE.l },
  texts: { flex: 1, gap: SPACE.xs },
  chevron: { justifyContent: 'center' },
  more: { gap: SPACE.m },
});
