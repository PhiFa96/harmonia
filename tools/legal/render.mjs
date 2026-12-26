// Füllt die Rechtstext-Entwürfe (docs/legal/drafts) mit den zentralen Betreiberangaben
// und erzeugt daraus HTML-Seiten für die Website. Die Texte bleiben Entwürfe, bis die
// zugehörige Prüfung im Rechts-Manifest (apps/mobile/legal-readiness.json) belegt ist.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { OPERATOR_FIELDS } from '../../apps/mobile/src/legal/operator.ts';

const h = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

/** Acht Fassungen; `review` ist der Schlüssel unter `documents` im Rechts-Manifest. */
export const LEGAL_DOCUMENTS = [
  { kind: 'imprint', lang: 'de', review: 'imprint', env: 'EXPO_PUBLIC_LEGAL_IMPRINT' },
  { kind: 'imprint', lang: 'en', review: 'imprint', env: null },
  { kind: 'privacy', lang: 'de', review: 'privacyDe', env: 'EXPO_PUBLIC_LEGAL_PRIVACY_DE' },
  { kind: 'privacy', lang: 'en', review: 'privacyEn', env: 'EXPO_PUBLIC_LEGAL_PRIVACY_EN' },
  { kind: 'terms', lang: 'de', review: 'termsDe', env: 'EXPO_PUBLIC_LEGAL_TERMS_DE' },
  { kind: 'terms', lang: 'en', review: 'termsEn', env: 'EXPO_PUBLIC_LEGAL_TERMS_EN' },
  {
    kind: 'withdrawal',
    lang: 'de',
    review: 'withdrawalDe',
    env: 'EXPO_PUBLIC_LEGAL_WITHDRAWAL_DE',
  },
  {
    kind: 'withdrawal',
    lang: 'en',
    review: 'withdrawalEn',
    env: 'EXPO_PUBLIC_LEGAL_WITHDRAWAL_EN',
  },
];
export const legalPath = ({ kind, lang }) => `/about/legal/${kind}-${lang}.html`;
const draftsDir = new URL('../../docs/legal/drafts/', import.meta.url);
export const readTemplate = ({ kind, lang }) =>
  readFileSync(new URL(`${kind}-${lang}.md`, draftsDir), 'utf8');

const LABELS = Object.fromEntries(OPERATOR_FIELDS.map((f) => [`${f.section}.${f.key}`, f.label]));

function values(config) {
  const map = {};
  for (const f of OPERATOR_FIELDS) map[`${f.section}.${f.key}`] = config[f.section][f.key] ?? null;
  // Ohne eigene Datenschutzadresse gilt die Impressums-E-Mail.
  map['contact.privacyEmail'] ??= map['operator.email'];
  return map;
}

const PLACEHOLDER = /\{\{([a-zA-Z]+\.[a-zA-Z]+)(\?)?\}\}/g;
const OPEN = /\[\[(?:offen|open): ([^\]]+)\]\]/g;

/**
 * Setzt die Betreiberangaben ein.
 * `{{a.b}}` Pflichtangabe: fehlt sie, erscheint ein sichtbarer Offen-Vermerk.
 * `{{a.b?}}` freiwillig: fehlt sie, entfällt die ganze Zeile.
 * `((…))` freiwilliger Abschnitt in einer Zeile: entfällt, wenn eine Angabe darin fehlt.
 */
export function fillTemplate(template, config, lang = 'de') {
  const map = values(config);
  for (const [, key] of template.matchAll(PLACEHOLDER))
    if (!(key in map)) throw Error('Unbekannter Platzhalter: ' + key);
  const word = lang === 'de' ? 'offen' : 'open';
  const lines = [];
  for (const raw of template.split('\n')) {
    let line = raw.replace(/\(\((.*?)\)\)/g, (_, inner) =>
      [...inner.matchAll(PLACEHOLDER)].every(([, key]) => map[key]) ? inner : '',
    );
    if ([...line.matchAll(PLACEHOLDER)].some(([, key, optional]) => optional && !map[key]))
      continue;
    line = line.replace(PLACEHOLDER, (_, key) =>
      map[key] ? map[key] : `[[${word}: ${LABELS[key] ?? key}]]`,
    );
    lines.push(line);
  }
  // Überschriften ohne verbliebenen Inhalt (alle Angaben freiwillig und leer) entfallen.
  const blocks = lines
    .join('\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const level = (block) => /^(#{1,3}) /.exec(block)?.[1].length ?? 0;
  const kept = blocks.filter((block, i) => {
    if (level(block) < 2) return true;
    const next = blocks[i + 1];
    return next !== undefined && (level(next) === 0 || level(next) > level(block));
  });
  const markdown = kept.join('\n\n') + '\n';
  return { markdown, open: [...markdown.matchAll(OPEN)].map(([, text]) => text) };
}

function inline(text) {
  return h(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[\[(?:offen|open): ([^\]]+)\]\]/g, '<mark class="open">$1</mark>');
}

