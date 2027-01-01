import type { Lang } from './i18n';

/* Pure, DOM-free pharmacy-form logic. Lives apart from generator-app.ts (a Lit
   component that registers a custom element and touches the DOM on import) so this
   can be imported — by the component AND by tests — with no side effects. The
   errors this file guards against (NIF checksum, CP→province, the Catalan-path
   match) are exactly the class that has slipped through before. */

/* CP first-two-digits → province. Drives instant client-side province autofill. */
export const CP2PROV: Record<string, string> = {
  '01': 'Araba / Álava', '02': 'Albacete', '03': 'Alicante', '04': 'Almería',
  '05': 'Ávila', '06': 'Badajoz', '07': 'Illes Balears', '08': 'Barcelona',
  '09': 'Burgos', '10': 'Cáceres', '11': 'Cádiz', '12': 'Castellón',
  '13': 'Ciudad Real', '14': 'Córdoba', '15': 'A Coruña', '16': 'Cuenca',
  '17': 'Girona', '18': 'Granada', '19': 'Guadalajara', '20': 'Gipuzkoa',
  '21': 'Huelva', '22': 'Huesca', '23': 'Jaén', '24': 'León', '25': 'Lleida',
  '26': 'La Rioja', '27': 'Lugo', '28': 'Madrid', '29': 'Málaga', '30': 'Murcia',
  '31': 'Navarra', '32': 'Ourense', '33': 'Asturias', '34': 'Palencia',
  '35': 'Las Palmas', '36': 'Pontevedra', '37': 'Salamanca',
  '38': 'Santa Cruz de Tenerife', '39': 'Cantabria', '40': 'Segovia',
  '41': 'Sevilla', '42': 'Soria', '43': 'Tarragona', '44': 'Teruel',
  '45': 'Toledo', '46': 'Valencia', '47': 'Valladolid', '48': 'Bizkaia',
  '49': 'Zamora', '50': 'Zaragoza', '51': 'Ceuta', '52': 'Melilla',
};

// Toponym/name particles kept lowercase when they sit BETWEEN words, across the
// four languages this app serves (Spanish, Catalan, Galician, Basque): the city
// is "Sant Boi de Llobregat", not "…De Llobregat". A particle as the FIRST word
// still capitalizes, since there it heads the name ("La Rioja", "A Coruña").
const PARTICLES = new Set([
  'de', 'del', 'dels', 'des', 'da', 'do', 'das', 'dos',
  'la', 'les', 'las', 'los', 'lo', 'el', 'els',
  'e', 'y', 'i', 'a', 'o', 'as', 'os',
  'eta',
]);

// Unicode-aware: \b\w is ASCII-only, so accented Spanish/Catalan names (Núñez,
// Óscar, Àngels) capitalized wrong ("NúñEz"). Match the first letter at a string
// start or after any non-letter/non-number instead.
const capWord = (w: string): string =>
  w.replace(/(?<=^|[^\p{L}\p{N}])\p{L}/gu, (c) => c.toUpperCase());

// Regnal and road numerals (I–XXXIX). Deliberately not the full I–M range: "MIL",
// "DI" or "LI" are words far more often than numbers in a street name.
const ROMAN = /^(?=[ivx])x{0,3}(ix|iv|v?i{0,3})$/;

// What follows a street name rather than joining it: "Jaume I baixos", not "Pi i Margall".
const FLOOR = /^(baixos|baix|bajos?|entl|esc|local|pis|piso|pral|àtic|ático)\b/i;

