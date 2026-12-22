// Zentrale Betreiberangaben aus config/betreiber.json.
// Eine einzige Quelle für Impressum, Rechtstext-Entwürfe, Website, Store-Prüfpaket und App-Namen.
// Ohne React-Native-Abhängigkeiten, damit Node-Werkzeuge und app.config.ts denselben Code verwenden.

export interface OperatorConfig {
  version: 1;
  brand: { appName: string };
  operator: {
    companyName: string | null;
    legalForm: string | null;
    representative: string | null;
    street: string | null;
    postalCode: string | null;
    city: string | null;
    country: string | null;
    email: string | null;
    phone: string | null;
    registerCourt: string | null;
    registerNumber: string | null;
    vatId: string | null;
    contentResponsible: string | null;
  };
  contact: { supportEmail: string | null; privacyEmail: string | null };
  dataProtectionOfficer: { name: string | null; email: string | null };
  web: { publicOrigin: string | null };
}

type Section = 'brand' | 'operator' | 'contact' | 'dataProtectionOfficer' | 'web';
export type FieldKind = 'text' | 'email' | 'origin' | 'vatId';
export interface OperatorField {
  section: Section;
  key: string;
  kind: FieldKind;
  /** Für die Veröffentlichung erforderlich (siehe `operatorReleaseMissing`). */
  required: boolean;
  label: string;
  help: string;
}

export const OPERATOR_FIELDS: readonly OperatorField[] = [
  {
    section: 'brand',
    key: 'appName',
    kind: 'text',
    required: true,
    label: 'App-Name',
    help: 'Erscheint als Name der App, auf der Website und in den Rechtstexten. Markenprüfung ist eine eigene Freigabe.',
  },
  {
    section: 'operator',
    key: 'companyName',
    kind: 'text',
    required: true,
    label: 'Firmenname bzw. vollständiger Name',
    help: 'So, wie er im Handelsregister steht, z. B. „Muster Musik UG (haftungsbeschränkt)“. Bei Einzelunternehmen Vor- und Nachname, optional mit Geschäftsbezeichnung.',
  },
  {
    section: 'operator',
    key: 'legalForm',
    kind: 'text',
    required: true,
    label: 'Rechtsform',
    help: 'Zum Beispiel Einzelunternehmen, UG (haftungsbeschränkt), GmbH.',
  },
  {
    section: 'operator',
    key: 'representative',
    kind: 'text',
    required: false,
    label: 'Vertretungsberechtigte Person',
    help: 'Bei UG/GmbH die Geschäftsführung. Bei Einzelunternehmen leer lassen. Für juristische Personen vor Veröffentlichung erforderlich.',
  },
  {
    section: 'operator',
    key: 'street',
    kind: 'text',
    required: true,
    label: 'Straße und Hausnummer',
    help: 'Ladungsfähige Anschrift, kein Postfach.',
  },
  {
    section: 'operator',
    key: 'postalCode',
    kind: 'text',
    required: true,
    label: 'Postleitzahl',
    help: '',
  },
  { section: 'operator', key: 'city', kind: 'text', required: true, label: 'Ort', help: '' },
  {
    section: 'operator',
    key: 'country',
    kind: 'text',
    required: true,
    label: 'Land',
    help: 'Zum Beispiel Deutschland.',
  },
  {
    section: 'operator',
    key: 'email',
    kind: 'email',
    required: true,
    label: 'E-Mail für Impressum und Verträge',
    help: 'Muss schnell erreichbar sein (§ 5 DDG).',
  },
  {
    section: 'operator',
    key: 'phone',
    kind: 'text',
    required: false,
    label: 'Telefon',
    help: 'Empfohlen als zweiter unmittelbarer Kontaktweg. Ob er Pflicht ist, prüft die Kanzlei.',
  },
  {
    section: 'operator',
    key: 'registerCourt',
    kind: 'text',
    required: false,
    label: 'Registergericht',
    help: 'Nur bei Eintrag im Handelsregister, z. B. „Amtsgericht München“.',
  },
  {
    section: 'operator',
    key: 'registerNumber',
    kind: 'text',
    required: false,
    label: 'Registernummer',
    help: 'Zum Beispiel „HRB 123456“.',
  },
  {
    section: 'operator',
    key: 'vatId',
    kind: 'vatId',
    required: false,
    label: 'Umsatzsteuer-Identifikationsnummer',
    help: 'Nur falls vorhanden, z. B. DE123456789. Keine Steuernummer eintragen.',
  },
  {
    section: 'operator',
    key: 'contentResponsible',
    kind: 'text',
    required: false,
    label: 'Inhaltlich verantwortlich (§ 18 Abs. 2 MStV)',
    help: 'Name und Anschrift, falls die Kanzlei das Angebot als journalistisch-redaktionell einstuft. Sonst leer lassen.',
  },
  {
    section: 'contact',
    key: 'supportEmail',
    kind: 'email',
    required: true,
    label: 'Support-Adresse',
    help: 'Wird auf der Website, in den Stores und in der App genannt.',
  },
  {
    section: 'contact',
    key: 'privacyEmail',
    kind: 'email',
    required: false,
    label: 'Datenschutz-Kontakt',
    help: 'Leer lassen, um die Impressums-E-Mail zu verwenden.',
  },
  {
    section: 'dataProtectionOfficer',
    key: 'name',
    kind: 'text',
    required: false,
    label: 'Datenschutzbeauftragte Person',
    help: 'Nur falls benannt. Die Pflicht dazu prüft die Kanzlei.',
  },
  {
    section: 'dataProtectionOfficer',
    key: 'email',
    kind: 'email',
    required: false,
    label: 'E-Mail der datenschutzbeauftragten Person',
    help: '',
  },
  {
    section: 'web',
    key: 'publicOrigin',
    kind: 'origin',
    required: true,
    label: 'Öffentliche Web-Adresse',
    help: 'Nur Ursprung mit https, ohne Pfad, z. B. https://harmonia-app.de',
  },
];

