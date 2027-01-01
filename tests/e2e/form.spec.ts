import { expect, test, type Page } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/** Left edge and baseline of the first glyph of the last generated PDF. */
async function firstGlyph(page: Page): Promise<[number, number]> {
  const bytes = await page.evaluate(async () =>
    Array.from(new Uint8Array(await (window as unknown as { __pdf: Blob }).__pdf.arrayBuffer())),
  );
  const pdf = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  const { items } = await (await pdf.getPage(1)).getTextContent();
  const first = items.find((i) => 'str' in i && i.str.trim());
  if (!first || !('transform' in first)) throw new Error('no text');
  return [first.transform[4], first.transform[5]];
}

/** Text of each page of the last generated PDF, comb digits joined. */
async function pdfPages(page: Page): Promise<string[][]> {
  const bytes = await page.evaluate(async () =>
    Array.from(new Uint8Array(await (window as unknown as { __pdf: Blob }).__pdf.arrayBuffer())),
  );
  const pdf = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  const pages: string[][] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    const text = items.flatMap((i) => ('str' in i && i.str.trim() ? [i.str] : []));
    pages.push([text.filter((s) => s.length === 1).join(''), ...text.filter((s) => s.length > 1)]);
  }
  return pages;
}

async function pickBarcelona(page: Page) {
  await page.locator('#colegiBtn').click();
  await page.locator('#colegiSearch').fill('barcelona');
  await page.locator('#colegiList [role="option"]:visible').first().click();
  await expect(page.locator('#gated')).not.toHaveAttribute('inert');
}

async function fillGeneral(page: Page, start = '7', count = '2') {
  await page.locator('#up').fill('12345');
  await page.locator('#mes').fill('2026-07');
  await page.locator('#full').fill(start);
  await page.locator('#num').fill(count);
}

async function fillStamp(page: Page) {
  await page.locator('#segell').check();
  await page.locator('#cognoms').fill('Puig');
  await page.locator('#nom').fill('Pere');
  await page.locator('#nif').fill('12345678Z');
  await page.locator('#cp').fill('08001');
  await expect(page.locator('#poblacio')).toHaveValue('Barcelona');
  await page.locator('#adreca').fill('Avinguda Pius XII, 5');
}

const generate = (page: Page) => page.locator('button[type="submit"]').click();
const generated = (page: Page) => expect(page.locator('#genResult')).toBeVisible();

let problems: string[];
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  await page.clock.setFixedTime(new Date('2026-07-15T10:00:00'));
  await page.addInitScript(() => {
    // Keep the PDF (the CSP forbids fetching blob: URLs) and refuse the new tab,
    // which leaves the result dialog as the thing to wait for.
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (b: Blob) => {
      (window as unknown as { __pdf: Blob }).__pdf = b;
      return create(b);
    };
    window.open = () => null;
  });
  await page.goto('./');
});
test.afterEach(() => expect(problems).toEqual([]));

test('prints the sheet header, one page per sheet, and no stamp data unless asked', async ({ page }) => {
  await pickBarcelona(page);
  await fillGeneral(page);
  // Fill the stamp and then switch it off: what was typed must not be printed.
  await fillStamp(page);
  await page.locator('#segell').uncheck();
  await generate(page);
  await generated(page);
  expect(await pdfPages(page)).toEqual([['1234507260007'], ['1234507260008']]);
});

test('prints the stamp when it is ticked', async ({ page }) => {
  await pickBarcelona(page);
  await fillGeneral(page, '1', '1');
  await fillStamp(page);
  await generate(page);
  await generated(page);
  expect(await pdfPages(page)).toEqual([
    ['1234507260001', 'PUIG, PERE', '12345678Z', 'Avinguda Pius XII, 5', '08001 Barcelona', 'BARCELONA'],
  ]);
});

