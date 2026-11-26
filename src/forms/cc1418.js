/* CC-1418 field map. Labels transcribed from the printed form, page one 07/25, page two 11/07. */
(function (root) {
  'use strict'
  function cb (name, label, extra) { return Object.assign({ name: 'User.' + name, label, type: 'checkbox' }, extra || {}) }
  const def = {
    id: 'cc1418',
    number: 'CC-1418',
    title: 'Affidavit for Service of Process on the Secretary of the Commonwealth',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-301, -310, -329; 55-218.1; 57-51',
    revision: '07/25 (p.1), 11/07 (p.2)',
    pdf: 'forms/cc1418.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1418.pdf',
    status: 'mapped',
    notes: [
      'Read the requirements on page two of the form before filing. The jurat and the Certificate of Compliance are not fillable.',
      'The verification box asks the clerk to verify the filing date; it requires a self-addressed stamped envelope. It is never pre-checked.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          { name: 'User.CaseNo', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'User.Court', label: 'Circuit Court (locality)', source: 'case.courtLocality' },
          { name: 'User.Name', label: 'Plaintiff – name', source: 'case.plaintiff' },
          { name: 'User.Address', label: 'Plaintiff – street address', source: 'plaintiff.street' },
          { name: 'User.CityState', label: 'Plaintiff – city, state, ZIP', source: 'plaintiff.cityStateZip' },
          { name: 'User.Name2', label: 'Defendant – name', source: 'case.defendant' },
          { name: 'User.Address2', label: 'Defendant – street address', source: 'defendant.street' },
          { name: 'User.CityState2', label: 'Defendant – city, state, ZIP', source: 'defendant.cityStateZip' }
        ]
      },
      {
        title: 'Attachments',
        fields: [
          cb('AttachCB1', 'Summons and Complaint'),
          cb('AttachCB3', 'Notice'),
          cb('AttachCB4', 'Other attachment'),
          { name: 'User.Other', label: 'Other attachment – describe' }
        ]
      },
      {
        title: 'Affidavit',
        fields: [
          cb('CB1', 'the above-named defendant'),
          cb('CB2', 'other person to be served (name in next field)'),
          { name: 'User.Name3', label: 'Name of other person to be served' },
          cb('CB3', 'whose last known address is: same as above'),
          cb('CB4', 'whose last known address is: (address in next field)'),
          { name: 'User.Address3', label: 'Last known address' },
          cb('CB5', '1. is a non-resident of Virginia or a foreign corporation and Va. Code § 8.01-328.1(A) applies'),
          {
            name: 'User.Code', label: 'Subsection of § 8.01-328.1(A) that applies',
            verify: 'Short blank printed right after "§ 8.01-328.1(A)". Enter the subdivision number. It is not a bar number.'
          },
          cb('CB6', '2. is a person whom the party seeking service, after due diligence, has been unable to locate'),
          { name: 'User.Date1', label: 'Hearing date on the attached process or notice (if applicable)', type: 'date', format: 'date-short' },
          { name: 'User.Date', label: 'Hearing time (if applicable)', type: 'time' }
        ]
      },
      {
        title: 'Signature',
        fields: [
          { name: 'User.DateSigned', label: 'Date', type: 'date', format: 'date-short', source: 'today' },
          cb('CB7', 'Signed as PARTY', { source: 'signer.role', when: ['PLAINTIFF_PRO_SE', 'DEFENDANT_PRO_SE'] }),
          cb('CB8', 'Signed as PARTY’S ATTORNEY', { source: 'signer.role', when: ['ATTORNEY_FOR_PLAINTIFF', 'ATTORNEY_FOR_DEFENDANT'] }),
          cb('CB9', 'Signed as PARTY’S AGENT'),
          cb('CB10', 'Signed as PARTY’S REGULAR AND BONA FIDE EMPLOYEE'),
          cb('VerificationCB', 'Request verification by the clerk of the date of filing of the certificate of compliance (SASE provided)')
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
