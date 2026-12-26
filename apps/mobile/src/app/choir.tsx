import { useTranslation } from 'react-i18next';

import { ChoirLobby } from '@/components/choir-lobby';
import { DraftRun, useDraftRun } from '@/components/draft-run';
import { releaseRoute } from '@/components/release-route';

/** Chor-Trainer, nur in der internen Vorschau. Ohne Lernstand, Belohnung und Speicherung. */
function ChoirScreen() {
  const { t } = useTranslation();
  const { run, open, close } = useDraftRun();
  if (!run) return <ChoirLobby onOpen={open} />;
  return (
    <DraftRun
      key={run.seed}
      {...run}
      label={t('exercise.type_CHOIR_PART')}
      skippable
      onClose={close}
      onRestart={() => {
        open(run.lesson.id);
      }}
    />
  );
}

export default releaseRoute('phaseFour', ChoirScreen);
