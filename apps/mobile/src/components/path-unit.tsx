import type { PathLesson, PathUnit } from '@harmonia/content';
import { lessonPlan } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { RADIUS, SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import {
  AppText,
  Button,
  Card,
  Icon,
  KeyCard,
  moveTo,
  ProgressBar,
  Stage,
  useHaptics,
  useUiTheme,
} from '@harmonia/ui/native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LayoutChangeEvent } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { firstLesson } from '@/content';
import { useContentText } from '@/content/use-content-text';
import { areaIcon } from './path-filter';
import type { NoteState, Side } from './path-ribbon';
import { LANE, opposite, PathNote, PathRibbon, rowSide } from './path-ribbon';

/** Höhe einer Zeile, gemessen nach dem Layout; bis dahin 0 */
function useHeight() {
  const [height, setHeight] = useState(0);
  return {
    height,
    onLayout: (event: LayoutChangeEvent) => {
      setHeight(event.nativeEvent.layout.height);
    },
  };
}

/** Zwischenraum zweier Einheiten. Nach aufgeklappten Lektionen schwingt das Band noch zur Seite aus. */
export function PathGap({ passed, side = 0 }: { readonly passed: boolean; readonly side?: Side }) {
  return (
    <View style={styles.gap}>
      <PathRibbon height={GAP_HEIGHT} side={side} bow={ROW_HEIGHT} passed={passed ? 1 : 0} />
    </View>
  );
}

/** Hinweise und Knöpfe neben einem Bogen ohne Note */
function PathAside({
  side,
  passed,
  children,
}: {
  readonly side: Side;
  readonly passed: boolean;
  readonly children: ReactNode;
}) {
  const { height, onLayout } = useHeight();
  return (
    <View onLayout={onLayout} style={styles.aside}>
      <PathRibbon height={height} side={side} passed={passed ? 1 : 0} />
      {children}
    </View>
  );
}

/** Beginn einer Stufe: wie ein Studierzeichen auf dem Notensystem, mit Titel daneben. */
export function PathLevel({
  level,
  completed,
  total,
  passed,
}: {
  readonly level: number;
  readonly completed: number;
  readonly total: number;
  readonly passed: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <View style={styles.level}>
      <PathRibbon height={LEVEL_HEIGHT} side={0} passed={passed ? 1 : 0} />
      <View
        aria-hidden
        style={[
          styles.mark,
          {
            backgroundColor: colors.background,
            borderColor: passed ? colors.primary : colors.borderStrong,
          },
        ]}
      >
        <AppText variant="title3" role="none" tone={passed ? 'primary' : 'muted'}>
          {String(level)}
        </AppText>
      </View>
      <View>
        <AppText variant="title3">{t('path.level', { level })}</AppText>
        <AppText variant="footnote" tone="muted">
          {t('path.overviewUnits', { completed, total })}
        </AppText>
      </View>
    </View>
  );
}

const NOTE_ICONS: Readonly<Record<NoteState, IconName>> = {
  done: 'check',
  current: 'play',
  open: 'play',
  tested: 'sparkle',
  locked: 'lock',
};

function noteState(lesson: PathLesson, current: boolean): NoteState {
  switch (lesson.status) {
    case 'completed':
      return 'done';
    case 'tested':
      return 'tested';
    case 'locked':
      return 'locked';
    case 'open':
      return current ? 'current' : 'open';
  }
}

/** Eine Lektion: Notenkopf auf dem Band, daneben Titel und Umfang. Die ganze Zeile öffnet sie. */
function PathLessonRow({
  lesson,
  side,
  current,
}: {
  readonly lesson: PathLesson;
  readonly side: Side;
  readonly current: boolean;
}) {
  const { t } = useTranslation();
  const text = useContentText();
  const { colors, reduceMotion } = useUiTheme();
  const haptics = useHaptics();
  const { height, onLayout } = useHeight();
  const [hovered, setHovered] = useState(false);
  const press = useSharedValue(0);
  const state = noteState(lesson, current);
  const locked = state === 'locked';
  const first = lesson.id === firstLesson?.id;
  const name = first ? t('lesson.open') : t('lesson.openNamed', { title: text(lesson.titleKey) });
  const open = () => {
    router.push({ pathname: '/lesson', params: { id: lesson.id } });
  };
  const key = {
    onPressIn: () => {
      haptics.tap();
      press.value = moveTo(1, 'firm', reduceMotion);
    },
    onPressOut: () => {
      press.value = moveTo(0, 'firm', reduceMotion);
    },
    onHoverIn: () => {
      setHovered(true);
    },
    onHoverOut: () => {
      setHovered(false);
    },
  };
  const summary = (
    <>
      <AppText variant="title3" tone={locked ? 'muted' : 'default'}>
        {text(lesson.titleKey)}
      </AppText>
      <AppText variant="footnote" tone="muted">
        {t('lesson.taskCount', {
          count: lessonPlan(catalogue, lesson.id)?.exercises.length ?? 0,
        })}
        {lesson.status === 'open' ? '' : ` · ${t(`path.status_${lesson.status}`)}`}
      </AppText>
    </>
  );
  return (
    <View onLayout={onLayout} style={[styles.row, current ? styles.currentRow : null]}>
      <PathRibbon
        height={height}
        side={side}
        passed={state === 'done' || state === 'tested' ? 1 : current ? 0.5 : 0}
      />
      <PathNote height={height} side={side} state={state} icon={NOTE_ICONS[state]} press={press} />
      {current ? (
        <>
          {/* Auch der Notenkopf öffnet die Lektion; Tastatur und Screenreader nehmen den Knopf daneben. */}
          <Pressable aria-hidden tabIndex={-1} onPress={open} {...key} style={styles.noteTarget} />
          <Card style={styles.currentCard}>
            {summary}
            <Button
              size="medium"
              icon="play"
              label={first ? t('lesson.open') : t('lesson.openAnother')}
              accessibilityLabel={name}
              onPress={open}
              style={styles.start}
            />
          </Card>
        </>
      ) : (
        <>
          <View
            style={[
              styles.summary,
              hovered && !locked ? { backgroundColor: colors.primarySoft } : null,
            ]}
          >
            <View style={styles.summaryText}>{summary}</View>
            {locked ? null : <Icon name="chevronRight" color={colors.primary} size={22} />}
          </View>
          <Pressable
            role="button"
            aria-label={name}
            aria-disabled={locked}
            disabled={locked}
            onPress={open}
            {...key}
            style={styles.rowTarget}
          />
        </>
      )}
    </View>
  );
}

export interface PathUnitCardProps {
  readonly unit: PathUnit;
  readonly areaTitle: string;
  readonly expanded: boolean;
  readonly onToggle: () => void;
  /** Nächste Lektion, falls sie zu dieser Einheit gehört */
  readonly currentLessonId: string | null;
  /** Knopf zu einer fehlenden Voraussetzung */
  readonly prerequisite: (unitId: string) => ReactNode;
}

/** Eine Einheit: Karte als Taste zum Aufklappen, darunter ihre Lektionen auf dem Notenband. */
export function PathUnitCard({
  unit,
  areaTitle,
  expanded,
  onToggle,
  currentLessonId,
  prerequisite,
}: PathUnitCardProps) {
  const { t } = useTranslation();
  const text = useContentText();
  const { colors } = useUiTheme();
  const title = text(unit.titleKey);
  const current = currentLessonId !== null;
  const progress = t('path.lessonProgress', {
    completed: unit.completed,
    total: unit.lessons.length,
  });
  const reached = unit.status === 'completed' || unit.status === 'tested';
  const badge = {
    completed: { background: colors.primary, mark: colors.onPrimary, icon: 'check' },
    tested: { background: colors.primarySoft, mark: colors.primary, icon: 'sparkle' },
    open: { background: colors.primarySoft, mark: colors.primary, icon: areaIcon(unit.areaId) },
    locked: { background: colors.sunken, mark: colors.textMuted, icon: 'lock' },
  }[unit.status] as { background: string; mark: string; icon: IconName };
  const content = (
    <View style={styles.card}>
      <View style={[styles.badge, { backgroundColor: current ? colors.accent : badge.background }]}>
        <Icon
          name={current ? areaIcon(unit.areaId) : badge.icon}
          color={current ? colors.onAccent : badge.mark}
          size={26}
          strokeWidth={2.4}
        />
      </View>
      <View style={styles.cardText}>
        <AppText variant="overline" tone={current ? 'onHeroMuted' : 'muted'}>
          {areaTitle}
        </AppText>
        <AppText variant={current ? 'title2' : 'title3'} tone={current ? 'onHero' : 'default'}>
          {title}
        </AppText>
        {unit.completed > 0 && !reached ? (
          <ProgressBar
            tone={current ? 'hero' : 'primary'}
            value={unit.completed / unit.lessons.length}
            label={t('path.unitProgress')}
            valueText={progress}
            style={styles.bar}
          />
        ) : null}
        <AppText variant="footnote" tone={current ? 'onHeroMuted' : 'muted'}>
          {unit.status === 'open'
            ? progress
            : `${t(`path.status_${unit.status}`)} · ${t('path.lessonCount', { count: unit.lessons.length })}`}
        </AppText>
      </View>
      <View style={expanded ? styles.turned : null}>
        <Icon name="chevronDown" color={current ? colors.onHero : colors.textMuted} />
      </View>
    </View>
  );
  const independent = unit.lessonOrder === 'independent';
  const missing = independent ? [] : unit.prerequisiteUnitIds;
  const currentIndex = unit.lessons.findIndex((lesson) => lesson.id === currentLessonId);
  return (
    <View testID={`lesson-group-${unit.id}`}>
      <KeyCard
        label={t(expanded ? 'path.hideNamed' : 'path.showNamed', { title })}
        expanded={expanded}
        onPress={onToggle}
        face={current ? colors.hero : colors.surface}
        edge={current ? colors.primaryEdge : colors.surfaceEdge}
        {...(current ? {} : { border: colors.surfaceEdge })}
      >
        {current ? (
          <Stage ribbon={{ gap: 13, opacity: 0.14 }} style={styles.stage}>
            {content}
          </Stage>
        ) : (
          content
        )}
      </KeyCard>
      {expanded ? (
        <>
          {unit.status === 'tested' || independent || missing.length > 0 ? (
            <PathAside side={opposite(rowSide(0, currentIndex))} passed={reached}>
              {unit.status === 'tested' ? (
                <AppText variant="footnote" tone="muted">
                  {t('path.testedHint')}
                </AppText>
              ) : null}
              {independent ? (
                <AppText variant="footnote" tone="muted">
                  {t('path.independentLessons')}
                </AppText>
              ) : null}
              {missing.map(prerequisite)}
            </PathAside>
          ) : null}
          {unit.lessons.map((lesson, index) => {
            const side = rowSide(index, currentIndex);
            return (
              <View key={lesson.id} testID={`path-lesson-${lesson.id}`}>
                <PathLessonRow
                  lesson={lesson}
                  side={side}
                  current={lesson.id === currentLessonId}
                />
                {independent && lesson.prerequisiteUnitIds.length > 0 ? (
                  <PathAside side={opposite(side)} passed={lesson.status === 'completed'}>
                    {lesson.prerequisiteUnitIds.map(prerequisite)}
                  </PathAside>
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const GAP_HEIGHT = 24;
const LEVEL_HEIGHT = 72;
const ROW_HEIGHT = 92;

const styles = StyleSheet.create({
  gap: { height: GAP_HEIGHT },
  aside: { paddingLeft: LANE + SPACE.m, paddingVertical: SPACE.m, gap: SPACE.s },
  level: {
    minHeight: LEVEL_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.l,
    paddingLeft: LANE / 2 - 20,
  },
  // Studierzeichen: Zahl im Kästchen, wie es im Notenbild Abschnitte markiert
  mark: {
    width: 40,
    height: 40,
    borderWidth: 2.4,
    borderRadius: RADIUS.mark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stage: { borderRadius: RADIUS.card },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.l,
    paddingVertical: SPACE.l,
    paddingRight: SPACE.l,
    // Mitte des Symbols über der Mitte des Notensystems
    paddingLeft: LANE / 2 - 26,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1, minWidth: 0, gap: SPACE.xs },
  bar: { marginVertical: SPACE.xs },
  turned: { transform: [{ rotate: '180deg' }] },
  row: { minHeight: ROW_HEIGHT, justifyContent: 'center', paddingLeft: LANE },
  currentRow: { paddingVertical: SPACE.m },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.s,
    borderRadius: RADIUS.control,
    paddingHorizontal: SPACE.m,
    paddingVertical: SPACE.m,
  },
  summaryText: { flex: 1, minWidth: 0, gap: 2 },
  rowTarget: { ...StyleSheet.absoluteFill, borderRadius: RADIUS.control },
  noteTarget: { position: 'absolute', left: 0, top: 0, bottom: 0, width: LANE },
  currentCard: { gap: SPACE.xs },
  start: { marginTop: SPACE.s },
});
