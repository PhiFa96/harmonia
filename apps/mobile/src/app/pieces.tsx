import type { Piece } from '@harmonia/content';
import { pieces } from '@harmonia/content/pieces';
import { contentTranslator } from '@harmonia/i18n';
import { pieceMessages } from '@harmonia/i18n/pieces';
import { LAYOUT, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, MusicText, useUiTheme } from '@harmonia/ui/native';
import { Stack } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { PiecePlayer } from '@/components/piece-player';
import { useLocale } from '@/i18n';

export default function PiecesScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const translate = useMemo(() => contentTranslator(locale, pieceMessages), [locale]);
  const { reduceMotion } = useUiTheme();
  const scroll = useRef<ScrollViewInstance>(null);
  const [selected, setSelected] = useState<Piece | null>(null);
  const text = (piece: Piece) => (field: string) =>
    translate(`content.pieces.${piece.id}.${field}`);
  return (
    <ScrollView ref={scroll} key={selected?.id ?? 'list'} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ headerShown: true, title: t('pieces.title') }} />
      <View style={styles.content}>
        {selected ? (
          <>
            <PiecePlayer
              piece={selected}
              locale={locale}
              text={text(selected)}
              reveal={(y) => {
                scroll.current?.scrollTo({ y, animated: !reduceMotion });
              }}
            />
            <Button
              variant="secondary"
              label={t('pieces.back')}
              onPress={() => {
                setSelected(null);
              }}
            />
          </>
        ) : (
          <>
            <AppText variant="title1" role="heading">
              {t('pieces.title')}
            </AppText>
            <AppText>{t(pieces.length ? 'pieces.intro' : 'pieces.unavailable')}</AppText>
            {pieces.some((piece) => piece.status === 'entwurf') ? (
              <AppText variant="footnote" tone="muted">
                {t('pieces.draft')}
              </AppText>
            ) : null}
            {pieces.map((piece) => (
              <Card key={piece.id}>
                <View style={styles.content}>
                  <AppText tone="muted">
                    {t('pieces.by', { composer: piece.composer, year: piece.year })}
                  </AppText>
                  <MusicText>{text(piece)('work')}</MusicText>
                  <Button
                    variant="secondary"
                    label={text(piece)('title')}
                    onPress={() => {
                      setSelected(piece);
                    }}
                  />
                </View>
              </Card>
            ))}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: 'center', padding: LAYOUT.screenPadding },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, gap: SPACE.m },
});
