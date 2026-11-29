import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

// The per-language HTML shells are hand-maintained copies (unlike the generated
// scanner pages). This guards against a <head> change (CSP, meta, preload,
// script) landing in one language only: every copy must have the same head
// structure as the Spanish one. Translated text and per-language URLs are masked;
// values that must be identical in every language are compared verbatim.
const GROUPS: Record<string, string[]> = {
  home: ['index.html', 'ca/index.html', 'eu/index.html', 'gl/index.html'],
  faq: ['faq/index.html', 'ca/faq/index.html', 'eu/faq/index.html', 'gl/faq/index.html'],
};

// Attributes whose value legitimately differs per language.
const VARYING = new Set(['content', 'href']);

function keepsValue(el: Element, attr: string): boolean {
  if (!VARYING.has(attr)) return true;
  // Policy and layout metas must be byte-identical across languages.
  if (el.hasAttribute('http-equiv')) return true;
  const name = el.getAttribute('name');
  if (name === 'viewport' || name === 'theme-color') return true;
  // Same-origin assets (icon, fonts, styles) are shared; only page URLs differ.
  const rel = el.getAttribute('rel') ?? '';
  return attr === 'href' && /\b(icon|preload|stylesheet|modulepreload)\b/.test(rel);
}

function headSignature(file: string): string[] {
  const html = readFileSync(resolve(__dirname, '..', file), 'utf8');
  const { document } = new JSDOM(html).window;
  return [...document.head.children].map((el) => {
    const attrs = [...el.attributes]
      .map((a) => (keepsValue(el, a.name) ? `${a.name}="${a.value}"` : `${a.name}=*`))
      .sort()
      .join(' ');
    return `<${el.tagName.toLowerCase()} ${attrs}>`;
  });
}

describe('per-language HTML shells', () => {
  for (const [group, files] of Object.entries(GROUPS)) {
    test(`${group}: every language has the same <head> structure as es`, () => {
      const [base, ...rest] = files;
      const expected = headSignature(base);
      expect(expected.length).toBeGreaterThan(0);
      for (const file of rest) expect(headSignature(file), file).toEqual(expected);
    });
  }

  test('every shell carries the Content-Security-Policy meta', () => {
    for (const file of Object.values(GROUPS).flat()) {
      const html = readFileSync(resolve(__dirname, '..', file), 'utf8');
      const { document } = new JSDOM(html).window;
      expect(document.head.querySelector('meta[http-equiv="Content-Security-Policy"]'), file).not.toBeNull();
    }
  });
});
