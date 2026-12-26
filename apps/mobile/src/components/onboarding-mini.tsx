import { exerciseDescription } from '@harmonia/exercises';
import { useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useMusicLocale } from '@/i18n';
import type { OnboardingData } from '@/onboarding/model';
import { miniSession, nextOnboarding } from '@/onboarding/model';
import { updateOnboarding } from '@/state/device';
import { ExerciseTask } from './exercise-task';
import { ListenScore } from './listen-score';
import { useExercisePlayback } from './use-exercise-playback';

/** Die allererste Aufgabe: zwei Noten ansehen, anhören und ihre Richtung bestimmen. */
export function OnboardingMini({
  data,
  scroll,
}: {
  readonly data: OnboardingData;
  readonly scroll: RefObject<ScrollViewInstance | null>;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const session = useMemo(() => miniSession(data), [data.mini]);
  // Jede Eingabe erzeugt die Aufgabe neu. Der Klang läuft weiter, weil sein Notenbild dasselbe bleibt.
  const [item] = useState(() => session.items[0]);
  const score = item && 'score' in item ? item.score : undefined;
  const audio = useExercisePlayback(score);
  const question = useRef<ViewInstance>(null);
  if (!item || !score) return null;
  return (
    <ExerciseTask
      session={session}
      reportSource={{
        kind: 'practice',
        set: 'mini',
        contentVersion: 1,
        seed: data.mini.seed,
        index: 0,
      }}
      onReportOpen={audio.stop}
      item={item}
      answer={data.mini.answer}
      question={question}
      scroll={scroll}
      scoreCard={
        <ListenScore score={score} label={exerciseDescription(item, locale)} audio={audio} />
      }
      hearingPausedText=""
      continueLabel={t('onboarding.miniNext')}
      onSelect={(answer) => {
        updateOnboarding((d) => (d.mini.checked ? d : { ...d, mini: { ...d.mini, answer } }));
      }}
      onCheck={(answer) => {
        audio.stop();
        updateOnboarding((d) =>
          d.mini.checked ? d : { ...d, mini: { ...d.mini, answer, checked: true } },
        );
      }}
      onHint={() => {
        updateOnboarding((d) =>
          d.mini.checked
            ? d
            : {
                ...d,
                mini: {
                  ...d.mini,
                  hintLevel: Math.min(3, d.mini.hintLevel + 1) as 0 | 1 | 2 | 3,
                },
              },
        );
      }}
      onSkip={() => {
        /* Die Mini-Aufgabe ist visuell und bleibt ohne Klang lösbar. */
      }}
      onNext={() => {
        audio.stop();
        updateOnboarding((d) => nextOnboarding(d, Date.now()));
      }}
    />
  );
}
