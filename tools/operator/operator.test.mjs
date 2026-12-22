import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import {
  legalOperator,
  operatorReleaseMissing,
  validateOperatorConfig,
} from '../../apps/mobile/src/legal/operator.ts';
import { readOperatorConfig, legalManifest } from './load.mjs';
import { applyForm, formPage } from './form.mjs';
import {
  LEGAL_DOCUMENTS,
  fillTemplate,
  generatedLegalLinks,
  markdownToHtml,
  readTemplate,
  renderLegalPage,
} from '../legal/render.mjs';
import { catalog } from '../storefront/model.mjs';

const complete = () => {
  const config = structuredClone(readOperatorConfig());
  Object.assign(config.operator, {
    companyName: 'Probe Musik UG (haftungsbeschränkt)',
    legalForm: 'UG (haftungsbeschränkt)',
    representative: 'Erika Probe',
    street: 'Probeweg 1',
    postalCode: '12345',
    city: 'Probestadt',
    country: 'Deutschland',
    email: 'kontakt@probe-musik.de',
  });
  config.contact.supportEmail = 'hilfe@probe-musik.de';
  config.web.publicOrigin = 'https://probe-musik.de';
  return validateOperatorConfig(config);
};

test('the checked-in file is valid and still lists every required operator field as open', () => {
  const config = readOperatorConfig();
  assert.equal(config.brand.appName, 'Harmonia');
  const missing = operatorReleaseMissing(config);
  for (const key of [
    'operator.companyName',
    'operator.street',
    'contact.supportEmail',
    'web.publicOrigin',
  ])
    assert.ok(missing.includes(key), key);
  // Das Rechts-Manifest erhält seine Betreiberfelder ausschließlich aus der zentralen Datei.
  assert.deepEqual(legalManifest().operator, legalOperator(config));
  assert.equal(legalManifest().operator.name, null);
});

test('complete data clears the operator gate; companies need a representative', () => {
  const config = complete();
  assert.deepEqual(operatorReleaseMissing(config), []);
  assert.equal(legalOperator(config).address, 'Probeweg 1, 12345 Probestadt, Deutschland');
  config.operator.representative = null;
  assert.deepEqual(operatorReleaseMissing(config), ['operator.representative']);
  config.operator.legalForm = 'Einzelunternehmen';
  assert.deepEqual(operatorReleaseMissing(config), []);
  config.operator.registerCourt = 'Amtsgericht Probestadt';
  assert.deepEqual(operatorReleaseMissing(config), ['operator.registerNumber']);
});

test('invalid formats, unknown fields and markup are rejected', () => {
  for (const change of [
    (c) => (c.operator.email = 'keine-adresse'),
    (c) => (c.web.publicOrigin = 'http://probe-musik.de'),
    (c) => (c.web.publicOrigin = 'https://probe-musik.de/'),
    (c) => (c.web.publicOrigin = 'https://localhost'),
    (c) => (c.operator.vatId = '123'),
    (c) => (c.operator.city = '<script>'),
    (c) => (c.operator.city = ' Probestadt'),
    (c) => (c.operator.fax = '0'),
    (c) => (c.brand.appName = 'x'.repeat(31)),
    (c) => (c.brand.appName = null),
  ]) {
    const config = complete();
    change(config);
    assert.throws(() => validateOperatorConfig(config));
  }
});