test('refuses missing stamp data and relabels the errors on a language switch', async ({ page }) => {
  await pickBarcelona(page);
  await fillGeneral(page);
  await page.locator('#segell').check();
  await page.locator('#nif').fill('12345678A');
  await generate(page);
  await expect(page.locator('#genModal')).toBeHidden();
  await expect(page.locator('#err-nif')).toHaveText('NIF no válido.');
  await page.locator('.seg a[data-lang="ca"]').click();
  await expect(page.locator('#err-nif')).toHaveText('NIF no vàlid.');
  await expect(page.locator('#err-cognoms')).toHaveText('Cal omplir aquest camp per generar el segell.');
});

test('asks before an old month or a very long run', async ({ page }) => {
  await pickBarcelona(page);
  await fillGeneral(page, '1', '900');
  await page.locator('#mes').fill('2026-03');
  await generate(page);
  await expect(page.locator('#warnMsg')).toContainText('marzo de 2026');
  await expect(page.locator('#warnMsg')).toContainText('900');
  await page.locator('#warnCancel').click();
  await expect(page.locator('#genModal')).toBeHidden();
  await page.locator('#mes').fill('2026-06'); // last month is the normal case
  await page.locator('#num').fill('1');
  await generate(page);
  await generated(page);
});

test('a hand-typed locality survives a postal code edit, a stale town does not', async ({ page }) => {
  await pickBarcelona(page);
  await fillStamp(page);
  await page.locator('#cp').fill('17001');
  await expect(page.locator('#poblacio')).toHaveValue('Girona');
  await page.locator('#poblacio').fill("S'Agaró");
  const list = page.locator('#pobles option');
  await page.locator('#cp').fill('17250');
  await expect(list.first()).toHaveAttribute('value', "Castell-Platja d'Aro");
  await expect(page.locator('#poblacio')).toHaveValue("S'Agaró");
});

test('"remember me" restores the form after a reload', async ({ page }) => {
  await pickBarcelona(page);
  await page.locator('#remember').check();
  await fillGeneral(page);
  await fillStamp(page);
  await page.reload();
  await expect(page.locator('#remember')).toBeChecked();
  await expect(page.locator('#up')).toHaveValue('12345');
  await expect(page.locator('#segell')).toBeChecked();
  await expect(page.locator('#nif')).toHaveValue('12345678Z');
  await expect(page.locator('#adreca')).toHaveValue('Avinguda Pius XII, 5');
  await expect(page.locator('#provincia')).toHaveValue('Barcelona');
});

test('the printer offset is clamped, remembered and offered with a test page', async ({ page }) => {
  await pickBarcelona(page);
  await fillGeneral(page);
  await generate(page);
  await generated(page);
  const [x, y] = await firstGlyph(page);
  await page.locator('#genResult .btn-ghost').click();
  await page.locator('#adjust summary').click();
  await page.locator('#offRight').fill('0,7');
  await page.locator('#offDown').fill('-12');
  await page.locator('#offDown').blur();
  await expect(page.locator('#offRight')).toHaveValue('0.7');
  await expect(page.locator('#offDown')).toHaveValue('-5');
  await generate(page);
  await generated(page);
  const [x2, y2] = await firstGlyph(page);
  expect(x2 - x).toBeCloseTo((0.7 * 72) / 25.4, 1);
  expect(y2 - y).toBeCloseTo((5 * 72) / 25.4, 1); // -5 down is up
  await page.locator('#genResult .btn-ghost').click();
  await page.locator('#calBtn').click();
  await expect.poll(() => pdfPages(page)).toEqual([['']]); // outlines only
  await page.reload();
  await expect(page.locator('#offRight')).toHaveValue('0.7');
  await expect(page.locator('#offRight')).toBeVisible(); // unfolded while it applies
});

test('the static pages load under their CSP with no blocked resource', async ({ page }) => {
  for (const path of ['programas/', 'lectores/', 'lectores/tera-d5100/', 'ca/faq/']) {
    await page.goto(path);
    await expect(page.locator('.site-nav')).toBeVisible();
  }
});
