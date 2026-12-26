import type { HistoryEraId } from '@harmonia/content';
import { historyStops } from '@harmonia/content/history-journey';
import { SPACE } from '@harmonia/ui';
import { AppText, Icon, KeyCard, MusicText, useUiTheme } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { nextStation } from '@/history/stations';
import { useHistoryText } from '@/history/use-history-text';
import { useJourney } from '@/state/journey';
import { EraMark } from './era-notes';
import { Grid } from './grid';
import { JourneyStage } from './journey-stage';
import { StartDock } from './start-dock';
import { SubPage } from './sub-page';
import { useWide } from './use-wide';

const open = (station: HistoryEraId) => {
  router.push({ pathname: '/history-journey', params: { station } });
};

/** Übersicht der Zeitreise: die Epochen auf einem Notenband, darunter ihre Stationen */
export function JourneyOverview() {
  const { t } = useTranslation();
  const wide = useWide();
  const { visited, restart } = useJourney();
  const [first] = historyStops;
  if (!first)
    return (
      <SubPage title={t('historyJourney.title')} intro={t('historyJourney.unavailable')}>
        {null}
      </SubPage>
    );
  const next = nextStation(visited);
  return (
    <SubPage title={t('historyJourney.title')} intro={t('historyJourney.intro')} spread>
      <JourneyStage next={next} visited={visited} />
      <Grid columns={wide ? 2 : 1}>
        {historyStops.map(({ id }) => (
          <StationCard key={id} era={id} visited={visited.includes(id)} />
        ))}
      </Grid>
      <AppText variant="footnote" tone="muted">
        {t('historyJourney.draft')}
      </AppText>
      <StartDock
        note={t('historyJourney.visitedCount', {
          visited: visited.length,
          total: historyStops.length,
        })}
        action={{
          label: t(
            next === null
              ? 'historyJourney.restart'
              : visited.length
                ? 'historyJourney.nextStation'
                : 'historyJourney.start',
          ),
          onPress: () => {
            if (next === null) restart();
            open(next ?? first.id);
          },
        }}
      />
    </SubPage>
  );
}

function StationCard({ era, visited }: { readonly era: HistoryEraId; readonly visited: boolean }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { title, personaName } = useHistoryText()(era);
  return (
    <KeyCard
      label={visited ? `${title}, ${t('historyJourney.visited')}` : title}
      face={colors.surface}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      onPress={() => {
        open(era);
      }}
      style={styles.card}
    >
      <EraMark era={era} />
      <View style={styles.texts}>
        <MusicText variant="title3">{title}</MusicText>
        <MusicText tone="muted">{t('historyJourney.meet', { name: personaName })}</MusicText>
      </View>
      <View aria-hidden>
        <Icon
          name={visited ? 'check' : 'chevronRight'}
          color={visited ? colors.success : colors.textMuted}
          size={22}
          strokeWidth={visited ? 3 : 2.4}
        />
      </View>
    </KeyCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    padding: SPACE.m,
    paddingRight: SPACE.l,
  },
  texts: { flex: 1, gap: 2 },
});
