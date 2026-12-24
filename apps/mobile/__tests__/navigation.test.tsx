import type { Locale } from 'expo-localization';
import { getLocales } from 'expo-localization';
import { act, fireEvent, renderRouter, screen, within } from 'expo-router/testing-library';

import { deviceLocale, i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

jest.mock('expo-localization', () => ({
  getLocales: jest.fn(() => [{ languageCode: 'de', regionCode: 'DE' }]),
}));

/** Bevorzugte Sprache des Geräts setzen und die App-Sprache neu bestimmen. */
function setDevice(languageCode: string, regionCode: string): void {
  jest.mocked(getLocales).mockReturnValue([{ languageCode, regionCode } as Locale]);
  void i18n.changeLanguage(deviceLocale());
}

beforeEach(() => {
  useSettings.setState({ locale: null });
  setDevice('de', 'DE');
});

describe('Grundnavigation', () => {
  it('zeigt die drei Tabs in der Gerätesprache', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getAllByText('Lernen').length).toBeGreaterThan(0);
    expect(screen.getByText('Üben')).toBeTruthy();
    expect(screen.getByText('Profil')).toBeTruthy();
  });

  it('wechselt zu Profil und schaltet die Sprache zur Laufzeit um', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/profile' });
    expect(router.getPathname()).toBe('/profile');
    // Sprache wählt man in einem Blatt von unten; die Zeile nennt den aktuellen Wert
    await fireEvent.press(screen.getByRole('button', { name: 'Sprache, Wie das Gerät' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'English (US)' }));
    expect(screen.getAllByText('Profile').length).toBeGreaterThan(0);
    expect(screen.getByText('Learn')).toBeTruthy();
    expect(screen.getByText('Licenses')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Language, English (US)' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'English (UK)' }));
    expect(screen.getByText('Licences')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Language, English (UK)' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Same as device' }));
    expect(screen.getByText('Lizenzen')).toBeTruthy();
  });

  it('nennt die Lizenz des Notenfonts', async () => {
    await renderRouter('./src/app', { initialUrl: '/profile' });
    await act(async () => {
      await Promise.resolve();
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Lizenzen' }));
    expect(screen.getByText(/^Notenfont Bravura.*SIL Open Font License 1\.1/)).toBeTruthy();
  });
});

describe('Englisch: US- und UK-Begriffe', () => {
  it('Gerät in Australien: britische Begriffe in Text und Notenbild', async () => {
    setDevice('en', 'AU');
    await renderRouter('./src/app', { initialUrl: '/gallery' });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByText('Example: C major scale in crotchets')).toBeTruthy();
    expect(
      within(screen.getByTestId('scale-example')).getByLabelText('Crotchet, C 4'),
    ).toBeTruthy();
  });

  it('Gerät in den USA: amerikanische Begriffe', async () => {
    setDevice('en', 'US');
    await renderRouter('./src/app', { initialUrl: '/gallery' });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByText('Example: C major scale in quarter notes')).toBeTruthy();
    expect(
      within(screen.getByTestId('scale-example')).getByLabelText('Quarter note, C 4'),
    ).toBeTruthy();
  });
});

describe('Notenbild', () => {
  it('jede Note ist für Screenreader beschriftet (Deutsch)', async () => {
    await renderRouter('./src/app', { initialUrl: '/gallery' });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByText('Beispiel: C-Dur-Tonleiter in Viertelnoten')).toBeTruthy();
    expect(
      within(screen.getByTestId('scale-example')).getByLabelText('Viertelnote, eingestrichenes c'),
    ).toBeTruthy();
    expect(
      within(screen.getByTestId('scale-example')).getByLabelText('Viertelnote, zweigestrichenes c'),
    ).toBeTruthy();
    expect(within(screen.getByTestId('scale-example')).getAllByRole('img')).toHaveLength(8);
  });

  it('Beschriftung folgt der gewählten Sprache', async () => {
    useSettings.setState({ locale: 'en-US' });
    await renderRouter('./src/app', { initialUrl: '/gallery' });
    await act(async () => {
      await Promise.resolve();
    });
    expect(
      within(screen.getByTestId('scale-example')).getByLabelText('Quarter note, C 4'),
    ).toBeTruthy();
  });
});
