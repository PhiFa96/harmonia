import type { KnowledgeLocale, TutorAnswer, TutorExample } from '@harmonia/content';
import type { Wave } from '@harmonia/ui';
import { RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import {
  AppText,
  Button,
  Card,
  Icon,
  MusicText,
  PressRow,
  StaffRibbon,
  useUiTheme,
} from '@harmonia/ui/native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { checkedTutorExample } from '@/tutor/example';
import { TutorScore } from './tutor-score';
import { useExercisePlayback } from './use-exercise-playback';
import { useWanderingNote } from './use-wandering-note';

export interface TutorAnswerCardProps {
  readonly answer: TutorAnswer;
  readonly locale: KnowledgeLocale;
  /** Die Antwort kommt gerade noch an. */
  readonly streaming?: boolean;
  /** Vorbereitetes Beispielgespräch: ohne Quellenhinweis und ohne Meldung */
  readonly sample?: boolean;
  /** Fehlt, solange die Antwort noch nicht gespeichert ist. */
  readonly onReport?: (() => void) | undefined;
}

/** Antwort des Tutors: Text, geprüfte Notenbeispiele und Quellen */
export function TutorAnswerCard({
  answer,
  locale,
  streaming = false,
  sample = false,
  onReport,
}: TutorAnswerCardProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const citations = answer.citations ?? [];
  const reportable = onReport && !streaming && (answer.text !== '' || answer.examples.length > 0);
  return (
    <Card style={styles.card}>
      <View style={styles.speaker}>
        <View aria-hidden style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
          <Icon name="sparkle" size={18} color={colors.primary} filled />
        </View>
        <AppText variant="small">{t('tutor.assistant')}</AppText>
      </View>
      {answer.simulation ? <Aside>{t('tutor.simulation')}</Aside> : null}
      {answer.text === '' ? null : (
        <MusicText selectable testID="tutor-answer-text">
          {answer.text}
        </MusicText>
      )}
      {answer.examples.map((example) => (
        <TutorExampleView key={example.id} example={example} locale={locale} />
      ))}
      {streaming ? (
        <Writing />
      ) : answer.status === 'complete' ? null : (
        <Aside>{t(`tutor.status_${answer.status}`)}</Aside>
      )}
      {citations.length > 0 ? (
        <Sources citations={citations} disabled={streaming} />
      ) : streaming || sample || answer.text === '' ? null : (
        <Aside>{t('tutor.noSource')}</Aside>
      )}
      {answer.errors.includes('invalid_citation') ? (
        <Aside>{t('tutor.invalidSource')}</Aside>
      ) : null}
      {reportable ? (
        <Button
          variant="ghost"
          size="medium"
          label={t('tutor.report')}
          onPress={onReport}
          style={styles.report}
        />
      ) : null}
    </Card>
  );
}

/** Randbemerkung zu einer Antwort */
function Aside({ children }: { readonly children: string }) {
  return (
    <AppText variant="footnote" tone="muted">
      {children}
    </AppText>
  );
}

/** Die fallende Antwort auf die steigende Frage der Bühne (tutor-start.tsx) */
export const REPLY = [5, 4, 2, 0] as const;
const STAFF = { width: 88, height: 32, gap: 5 } as const;
const calm = (width: number, height: number): Wave => ({
  axis: 'x',
  center: height / 2,
  amplitude: 2,
  length: width * 1.4,
  phase: 0.5,
});

/** Der Tutor schreibt: Die gelbe Note läuft durch seine Antwort. */
function Writing() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const current = useWanderingNote(REPLY.length);
  return (
    <View style={styles.writing}>
      <View style={styles.staff}>
        <StaffRibbon
          {...STAFF}
          color={colors.textMuted}
          opacity={0.4}
          wave={calm}
          notes={REPLY.map((position, index) => ({
            position,
            at: (index + 0.5) / REPLY.length,
            accent: index === current,
          }))}
        />
      </View>
      <Aside>{t('tutor.sending')}</Aside>
    </View>
  );
}

