import { releaseRoute } from '@/components/release-route';
import { ContextQuestion } from '@/components/context-question';
import { learningPath } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { engineLanguage, LOCALE_NAMES } from '@harmonia/i18n';
import type { Evaluation } from '@harmonia/exercises';
import {
  createRng,
  evaluateExercise,
  generateExercise,
  generateNote,
  generateKnowledge,
  generateContext,
} from '@harmonia/exercises';
import { GrandStaffView, ScoreView } from '@harmonia/notation/native';
import { grandStaffExample } from '@harmonia/notation';
import { parseScore } from '@harmonia/notation';
import type { ColorScheme, TextVariant } from '@harmonia/ui';
import { COLORS, LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import {
  AppText,
  BottomSheet,
  Button,
  Card,
  Chip,
  Confetti,
  FeedbackBanner,
  ICON_NAMES,
  Icon,
  ListGroup,
  Logo,
  LogoMark,
  MelodyProgress,
  MusicText,
  ListItem,
  ProgressBar,
  ProgressRing,
  Segments,
  StaffRibbon,
  StagePanel,
  StatTile,
  TextField,
  Toggle,
  UiProvider,
  useUiTheme,
} from '@harmonia/ui/native';
import { Redirect, Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { useSettings } from '@/state/settings';
import type { BillingOffer } from '@/billing/model';
import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { EntryCard } from '@/components/entry-card';
import { ExampleMedia } from '@/components/example-media';
import { FreePlayStage } from '@/components/free-play-stage';
import { GalleryBlocks } from '@/components/gallery-blocks';
import { InputKey } from '@/components/input-key';
import { LeagueLevels } from '@/components/league-levels';
import { LeagueStage } from '@/components/league-stage';
import { ListenStage } from '@/components/listen-stage';
import { PlanCard } from '@/components/plan-card';
import { PlanDock } from '@/components/plan-dock';
import { PlanKeys } from '@/components/plan-keys';
import { RestStage } from '@/components/rest-stage';
import { ResultStage } from '@/components/result-stage';
import { RhythmPad } from '@/components/rhythm-pad';
import { CheckDock } from '@/components/task-dock';
import { TopicTile } from '@/components/topic-tile';
import type { ExampleSource } from '@/components/use-example';
import { useExample } from '@/components/use-example';
import { useFreePlay } from '@/components/use-free-play';
import type { RhythmPhase } from '@/components/use-rhythm-recording';
import { PianoKeyboard } from '@/components/piano-keyboard';
import { KeyboardExample } from '@/components/keyboard-example';
import { DurationQuestion } from '@/components/duration-question';
import { ExerciseChoices } from '@/components/exercise-choices';
import { PathUnits } from '@/components/path-units';
import { currentStep } from '@/state/current-step';

// Galerie aller Bausteine (P1.06), nur in Entwicklungsbuilds. Vorschau wahlweise hell oder dunkel,
// unabhängig vom Erscheinungsbild der App.

const VARIANTS: readonly TextVariant[] = [
  'display',
  'title1',
  'title2',
  'title3',
  'body',
  'small',
  'footnote',
  'overline',
];
const KEYBOARD_EXAMPLE: ExampleSource = {
  score: 'treble | 4/4 | C4/4 C#4/4 (E4 G4)/2',
  keyboard: { first: 60, last: 72 },
};
const SCALE_EXAMPLE = parseScore('treble | 4/4 | C4/4 D4/4 E4/4 F4/4 | G4/4 A4/4 B4/4 C5/4');
const GRAND_EXAMPLE = grandStaffExample({ letter: 'C', alter: 0, octave: 4 }, 'bass');
const REGISTER_EXAMPLE = parseScore('treble | 4/4 | C4/2 C5/2');
/** Erdachter Lernstand, der jeden Zustand des Pfads zeigt: bestanden, nächste, getestet, gesperrt */
const PATH_EXAMPLE = (() => {
  const passed = catalogue.lessons.filter(
    (lesson, index, all) => index === 0 || lesson.unitId === all[1]?.unitId,
  );
  return learningPath(
    catalogue,
    passed.slice(0, 2).map((lesson) => ({
      lessonId: lesson.id,
      contentVersion: lesson.contentVersion,
      passed: true,
      eligibleCorrect: 8,
      total: 8,
    })),
    ['rhythm.l1.pulse'],
  ).slice(0, 5);
})();

/** Erdachte Preise, nur für die Darstellung */
const PLAN_MONTHLY = {
  id: 'monthly',
  tier: 'premium',
  period: 'monthly',
  price: '4,00 €',
  amount: { value: 4, currency: 'EUR' },
} as const;
const PLAN_ANNUAL = {
  id: 'annual',
  tier: 'premium',
  period: 'annual',
  price: '30,00 €',
  amount: { value: 30, currency: 'EUR' },
} as const;
const PLAN_EXAMPLES: readonly BillingOffer[] = [PLAN_MONTHLY, PLAN_ANNUAL];

function GalleryScreen() {
  const { t } = useTranslation();
  const app = useUiTheme();
  const reduceMotion = useSettings((state) => state.reduceMotion);
  const haptics = useSettings((state) => state.haptics);
  const [scheme, setScheme] = useState<ColorScheme>(app.scheme);
  if (!__DEV__) {
    return <Redirect href="/" />;
  }
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('gallery.title') }} />
      <UiProvider scheme={scheme} reduceMotion={reduceMotion} haptics={haptics}>
        <ScrollView
          style={{ backgroundColor: COLORS[scheme].background }}
          contentContainerStyle={styles.container}
        >
          <View style={styles.content}>
            <AppText tone="muted">{t('gallery.intro')}</AppText>
            <Section title={t('gallery.preview')}>
              <View style={styles.row}>
                {(['light', 'dark'] as const).map((value) => (
                  <Button
                    key={value}
                    size="medium"
                    variant={scheme === value ? 'primary' : 'secondary'}
                    label={
                      value === 'light' ? t('profile.appearanceLight') : t('profile.appearanceDark')
                    }
                    onPress={() => {
                      setScheme(value);
                    }}
                    style={styles.grow}
                  />
                ))}
              </View>
            </Section>
            <Brand />
            <Typography />
            <Buttons />
            <Progress />
            <Tiles />
            <Stages />
            <Inputs />
            <Path />
            <Celebration />
            <Symbols />
            <Feedback />
            <Entries />
            <Lists />
            <Sheet />
            <Piano />
            <Section title={t('gallery.contextQuestion')}>
              <ContextQuestion
                item={generateContext(
                  { topics: ['accidental-scope'] },
                  createRng('gallery-context'),
                )}
              />
            </Section>
            <Scale />
            <Section title={t('gallery.grandStaff')}>
              <GrandStaffView score={GRAND_EXAMPLE} color={COLORS[scheme].text} />
            </Section>
            <Section title={t('gallery.keyboardExample')}>
              <PlayingExample source={KEYBOARD_EXAMPLE} />
              <Card>
                <KeyboardExample
                  score={REGISTER_EXAMPLE}
                  range={{ first: 60, last: 84 }}
                  showOctaves
                />
              </Card>
            </Section>
            <Section title={t('gallery.pulseExample')}>
              {[2, 3, 4].map((count) => (
                <PlayingExample
                  key={count}
                  source={{
                    score: `treble | ${String(count)}/4 | ${Array.from({ length: count }, () => 'G4/4').join(' ')}`,
                    pulse: { bpm: 84 },
                  }}
                />
              ))}
            </Section>
            <Section title={t('gallery.durationSymbols')}>
              {(['noteValues', 'rests'] as const).flatMap((topic) =>
                (['symbol', 'measure-gap'] as const).map((presentation) => (
                  <Card key={`${topic}:${presentation}`}>
                    <DurationQuestion
                      item={generateKnowledge(
                        { topics: [topic], maxDots: 0, presentation },
                        createRng(20708),
                      )}
                    />
                  </Card>
                )),
              )}
            </Section>
            <Answers />
            <GalleryBlocks />
          </View>
        </ScrollView>
      </UiProvider>
    </>
  );
}

