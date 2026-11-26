'use strict'
// Ported from the source app's resolver tests (fixtures renamed to fictional
// parties), plus tests for the profile resolver used by the web app.
const test = require('node:test')
const assert = require('node:assert/strict')
const r = require('../src/resolvers.js')
const { SAMPLE_PROFILE } = require('../src/sample.js')

const ATTORNEY_INPUT = {
  representing: 'PLAINTIFF',
  attorney: { firstName: 'Morgan', lastName: 'Ellery', email: 'me@example.com', phone: '804-555-0199', vaBarNumber: '99999' },
  firm: { name: 'Ellery & Vance PLLC', address: '100 Example Avenue', city: 'Richmond', state: 'VA', zip: '23219', phone: '(804) 555-0142', email: 'office@example.com' },
  proSeParty: null
}

test('resolveSigner: attorney for plaintiff; firm contact wins', () => {
  const s = r.resolveSigner(ATTORNEY_INPUT)
  assert.equal(s.role, 'ATTORNEY_FOR_PLAINTIFF')
  assert.equal(s.name, 'Morgan Ellery')
  assert.equal(s.vsbNumber, '99999')
  assert.equal(s.address.firmName, 'Ellery & Vance PLLC')
  assert.equal(s.address.line1, '100 Example Avenue')
  assert.equal(s.phone, '(804) 555-0142')
  assert.equal(s.email, 'office@example.com')
})

test('resolveSigner: attorney for defendant', () => {
  assert.equal(r.resolveSigner(Object.assign({}, ATTORNEY_INPUT, { representing: 'DEFENDANT' })).role, 'ATTORNEY_FOR_DEFENDANT')
})

test('signerNameWithVSB', () => {
  assert.equal(r.signerNameWithVSB(r.resolveSigner(ATTORNEY_INPUT)), 'Morgan Ellery (VSB No. 99999)')
  const proSe = r.resolveSigner({
    representing: 'PLAINTIFF', attorney: null, firm: null,
    proSeParty: { name: 'Avery Quill', address: '12 Sample Road', city: 'Richmond', state: 'VA', zip: '23219', phone: '804-555-0101', email: null }
  })
  assert.equal(proSe.role, 'PLAINTIFF_PRO_SE')
  assert.equal(proSe.vsbNumber, null)
  assert.equal(r.signerNameWithVSB(proSe), 'Avery Quill')
})

test('resolveSigner: never guesses', () => {
  assert.throws(() => r.resolveSigner(Object.assign({}, ATTORNEY_INPUT, { firm: null })), r.MissingSignerError)
  assert.throws(() => r.resolveSigner({ representing: 'PLAINTIFF', attorney: null, firm: null, proSeParty: null }), r.MissingSignerError)
  assert.equal(r.resolveSigner.length, 1, 'pure function of one input')
})

test('resolveCourtLevel', () => {
  assert.equal(r.resolveCourtLevel({ courtLevel: 'CIRCUIT', courtName: 'General District Court' }), 'CIRCUIT')
  assert.equal(r.resolveCourtLevel({ courtName: 'Circuit Court of Example County' }), 'CIRCUIT')
  assert.equal(r.resolveCourtLevel({ courtName: 'Example General District Court' }), 'GENERAL_DISTRICT')
  assert.equal(r.resolveCourtLevel({ courtName: 'Example Juvenile and Domestic Relations District Court' }), 'JDR')
  assert.equal(r.resolveCourtLevel({ courtName: 'Some Court' }), null, 'no hint: null')
})

test('resolveCourtCounty', () => {
  assert.equal(r.resolveCourtCounty({ courtCounty: 'Example County', courtName: 'Circuit Court of Other City' }), 'Example County')
  assert.equal(r.resolveCourtCounty({ courtName: 'Circuit Court of Example County' }), 'Example County')
  assert.equal(r.resolveCourtCounty({ courtName: 'Example City General District Court' }), 'Example City')
  assert.equal(r.resolveCourtCounty({}), null)
})

test('resolveProfile: sample attorney profile', () => {
  const { values, warnings } = r.resolveProfile(SAMPLE_PROFILE, { now: new Date(2026, 10, 26) })
  assert.deepEqual(warnings, [])
  assert.equal(values['case.plaintiff'], 'Avery Quill')
  assert.equal(values['case.defendants'], 'Rowan Pike; Pike Hauling LLC')
  assert.deepEqual(values['case.defendantList'], ['Rowan Pike', 'Pike Hauling LLC'])
  assert.equal(values['case.courtLevel'], 'CIRCUIT')
  assert.equal(values['signer.role'], 'ATTORNEY_FOR_PLAINTIFF')
  assert.equal(values['signer.nameWithVSB'], 'Morgan Ellery (VSB No. 99999)')
  assert.equal(values['signer.street'], '100 Example Avenue, Suite 5')
  assert.equal(values['signer.phone'], '(804) 555-0142')
  assert.equal(values['signer.addressPhone'], '100 Example Avenue, Suite 5, Richmond, VA 23219, (804) 555-0142')
  assert.equal(values['signer.addressLine'], 'Ellery & Vance PLLC, 100 Example Avenue, Suite 5')
  assert.equal(values['defendant.fullAddress'], '400 Fictional Boulevard, Norfolk, VA 23510')
  assert.equal(values['defendant.nameAndAddress'], 'Rowan Pike, 400 Fictional Boulevard, Norfolk, VA 23510')
  assert.equal(values.today, '2026-11-26')
})

test('resolveProfile: pro se defendant signs with the defendant’s own details', () => {
  const p = JSON.parse(JSON.stringify(SAMPLE_PROFILE))
  p.signer = { type: 'pro_se', side: 'DEFENDANT' }
  const { values } = r.resolveProfile(p)
  assert.equal(values['signer.role'], 'DEFENDANT_PRO_SE')
  assert.equal(values['signer.name'], 'Rowan Pike')
  assert.equal(values['signer.nameWithVSB'], 'Rowan Pike')
  assert.equal(values['signer.cityStateZip'], 'Norfolk, VA 23510')
  assert.equal(values['signer.vsb'], '')
})

test('resolveProfile: missing signer is a warning, not a crash', () => {
  const { values, warnings } = r.resolveProfile({ case: { plaintiffs: 'Avery Quill' }, signer: { type: 'attorney', name: 'Morgan Ellery' } })
  assert.equal(values['signer.role'], null)
  assert.equal(values['signer.name'], '')
  assert.equal(warnings.length, 1)
  assert.match(warnings[0], /Cannot resolve signer/)
})
