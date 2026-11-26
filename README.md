# virginia-court-forms

Fill official Virginia circuit court PDF forms (and the federal SF-95) in your browser, using a fixed, tested field map. No server and no AI.

Extracted from AttorneyOS, a Virginia personal-injury litigation app (2025–2026).

**Demo:** https://kvngnsn.github.io/virginia-court-forms/

## What it does

- Lists 20 forms: 19 official Virginia circuit court forms plus the federal SF-95 (FTCA claim).
- Builds a plain HTML form for each PDF. Every fillable field gets a human label copied from the printed form, and fields are grouped the way the paper form groups them. Field types are text, date, time, checkbox, one-of-several boxes, and radio buttons.
- A shared **case profile** (case number, court, parties, who signs) pre-fills matching fields on every form, for example the signer role boxes, the "Name (VSB No. …)" line and the address block.
- Fills the **unmodified official PDF** in the browser with pdf-lib, then downloads it. The output stays fillable. Empty inputs leave the field blank; the tool never invents a value.
- Everything runs on your device. Nothing is uploaded. The profile is kept in memory unless you tick "Remember on this device" (browser storage).

## Quick start

- Use the demo link above, or run the app locally. It must be served over http, because browsers block `fetch` on `file://`:

  ```sh
  python3 -m http.server -d docs 8000   # then open http://localhost:8000
  ```

  If you open `docs/index.html` straight from disk, the app asks you to pick the blank PDF from `docs/forms/`.
- Use it from Node: `const { forms, engine, resolvers } = require('./src')`, then `engine.fillForm(PDFLib, blankBytes, def, values)`.

## Supported forms

All rows are **mapped**: every fillable field in the PDF has a reviewed label (the tests enforce this; see below). A few fields have no printed label on the form itself. They are marked **verify** in the app and listed here.

| Form | Title | Revision (printed) | Fields | Status |
|---|---|---|---|---|
| CC-1416 | Cover Sheet for Filing Civil Actions | 02/23, 01/24 | 125 | mapped |
| CC-1433 | Notice of Commencement of Action and Request for Waiver of Service of Process | 07/26 | 26 | mapped; verify `User.CB04`, `User.Undersigned` |
| CC-1406 | Acceptance/Waiver of Service of Process and Waiver of Future Service of Process and Notice | 07/19 | 24 | mapped |
| CC-1407 | Service Other Than by Virginia Sheriff | 07/22 | 13 | mapped |
| CC-1418 | Affidavit for Service of Process on the Secretary of the Commonwealth | 07/25, 11/07 | 29 | mapped; verify `User.Code` |
| CC-1435 | Affidavit for Order of Publication | 07/22, 07/26 | 20 | mapped |
| CC-1342 | Subpoena for Witness (criminal, Rule 3A:12(a)) | 07/13 | 14 | mapped |
| CC-1414 | Petition for Proceeding in Civil Case Without Payment of Fees or Costs | 07/26 | 58 | mapped; verify `User.PayPeriod` |
| CC-1345 | Notice of Appeal from Trial Court | 01/24, 07/25 | 28 | mapped |
| CC-1480 | Notice of Claim of Lien for Attorney Fees | 07/23 | 50 | mapped |
| CC-1420 | Confession of Judgment / Certificate of Clerk | 11/15, 01/06 | 24 | mapped |
| CC-1481 | Summons to Answer Interrogatories | 07/26 | 27 | mapped; verify `User.PlaintiffAddress1–3`, `User.Defendant2` |
| CC-1485 | Suggestion for Summons in Garnishment | 07/26 | 38 | mapped |
| CC-1486 | Garnishment Summons | 07/26 | 50 | mapped |
| CC-1478 | Writs of Possession and Fieri Facias in Detinue | 7/05, 12/05 | 67 | mapped; verify `User.Other1`, `User.Other2` |
| CC-1462 | Judgment Lien Docket – Subsequent Entries | 07/21 | 38 | mapped |
| CC-1463 | Authorization for Entry of Satisfaction of Judgment and/or Release of Judgment Lien | 07/16 | 17 | mapped |
| CC-1501 | Certificate of Partial Satisfaction | 10/19 | 18 | mapped; verify `User.Trustees2` |
| CC-1505 | Certificate and Affidavit of Satisfaction | 10/19 | 13 | mapped |
| SF-95 | Claim for Damage, Injury, or Death (federal, not a court form) | REV. 2/2007 | 36 | mapped |

[`docs/forms/INDEX.md`](docs/forms/INDEX.md) lists each PDF's SHA-256 and source URL. On 2026-11-26 every file was byte-identical to the copy served at its source URL, and blank.

**Not included:** CC-1437 (Subpoena Duces Tecum): the official PDF has no fillable fields. IRS Form 4506-C: not a court form. CC-1400, CC-1464, CC-1477: the source app never had working copies.

### Mapped vs. raw: what changed from the source

The source app mostly filled these PDFs by asking an AI model to read the printed labels. Only CC-1433 had a deterministic field map, and that map targets an older layout: the 07/26 revision renamed its signature-block fields. Several labels in the source tests were also wrong. For example, CC-1407 `CB01` is "Summons and Complaint", not "personal service", and CC-1418 `User.Code` is a statute subsection, not a bar number. So no raw field names are shown as labels here. Each map was rebuilt from the current PDF in three steps:

