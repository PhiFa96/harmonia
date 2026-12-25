import type { Pitch } from '@harmonia/notation';
import { FREE_LINE_RANGES, keyboardMidi } from '@harmonia/notation';
import { LAYOUT } from '@harmonia/ui';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { FreePlayStage } from '@/components/free-play-stage';
import { NoteTools } from '@/components/note-tools';
import { Page } from '@/components/page';
import { PianoKeyboard } from '@/components/piano-keyboard';
import { useFinePointer } from '@/components/use-fine-pointer';
import { useFreePlay } from '@/components/use-free-play';
import { useScreenFocused } from '@/components/use-screen-focused';

/** Frei spielen: Klaviatur und Notenlinien gehören zusammen, ohne Aufgabe und Wertung. */
export default function FreePlayScreen() {
  const { t } = useTranslation();
  const play = useFreePlay();
  const enabled = useScreenFocused();
  const finePointer = useFinePointer();
  const page = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    // Am Rechner spielen die Buchstaben sofort mit; sie gelten nur, solange der Fokus auf der Seite liegt.
    if (!finePointer) return;
    (page.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [finePointer]);
  const { keys } = FREE_LINE_RANGES[play.clef];
  const pitch = play.notes[play.shown];
  const inRange = (value: Pitch) =>
    keyboardMidi(value) >= keys.first && keyboardMidi(value) <= keys.last;
  return (
    <Page ref={page} title={t('freePlay.title')} spread>
      <FreePlayStage play={play} />
      <PianoKeyboard
        key={play.clef}
        fixedRange={keys}
        pageKeys
        enabled={enabled}
        onPitch={play.press}
        highlights={pitch && inRange(pitch) ? [{ pitch, kind: 'now' }] : []}
      />
      <View style={styles.tools}>
        <NoteTools
          value={play.notes[play.at]?.alter}
          disabled={play.at < 0}
          onChange={play.alter}
          onRemove={play.remove}
        />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  tools: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center' },
});
