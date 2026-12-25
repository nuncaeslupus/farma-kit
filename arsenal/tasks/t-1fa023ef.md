---
id: t-1fa023ef
title: "Keep Roman numerals, acronyms and apostrophes right when title-casing the address"
label: "address title-case"
priority: 10
touches: [src/lib/validation.ts, tests/validation.test.ts]
---

**Severity:** medium · **Kind:** bug (confirmed by running `titleCase`)

**Where:** `src/lib/validation.ts` `titleCase`, used for the address and the city in `src/generator/generator-app.ts` (`generate`).

### Finding
`titleCase` lowercases the whole string first, then capitalises each word. The stamp address is always passed through it, with no way to opt out, so what prints on the official sheet is wrong for common street names:

- `Avinguda Pius XII` prints `Avinguda Pius Xii`; `Carles III` prints `Carles Iii`; `ctra. N-II km 5` prints `Ctra. N-Ii Km 5`.
- A typographic apostrophe (phones type `’`) breaks the elision rule: `Plaça d’Espanya` prints `Plaça D’Espanya` (only the straight `'` is handled).

### Suggested direction
Do not lowercase what the user typed in mixed case; only re-case input that is ALL CAPS or all lowercase, keep Roman numerals (`^[IVXLCDM]+$`) and tokens with digits or hyphenated capitals as typed, and treat `’` like `'`. Add the cases above to `tests/validation.test.ts`.

_From the full review of 25 Dec 2026 (main 9eb3151). Verify before acting._

## Acceptance gate

```bash
npm run typecheck && npx vitest run tests/validation.test.ts
```
