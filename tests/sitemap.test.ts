import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { SHELLS } from './shells';

const SITE = 'https://nuncaeslupus.github.io/farma-kit/';
const xml = readFileSync('public/sitemap.xml', 'utf8');
const doc = new JSDOM(xml, { contentType: 'application/xml' }).window.document;
const entries = new Map(
  [...doc.getElementsByTagName('url')].map((u) => [
    u.getElementsByTagName('loc')[0].textContent!,
    [...u.getElementsByTagName('xhtml:link')].map((l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`).sort(),
  ]),
);

describe('sitemap', () => {
  test('lists exactly the pages that exist, each with the alternates its <head> declares', () => {
    expect([...entries.keys()].sort()).toEqual(SHELLS.map((f) => SITE + f.replace(/index\.html$/, '')).sort());
    for (const file of SHELLS) {
      const { document } = new JSDOM(readFileSync(file, 'utf8')).window;
      const declared = [...document.querySelectorAll('link[rel="alternate"][hreflang]')]
        .map((l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`)
        .sort();
      expect(declared.length, file).toBe(5);
      expect(entries.get(SITE + file.replace(/index\.html$/, '')), file).toEqual(declared);
    }
  });
});
