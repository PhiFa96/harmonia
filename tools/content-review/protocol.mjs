import { existsSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import {
  catalogueLessonArticles,
  recordReferences,
  recordTextKeys,
  COLLECTIONS,
} from '../../packages/content/src/index.ts';
import {
  releaseEntrySchema,
  releaseLogSchema,
  reviewSheetSchema,
} from '../../packages/content/src/release-log-schema.ts';
import { applicableAreas } from './applicable-areas.ts';
import { createFingerprints, reviewText } from './fingerprint.ts';

export function reviewerIdentity(reviewer) {
  return reviewer.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

export function reportProblems(reports, root) {
  return reports.flatMap((report) => {
    try {
      const base = realpathSync(resolve(root, 'docs/quality/m5'));
      const path = realpathSync(resolve(root, report));
      const child = relative(base, path);
      if (
        child &&
        child !== '..' &&
        !child.startsWith('..' + sep) &&
        !isAbsolute(child) &&
        statSync(path).isFile()
      )
        return [];
    } catch (error) {
      if (!['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) throw error;
    }
    return [`Prüfbericht fehlt oder liegt außerhalb von docs/quality/m5: ${report}`];
  });
}

export function createProtocol(catalogue, contentMessages, input, root) {
  const log = releaseLogSchema.parse(input);
  const translations = reviewText(contentMessages);
  const fingerprint = createFingerprints(catalogue, translations);
  const index = new Map();
  const owners = new Map();
  const articlesFor = catalogueLessonArticles(catalogue);
  for (const kind of COLLECTIONS) {
    for (const record of catalogue[kind]) {
      const subject = { kind, record };
      index.set(record.id, subject);
      for (const key of recordTextKeys(record)) {
        const ids = owners.get(key) ?? [];
        ids.push(record.id);
        owners.set(key, ids);
      }
    }
  }
  const logs = new Map();
  const invalidReports = [];
  for (const entry of log.entries) {
    const problems = reportProblems(entry.reports, root);
    invalidReports.push(...problems.map((problem) => `${entry.id}: ${problem}`));
    const entries = logs.get(entry.id) ?? [];
    entries.push({ entry, reportsValid: problems.length === 0 });
    logs.set(entry.id, entries);
  }

  const waivers = new Map();
  for (const waiver of log.provisionalReleases ?? []) {
    const problems = reportProblems(waiver.reports, root);
    if (!existsSync(resolve(root, waiver.decision)))
      problems.push(`Entscheidung fehlt: ${waiver.decision}`);
    invalidReports.push(...problems.map((problem) => `vorläufige Freigabe: ${problem}`));
    if (problems.length) continue;
    for (const id of waiver.ids) {
      const list = waivers.get(id) ?? [];
      list.push(waiver);
      waivers.set(id, list);
    }
  }

  const evidence = new Map();
  async function subject({ kind, record }) {
    return {
      kind,
      id: record.id,
      contentVersion: record.contentVersion,
      fingerprint: await fingerprint(kind, record),
      areas: applicableAreas(kind, record, catalogue),
    };
  }
  function sameRecord(entry, target) {
    return (
      entry.kind === target.kind &&
      entry.id === target.id &&
      entry.contentVersion === target.contentVersion &&
      entry.fingerprint === target.fingerprint
    );
  }
  async function assess(reference) {
    const { record } = reference;
    if (evidence.has(record.id)) return evidence.get(record.id);
    const target = await subject(reference);
    const history = logs.get(record.id) ?? [];
    const current = history.filter(({ entry }) => sameRecord(entry, target));
    const passed = current
      .filter(
        ({ entry, reportsValid }) =>
          reportsValid &&
          entry.result === 'bestanden' &&
          target.areas.every((area) => entry.areas.includes(area)),
      )
      .map(({ entry }) => entry);
    const first = passed.filter((entry) => entry.round === 'erst');
    const second = passed.filter((entry) => entry.round === 'zweit');
    const distinct = second.some((two) =>
      first.some(
        (one) =>
          reviewerIdentity(one.reviewer) !== reviewerIdentity(two.reviewer) && one.date <= two.date,
      ),
    );
    const blocked = current.some(({ entry }) => entry.result === 'nachbessern');
    // ADR 0090: a documented product decision may stand in for the second round.
    const provisional =
      !distinct &&
      first.some((one) => (waivers.get(record.id) ?? []).some((waiver) => one.date <= waiver.date));
    const problems = [];
    if (!first.length) problems.push('Erstdurchgang fehlt');
    if (provisional) {
      // The second round is replaced by the decision, see ADR 0090.
    } else if (!second.length) problems.push('Zweitdurchgang fehlt');
    else if (first.length && !distinct)
      problems.push(
        'Zweitdurchgang braucht eine andere Prüfkennung und ein Datum ab dem Erstdurchgang',
      );
    if (
      (!first.length || (!second.length && !provisional)) &&
      history.some(({ entry }) => !sameRecord(entry, target))
    )
      problems.push('Prüfwert veraltet');
    if (blocked) problems.push('nachbessern protokolliert');
    const result = {
      first,
      second,
      blocked,
      provisional,
      problems,
      complete: (distinct || provisional) && !blocked,
    };
    evidence.set(record.id, result);
    return result;
  }

  function closure(ids) {
    const references = new Map();
    const dependencies = new Map();
    const problems = [];
    function follow(id, kind, from) {
      if (from) dependencies.get(from).add(id);
      const reference = index.get(id);
      if (!reference || (kind && reference.kind !== kind)) {
        problems.push(
          from ? `${from}: unbekannte Referenz ${id} in ${kind}` : `${id}: unbekannter Datensatz`,
        );
        return;
      }
      if (references.has(id)) return;
      references.set(id, reference);
      dependencies.set(id, new Set());
      const edges = recordReferences(reference.record);
      if (reference.kind === 'lessons')
        edges.push(
          ...articlesFor(reference.record).map((article) => ({
            id: article.id,
            kind: 'knowledgeArticles',
          })),
        );
      for (const edge of edges) follow(edge.id, edge.kind, id);
    }
    for (const id of [...new Set(ids)].sort()) follow(id);
    // A given text key needs one public owner, as in parseCatalogue. Prefer a
    // public owner, then an already included owner, then a stable catalogue ID.
    for (const [id, { record }] of references)
      for (const key of recordTextKeys(record))
        for (const target of translations.contentDependencies(key)) {
          const candidates = [...(owners.get(target) ?? [])].sort();
          const owner =
            candidates.find((candidate) => index.get(candidate).record.status === 'freigegeben') ??
            candidates.find((candidate) => references.has(candidate)) ??
            candidates[0];
          if (owner === undefined)
            problems.push(`${key}: unbekannte Inhalts-Textreferenz ${target}`);
          else if (owner !== id) follow(owner, index.get(owner).kind, id);
        }
    return { references, dependencies, problems };
  }
  async function plan(ids) {
    const graph = closure(ids);
    const entries = [];
    for (const [id, reference] of [...graph.references].sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    )) {
      const proof = await assess(reference);
      entries.push({
        id,
        kind: reference.kind,
        status: reference.record.status,
        ready: proof.complete,
        provisional: proof.provisional,
        problems: proof.problems,
        dependencies: [...graph.dependencies.get(id)]
          .sort()
          .filter((dependency) => index.get(dependency)?.record.status !== 'freigegeben'),
      });
    }
    return { entries, problems: [...invalidReports, ...graph.problems] };
  }
  async function checkStatuses() {
    const problems = [...invalidReports];
    for (const reference of index.values()) {
      const { record } = reference;
      if (record.status === 'entwurf') continue;
      const proof = await assess(reference);
      const reasons =
        record.status === 'in_pruefung' && proof.first.length && !proof.blocked
          ? []
          : record.status === 'in_pruefung'
            ? proof.problems.filter((message) => !message.startsWith('Zweitdurchgang'))
            : proof.problems;
      problems.push(...reasons.map((reason) => `${record.id}: ${reason}`));
    }
    const released = [...index.values()].filter(({ record }) => record.status === 'freigegeben');
    const graph = closure(released.map(({ record }) => record.id));
    problems.push(...graph.problems);
    for (const { record } of released)
      for (const id of graph.dependencies.get(record.id) ?? [])
        if (index.get(id)?.record.status !== 'freigegeben')
          problems.push(`${record.id}: Abhängigkeit unfreigegeben: ${id}`);
    if (problems.length) throw new Error(problems.join('\n'));
  }
  return {
    log,
    index,
    translations,
    articlesFor,
    subject,
    assess,
    closure,
    plan,
    checkStatuses,
    invalidReports,
  };
}

export function withStatus(catalogue, ids, status) {
  return {
    ...catalogue,
    ...Object.fromEntries(
      COLLECTIONS.map((kind) => [
        kind,
        catalogue[kind].map((record) => (ids.has(record.id) ? { ...record, status } : record)),
      ]),
    ),
  };
}

export async function recordReview(catalogue, messages, log, root, input) {
  const parsed = reviewSheetSchema.safeParse(input);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(({ path, message }) => {
      const row =
        path[0] === 'rows' && typeof path[1] === 'number' ? input.rows[path[1]] : undefined;
      return `${row?.id ?? path.join('.')}: ${message}`;
    });
    throw new Error(`Ungültiger Prüfbogen:\n${issues.join('\n')}`);
  }
  const sheet = parsed.data;
  const protocol = createProtocol(catalogue, messages, log, root);
  if (protocol.invalidReports.length) throw new Error(protocol.invalidReports.join('\n'));
  const seen = new Set();
  const wrong = [];
  for (const row of sheet.rows) {
    const reference = protocol.index.get(row.id);
    const current = reference && (await protocol.subject(reference));
    if (
      !current ||
      row.kind !== current.kind ||
      row.contentVersion !== current.contentVersion ||
      row.fingerprint !== current.fingerprint ||
      row.areas.length !== current.areas.length ||
      !current.areas.every((area) => row.areas.includes(area)) ||
      seen.has(row.id)
    )
      wrong.push(row.id);
    seen.add(row.id);
  }
  if (wrong.length)
    throw new Error(
      `Prüfbogen veraltet, unbekannt oder doppelt: ${[...new Set(wrong)].join(', ')}`,
    );
  if (sheet.round === null || sheet.date === null) throw new Error('Durchgang und Datum fehlen');
  const reports = reportProblems(sheet.reports, root);
  if (reports.length) throw new Error(reports.join('\n'));
  const added = sheet.rows
    .filter((row) => row.result !== null)
    .map((row) =>
      releaseEntrySchema.parse({
        ...row,
        round: sheet.round,
        reviewer: sheet.reviewer,
        date: sheet.date,
        reports: sheet.reports,
      }),
    );
  if (!added.length) throw new Error('Kein Ergebnis im Prüfbogen');
  for (const entry of added) {
    const proof = await protocol.assess(protocol.index.get(entry.id));
    if (
      entry.round === 'zweit' &&
      !proof.first.some(
        (one) =>
          reviewerIdentity(one.reviewer) !== reviewerIdentity(entry.reviewer) &&
          one.date <= entry.date,
      )
    )
      throw new Error(
        `${entry.id}: Zweitdurchgang braucht einen bestandenen Erstdurchgang mit anderer Prüfkennung`,
      );
    if (
      protocol.log.entries.some(
        (existing) =>
          existing.id === entry.id &&
          existing.fingerprint === entry.fingerprint &&
          existing.round === entry.round &&
          reviewerIdentity(existing.reviewer) === reviewerIdentity(entry.reviewer) &&
          existing.date === entry.date,
      )
    )
      throw new Error(
        `${entry.id}: Prüfeintrag für diesen Durchgang, diese Kennung und dieses Datum existiert bereits`,
      );
  }
  const nextLog = { ...protocol.log, entries: [...protocol.log.entries, ...added] };
  const reviewed = createProtocol(catalogue, messages, nextLog, root);
  const promoted = new Set();
  const withdrawn = new Set();
  for (const entry of added) {
    const reference = reviewed.index.get(entry.id);
    const proof = await reviewed.assess(reference);
    if (
      entry.round === 'erst' &&
      entry.result === 'bestanden' &&
      reference.record.status === 'entwurf' &&
      proof.first.length &&
      !proof.blocked
    )
      promoted.add(entry.id);
    // A negative review withdraws the first-round status. Published content is
    // handled explicitly by the maintainers and fails the gate immediately.
    if (entry.result === 'nachbessern' && reference.record.status === 'in_pruefung')
      withdrawn.add(entry.id);
  }
  const nextCatalogue = withStatus(
    withStatus(catalogue, promoted, 'in_pruefung'),
    withdrawn,
    'entwurf',
  );
  return { log: nextLog, catalogue: nextCatalogue, count: added.length };
}

export async function prepareRelease(catalogue, messages, log, root, ids, validate) {
  const protocol = createProtocol(catalogue, messages, log, root);
  const plan = await protocol.plan(ids);
  const missing = plan.entries
    .filter((entry) => !entry.ready)
    .map((entry) => `${entry.id}: ${entry.problems.join(', ')}`);
  if (plan.problems.length || missing.length || !plan.entries.length)
    throw new Error(['Freigabe abgebrochen', ...plan.problems, ...missing].join('\n'));
  const updated = withStatus(
    catalogue,
    new Set(plan.entries.map((entry) => entry.id)),
    'freigegeben',
  );
  validate(updated);
  await createProtocol(updated, messages, log, root).checkStatuses();
  return updated;
}
