// Erzeugt App-Symbol, Startbild, Browser-Symbole, Web-App-Manifest, HTML-Rahmen und die E-Mail mit dem
// Anmeldecode: pnpm brand:build
// Der App-Name kommt aus config/betreiber.json. Nach einer Änderung dort oder an art.mjs neu ausführen.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readOperatorConfig } from '../operator/load.mjs';
import * as art from './art.mjs';
import { emailPage } from './email.mjs';
import { startPage } from './page.mjs';

const mobile = new URL('../../apps/mobile/', import.meta.url);
export const file = (path) => new URL(path, mobile);

/** Ziel, Zeichnung, Kantenlänge in Pixeln; `opaque` ohne durchsichtige Stellen (Vorgabe der Stores) */
export const IMAGES = [
  { path: 'assets/brand/icon.png', art: art.appIcon, size: 1024, opaque: true },
  { path: 'assets/brand/icon-dark.png', art: art.appIconDark, size: 1024 },
  { path: 'assets/brand/icon-tinted.png', art: art.appIconTinted, size: 1024 },
  { path: 'assets/brand/adaptive-foreground.png', art: art.adaptiveForeground, size: 1024 },
  {
    path: 'assets/brand/adaptive-background.png',
    art: art.adaptiveBackground,
    size: 1024,
    opaque: true,
  },
  { path: 'assets/brand/adaptive-monochrome.png', art: art.adaptiveMonochrome, size: 1024 },
  { path: 'assets/brand/notification.png', art: art.notificationIcon, size: 96 },
  { path: 'assets/brand/splash.png', art: art.splash, size: 640 },
  // Expo erzeugt daraus /favicon.ico.
  { path: 'assets/brand/favicon.png', art: art.favicon, size: 192 },
  { path: 'public/apple-touch-icon.png', art: art.appIcon, size: 180, opaque: true },
  { path: 'public/icon-192.png', art: art.webIcon, size: 192 },
  { path: 'public/icon-512.png', art: art.webIcon, size: 512 },
  { path: 'public/icon-maskable-512.png', art: art.maskableIcon, size: 512, opaque: true },
];

/** Macht die Web-App installierbar, z. B. in Safari über „Zum Dock hinzufügen“. */
export const manifest = (name = readOperatorConfig().brand.appName) =>
  JSON.stringify(
    {
      id: '/',
      name,
      short_name: name,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: art.BRAND.background,
      theme_color: art.BRAND.page,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/icon-maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    null,
    2,
  ) + '\n';

/** Startseite im Format des Projekts, damit `pnpm format:check` auch die erzeugte Datei prüft. */
export async function page() {
  const prettier = await import('prettier');
  const filepath = fileURLToPath(file('public/index.html'));
  return prettier.format(startPage(), { ...(await prettier.resolveConfig(filepath)), filepath });
}

/** Steht in .prettierignore: Umbrüche in den Stilangaben verträgt nicht jedes Mailprogramm. */
export const EMAIL = new URL('../../supabase/templates/email-code.html', import.meta.url);

async function build() {
  const { chromium } = await import('@playwright/test');
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    const page = await browser.newPage();
    mkdirSync(file('assets/brand/'), { recursive: true });
    for (const { path, art: drawing, size, opaque = false } of IMAGES) {
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(
        `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${drawing}`,
      );
      await page.screenshot({ path: fileURLToPath(file(path)), omitBackground: !opaque });
      console.log(`${path} (${size} px)`);
    }
  } finally {
    await browser.close();
  }
  writeFileSync(file('public/manifest.webmanifest'), manifest());
  writeFileSync(file('public/index.html'), await page());
  writeFileSync(EMAIL, emailPage());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await build();