function Section({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="overline" tone="muted">
        {title}
      </AppText>
      {children}
    </View>
  );
}

function Typography() {
  const { t } = useTranslation();
  const samples: Readonly<Record<TextVariant, string>> = {
    hero: t('onboarding.claim'),
    display: t('gallery.sampleDisplay'),
    title1: t('gallery.title'),
    title2: t('gallery.sampleTitle'),
    title3: t('gallery.text'),
    body: t('gallery.sampleBody'),
    small: t('gallery.progressValue', { done: 6, total: 10 }),
    footnote: t('gallery.sampleMuted'),
    overline: t('gallery.buttons'),
  };
  return (
    <Section title={t('gallery.text')}>
      {VARIANTS.map((variant) => (
        <AppText key={variant} variant={variant}>
          {samples[variant]}
        </AppText>
      ))}
      <AppText tone="muted">{t('gallery.sampleMuted')}</AppText>
      <MusicText>{t('gallery.sampleAccidentals')}</MusicText>
    </Section>
  );
}

function Buttons() {
  const { t } = useTranslation();
  return (
    <Section title={t('gallery.buttons')}>
      <Button label={t('gallery.primary')} />
      <Button variant="secondary" icon="speaker" label={t('gallery.secondary')} />
      <Button variant="ghost" icon="headphones" label={t('gallery.ghost')} />
      <View style={styles.row}>
        <Button variant="success" label={t('gallery.success')} style={styles.grow} />
        <Button variant="danger" label={t('gallery.danger')} style={styles.grow} />
      </View>
      <Button disabled label={t('gallery.disabled')} />
      <StagePanel ribbon={{ fade: [0.2, 0.7] }} style={styles.stageButton}>
        <Button variant="hero" label={t('gallery.primary')} />
      </StagePanel>
    </Section>
  );
}

