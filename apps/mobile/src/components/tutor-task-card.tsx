import type { KnowledgeLocale } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import { AppText, Card, MusicText } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import type { TutorTask } from '@/tutor/context';
import { TutorScore } from './tutor-score';

/** Die Aufgabe, um die es im Gespräch geht; das Notenbild nur, wenn es nichts verrät */
export function TutorTaskCard({
  prompt,
  score,
  answer,
  locale,
}: TutorTask & { readonly locale: KnowledgeLocale }) {
  const { t } = useTranslation();
  return (
    <Card style={styles.card}>
      <AppText variant="overline" tone="muted">
        {t('tutor.task')}
      </AppText>
      <MusicText variant="title3">{prompt}</MusicText>
      {score ? <TutorScore score={score} locale={locale} testID="tutor-original-score" /> : null}
      {answer === null ? null : (
        <MusicText variant="small">{t('tutor.yourAnswer', { answer })}</MusicText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: SPACE.s } });
