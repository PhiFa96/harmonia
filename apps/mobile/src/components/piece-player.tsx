import type { Piece, PiecePart } from '@harmonia/content';
import { engineLanguage } from '@harmonia/i18n';
import type { AppLocale } from '@harmonia/i18n';
import type { FollowStep } from '@harmonia/notation';
import { followPlan, parseScore, singleVoice } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { FONT_FAMILIES, LAYOUT, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card, Icon, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Grid } from './grid';
import { InputKey } from './input-key';
import { OptionSheet } from './option-sheet';
import { usePiecePlayback } from './use-piece-playback';
import { useWide } from './use-wide';

/** Notenlinienabstand: Auf dem Handy etwas kleiner, damit mehr als ein Takt zu sehen ist. */
const STAFF_SPACE = { phone: 11, wide: 13 } as const;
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
  /** Holt die Noten ins Bild, wenn weiter unten eine Hörstelle startet (y auf der Seite). */
  readonly reveal: (y: number) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const wide = useWide();
  const staffSpace = wide ? STAFF_SPACE.wide : STAFF_SPACE.phone;
  const [tempo, setTempo] = useState<Tempo>('full');
  const [part, setPart] = useState<PiecePart | 'all'>('all');
  const [sheet, setSheet] = useState<'tempo' | 'part' | null>(null);
  const [spot, setSpot] = useState<number | null>(null);
  const [viewport, setViewport] = useState(0);
  const [content, setContent] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);
  const top = useRef({ player: 0, notes: 0 });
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
    const x = left(current, staffSpace);
    if (x > offset.current + viewport * 0.75 || x < offset.current + SPACE.m) {
      const target = Math.max(0, x - viewport * 0.2);
      offset.current = target;
      scroll.current?.scrollTo({ x: target, animated: false });
    }
  }, [current, viewport, staffSpace]);

  return (
    <View
      style={styles.content}
      onLayout={(event) => {
        top.current.player = event.nativeEvent.layout.y;
      }}
    >
      <View style={styles.about}>
        <AppText variant="small" tone="primary">
          {t('pieces.by', { composer: piece.composer, year: piece.year })}
        </AppText>
        <AppText>{text('intro')}</AppText>
      </View>
      <View
        onLayout={(event) => {
          top.current.notes = event.nativeEvent.layout.y;
        }}
      >
        <Card padding={0} style={styles.stage}>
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
            contentContainerStyle={styles.notes}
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
                      backgroundColor: colors.accentSoft,
                      borderColor: colors.accent,
                      left: left(current, staffSpace),
                      width: (current.x2 - current.x1) * staffSpace + SPACE.s,
                    },
                  ]}
                />
              ) : null}
              <ScoreView
                score={score}
                staffSpace={staffSpace}
                color={colors.text}
                describeOptions={engineLanguage(locale)}
                layoutOptions={LAYOUT_OPTIONS}
              />
            </View>
          </ScrollView>
          <View style={[styles.transport, wide ? styles.transportWide : null]}>
            <Button
              icon={audio.playing ? 'stop' : 'play'}
              label={audio.playing ? t('exercise.stop') : t('pieces.play')}
              onPress={
                audio.playing
                  ? audio.stop
                  : () => {
                      setSpot(null);
                      void audio.play({ from: 0, to: last });
                    }
              }
              style={wide ? styles.playWide : null}
            />
            <View style={[styles.settings, wide ? styles.settingsWide : null]}>
              <SettingKey
                icon="metronome"
                label={t('pieces.tempo')}
                value={t(`pieces.tempo_${tempo}`)}
                onPress={() => {
                  setSheet('tempo');
                }}
              />
              {piece.parts.length ? (
                <SettingKey
                  icon="headphones"
                  label={t('pieces.parts')}
                  value={t(`pieces.part_${part}`)}
                  onPress={() => {
                    setSheet('part');
                  }}
                />
              ) : null}
            </View>
          </View>
          {audio.error ? (
            <AppText tone="danger" aria-live="polite" style={styles.error}>
              {t('exercise.audioError')}
            </AppText>
          ) : null}
        </Card>
      </View>
      <AppText variant="title2" style={styles.heading}>
        {t('pieces.listenFor')}
      </AppText>
      <Grid columns={wide ? Math.min(piece.spots.length, 3) : 1}>
        {piece.spots.map((range, index) => {
          const active = audio.playing && spot === index;
          return (
            <Card
              key={index}
              style={[styles.spot, { borderColor: active ? colors.accentEdge : 'transparent' }]}
            >
              <MusicText>{text(`spot${String(index + 1)}`)}</MusicText>
              <Button
                variant="secondary"
                size="medium"
                icon="speaker"
                label={t('pieces.playSpot', { number: index + 1 })}
                onPress={() => {
                  setSpot(index);
                  reveal(top.current.player + top.current.notes);
                  void audio.play(range);
                }}
                style={styles.spotAction}
              />
            </Card>
          );
        })}
      </Grid>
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

/** Taste für eine Einstellung: oben, was sie ändert, darunter die gewählte Fassung */
function SettingKey({
  icon,
  label,
  value,
  onPress,
}: {
  readonly icon: IconName;
  readonly label: string;
  readonly value: string;
  readonly onPress: () => void;
}) {
  return (
    <InputKey state="open" role="button" onPress={onPress} style={styles.setting}>
      {(look) => (
        <>
          <Icon name={icon} size={22} color={look.text} />
          <View style={styles.settingTexts}>
            <AppText variant="footnote" tone="muted">
              {label}
            </AppText>
            <AppText variant="small" style={[styles.settingValue, { color: look.text }]}>
              {value}
            </AppText>
          </View>
        </>
      )}
    </InputKey>
  );
}

const left = (step: FollowStep, staffSpace: number) =>
  (step.x1 + SCORE_PADDING) * staffSpace - SPACE.xs;

const styles = StyleSheet.create({
  content: { gap: SPACE.l },
  about: { gap: SPACE.xs, maxWidth: LAYOUT.maxContentWidth },
  stage: { overflow: 'hidden' },
  notes: { flexGrow: 1, padding: SPACE.s },
  marker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: RADIUS.mark,
    borderBottomWidth: 4,
  },
  transport: { gap: SPACE.m, padding: SPACE.l, paddingTop: SPACE.s },
  transportWide: { flexDirection: 'row', alignItems: 'center' },
  playWide: { minWidth: 240 },
  settings: { flexGrow: 1, flexDirection: 'row', gap: SPACE.s },
  settingsWide: { flexGrow: 0, minWidth: 180 },
  setting: {
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: SPACE.m,
    paddingHorizontal: SPACE.m,
    minHeight: TOUCH.buttonLarge,
  },
  settingTexts: { flexShrink: 1 },
  settingValue: { fontFamily: FONT_FAMILIES.bold },
  error: { paddingHorizontal: SPACE.l, paddingBottom: SPACE.l },
  heading: { marginTop: SPACE.s },
  spot: { flexGrow: 1, gap: SPACE.m, borderWidth: 2 },
  spotAction: { marginTop: 'auto' },
});
