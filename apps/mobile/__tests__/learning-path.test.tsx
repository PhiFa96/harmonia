import { fireEvent, renderRouter, screen, within, waitFor } from 'expo-router/testing-library';
import { catalogue } from '@harmonia/content/authoring';
import { learningPath, lessonPlan } from '@harmonia/content';
import { useLearningState } from '@/state/learning';
import { useAuthState } from '@/auth';
import { useSettings } from '@/state/settings';
import { i18n } from '@/i18n';
import type { ParseKeys } from 'i18next';
const title = (key: string): string => {
  if (!i18n.exists(key)) throw new Error('Übersetzung fehlt');
  return i18n.t(key as ParseKeys);
};
function fresh() {
  useLearningState.setState({
    phase: 'ready',
    scope: 'guest',
    path: learningPath(catalogue, []),
    expanded: [],
    areaId: null,
    level: null,
    memory: false,
    sync: 'guest',
    rows: [],
    outdated: 0,
  });
}
beforeEach(() => {
  useAuthState.setState({ ready: true, session: null, error: false });
  useSettings.setState({ locale: 'de' });
  fresh();
});
describe('Lernpfad und gesicherte Lektionszugänge', () => {
  it.each(['de', 'en-US', 'en-GB'] as const)(
    '%s: verweist alle Chorstimmen auf Vorzeichenlesen und öffnet die eigene Einführung',
    async (locale) => {
      useSettings.setState({ locale });
      const progress = catalogue.lessons
        .filter((lesson) => !['aural.l4.choir', 'scales.l2.key-reading'].includes(lesson.unitId))
        .map((lesson) => ({
          lessonId: lesson.id,
          contentVersion: lesson.contentVersion,
          passed: true,
          eligibleCorrect: 10,
          total: 10,
        }));
      useLearningState.setState({
        path: learningPath(catalogue, progress),
        areaId: 'area.aural',
        level: 4,
        expanded: ['aural.l4.choir'],
        memory: true,
      });
      await renderRouter('./src/app', { initialUrl: '/' });
      const prerequisite = catalogue.units.find((unit) => unit.id === 'scales.l2.key-reading');
      if (!prerequisite) throw Error('Missing key reading unit');
      const label = i18n.t('path.prerequisite', { title: title(prerequisite.titleKey) });
      for (const voice of ['soprano', 'alto', 'tenor', 'bass']) {
        const row = within(screen.getByTestId(`path-lesson-aural.l4.choir.${voice}.lesson`));
        expect(
          row.getByRole('button', {
            name: i18n.t('lesson.openNamed', { title: title(`content.choir.${voice}`) }),
          }),
        ).toBeDisabled();
        expect(row.getByRole('button', { name: label })).toBeTruthy();
      }
      await fireEvent.press(
        within(screen.getByTestId('path-lesson-aural.l4.choir.soprano.lesson')).getByRole(
          'button',
          { name: label },
        ),
      );
      expect(useLearningState.getState()).toMatchObject({ areaId: 'area.scales', level: 2 });
      expect(useLearningState.getState().expanded).toContain(prerequisite.id);
      await fireEvent.press(
        screen.getByRole('button', {
          name: i18n.t('lesson.openNamed', {
            title: title('content.signatureReading.lessonTitle'),
          }),
        }),
      );
      expect(screen.getByTestId('lesson-example-scroll')).toBeTruthy();
      await fireEvent.press(screen.getByText(i18n.t('lesson.introNext')));
      await fireEvent.press(screen.getByText(i18n.t('lesson.introNext')));
      const plan = lessonPlan(catalogue, 'scales.l2.key-reading.lesson');
      if (!plan) throw Error('Missing key reading plan');
      expect(plan.newCount).toBe(10);
      await fireEvent.press(
        screen.getByText(i18n.t('lesson.start', { count: plan.exercises.length })),
      );
      await waitFor(() => {
        expect(screen.getAllByTestId(/^answer-tonality:major:/)).toHaveLength(4);
      });
      expect(screen.queryByTestId('choir-trainer')).toBeNull();
    },
  );
  it('ein direkter Sopran-Link umgeht fehlendes Vorzeichenlesen nicht', async () => {
    const progress = catalogue.lessons
      .filter((lesson) => !['aural.l4.choir', 'scales.l2.key-reading'].includes(lesson.unitId))
      .map((lesson) => ({
        lessonId: lesson.id,
        contentVersion: lesson.contentVersion,
        passed: true,
        eligibleCorrect: 10,
        total: 10,
      }));
    useLearningState.setState({ path: learningPath(catalogue, progress) });
    await renderRouter('./src/app', { initialUrl: '/lesson?id=aural.l4.choir.soprano.lesson' });
    expect(screen.getByRole('alert')).toHaveTextContent(i18n.t('path.independentLessonLocked'));
    expect(screen.queryByTestId('lesson-example-scroll')).toBeNull();
  });
  it('zeigt Status, die verbindliche Regel und gesperrte weitere Lektionen', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.getByText('Dein Lernpfad')).toBeTruthy();
    expect(screen.getByText(/mindestens 80 % richtige Erstversuchsantworten/)).toBeTruthy();
    const unit = useLearningState
      .getState()
      .path.find((u) => u.status === 'open' && u.lessons.length > 1);
    if (!unit) throw new Error('Einheit fehlt');
    const card = within(screen.getByTestId(`lesson-group-${unit.id}`));
    await fireEvent.press(
      card.getByRole('button', { name: `Lektionen in ${title(unit.titleKey)} anzeigen` }),
    );
    const first = unit.lessons[0],
      second = unit.lessons[1];
    if (!first || !second) throw new Error('Lektion fehlt');
    expect(card.getByRole('button', { name: `${title(first.titleKey)} öffnen` })).toBeEnabled();
    expect(card.getByRole('button', { name: `${title(second.titleKey)} öffnen` })).toBeDisabled();
  });
  it('ein direkter Link umgeht die Freischaltung nicht', async () => {
    const locked = useLearningState
      .getState()
      .path.flatMap((u) => u.lessons)
      .find((l) => l.status === 'locked');
    if (!locked) throw new Error('Lektion fehlt');
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${locked.id}` });
    expect(screen.getByText(/Diese Lektion ist noch gesperrt/)).toBeTruthy();
    expect(screen.queryByText(/^Aufgabe 1 von/)).toBeNull();
  });
  it('Kontowechsel und Ladephase zeigen keine fremde oder noch ungeprüfte Lektion', async () => {
    useLearningState.setState({ scope: 'another-account' });
    await renderRouter('./src/app', { initialUrl: '/lesson' });
    expect(screen.getByText('Lernpfad wird geladen …')).toBeTruthy();
    expect(screen.queryByText(/^Einführung 1 von/)).toBeNull();
  });
  it('getestete Einheiten sind ohne Abschlussgutschrift freiwillig erreichbar', async () => {
    useLearningState.setState({
      path: learningPath(
        catalogue,
        [],
        catalogue.units.map((u) => u.id),
      ),
    });
    const lesson = catalogue.lessons.find((l) => l.id.startsWith('notation.l2'));
    if (!lesson) throw new Error('Lektion fehlt');
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${lesson.id}` });
    expect(screen.queryByText(/Diese Lektion ist noch gesperrt/)).toBeNull();
    expect(screen.getByText(/^Einführung 1 von/)).toBeTruthy();
  });
  it('wechselt Bereiche und Stufen und erhält die Auswahl im Zustand', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByTestId('path-area-area.rhythm'));
    expect(useLearningState.getState().areaId).toBe('area.rhythm');
    expect(screen.queryByTestId('lesson-group-notation.l1.staff')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Stufe 2' }));
    expect(useLearningState.getState().level).toBe(2);
    await fireEvent.press(screen.getByTestId('path-area-all'));
    expect(useLearningState.getState().level).toBeNull();
  });
  it('zeigt die internen Stufe-3-Einheiten und ihre gesperrten Lektionen', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Stufe 3' }));
    expect(useLearningState.getState().level).toBe(3);
    const unit = within(screen.getByTestId('lesson-group-scales.l3.modes'));
    expect(unit.getByText('Modale Tonleitern')).toBeTruthy();
    await fireEvent.press(
      unit.getByRole('button', { name: 'Lektionen in Modale Tonleitern anzeigen' }),
    );
    expect(unit.getByRole('button', { name: 'Ionisch und Äolisch öffnen' })).toBeDisabled();
    await fireEvent.press(screen.getByTestId('path-area-area.jazzpop'));
    expect(screen.getByTestId('lesson-group-jazzpop.l3.harmony')).toBeTruthy();
  });
  it('zeigt die internen Stufe-4-Einheiten nur als gesperrte Entwürfe', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Stufe 4' }));
    expect(useLearningState.getState().level).toBe(4);
    const unit = within(screen.getByTestId('lesson-group-satz.l4.voice-leading'));
    expect(unit.getByText('Vierstimmiger Satz')).toBeTruthy();
    await fireEvent.press(
      unit.getByRole('button', { name: 'Lektionen in Vierstimmiger Satz anzeigen' }),
    );
    expect(unit.getByRole('button', { name: 'Gemeinsame Töne und Leitton öffnen' })).toBeDisabled();
  });
  it('bietet bei Speicherfehler Wiederholung oder ausdrücklich temporäres Lernen', async () => {
    useLearningState.setState({ phase: 'error' });
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.getByText(/Der Lernpfad konnte nicht geladen werden/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Nur für diese Sitzung starten' }));
    expect(useLearningState.getState().memory).toBe(true);
    expect(
      screen.getAllByText(/Nach dem Schließen sind sie nicht gespeichert/).length,
    ).toBeGreaterThan(0);
  });
  it('verwendet englische Texte für Status und Bestehensregel', async () => {
    useSettings.setState({ locale: 'en-US' });
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.getByText('Your learning path')).toBeTruthy();
    expect(screen.getByText(/at least 80% correct first-attempt answers/)).toBeTruthy();
  });
  it.each(['de', 'en-US', 'en-GB'] as const)(
    '%s: öffnet Bass direkt ohne bestandene andere Chorstimmen',
    async (locale) => {
      useSettings.setState({ locale });
      const progress = catalogue.lessons
        .filter((lesson) => lesson.unitId !== 'aural.l4.choir')
        .map((lesson) => ({
          lessonId: lesson.id,
          contentVersion: lesson.contentVersion,
          passed: true,
          eligibleCorrect: 10,
          total: 10,
        }));
      useLearningState.setState({
        path: learningPath(catalogue, progress),
        level: 4,
        areaId: 'area.aural',
        expanded: ['aural.l4.choir'],
        memory: true,
      });
      await renderRouter('./src/app', { initialUrl: '/' });
      expect(screen.getByText(i18n.t('path.independentLessons'))).toBeTruthy();
      for (const voice of ['soprano', 'alto', 'tenor', 'bass']) {
        const row = within(screen.getByTestId(`path-lesson-aural.l4.choir.${voice}.lesson`));
        expect(
          row.getByRole('button', {
            name: i18n.t('lesson.openNamed', {
              title: title(`content.choir.${voice}`),
            }),
          }),
        ).toBeEnabled();
      }
      await fireEvent.press(
        within(screen.getByTestId('path-lesson-aural.l4.choir.bass.lesson')).getByRole('button', {
          name: i18n.t('lesson.openNamed', { title: title('content.choir.bass') }),
        }),
      );
      expect(screen.getByTestId('lesson-example-scroll')).toBeTruthy();
      expect(screen.getByText(i18n.t('path.choirRule', { percent: 80 }))).toBeTruthy();
      expect(screen.queryByText(i18n.t('path.independentLessonLocked'))).toBeNull();
    },
  );
  it('zeigt fehlendes Basslesen nur bei Tenor und Bass und verlinkt die richtige Grundlage', async () => {
    const progress = catalogue.lessons
      .filter(
        (lesson) => !['aural.l4.choir', 'notation.l2.clefs-registers'].includes(lesson.unitId),
      )
      .map((lesson) => ({
        lessonId: lesson.id,
        contentVersion: lesson.contentVersion,
        passed: true,
        eligibleCorrect: 10,
        total: 10,
      }));
    useLearningState.setState({
      path: learningPath(catalogue, progress),
      level: 4,
      areaId: 'area.aural',
      expanded: ['aural.l4.choir'],
    });
    await renderRouter('./src/app', { initialUrl: '/' });
    const soprano = within(screen.getByTestId('path-lesson-aural.l4.choir.soprano.lesson'));
    const bass = within(screen.getByTestId('path-lesson-aural.l4.choir.bass.lesson'));
    expect(
      soprano.getByRole('button', {
        name: i18n.t('lesson.openNamed', { title: title('content.choir.soprano') }),
      }),
    ).toBeEnabled();
    expect(
      bass.getByRole('button', {
        name: i18n.t('lesson.openNamed', { title: title('content.choir.bass') }),
      }),
    ).toBeDisabled();
    const prerequisite = catalogue.units.find((unit) => unit.id === 'notation.l2.clefs-registers');
    if (!prerequisite) throw Error('Missing bass reading unit');
    const label = i18n.t('path.prerequisite', { title: title(prerequisite.titleKey) });
    expect(soprano.queryByRole('button', { name: label })).toBeNull();
    await fireEvent.press(bass.getByRole('button', { name: label }));
    expect(useLearningState.getState().areaId).toBe('area.notation');
    expect(useLearningState.getState().level).toBe(2);
    expect(useLearningState.getState().expanded).toContain(prerequisite.id);
  });
  it('erklärt beim direkten gesperrten Chor-Link die eigenen Voraussetzungen', async () => {
    await renderRouter('./src/app', { initialUrl: '/lesson?id=aural.l4.choir.bass.lesson' });
    expect(screen.getByText(i18n.t('path.independentLessonLocked'))).toBeTruthy();
    expect(screen.queryByTestId('lesson-example-scroll')).toBeNull();
  });
});

