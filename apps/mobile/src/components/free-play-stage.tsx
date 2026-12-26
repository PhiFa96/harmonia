// Bühne von „Frei spielen“: Name und Abstand des Tons, um den es gerade geht, und die Notenlinien mit allen
// gespielten Tönen. Der helle Streifen zeigt, wohin die nächste Note kommt.
// „Bewegung reduzieren“: Schein und Streifen springen an ihre neue Stelle.

import { noteMoveText, pitchInputLabel, pitchInputMidiLabel } from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import {
  FREE_LINE_NOTES,
  FREE_LINE_RANGES,
  eventBounds,
  keyboardMidi,
  keyboardSpokenNames,
  layoutScore,
  staffY,
  svgScene,
} from '@harmonia/notation';
import { ScoreView, inputExtent } from '@harmonia/notation/native';
import { FONT_FAMILIES, KEY, LAYOUT, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import {
  AppText,
  Button,
  Icon,
  IconButton,
  KeySurface,
  MusicText,
  StagePanel,
  moveTo,
  useUiTheme,
} from '@harmonia/ui/native';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Text as SvgText } from 'react-native-svg';

import { useMusicLocale } from '@/i18n';
import { LiveText } from './game-hud';
import { NoteNames } from './note-names';
import { NoteGlow } from './quarter-note';
import { F_CLEF, F_CLEF_POSITION, G_CLEF, G_CLEF_POSITION } from './scale-staff';
import { useFinePointer } from './use-fine-pointer';
import type { FreePlay } from './use-free-play';
import { useWide } from './use-wide';

/** Breite der Angaben links neben den Notenlinien */
const INFO_WIDTH = 296;
/** Innenrand des Notenbilds aus ScoreView (Notenlinienabstände) */
const SCORE_PADDING = 1;
/** Notenlinienabstand (pt); dazwischen bestimmt ihn die Breite. */
const GAP = { min: 9.5, max: 16, perWidth: 36 } as const;
const GLOW = 5.4;
/** Platz für den Abstand und den zweiten Namen; ein längerer Hinweis am Anfang bestimmt ihn mit,
 * damit Notenlinien und Tasten beim ersten Ton stehen bleiben. */
const FACTS_HEIGHT = 48;

export function FreePlayStage({ play }: { readonly play: FreePlay }) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const wide = useWide();
  const finePointer = useFinePointer();
  const [hintHeight, setHintHeight] = useState(0);
  const { notes, at, shown } = play;
  const pitch = notes[shown];
  const chosen = notes[at];
  const move = (index: number) => {
    const from = notes[index - 1];
    const to = notes[index];
    if (from && to) return noteMoveText(from, to, locale);
    return t(notes.length > 1 ? 'freePlay.first' : 'freePlay.more');
  };
  return (
    <StagePanel
      ribbon={null}
      testID="free-play-stage"
      style={[styles.stage, wide ? styles.stageWide : null]}
    >
      <View style={wide ? styles.infoWide : styles.info}>
        <View style={wide ? null : styles.headline}>
          {pitch ? (
            <MusicText variant={wide ? 'hero' : 'display'} tone="onHero" style={styles.grow}>
              {pitchInputLabel(pitch, locale)}
            </MusicText>
          ) : (
            <AppText variant="title1" tone="onHero" style={styles.grow}>
              {t('freePlay.start')}
            </AppText>
          )}
          {wide ? null : <Actions play={play} compact />}
        </View>
        <View style={[styles.facts, { minHeight: Math.max(FACTS_HEIGHT, hintHeight) }]}>
          {pitch ? (
            <>
              <AppText tone="onHero" style={styles.move}>
                {move(shown)}
              </AppText>
              {pitch.alter === 0 ? null : (
                <MusicText variant="small" tone="onHeroMuted">
                  {t('freePlay.sameKey', {
                    note: pitchInputMidiLabel(
                      keyboardMidi(pitch),
                      locale,
                      pitch.alter > 0 ? 'flat' : 'sharp',
                    ),
                  })}
                </MusicText>
              )}
            </>
          ) : (
            <AppText
              tone="onHeroMuted"
              onLayout={({ nativeEvent }) => {
                setHintHeight(nativeEvent.layout.height);
              }}
            >
              {t(finePointer ? 'freePlay.startPointer' : 'freePlay.startTouch')}
            </AppText>
          )}
        </View>
        {wide ? <Actions play={play} /> : null}
      </View>
      <FreePlayStaff play={play} />
      {play.playback.error ? (
        <AppText tone="onHero" aria-live="polite" style={styles.error}>
          {t('exercise.audioError')}
        </AppText>
      ) : null}
      <LiveText>
        {chosen
          ? `${keyboardSpokenNames(keyboardMidi(chosen), engineLanguage(locale).language, chosen)[0] ?? ''}, ${move(at)}`
          : ''}
      </LiveText>
    </StagePanel>
  );
}