const reCase = (raw: string, i: number, all: string[]): string => {
  if (/\d/.test(raw)) return raw; // "12B", "C-17", "3r": keep as typed
  const w = raw.toLowerCase();
  if (i > 0) {
    // "de", "la", "i"… stay lowercase, but only BETWEEN words: the "i" of
    // "Jaume I" or "Jaume I, 12" is a numeral, and the "a" of "Bloc A" a name.
    const next = all[i + 1] ?? '';
    if (PARTICLES.has(w) && /^\p{L}/u.test(next) && !(w === 'i' && FLOOR.test(next))) return w;
    // Catalan/Galician elided article: "d'aro" → "d'Aro" (lowercase d, cap noun)
    if (/^[dl]['’]\p{L}/u.test(w)) return w[0] + capWord(w).slice(1);
  }
  // Per run of letters, so "N-II" and "XII," are recognised. After a particle it
  // is a noun instead: "carrer del Vi" is wine, not six.
  const afterParticle = PARTICLES.has((all[i - 1] ?? '').toLowerCase());
  return capWord(w).replace(/\p{L}+/gu, (run) =>
    !afterParticle && ROMAN.test(run.toLowerCase()) ? run.toUpperCase() : run,
  );
};

/**
 * Case a street or town for the stamp. Only input typed in ONE case is re-cased;
 * mixed case means the user already chose it ("Pius XII", "d’Espanya"), so it is
 * kept as typed apart from the first letter, which heads the name. Door letters
 * and tokens with digits ("12B", "1r A") say nothing about the case typed, and
 * neither does the very first letter, which phones capitalise on their own.
 */
export const titleCase = (s: string): string => {
  const text = s.trim().replace(/\s+/g, ' ');
  const typed = text
    .replace(/^\p{L}/u, (c) => (/^\p{L}*\p{Ll}/u.test(text) ? c.toLowerCase() : c))
    .split(/[ ,]/)
    .filter((w) => !/\d/.test(w) && /\p{L}{2}/u.test(w))
    .join(' ');
  if (typed !== typed.toLowerCase() && typed !== typed.toUpperCase())
    return text.replace(/^\p{L}/u, (c) => c.toUpperCase());
  // Split at spaces and at a comma with no space after it ("Major,12"); the odd
  // items are those separators, put back as they were.
  const parts = text.split(/( |,(?=\S))/);
  const words = parts.filter((_, i) => i % 2 === 0);
  return parts.map((p, i) => (i % 2 ? p : reCase(p, i / 2, words))).join('');
};

/** Escape text for interpolation into innerHTML (element text or a quoted attribute). */
export const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const NIE_PREFIX: Record<string, string> = { X: '0', Y: '1', Z: '2' };

export function isNif(v: string): boolean {
  v = (v || '').toUpperCase();
  const L = 'TRWAGMYFPDXBNJZSQVHLCKE';
  let m: RegExpMatchArray | null;
  if ((m = v.match(/^(\d{8})([A-Z])$/))) return L[+m[1] % 23] === m[2];
  if ((m = v.match(/^([XYZ])(\d{7})([A-Z])$/)))
    return L[+(NIE_PREFIX[m[1]] + m[2]) % 23] === m[3];
  // K/L/M: minors and residents without DNI/NIE (RD 1065/2007, arts. 19-20). The check
  // letter is the DNI algorithm over the 7 digits; cross-checked against the
  // spanish-nif library spec (haztecaso.github.io/spanish-nif/nif). Not an official
  // source: AEAT does not publish the K/L/M check rule in an order we could find.
  if ((m = v.match(/^[KLM](\d{7})([A-Z])$/))) return L[+m[1] % 23] === m[2];
  return isEntityNif(v);
}

/**
 * Entity NIF (Orden EHA/451/2008): letter + 7 digits + control character. A
 * co-owned pharmacy (comunidad de bienes, "E…") stamps with one of these. The
 * control is a Luhn-style digit, printed as a digit for A/B/E/H, as the matching
 * letter for N/P/Q/R/S/W, and seen either way for the remaining types.
 */
function isEntityNif(v: string): boolean {
  const m = v.match(/^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/);
  if (!m) return false;
  const sum = [...m[2]].reduce((acc, c, i) => {
    const n = i % 2 === 0 ? +c * 2 : +c; // 1st, 3rd, 5th, 7th are doubled
    return acc + (n > 9 ? n - 9 : n);
  }, 0);
  const digit = (10 - (sum % 10)) % 10;
  const letter = 'JABCDEFGHI'[digit];
  if ('ABEH'.includes(m[1])) return m[3] === String(digit);
  if ('NPQRSW'.includes(m[1])) return m[3] === letter;
  return m[3] === String(digit) || m[3] === letter;
}

export type ValRule = {
  id: string;
  segell?: boolean;
  msg?: string;
  test?: (v: string) => boolean;
};

export const VAL: Record<string, ValRule> = {
  up: { id: 'up', msg: 'errUp', test: (v) => /^\d{5}$/.test(v) },
  // The month/year printed on the sheet are sliced out of this value by position,
  // so the ISO shape is load-bearing. type="month" guarantees it in Chrome, but
  // Firefox/Safari fall back to a free text box — "2026-7" would print month "7".
  mes: { id: 'mes', msg: 'errMes', test: (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v) },
  full: { id: 'full', msg: 'errNat', test: (v) => /^\d+$/.test(v) && +v >= 1 },
  num: { id: 'num', msg: 'errNat', test: (v) => /^\d+$/.test(v) && +v >= 1 },
  cognoms: { id: 'cognoms', segell: true },
  nom: { id: 'nom', segell: true },
  nif: { id: 'nif', segell: true, msg: 'errNif', test: isNif },
  cp: { id: 'cp', segell: true, msg: 'errCp', test: (v) => /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(v) },
  adreca: { id: 'adreca', segell: true },
  poblacio: { id: 'poblacio', segell: true },
  provincia: { id: 'provincia', segell: true },
};

/**
 * True when the run's last sheet number (start + count - 1) cannot fit the page
 * comb's fixed cell count. padStart never shortens, and the PDF grid draws one
 * glyph per cell, so an overflowing number would silently print truncated —
 * wrong AND duplicated sequential numbers on official sheets. Callers refuse to
 * generate instead.
 */
export function pageRangeExceeds(start: number, count: number, cells: number): boolean {
  return start + count - 1 >= 10 ** cells;
}

export const MAX_OFFSET_MM = 5;

/** A printer offset as typed ("0,7", "-1.2") in mm, to 0.1 and within range; junk is 0. */
export function parseOffset(v: unknown): number {
  const n = Number(String(v ?? '').trim().replace(',', '.').replace(/^[−–]/, '-'));
  if (!Number.isFinite(n)) return 0;
  return Math.round(Math.min(MAX_OFFSET_MM, Math.max(-MAX_OFFSET_MM, n)) * 10) / 10 || 0;
}

/** Above this many sheets, ask first: it is likelier a typo than a real run. */
export const MANY_SHEETS = 500;

/**
 * Is a run for `month` (months since year 0) worth a "that month is over" check?
 * Last month is the normal case (its sheets are finished in the first days of the
 * next one), so only older months count, whatever the year.
 */
export const isStaleMonth = (month: number, now: number): boolean => month < now - 1;

/**
 * The UI language, derived SOLELY from the URL path — the only language signal.
 * A locale segment (/ca, /eu, /gl) as /xx, /xx/ or /xx/index.html at the END of
 * the path (a direct hit GitHub Pages serves) selects that language; anything
 * else — including / — is Spanish. Anchored to the end so a "ca" (etc.) segment
 * inside a hosting prefix can never match, and so /casa isn't Catalan. A stored
 * preference (and navigator.language detection) used to override the root URL,
 * which made the crawlable link to the Spanish version render another language
 * anyway. Keep in sync with the locale shells (ca/eu/gl/index.html), the
 * switcher <a> in generator-app.ts and vite.config.ts's inputs.
 */
export function langFromPath(pathname: string): Lang {
  // The locale segment is the last one, optionally followed by /faq (the FAQ
  // pages live at /{lang}/faq/). Still end-anchored so a hosting prefix
  // (/ca/farma-kit/) or a word starting with a code (/casa/) never matches.
  const m = /\/(ca|eu|gl)(\/faq)?(\/|\/index\.html)?$/.exec(pathname);
  return (m?.[1] as Lang) ?? 'es';
}
