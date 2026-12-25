import type { ContentCatalogue } from '@harmonia/content';
import { resolveLesson } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { createLessonSession, satbScore } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Card, KeyCard, useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { partWritingDraftLessons } from '@/content/draft-lessons';
import { useContentText } from '@/content/use-content-text';
import { ColumnStaff, columnCenter } from './column-staff';
import { Grid } from './grid';
import { NoteNames } from './note-names';
import { Section } from './section';
import { SubPage } from './sub-page';
import { useWide } from './use-wide';

/** Startseite des vierstimmigen Satzes: Jede Taste zeigt, was vorgegeben ist. */
export function PartWritingLobby({ onOpen }: { readonly onOpen: (lessonId: string) => void }) {
  const { t } = useTranslation();
  const text = useContentText();
  const wide = useWide();
  const lessons = partWritingDraftLessons();
  if (!lessons.length)
    return (
      <SubPage title={t('exercise.type_VOICE_LEADING')}>
        <Card>
          <AppText>{t('learn.unavailable')}</AppText>
        </Card>
      </SubPage>
    );
  const units = catalogue.units.filter((unit) =>
    lessons.some((lesson) => lesson.unitId === unit.id),
  );
  return (
    <SubPage title={t('exercise.type_VOICE_LEADING')} intro={t('exercise.satbIntro')} spread>
      {units.map((unit) => (
        <Section
          key={unit.id}
          title={`${t('exercise.satbStage', { level: unit.id.includes('.l4.') ? 4 : 5 })} · ${text(unit.titleKey)}`}
        >
          <Grid columns={wide ? 3 : 1}>
            {lessons
              .filter((lesson) => lesson.unitId === unit.id)
              .map((lesson) => (
                <GivenCard key={lesson.id} lesson={lesson} onPress={onOpen} />
              ))}
          </Grid>
        </Section>
      ))}
      <View style={styles.notes}>
        <AppText variant="footnote" tone="muted">
          {t('exercise.satbInternal')}
        </AppText>
        <AppText variant="footnote" tone="muted">
          {t('exercise.satbDraft')}
        </AppText>
      </View>
    </SubPage>
  );
}

/** Die vorgegebene Stimme und die Harmonien darunter; bei den Funktionen sind die Notenlinien leer. */
function GivenCard({
  lesson,
  onPress,
}: {
  readonly lesson: ContentCatalogue['lessons'][number];
  readonly onPress: (lessonId: string) => void;
}) {
  const text = useContentText();
  const { colors } = useUiTheme();
  const given = useMemo(() => {
    const resolved = resolveLesson(catalogue, lesson.id);
    const item = resolved && createLessonSession(resolved, 'preview').initial.items[0];
    if (item?.type !== 'VOICE_LEADING') return null;
    const { mode } = item.params;
    return {
      score: satbScore(item.given, item.fifths, mode === 'bass' ? 'bass' : 'soprano'),
      functions: item.functions,
    };
  }, [lesson.id]);
  return (
    <KeyCard
      testID={`satb-start-${lesson.id}`}
      label={text(lesson.titleKey)}
      face={colors.surface}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      onPress={() => {
        onPress(lesson.id);
      }}
      style={styles.card}
    >
      <AppText variant="title3">{text(lesson.titleKey)}</AppText>
      {given ? (
        <View aria-hidden importantForAccessibility="no-hide-descendants">
          <ColumnStaff
            score={given.score}
            barlines
            max={10}
            below={(columns) => (
              <NoteNames names={given.functions} center={(index) => columnCenter(columns, index)} />
            )}
          />
        </View>
      ) : null}
    </KeyCard>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, gap: SPACE.s, padding: SPACE.l },
  notes: { gap: SPACE.xs },
});
