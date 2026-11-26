/* CC-1420 field map. Labels transcribed from the printed form, page one 11/15, page two 01/06. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  function fee (name, label) { return t(name, label + ' $', { format: 'amount' }) }
  const def = {
    id: 'cc1420',
    number: 'CC-1420',
    title: 'Confession of Judgment / Certificate of Clerk',
    court: 'Circuit Court (clerk’s office)',
    authority: 'Va. Code §§ 8.01-431, 8.01-433, 8.01-436, 8.01-437, 8.01-438, 17.1-124',
    revision: '11/15 (p.1), 01/06 (p.2)',
    pdf: 'forms/cc1420.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1420.pdf',
    status: 'mapped',
    notes: [
      'Fee amounts are not computed or suggested. Check the current fee schedule with the clerk.',
      'Signatures, the attorney-in-fact boxes and the Certificate of Clerk are not fillable.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          t('CaseNo', 'Case No.', { source: 'case.caseNumber' }),
          t('Court', 'In the Clerk’s Office of the Circuit Court of (locality), Virginia', { source: 'case.courtLocality' })
        ]
      },
      {
        title: 'Creditors and debtors',
        fields: [
          t('Creditor', 'Creditor(s) – line 1'),
          t('Creditor2', 'Creditor(s) – line 2'),
          t('Creditor3', 'Creditor(s) – line 3'),
          t('Creditor4', 'Creditor(s) – line 4'),
          t('Debtor', 'Debtor(s) – line 1'),
          t('Debtor2', 'Debtor(s) – line 2'),
          t('Debtor3', 'Debtor(s) – line 3'),
          t('Debtor4', 'Debtor(s) – line 4')
        ]
      },
      {
        title: 'Confession',
        fields: [
          t('Sum', 'In the sum of $', { format: 'amount' }),
          t('Sum2', 'Sum in words (… dollars)'),
          t('Percent', 'Interest rate (%)'),
          t('Date', 'Interest from (date)', { type: 'date', format: 'date-short' })
        ]
      },
      {
        title: 'Costs statement',
        fields: [
          fee('Writ', 'Writ Tax'),
          fee('ClerkFee', 'Clerk’s Fees'),
          fee('DocketingFee', 'Docketing Fee'),
          fee('TrustFee', 'Tech Trust Fund Fee'),
          fee('SheriffsFee', 'Sheriff’s Fee'),
          fee('MailFee', 'Registered/Certified Mail'),
          fee('LegalAidFee', 'Legal Aid/Indigent Defense Fee'),
          fee('ConstructionFee', 'Courthouse Construction Fee'),
          fee('MaintFee', 'Law Lib/Courthouse Maintenance Fee'),
          fee('TechnologyFee', 'Court Technology Fee')
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