1. List every widget, with its on-state and position, from the PDF.
2. Copy each label from the printed text next to that widget.
3. Check the result twice. A script compared each box label with the text printed beside it: 287 of 298 matched, and the other 11 are boxes with no printed words (or a bare "No"). A full test fill was also rendered and checked by eye.

## How it works

- `src/forms/<id>.js`: one definition per form. Each field has the exact PDF field `name`, a `label`, a `type`, an optional `format` (`date-short`, `date-numeric`, `date-long`, `time`, `currency`, `amount`, `phone`), an optional `source` from the case profile, and a `verify` note where the form prints no label.
- `src/resolvers.js`: turns the profile into source values. Ported from the source app: `resolveSigner`, `signerNameWithVSB`, `resolveCourtLevel` and `resolveCourtCounty`. If the signer cannot be determined, its fields stay blank. Court level is never guessed.
- `src/formatters.js`: phone, money, date, time, name and address formatting (ported), plus `distributeNames` for multi-line party captions.
- `src/engine.js`: turns UI values into write operations and writes them with pdf-lib.
  - Virginia forms often use one checkbox field with several widgets as a radio group. The engine checks a widget by its own on-state name, never by position, and turns the other widgets off.
  - Some groups include a hidden "nothing selected" widget, named `0`. It is documented per field as a `marker`. On CC-1485, `0` is the visible 50% box instead, which is why widgets are chosen by name.
  - It reports filled, skipped, missing and rejected fields. A value longer than a field's max length is rejected. A character Helvetica cannot draw becomes `?` instead of breaking the save.
- `docs/`: the Pages app. `index.html`, `app.js` and `style.css` are plain files. `vcf.js` is `src/` concatenated by `npm run build`. pdf-lib is vendored as `docs/vendor/pdf-lib-1.17.1.min.js` (MIT; license in `docs/vendor/`). Nothing loads from a CDN.

## Add a form

1. Download the blank PDF from vacourts.gov into `docs/forms/<id>.pdf`. Confirm it is blank and has AcroForm fields (`node scripts/inspect.js docs/forms/<id>.pdf`). XFA-only PDFs cannot be filled.
2. Create `src/forms/<id>.js`, copying an existing definition. Map **every** field the inspector lists, except buttons. Copy each label from the printed form. For a multi-widget checkbox, use `type: 'choice'` with one option per on-state, and list any hidden widget in `markers`. Mark unlabeled blanks with `verify`.
3. Add the id to `FORM_IDS` in `src/index.js` and a row to `docs/forms/INDEX.md`: number, title, printed revision, file name, SHA-256 (`shasum -a 256`) and source URL.
4. Run `npm run build && npm test`. The definitions test fails on any unmapped, misspelled or wrong-type field, a wrong max length, a pre-filled PDF, or a hash mismatch.
5. Fill a test copy in the app, open it in a PDF viewer, and check that every value landed in the right blank.

## Tests

```sh
npm test        # node --test test/*.test.js  (Node 18+; no npm install needed)
```

Tests load the same vendored pdf-lib file the browser uses. 77 tests cover:

- **Formatters and resolvers:** ported from the source app, with fictional fixtures.
- **Definition vs. PDF:** for every form, full coverage, field types, widget on-states, multiline and max-length flags, a blank PDF, and an INDEX.md hash match.
- **Synthetic fill:** every field of every PDF is filled, saved and reloaded, and each value is checked as it reads back.
- **Profile defaults:** signer and court logic, including an end-to-end CC-1433 fill against the current PDF.
- **Bundle:** `docs/vcf.js` is up to date and loads as a plain browser script.

## Limits and "verify" notes

- Field maps and blank PDFs are as of the source snapshot, November 2026 (PDFs re-checked against vacourts.gov on 2026-11-26). Official forms change, so **check vacourts.gov for the current revision before filing.** If the court changes a form, `npm test` will not notice until you replace the PDF.
- The tool does not compute deadlines, fees, totals or eligibility, and does not choose a case type. Calculated boxes (for example, Total Balance Due) are not recalculated. Their blank default of 0 is replaced only if you enter a value.
- Signatures, notary jurats, clerk blocks and sheriff's returns are mostly not fillable fields; complete them by hand.
- Single-line PDF fields clip long text, and only Latin-1 (WinAnsi) characters print.
- CC-1478 is a 2005 revision; confirm it is still current.
- SF-95's XFA layer is removed when filling, so the output is a plain AcroForm PDF.

## Disclaimer

Not legal advice. Filled forms are drafts for attorney review; verify every value and the form revision against official sources (vacourts.gov, gsa.gov) before filing. Not affiliated with the Supreme Court of Virginia, any court, or any government agency.

Filled forms can contain sensitive data: Social Security numbers (CC-1485, CC-1486, CC-1462) and injury or medical details (SF-95). The app runs locally. Do not send filled forms or protected health information to third-party services without authorization.

## License

MIT, Copyright (c) 2026 kvngnsn. See [LICENSE](LICENSE). The PDFs in `docs/forms/` are official government forms, included unmodified for convenience. pdf-lib and its bundled dependencies are MIT/zlib licensed (see `docs/vendor/pdf-lib-1.17.1.LICENSE.txt`).
