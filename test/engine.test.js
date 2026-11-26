'use strict'
// Profile-driven defaults: the deterministic replacement for the source app's
// signer/court logic. Includes an end-to-end CC-1433 regression against the
// CURRENT (07/26) PDF.
const test = require('node:test')
const assert = require('node:assert/strict')
const { PDFLib, VCF, pdfBytes, loadPdf } = require('./helpers')

const { engine, resolvers } = VCF
const { SAMPLE_PROFILE } = VCF.sample
const NOW = { now: new Date(2026, 10, 26) }

function clone (o) { return JSON.parse(JSON.stringify(o)) }
function defaults (id, profile) {
  return engine.initialValues(VCF.getForm(id), resolvers.resolveProfile(profile, NOW).values)
}

test('CC-1433: attorney for plaintiff ticks only the attorney boxes', () => {
  const v = defaults('cc1433', SAMPLE_PROFILE)
  assert.equal(v['User.CB01'], '1', 'Circuit Court')
  assert.equal(v['User.CB02'], '2', 'attorney for plaintiff')
  assert.equal(v['User.CBRoleAtt'], true)
  assert.equal(v['User.CBRolePlt'], false)
  assert.equal(v['User.CBAddAtt'], true)
  assert.equal(v['User.CBEmailPlt'], false)
  assert.equal(v['User.Name'], 'Morgan Ellery (VSB No. 99999)')
  assert.equal(v['User.Address'], '100 Example Avenue, Suite 5, Richmond, VA 23219, (804) 555-0142')
  assert.equal(v['User.Defendant'], 'Rowan Pike; Pike Hauling LLC')
  assert.equal(v['User.Date4'], '2026-11-26')
  assert.equal(v['User.CB03'], false, 'no source: left for the user')
})

test('CC-1433: pro se plaintiff ticks only the plaintiff boxes', () => {
  const p = clone(SAMPLE_PROFILE)
  p.signer = { type: 'pro_se', side: 'PLAINTIFF' }
  const v = defaults('cc1433', p)
  assert.equal(v['User.CB02'], '1')
  assert.equal(v['User.CBRolePlt'], true)
  assert.equal(v['User.CBRoleAtt'], false)
  assert.equal(v['User.Name'], 'Avery Quill', 'no VSB suffix for pro se')
})

test('CC-1433: court level from the court name; unknown stays blank', () => {
  const p = clone(SAMPLE_PROFILE)
  p.case.courtLevel = ''
  p.case.courtName = 'Example County General District Court'
  assert.equal(defaults('cc1433', p)['User.CB01'], '2')
  p.case.courtName = 'Example Court'
  assert.equal(defaults('cc1433', p)['User.CB01'], '', 'never guesses')
})

test('CC-1416: role choices and two-line party captions', () => {
  const p = clone(SAMPLE_PROFILE)
  p.case.defendants = 'Rowan Pike\nPike Hauling LLC\nThird Example Co.'
  const v = defaults('cc1416', p)
  assert.equal(v['User.CBUndersigned1'], '3', 'attorney for')
  assert.equal(v['User.CBUndersigned2'], '1', '… plaintiff')
  assert.equal(v['User.CBRole'], '3')
  assert.equal(v['User.InRe'], 'Rowan Pike')
  assert.equal(v['User.InRe2'], 'Pike Hauling LLC; Third Example Co.', 'overflow joins on the last line')
  assert.equal(v['User.CB38'], false, 'case type is never inferred')
})

test('CC-1418: attorney signs as party’s attorney', () => {
  const v = defaults('cc1418', SAMPLE_PROFILE)
  assert.equal(v['User.CB8'], true)
  assert.equal(v['User.CB7'], false)
  assert.equal(v['User.VerificationCB'], false, 'never pre-checked')
  assert.equal(v['User.CityState2'], 'Norfolk, VA 23510')
})

test('every source a definition names is produced by resolveProfile', () => {
  const produced = new Set(Object.keys(resolvers.resolveProfile(SAMPLE_PROFILE, NOW).values))
  for (const def of VCF.forms) {
    for (const f of engine.listFields(def)) {
      if (f.source) assert.ok(produced.has(f.source), def.number + ' ' + f.name + ' source ' + f.source)
    }
  }
})

test('CC-1433 end to end: profile defaults fill the current PDF correctly', async () => {
  const def = VCF.getForm('cc1433')
  const values = defaults('cc1433', SAMPLE_PROFILE)
  const { bytes, report } = await engine.fillForm(PDFLib, pdfBytes(def), def, values)
  assert.deepEqual(report.errors, [])
  const read = engine.readValues(PDFLib, await loadPdf(bytes), def)
  assert.deepEqual(read['User.CB01'].selected, ['1'], 'Circuit checked, GDC not')
  assert.deepEqual(read['User.CB02'].selected, ['2'], 'attorney for plaintiff, not plaintiff')
  assert.deepEqual(read['User.CBRoleAtt'].selected, ['2'], 'ATTORNEY box checked (its on-state is "2")')
  assert.deepEqual(read['User.CBRolePlt'].selected, [])
  assert.equal(read['User.Name'], 'Morgan Ellery (VSB No. 99999)')
  assert.equal(read['User.Date4'], '11/26/2026')
  assert.equal(read['User.CourtName'], 'Example County')
})