it('zeigt bei zurückgestelltem Sync den Hinweis zur Gerätezeit an', async () => {
  useLearningState.setState({ sync: 'clock' });
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByText(/Uhrzeit dieses Geräts/)).toHaveProp('aria-live', 'polite');
});

describe('Seite einer Lektion, die sich gerade nicht öffnen lässt', () => {
  it('nennt eine gesperrte Lektion beim Namen und führt zurück zum Lernen', async () => {
    const [, second] = catalogue.lessons.filter((lesson) => lesson.unitId === 'notation.l1.staff');
    if (!second) throw Error('Missing second staff lesson');
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${second.id}` });
    expect(screen.getByRole('heading', { name: title(second.titleKey) })).toBeTruthy();
    expect(screen.getByRole('alert')).toHaveTextContent(i18n.t('path.lessonLocked'));
    await fireEvent.press(screen.getByRole('button', { name: i18n.t('lesson.home') }));
    expect(screen).toHavePathname('/');
  });
  it.each([
    ['gibt-es-nicht', 'lesson.missing', 'learn.unavailable', 'lesson.home', '/'],
    ['practice.review', 'review.emptyTitle', 'review.empty', 'review.back', '/review'],
    [
      'practice.weakness',
      'adaptive.weaknessTitle',
      'adaptive.weaknessEmpty',
      'adaptive.returnPractice',
      '/practice',
    ],
  ] as const)('%s: sagt, woran es liegt und wohin es geht', async (id, heading, text, back, to) => {
    await renderRouter('./src/app', { initialUrl: `/lesson?id=${id}` });
    expect(screen.getByRole('heading', { name: i18n.t(heading) })).toBeTruthy();
    expect(screen.getByText(i18n.t(text))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: i18n.t(back) }));
    expect(screen).toHavePathname(to);
  });
  it('zeigt beim Laden keinen falschen Hinweis', async () => {
    useLearningState.setState({ phase: 'loading' });
    await renderRouter('./src/app', { initialUrl: '/lesson?id=practice.review' });
    expect(screen.getByText(i18n.t('path.loading'))).toBeTruthy();
    expect(screen.queryByText(i18n.t('review.empty'))).toBeNull();
  });
});
