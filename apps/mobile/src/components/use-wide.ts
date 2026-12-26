import { LAYOUT } from '@harmonia/ui';
import { useWindowDimensions } from 'react-native';

/** Platz für eine Leiste links und eine zweite Spalte (Desktop, Tablet quer). */
export function useWide(): boolean {
  return useWindowDimensions().width >= LAYOUT.wide;
}
