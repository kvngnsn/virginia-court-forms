/* CC-1505 field map. Labels transcribed from the printed form, revision 10/19. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  const def = {
    id: 'cc1505',
    number: 'CC-1505',
    title: 'Certificate and Affidavit of Satisfaction',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 55.1-339 to 55.1-345',
    revision: '10/19',
    pdf: 'forms/cc1505.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1505.pdf',
    status: 'mapped',
    notes: ['The authorized signer’s signature, the jurat and the recording block are not fillable.'],
    sections: [
      {
        title: 'Record referenced',
        fields: [
          t('CourtName', 'Circuit Court (locality) where the record is located'),
          t('DateOfDeed', 'Date', { type: 'date', format: 'date-short' }),
          {
            name: 'User.CB01', label: 'Date is of', type: 'choice', markers: ['0'],
            options: [{ on: '1', label: 'Deed of trust' }, { on: '2', label: 'Other lien' }]
          },
          t('BookNo', 'Deed book no.', { maxLength: 10 }),
          t('PageNo', 'Page no.', { maxLength: 10 }),
          t('InstrumentNo', 'Instrument number', { maxLength: 17 }),
          t('RefNumber', 'Parcel identification number/tax map number'),
          t('Grantor', 'Name(s) of grantor(s)/maker(s)'),
          t('Trustees', 'Name(s) of trustee(s)'),
          t('Amounts', 'Amounts and total of note(s) $', { format: 'amount' })
        ]
      },
      {
        title: 'Certificate',
        fields: [
          t('DateIssued', 'Date', { type: 'date', format: 'date-short' }),
          {
            name: 'User.CB02', label: 'Signer is', type: 'choice', markers: ['0'],
            options: [
              { on: '1', label: 'Lien creditor' },
              { on: '2', label: 'Settlement agent (RESA registration no. below; affidavit and notice of intent attached)' },
              { on: '3', label: 'Title insurance company (affidavit and notice of intent attached)' }
            ]
          },
          t('RegNo1', 'Settlement agent RESA registration no.')
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
