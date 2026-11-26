/* CC-1481 field map. Labels transcribed from the printed form, revision 07/26. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  function amt (name, label) { return t(name, label + ' $', { format: 'amount', maxLength: 12 }) }
  const def = {
    id: 'cc1481',
    number: 'CC-1481',
    title: 'Summons to Answer Interrogatories',
    court: 'Circuit Court',
    authority: 'Va. Code § 8.01-506',
    revision: '07/26',
    pdf: 'forms/cc1481.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1481.pdf',
    status: 'mapped',
    notes: [
      'Case No. appears on both pages; it is one field, filled once.',
      'The summons section (date, time, commissioner, clerk) and the writ on the reverse are completed by the court.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          t('CaseNo', 'Case No. (prints on both pages)', { maxLength: 18, source: 'case.caseNumber' }),
          t('CityorCounty', 'Circuit Court (city or county)', { source: 'case.courtLocality' }),
          t('Plaintiff', 'Plaintiff(s)', { source: 'case.plaintiffs' }),
          t('PlaintiffAddress1', 'Plaintiff address – line 1', { verify: 'Unlabeled line under PLAINTIFF(S); the PDF names it PlaintiffAddress1.' }),
          t('PlaintiffAddress2', 'Plaintiff address – line 2', { verify: 'Unlabeled line under PLAINTIFF(S); the PDF names it PlaintiffAddress2.' }),
          t('PlaintiffAddress3', 'Plaintiff address – line 3', { verify: 'Unlabeled line under PLAINTIFF(S); the PDF names it PlaintiffAddress3.' }),
          t('Defendant1', 'Defendant(s)', { source: 'case.defendants' }),
          t('Defendant2', 'Defendant(s) – line 2', { verify: 'Unlabeled line under DEFENDANT(S).' }),
          t('Respondent', 'Respondent'),
          { name: 'User.SameAsDefendant', label: 'Respondent same as defendant', type: 'checkbox' },
          t('DefendantLocation', 'Respondent address/location')
        ]
      },
      {
        title: 'Judgment details',
        fields: [
          t('DateOfPrior', 'Date prior writ of fieri facias issued', { type: 'date', format: 'date-numeric' }),
          t('JudgementDate', 'Date of judgment upon which based', { type: 'date', format: 'date-numeric' }),
          amt('Amount', 'Amount'),
          amt('Costs', 'Costs'),
          amt('AttorneysFees', 'Attorney’s fees'),
          t('LegalInterest', 'Legal interest due on judgment: rate(s) and beginning date(s)'),
          t('DifferentCaseNumber', 'Case no. of case in which judgment entered, if different'),
          amt('Credits', 'Credits')
        ]
      },
      {
        title: 'Request (signature block)',
        fields: [
          t('Date', 'Date', { type: 'date', format: 'date-numeric', source: 'today' }),
          { name: 'User.JudgementCreditor', label: 'Signed as JUDGMENT CREDITOR', type: 'checkbox', source: 'signer.role', when: ['PLAINTIFF_PRO_SE'] },
          { name: 'User.JCAttorney', label: 'Signed as JUDGMENT CREDITOR’S ATTORNEY', type: 'checkbox', source: 'signer.role', when: ['ATTORNEY_FOR_PLAINTIFF'] },
          t('VSB', 'VSB No.', { maxLength: 12, source: 'signer.vsb' }),
          t('Address', 'Address', { source: 'signer.street' }),
          t('City', 'City, state, ZIP', { source: 'signer.cityStateZip' }),
          t('Telephone', 'Telephone number', { format: 'phone', source: 'signer.phone' }),
          t('Email', 'Email address', { source: 'signer.email' })
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
