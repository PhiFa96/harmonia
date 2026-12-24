import type { ContentCatalogue } from '@harmonia/content';
import { LAYOUT, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Icon, useUiTheme } from '@harmonia/ui/native';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import { selectLearningArea, selectLearningLevel } from '@/state/learning';
import { useWebChoiceInput } from './use-web-choice-input';
import { useWide } from './use-wide';

const AREA_ICONS: Readonly<Record<string, IconName>> = {
  'area.notation': 'note',
  'area.rhythm': 'rhythm',
  'area.intervals': 'interval',
  'area.scales': 'steps',
  'area.chords': 'chord',
  'area.aural': 'ear',
  'area.history': 'book',
};
/** Symbol eines Lernbereichs; neue Bereiche bekommen vorerst die Note. */
export const areaIcon = (id: string): IconName => AREA_ICONS[id] ?? 'note';

const LEVELS = [1, 2, 3, 4] as const;
type Level = (typeof LEVELS)[number];

export interface PathFilterProps {
  readonly areas: ContentCatalogue['areas'];
  readonly selectedArea: string | null;
  /** Stufen, die im Pfad vorkommen */
  readonly levels: readonly number[];
  readonly selectedLevel: Level | null;
}

/** Auswahl über dem Lernpfad: Bereich als Reihe von Chips, Stufe als Umschalter. */
export function PathFilter({ areas, selectedArea, levels, selectedLevel }: PathFilterProps) {
  const { t } = useTranslation();
  const text = useContentText();
  const { colors, cardShadow } = useUiTheme();
  const wide = useWide();
  const group = useRef<ViewInstance>(null);
  const choices = ['all', ...areas.map((area) => area.id)];
  const selectArea = (id: string) => {
    selectLearningArea(id === 'all' ? null : id);
  };
  useWebChoiceInput(group, { choices, enabled: true, select: selectArea });
  const shown = LEVELS.filter((level) => levels.includes(level));
  return (
    <View style={styles.filter}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, wide ? styles.scrollWide : null]}
      >
        <View
          ref={group}
          role="radiogroup"
          aria-label={t('path.areas')}
          style={[styles.chips, wide ? styles.chipsWide : null]}
        >
          {choices.map((id) => {
            const area = areas.find((candidate) => candidate.id === id);
            const checked = selectedArea === (area?.id ?? null);
            return (
              <Pressable
                key={id}
                testID={`path-area-${id}`}
                role="radio"
                aria-label={area ? text(area.titleKey) : t('path.allAreas')}
                aria-checked={checked}
                {...(Platform.OS === 'web' ? { tabIndex: checked ? 0 : -1 } : {})}
                onPress={() => {
                  selectArea(id);
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: checked ? colors.primary : colors.surface,
                    borderColor: checked ? colors.primary : colors.surfaceEdge,
                  },
                ]}
              >
                <Icon
                  name={area ? areaIcon(area.id) : 'path'}
                  size={20}
                  color={checked ? colors.onPrimary : colors.primary}
                />
                <AppText
                  variant="small"
                  style={{ color: checked ? colors.onPrimary : colors.text }}
                >
                  {area ? text(area.titleKey) : t('path.allAreas')}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      {shown.length > 1 ? (
        <View style={[styles.levels, { backgroundColor: colors.sunken }]}>
          {([null, ...shown] as const).map((level) => {
            const checked = selectedLevel === level;
            return (
              <Pressable
                key={level ?? 'all'}
                role="button"
                {...(Platform.OS === 'web'
                  ? { 'aria-pressed': checked }
                  : { accessibilityState: { selected: checked } })}
                aria-label={level === null ? t('path.allLevels') : t('path.level', { level })}
                onPress={() => {
                  selectLearningLevel(level);
                }}
                style={styles.level}
              >
                <View
                  style={[
                    styles.levelFace,
                    checked
                      ? {
                          backgroundColor: colors.surface,
                          ...(cardShadow ? { boxShadow: cardShadow } : {}),
                        }
                      : null,
                  ]}
                >
                  <AppText variant="small" tone={checked ? 'primary' : 'muted'}>
                    {level === null ? t('path.allLevels') : t('path.level', { level })}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  filter: { gap: SPACE.m },
  // Bis an den Bildschirmrand, damit angeschnittene Chips zeigen: Hier geht es weiter.
  scroll: { marginHorizontal: -LAYOUT.screenPadding },
  scrollContent: { paddingHorizontal: LAYOUT.screenPadding },
  scrollWide: { width: '100%' },
  chips: { flexDirection: 'row', gap: SPACE.s },
  chipsWide: { flexWrap: 'wrap', flex: 1 },
  chip: {
    minHeight: TOUCH.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.s,
    borderWidth: 2,
    borderRadius: RADIUS.full,
    paddingLeft: SPACE.m,
    paddingRight: SPACE.l,
    paddingVertical: SPACE.xs,
  },
  levels: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: RADIUS.control },
  level: { flexGrow: 1, minHeight: TOUCH.min, padding: SPACE.xs },
  levelFace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.m,
  },
});
