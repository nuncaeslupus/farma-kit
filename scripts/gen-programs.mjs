// Generates the programs section from scripts/programs/data.mjs:
//   {,ca/,eu/,gl/}programas/index.html     one page per language
// Outputs are committed, like the scanner pages: run `npm run gen:programs`
// after editing data.mjs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS, PROGRAMS, T } from './programs/data.mjs';
import { esc, head } from './lib/page-head.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = (lang) => `${lang === 'es' ? '' : `${lang}/`}programas/`;

function programHtml(p, t) {
  const pt = t.programs[p.slug];
  const facts = pt.facts.map((f) => `              <li>${esc(f)}</li>`).join('\n');
  return `        <article class="progCard" id="${p.slug}">
          <img class="progCard-img" src="/programas/img/${p.img}" alt="${esc(pt.alt)}" width="${p.imgW}" height="${p.imgH}" />
          <div class="progCard-body">
            <h2 class="progCard-name">${esc(p.name)}</h2>
            <p class="progCard-tag">${esc(pt.tagline)}</p>
            <p>${esc(pt.desc)}</p>
            <ul class="progCard-facts">
${facts}
            </ul>
            <div class="progCard-actions">
              <a class="progBtn" href="${p.repo}/releases/latest/download/${p.asset}" rel="noopener">${esc(t.download)}</a>
              <a class="progLink" href="${p.repo}" rel="noopener">${esc(t.source)}</a>
            </div>
          </div>
        </article>`;
}

function pageHtml(lang) {
  const t = T[lang];
  const faq = t.faq
    .map(([q, a]) => `        <section>\n          <h3>${esc(q)}</h3>\n          <p>${esc(a)}</p>\n        </section>`)
    .join('\n');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: t.faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  return (
    head({
      generator: 'scripts/gen-programs.mjs from scripts/programs/data.mjs',
      langs: LANGS,
      lang,
      title: t.indexTitle,
      desc: t.indexDesc,
      path: pagePath(lang),
      alternates: pagePath,
      jsonLd,
    }) +
    `
  <body class="faqPage scanPage">
    <div class="faqShell">
      <div id="faqTop"></div>
      <main class="faqMain scanMain">
        <h1>${esc(t.indexTitle)}</h1>
        <p class="scanLead">${esc(t.indexIntro)}</p>
${PROGRAMS.map((p) => programHtml(p, t)).join('\n')}
        <h2 id="faq" class="scanH2">${esc(t.faqTitle)}</h2>
        <div class="scanFaq">
${faq}
        </div>
      </main>
      <div id="faqBottom"></div>
    </div>
    <script type="module" src="/src/programas.ts"></script>
  </body>
</html>
`
  );
}

for (const lang of LANGS) {
  const abs = join(ROOT, pagePath(lang), 'index.html');
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, pageHtml(lang));
}
console.log(`programs: ${LANGS.length} pages × ${PROGRAMS.length} programs`);
