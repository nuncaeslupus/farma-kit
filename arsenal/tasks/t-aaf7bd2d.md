---
id: t-aaf7bd2d
title: "Decide whether the stamp accepts entity tax numbers, not only personal NIF/NIE"
label: "stamp NIF for entities"
priority: 10
tags: [needs-decision]
touches: [src/lib/validation.ts, src/lib/i18n.ts, tests/validation.test.ts]
---

**Severity:** medium · **Kind:** bug or intended limit — **needs the maintainer's decision**

**Where:** `src/lib/validation.ts` `isNif` / `VAL.nif`; the submit handler in `src/generator/generator-app.ts` blocks on it.

### Finding
`isNif` accepts DNI, NIE and K/L/M numbers only. A letter-first entity number (for example `E12345678`, the form a co-owned pharmacy run as a comunidad de bienes uses) is rejected, and because the field is mandatory once "stamp data" is ticked, that pharmacy cannot generate the stamp at all. There is no override.

### Decision needed
Is the stamp always in the name of one natural person (then this is correct, and the error text should say so), or do co-owned pharmacies stamp with the entity's number?

### Default if no answer
Accept a valid entity NIF too (control digit/letter check), keep the error for anything else, add tests.

_From the full review of 25 Dec 2026 (main 9eb3151). Verify before acting._

## Acceptance gate

```bash
npm run typecheck && npx vitest run tests/validation.test.ts
```