function Sources({
  citations,
  disabled,
}: {
  readonly citations: NonNullable<TutorAnswer['citations']>;
  readonly disabled: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <View style={[styles.sources, { borderTopColor: colors.border }]}>
      <AppText variant="small">{t('tutor.sources')}</AppText>
      {citations.map((citation, index) => (
        <View key={citation.id}>
          <PressRow
            role="link"
            aria-disabled={disabled}
            disabled={disabled}
            onPress={() => {
              router.push(citation.href);
            }}
            style={styles.source}
          >
            <Icon name="book" size={20} color={colors.primary} />
            <MusicText variant="small" tone="primary" style={styles.fill}>
              {t('tutor.source', {
                number: index + 1,
                title: citation.title,
                heading: citation.heading,
              })}
            </MusicText>
            <Icon name="chevronRight" size={18} strokeWidth={2.4} color={colors.borderStrong} />
          </PressRow>
          <View style={styles.quote}>
            <MusicText variant="footnote" tone="muted" selectable numberOfLines={4}>
              {citation.quote}
            </MusicText>
            {citation.preview ? <Aside>{t('tutor.previewSource')}</Aside> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

/** Ein Notenbeispiel, dessen Quelle die Engine noch einmal nachgerechnet hat, zum Lesen und Hören */
function TutorExampleView({
  example,
  locale,
}: {
  readonly example: TutorExample;
  readonly locale: KnowledgeLocale;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const score = useMemo(() => {
    try {
      return checkedTutorExample(example.example);
    } catch {
      return undefined;
    }
  }, [example.example]);
  const audio = useExercisePlayback(score, example.example.bpm);
  if (!score) return <Aside>{t('tutor.invalidExample')}</Aside>;
  return (
    <Frame testID="tutor-example">
      <View style={styles.checked}>
        <View aria-hidden>
          <Icon name="check" size={18} strokeWidth={2.6} color={colors.success} />
        </View>
        <AppText variant="small" style={styles.fill}>
          {t('tutor.example')}
        </AppText>
      </View>
      <TutorScore
        score={score}
        locale={locale}
        bpm={example.example.bpm}
        startedAt={audio.startedAt}
      />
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
          {t('lesson.exampleTempo', { bpm: example.example.bpm })}
        </AppText>
      </View>
      {audio.error ? (
        <AppText variant="small" tone="danger" role="alert">
          {t('exercise.audioError')}
        </AppText>
      ) : null}
    </Frame>
  );
}

function Frame({ children, testID }: { readonly children: ReactNode; readonly testID: string }) {
  const { colors } = useUiTheme();
  return (
    <View testID={testID} style={[styles.frame, { borderColor: colors.border }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // Die flache Ecke zeigt zum Sprecher, bei der Frage rechts, bei der Antwort links.
  card: { gap: SPACE.m, borderTopLeftRadius: RADIUS.mark },
  speaker: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  writing: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.m },
  staff: { width: STAFF.width, height: STAFF.height, overflow: 'hidden' },
  sources: { gap: SPACE.s, paddingTop: SPACE.m, borderTopWidth: 1 },
  source: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.s,
    minHeight: TOUCH.min,
    marginHorizontal: -SPACE.s,
    paddingHorizontal: SPACE.s,
    borderRadius: RADIUS.input,
  },
  quote: { gap: SPACE.xs, paddingLeft: 20 + SPACE.s },
  fill: { flex: 1 },
  frame: { gap: SPACE.m, padding: SPACE.m, borderWidth: 1, borderRadius: RADIUS.control },
  checked: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  listen: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.m },
  tempo: { flexGrow: 1, flexShrink: 1, flexBasis: 140 },
  report: { alignSelf: 'flex-start', marginLeft: -SPACE.xl, marginVertical: -SPACE.s },
});
