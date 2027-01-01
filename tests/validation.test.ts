import { describe, test, expect } from 'vitest';
import { CP2PROV, titleCase, isNif, VAL, langFromPath, pageRangeExceeds, isStaleMonth, parseOffset, escapeHtml } from '../src/lib/validation';

// The path is the ONLY language signal (/ = es, /ca/, /eu/, /gl/ the others) —
// there is no stored preference or navigator.language detection anymore: both
// used to override the root URL, so a link to the Spanish version could render
// another language anyway.
describe('langFromPath', () => {
  test.each([
    ['/farma-kit/ca/', 'ca'],
    ['/farma-kit/ca', 'ca'],
    ['/farma-kit/ca/index.html', 'ca'],
    ['/farma-kit/eu/', 'eu'],
    ['/farma-kit/eu/index.html', 'eu'],
    ['/farma-kit/gl/', 'gl'],
    ['/farma-kit/gl/index.html', 'gl'],
    ['/farma-kit/', 'es'],
    ['/farma-kit/index.html', 'es'],
    // FAQ pages live at /{lang}/faq/ — the locale must still resolve there
    ['/farma-kit/ca/faq/', 'ca'],
    ['/farma-kit/ca/faq', 'ca'],
    ['/farma-kit/eu/faq/', 'eu'],
    ['/farma-kit/gl/faq/', 'gl'],
    ['/farma-kit/eu/faq/index.html', 'eu'],
    ['/farma-kit/faq/', 'es'],
    ['/farma-kit/faq', 'es'],
    // must not false-positive on words that merely start with a locale code
    ['/farma-kit/casa/', 'es'],
    ['/farma-kit/global/', 'es'],
    // anchored: a locale segment in a hosting prefix must not match
    ['/ca/farma-kit/', 'es'],
    ['/eu/farma-kit/', 'es'],
  ])('%p -> %p', (path, expected) => {
    expect(langFromPath(path)).toBe(expected);
  });
});

describe('isNif (DNI/NIE checksum)', () => {
  test.each([
    ['12345678Z', true],
    ['12345678z', true], // lowercase accepted
    ['12345678A', false], // wrong check letter
    ['X1234567L', true],
    ['X1234567A', false],
    ['K1234567L', true], // K/L/M prefixes: check letter over the 7 digits
    ['M1234567L', true],
    ['K1234567A', false],
    ['A58818501', true], // entity, digit control
    ['A58818502', false],
    ['Q2826000H', true], // public body, letter control (AEAT's own)
    ['Q28260008', false], // right digit, but Q takes the letter
    ['E12345674', true], // comunidad de bienes: digit control only
    ['E1234567D', false],
    ['J12345674', true], // other types: either form
    ['J1234567D', true],
    ['E12345678', false],
    ['I12345674', false], // not an entity letter
    ['Z1234567', false], // missing check letter
    ['ABC', false],
    ['', false],
  ])('isNif(%p) -> %p', (input, expected) => {
    expect(isNif(input)).toBe(expected);
  });
});

describe('CP2PROV', () => {
  test('maps known prefixes', () => {
    expect(CP2PROV['08']).toBe('Barcelona');
    expect(CP2PROV['28']).toBe('Madrid');
    expect(CP2PROV['01']).toBe('Araba / Álava');
  });

  test('covers every 01–52 prefix with no gaps', () => {
    const missing: string[] = [];
    for (let i = 1; i <= 52; i++) {
      const key = String(i).padStart(2, '0');
      if (!CP2PROV[key]) missing.push(key);
    }
    expect(missing).toEqual([]);
    expect(CP2PROV['00']).toBeUndefined();
    expect(CP2PROV['53']).toBeUndefined();
  });
});

