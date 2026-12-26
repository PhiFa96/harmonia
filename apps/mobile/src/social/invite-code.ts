import { friendsRequestSchema } from '@harmonia/content';
import { Platform } from 'react-native';

/** Holt die Kennung aus einem eingefügten Link, der geteilten Nachricht oder dem Code selbst. */
export function inviteCode(input: string): string | null {
  const code = input
    .trim()
    .split('invite=')
    .at(-1)
    ?.split(/[&#\s]/)[0];
  return friendsRequestSchema.safeParse({ action: 'accept', token: code }).success
    ? (code ?? null)
    : null;
}

/** Adresse, unter der die App gerade läuft; Geräte-Apps haben keine. */
export function currentOrigin(): string | undefined {
  return Platform.OS === 'web' && typeof window !== 'undefined'
    ? window.location.origin
    : undefined;
}
