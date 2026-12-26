// Notenlinien des Stimmgeräts: Der gehörte Ton steht als gelbe Note auf seiner Stelle im System. Stimmt er
// nicht ganz, wandert sie zur Seite: nach links, wenn er zu tief ist, nach rechts, wenn er zu hoch ist.
// „Bewegung reduzieren“: Die Note springt an ihre neue Stelle, ihr Schein bleibt gleich groß.

import { keyboardPitch, staffY } from '@harmonia/notation';
import { LAYOUT, RADIUS, SPACE, STAFF_LINES, staffOffset } from '@harmonia/ui';
import { AppText, fadeTo, moveTo, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { Path, Text as SvgText } from 'react-native-svg';

import { NoteGlow, QuarterNote, quarterNoteSize } from './quarter-note';
import { F_CLEF, F_CLEF_POSITION, G_CLEF, G_CLEF_POSITION, SHARP } from './scale-staff';

/** So weit reicht die Skala nach beiden Seiten: bis zur Mitte zwischen zwei Tasten (Cent). */
const SCALE_CENTS = 50;
/** Bis hier gilt ein Ton als gestimmt (Cent). */
export const TUNED_CENTS = 5;
/** Höhe der Fläche in Linienabständen; reicht für zwei Hilfslinien auf jeder Seite. */
const ROWS = 11.5;
/** Platz für den Schlüssel links; rechts bleibt derselbe Rand, damit die Mitte in der Mitte liegt. */
const MARGIN = 6.2;
const TICKS = { count: 11, long: 16, short: 8 } as const;
/** Nur zur Einführung: Die Note gleitet beim Öffnen von „zu tief“ in die Mitte. */
const INTRO = -0.7;
const ACCIDENTAL_GAP = 1.05;

type Clef = 'treble' | 'bass';
const CLEFS = {
  treble: { glyph: G_CLEF, position: G_CLEF_POSITION },
  bass: { glyph: F_CLEF, position: F_CLEF_POSITION },
} as const;

/** Der Schlüssel wechselt erst, wenn ein Ton weit aus dem System ragt; so flackert er um c¹ nicht. */
function clefFor(midi: number, clef: Clef): Clef {
  return clef === 'treble' ? (midi < 57 ? 'bass' : 'treble') : midi > 64 ? 'treble' : 'bass';
}

/** Hilfslinien einer Note in Schritten über der untersten Linie */
function ledgerLines(position: number): readonly number[] {
  const lines: number[] = [];
  for (let line = -2; line >= position; line -= 2) lines.push(line);
  for (let line = 10; line <= position; line += 2) lines.push(line);
  return lines;
}

export interface TunerStaffProps {
  readonly midi: number;
  readonly cents: number;
  /** Der Ton stimmt; die Mitte leuchtet. */
  readonly tuned: boolean;
  /** Leuchtet die Note, oder ist der Ton schon verklungen? */
  readonly bright: boolean;
  /** Lautstärke von 0 bis 1; so groß ist der Schein um die Note. */
  readonly level: number;
  /** Abweichung zum Vorlesen; ohne sie ist das Bild nur Schmuck. */
  readonly valueText?: string | undefined;
}

export function TunerStaff({ midi, cents, tuned, bright, level, valueText }: TunerStaffProps) {
  const { t } = useTranslation();
  const { colors, reduceMotion } = useUiTheme();
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  // Bis zur ersten Messung zählt die Breite einer Spalte, damit nichts springt.
  const width =
    measured || Math.min(window.width - 2 * LAYOUT.screenPadding, LAYOUT.maxContentWidth);
  const gap = Math.min(18, Math.max(11, width / 28));
  const height = gap * ROWS;
  const middle = width / 2;
  const reach = middle - gap * MARGIN;
  const line = Math.max(1.4, gap / 9);

  const [clef, setClef] = useState<Clef>('treble');
  const wanted = clefFor(midi, clef);
  if (wanted !== clef) setClef(wanted);
  const pitch = keyboardPitch(midi);
  const position = 8 - 2 * staffY(pitch, wanted);
  const share = Math.min(1, Math.max(-1, cents / SCALE_CENTS));

  const side = useSharedValue(reduceMotion ? share : INTRO);
  const steps = useSharedValue(position);
  const shine = useSharedValue(bright ? 1 : 0);
  const glow = useSharedValue(level);
  const center = useSharedValue(tuned ? 1 : 0);
  useEffect(() => {
    side.value = moveTo(share, 'gentle', reduceMotion);
  }, [reduceMotion, share, side]);
  useEffect(() => {
    steps.value = moveTo(position, 'gentle', reduceMotion);
  }, [position, reduceMotion, steps]);
  useEffect(() => {
    shine.value = fadeTo(bright ? 1 : 0, reduceMotion);
  }, [bright, reduceMotion, shine]);
  useEffect(() => {
    glow.value = reduceMotion ? 0.5 : moveTo(level, 'gentle', false);
  }, [glow, level, reduceMotion]);
  useEffect(() => {
    center.value = fadeTo(tuned ? 1 : 0, reduceMotion);
  }, [center, reduceMotion, tuned]);

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: side.value * reach }] }));
  const climb = useAnimatedStyle(() => ({
    opacity: 0.45 + 0.55 * shine.value,
    transform: [{ translateY: -staffOffset(steps.value, gap) }],
  }));
  const halo = useAnimatedStyle(() => ({
    opacity: shine.value * 0.8,
    transform: [{ scale: 0.7 + 0.7 * glow.value }],
  }));
  const zone = useAnimatedStyle(() => ({ opacity: 0.12 + 0.2 * center.value }));

  const note = quarterNoteSize(gap);
  // Genau dann ganz auf dem hellen Streifen, wenn der Ton als gestimmt gilt
  const zoneHalf = (reach * TUNED_CENTS) / SCALE_CENTS + gap * 0.75;
  const glowSize = gap * 5.2;
  const { glyph, position: clefPosition } = CLEFS[wanted];
  return (
    <View
      onLayout={({ nativeEvent }) => {
        setMeasured(nativeEvent.layout.width);
      }}
      style={styles.box}
      {...(valueText === undefined
        ? { 'aria-hidden': true }
        : {
            accessible: true,
            role: 'progressbar' as const,
            'aria-label': t('tuner.scale'),
            'aria-valuemin': -SCALE_CENTS,
            'aria-valuemax': SCALE_CENTS,
            'aria-valuenow': Math.round(share * SCALE_CENTS),
            'aria-valuetext': valueText,
          })}
    >
      <Animated.View
        style={[
          styles.zone,
          { left: middle - zoneHalf, width: 2 * zoneHalf, backgroundColor: colors.onHero },
          zone,
        ]}
      />
      <View aria-hidden style={{ height }}>
        <Svg width={width} height={height}>
          <Path
            d={STAFF_LINES.map(
              (index) => `M0 ${String(height / 2 - index * gap)}H${String(width)}`,
            ).join('')}
            stroke={colors.onHero}
            strokeOpacity={0.55}
            strokeWidth={line}
          />
          <SvgText
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
            x={gap}
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
            y={height / 2 - staffOffset(clefPosition, gap)}
            fontFamily="Bravura"
            fontSize={gap * 4}
            fill={colors.onHero}
          >
            {glyph}
          </SvgText>
        </Svg>
        <Animated.View style={[styles.anchor, { left: middle, top: height / 2 }, slide]}>
          {ledgerLines(position).map((step) => (
            <View
              key={step}
              style={[
                styles.anchor,
                {
                  left: -gap * 1.15,
                  width: gap * 2.3,
                  top: -staffOffset(step, gap) - line / 2,
                  height: line,
                  backgroundColor: colors.accent,
                },
              ]}
            />
          ))}
          <Animated.View style={[styles.anchor, climb]}>
            <Animated.View
              style={[
                styles.anchor,
                { left: -glowSize / 2, top: -glowSize / 2, width: glowSize, height: glowSize },
                halo,
              ]}
            >
              <NoteGlow color={colors.accent} />
            </Animated.View>
            <View style={[styles.anchor, { left: -note.width / 2, top: -note.height / 2 }]}>
              <QuarterNote gap={gap} up={position < 4} color={colors.accent} />
            </View>
            {pitch.alter === 0 ? null : (
              <View style={[styles.anchor, { left: -gap * 3, top: -gap * 2 }]}>
                <Svg width={gap * 2.2} height={gap * 4}>
                  <SvgText
                    // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
                    x={gap * ACCIDENTAL_GAP}
                    // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
                    y={gap * 2}
                    fontFamily="Bravura"
                    fontSize={gap * 4}
                    fill={colors.accent}
                  >
                    {SHARP}
                  </SvgText>
                </Svg>
              </View>
            )}
          </Animated.View>
        </Animated.View>
      </View>
      <View aria-hidden style={styles.ruler}>
        <Svg width={width} height={TICKS.long}>
          <Path
            d={Array.from({ length: TICKS.count }, (_, index) => {
              const half = (TICKS.count - 1) / 2;
              const x = middle + ((index - half) / half) * reach;
              return `M${x.toFixed(1)} 0V${String(index % half === 0 ? TICKS.long : TICKS.short)}`;
            }).join('')}
            stroke={colors.onHero}
            strokeOpacity={0.7}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
        <Animated.View style={[styles.pin, { left: middle }, slide]}>
          <View style={[styles.pinHead, { backgroundColor: colors.accent }]} />
        </Animated.View>
        {([-1, 1] as const).map((end) => (
          <View key={end} style={[styles.label, { left: middle + end * reach }]}>
            <AppText variant="footnote" tone="onHeroMuted" style={styles.end}>
              {t(end < 0 ? 'tuner.direction_low' : 'tuner.direction_high')}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%' },
  anchor: { position: 'absolute' },
  zone: { position: 'absolute', top: 0, bottom: 0, borderRadius: RADIUS.control },
  ruler: { height: TICKS.long + SPACE.s + 18, paddingTop: SPACE.xs },
  pin: { position: 'absolute', top: 0, width: 0, alignItems: 'center' },
  pinHead: { width: 5, height: TICKS.long + SPACE.s, borderRadius: RADIUS.full },
  label: { position: 'absolute', bottom: 0, width: 0, alignItems: 'center' },
  end: { width: 110, textAlign: 'center' },
});
