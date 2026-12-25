import { useAuthState } from '@/auth';
import { LevelFiveOverview } from '@/components/level-five-overview';
import { LevelFiveRun } from '@/components/level-five-run';
import { releaseRoute } from '@/components/release-route';
import { useLevelFivePreview } from '@/preview/use-level-five-preview';
import { useDeviceState } from '@/state/device';

/** Ein Kontowechsel beendet die alte Vorschau sofort; laufende Speicherungen gehören weiter ihrem Konto. */
function LevelFiveScreen() {
  const owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  const memory = useDeviceState((s) => s.storage === 'memory');
  return <LevelFivePreview key={`${owner}:${String(memory)}`} owner={owner} memory={memory} />;
}

function LevelFivePreview({ owner, memory }: { readonly owner: string; readonly memory: boolean }) {
  const flow = useLevelFivePreview(owner, memory);
  const { opened, problem, state } = flow;
  return opened && state && !problem ? (
    <LevelFiveRun key={state.draft.id} flow={flow} state={state} />
  ) : (
    <LevelFiveOverview flow={flow} />
  );
}

export default releaseRoute('phaseFour', LevelFiveScreen);
