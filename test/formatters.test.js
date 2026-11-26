'use strict'
// Ported from the source app's formatter tests (fixtures renamed to fictional
// parties), plus cases for the formats added in this repo.
const test = require('node:test')
const assert = require('node:assert/strict')
const f = require('../src/formatters.js')

const FIRM = { firmName: 'Ellery & Vance PLLC', line1: '100 Example Avenue', city: 'Richmond', state: 'VA', zip: '23219' }

test('formatPhone', () => {
  assert.equal(f.formatPhone('8045550142'), '(804) 555-0142')
  assert.equal(f.formatPhone('18045550142'), '(804) 555-0142')
  assert.equal(f.formatPhone('(804) 555-0142'), '(804) 555-0142')
  assert.equal(f.formatPhone('804.555.0142'), '(804) 555-0142')
  assert.equal(f.formatPhone('804-555-0142'), '(804) 555-0142')
  assert.equal(f.formatPhone('555-0142'), '555-0142', 'too few digits: unchanged')
  assert.equal(f.formatPhone('804555014'), '804555014', 'nine digits: unchanged')
  assert.equal(f.formatPhone('+44 20 7946 0958'), '+44 20 7946 0958', 'non-US: unchanged')
  assert.equal(f.formatPhone(''), '')
  assert.equal(f.formatPhone(null), '')
  assert.equal(f.formatPhone(undefined), '')
})

test('formatCityStateZip: US postal convention', () => {
  assert.equal(f.formatCityStateZip('Richmond', 'VA', '23219'), 'Richmond, VA 23219')
  assert.equal(f.formatCityStateZip('Richmond', null, '23219'), 'Richmond 23219')
  assert.equal(f.formatCityStateZip('', '', ''), '')
})

test('address blocks', () => {
  assert.equal(f.formatAddressSingleLine(FIRM), 'Ellery & Vance PLLC, 100 Example Avenue, Richmond, VA 23219')
  assert.equal(f.formatAddressSingleLine({ firmName: 'ACME', line1: '1 Main', line2: '', city: '', state: '', zip: '' }), 'ACME, 1 Main')
  assert.equal(f.formatAddressMultiline(FIRM), 'Ellery & Vance PLLC\r100 Example Avenue\rRichmond, VA 23219')
  assert.equal(f.formatAddressMultiline(Object.assign({ phone: '8045550142' }, FIRM), '\n'),
    'Ellery & Vance PLLC\n100 Example Avenue\nRichmond, VA 23219\n(804) 555-0142')
  assert.ok(f.formatAddressBlock(FIRM, { multiline: false }).includes(', '))
  assert.ok(f.formatAddressBlock(FIRM, { multiline: true }).includes('\r'))
})

test('formatCurrency and formatAmount', () => {
  assert.equal(f.formatCurrency(12345.67), '$12,345.67')
  assert.equal(f.formatCurrency('50000'), '$50,000.00')
  assert.equal(f.formatCurrency('$1,234.50'), '$1,234.50')
  assert.equal(f.formatCurrency('tbd'), 'tbd', 'unparseable: unchanged, never zeroed')
  assert.equal(f.formatCurrency(''), '')
  assert.equal(f.formatCurrency(-5), '-$5.00')
  assert.equal(f.formatAmount('1234567.891'), '1,234,567.89')
  assert.equal(f.formatAmount('$75,000'), '75,000.00')
  assert.equal(f.formatAmount('see attached'), 'see attached')
})

test('dates: ISO strings are local dates', () => {
  assert.equal(f.formatDateShort('2026-03-12'), '03/12/2026')
  assert.equal(f.formatDateNumeric('2026-03-12'), '3/12/2026')
  assert.equal(f.formatDateLong('2026-03-12'), 'March 12, 2026')
  assert.equal(f.formatDateLong('3/12/2026'), 'March 12, 2026')
  assert.equal(f.formatWeekday('2026-03-12'), 'Thursday')
  assert.equal(f.formatDateShort('not-a-date'), 'not-a-date')
  assert.equal(f.formatDateShort('2026-02-30'), '2026-02-30', 'impossible date: unchanged')
  assert.equal(f.formatDateLong(''), '')
})

test('formatTime', () => {
  assert.equal(f.formatTime('14:05'), '2:05 PM')
  assert.equal(f.formatTime('00:30'), '12:30 AM')
  assert.equal(f.formatTime('12:00'), '12:00 PM')
  assert.equal(f.formatTime('9:15 am'), '9:15 AM')
  assert.equal(f.formatTime('noon'), 'noon')
})

test('todayISO uses local date parts', () => {
  assert.equal(f.todayISO(new Date(2026, 0, 5)), '2026-01-05')
})

test('formatNameCaps', () => {
  assert.equal(f.formatNameCaps('Morgan Ellery'), 'MORGAN ELLERY')
})

test('distributeNames: fit and overflow', () => {
  assert.deepEqual(f.distributeNames(['A'], 2), ['A', ''])
  assert.deepEqual(f.distributeNames(['A', 'B'], 2), ['A', 'B'])
  assert.deepEqual(f.distributeNames(['A', 'B', 'C'], 2), ['A', 'B; C'])
  assert.deepEqual(f.distributeNames([], 3), ['', '', ''])
})

test('applyFormat dispatches by name', () => {
  assert.equal(f.applyFormat('phone', '8045550142'), '(804) 555-0142')
  assert.equal(f.applyFormat('date-long', '2026-03-12'), 'March 12, 2026')
  assert.equal(f.applyFormat(undefined, 'as-is'), 'as-is')
  assert.throws(() => f.applyFormat('nope', 'x'), /Unknown format/)
})
