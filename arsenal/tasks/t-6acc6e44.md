---
id: t-6acc6e44
title: "Add a browser test of the real form-to-PDF path"
label: "form to PDF browser test"
priority: 5
touches: [tests/**, package.json, .github/workflows/ci.yml]
---

**Severity:** medium · **Kind:** test gap

**Where:** `tests/` (8 files, all on `src/lib`, the editor engine and static shells).

### Finding
The 1,419-line generator component, which holds the submit validation, the stamp on/off logic that decides whether personal data is printed, the page numbering and the "remember me" restore, runs in no test. Regressions here print wrong data on official sheets.

### Suggested direction
One Playwright spec against `vite preview`: pick Barcelona, fill UP/month/pages, generate, read the PDF text back (pdfjs is already a dev dependency) and assert the comb values and page numbers; repeat with the stamp ticked; assert the stamp fields are absent when it is not ticked; reload with "remember me" and assert the restore. Run it on pull requests only if CI time matters.

_From the full review of 25 Dec 2026 (main 9eb3151). Verify before acting._

## Acceptance gate

```bash
npm run typecheck && npm test && npx playwright test
```
