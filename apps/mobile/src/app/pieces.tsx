import type { Piece } from '@harmonia/content';
import { pieces } from '@harmonia/content/pieces';
import { contentTranslator } from '@harmonia/i18n';
import { pieceMessages } from '@harmonia/i18n/pieces';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, useUiTheme } from '@harmonia/ui/native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { StyleSheet } from 'react-native';
import { Grid } from '@/components/grid';
import { PieceCard } from '@/components/piece-card';
import { PiecePlayer } from '@/components/piece-player';
import { SubPage } from '@/components/sub-page';
import { useWide } from '@/components/use-wide';
import { useLocale } from '@/i18n';

function usePieceText() {
  const locale = useLocale();
  const translate = useMemo(() => contentTranslator(locale, pieceMessages), [locale]);
  return (piece: Piece) => (field: string) => translate(`content.pieces.${piece.id}.${field}`);
}

/** Echte Stücke: ohne Angabe die Übersicht, mit `id` das Stück zum Mitlesen. */
export default function PiecesScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const piece = pieces.find((entry) => entry.id === id);
  return piece ? <PiecePage piece={piece} /> : <PieceList />;
}

function PieceList() {
  const { t } = useTranslation();
  const text = usePieceText();
  const wide = useWide();
  return (
    <SubPage
      title={t('pieces.title')}
      intro={t(pieces.length ? 'pieces.intro' : 'pieces.unavailable')}
      spread
    >
      {pieces.some((piece) => piece.status === 'entwurf') ? (
        <AppText variant="footnote" tone="muted">
          {t('pieces.draft')}
        </AppText>
      ) : null}
      <Grid columns={wide ? 2 : 1}>
        {pieces.map((piece) => (
          <PieceCard
            key={piece.id}
            piece={piece}
            title={text(piece)('title')}
            work={text(piece)('work')}
            onPress={() => {
              router.push({ pathname: '/pieces', params: { id: piece.id } });
            }}
          />
        ))}
      </Grid>
    </SubPage>
  );
}

function PiecePage({ piece }: { readonly piece: Piece }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const text = usePieceText()(piece);
  const { reduceMotion } = useUiTheme();
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <SubPage ref={scroll} title={text('title')} intro={text('work')} spread>
      <PiecePlayer
        piece={piece}
        locale={locale}
        text={text}
        reveal={(y) => {
          scroll.current?.scrollTo({ y, animated: !reduceMotion });
        }}
      />
      <Button
        variant="secondary"
        label={t('pieces.back')}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/pieces');
        }}
        style={styles.back}
      />
    </SubPage>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'center', marginTop: SPACE.s },
});
