import { readFileSync } from 'node:fs';
import { COLORS } from '../../packages/ui/src/tokens.ts';
import { heroRibbon, heroRibbonNarrow, measure, pathEnd, pathLane, singleNote } from './art.mjs';
import { locales, catalog, pagePath, slug, escapeHtml as h } from './model.mjs';

/** Maße der App-Bilder je Sprache; `pnpm website:shots` nimmt sie zusammen mit den Bildern auf. */
export const shotSizes = () =>
  JSON.parse(readFileSync(new URL('../../website/shots/shots.json', import.meta.url), 'utf8'));
/** Bild und Symbol je Abschnitt des Lernpfads, erkannt am `icon` der Texte */
const SHOT_OF = {
  notes: 'sound',
  keys: 'keys',
  path: 'path',
  hint: 'mistake',
  pieces: 'pieces',
};
/** Abstand über und unter dem Bild einer Station; zusammen mit dessen Höhe die Höhe der Zeile. */
const STOP_PADDING = 48;

/** Maße des Vorschaubilds, das beim Teilen eines Links erscheint */
export const SHARE_SIZE = { width: 1200, height: 630 };

const brandOf = (config) => config.appName ?? 'Harmonia';

/** Echte Ansicht der App in der Farbe des Geräts, hell oder dunkel */
function shot(locale, name, { width, height }, { eager = false } = {}) {
  const base = `/about/shots/${slug(locale)}/${name}`;
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${base}-dark.webp"><img src="${base}.webp" width="${width}" height="${height}" alt="${h(catalog[locale].shots[name])}" decoding="async" ${loading}></picture>`;
}

/** „Musik verstehen. Schritt für Schritt.“: Der zweite Satz steigt Wort für Wort wie eine Tonleiter. */
function climbingHeadline(text) {
  const end = text.indexOf('. ') + 1;
  if (end === 0) return h(text);
  const words = text.slice(end).trim().split(' ');
  return `<span class="plain">${h(text.slice(0, end))}</span> <span class="climb climb-${words.length}">${words.map((word) => `<span>${h(word)}</span>`).join(' ')}</span>`;
}

function startPage(locale, config, release) {
  const t = catalog[locale];
  const sizes = shotSizes()[locale];
  const { ios, android } = config.availability;
  const stores = [
    ios && `<a class="button on-stage" href="${h(config.links.appStore)}">${h(t.apple)}</a>`,
    android && `<a class="button on-stage" href="${h(config.links.googlePlay)}">${h(t.google)}</a>`,
  ]
    .filter(Boolean)
    .join('');
  const stops = t.features.map((feature, index) => {
    const name = SHOT_OF[feature.icon];
    const height = sizes[name].height + 2 * STOP_PADDING;
    return `<article class="stop"><div class="stop-text"><h3>${h(feature.title)}</h3><p>${h(feature.body)}</p></div>${pathLane(index, height, feature.icon)}<div class="shot">${shot(locale, name, sizes[name])}</div></article>`;
  });
  const questions = release ? t.faq : [...t.faq, t.faqStatus];
  return `
<section class="hero"><div class="stage">${heroRibbon()}<div class="hero-copy"><p class="eyebrow">${h(t.eyebrow)}</p><h1>${climbingHeadline(t.headline)}</h1><p class="lead">${h(t.intro)}</p><div class="actions"><a class="button light" href="/">${h(t.openApp)}</a>${stores}<a class="text-link" href="#discover">${h(t.explore)}</a></div>${stores ? '' : `<p class="note-line">${h(t.mobileStatus)}</p>`}</div>${heroRibbonNarrow()}<div class="phone">${shot(locale, 'answer', sizes.answer, { eager: true })}</div></div></section>
<section id="discover" class="discover"><div class="section-heading"><h2>${h(t.featuresTitle)}</h2><p class="lead">${h(t.featuresIntro)}</p></div><div class="path">${stops.join('')}${pathEnd(stops.length)}</div></section>
<section id="how" class="how"><div class="sheet"><h2>${h(t.howTitle)}</h2><ol class="steps" role="list">${t.steps.map((step, index) => `<li>${measure(index)}<h3>${h(step.title)}</h3><p>${h(step.body)}</p></li>`).join('')}</ol><p class="triad">${h(t.triad)}</p></div></section>
<section class="faq"><h2>${h(t.faqTitle)}</h2><div class="questions">${questions.map((item) => `<details><summary>${h(item.question)}</summary><p>${h(item.answer)}</p></details>`).join('')}</div></section>
<section class="closing"><div class="closing-panel">${singleNote()}<h2>${h(t.closingTitle)}</h2><p>${h(t.closingBody)}</p><a class="button" href="/">${h(t.openApp)}</a></div></section>`;
}

