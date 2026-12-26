// Expo-Konfiguration mit drei Umgebungen über APP_VARIANT: development (Standard), preview, production.
// Store-Builds beziehen native App-IDs aus der öffentlichen Betreiberbindung.

import {
  buildReleaseScope,
  microphoneExercise,
  releaseFeature,
  releaseManifest,
} from '../../packages/content/src/release-scope.ts';
import { COLORS } from '../../packages/ui/src/tokens.ts';
import type { ConfigContext, ExpoConfig } from 'expo/config';
import { configuredAuth } from './src/auth/config.ts';
import { configuredInviteOrigin } from './src/social/invite-link.ts';
import { billingConfig } from './src/billing/config.ts';

import readiness from './legal-readiness.json' with { type: 'json' };
import published from '../../packages/content/src/published.json' with { type: 'json' };
import release from '../../tools/release/readiness.json' with { type: 'json' };
import beta from '../../tools/beta/readiness.json' with { type: 'json' };
import { legalReleaseMissing } from './src/legal/readiness.ts';
import { legalConfig } from './src/legal/config.ts';
import operatorFile from '../../config/betreiber.json' with { type: 'json' };
import { validateOperatorConfig, withOperator } from './src/legal/operator.ts';

type Variant = 'development' | 'preview' | 'production';

// App-Name aus den zentralen Betreiberangaben (config/betreiber.json).
const operator = validateOperatorConfig(operatorFile);
const APP_NAME = operator.brand.appName;
const NAMES: Readonly<Record<Variant, string>> = {
  development: `${APP_NAME} (Dev)`,
  preview: `${APP_NAME} (Vorschau)`,
  production: APP_NAME,
};

const INTERNAL_APP_IDS = {
  development: 'app.harmonia.mobile.dev',
  preview: 'app.harmonia.mobile.preview',
};

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;
const applicationId = /^[A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z][A-Za-z0-9]*){2,}$/u;

function configurationBinding(value: unknown, pattern: RegExp, message: string): string | null {
  if (value === null) return null;
  if (typeof value !== 'string' || !pattern.test(value)) throw new Error(message);
  return value;
}

function storeApplicationIds(bindings: {
  productionEasProjectId: unknown;
  nativeApplicationIds?: { ios?: unknown; android?: unknown };
}) {
  return {
    ios: configurationBinding(
      bindings.nativeApplicationIds?.ios ?? null,
      applicationId,
      'Ungültige iOS-App-ID in readiness.json',
    ),
    android: configurationBinding(
      bindings.nativeApplicationIds?.android ?? null,
      applicationId,
      'Ungültige Android-App-ID in readiness.json',
    ),
  };
}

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
    legalReleaseMissing(withOperator(readiness, operator), {
      tutor: process.env['RELEASE_SCOPE'] !== 'kern-v1',
    }).length
  )
    throw new Error('Legal release evidence is incomplete');
  const variant = currentVariant();
  const profile: unknown = process.env['EAS_BUILD_PROFILE'];
  const storeBuild = profile === 'production' || profile === 'beta';
  if (storeBuild && variant !== 'production')
    throw new Error('Store-Builds verwenden ausschließlich den freigegebenen Produktionskatalog.');
  const releaseScope = buildReleaseScope(process.env['RELEASE_SCOPE'], variant === 'production');
  const microphone = releaseFeature(releaseScope, 'microphone');
  if (releaseScope === 'kern-v1' && variant !== 'production')
    throw new Error('kern-v1 verwendet den Produktionskatalog');
  // Nur die hier geprüften Felder; die JSON-Typen kennen keine Literal-Status (seit ADR 0090 nicht mehr leer).
  const content: {
    readonly levels: readonly { readonly number: number }[];
    readonly exerciseSets: readonly {
      readonly exercises: readonly { readonly spec: { readonly type: string } }[];
    }[];
  } = published;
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
  const projectId = configurationBinding(
    profile === 'beta'
      ? beta.bindings.easProjectId
      : profile === 'production' || variant === 'production'
        ? release.productionEasProjectId
        : null,
    uuid,
    'Das öffentliche EAS-Projekt muss eine gültige UUID sein.',
  );
  const requested: unknown = process.env['EAS_PROJECT_ID'];
  if (storeBuild && requested && requested !== projectId)
    throw new Error('EAS_PROJECT_ID stimmt nicht mit der freigegebenen Projektbindung überein.');
  let ids: { ios?: string | null; android?: string | null } = {};
  if (storeBuild) {
    ids = storeApplicationIds(release);
    if (!projectId || !ids.ios || !ids.android)
      throw new Error('Store-Build benötigt Projektbindung und native App-IDs.');
  } else if (variant !== 'production') {
    ids = { ios: INTERNAL_APP_IDS[variant], android: INTERNAL_APP_IDS[variant] };
  }
  return {
    ...config,
    name: NAMES[variant],
    slug: 'harmonia',
    scheme: 'harmonia',
    version: '0.1.0',
    runtimeVersion: { policy: 'fingerprint' },
    updates: {
      enabled: projectId !== null,
      ...(projectId ? { url: `https://u.expo.dev/${projectId}` } : {}),
    },
    orientation: 'default',
    userInterfaceStyle: 'automatic',
    // Symbole und Startbild erzeugt `pnpm brand:build` (tools/brand).
    icon: './assets/brand/icon.png',
    ios: {
      ...(ids.ios ? { bundleIdentifier: ids.ios } : {}),
      icon: {
        light: './assets/brand/icon.png',
        dark: './assets/brand/icon-dark.png',
        tinted: './assets/brand/icon-tinted.png',
      },
      supportsTablet: true,
      infoPlist: { ...config.ios?.infoPlist, CFBundleAllowMixedLocalizations: true },
      ...(inviteHost
        ? {
            associatedDomains: [...(config.ios?.associatedDomains ?? []), 'applinks:' + inviteHost],
          }
        : {}),
    },
    android: {
      ...(ids.android ? { package: ids.android } : {}),
      adaptiveIcon: {
        foregroundImage: './assets/brand/adaptive-foreground.png',
        monochromeImage: './assets/brand/adaptive-monochrome.png',
        backgroundImage: './assets/brand/adaptive-background.png',
      },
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
    web: { output: 'single', bundler: 'metro', favicon: './assets/brand/favicon.png' },
    plugins: [
      // Die automatische Routenübersicht /_sitemap gehört nicht in die ausgelieferte App. Alle Seiten laden
      // mit dem Start: Einzeln nachgeladen blieb jede beim ersten Öffnen mindestens 0,3 s leer.
      ['expo-router', { sitemap: false, asyncRoutes: false }],
      [
        'expo-splash-screen',
        {
          image: './assets/brand/splash.png',
          imageWidth: 160,
          backgroundColor: COLORS.light.hero,
          dark: { image: './assets/brand/splash.png', backgroundColor: COLORS.dark.hero },
        },
      ],
      'expo-localization',
      'expo-sqlite',
      'expo-secure-store',
      [
        'expo-notifications',
        {
          icon: './assets/brand/notification.png',
          color: COLORS.light.hero,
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
            ? `${APP_NAME} uses the microphone only while you tune a note. Audio stays on this device and is not saved or uploaded.`
            : false,
        },
      ],
    ],
    extra: { variant, releaseScope, ...(projectId ? { eas: { projectId } } : {}) },
  };
};