const EMAIL = /^[A-Za-z0-9._+-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/;
const VAT_ID = /^[A-Z]{2}[A-Za-z0-9]{2,13}$/;
const RESERVED_HOST = /(?:^|\.)(localhost|local|test|invalid|example)$/;
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;

export function validOrigin(value: string): string {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    IPV4.test(url.hostname) ||
    url.hostname.startsWith('[') ||
    !url.hostname.includes('.') ||
    RESERVED_HOST.test(url.hostname)
  )
    throw new Error('Öffentliche Web-Adresse muss ein HTTPS-Ursprung ohne Pfad sein');
  return url.origin;
}

function fieldValue(config: OperatorConfig, field: OperatorField): unknown {
  return (config[field.section] as Record<string, unknown> | undefined)?.[field.key];
}

/** Prüft Form und Format. Fehlende Angaben sind erlaubt (null), falsche Formate nicht. */
export function validateOperatorConfig(input: unknown): OperatorConfig {
  if (!input || typeof input !== 'object') throw new Error('Betreiberangaben fehlen');
  if ((input as { version?: unknown }).version !== 1)
    throw new Error('Version der Betreiberangaben');
  const config = input as OperatorConfig;
  const known = new Set(OPERATOR_FIELDS.map(({ section, key }) => section + '.' + key));
  for (const section of ['brand', 'operator', 'contact', 'dataProtectionOfficer', 'web'] as const) {
    const value = config[section] as unknown;
    if (!value || typeof value !== 'object') throw new Error('Abschnitt fehlt: ' + section);
    for (const key of Object.keys(value))
      if (!known.has(section + '.' + key))
        throw new Error('Unbekanntes Feld: ' + section + '.' + key);
  }
  for (const field of OPERATOR_FIELDS) {
    const value = fieldValue(config, field);
    const name = field.section + '.' + field.key;
    if (value === null || value === undefined) {
      if (field.section === 'brand') throw new Error('App-Name fehlt');
      continue;
    }
    if (typeof value !== 'string' || !value.trim() || value !== value.trim())
      throw new Error('Leerer oder ungetrimmter Text: ' + name);
    if (/[<>\n\r]/.test(value)) throw new Error('Unzulässige Zeichen: ' + name);
    if (field.kind === 'email' && !EMAIL.test(value)) throw new Error('E-Mail-Adresse: ' + name);
    if (field.kind === 'vatId' && !VAT_ID.test(value)) throw new Error('USt-IdNr.: ' + name);
    if (field.kind === 'origin' && validOrigin(value) !== value)
      throw new Error('Web-Adresse ohne abschließenden Schrägstrich angeben: ' + name);
  }
  if (Array.from(config.brand.appName).length > 30)
    throw new Error('App-Name ist länger als 30 Zeichen (Store-Grenze)');
  return config;
}

const naturalPerson = (legalForm: string | null) =>
  !!legalForm && /einzel|freiberuf|sole|natürlich|kleingewerbe/i.test(legalForm);

/** Offene Pflichtangaben für die Veröffentlichung, als Schlüssel `section.key`. */
export function operatorReleaseMissing(config: OperatorConfig): string[] {
  const missing = OPERATOR_FIELDS.filter(
    (field) => field.required && fieldValue(config, field) == null,
  ).map(({ section, key }) => section + '.' + key);
  if (config.operator.legalForm && !naturalPerson(config.operator.legalForm)) {
    if (!config.operator.representative) missing.push('operator.representative');
  }
  if (!!config.operator.registerCourt !== !!config.operator.registerNumber)
    missing.push(
      config.operator.registerCourt ? 'operator.registerNumber' : 'operator.registerCourt',
    );
  if (!!config.dataProtectionOfficer.name !== !!config.dataProtectionOfficer.email)
    missing.push(
      config.dataProtectionOfficer.name
        ? 'dataProtectionOfficer.email'
        : 'dataProtectionOfficer.name',
    );
  return missing;
}

export function operatorAddress(config: OperatorConfig): string | null {
  const { street, postalCode, city, country } = config.operator;
  if (!street || !postalCode || !city || !country) return null;
  return `${street}, ${postalCode} ${city}, ${country}`;
}

/** Die vier Felder, die das bisherige Rechts-Manifest als `operator` prüft. */
export function legalOperator(config: OperatorConfig) {
  return {
    name: config.operator.companyName,
    address: operatorAddress(config),
    email: config.operator.email,
    legalForm: config.operator.legalForm,
  };
}

/** Rechts-Manifest (Belege) zusammen mit den zentralen Betreiberangaben. */
export function withOperator<T extends object>(manifest: T, config: OperatorConfig) {
  return { ...manifest, operator: legalOperator(config) };
}
