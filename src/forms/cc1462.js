/* CC-1462 field map. Labels transcribed from the printed form, revision 07/21. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  const def = {
    id: 'cc1462',
    number: 'CC-1462',
    title: 'Judgment Lien Docket – Subsequent Entries',
    court: 'Circuit Court',
    authority: 'Va. Code § 8.01-446.1',
    revision: '07/21',
    pdf: 'forms/cc1462.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1462.pdf',
    status: 'mapped',
    notes: [
      'Check one type of filing. The form warns that knowingly false information is a Class 1 misdemeanor.',
      'Social Security fields take the last four digits only.',
      'The affidavit (for assignments and name changes) is not fillable.'
    ],
    sections: [
      {
        title: 'Judgment',
        fields: [
          t('Court1', 'Court in which judgment docketed'),
          t('Court2', 'Court rendering judgment (if different)'),
          t('JudgmentDate', 'Date of judgment', { type: 'date', format: 'date-numeric' }),
          t('Amount', 'Amount of judgment $', { format: 'amount' }),
          t('OriginalBookNo', 'Original book no.'),
          t('Page', 'Page'),
          t('JudgmentNo', 'OR original judgment no.'),
          t('InstrumentNo', 'OR instrument no.'),
          t('OriginalDateDocketed', 'Original date docketed', { type: 'date', format: 'date-short' }),
          t('Plaintiffs', 'Plaintiff(s)', { source: 'case.plaintiffs' }),
          t('Defendants', 'Defendant(s)', { source: 'case.defendants' })
        ]
      },
      {
        title: 'Type of filing (check one)',
        fields: [
          cb('CB01', 'Release by satisfaction by judgment creditor (§ 8.01-453)'),
          cb('CB11', 'Release by judgment creditor against one or more parcels of real property'),
          t('JudgementBox', 'Parcel(s) released'),
          cb('CB02', 'Release or discharge by court order (§§ 8.01-455, 8.01-456)'),
          cb('CB03', '— Court order of satisfaction or discharge attached'),
          cb('CB04', '— Court order to mark judgment discharged in bankruptcy attached'),
          cb('CB05', '— Court order under § 8.01-456 directing payment to be deposited with the clerk attached'),
          t('AmountToClerk', 'Amount paid to clerk $', { format: 'amount' }),
          t('DateToClerk', 'Date paid to the clerk', { type: 'date', format: 'date-numeric' }),
          cb('CB06', 'Assignment'),
          cb('CB06B', '— Va. Code § 8.01-452'),
          cb('CB06C', '— Va. Code § 19.2-305.2'),
          t('DateOfAssignment', 'Date of assignment', { type: 'date', format: 'date-numeric' }),
          t('NameOfAssignee', 'Name of assignee'),
          t('NameOfAssignor', 'Name of assignor'),
          cb('CB07', 'Credit(s) (§ 8.01-449)'),
          t('CreditAmount', 'Credit amount $', { format: 'amount' }),
          t('DatePaid', 'Date paid', { type: 'date', format: 'date-short' }),
          cb('CB08', 'Name of additional debtor'),
          t('AddDebtorNo', 'Additional debtor – name'),
          t('SSN1', 'Additional debtor – last four digits of SSN (if known)', { maxLength: 4 }),
          cb('CB10', 'Change of name of debtor (§ 8.01-451)'),
          t('NewNameOfDebtor', 'New name of debtor'),
          t('FormerNameOfDebtor', 'Former name of debtor'),
          t('SSN2', 'Debtor – last four digits of SSN (if known)', { maxLength: 4 })
        ]
      },
      {
        title: 'Signature',
        fields: [
          t('DateSigned', 'Date', { type: 'date', format: 'date-numeric', source: 'today' }),
          {
            name: 'User.CB09', label: 'Signed as', type: 'choice', source: 'signer.role', markers: ['0'],
            options: [
              { on: '1', label: 'PLAINTIFF', when: ['PLAINTIFF_PRO_SE'] },
              { on: '2', label: 'ATTORNEY FOR PLAINTIFF', when: ['ATTORNEY_FOR_PLAINTIFF'] },
              { on: '3', label: 'AGENT FOR PLAINTIFF' }
            ]
          }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
