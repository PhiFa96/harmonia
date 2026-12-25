import { Platform, View, StyleSheet } from 'react-native';
import { SPACE, TOUCH } from '@harmonia/ui';
import { Link } from 'expo-router';
import { AppText } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';

/**
 * Rechtliches, Kündigung und Widerruf im Web: auf jeder Seite sichtbar (§§ 312k, 356a BGB). Schmal eine
 * Zeile unter dem Inhalt, in der Seitenleiste und der Einrichtung am Desktop `inline`.
 */
export function LegalFooter({ inline = false }: { readonly inline?: boolean }) {
  const { t } = useTranslation();
  return Platform.OS === 'web' ? (
    <View style={[styles.footer, inline ? styles.inline : null]}>
      {(
        [
          ['/legal', t('legal.footer')],
          ['/cancel-subscription', t('cancellation.title')],
          ['/withdraw', t('withdrawal.title')],
        ] as const
      ).map(([href, label]) => (
        <Link key={href} href={href} accessibilityRole="link" style={styles.link}>
          <AppText variant="footnote" tone="muted" style={styles.label}>
            {label}
          </AppText>
        </Link>
      ))}
    </View>
  ) : null;
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: SPACE.m,
    paddingHorizontal: SPACE.xs,
  },
  inline: { justifyContent: 'flex-start', columnGap: SPACE.l, paddingHorizontal: 0 },
  link: { minHeight: TOUCH.min / 2 + 4, justifyContent: 'center', paddingVertical: SPACE.xs },
  label: { fontSize: 12, lineHeight: 20 },
});
