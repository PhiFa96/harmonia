import { SPACE } from '@harmonia/ui';
import { useTranslation } from 'react-i18next';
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
import { WaitNote } from '@/components/wait-note';
import { useLearningState } from '@/state/learning';

/** Startseite: der nächste Schritt groß oben, darunter Tagesziel und Lernpfad. */
export default function LearnScreen() {
  const { t } = useTranslation();
  const wide = useWide();
  const loading = useLearningState((state) => state.phase === 'loading');
  // Alles auf einmal: Einzelne Karten würden nachrutschen, sobald der Lernpfad da ist.
  if (loading)
    return (
      <Page spread>
        <DeviceStatus />
        <WaitNote text={t('path.loading')} />
      </Page>
    );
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