/** Notenbild mit Beschriftung je Note in der Sprache der App */
function Scale() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const locale = useLocale();
  const describeOptions = useMemo(() => engineLanguage(locale), [locale]);
  return (
    <Section title={t('learn.exampleScale')}>
      <Card testID="scale-example">
        <ScoreView
          score={SCALE_EXAMPLE}
          staffSpace={9}
          color={colors.text}
          layoutOptions={{ endBarline: 'final' }}
          describeOptions={describeOptions}
        />
      </Card>
    </Section>
  );
}

function Entries() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');
  const plan = period === 'monthly' ? PLAN_MONTHLY : PLAN_ANNUAL;
  return (
    <Section title={t('gallery.card')}>
      <EntryCard
        inviting
        icon="target"
        title={t('gallery.card')}
        text={t('gallery.cardText')}
        action={t('gallery.primary')}
        onPress={() => undefined}
      />
      <TopicTile
        icon="keyboard"
        title={t('gallery.tiles')}
        text={t('gallery.cardText')}
        onPress={() => undefined}
      />
      <Segments
        label={t('paywall.period')}
        options={(['monthly', 'annual'] as const).map((value) => ({
          value,
          label: t(`paywall.${value}`),
        }))}
        selected={period}
        onSelect={setPeriod}
      />
      <PlanCard
        highlighted
        icon="crown"
        title={t('billing.tier_premium')}
        features={[
          { text: t('paywall.course_premium'), included: true },
          { text: t('paywall.tutor_free'), included: false },
        ]}
      />
      <PlanKeys
        offers={PLAN_EXAMPLES}
        selected={plan.id}
        onSelect={(id) => {
          setPeriod(id === PLAN_ANNUAL.id ? 'annual' : 'monthly');
        }}
      />
      <PlanDock
        price={t(`billing.${period}`, { price: plan.price })}
        action={{
          label: t(period === 'monthly' ? 'billing.buyMonthly' : 'billing.buyAnnual', {
            tier: t('billing.tier_premium'),
          }),
          disabled: false,
          onPress: () => undefined,
        }}
        back={{ label: t('paywall.close'), onPress: () => undefined }}
      />
    </Section>
  );
}