function supportPage(locale, config) {
  const t = catalog[locale];
  const contact = config.supportEmail
    ? `<a class="button" href="mailto:${h(config.supportEmail)}">${h(t.contact)}</a><p class="muted">${h(config.supportEmail)}</p>`
    : `<p class="notice">${h(t.supportUnavailable)}</p>`;
  return `<section class="support"><a class="text-link" href="${pagePath(locale)}">← ${h(t.back)}</a><h1>${h(t.supportTitle)}</h1><p class="lead">${h(t.supportIntro)}</p>${contact}<div class="support-card"><h2>${h(t.supportChecklistTitle)}</h2><ul>${t.supportChecklist.map((line) => `<li>${h(line)}</li>`).join('')}</ul><p>${h(t.supportPrivacy)}</p></div></section>`;
}

export function renderPage(
  locale,
  config,
  { support = false, release = false, legalLinks = {} } = {},
) {
  const t = catalog[locale];
  const brand = h(brandOf(config));
  const title = h(support ? `${t.navSupport} – ${brandOf(config)}` : t.pageTitle);
  const description = h(support ? t.supportIntro : t.description);
  const absolute = (path) => h(new URL(path, config.publicOrigin).href);
  const canonical = config.publicOrigin
    ? `<link rel="canonical" href="${absolute(pagePath(locale, support))}">${locales.map((l) => `<link rel="alternate" hreflang="${h(catalog[l].lang)}" href="${absolute(pagePath(l, support))}">`).join('')}`
    : '';
  // Vorschaubild für geteilte Links; Messenger und Netzwerke verlangen dafür eine vollständige Adresse.
  const preview = config.publicOrigin
    ? `<meta property="og:url" content="${absolute(pagePath(locale, support))}"><meta property="og:image" content="${absolute(`/about/shots/${slug(locale)}/share.jpg`)}"><meta property="og:image:width" content="${SHARE_SIZE.width}"><meta property="og:image:height" content="${SHARE_SIZE.height}"><meta property="og:image:alt" content="${h(t.headline)}"><meta name="twitter:card" content="summary_large_image">`
    : '';
  const languages = (place) =>
    `<nav class="languages ${place}" aria-label="${h(t.languageNavigation)}">${locales
      .map(
        (l) =>
          `<a lang="${h(catalog[l].lang)}" hreflang="${h(catalog[l].lang)}" href="${pagePath(l, support)}"${l === locale ? ' aria-current="page"' : ''}>${h(catalog[l].language)}</a>`,
      )
      .join('')}</nav>`;
  const german = locale === 'de-DE';
  const terms = legalLinks.termsDe
    ? `<a href="${h(german ? legalLinks.termsDe : legalLinks.termsEn)}">${h(t.terms)}</a>`
    : '';
  const privacy = (german ? legalLinks.privacyDe : legalLinks.privacyEn) ?? '/legal';
  const home = pagePath(locale);
  const supportUrl = pagePath(locale, true);
  return `<!doctype html><html lang="${h(t.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="${COLORS.light.background}" media="(prefers-color-scheme: light)"><meta name="theme-color" content="${COLORS.dark.background}" media="(prefers-color-scheme: dark)"><meta name="robots" content="${release ? 'index,follow' : 'noindex,nofollow'}"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"><title>${title}</title><meta name="description" content="${description}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website">${preview}${canonical}<link rel="icon" type="image/svg+xml" href="/about/assets/icon.svg"><link rel="stylesheet" href="/about/styles.css"></head><body><a class="skip" href="#main">${h(t.skip)}</a><header class="site-head"><a class="brand" href="${home}"><img src="/about/assets/icon.svg" width="40" height="40" alt=""><span>${brand}</span></a>${release ? '' : `<span class="status">${h(t.status)}</span>`}<nav class="main-nav" aria-label="${h(t.navigation)}"><a class="on-page" href="${home}#discover">${h(t.navFeatures)}</a><a class="on-page" href="${home}#how">${h(t.navHow)}</a><a href="${supportUrl}">${h(t.navSupport)}</a></nav>${languages('in-head')}</header><main id="main" tabindex="-1">${support ? supportPage(locale, config) : startPage(locale, config, release)}</main><footer><div><a class="brand" href="${home}">${brand}</a><p>${h(t.footer)}</p></div><nav aria-label="${h(t.footerNavigation)}"><a href="${h(legalLinks.imprint ?? '/legal')}">${h(t.legal)}</a><a href="${h(privacy)}">${h(t.privacy)}</a>${terms}<a href="/privacy">${h(t.privacyChoices)}</a><a href="${supportUrl}">${h(t.navSupport)}</a><a href="/cancel-subscription">${h(t.cancellation)}</a><a href="/withdraw">${h(t.withdrawal)}</a></nav>${languages('in-foot')}</footer></body></html>`;
}
