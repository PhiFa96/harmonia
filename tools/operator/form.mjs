// Lokales Formular für die zentralen Betreiberangaben (config/betreiber.json).
// Start: `pnpm betreiber:formular`, dann die angezeigte Adresse im Browser öffnen.
// Läuft nur auf 127.0.0.1 und schreibt ausschließlich config/betreiber.json.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  OPERATOR_FIELDS,
  operatorReleaseMissing,
  validateOperatorConfig,
} from '../../apps/mobile/src/legal/operator.ts';
import { operatorPath } from './load.mjs';
import {
  LEGAL_DOCUMENTS,
  fillTemplate,
  legalPath,
  readTemplate,
  renderLegalPage,
} from '../legal/render.mjs';

const h = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const SECTIONS = {
  brand: 'App',
  operator: 'Betreiber (Impressum)',
  contact: 'Kontakt',
  dataProtectionOfficer: 'Datenschutzbeauftragte Person (nur falls benannt)',
  web: 'Website',
};
const CSS = `body{font-family:system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;line-height:1.5;color:#1A1830;background:#F6F5FB}
fieldset{border:1px solid #E1DEEC;border-radius:12px;background:#fff;margin:0 0 1.5rem;padding:1rem 1.25rem}
legend{font-weight:700;padding:0 .4rem}label{display:block;font-weight:600;margin-top:.9rem}
input{width:100%;box-sizing:border-box;font:inherit;padding:.55rem .7rem;border:1px solid #8A86A0;border-radius:8px}
small{display:block;color:#5C5873}.req{color:#C43A1E}button{font:inherit;font-weight:700;padding:.7rem 1.4rem;border:0;border-radius:10px;background:#5B3FD9;color:#fff;cursor:pointer}
.ok{background:#E1F3EF;padding:.8rem 1rem;border-radius:10px}.err{background:#FCEAE5;padding:.8rem 1rem;border-radius:10px}
.legal mark.open,mark.open{background:#ECE8FF;outline:1px dashed currentColor}.notice{background:#FCEAE5;padding:.8rem 1rem;border-radius:10px}
header{display:flex;gap:1rem;flex-wrap:wrap;align-items:center}header img{display:none}`;

function read() {
  return JSON.parse(readFileSync(operatorPath, 'utf8'));
}
function value(config, field) {
  return config[field.section]?.[field.key] ?? '';
}

export function formPage(config, { message = '', error = '' } = {}) {
  let missing;
  try {
    missing = operatorReleaseMissing(validateOperatorConfig(config));
  } catch {
    missing = [];
  }
  const groups = Object.entries(SECTIONS)
    .map(([section, title]) => {
      const inputs = OPERATOR_FIELDS.filter((f) => f.section === section)
        .map((f) => {
          const name = `${f.section}.${f.key}`;
          const type = f.kind === 'email' ? 'email' : f.kind === 'origin' ? 'url' : 'text';
          return `<label for="${name}">${h(f.label)}${f.required ? ' <span class="req" aria-label="Pflichtangabe">*</span>' : ''}</label><input id="${name}" name="${name}" type="${type}" value="${h(value(config, f))}" autocomplete="off">${f.help ? `<small>${h(f.help)}</small>` : ''}`;
        })
        .join('');
      return `<fieldset><legend>${h(title)}</legend>${inputs}</fieldset>`;
    })
    .join('');
  const previews = LEGAL_DOCUMENTS.map(
    (doc) =>
      `<li><a href="/vorschau${legalPath(doc).replace('/about/legal', '')}" target="_blank">${doc.kind} (${doc.lang})</a></li>`,
  ).join('');
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Betreiberangaben</title><style>${CSS}</style></head><body>
<h1>Betreiberangaben</h1>
<p>Diese Angaben stehen nur in <code>config/betreiber.json</code> und werden von dort in Impressum, Datenschutzerklärung, AGB, Widerrufsbelehrung, Website, Store-Prüfpaket und App-Namen übernommen. Leere Felder bleiben offen und erscheinen in den Entwürfen markiert.</p>
${message ? `<p class="ok" role="status">${h(message)}</p>` : ''}${error ? `<p class="err" role="alert">${h(error)}</p>` : ''}
<p>${missing.length ? `Für die Veröffentlichung fehlen noch ${missing.length} Pflichtangaben.` : 'Alle Pflichtangaben sind eingetragen. Die rechtliche Prüfung bleibt eine eigene Freigabe.'}</p>
<form method="post" action="/">${groups}<button type="submit">Speichern</button></form>
<h2>Vorschau der Rechtstext-Entwürfe</h2><ul>${previews}</ul>
</body></html>`;
}

export function applyForm(current, form) {
  const next = structuredClone(current);
  for (const f of OPERATOR_FIELDS) {
    const raw = form.get(`${f.section}.${f.key}`);
    if (raw === null) continue;
    let text = raw.trim().replace(/\s+/g, ' ');
    if (f.kind === 'origin') text = text.replace(/\/+$/, '');
    next[f.section][f.key] = text === '' ? null : text;
  }
  validateOperatorConfig(next);
  return next;
}

export function startForm({ port = 4787 } = {}) {
  const server = createServer((req, res) => {
    const host = `127.0.0.1:${server.address().port}`;
    const send = (status, body, type = 'text/html; charset=utf-8') => {
      res.writeHead(status, {
        'content-type': type,
        'x-content-type-options': 'nosniff',
        'cache-control': 'no-store',
      });
      res.end(body);
    };
    if (req.headers.host !== host && req.headers.host !== `localhost:${server.address().port}`)
      return send(421, 'Falscher Host');
    const url = new URL(req.url, `http://${host}`);
    if (req.method === 'GET' && url.pathname === '/') return send(200, formPage(read()));
    if (req.method === 'GET' && url.pathname === '/about/styles.css')
      return send(200, CSS, 'text/css');
    if (req.method === 'GET' && url.pathname.startsWith('/vorschau/')) {
      const name = url.pathname.slice('/vorschau/'.length);
      const doc = LEGAL_DOCUMENTS.find((d) => `${d.kind}-${d.lang}.html` === name);
      if (!doc) return send(404, 'Nicht gefunden');
      try {
        const config = validateOperatorConfig(read());
        fillTemplate(readTemplate(doc), config, doc.lang);
        return send(200, renderLegalPage(doc, config));
      } catch (error) {
        return send(400, h(error.message));
      }
    }
    if (req.method === 'POST' && url.pathname === '/') {
      const origin = req.headers.origin;
      if (
        origin &&
        origin !== `http://${host}` &&
        origin !== `http://localhost:${server.address().port}`
      )
        return send(403, 'Fremder Ursprung');
      let body = '';
      req.setEncoding('utf8');
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 64_000) req.destroy();
      });
      req.on('end', () => {
        const current = read();
        try {
          const next = applyForm(current, new URLSearchParams(body));
          writeFileSync(operatorPath, JSON.stringify(next, null, 2) + '\n');
          send(200, formPage(next, { message: 'Gespeichert in config/betreiber.json.' }));
        } catch (error) {
          send(400, formPage(current, { error: 'Nicht gespeichert: ' + error.message }));
        }
      });
      return;
    }
    send(404, 'Nicht gefunden');
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const at = process.argv.indexOf('--port');
  const server = await startForm({ port: at >= 0 ? Number(process.argv[at + 1]) : 4787 });
  console.log(
    `Formular für Betreiberangaben: http://127.0.0.1:${server.address().port}/  (Beenden mit Strg+C)`,
  );
}