test('templates use only known placeholders and fill operator data everywhere', () => {
  assert.deepEqual(
    readdirSync(new URL('../../docs/legal/drafts/', import.meta.url)).sort(),
    LEGAL_DOCUMENTS.map((d) => `${d.kind}-${d.lang}.md`).sort(),
  );
  const config = complete();
  for (const doc of LEGAL_DOCUMENTS) {
    const { markdown, open } = fillTemplate(readTemplate(doc), config, doc.lang);
    assert.doesNotMatch(markdown, /\{\{|\(\(/, doc.kind);
    if (doc.kind !== 'privacy') assert.match(markdown, /Probe Musik UG/, doc.kind);
    for (const item of open) assert.doesNotMatch(item, /Firmenname|Straße|Postleitzahl/);
  }
  const empty = fillTemplate(readTemplate(LEGAL_DOCUMENTS[0]), readOperatorConfig(), 'de');
  assert.ok(empty.open.includes('Firmenname bzw. vollständiger Name'));
});

test('optional data drops its line or segment instead of leaving a gap', () => {
  const config = complete();
  const imprint = fillTemplate(readTemplate(LEGAL_DOCUMENTS[0]), config, 'de').markdown;
  assert.doesNotMatch(imprint, /Registergericht|Umsatzsteuer-Identifikationsnummer|Telefon/);
  const withdrawal = LEGAL_DOCUMENTS.find((d) => d.kind === 'withdrawal' && d.lang === 'de');
  assert.doesNotMatch(fillTemplate(readTemplate(withdrawal), config, 'de').markdown, /Telefon/);
  config.operator.phone = '+49 30 1234567';
  config.operator.vatId = 'DE123456789';
  assert.match(
    fillTemplate(readTemplate(withdrawal), config, 'de').markdown,
    /Telefon \+49 30 1234567, E-Mail/,
  );
  assert.match(
    fillTemplate(readTemplate(LEGAL_DOCUMENTS[0]), config, 'de').markdown,
    /DE123456789/,
  );
  // Ohne eigene Datenschutzadresse gilt die Impressums-E-Mail.
  const privacy = LEGAL_DOCUMENTS.find((d) => d.kind === 'privacy' && d.lang === 'de');
  assert.match(
    fillTemplate(readTemplate(privacy), config, 'de').markdown,
    /kontakt@probe-musik\.de/,
  );
});

test('pages escape data, mark drafts and refuse release without review', () => {
  const config = complete();
  config.operator.companyName = 'A & B "Musik"';
  const page = renderLegalPage(LEGAL_DOCUMENTS[0], config);
  assert.match(page, /A &amp; B &quot;Musik&quot;/);
  assert.match(page, /Entwurf – nicht rechtlich geprüft/);
  assert.match(page, /noindex/);
  assert.throws(() => renderLegalPage(LEGAL_DOCUMENTS[0], config, { release: true }));
  assert.equal(markdownToHtml('- a\n- **b**'), '<ul><li>a</li><li><strong>b</strong></li></ul>');
  assert.equal(
    generatedLegalLinks('https://probe-musik.de').privacyEn,
    'https://probe-musik.de/about/legal/privacy-en.html',
  );
  assert.equal(generatedLegalLinks(null, { imprint: 'https://x.de/i' }).imprint, 'https://x.de/i');
});

test('the form normalises input and never stores invalid data', () => {
  const current = readOperatorConfig();
  const next = applyForm(
    current,
    new URLSearchParams({
      'operator.city': '  Probe   Stadt ',
      'web.publicOrigin': 'https://probe-musik.de/',
      'operator.phone': '',
    }),
  );
  assert.equal(next.operator.city, 'Probe Stadt');
  assert.equal(next.web.publicOrigin, 'https://probe-musik.de');
  assert.equal(next.operator.phone, null);
  assert.equal(current.operator.city, null);
  assert.throws(() => applyForm(current, new URLSearchParams({ 'operator.email': 'x' })));
  assert.match(formPage(current), /Pflichtangaben/);
  assert.doesNotMatch(formPage({ ...current, brand: { appName: '<b>' } }), /<b>/);
});

test('storefront texts follow the configured app name', () => {
  assert.match(catalog['de-DE'].pageTitle, /^Harmonia/);
});

test('sections without remaining content lose their heading', () => {
  const imprint = fillTemplate(readTemplate(LEGAL_DOCUMENTS[0]), complete(), 'de').markdown;
  assert.doesNotMatch(imprint, /## Register und Steuern|## Inhaltlich verantwortlich/);
  assert.match(imprint, /## Verbraucherstreitbeilegung/);
});
