import type { PitchReading } from '@harmonia/audio/pitch-detection';
import { pitchInputMidiLabel } from '@harmonia/exercises';
import { engineLanguage, formatNumber } from '@harmonia/i18n';
import { keyboardSpokenNames } from '@harmonia/notation';
import { FONT_FAMILIES, RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Icon, MusicText, StagePanel, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useMusicLocale } from '@/i18n';
import { LiveText } from './game-hud';
import { TUNED_CENTS, TunerStaff } from './tuner-staff';
import type { TunerPhase, TunerTone } from './use-tuner';

/** Kammerton a¹; solange nichts klingt, zeigt er, wie ein gestimmter Ton aussieht. */
export const REFERENCE_MIDI = 69;
/** Bei dieser Lautstärke verschwindet der Schein um die Note, und bei dieser ist er am größten (dBFS). */
const LEVEL = { quiet: -42, loud: -8 } as const;

function loudness(rms: number): number {
  const level = (20 * Math.log10(Math.max(rms, 1e-6)) - LEVEL.quiet) / (LEVEL.loud - LEVEL.quiet);
  return Math.min(1, Math.max(0, level));
}

/** Bühne des Stimmgeräts: Name des Tons, seine Stelle auf den Notenlinien und die Abweichung */
export function TunerStage({
  phase,
  reading,
  tone,
}: {
  readonly phase: TunerPhase;
  readonly reading: PitchReading | null;
  /** Letzter erkannter Ton; er bleibt blass stehen, wenn es wieder still wird. */
  readonly tone: TunerTone | null;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const { colors } = useUiTheme();
  const listening = phase === 'listening';
  const sounding = tone !== null && reading?.state === 'stable';
  // `|| 0` macht aus −0 eine 0.
  const cents = Math.round(tone?.cents ?? 0) || 0;
  const tuned = Math.abs(cents) <= TUNED_CENTS;
  const direction = t(`tuner.direction_${tuned ? 'center' : cents < 0 ? 'low' : 'high'}`);
  const deviation = t('tuner.cents', {
    cents: `${cents === 0 ? '' : cents < 0 ? '−' : '+'}${formatNumber(Math.abs(cents), locale.locale)}`,
  });
  const waiting = t(
    phase === 'requesting'
      ? 'tuner.requesting'
      : !listening
        ? 'tuner.centerHint'
        : reading?.state === 'unstable'
          ? 'tuner.unstable'
          : 'tuner.silent',
  );
  return (
    <StagePanel ribbon={null} style={styles.stage} testID="tuner-stage">
      <View style={styles.headline}>
        {tone ? (
          <ToneName tone={tone} />
        ) : (
          <AppText variant="title1" tone="onHero" style={styles.centered}>
            {t('tuner.idleTitle')}
          </AppText>
        )}
      </View>
      <TunerStaff
        midi={tone?.midi ?? REFERENCE_MIDI}
        cents={cents}
        bright={sounding || !listening}
        tuned={tuned && (sounding || !listening)}
        level={reading ? loudness(reading.rms) : 0.4}
        valueText={sounding ? `${deviation}, ${direction}` : undefined}
      />
      <View style={styles.status}>
        {sounding ? (
          <>
            {tuned ? <Icon name="check" size={24} strokeWidth={3} color={colors.onHero} /> : null}
            <AppText tone="onHero" style={styles.direction}>
              {direction}
            </AppText>
            <AppText tone="onHeroMuted" style={styles.figures}>
              {deviation}
            </AppText>
          </>
        ) : (
          <AppText tone="onHeroMuted" style={styles.centered}>
            {waiting}
          </AppText>
        )}
      </View>
      {listening ? (
        <LiveText>
          {sounding
            ? `${keyboardSpokenNames(tone.midi, engineLanguage(locale.locale).language).join(' / ')}, ${direction}`
            : waiting}
        </LiveText>
      ) : null}
    </StagePanel>
  );
}

function ToneName({ tone }: { readonly tone: TunerTone }) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const sharp = pitchInputMidiLabel(tone.midi, locale);
  const flat = pitchInputMidiLabel(tone.midi, locale, 'flat');
  const hz = t('tuner.frequency', {
    hz: formatNumber(tone.hz, locale.locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
  });
  return (
    <>
      <MusicText variant="hero" tone="onHero">
        {sharp}
      </MusicText>
      <MusicText variant="small" tone="onHeroMuted" style={styles.figures}>
        {sharp === flat ? hz : `${hz} · ${t('tuner.sameAs', { note: flat })}`}
      </MusicText>
    </>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, paddingVertical: SPACE.xl, gap: SPACE.m },
  // Gleiche Höhe mit und ohne Ton, damit die Notenlinien stehen bleiben
  headline: {
    minHeight: 84,
    paddingHorizontal: SPACE.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: {
    minHeight: 48,
    paddingHorizontal: SPACE.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.s,
  },
  direction: { fontFamily: FONT_FAMILIES.bold },
  centered: { textAlign: 'center' },
  // Gleich breite Ziffern, damit die Zeile beim Messen ruhig bleibt
  figures: { fontVariant: ['tabular-nums'] },
});