/** Kleiner Markdown-Umsetzer für die eigenen Entwürfe: Überschriften, Absätze, Listen. */
export function markdownToHtml(markdown) {
  return markdown
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split('\n');
      const heading = /^(#{1,3}) (.*)$/.exec(block);
      if (heading && lines.length === 1) {
        const level = heading[1].length;
        return `<h${level}>${inline(heading[2])}</h${level}>`;
      }
      if (lines.every((line) => line.startsWith('- ')))
        return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`;
      return `<p>${lines.map(inline).join('<br>')}</p>`;
    })
    .join('\n');
}

const UI = {
  de: {
    draft:
      'Entwurf – nicht rechtlich geprüft. Dieser Text ersetzt keine Prüfung durch eine Kanzlei und ist noch nicht verbindlich.',
    open: 'Markierte Stellen sind noch offen.',
    back: 'Zur Startseite',
    other: 'English',
    names: { imprint: 'Impressum', privacy: 'Datenschutz', terms: 'AGB', withdrawal: 'Widerruf' },
    nav: 'Rechtliches',
  },
  en: {
    draft:
      'Draft – not legally reviewed. This text does not replace review by a lawyer and is not yet binding.',
    open: 'Highlighted passages are still open.',
    back: 'Back to home',
    other: 'Deutsch',
    names: {
      imprint: 'Legal notice',
      privacy: 'Privacy',
      terms: 'Terms',
      withdrawal: 'Withdrawal',
    },
    nav: 'Legal',
  },
};

/** Vollständige Seite im Stil der Website. Ohne belegte Prüfung immer mit Entwurfshinweis. */
export function renderLegalPage(doc, config, { reviewed = false, release = false } = {}) {
  const { markdown, open } = fillTemplate(readTemplate(doc), config, doc.lang);
  if (release && (!reviewed || open.length))
    throw Error(`Rechtstext nicht freigabefähig: ${doc.kind}-${doc.lang}`);
  const ui = UI[doc.lang];
  const other = { ...doc, lang: doc.lang === 'de' ? 'en' : 'de' };
  const home = doc.lang === 'de' ? '/about/de.html' : '/about/en-us.html';
  const title = /^# (.*)$/m.exec(markdown)?.[1] ?? ui.names[doc.kind];
  const appName = config.brand.appName;
  const banner = reviewed
    ? ''
    : `<p class="notice draft" role="note">${h(ui.draft)}${open.length ? ' ' + h(ui.open) : ''}</p>`;
  const nav = ['imprint', 'privacy', 'terms', 'withdrawal']
    .map(
      (kind) =>
        `<a href="${legalPath({ kind, lang: doc.lang })}"${kind === doc.kind ? ' aria-current="page"' : ''}>${h(ui.names[kind])}</a>`,
    )
    .join('');
  return `<!doctype html><html lang="${doc.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="robots" content="${reviewed && release ? 'index,follow' : 'noindex,nofollow'}"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'"><title>${h(title)} – ${h(appName)}</title><link rel="icon" type="image/svg+xml" href="/about/assets/icon.svg"><link rel="stylesheet" href="/about/styles.css"></head><body><header class="legal-head"><a class="brand" href="${home}"><img src="/about/assets/icon.svg" width="40" height="40" alt=""><span>${h(appName)}</span></a><nav class="main-nav" aria-label="${h(ui.nav)}">${nav}</nav><a class="text-link" lang="${other.lang}" hreflang="${other.lang}" href="${legalPath(other)}">${h(ui.other)}</a></header><main id="main" class="legal">${banner}\n${markdownToHtml(markdown)}\n<p><a class="text-link" href="${home}">← ${h(ui.back)}</a></p></main></body></html>`;
}

/** Links auf die erzeugten Seiten, wo keine eigene URL über die Umgebung gesetzt ist. */
export function generatedLegalLinks(origin, configured = {}) {
  const at = (doc) => (origin ? new URL(legalPath(doc), origin).href : legalPath(doc));
  const find = (kind, lang) => LEGAL_DOCUMENTS.find((d) => d.kind === kind && d.lang === lang);
  return {
    imprint: configured.imprint ?? at(find('imprint', 'de')),
    privacyDe: configured.privacyDe ?? at(find('privacy', 'de')),
    privacyEn: configured.privacyEn ?? at(find('privacy', 'en')),
    termsDe: configured.termsDe ?? at(find('terms', 'de')),
    termsEn: configured.termsEn ?? at(find('terms', 'en')),
    withdrawalDe: configured.withdrawalDe ?? at(find('withdrawal', 'de')),
    withdrawalEn: configured.withdrawalEn ?? at(find('withdrawal', 'en')),
  };
}

export function writeLegalPages(root, config, manifest, { release = false } = {}) {
  mkdirSync(join(root, 'about', 'legal'), { recursive: true });
  const report = [];
  for (const doc of LEGAL_DOCUMENTS) {
    const reviewed = manifest.documents?.[doc.review]?.reviewed === true;
    writeFileSync(join(root, legalPath(doc)), renderLegalPage(doc, config, { reviewed, release }));
    report.push({
      file: legalPath(doc),
      reviewed,
      open: fillTemplate(readTemplate(doc), config, doc.lang).open,
    });
  }
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { readOperatorConfig, legalManifest } = await import('../operator/load.mjs');
  const at = process.argv.indexOf('--output');
  const output = resolve(
    at >= 0
      ? process.argv[at + 1]
      : fileURLToPath(new URL('../../artifacts/legal', import.meta.url)),
  );
  const config = readOperatorConfig();
  mkdirSync(output, { recursive: true });
  for (const doc of LEGAL_DOCUMENTS)
    writeFileSync(
      join(output, `${doc.kind}-${doc.lang}.md`),
      fillTemplate(readTemplate(doc), config, doc.lang).markdown,
    );
  const report = writeLegalPages(output, config, legalManifest());
  for (const { file, reviewed, open } of report)
    console.log(`${file}: ${reviewed ? 'geprüft' : 'Entwurf'}, ${open.length} offene Stellen`);
  console.log(
    'Entwürfe geschrieben nach ' + output + ' (Markdown und HTML, nicht veröffentlichen).',
  );
}
