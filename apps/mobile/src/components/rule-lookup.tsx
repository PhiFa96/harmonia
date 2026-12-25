import type { ContentCatalogue } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import { AppText, Button } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { useContentText } from '@/content/use-content-text';
import { LessonIntroduction } from './lesson-introduction';
import { useReveal } from './use-reveal';
import { useWide } from './use-wide';

/**
 * Die Wissenskarten zur gerade verfehlten Fähigkeit. Erst nach der Wertung sichtbar, damit das
 * Nachlesen keine unerfasste Hilfe ist (ADR 0094).
 */
export function RuleLookup({
  cards,
  repeated,
  open,
  onOpenChange,
  scroll,
}: {
  readonly cards: ContentCatalogue['knowledgeCards'];
  /** Dieselbe Fähigkeit ging in diesem Durchgang schon einmal daneben. */
  readonly repeated: boolean;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly scroll: RefObject<ScrollViewInstance | null>;
}) {
  const { t } = useTranslation();
  const text = useContentText();
  const wide = useWide();
  const [selected, setSelected] = useState(0);
  // Die Karte öffnet sich unterhalb der Taste und läge sonst hinter der festen Rückmeldung.
  const content = useRef<ViewInstance>(null);
  useReveal(scroll, content, open);
  const card = cards[selected];
  if (!card) return null;
  return (
    <View style={styles.content} testID="rule-lookup">
      <View style={wide && repeated && !open ? styles.beside : styles.content}>
        {repeated && !open ? (
          <AppText style={wide ? styles.reason : null}>{t('rule.repeated')}</AppText>
        ) : null}
        <Button
          variant={repeated && !open ? 'secondary' : 'ghost'}
          size="medium"
          label={t(open ? 'rule.close' : 'rule.open')}
          onPress={() => {
            onOpenChange(!open);
          }}
        />
      </View>
      {open ? (
        <View ref={content} style={styles.content}>
          {cards.length > 1 ? (
            <View aria-label={t('rule.choose')} role="group" style={styles.cards}>
              {cards.map((entry, index) => (
                <Button
                  key={entry.id}
                  size="medium"
                  variant="secondary"
                  selected={index === selected}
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
        </View>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  content: { gap: SPACE.s },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  beside: { flexDirection: 'row', alignItems: 'center', gap: SPACE.l },
  reason: { flex: 1 },
});
