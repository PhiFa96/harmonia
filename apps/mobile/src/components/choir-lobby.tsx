import type { ContentCatalogue } from '@harmonia/content';
import { resolveLesson } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { choirScore, createLessonSession, pitchInputLabel } from '@harmonia/exercises';
import { keyboardMidi } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { AppText, Card, KeyCard, useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { choirDraftLessons } from '@/content/draft-lessons';
import { useContentText } from '@/content/use-content-text';
import { useMusicLocale } from '@/i18n';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { SubPage } from './sub-page';
import { useWide } from './use-wide';

/** Startseite des Chor-Trainers: Die vier Stimmen stehen untereinander wie in einer Chorpartitur. */
export function ChoirLobby({ onOpen }: { readonly onOpen: (lessonId: string) => void }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const lessons = choirDraftLessons();
  if (!lessons.length)
    return (
      <SubPage title={t('exercise.type_CHOIR_PART')}>
        <Card>
          <AppText>{t('learn.unavailable')}</AppText>
        </Card>
      </SubPage>
    );
  return (
    <SubPage title={t('exercise.type_CHOIR_PART')} intro={t('exercise.choirIntro')} spread>
      <View style={styles.system}>
        <View aria-hidden style={[styles.bracket, { borderColor: colors.primary }]} />
        <View style={styles.voices}>
          {lessons.map((lesson) => (
            <VoiceKey key={lesson.id} lesson={lesson} onPress={onOpen} />
          ))}
        </View>
      </View>
      <Columns
        first={
          <Card>
            <DetailRow icon="headphones" text={t('exercise.choirHeadphonesHelp')} />
          </Card>
        }
        second={
          <Card>
            <DetailRow icon="note" text={t('exercise.choirSource')} />
          </Card>
        }
      />
      <AppText variant="footnote" tone="muted">
        {t('exercise.choirDraft')}
      </AppText>
    </SubPage>
  );
}

/** Eine Stimme als Taste: Name, Umfang in den Aufgaben und ihre Noten im ersten Stück */
function VoiceKey({
  lesson,
  onPress,
}: {
  readonly lesson: ContentCatalogue['lessons'][number];
  readonly onPress: (lessonId: string) => void;
}) {
  const { t } = useTranslation();
  const text = useContentText();
  const locale = useMusicLocale();
  const wide = useWide();
  const { colors } = useUiTheme();
  const part = useMemo(() => {
    const resolved = resolveLesson(catalogue, lesson.id);
    const items = (resolved ? createLessonSession(resolved, 'preview').initial.items : []).flatMap(
      (item) => (item.type === 'CHOIR_PART' ? [item] : []),
    );
    const [first] = items;
    if (!first) return null;
    const { voice } = first.params;
    const pitches = items
      .flatMap((item) => item.parts[voice])
      .sort((a, b) => keyboardMidi(a) - keyboardMidi(b));
    return { voice, score: choirScore(first, voice), low: pitches[0], high: pitches.at(-1) };
  }, [lesson.id]);
  return (
    <KeyCard
      testID={`choir-start-${lesson.id}`}
      label={text(lesson.titleKey)}
      face={colors.surface}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      onPress={() => {
        onPress(lesson.id);
      }}
      style={[styles.voice, wide ? styles.voiceWide : null]}
    >
      {part ? (
        <>
          <View style={[styles.name, wide ? styles.nameWide : null]}>
            <AppText variant="title3">{t(`exercise.satb_${part.voice}`)}</AppText>
            {part.low && part.high ? (
              <AppText variant="footnote" tone="muted">
                {t('exercise.satbRange', {
                  low: pitchInputLabel(part.low, locale),
                  high: pitchInputLabel(part.high, locale),
                })}
              </AppText>
            ) : null}
          </View>
          {/* Am Handy läuft die Stimme rechts aus der Taste hinaus, am Rechner steht sie ganz da. */}
          <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.opening}>
            <ScoreView score={part.score} staffSpace={wide ? 11 : 8} color={colors.text} />
          </View>
        </>
      ) : null}
    </KeyCard>
  );
}

const styles = StyleSheet.create({
  system: { flexDirection: 'row', gap: SPACE.s },
  // Klammer einer Chorpartitur: gerade, mit kurzen Enden
  bracket: {
    width: 10,
    marginBottom: SPACE.xs,
    borderLeftWidth: 4,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  voices: { flex: 1, gap: SPACE.s },
  voice: { paddingVertical: SPACE.m, gap: SPACE.xs },
  voiceWide: { flexDirection: 'row', alignItems: 'center', gap: SPACE.l },
  name: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.l,
  },
  nameWide: { width: 156, flexDirection: 'column', alignItems: 'flex-start' },
  opening: {
    flexGrow: 1,
    flexShrink: 1,
    height: 92,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    paddingLeft: SPACE.s,
  },
});
