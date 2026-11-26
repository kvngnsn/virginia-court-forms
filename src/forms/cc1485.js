/* CC-1485 field map. Labels transcribed from the printed form, revision 07/26. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  function amt (name, label) { return t(name, label + ' $', { format: 'amount', maxLength: 12 }) }
  const def = {
    id: 'cc1485',
    number: 'CC-1485',
    title: 'Suggestion for Summons in Garnishment',
    court: 'Circuit Court',
    authority: 'Va. Code § 8.01-511',
    revision: '07/26',
    pdf: 'forms/cc1485.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1485.pdf',
    status: 'mapped',
    notes: [
      'The form asks for the judgment debtor’s Social Security number. Use this tool offline and do not share filled PDFs that contain one.',
      'The attorney-name field holds only 20 characters in the PDF.',
      'On this form the 50% box is a real option (its on-state happens to be named “0”).'
    ],
    sections: [
      {
        title: 'Court',
        fields: [
          t('CaseNo', 'Case No.', { source: 'case.caseNumber' }),
          {
            name: 'User.CB01', label: 'In the Circuit Court of the', type: 'choice',
            options: [{ on: '1', label: 'City' }, { on: '2', label: 'County' }]
          },
          t('CourtName', 'City/County of', { source: 'case.courtLocality' })
        ]
      },
      {
        title: 'Judgment creditor and debtor',
        fields: [
          t('JudgmentCreditorName', 'Judgment creditor – name', { source: 'case.plaintiff' }),
          t('JudgmentCreditorAddress', 'Judgment creditor – address', { source: 'plaintiff.fullAddress' }),
          t('JudgmentCreditorEmail', 'Judgment creditor – email address', { source: 'plaintiff.email' }),
          t('JudgmentCreditorTelephoneNo', 'Judgment creditor – telephone no.', { format: 'phone', source: 'plaintiff.phone' }),
          t('JudgmentDebtorName', 'Judgment debtor – name', { source: 'case.defendant' }),
          t('JudgmentDebtorAddress', 'Judgment debtor – address', { source: 'defendant.fullAddress' }),
          t('JudgmentDebtorEmail', 'Judgment debtor – email address', { source: 'defendant.email' }),
          t('JudgmentDebtorTelephoneNo', 'Judgment debtor – telephone no.', { format: 'phone', source: 'defendant.phone' }),
          t('SSN', 'Judgment debtor – Social Security no. (XXX-XX-XXXX)')
        ]
      },
      {
        title: 'Judgment creditor’s attorney',
        fields: [
          t('CreditorsAttyName', 'Name (20 characters max)', { maxLength: 20, source: 'signer.name' }),
          t('CreditorsAttyAddress', 'Address', { source: 'signer.addressPhone' }),
          t('CreditorsAttyEmail', 'Email address', { source: 'signer.email' }),
          t('CreditorsAttyPhoneNo', 'Telephone no.', { format: 'phone', source: 'signer.phone' }),
          t('CreditorsAttyVSB', 'VSB No.', { maxLength: 16, source: 'signer.vsb' })
        ]
      },
      {
        title: 'Suggested garnishee and statement',
        fields: [
          t('Garnishee', 'Suggested garnishee (if the employer: name, and whether a corporation or trade name)', { multiline: true }),
          amt('Principal', 'Judgment principal'),
          amt('Credits', 'Credits'),
          amt('Interest', 'Interest'),
          amt('JudgmentCosts', 'Judgment costs'),
          amt('AttyFees', 'Attorney’s fee'),
          amt('GarnishmentCosts', 'Garnishment costs'),
          amt('TotalBalance', 'Total balance due')
        ]
      },
      {
        title: 'Original judgment',
        fields: [
          t('Date1', 'Date of judgment', { type: 'date', format: 'date-numeric' }),
          t('Date2', 'Date execution delivered', { type: 'date', format: 'date-numeric' }),
          t('InstrumentNo', 'Instrument No.'),
          t('Date3', 'Judgment docketed in this court – date docketed', { type: 'date', format: 'date-numeric' }),
          t('BPInstrumentNo', 'Book/page/instrument no.')
        ]
      },
      {
        title: 'Maximum portion of disposable earnings subject to garnishment',
        fields: [
          { name: 'User.CB1', label: 'Support (if not specified, then 50%)', type: 'checkbox' },
          {
            name: 'User.CB02', label: 'Percentage', type: 'choice',
            options: [
              { on: '0', label: '50%' },
              { on: '1', label: '55%' },
              { on: '2', label: '60%' },
              { on: '3', label: '65%' },
              { on: '4', label: 'State taxes, 100%' }
            ]
          }
        ]
      },
      {
        title: 'Basis and certification',
        fields: [
          {
            name: 'User.CB07', label: 'This is a garnishment against', type: 'choice',
            options: [
              { on: '1', label: 'the judgment debtor’s wages, salary or other compensation' },
              { on: '2', label: 'some other debt due or property of the judgment debtor (specify below)' }
            ]
          },
          t('Facts1', 'Other debt or property – specifically'),
          {
            name: 'User.CB03', label: 'I certify that', type: 'choice',
            options: [
              { on: '1', label: '(1) Based on a judgment on which a prior summons was issued but not fully satisfied' },
              { on: '2', label: '(2) No summons issued on this creditor’s suggestion against this debtor within 18 months (other than (1))' },
              { on: '3', label: '(3) Judgment for necessary food, rent, shelter, utilities, drugs or medical care' },
              { on: '4', label: '(4) Judgment for a debt to refinance a lawful loan by an authorized lender' },
              { on: '5', label: '(5) Judgment on an obligation as endorser or comaker on a lawful note' },
              { on: '6', label: '(6) Judgment for a debt or debts reaffirmed after bankruptcy' }
            ]
          },
          { name: 'User.CB04', label: 'I made a diligent good-faith effort to get the debtor’s Social Security number and could not', type: 'checkbox' },
          t('Date4', 'Date submitted', { type: 'date', format: 'date-numeric', source: 'today' }),
          {
            name: 'User.CB05', label: 'Signed as', type: 'choice', source: 'signer.role',
            options: [
              { on: '1', label: 'JUDGMENT CREDITOR', when: ['PLAINTIFF_PRO_SE'] },
              { on: '2', label: 'AGENT' },
              { on: '3', label: 'ATTORNEY', when: ['ATTORNEY_FOR_PLAINTIFF'] }
            ]
          }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