describe('titleCase', () => {
  test.each([
    ['CARRER MAJOR', 'Carrer Major'],
    ['  josep  ', 'Josep'],
    // Accented first letters — the ASCII \b\w version mangled these to "NúñEz".
    ['álvaro', 'Álvaro'],
    ['núñez', 'Núñez'],
    ['ÓSCAR', 'Óscar'],
    ['maria àngels', 'Maria Àngels'],
    ["l'hospitalet", "L'Hospitalet"],
    // Particles ("de", "del", "la", "i"…) stay lowercase mid-name across the four
    // languages served — but a leading article still capitalizes.
    ['maria del carmen', 'Maria del Carmen'],
    ['sant boi de llobregat', 'Sant Boi de Llobregat'],
    ['mollet del vallès', 'Mollet del Vallès'],
    ['carrer de la pau', 'Carrer de la Pau'],
    ['vilanova i la geltrú', 'Vilanova i la Geltrú'],
    ["sant joan d'alacant", "Sant Joan d'Alacant"], // elided article: d' lower, noun caps
    ['a coruña', 'A Coruña'], // leading Galician article — stays capitalized
    ['o barco de valdeorras', 'O Barco de Valdeorras'],
    ['', ''],
    // Numerals, road names and tokens with digits survive the re-casing.
    ['AVINGUDA PIUS XII', 'Avinguda Pius XII'],
    ['avinguda pius xii', 'Avinguda Pius XII'],
    ['CARRER JAUME I', 'Carrer Jaume I'],
    ['CARRER JAUME I, 12', 'Carrer Jaume I, 12'],
    ['CARRER JAUME I 12', 'Carrer Jaume I 12'],
    ['CTRA. N-II KM 5', 'Ctra. N-II Km 5'],
    ['CTRA. C-17 KM 5', 'Ctra. C-17 Km 5'],
    ['CARRER MAJOR 12B', 'Carrer Major 12B'],
    ['CARRER MAJOR S/N', 'Carrer Major S/N'],
    ['carrer del vi', 'Carrer del Vi'], // wine, not six
    ['VIC', 'Vic'],
    ['CARRER MIL', 'Carrer Mil'],
    // Typographic apostrophe, what phones type.
    ['PLAÇA D’ESPANYA', 'Plaça d’Espanya'],
    ['l’hospitalet', 'L’Hospitalet'],
    // Mixed case is the user's own choice: kept, first letter aside.
    ['Avinguda Pius XII', 'Avinguda Pius XII'],
    ['Plaça d’Espanya', 'Plaça d’Espanya'],
    ['ctra. N-II km 5', 'Ctra. N-II km 5'],
    ['Carles  III', 'Carles III'],
    ["l'Alcora", "L'Alcora"],
    ["S'Agaró", "S'Agaró"],
    ["Castell-Platja d'Aro", "Castell-Platja d'Aro"],
    // …but a door letter, a digit token or a phone's automatic capital is no choice.
    ['carrer major 12B', 'Carrer Major 12B'],
    ['calle mayor 3 bajo B', 'Calle Mayor 3 Bajo B'],
    ['carrer major, 5 1r A', 'Carrer Major, 5 1r A'],
    ['CARRER MAJOR, 3r 2a', 'Carrer Major, 3r 2a'],
    ['Carrer major 5', 'Carrer Major 5'],
    ['Carrer de la pau 5', 'Carrer de la Pau 5'],
    ['CARRER MAJOR,12', 'Carrer Major,12'],
    ['avda. pio xii,3', 'Avda. Pio XII,3'],
    ['CARRER JAUME I,12', 'Carrer Jaume I,12'],
    ['CARRER JAUME I BAIXOS', 'Carrer Jaume I Baixos'],
    ['CARRER PI I MARGALL 3', 'Carrer Pi i Margall 3'],
    ['C/ MAJOR 5', 'C/ Major 5'],
  ])('titleCase(%p) -> %p', (input, expected) => {
    expect(titleCase(input)).toBe(expected);
  });
});

