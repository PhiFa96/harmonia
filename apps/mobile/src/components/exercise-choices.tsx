import type { Evaluation, ExerciseItem } from '@harmonia/exercises';
import { choiceLabel } from '@harmonia/exercises';
import { useLocale } from '@/i18n';
import type { ChoiceKeysProps } from './choice-keys';
import { ChoiceKeys } from './choice-keys';

/** Antworten einer Übungsaufgabe */
export function ExerciseChoices({
  item,
  result,
  ...keys
}: Omit<ChoiceKeysProps, 'choices' | 'label' | 'expected' | 'missed'> & {
  readonly item: ExerciseItem;
  readonly result?: Evaluation;
}) {
  const locale = useLocale();
  return (
    <ChoiceKeys
      {...keys}
      choices={item.choices}
      label={(value) => choiceLabel(item, value, locale)}
      expected={result?.expected}
    />
  );
}