function Progress() {
  const { t } = useTranslation();
  const [done, setDone] = useState(4);
  const total = 10;
  return (
    <Section title={t('gallery.progress')}>
      <ProgressBar
        value={done / total}
        label={t('gallery.progress')}
        valueText={t('gallery.progressValue', { done, total })}
      />
      <MelodyProgress
        steps={Array.from({ length: total }, (_, index) =>
          index >= done ? 'open' : index === 2 ? 'missed' : 'solved',
        )}
        current={done}
        label={t('gallery.progress')}
        valueText={t('gallery.progressValue', { done, total })}
      />
      <Button
        variant="secondary"
        size="medium"
        label={t('gallery.more')}
        onPress={() => {
          setDone((value) => (value >= total ? 0 : value + 1));
        }}
      />
    </Section>
  );
}

function Brand() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const [width, setWidth] = useState(0);
  return (
    <Section title={t('gallery.brand')}>
      <Logo label={t('onboarding.brand')} size={40} />
      <View
        style={[styles.stage, { backgroundColor: colors.hero }]}
        onLayout={(event) => {
          setWidth(event.nativeEvent.layout.width);
        }}
      >
        <StaffRibbon width={width} height={STAGE_HEIGHT} />
        <LogoMark size={72} color={colors.onHero} accent={colors.accent} />
      </View>
    </Section>
  );
}

function Tiles() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const goal = t('gallery.sampleGoal');
  return (
    <Section title={t('gallery.tiles')}>
      <View style={styles.row}>
        <StatTile
          icon="flame"
          tone="accent"
          value="12"
          label={t('gallery.sampleStreak')}
          style={styles.grow}
        />
        <StatTile icon="star" value="1.250" label={t('gallery.sampleXp')} style={styles.grow} />
      </View>
      <View style={[styles.row, styles.wrap]}>
        <Chip icon="clock" label={t('gallery.progressValue', { done: 6, total: 10 })} />
        <Chip tone="primary" icon="path" label={goal} />
        <Chip tone="accent" icon="flame" label={t('gallery.sampleStreak')} />
        <Chip tone="success" icon="check" label={t('gallery.success')} />
        <Chip tone="hero" icon="crown" label={t('gallery.brand')} />
      </View>
      <ProgressRing
        value={0.6}
        label={goal}
        valueText={t('gallery.progressValue', { done: 6, total: 10 })}
      >
        <Icon name="flame" color={colors.accentText} size={28} />
      </ProgressRing>
    </Section>
  );
}

/** Violette Bühnen: Einstieg, Pause und Höraufgabe. Auf einer Seite steht höchstens eine. */
function Stages() {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(false);
  return (
    <Section title={t('gallery.stages')}>
      <BannerStage
        wide={false}
        notes={[{ position: 2 }, { position: 4 }, { position: 6, accent: true }]}
        action={<Button variant="hero" label={t('gallery.success')} />}
      >
        <BannerTitle>{t('gallery.sampleTitle')}</BannerTitle>
        <AppText tone="onHeroMuted">{t('gallery.sampleMuted')}</AppText>
      </BannerStage>
      <LeagueStage wide={false} tier={3}>
        <BannerTitle>{t('leagues.level_mf')}</BannerTitle>
        <AppText tone="onHeroMuted">{t('leagues.place', { rank: 3, size: 21, xp: 240 })}</AppText>
      </LeagueStage>
      <LeagueLevels tier={3} />
      <RestStage
        title={t('flow.resumeTitle')}
        text={t('gallery.progressValue', { done: 4, total: 10 })}
        progress={0.4}
        action={<Button variant="hero" label={t('gallery.success')} />}
      />
      <ListenStage
        audio={{
          playing,
          heard: false,
          play: () => {
            setPlaying(true);
            return Promise.resolve();
          },
          stop: () => {
            setPlaying(false);
          },
        }}
      />
    </Section>
  );
}

const PHASES: readonly RhythmPhase[] = ['idle', 'count-in', 'recording', 'complete'];

