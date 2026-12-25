import { RADIUS } from '@harmonia/ui';
import { Icon, MusicText, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

interface Props {
  /** `taken` ist aufgenommen, `next` als nächster dran, `open` noch leer; danach das Ergebnis. */
  readonly state: 'taken' | 'next' | 'open' | 'correct' | 'wrong';
  /** Name des Tons; beim nächsten Platz der gerade erkannte */
  readonly name?: string | undefined;
}

/** Platz für einen gesungenen Ton. Vor der Wertung steht er auf der violetten Bühne, danach auf einer Karte. */
export function VoiceSlot({ state, name }: Props) {
  const { colors } = useUiTheme();
  const { face, line, text } = {
    taken: { face: colors.onHero, line: colors.onHero, text: colors.heroDeep },
    next: { face: colors.heroDeep, line: colors.accent, text: colors.onHero },
    open: { face: 'transparent', line: colors.onHeroMuted, text: colors.onHeroMuted },
    correct: { face: colors.successSoft, line: colors.success, text: colors.text },
    wrong: { face: colors.dangerSoft, line: colors.danger, text: colors.text },
  }[state];
  const graded = state === 'correct' || state === 'wrong';
  return (
    <View
      style={[
        styles.slot,
        { backgroundColor: face, borderColor: line },
        state === 'open' ? styles.open : null,
      ]}
    >
      {name === undefined ? (
        <Icon name="note" size={24} color={state === 'next' ? colors.accent : line} />
      ) : (
        <MusicText variant="title2" role="none" style={{ color: text }}>
          {name}
        </MusicText>
      )}
      {graded ? (
        <Icon
          name={state === 'correct' ? 'check' : 'close'}
          size={18}
          strokeWidth={3}
          color={line}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    width: 84,
    minHeight: 84,
    borderRadius: RADIUS.card,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  open: { borderWidth: 1.5, borderStyle: 'dashed' },
});
