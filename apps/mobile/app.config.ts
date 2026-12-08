// Expo-Konfiguration mit drei Umgebungen über APP_VARIANT: development (Standard), preview, production.
// Die Bundle-IDs sind Platzhalter, bis Name und Domain feststehen (F16); vor dem ersten Store-Build festlegen.

import {
  buildReleaseScope,
  microphoneExercise,
  releaseFeature,
  releaseManifest,
} from '../../packages/content/src/release-scope.ts';
import type { ConfigContext, ExpoConfig } from 'expo/config';
import type { ContentCatalogue } from '../../packages/content/src/catalogue-schema.ts';
import { configuredAuth } from './src/auth/config.ts';
import { configuredInviteOrigin } from './src/social/invite-link.ts';
import { billingConfig } from './src/billing/config.ts';

import readiness from './legal-readiness.json' with { type: 'json' };
import published from '../../packages/content/src/published.json' with { type: 'json' };
import { legalReleaseMissing } from './src/legal/readiness.ts';
import { legalConfig } from './src/legal/config.ts';

type Variant = 'development' | 'preview' | 'production';

const VARIANTS: Readonly<Record<Variant, { name: string; id: string }>> = {
  development: { name: 'Harmonia (Dev)', id: 'app.harmonia.mobile.dev' },
  preview: { name: 'Harmonia (Vorschau)', id: 'app.harmonia.mobile.preview' },
  production: { name: 'Harmonia', id: 'app.harmonia.mobile' },
};

function currentVariant(): Variant {
  // process.env ist im React-Native-Umfeld als `any` deklariert, deshalb ausdrücklich prüfen.
  const raw: unknown = process.env['APP_VARIANT'];
  const value = typeof raw === 'string' && raw !== '' ? raw : 'development';
  if (value === 'development' || value === 'preview' || value === 'production') {
    return value;
  }
  throw new Error(`Unbekannte APP_VARIANT: ${value} (erlaubt: development, preview, production)`);
}

export default ({ config }: ConfigContext): ExpoConfig => {
  // Vor Metro abbrechen, damit ein versehentlich eingetragener Service-Schlüssel nie in ein Bundle gelangt.
  configuredAuth();
  billingConfig();
  legalConfig();
  if (
    process.env.EXPO_PUBLIC_LEGAL_RELEASE_APPROVED === 'true' &&
    legalReleaseMissing(readiness).length
  )
    throw new Error('Legal release evidence is incomplete');
  const variant = currentVariant();
  if (process.env['EAS_BUILD_PROFILE'] === 'beta' && variant !== 'production')
    throw new Error('Beta-Builds verwenden ausschließlich den freigegebenen Produktionskatalog.');
  const releaseScope = buildReleaseScope(process.env['RELEASE_SCOPE'], variant === 'production');
  const microphone = releaseFeature(releaseScope, 'microphone');
  if (releaseScope === 'kern-v1' && variant !== 'production')
    throw new Error('kern-v1 verwendet den Produktionskatalog');
  const content: Pick<ContentCatalogue, 'levels' | 'exerciseSets'> = published;
  if (
    variant === 'production' &&
    (content.levels.some(({ number }) => number > releaseManifest(releaseScope).maximumLevel) ||
      (!microphone &&
        content.exerciseSets.some(({ exercises }) =>
          exercises.some(({ spec }) => microphoneExercise(spec.type)),
        )))
  )
    throw new Error('Öffentlicher Katalog überschreitet den Release-Umfang');
  const remotePush = releaseFeature(releaseScope, 'remotePush');
  const inviteOrigin = releaseFeature(releaseScope, 'friends')
    ? configuredInviteOrigin()
    : undefined;
  const inviteHost = inviteOrigin ? new URL(inviteOrigin).hostname : undefined;
  const { name, id } = VARIANTS[variant];
  // Öffentliche Projekt-ID, keine Zugangsdaten. Ohne Bindung bleiben OTA-Updates deaktiviert.
  const rawProjectId: unknown = process.env['EAS_PROJECT_ID'];
  const projectId =
    typeof rawProjectId === 'string' && rawProjectId !== '' ? rawProjectId : undefined;
  if (
    projectId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId)
  ) {
    throw new Error('EAS_PROJECT_ID muss eine gültige UUID sein.');
  }
  return {
    ...config,
    name,
    slug: 'harmonia',
    scheme: 'harmonia',
    version: '0.1.0',
    runtimeVersion: { policy: 'appVersion' },
    updates: {
      enabled: projectId !== undefined,
      ...(projectId ? { url: `https://u.expo.dev/${projectId}` } : {}),
    },
    orientation: 'default',
    userInterfaceStyle: 'automatic',
    ios: {
      bundleIdentifier: id,
      supportsTablet: true,
      infoPlist: { ...config.ios?.infoPlist, CFBundleAllowMixedLocalizations: true },
      ...(inviteHost
        ? {
            associatedDomains: [...(config.ios?.associatedDomains ?? []), 'applinks:' + inviteHost],
          }
        : {}),
    },
    android: {
      package: id,
      blockedPermissions: [
        ...(config.android?.blockedPermissions ?? []),
        ...(!microphone ? ['android.permission.RECORD_AUDIO'] : []),
        ...(!remotePush ? ['com.google.android.c2dm.permission.RECEIVE'] : []),
      ],
      ...(inviteHost
        ? {
            intentFilters: [
              ...(config.android?.intentFilters ?? []),
              {
                action: 'VIEW',
                autoVerify: true,
                category: ['BROWSABLE', 'DEFAULT'],
                data: [{ scheme: 'https', host: inviteHost, path: '/friends' }],
              },
            ],
          }
        : {}),
    },
    ...(microphone ? { locales: { de: './locales/de.json', en: './locales/en.json' } } : {}),
    web: { output: 'single', bundler: 'metro' },
    plugins: [
      // Die automatische Routenübersicht /_sitemap gehört nicht in die ausgelieferte App.
      ['expo-router', { sitemap: false }],
      'expo-localization',
      'expo-sqlite',
      'expo-secure-store',
      [
        'expo-notifications',
        {
          defaultChannel: 'learning',
          enableRemoteNotifications: remotePush,
          enableBackgroundRemoteNotifications: false,
        },
      ],
      [
        'react-native-audio-api',
        {
          // Klang nur im Vordergrund: kein Hintergrund-Audio (iOS) und kein Vordergrunddienst (Android).
          // Beides bräuchte eine Begründung im App-Review und eine Benachrichtigung auf Android.
          iosBackgroundMode: false,
          androidForegroundService: false,
          androidPermissions: microphone ? ['android.permission.RECORD_AUDIO'] : [],
          iosMicrophonePermission: microphone
            ? 'Harmonia uses the microphone only while you tune a note. Audio stays on this device and is not saved or uploaded.'
            : false,
        },
      ],
    ],
    extra: { variant, releaseScope, ...(projectId ? { eas: { projectId } } : {}) },
  };
};
