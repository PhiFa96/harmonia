import { useLocalSearchParams } from 'expo-router';
import { JourneyOverview } from '@/components/journey-overview';
import { JourneyStation } from '@/components/journey-station';
import { releaseRoute } from '@/components/release-route';
import { findStation } from '@/history/stations';

/** Zeitreise: ohne Angabe die Übersicht, mit `station` eine Epoche */
function HistoryJourneyScreen() {
  const { station } = useLocalSearchParams<{ station?: string }>();
  const stop = findStation(station);
  return stop ? <JourneyStation key={stop.id} stop={stop} /> : <JourneyOverview />;
}

export default releaseRoute('phaseFour', HistoryJourneyScreen);
