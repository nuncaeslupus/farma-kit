---
id: t-3b643bbd
title: "Update the build and test toolchain past the open advisories"
label: "toolchain advisories"
priority: 10
touches: [package.json, package-lock.json]
---

**Severity:** low · **Kind:** maintenance (confirmed with `npm audit`)

### Finding
`npm audit --omit=dev` is clean: nothing shipped is affected. With dev dependencies it reports advisories in esbuild/vite 5 (dev-server request exposure), vitest 2 (`@vitest/mocker`), parse5 and undici (via jsdom), tinypool (critical), source-map-js, nanoid and postcss. The gate below needs all high and critical ones gone. Vite 5 and Vitest 2 are two majors behind. Separately, `pdf-lib` 1.17.1 and `@pdf-lib/fontkit` have had no release since 2021; they work, but note it as a risk.

### Suggested direction
`npm audit fix`, then move to the current Vite and Vitest majors and check the multi-page build output and the `?url` worker import still work.

_From the full review of 25 Dec 2026 (main 9eb3151). Verify before acting._

## Acceptance gate

```bash
npm ci && npm run typecheck && npm test && npm run build && npm audit --audit-level=high
```