/** Eingaben: Textfeld, Tasten in jedem Zustand, Rhythmustaste und die Leiste mit Hinweis */
function Inputs() {
  const { t } = useTranslation();
  const [phase, setPhase] = useState(0);
  const [rhythm] = useState(() =>
    generateExercise(
      { type: 'RHYTHM_TAP', params: { level: 'quarters', meters: ['4/4'], tempos: [90] } },
      createRng('gallery-rhythm'),
    ),
  );
  const next = () => {
    setPhase((value) => (value + 1) % PHASES.length);
  };
  return (
    <Section title={t('gallery.inputs')}>
      <TextField label={t('gallery.sampleGoal')} hint={t('gallery.sampleMuted')} />
      <View style={styles.row}>
        {(['open', 'selected', 'correct', 'wrong'] as const).map((state, index, all) => (
          <InputKey key={state} state={state} role="button" style={styles.grow}>
            {(look) => (
              <AppText variant="small" style={{ color: look.text }}>
                {t('gallery.progressValue', { done: index + 1, total: all.length })}
              </AppText>
            )}
          </InputKey>
        ))}
      </View>
      {rhythm.type === 'RHYTHM_TAP' ? (
        <RhythmPad
          item={rhythm}
          phase={PHASES[phase] ?? 'idle'}
          beat={1}
          taps={[]}
          startLabel={t('gallery.primary')}
          hint={t('gallery.sampleMuted')}
          onStart={next}
          onTap={next}
        />
      ) : null}
      <CheckDock
        hint={t('gallery.correctMessage')}
        nextHint={{ label: t('gallery.ghost'), disabled: false, onPress: () => undefined }}
        disabled={false}
        onCheck={() => undefined}
      />
    </Section>
  );
}

function Path() {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState<readonly string[]>(PATH_EXAMPLE.map((unit) => unit.id));
  return (
    <Section title={t('path.title')}>
      <PathUnits
        units={PATH_EXAMPLE}
        expanded={expanded}
        next={currentStep(PATH_EXAMPLE)}
        onToggle={(id) => {
          setExpanded(
            expanded.includes(id) ? expanded.filter((unit) => unit !== id) : [...expanded, id],
          );
        }}
      />
    </Section>
  );
}

function Celebration() {
  const { t } = useTranslation();
  const [round, setRound] = useState(0);
  const [width, setWidth] = useState(0);
  const title = useRef<ViewInstance>(null);
  return (
    <Section title={t('gallery.celebrate')}>
      <View
        style={styles.celebration}
        onLayout={(event) => {
          setWidth(event.nativeEvent.layout.width);
        }}
      >
        {round > 0 ? (
          <Confetti key={round} width={width} height={styles.celebration.height} />
        ) : null}
        <Button
          size="medium"
          label={t('gallery.celebrate')}
          onPress={() => {
            setRound((value) => value + 1);
          }}
        />
      </View>
      <ResultStage
        key={`result-${String(round)}`}
        title={t('gallery.sampleDisplay')}
        titleRef={title}
        score={{ correct: 9, total: 10 }}
        summary={t('gallery.progressValue', { done: 9, total: 10 })}
        chips={[{ icon: 'flame', label: t('gallery.sampleStreak') }]}
        celebrate={round > 0}
      />
    </Section>
  );
}

function Symbols() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <Section title={t('gallery.symbols')}>
      <Card style={[styles.row, styles.wrap]}>
        {ICON_NAMES.map((name) => (
          <Icon key={name} name={name} color={colors.text} size={32} />
        ))}
      </Card>
    </Section>
  );
}

function Feedback() {
  const { t } = useTranslation();
  const [round, setRound] = useState(0);
  return (
    <Section title={t('gallery.feedback')}>
      <FeedbackBanner
        key={`correct-${String(round)}`}
        kind="correct"
        title={t('practice.correctTitle')}
        message={t('gallery.correctMessage')}
        replayLabel={t('gallery.replay')}
        onReplay={() => undefined}
        style={styles.banner}
      >
        <Button
          variant="success"
          label={t('gallery.success')}
          onPress={() => {
            setRound((value) => value + 1);
          }}
          style={styles.grow}
        />
      </FeedbackBanner>
      <FeedbackBanner
        key={`wrong-${String(round)}`}
        kind="wrong"
        title={t('practice.wrongTitle')}
        message={t('gallery.wrongMessage')}
        style={styles.banner}
      >
        <Button variant="danger" label={t('gallery.danger')} style={styles.grow} />
      </FeedbackBanner>
      <FeedbackBanner
        kind="shown"
        title={t('gallery.sampleTitle')}
        message={t('gallery.correctMessage')}
        style={styles.banner}
      />
    </Section>
  );
}

