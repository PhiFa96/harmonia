import type { TutorScope } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import type { BannerNote } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { IconTile } from './entry-card';
import { Section } from './section';
import { REPLY } from './tutor-answer';

/** Frage und Antwort wie in der Melodielehre: Die Frage steigt und bleibt offen, die Antwort kehrt heim. */
export const DIALOGUE: readonly BannerNote[] = [
  ...[1, 2, 4, 6].map((position, index, all) => ({ position, accent: index === all.length - 1 })),
  ...REPLY.map((position) => ({ position, faint: true })),
];

const SUGGESTIONS = [
  { icon: 'interval', key: 'suggestionIntervals' },
  { icon: 'metronome', key: 'suggestionRhythm' },
  { icon: 'book', key: 'suggestionSources' },
] as const satisfies readonly { readonly icon: IconName; readonly key: string }[];

/** Leeres Gespräch: worum es geht und drei Fragen zum Einstieg */
export function TutorStart({
  onPick,
}: {
  /** Übernimmt den Vorschlag in das Eingabefeld; gesendet wird er dort. */
  readonly onPick: (question: string) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <>
      <BannerStage wide={false} notes={DIALOGUE}>
        <BannerTitle>{t('tutor.startTitle')}</BannerTitle>
        <AppText tone="onHeroMuted">{t('tutor.startText')}</AppText>
      </BannerStage>
      <Section title={t('tutor.suggestions')}>
        {SUGGESTIONS.map(({ icon, key }) => {
          const question = t(`tutor.${key}`);
          return (
            <KeySurface
              key={key}
              role="button"
              aria-label={question}
              face={colors.surface}
              edge={colors.surfaceEdge}
              border={colors.surfaceEdge}
              onPress={() => {
                onPick(question);
              }}
              style={styles.suggestion}
            >
              <IconTile icon={icon} />
              <AppText style={styles.question}>{question}</AppText>
              <Icon name="chevronRight" size={20} strokeWidth={2.4} color={colors.borderStrong} />
            </KeySurface>
          );
        })}
      </Section>
    </>
  );
}

export type TaskMode = Exclude<TutorScope['mode'], 'chat'>;

/** Nachricht, die der Knopf für diese Bitte schickt */
const REQUESTS = {
  hint: 'tutor.requestHint',
  explain: 'tutor.requestExplain',
  solution: 'tutor.requestSolution',
} as const satisfies Readonly<Record<TaskMode, string>>;

/** Aus einer Aufgabe heraus: Der Tutor kennt sie schon, ein Tipp genügt. */
export function TutorTaskStart({
  mode,
  disabled,
  onSend,
}: {
  readonly mode: TaskMode;
  readonly disabled: boolean;
  readonly onSend: (message: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <BannerStage
      wide={false}
      notes={DIALOGUE}
      action={
        <Button
          variant="hero"
          icon="sparkle"
          label={t(`tutor.taskSend_${mode}`)}
          disabled={disabled}
          onPress={() => {
            onSend(t(REQUESTS[mode]));
          }}
        />
      }
    >
      <BannerTitle>{t(`tutor.taskTitle_${mode}`)}</BannerTitle>
      <AppText tone="onHeroMuted">{t(`tutor.taskText_${mode}`)}</AppText>
    </BannerStage>
  );
}

const styles = StyleSheet.create({
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    padding: SPACE.m,
  },
  question: { flex: 1 },
});
