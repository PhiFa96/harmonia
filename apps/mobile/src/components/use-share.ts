import { useState } from 'react';
import { Platform, Share } from 'react-native';

/** Kopiert den Text im Web in die Zwischenablage und öffnet sonst das Teilen-Menü des Geräts. */
async function send(message: string, copied: string): Promise<void> {
  const clipboard: Clipboard | undefined =
    Platform.OS === 'web' && typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
  if (clipboard) await clipboard.writeText(copied);
  else await Share.share({ message });
}

/** Teilen oder kopieren; `outcome` sagt, ob es geklappt hat. */
export function useShare(): {
  readonly outcome: 'done' | 'failed' | null;
  /** `copied` ist der Text für die Zwischenablage, wenn er vom geteilten abweicht. */
  readonly share: (message: string, copied?: string) => void;
} {
  const [outcome, setOutcome] = useState<'done' | 'failed' | null>(null);
  return {
    outcome,
    share: (message, copied = message) => {
      setOutcome(null);
      send(message, copied).then(
        () => {
          setOutcome('done');
        },
        () => {
          setOutcome('failed');
        },
      );
    },
  };
}