describe('VAL field rules', () => {
  const ok = (key: string, v: string) => VAL[key].test!(v);

  test('up is exactly 5 digits', () => {
    expect(ok('up', '10000')).toBe(true);
    expect(ok('up', '999')).toBe(false);
    expect(ok('up', '100000')).toBe(false);
  });

  test('full/num are naturals >= 1', () => {
    expect(ok('num', '1')).toBe(true);
    expect(ok('num', '0')).toBe(false);
    expect(ok('num', '')).toBe(false);
    expect(ok('num', '-3')).toBe(false);
  });

  test('mes must be ISO YYYY-MM', () => {
    // Load-bearing: month/year are sliced out of this by position, and
    // Firefox/Safari render type="month" as a free text box. "2026-7" would
    // silently print month "7" instead of "07".
    for (const good of ['2026-07', '2026-01', '2026-12', '1999-10']) expect(ok('mes', good)).toBe(true);
    for (const bad of [
      '2026-7', // single-digit month
      '2026-00',
      '2026-13',
      '26-07', // 2-digit year
      '07-2026', // reversed
      '2026/07',
      'julio 2026',
      '2026-07-01',
      '',
    ])
      expect(ok('mes', bad), bad).toBe(false);
  });

  test('cp accepts 01–52 prefixes only', () => {
    for (const good of ['08001', '52999', '01000']) expect(ok('cp', good)).toBe(true);
    for (const bad of ['00123', '53000', '8001', '']) expect(ok('cp', bad)).toBe(false);
  });

  test('optional (segell) fields are flagged so they can be gated off', () => {
    for (const k of ['cognoms', 'nom', 'nif', 'cp', 'adreca', 'poblacio', 'provincia'])
      expect(VAL[k].segell).toBe(true);
    for (const k of ['up', 'full', 'num']) expect(VAL[k].segell).toBeUndefined();
  });
});

describe('pageRangeExceeds', () => {
  test('fits within the comb', () => {
    expect(pageRangeExceeds(1, 9999, 4)).toBe(false);
    expect(pageRangeExceeds(9999, 1, 4)).toBe(false);
    expect(pageRangeExceeds(1, 1, 4)).toBe(false);
  });

  test('overflows the comb', () => {
    expect(pageRangeExceeds(2, 9999, 4)).toBe(true);
    expect(pageRangeExceeds(9999, 2, 4)).toBe(true);
    // start alone can't reach here via the input filter (maxlength 4), but the
    // function itself must still report it — it has no opinion on the caller.
    expect(pageRangeExceeds(10000, 1, 4)).toBe(true);
  });

  test('respects other cell counts', () => {
    expect(pageRangeExceeds(1, 99, 2)).toBe(false);
    expect(pageRangeExceeds(1, 100, 2)).toBe(true);
  });
});

describe('parseOffset', () => {
  test.each([
    ['0,7', 0.7], ['-1.2', -1.2], ['−1', -1], ['1.26', 1.3], ['9', 5], ['-9', -5],
    ['', 0], ['abc', 0], ['-0', 0], [null, 0], ['1e999', 0],
  ])('%p -> %p', (input, expected) => {
    expect(parseOffset(input)).toBe(expected);
  });
});

describe('isStaleMonth', () => {
  const at = (y: number, m: number) => y * 12 + m - 1;
  test('last month is normal, also across the year end; older ones are not', () => {
    expect(isStaleMonth(at(2026, 12), at(2027, 1))).toBe(false);
    expect(isStaleMonth(at(2026, 6), at(2026, 7))).toBe(false);
    expect(isStaleMonth(at(2026, 5), at(2026, 7))).toBe(true);
    expect(isStaleMonth(at(2026, 8), at(2026, 7))).toBe(false);
  });
});

describe('escapeHtml', () => {
  test('neutralises markup and quotes so data cannot break out of an attribute', () => {
    expect(escapeHtml(`a"b<c>&'d`)).toBe('a&quot;b&lt;c&gt;&amp;&#39;d');
  });
});
