import { router } from 'expo-router';
import { ReminderControls } from '@/components/reminder-controls';
import { APP_LOCALES, LOCALE_NAMES } from '@harmonia/i18n';
import { DURATION, LAYOUT, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import {
  AppText,
  Button,
  Card,
  IconButton,
  ListGroup,
  ListItem,
  Logo,
  useUiTheme,
} from '@harmonia/ui/native';
import { useEffect, useRef, useState } from 'react';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeIn, FadeInLeft, FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { DeviceStatus } from '@/components/device-status';
import { EmailSignIn } from '@/components/email-sign-in';
import { LegalFooter } from '@/components/legal-footer';
import { OnboardingChoices } from '@/components/onboarding-choices';
import { OnboardingMini } from '@/components/onboarding-mini';
import { ScaleProgress } from '@/components/scale-progress';
import { ScaleStage } from '@/components/scale-stage';
import { useWide } from '@/components/use-wide';
import {
  ONBOARDING_STEPS,
  canContinue,
  nextOnboarding,
  previousOnboarding,
} from '@/onboarding/model';
import { finishOnboarding, updateOnboarding, useDeviceState } from '@/state/device';
import { useSettings } from '@/state/settings';
import { trackAnalytics } from '@/analytics/track';

const GOAL_ICONS = { hobby: 'note', school: 'school', exam: 'trophy', ensemble: 'people' } as const;
const LANGUAGE_BODY = {
  device: 'onboarding.languageDeviceBody',
  de: 'onboarding.languageDeBody',
  'en-US': 'onboarding.languageUsBody',
  'en-GB': 'onboarding.languageUkBody',
} as const;

export default function OnboardingScreen() {
  const { t } = useTranslation(),
    { colors, reduceMotion } = useUiTheme(),
    state = useDeviceState(),
    settings = useSettings(),
    data = state.data,
    { width, height } = useWindowDimensions(),
    wide = useWide(),
    insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null),
    heading = useRef<ViewInstance>(null),
    [finishError, setFinishError] = useState(false);
  const step = data?.step === 'complete' ? 'account' : (data?.step ?? 'language');
  const title = t(`onboarding.${step}Title`);
  const index = ONBOARDING_STEPS.indexOf(step);
  const shown = useRef(index);
  const forward = index >= shown.current;
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web')
      (heading.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    else AccessibilityInfo.announceForAccessibility(title);
  }, [index, title]);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (state.completing) return true;
      if (step === 'language') return false;
      updateOnboarding((d) => previousOnboarding(d));
      return true;
    });
    return () => {
      sub.remove();
    };
  }, [step, state.completing]);
  if (!data) return null;
  const disabled = state.completing,
    first = step === 'language',
    language = settings.locale ?? 'device';
  const finish = async () => {
    setFinishError(false);
    try {
      await finishOnboarding();
      trackAnalytics({ name: 'onboarding_completed' }, data.accountId ?? 'guest');
      router.replace({ pathname: '/paywall', params: { reason: 'onboarding' } });
    } catch {
      setFinishError(true);
    }
  };

  // Ab 900 pt steht die Bühne links neben den Fragen, sonst eröffnet sie nur den ersten Schritt.
  const progress = t('onboarding.progress', { current: index + 1, total: ONBOARDING_STEPS.length });
  const stage = (
    <ScaleStage
      width={wide ? width / 2 : width}
      height={wide ? height : Math.max(230, Math.min(380, height * 0.42)) + insets.top}
      current={index}
      style={wide ? null : styles.stage}
    >
      <View
        pointerEvents="none"
        style={wide ? styles.brandWide : [styles.brand, { top: insets.top + SPACE.l }]}
      >
        <Logo
          label={t('onboarding.brand')}
          size={wide ? 48 : 36}
          color={colors.onHero}
          accent={colors.accent}
        />
        {wide ? (
          <AppText variant="hero" tone="onHero">
            {t('onboarding.claim')}
          </AppText>
        ) : null}
      </View>
      <View pointerEvents="none" style={[styles.caption, wide ? styles.captionWide : null]}>
        <View
          accessible
          role="progressbar"
          aria-label={t('onboarding.progressLabel')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((index / ONBOARDING_STEPS.length) * 100)}
          aria-valuetext={progress}
        >
          <AppText variant="small" tone="onHeroMuted">
            {progress}
          </AppText>
        </View>
        <AppText variant="small" tone="onHeroMuted">
          {t('onboarding.stageHint')}
        </AppText>
      </View>
    </ScaleStage>
  );
  const action =
    step === 'mini' ? null : (
      <Button
        testID="setup-next"
        label={t(step === 'account' ? 'onboarding.finish' : 'onboarding.continue')}
        disabled={disabled || !canContinue(data)}
        onPress={() => {
          if (step === 'account') void finish();
          else updateOnboarding((d) => nextOnboarding(d, Date.now()));
        }}
      />
    );
  const entering = reduceMotion
    ? FadeIn.duration(DURATION.reduced).reduceMotion(ReduceMotion.Never)
    : (forward ? FadeInRight : FadeInLeft).duration(DURATION.fade);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {wide ? stage : null}
      <SafeAreaView
        edges={first && !wide ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}
        style={styles.safe}
      >
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.container,
            wide ? { paddingTop: Math.min(140, height * 0.12) } : null,
          ]}
        >
          {first && !wide ? stage : null}
          <View style={styles.content}>
            {first && !wide ? null : (
              <View style={styles.header}>
                {first ? null : (
                  <IconButton
                    icon="chevronLeft"
                    label={t('onboarding.back')}
                    disabled={disabled}
                    onPress={() => {
                      updateOnboarding((d) => previousOnboarding(d));
                    }}
                    style={styles.back}
                  />
                )}
                {wide ? null : (
                  <ScaleProgress
                    width={
                      Math.min(LAYOUT.maxContentWidth, width - 2 * LAYOUT.screenPadding) -
                      BACK_WIDTH
                    }
                    current={index}
                    total={ONBOARDING_STEPS.length}
                    label={t('onboarding.progressLabel')}
                    valueText={progress}
                  />
                )}
              </View>
            )}
            <Animated.View
              key={step}
              // Der erste Schritt steht beim Start schon da; danach gleiten die Fragen herein.
              {...(shown.current === index && first ? {} : { entering })}
              style={styles.step}
            >
              <View
                ref={heading}
                aria-label={title}
                {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
                style={styles.heading}
              >
                <AppText variant={first ? 'display' : 'title1'}>{title}</AppText>
              </View>
              <AppText tone="muted" style={styles.lead}>
                {t(`onboarding.${step}Body`)}
              </AppText>
              {step === 'language' ? (
                <>
                  <OnboardingChoices
                    label={title}
                    columns={2}
                    selected={language}
                    disabled={disabled}
                    options={[
                      { value: 'device', label: t('onboarding.languageDevice') },
                      ...APP_LOCALES.map((locale) => ({
                        value: locale,
                        label: LOCALE_NAMES[locale],
                      })),
                    ]}
                    onSelect={(locale) => {
                      settings.setLocale(locale === 'device' ? null : locale);
                    }}
                  />
                  <AppText variant="footnote" tone="muted" aria-live="polite">
                    {t(LANGUAGE_BODY[language])}
                  </AppText>
                </>
              ) : null}
              {step === 'goal' ? (
                <OnboardingChoices
                  label={title}
                  selected={data.goal}
                  disabled={disabled}
                  options={(['hobby', 'school', 'exam', 'ensemble'] as const).map((value) => ({
                    value,
                    label: t(`onboarding.goal_${value}`),
                    description: t(`onboarding.goal_${value}Body`),
                    visual: { icon: GOAL_ICONS[value] },
                  }))}
                  onSelect={(goal) => {
                    updateOnboarding((d) => ({ ...d, goal }));
                  }}
                />
              ) : null}
              {step === 'experience' ? (
                <OnboardingChoices
                  label={title}
                  selected={data.experience}
                  disabled={disabled}
                  options={(
                    [
                      ['new', 1],
                      ['basics', 2],
                      ['experienced', 3],
                    ] as const
                  ).map(([value, level]) => ({
                    value,
                    label: t(`onboarding.experience_${value}`),
                    description: t(`onboarding.experience_${value}Body`),
                    visual: { level },
                  }))}
                  onSelect={(experience) => {
                    updateOnboarding((d) => ({ ...d, experience }));
                  }}
                />
              ) : null}
              {step === 'placement' ? (
                <>
                  <OnboardingChoices
                    label={title}
                    selected={data.placement}
                    disabled={disabled}
                    options={(
                      [
                        ['later', 'path'],
                        ['requested', 'target'],
                      ] as const
                    ).map(([value, icon]) => ({
                      value,
                      label: t(`onboarding.placement_${value}`),
                      visual: { icon },
                    }))}
                    onSelect={(placement) => {
                      updateOnboarding((d) => ({ ...d, placement }));
                    }}
                  />
                  <AppText variant="footnote" tone="muted">
                    {t('onboarding.placementHint')}
                  </AppText>
                </>
              ) : null}
              {step === 'daily' ? (
                <>
                  <OnboardingChoices
                    label={title}
                    selected={data.dailyGoal}
                    disabled={disabled}
                    options={([10, 20, 30, 50] as const).map((value) => ({
                      value,
                      label: t('onboarding.dailyOption', { count: value }),
                      visual: { share: value / 50 },
                    }))}
                    onSelect={(dailyGoal) => {
                      updateOnboarding((d) => ({ ...d, dailyGoal }));
                    }}
                  />
                  <AppText variant="footnote" tone="muted">
                    {t('onboarding.dailyHint')}
                  </AppText>
                </>
              ) : null}
              {step === 'reminders' ? <ReminderControls /> : null}
              {step === 'mini' ? <OnboardingMini data={data} scroll={scroll} /> : null}
              {step === 'account' ? (
                <>
                  <OnboardingChoices
                    label={title}
                    selected={data.account}
                    disabled={disabled}
                    options={(
                      [
                        ['guest', 'person'],
                        ['email', 'mail'],
                      ] as const
                    ).map(([value, icon]) => ({
                      value,
                      label: t(`onboarding.account_${value}`),
                      description: t(`onboarding.account_${value}Body`),
                      visual: { icon },
                    }))}
                    onSelect={(account) => {
                      updateOnboarding((d) => ({
                        ...d,
                        account,
                        accountId: account === 'guest' ? null : d.accountId,
                      }));
                    }}
                  />
                  <ListGroup>
                    <ListItem
                      label={t('onboarding.ageConfirmed')}
                      toggle={{
                        value: data.ageConfirmed,
                        onValueChange: (ageConfirmed) => {
                          updateOnboarding((d) => ({ ...d, ageConfirmed }));
                        },
                      }}
                      last
                    />
                  </ListGroup>
                  {data.account === 'email' ? (
                    <EmailSignIn
                      ageConfirmed={data.ageConfirmed}
                      onVerified={(accountId) => {
                        updateOnboarding((d) => ({ ...d, account: 'email', accountId }));
                      }}
                    />
                  ) : null}
                  <Card>
                    <AppText variant="footnote" tone="muted">
                      {t('onboarding.localProgress')}
                    </AppText>
                  </Card>
                </>
              ) : null}
            </Animated.View>
            <DeviceStatus />
            {finishError ? (
              <AppText role="alert" tone="danger">
                {t('onboarding.finishError')}
              </AppText>
            ) : null}
            {wide ? action : null}
          </View>
        </ScrollView>
        {wide ? (
          <View style={styles.legal}>
            <LegalFooter inline />
          </View>
        ) : action ? (
          <View style={styles.actions}>{action}</View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

/** Breite des Zurück-Knopfs neben der Tonleiter */
const BACK_WIDTH = 44;

const styles = StyleSheet.create({
  screen: { flex: 1, flexDirection: 'row' },
  safe: { flex: 1 },
  stage: { borderBottomLeftRadius: RADIUS.sheet, borderBottomRightRadius: RADIUS.sheet },
  brand: { position: 'absolute', left: LAYOUT.screenPadding },
  brandWide: {
    position: 'absolute',
    left: SPACE.xxxl,
    right: SPACE.xxxl,
    top: SPACE.xxxl,
    gap: SPACE.xl,
  },
  caption: {
    position: 'absolute',
    left: LAYOUT.screenPadding,
    right: LAYOUT.screenPadding,
    bottom: SPACE.l,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: SPACE.m,
  },
  captionWide: { left: SPACE.xxxl, right: SPACE.xxxl, bottom: SPACE.xxl },
  container: { flexGrow: 1, paddingBottom: SPACE.xl },
  content: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth + 2 * LAYOUT.screenPadding,
    alignSelf: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACE.m,
    gap: SPACE.m,
  },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH.min },
  back: { width: BACK_WIDTH, marginLeft: -SPACE.s, marginRight: SPACE.s },
  step: { gap: SPACE.m },
  heading: { marginTop: SPACE.s, outlineWidth: 0 },
  lead: { marginTop: -SPACE.xs, marginBottom: SPACE.xs },
  legal: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth + 2 * LAYOUT.screenPadding,
    alignSelf: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACE.l,
  },
  actions: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth + 2 * LAYOUT.screenPadding,
    alignSelf: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACE.s,
    paddingBottom: SPACE.m,
  },
});