/** Anhören, von vorn beginnen und den Schlüssel wechseln */
function Actions({
  play,
  compact = false,
}: {
  readonly play: FreePlay;
  readonly compact?: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { clef, notes, playback } = play;
  const icon = playback.playing ? 'stop' : 'play';
  const label = t(playback.playing ? 'freePlay.stop' : 'freePlay.listen');
  const listen = playback.playing
    ? playback.stop
    : () => {
        void playback.play();
      };
  const other = clef === 'treble' ? 'bass' : 'treble';
  const change = t(other === 'bass' ? 'freePlay.toBass' : 'freePlay.toTreble');
  const empty = notes.length === 0;
  return (
    <View style={[styles.actions, compact ? null : styles.actionsWide]}>
      {empty ? null : (
        <>
          {compact ? (
            <KeySurface
              role="button"
              aria-label={label}
              onPress={listen}
              face={colors.onHero}
              edge={colors.onHeroMuted}
              style={styles.key}
            >
              <Icon name={icon} size={22} color={colors.heroDeep} />
            </KeySurface>
          ) : (
            <Button
              variant="hero"
              size="medium"
              icon={icon}
              label={label}
              onPress={listen}
              style={styles.listen}
            />
          )}
          <IconButton
            icon="refresh"
            color={colors.onHero}
            label={t('freePlay.clear')}
            onPress={play.clear}
          />
        </>
      )}
      <KeySurface
        role="button"
        aria-label={change}
        onPress={play.switchClef}
        face="transparent"
        radius={RADIUS.full}
        style={styles.clef}
      >
        <ClefIcon clef={other} color={colors.onHero} />
        {/* Allein stehend braucht das Zeichen seine Erklärung. */}
        {empty && !compact ? (
          <AppText variant="small" tone="onHero" style={styles.clefText}>
            {change}
          </AppText>
        ) : null}
      </KeySurface>
    </View>
  );
}

const CLEF_ICONS = {
  treble: { glyph: G_CLEF, position: G_CLEF_POSITION, gap: 4.4, left: 0.7 },
  bass: { glyph: F_CLEF, position: F_CLEF_POSITION, gap: 6.4, left: 0.6 },
} as const;
const CLEF_SIZE = 36;

function ClefIcon({ clef, color }: { readonly clef: 'treble' | 'bass'; readonly color: string }) {
  const { glyph, position, gap, left } = CLEF_ICONS[clef];
  return (
    <View aria-hidden>
      <Svg width={CLEF_SIZE} height={CLEF_SIZE}>
        <SvgText
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
          x={gap * left + (CLEF_SIZE - gap * 4) / 2}
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
          y={CLEF_SIZE / 2 + ((4 - position) * gap) / 2}
          fontFamily="Bravura"
          fontSize={gap * 4}
          fill={color}
        >
          {glyph}
        </SvgText>
      </Svg>
    </View>
  );
}

/** Notenlinien mit allen Tönen; darunter stehen ihre Namen. */
function FreePlayStaff({ play }: { readonly play: FreePlay }) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const { colors, reduceMotion } = useUiTheme();
  const wide = useWide();
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  // Vor der ersten Messung zählt der Platz, den die Seite lässt; so springt nichts.
  const page = Math.min(
    window.width - 2 * LAYOUT.screenPadding,
    wide ? LAYOUT.maxWideWidth : LAYOUT.maxContentWidth,
  );
  const width = measured || page - (wide ? INFO_WIDTH : 0);
  const gap = Math.min(GAP.max, Math.max(GAP.min, width / GAP.perWidth));
  const { clef, notes, score, shown } = play;
  const { steps } = FREE_LINE_RANGES[clef];
  const layoutOptions = useMemo(
    () => ({ columns: { count: FREE_LINE_NOTES + 1, width: width / gap } }),
    [gap, width],
  );
  const { slots, toY } = useMemo(() => {
    const layout = layoutScore(score, layoutOptions);
    const scene = svgScene(layout, {
      scale: gap,
      padding: SCORE_PADDING,
      highlights: [],
      extent: inputExtent(steps),
    });
    return { slots: eventBounds(layout), toY: (y: number) => scene.toPixels(0, y).y };
  }, [gap, layoutOptions, score, steps]);
  const slotWidth = slots[0] ? (slots[0].x2 - slots[0].x1) * gap : 0;
  const center = (index: number) => {
    const slot = slots[index];
    return slot ? ((slot.x1 + slot.x2) / 2) * gap : 0;
  };
  const pitch = notes[shown];
  const free = center(notes.length);
  const stripeX = useSharedValue(free);
  useEffect(() => {
    stripeX.value = moveTo(free, 'gentle', reduceMotion);
  }, [free, reduceMotion, stripeX]);
  const stripe = useAnimatedStyle(() => ({ transform: [{ translateX: stripeX.value }] }));
  return (
    <View
      onLayout={({ nativeEvent }) => {
        setMeasured(nativeEvent.layout.width);
      }}
      style={wide ? styles.staffWide : styles.staff}
    >
      <Animated.View
        style={[
          styles.stripe,
          { left: -slotWidth / 2, width: slotWidth, backgroundColor: colors.onHero },
          stripe,
        ]}
      />
      {pitch ? <Shine x={center(shown)} y={toY(staffY(pitch, clef))} size={GLOW * gap} /> : null}
      <View style={{ marginHorizontal: -SCORE_PADDING * gap }}>
        <ScoreView
          score={score}
          staffSpace={gap}
          color={colors.onHero}
          layoutOptions={layoutOptions}
          describeOptions={engineLanguage(locale)}
          highlights={pitch ? [{ ref: { measure: shown, event: 0 }, kind: 'active' }] : []}
          highlightColors={{ active: colors.accent }}
          highlightLabels={{ active: t('highlight.now') }}
          previewColor={colors.onHero}
          inputSteps={steps}
          freeLabel={t('freePlay.free')}
          editable={slots.map(({ measure, event }) => ({ measure, event }))}
          onTap={play.tap}
          onDragNote={play.drag}
          onAdjustNote={play.adjust}
        />
      </View>
      <NoteNames
        testID="free-play-names"
        names={notes.map((note) => pitchInputLabel(note, locale))}
        center={center}
        current={shown}
        onStage
      />
    </View>
  );
}

