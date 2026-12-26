import { SPACE } from '@harmonia/ui';
import { StyleSheet, View } from 'react-native';

import { DeviceStatus } from '@/components/device-status';
import { EnergyCard } from '@/components/energy-card';
import { LearningFilter, LearningPath } from '@/components/learning-path';
import { MotivationCard } from '@/components/motivation-card';
import { Page } from '@/components/page';
import { PlacementEntry } from '@/components/placement-entry';
import { SideColumn } from '@/components/side-column';
import { TodayPlan } from '@/components/today-plan';
import { useWide } from '@/components/use-wide';

/** Startseite: der nächste Schritt groß oben, darunter Tagesziel und Lernpfad. */
export default function LearnScreen() {
  const wide = useWide();
  const status = (
    <>
      <MotivationCard />
      <EnergyCard />
      <PlacementEntry />
    </>
  );
  return (
    <Page spread>
      <DeviceStatus />
      <TodayPlan />
      {wide ? (
        <View style={styles.columns}>
          {/* Zuerst im Lesefluss: Auswahl und Tagesziel sollen nicht hinter dem langen Pfad liegen. */}
          <SideColumn>
            {status}
            <LearningFilter />
          </SideColumn>
          <View style={styles.path}>
            <LearningPath />
          </View>
        </View>
      ) : (
        <>
          {status}
          <LearningPath />
        </>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: SPACE.xxl },
  path: { flex: 1, gap: SPACE.l },
});
