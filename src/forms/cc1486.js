/* CC-1486 field map. Labels transcribed from the printed form, revision 07/26. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  function amt (name, label) { return t(name, label + ' $', { format: 'amount', maxLength: 12 }) }
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  const def = {
    id: 'cc1486',
    number: 'CC-1486',
    title: 'Garnishment Summons',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-511, -512.3',
    revision: '07/26',
    pdf: 'forms/cc1486.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1486.pdf',
    status: 'mapped',
    notes: [
      'The form asks for the judgment debtor’s Social Security number. Use this tool offline and do not share filled PDFs that contain one.',
      'Total Balance Due ships with a calculated default of 0 (shown as 0.00). Whatever you enter replaces it; the tool does not add the statement up.',
      'Page two is printed sideways; its name/address fields feed the sheriff’s return panels.'
    ],
    sections: [
      {
        title: 'Court',
        fields: [
          t('CaseNumber', 'Case No.', { source: 'case.caseNumber' }),
          t('CourtName', 'Circuit Court (locality)', { source: 'case.courtLocality' }),
          t('CourtAddress', 'Court address', { source: 'case.courtAddress' })
        ]
      },
      {
        title: 'Judgment creditor and attorney',
        fields: [
          t('Creditor1', 'Judgment creditor – line 1', { source: 'case.plaintiff' }),
          t('Creditor2', 'Judgment creditor – line 2', { source: 'plaintiff.street' }),
          t('Creditor3', 'Judgment creditor – line 3', { source: 'plaintiff.cityStateZip' }),
          t('CreditorPhone', 'Judgment creditor – telephone no.', { format: 'phone', source: 'plaintiff.phone' }),
          t('CreditorAtty1', 'Judgment creditor’s attorney – line 1', { source: 'signer.nameWithVSB' }),
          t('CreditorAtty2', 'Judgment creditor’s attorney – line 2', { source: 'signer.addressLine' }),
          t('CreditorAtty3', 'Judgment creditor’s attorney – line 3', { source: 'signer.cityStateZip' }),
          t('CreditorAttyPhone', 'Judgment creditor’s attorney – telephone no.', { format: 'phone', source: 'signer.phone' }),
          t('Date1', 'Hearing date', { type: 'date', format: 'date-numeric' }),
          t('Time', 'Hearing time', { type: 'time' })
        ]
      },
      {
        title: 'Judgment debtor and garnishee',
        fields: [
          t('Debtor1', 'Judgment debtor – line 1', { source: 'case.defendant' }),
          t('Debtor2', 'Judgment debtor – line 2', { source: 'defendant.street' }),
          t('Debtor3', 'Judgment debtor – line 3', { source: 'defendant.cityStateZip' }),
          t('Debtor4', 'Judgment debtor – line 4'),
          t('DebtorSSN', 'Judgment debtor – Social Security no. (XXX-XX-XXXX)'),
          t('Garnishee1', 'Garnishee – line 1'),
          t('Garnishee2', 'Garnishee – line 2'),
          t('Garnishee3', 'Garnishee – line 3')
        ]
      },
      {
        title: 'Garnishment against (check only one)',
        fields: [
          cb('CB1aa', 'the judgment debtor’s wages, salary or other compensation'),
          cb('CB1a', 'some other debt due or property of the judgment debtor, specifically'),
          t('OtherDebt', 'Other debt or property – specifically')
        ]
      },
      {
        title: 'Statement',
        fields: [
          amt('Principal', 'Judgment principal'),
          amt('Credits', 'Credits'),
          amt('Intrest', 'Interest'),
          amt('JudCost', 'Judgment costs'),
          amt('AttyFee', 'Attorney’s fee'),
          amt('GarnCost', 'Garnishment costs'),
          Object.assign(amt('TotalBalanceDue', 'Total balance due'), { pdfDefault: '0' }),
          t('Date2', 'Date of judgment', { type: 'date', format: 'date-numeric' })
        ]
      },
      {
        title: 'Maximum portion of disposable earnings subject to garnishment',
        fields: [
          cb('CB1', 'Support'),
          cb('CB1A', '50%'),
          cb('CB1B', '55%'),
          cb('CB1C', '60%'),
          cb('CB1D', '65%'),
          cb('CB2', 'State taxes, 100%')
        ]
      },
      {
        title: 'Writ of fieri facias',
        fields: [
          cb('WaivedYesCB', 'Homestead exemption waived? Yes'),
          cb('WaivedNoCB', 'Homestead exemption waived? No'),
          cb('WaivedCannotCB', 'Homestead exemption waived? Cannot be demanded')
        ]
      },
      {
        title: 'Page two – return panels',
        fields: [
          t('GarnisheeA', 'Garnishee – name line 1'),
          t('Garnisheeb', 'Garnishee – name line 2'),
          t('GarnisheeAddress1', 'Garnishee – address line 1'),
          t('GarnisheeAddress2', 'Garnishee – address line 2'),
          t('GarnisheePhone', 'Garnishee – telephone number', { format: 'phone' }),
          t('JudgmentDebtor1', 'Judgment debtor – name line 1', { source: 'case.defendant' }),
          t('JudgmentDebtor2', 'Judgment debtor – name line 2'),
          t('JudgmentDebtorAddress1', 'Judgment debtor – address line 1', { source: 'defendant.street' }),
          t('JudgmentDebtorAddress2', 'Judgment debtor – address line 2', { source: 'defendant.cityStateZip' })
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
