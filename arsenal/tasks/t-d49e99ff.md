---
id: t-d49e99ff
title: "Review the scope of the browser storage behind 'Remember me'"
label: "remember-me storage scope"
priority: 5
tags: [needs-decision, rethink]
touches: [src/generator/generator-app.ts, src/lib/theme.ts, status/handoff.md]
---

**Severity:** medium · **Kind:** hardening / rethink — **needs the maintainer's decision**

**Where:** `RKEY`, `COLEGI_KEY`, `PBKEY` in `src/generator/generator-app.ts`; `THEME_KEY` in `src/lib/theme.ts`.

### Finding
With "Remember me" ticked, the holder's name, NIF and address are kept in browser storage. Review how that storage is scoped on the current hosting and whether it matches the page's privacy promise. The details and the options were given to the maintainer outside this public repository.

### Decision needed
Which option to take (see the maintainer's notes). Do not start before that choice.

_From the full review of 25 Dec 2026 (main 9eb3151). Verify before acting._

## Acceptance gate

```bash
npm run typecheck && npm test
```