function Lists() {
  const { t } = useTranslation();
  const [vibration, setVibration] = useState(true);
  const [motion, setMotion] = useState(false);
  const [standalone, setStandalone] = useState(true);
  return (
    <Section title={t('gallery.list')}>
      <ListGroup>
        <ListItem
          icon="globe"
          label={t('profile.language')}
          value={LOCALE_NAMES.de}
          onPress={() => undefined}
        />
        <ListItem
          icon="vibration"
          label={t('profile.haptics')}
          toggle={{ value: vibration, onValueChange: setVibration }}
        />
        <ListItem
          icon="motion"
          label={t('profile.reduceMotion')}
          toggle={{ value: motion, onValueChange: setMotion }}
          last
        />
      </ListGroup>
      <Toggle value={standalone} onValueChange={setStandalone} label={t('gallery.list')} />
    </Section>
  );
}

function Piano() {
  const { t } = useTranslation();
  const play = useFreePlay();
  const pitch = play.notes[play.shown];
  return (
    <Section title={t('piano.title')}>
      <FreePlayStage play={play} />
      <PianoKeyboard onPitch={play.press} highlights={pitch ? [{ pitch, kind: 'now' }] : []} />
    </Section>
  );
}

function Answers() {
  const { t } = useTranslation();
  const [item] = useState(() => generateNote({}, createRng('gallery-answers')));
  const [answer, setAnswer] = useState<string | null>(null);
  const [result, setResult] = useState<Evaluation>();
  return (
    <Section title={t('exercise.answers')}>
      <ExerciseChoices
        item={item}
        answer={answer}
        {...(result ? { result } : {})}
        onSelect={setAnswer}
      />
      <Button
        size="medium"
        label={result ? t('exercise.restart') : t('practice.check')}
        disabled={answer === null}
        onPress={() => {
          if (result) {
            setAnswer(null);
            setResult(undefined);
          } else if (answer !== null) setResult(evaluateExercise(item, answer));
        }}
      />
    </Section>
  );
}

function Sheet() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Section title={t('gallery.sheet')}>
      <Button
        variant="secondary"
        label={t('gallery.openSheet')}
        onPress={() => {
          setOpen(true);
        }}
      />
      <BottomSheet
        visible={open}
        onClose={() => {
          setOpen(false);
        }}
        title={t('gallery.sheetTitle')}
        closeLabel={t('common.close')}
      >
        <AppText>{t('gallery.sheetText')}</AppText>
        <Button
          label={t('gallery.success')}
          onPress={() => {
            setOpen(false);
          }}
        />
      </BottomSheet>
    </Section>
  );
}

function PlayingExample({ source }: { readonly source: ExampleSource }) {
  return (
    <Card style={styles.section}>
      <ExampleMedia example={useExample(source)} caption="" />
    </Card>
  );
}

const STAGE_HEIGHT = 160;
const styles = StyleSheet.create({
  stage: {
    height: STAGE_HEIGHT,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageButton: { borderRadius: RADIUS.card, padding: SPACE.xl },
  celebration: { height: 260, justifyContent: 'flex-end' },
  wrap: { flexWrap: 'wrap' },
  container: { padding: LAYOUT.screenPadding, paddingBottom: SPACE.xxxl },
  content: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    alignSelf: 'center',
    gap: SPACE.xl,
  },
  section: { gap: SPACE.m },
  row: { flexDirection: 'row', gap: SPACE.m },
  grow: { flex: 1 },
  banner: { borderRadius: RADIUS.card },
});

export default releaseRoute('diagnostics', GalleryScreen);
