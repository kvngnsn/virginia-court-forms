/* CC-1407 field map. Labels transcribed from the printed form, revision 07/22. */
(function (root) {
  'use strict'
  const def = {
    id: 'cc1407',
    number: 'CC-1407',
    title: 'Service Other Than by Virginia Sheriff',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-293, 8.01-320, 8.01-325',
    revision: '07/22',
    pdf: 'forms/cc1407.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1407.pdf',
    status: 'mapped',
    notes: [
      'Date, time, place and method of service (lower half of page one) and page two are not fillable. The server completes them by hand.',
      'Field names on this form have no "User." prefix (CourtName, CB01, ...).'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          { name: 'CaseNumber', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'SerialNo', label: 'Service No. (clerk’s use only)' },
          { name: 'CourtName', label: 'Circuit Court (locality)', source: 'case.courtLocality' },
          { name: 'Name1', label: 'Plaintiff', source: 'case.plaintiffs' },
          { name: 'Name2', label: 'Defendant', source: 'case.defendants' },
          { name: 'Address', label: 'Name and address of the person upon whom service is to be made', source: 'defendant.nameAndAddress' }
        ]
      },
      {
        title: 'Documents to be served',
        fields: [
          { name: 'CB01', label: 'Summons and Complaint', type: 'checkbox' },
          { name: 'CB02', label: 'Other document', type: 'checkbox' },
          { name: 'OtherText1', label: 'Other document – describe' }
        ]
      },
      {
        title: '1. Server',
        fields: [
          {
            name: 'CB03', label: 'I, the undersigned, swear/affirm that', type: 'choice', markers: ['0'],
            options: [
              { on: '1', label: 'I am an official (or employee of an official) authorized to serve process of this type' },
              { on: '2', label: 'I am a private process server' },
              { on: '4', label: 'I am an investigator employed by the Indigent Defense Commission serving a witness subpoena' },
              { on: '3', label: 'I am an investigator employed by an attorney for the Commonwealth (sheriff has agreed)' }
            ]
          },
          { name: 'OtherText2', label: 'Official: title and bailiwick' },
          { name: 'OtherText3', label: 'Private process server: name, address and telephone number', multiline: true },
          { name: 'OtherText4', label: 'Commonwealth’s attorney investigator: sheriff’s name, title and agency' }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
