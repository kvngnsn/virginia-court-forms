/* CC-1501 field map. Labels transcribed from the printed form, revision 10/19. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  const def = {
    id: 'cc1501',
    number: 'CC-1501',
    title: 'Certificate of Partial Satisfaction',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 55.1-339 to 55.1-345',
    revision: '10/19',
    pdf: 'forms/cc1501.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1501.pdf',
    status: 'mapped',
    notes: ['The holder signature, jurat and recording block are not fillable.'],
    sections: [
      {
        title: 'Record referenced',
        fields: [
          t('City', 'Circuit Court (locality) where the record is located'),
          t('DeedDate', 'Date of deed of trust/mortgage/other lien', { type: 'date', format: 'date-short' }),
          t('DeedBookNo', 'Deed book no.'),
          t('DeedPageNo', 'Page no.'),
          t('InstrumentNo', 'Instrument no.'),
          t('TaxMapReferenceNumber', 'Parcel identification number/tax map number'),
          t('Grantors', 'Name(s) of grantor(s)'),
          t('Trustees', 'Name(s) of trustee(s)'),
          t('Trustees2', 'Name(s) of maker(s) or grantee(s) (mark which below)', {
            verify: 'Unlabeled line above the Maker(s) / Grantee(s) boxes. The PDF names it Trustees2.'
          }),
          { name: 'User.CB01', label: 'Maker(s) of note(s), bond(s) or other evidence(s) of debt', type: 'checkbox' },
          { name: 'User.CB02', label: 'Grantee(s) if no separate evidence(s) of debt', type: 'checkbox' },
          t('Dates', 'Date(s) of note(s)'),
          t('Amounts', 'Amounts and total of note(s) $', { format: 'amount', maxLength: 16 })
        ]
      },
      {
        title: 'Partial release',
        fields: [
          t('PropertyDescription', 'Lien released insofar as it applies to (description of property)'),
          t('DeedBookNo2', 'Recorded in deed book', { maxLength: 12 }),
          t('DeedPageNo2', 'At page', { maxLength: 11 }),
          t('InstrumentNo2', 'Or instrument no.', { maxLength: 11 }),
          t('Date2', 'Date', { type: 'date', format: 'date-short' })
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