/** Schein der Note, um die es geht: erscheint gleich an ihr und wandert erst danach mit */
function Shine({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  const { colors, reduceMotion } = useUiTheme();
  const left = useSharedValue(x);
  const top = useSharedValue(y);
  useEffect(() => {
    left.value = moveTo(x, 'firm', reduceMotion);
    top.value = moveTo(y, 'firm', reduceMotion);
  }, [left, reduceMotion, top, x, y]);
  const place = useAnimatedStyle(() => ({
    transform: [{ translateX: left.value }, { translateY: top.value }],
  }));
  return (
    <Animated.View
      testID="free-play-shine"
      aria-hidden
      style={[styles.shine, { left: -size / 2, top: -size / 2, width: size, height: size }, place]}
    >
      <NoteGlow color={colors.accent} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, paddingVertical: SPACE.l },
  stageWide: { flexDirection: 'row', alignItems: 'stretch', paddingVertical: SPACE.xl },
  info: { paddingHorizontal: SPACE.xl - SPACE.xs, paddingBottom: SPACE.s, gap: SPACE.xs },
  infoWide: { width: INFO_WIDTH, paddingLeft: SPACE.xl, paddingRight: SPACE.l, gap: SPACE.s },
  headline: {
    minHeight: TOUCH.min + KEY.edge,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.s,
  },
  grow: { flex: 1 },
  facts: { gap: SPACE.xs },
  move: { fontFamily: FONT_FAMILIES.bold },
  actions: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
  actionsWide: { marginTop: 'auto', minHeight: TOUCH.min + KEY.edge },
  listen: { minWidth: 148 },
  key: { width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
  clef: {
    minWidth: TOUCH.min,
    minHeight: TOUCH.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.xs,
  },
  clefText: { textDecorationLine: 'underline' },
  staff: { width: '100%' },
  staffWide: { flex: 1, justifyContent: 'center' },
  stripe: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    opacity: 0.14,
    borderRadius: RADIUS.control,
  },
  shine: { position: 'absolute', opacity: 0.85 },
  error: { paddingHorizontal: SPACE.xl, paddingTop: SPACE.s },
});
