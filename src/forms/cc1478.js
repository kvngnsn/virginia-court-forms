/* CC-1478 field map. Labels transcribed from the printed form, page one "REVISED 7/05", page two 12/05. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  const items = []
  for (let i = 1; i <= 10; i++) {
    items.push(t('Item' + i, 'Item ' + i))
    items.push(t('Value' + i, 'Item ' + i + ' – alternate value', { format: 'currency' }))
  }
  const returns = []
  for (let i = 1; i <= 12; i++) {
    returns.push(t('Property' + i, 'Property delivered ' + i))
    returns.push(t('Amount' + i, 'Property delivered ' + i + ' – amount realized $', { format: 'amount' }))
  }
  const def = {
    id: 'cc1478',
    number: 'CC-1478',
    title: 'Writs of Possession and Fieri Facias in Detinue',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-470, -472, -474, -478, 16.1-98, -99',
    revision: '7/05 (p.1), 12/05 (p.2)',
    pdf: 'forms/cc1478.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1478.pdf',
    status: 'mapped',
    notes: [
      'Older revision (2005). Confirm on vacourts.gov that it is still current.',
      'Total Alternate Value and the return total ship with a calculated default of 0. The tool does not add them up.',
      'Page two is the sheriff’s return, for the officer.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          t('CaseNumber', 'Case No.', { source: 'case.caseNumber' }),
          t('CourtName', 'Circuit Court (city or county)', { source: 'case.courtLocality' }),
          t('Plaintiff1', 'Plaintiff(s) – line 1', { source: 'case.plaintiffList', line: 0, lines: 4 }),
          t('Plaintiff2', 'Plaintiff(s) – line 2', { source: 'case.plaintiffList', line: 1, lines: 4 }),
          t('Plaintiff3', 'Plaintiff(s) – line 3', { source: 'case.plaintiffList', line: 2, lines: 4 }),
          t('Plaintiff4', 'Plaintiff(s) – line 4', { source: 'case.plaintiffList', line: 3, lines: 4 }),
          t('Defendant1', 'Defendant(s) – line 1', { source: 'case.defendantList', line: 0, lines: 5 }),
          t('Defendant2', 'Defendant(s) – line 2', { source: 'case.defendantList', line: 1, lines: 5 }),
          t('Defendant3', 'Defendant(s) – line 3', { source: 'case.defendantList', line: 2, lines: 5 }),
          t('Defendant4', 'Defendant(s) – line 4', { source: 'case.defendantList', line: 3, lines: 5 }),
          t('Defendant5', 'Defendant(s) – line 5', { source: 'case.defendantList', line: 4, lines: 5 })
        ]
      },
      {
        title: 'Specific items of property',
        fields: items.concat([
          { name: 'TotalValue', label: 'Total alternate value $', format: 'amount', pdfDefault: '0' },
          { name: 'User.ContSheetCB', label: 'Continued on attached sheet', type: 'checkbox' }
        ])
      },
      {
        title: 'Fieri facias',
        fields: [
          t('Cost', 'Costs $', { format: 'amount' }),
          t('AttyFees', 'Attorney’s fees $', { format: 'amount' }),
          t('Other1', 'Additional amount (after “attorney’s fees”)', { verify: 'Unlabeled blank after “attorney’s fees”; the damages / profits / other choice sits under the next line.' }),
          t('Other2', 'Additional amount – description line', { verify: 'Unlabeled line above the DAMAGES / PROFITS / OTHER choice.' }),
          {
            name: 'User.RB1', label: 'The additional amount is', type: 'radio',
            options: [{ on: '1', label: 'DAMAGES' }, { on: '2', label: 'PROFITS' }, { on: '3', label: 'OTHER' }]
          },
          t('Credits', 'Subject to total credits $ (itemized on attached list)', { format: 'amount' }),
          {
            name: 'User.RB2', label: 'Homestead exemption waived?', type: 'radio',
            options: [{ on: '1', label: 'YES' }, { on: '2', label: 'NO' }, { on: '3', label: 'Cannot be demanded' }]
          },
          t('Date0', 'Date issued', { type: 'date', format: 'date-short' })
        ]
      },
      {
        title: 'Page two – sheriff’s return (officer use)',
        fields: returns.concat([
          { name: 'User.CB01', label: 'Continued on attached sheet', type: 'checkbox' },
          { name: 'TotalAmount', label: 'Total amount realized $', format: 'amount', pdfDefault: '0' }
        ])
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
