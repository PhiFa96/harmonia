import { FONT_FAMILIES } from '@harmonia/ui';
import { MusicText } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

interface Props {
  readonly names: readonly string[];
  /** Mitte jeder Note in pt vom linken Rand */
  readonly center: (index: number) => number;
  /** Dieser Name steht hervorgehoben. */
  readonly current?: number;
  /** Auf der violetten Bühne statt auf einer Karte */
  readonly onStage?: boolean;
  readonly testID?: string;
}

/** Tonnamen mittig unter ihren Noten. Der Screenreader kennt sie schon aus dem Notenbild. */
export function NoteNames({ names, center, current, onStage = false, testID }: Props) {
  return (
    <View aria-hidden {...(testID ? { testID } : {})} style={styles.names}>
      {names.map((name, index) => (
        <View key={index} style={[styles.name, { left: center(index) }]}>
          <MusicText
            variant="small"
            tone={
              index === current
                ? onStage
                  ? 'onHero'
                  : 'default'
                : onStage
                  ? 'onHeroMuted'
                  : 'muted'
            }
            style={[styles.text, index === current ? styles.now : null]}
          >
            {name}
          </MusicText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  names: { height: 24 },
  name: { position: 'absolute', top: 0, width: 64, marginLeft: -32 },
  text: { textAlign: 'center' },
  now: { fontFamily: FONT_FAMILIES.bold },
});
