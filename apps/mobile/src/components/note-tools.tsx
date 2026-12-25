import { SPACE, TOUCH } from '@harmonia/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AccidentalBar } from './accidental-bar';
import { EraserKey } from './eraser-key';

interface Props {
  /** Alteration der gewählten Note; undefined = dort steht noch keine. */
  readonly value: number | undefined;
  readonly disabled: boolean;
  readonly onChange: (alter: number) => void;
  readonly onRemove: () => void;
}

/** Werkzeuge unter dem Notenbild: Vorzeichen und Radierer für die gewählte Note. */
export function NoteTools({ value, disabled, onChange, onRemove }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <View style={styles.accidentals}>
        <AccidentalBar value={value} disabled={disabled} onChange={onChange} />
      </View>
      <EraserKey
        label={t('practice.remove')}
        disabled={disabled || value === undefined}
        onPress={onRemove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  // Fünf Tasten zu 48 pt samt Abständen; auf sehr schmalen Geräten rutscht der Radierer darunter
  accidentals: { flexGrow: 1, flexShrink: 1, flexBasis: 5 * TOUCH.min + 4 * SPACE.s },
});
