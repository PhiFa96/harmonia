import { availableExamTemplates } from '@harmonia/content';
import { catalogue, examTemplates } from '@harmonia/content/catalogue';
import { historyStops } from '@harmonia/content/history-journey';
import { pieces } from '@harmonia/content/pieces';
import type { PracticeSet } from '@harmonia/exercises';
import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Chip, StagePanel, useUiTheme } from '@harmonia/ui/native';
import type { Href } from 'expo-router';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  choirDraftLessons,
  levelFiveDraftLessons,
  partWritingDraftLessons,
} from '@/content/draft-lessons';
import { enabledInRelease } from '@/content/release-scope';
import { Grid } from './grid';
import { ReviewEntry, useDueReviews } from './review-entry';
import { TopicTile } from './topic-tile';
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

interface Area {
  readonly feature: string;
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
  readonly path: Href;
  /** Gibt es dafür Inhalte in diesem Build? */
  readonly filled?: boolean;
}

/** Bereiche außerhalb des ersten Release-Umfangs, nach Freigabe des Builds gefiltert */
function AreaGroup({ title, areas }: { readonly title: string; readonly areas: readonly Area[] }) {
  const columns = useWide() ? 2 : 1;
  const open = areas.filter(({ feature, filled = true }) => filled && enabledInRelease(feature));
  if (!open.length) return null;
  return (
    <>
      <AppText variant="title2" style={styles.heading}>
        {title}
      </AppText>
      <Grid columns={columns}>
        {open.map(({ title: name, icon, text, path }) => (
          <TopicTile
            key={name}
            icon={icon}
            title={name}
            text={text}
            onPress={() => {
              router.push(path);
            }}
          />
        ))}
      </Grid>
    </>
  );
}

function MoreAreas() {
  const { t } = useTranslation();
  return (
    <>
      <AreaGroup
        title={t('exercise.together')}
        areas={[
          {
            feature: 'rush',
            icon: 'bolt',
            title: t('rush.title'),
            text: t('rush.entry'),
            path: '/rush',
          },
          {
            feature: 'duel',
            icon: 'trophy',
            title: t('duel.title'),
            text: t('duel.entry'),
            path: '/duel',
          },
          {
            feature: 'dailyPuzzle',
            icon: 'calendar',
            title: t('puzzle.title'),
            text: t('puzzle.entry'),
            path: '/daily-puzzle',
          },
          {
            feature: 'friends',
            icon: 'people',
            title: t('friends.title'),
            text: t('friends.entry'),
            path: '/friends',
          },
        ]}
      />
      <AreaGroup
        title={t('exercise.deepen')}
        areas={[
          {
            feature: 'exam',
            icon: 'school',
            title: t('exam.title'),
            text: t('exam.entry'),
            path: '/exam',
            filled: availableExamTemplates(catalogue, examTemplates).length > 0,
          },
          {
            feature: 'microphone',
            icon: 'tuningFork',
            title: t('tuner.title'),
            text: t('tuner.entry'),
            path: '/tuner',
          },
          {
            feature: 'phaseFour',
            icon: 'microphone',
            title: t('exercise.type_CHOIR_PART'),
            text: t('exercise.choirEntry'),
            path: '/choir',
            filled: choirDraftLessons().length > 0,
          },
          {
            feature: 'phaseFour',
            icon: 'document',
            title: t('exercise.type_VOICE_LEADING'),
            text: t('exercise.satbEntry'),
            path: '/part-writing',
            filled: partWritingDraftLessons().length > 0,
          },
          {
            feature: 'phaseFour',
            icon: 'star',
            title: t('exercise.levelFiveTitle'),
            text: t('exercise.levelFiveEntry'),
            path: '/level-five',
            filled: levelFiveDraftLessons().length > 0,
          },
          {
            feature: 'phaseFour',
            icon: 'globe',
            title: t('historyJourney.title'),
            text: t('historyJourney.entry'),
            path: '/history-journey',
            filled: historyStops.length > 0,
          },
        ]}
      />
    </>
  );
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
        {pieces.length ? (
          <TopicTile
            icon="headphones"
            title={t('pieces.title')}
            text={t('pieces.entry')}
            onPress={() => {
              router.push('/pieces');
            }}
          />
        ) : null}
      </Grid>
      {learned ? null : (
        <>
          <AppText variant="title2" style={styles.heading}>
            {t('exercise.later')}
          </AppText>
          {own}
        </>
      )}
      <MoreAreas />
    </>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: SPACE.s },
  stage: { borderRadius: RADIUS.sheet, padding: SPACE.xl, gap: SPACE.l },
  stageTexts: { gap: SPACE.xs, maxWidth: LAYOUT.maxContentWidth },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  stageAction: { alignSelf: 'flex-start' },
});
