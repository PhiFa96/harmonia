import type { Piece, PiecePart } from '@harmonia/content';
import { engineLanguage } from '@harmonia/i18n';
import type { AppLocale } from '@harmonia/i18n';
import type { FollowStep } from '@harmonia/notation';
import { followPlan, parseScore, singleVoice } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { RADIUS, SPACE } from '@harmonia/ui';
import {
  AppText,
  Button,
  Card,
  ListGroup,
  ListItem,
  MusicText,
  useUiTheme,
} from '@harmonia/ui/native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { OptionSheet } from './option-sheet';
import { usePiecePlayback } from './use-piece-playback';

const STAFF_SPACE = 14;
/** Innenrand des Notenbilds aus ScoreView (Notenlinienabstände). */
const SCORE_PADDING = 1;
const LAYOUT_OPTIONS = { endBarline: 'final', alignStaves: true } as const;
const TEMPOS = { full: 1, medium: 0.75, slow: 0.5 } as const;
type Tempo = keyof typeof TEMPOS;

export function PiecePlayer({
  piece,
  locale,
  text,
  reveal,
}: {
  readonly piece: Piece;
  readonly locale: AppLocale;
  readonly text: (field: string) => string;
  /** Holt die Noten ins Bild, wenn weiter unten eine Hörstelle startet (y innerhalb des Players). */
  readonly reveal: (y: number) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const [tempo, setTempo] = useState<Tempo>('full');
  const [part, setPart] = useState<PiecePart | 'all'>('all');
  const [sheet, setSheet] = useState<'tempo' | 'part' | null>(null);
  const [viewport, setViewport] = useState(0);
  const [content, setContent] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);
  const top = useRef(0);
  const bpm = piece.bpm * TEMPOS[tempo];
  const score = useMemo(() => parseScore(piece.score), [piece.score]);
  const plan = useMemo(() => followPlan(score, bpm, LAYOUT_OPTIONS), [score, bpm]);
  const heard = useMemo(() => {
    const selected = piece.parts.find((entry) => entry.id === part);
    return selected ? singleVoice(score, selected.staff, selected.voice) : score;
  }, [score, piece.parts, part]);
  const audio = usePiecePlayback(heard, plan, bpm);
  const current = audio.step === null ? undefined : plan.steps[audio.step];
  const last = plan.measureSeconds.length - 2;

  // Mitlaufen: Erst scrollen, wenn die Markierung den gut lesbaren Bereich verlässt.
  useEffect(() => {
    if (!current || viewport <= 0) return;
    const x = left(current);
    if (x > offset.current + viewport * 0.75 || x < offset.current + SPACE.m) {
      const target = Math.max(0, x - viewport * 0.2);
      offset.current = target;
      scroll.current?.scrollTo({ x: target, animated: false });
    }
  }, [current, viewport]);

  return (
    <View style={styles.content}>
      <MusicText variant="title2" role="heading">
        {text('title')}
      </MusicText>
      <AppText tone="muted">
        {t('pieces.by', { composer: piece.composer, year: piece.year })}
      </AppText>
      <AppText tone="muted">{text('work')}</AppText>
      <AppText>{text('intro')}</AppText>
      <View
        onLayout={(event) => {
          top.current = event.nativeEvent.layout.y;
        }}
      >
        <Card>
          <View style={styles.content}>
            <ScrollView
              ref={scroll}
              horizontal
              aria-label={t('pieces.score', { title: text('title') })}
              scrollEventThrottle={32}
              onScroll={(event) => {
                offset.current = event.nativeEvent.contentOffset.x;
              }}
              onLayout={(event) => {
                setViewport(event.nativeEvent.layout.width);
              }}
              onContentSizeChange={setContent}
              {...(Platform.OS === 'web' && content > viewport + 1 ? { tabIndex: 0 as const } : {})}
            >
              <View>
                {current ? (
                  <View
                    testID="piece-marker"
                    aria-hidden
                    style={[
                      styles.marker,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primary,
                        left: left(current),
                        width: (current.x2 - current.x1) * STAFF_SPACE + SPACE.s,
                      },
                    ]}
                  />
                ) : null}
                <ScoreView
                  score={score}
                  staffSpace={STAFF_SPACE}
                  color={colors.text}
                  describeOptions={engineLanguage(locale)}
                  layoutOptions={LAYOUT_OPTIONS}
                />
              </View>
            </ScrollView>
            <Button
              icon="speaker"
              label={audio.playing ? t('exercise.stop') : t('pieces.play')}
              onPress={
                audio.playing
                  ? audio.stop
                  : () => {
                      void audio.play({ from: 0, to: last });
                    }
              }
            />
            {audio.error ? (
              <AppText tone="danger" aria-live="polite">
                {t('exercise.audioError')}
              </AppText>
            ) : null}
          </View>
        </Card>
      </View>
      <ListGroup>
        <ListItem
          label={t('pieces.tempo')}
          value={t(`pieces.tempo_${tempo}`)}
          last={!piece.parts.length}
          onPress={() => {
            setSheet('tempo');
          }}
        />
        {piece.parts.length ? (
          <ListItem
            label={t('pieces.parts')}
            value={t(`pieces.part_${part}`)}
            last
            onPress={() => {
              setSheet('part');
            }}
          />
        ) : null}
      </ListGroup>
      <AppText variant="title3" role="heading">
        {t('pieces.listenFor')}
      </AppText>
      {piece.spots.map((spot, index) => (
        <Card key={index}>
          <View style={styles.content}>
            <MusicText>{text(`spot${String(index + 1)}`)}</MusicText>
            <Button
              variant="secondary"
              icon="speaker"
              label={t('pieces.playSpot', { number: index + 1 })}
              onPress={() => {
                reveal(top.current);
                void audio.play(spot);
              }}
            />
          </View>
        </Card>
      ))}
      <AppText variant="footnote" tone="muted">
        {t('pieces.source')}
      </AppText>
      <OptionSheet
        visible={sheet === 'tempo'}
        onClose={() => {
          setSheet(null);
        }}
        title={t('pieces.tempo')}
        options={(Object.keys(TEMPOS) as Tempo[]).map((value) => ({
          value,
          label: t(`pieces.tempo_${value}`),
        }))}
        selected={tempo}
        onSelect={setTempo}
      />
      <OptionSheet
        visible={sheet === 'part'}
        onClose={() => {
          setSheet(null);
        }}
        title={t('pieces.parts')}
        options={(['all', ...piece.parts.map(({ id }) => id)] as const).map((value) => ({
          value,
          label: t(`pieces.part_${value}`),
        }))}
        selected={part}
        onSelect={setPart}
      />
    </View>
  );
}

const left = (step: FollowStep) => (step.x1 + SCORE_PADDING) * STAFF_SPACE - SPACE.xs;

const styles = StyleSheet.create({
  content: { gap: SPACE.m },
  marker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: RADIUS.mark,
    borderBottomWidth: 3,
  },
});
