import { useTranslation } from 'react-i18next';

import { DraftRun, useDraftRun } from '@/components/draft-run';
import { PartWritingLobby } from '@/components/part-writing-lobby';
import { releaseRoute } from '@/components/release-route';

/** Vierstimmiger Satz, nur in der internen Vorschau. Ohne Lernstand, Belohnung und Speicherung. */
function PartWritingScreen() {
  const { t } = useTranslation();
  const { run, open, close } = useDraftRun();
  if (!run) return <PartWritingLobby onOpen={open} />;
  return (
    <DraftRun
      key={run.seed}
      {...run}
      label={t('exercise.type_VOICE_LEADING')}
      onClose={close}
      onRestart={() => {
        open(run.lesson.id);
      }}
    />
  );
}

export default releaseRoute('phaseFour', PartWritingScreen);
