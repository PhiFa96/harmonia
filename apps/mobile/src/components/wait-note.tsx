import { AppText } from '@harmonia/ui/native';
import { useEffect, useState } from 'react';

/** Ab hier fällt eine Wartezeit auf (ms). */
const NOTICEABLE = 400;

/**
 * Hinweis, dass etwas noch dauert. Er erscheint erst, wenn die Wartezeit auffällt: Bei kurzen würde er nur
 * aufblitzen und die Seite darunter verschieben.
 */
export function WaitNote({ text }: { readonly text: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setShown(true);
    }, NOTICEABLE);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  return shown ? (
    <AppText tone="muted" aria-live="polite">
      {text}
    </AppText>
  ) : null;
}
