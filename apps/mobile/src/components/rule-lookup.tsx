import type { ContentCatalogue } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import { AppText, Button } from '@harmonia/ui/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useContentText } from '@/content/use-content-text';
import { LessonIntroduction } from './lesson-introduction';

/**
 * Die Wissenskarten zur gerade verfehlten Fähigkeit. Erst nach der Wertung sichtbar, damit das
 * Nachlesen keine unerfasste Hilfe ist (ADR 0094).
 */
export function RuleLookup({
  cards,
  repeated,
}: {
  readonly cards: ContentCatalogue['knowledgeCards'];
  /** Dieselbe Fähigkeit ging in diesem Durchgang schon einmal daneben. */
  readonly repeated: boolean;
}) {
  const { t } = useTranslation();
  const text = useContentText();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const card = cards[selected];
  if (!card) return null;
  return (
    <View style={styles.content} testID="rule-lookup">
      {repeated && !open ? <AppText>{t('rule.repeated')}</AppText> : null}
      <Button
        variant={repeated && !open ? 'secondary' : 'ghost'}
        size="medium"
        label={t(open ? 'rule.close' : 'rule.open')}
        onPress={() => {
          setOpen(!open);
        }}
      />
      {open ? (
        <>
          {cards.length > 1 ? (
            <View aria-label={t('rule.choose')} role="group" style={styles.content}>
              {cards.map((entry, index) => (
                <Button
                  key={entry.id}
                  size="medium"
                  variant={index === selected ? 'primary' : 'secondary'}
                  disabled={index === selected}
                  label={text(entry.titleKey)}
                  onPress={() => {
                    setSelected(index);
                  }}
                />
              ))}
            </View>
          ) : null}
          <LessonIntroduction
            key={card.id}
            hideProgress
            hideContinue
            lesson={{
              id: card.id,
              contentVersion: card.contentVersion,
              status: card.status,
              titleKey: card.titleKey,
              introduction: [card],
              exercises: [],
            }}
            onStart={() => undefined}
            onCardChange={() => undefined}
          />
        </>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({ content: { gap: SPACE.s } });
