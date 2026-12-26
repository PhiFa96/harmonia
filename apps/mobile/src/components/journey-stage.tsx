import type { HistoryEraId } from '@harmonia/content';
import { historyStops } from '@harmonia/content/history-journey';
import type { Wave } from '@harmonia/ui';
import { RADIUS, SPACE, STAFF_LINES, staffPath } from '@harmonia/ui';
import { AppText, StagePanel, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { chantLines, EraNotes } from './era-notes';
import { useWide } from './use-wide';

const BAND = {
  narrow: { height: 116, gap: 8, opacity: 0.4 },
  wide: { height: 172, gap: 13, opacity: 0.4 },
} as const;
/** Zwischen diesen Stellen (Anteil der Breite) kommt die fünfte Linie dazu: nach dem Mittelalter. */
const FIFTH_LINE = [0.2, 0.32] as const;

export interface JourneyStageProps {
  /** Hier geht die Reise weiter; die Noten dieser Station leuchten gelb. */
  readonly next: HistoryEraId | null;
  readonly visited: readonly HistoryEraId[];
  readonly celebrate?: boolean;
  /** Überschrift und Text über dem Band */
  readonly children?: ReactNode;
}

/** Violette Bühne der Zeitreise: ein Notenband durch die Epochen, jede in der Notenschrift ihrer Zeit. */
export function JourneyStage({ next, visited, celebrate = false, children }: JourneyStageProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const wide = useWide();
  const gradient = `fifth${useId().replace(/\W/g, '')}`;
  const [width, setWidth] = useState(0);
  const { height, gap, opacity } = BAND[wide ? 'wide' : 'narrow'];
  const wave: Wave = {
    axis: 'x',
    center: height * 0.58,
    amplitude: height * 0.05,
    length: Math.max(1, width * 0.9),
    phase: 0.4,
  };
  const lines = (from: number, to: number, which: readonly number[]) =>
    staffPath(wave, from, to, gap, undefined, which);
  const stroke = { strokeWidth: Math.max(1.2, gap / 9), fill: 'none' } as const;
  return (
    <StagePanel ribbon={null} celebrate={celebrate} style={styles.stage}>
      {children === undefined ? null : (
        <View style={[styles.texts, wide ? styles.textsWide : null]}>{children}</View>
      )}
      <View
        aria-hidden
        onLayout={({ nativeEvent }) => {
          setWidth(nativeEvent.layout.width);
        }}
        style={{ height }}
      >
        {width > 0 ? (
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient
                id={gradient}
                gradientUnits="userSpaceOnUse"
                x1={FIFTH_LINE[0] * width}
                y1={0}
                x2={FIFTH_LINE[1] * width}
                y2={0}
              >
                <Stop offset="0" stopColor={colors.onHero} stopOpacity={0} />
                <Stop offset="1" stopColor={colors.onHero} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Path
              d={lines(-3 * gap, width + 3 * gap, chantLines)}
              stroke={colors.onHero}
              strokeOpacity={opacity}
              {...stroke}
            />
            <Path
              d={lines(FIFTH_LINE[0] * width, width + 3 * gap, STAFF_LINES.slice(-1))}
              stroke={`url(#${gradient})`}
              strokeOpacity={opacity}
              {...stroke}
            />
            {historyStops.map(({ id }, index) => (
              <G key={id} opacity={id === next || visited.includes(id) ? 1 : 0.6}>
                <EraNotes
                  era={id}
                  wave={wave}
                  at={((index + 0.5) / historyStops.length) * width}
                  gap={gap}
                  color={id === next ? colors.accent : colors.onHero}
                />
              </G>
            ))}
          </Svg>
        ) : null}
      </View>
      <View style={styles.names}>
        {historyStops.map(({ id, years }) => (
          <View key={id} style={styles.name}>
            <AppText
              variant={wide ? 'title3' : 'footnote'}
              role="none"
              tone="onHero"
              style={styles.center}
            >
              {t(`exercise.knowledgeHistory_periods_${id}`)}
            </AppText>
            <AppText variant="footnote" tone="onHeroMuted" style={styles.center}>
              {t('historyJourney.years', years)}
            </AppText>
          </View>
        ))}
      </View>
    </StagePanel>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, paddingBottom: SPACE.xl },
  texts: { gap: SPACE.xs, padding: SPACE.xl, paddingBottom: 0 },
  textsWide: { padding: SPACE.xxl, paddingBottom: 0 },
  names: { flexDirection: 'row' },
  name: { flex: 1, paddingHorizontal: SPACE.xs },
  center: { textAlign: 'center' },
});
