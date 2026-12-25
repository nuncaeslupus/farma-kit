---
id: t-dd89a67d
title: "Review roll-up: small findings from the 25 Dec review"
label: "review roll-up"
priority: 5
touches: [src/**, status/handoff.md, public/postal/**, .github/workflows/**]
---

**Severity:** low · **Kind:** roll-up; each bullet can be done alone

- **Double space lost.** `generate()` builds `cpCity` as `CP␠␠City`, but `wrapLines` splits on whitespace and rejoins with one space, so the intended gap never prints. Decide which is wanted and make code and sample agree.
- **Hand-typed town wiped.** `lookupCity` clears the town when it is not in the postal list for the code. The list is by municipality, so a locality typed by hand (for example `S'Agaró` under 17250) is erased when the postal code is edited afterwards.
- **Postal data has no provenance.** `public/postal/cp-cities.json` (11,048 codes) has no source, date, licence or generator script in the repo. Record them, and add the script.
- **No upper limit on sheets.** 9,999 pages are accepted; 2,000 pages took 6 s in Node and run on the main thread with a progress bar that cannot repaint. Cap the count (or warn above a few hundred).
- **Past month in the same year never warns.** `computeWarning` only warns for a past YEAR, so in January the usual "print December's sheets" case warns, while a months-old month in the same year does not.
- **Error texts keep the old language** after the in-place language switch (they are written once into `.field-err`).
- **Custom template key reads any element.** The `default:` branch of `generate()` reads `#<key>` from the form, so a key named like an existing id (`remember`, `segell`, `colegi`) prints that control's value.
- **Decomposed accents.** Input is not normalised to NFC; a pasted `e` + combining accent passes the glyph check but pdf-lib does no mark positioning (not confirmed on paper).
- **Comb glyph width unchecked.** A multi-cell field never checks that the glyph fits its cell at the template's font size.
- **Actions pinned by tag**, not by commit SHA, in `ci.yml` and `pages.yml`.
- **Two handover files.** `status/handoff.md` is the real one but its Status section still describes two shells and one template era; `arsenal/session/handover.md` is an empty form. Refresh the first.

_From the full review of 25 Dec 2026 (main 9eb3151). Verify before acting._

## Acceptance gate

```bash
npm run typecheck && npm test
```
