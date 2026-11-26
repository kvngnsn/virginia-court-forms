/* CC-1433 field map. Labels transcribed from the printed form, revision 07/26. */
(function (root) {
  'use strict'
  const def = {
    id: 'cc1433',
    number: 'CC-1433',
    title: 'Notice of Commencement of Action and Request for Waiver of Service of Process',
    court: 'Circuit or General District Court',
    authority: 'Va. Code § 8.01-286.1',
    revision: '07/26',
    pdf: 'forms/cc1433.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1433.pdf',
    status: 'mapped',
    notes: [
      'The 07/26 revision renamed the signature-block fields (CBRolePlt / CBRoleAtt and new address and email boxes). Older field maps for this form target the previous layout; this map is built from the current PDF.',
      'The form prints the 30/60-day response periods. This tool does not compute deadlines.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          { name: 'User.CaseNumber', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'User.CourtName', label: 'Court locality (city or county)', source: 'case.courtLocality' },
          {
            name: 'User.CB01', label: 'Court', type: 'choice', source: 'case.courtLevel',
            options: [
              { on: '1', label: 'Circuit Court', when: ['CIRCUIT'] },
              { on: '2', label: 'General District Court', when: ['GENERAL_DISTRICT'] }
            ]
          },
          { name: 'User.Plaintiff', label: 'Plaintiff', source: 'case.plaintiffs' },
          { name: 'User.Defendant', label: 'Defendant', source: 'case.defendants' }
        ]
      },
      {
        title: 'Who is giving notice, and to whom',
        fields: [
          {
            name: 'User.CB02', label: 'I am the', type: 'choice', source: 'signer.role',
            options: [
              { on: '1', label: 'plaintiff', when: ['PLAINTIFF_PRO_SE'] },
              { on: '2', label: 'attorney for plaintiff', when: ['ATTORNEY_FOR_PLAINTIFF'] }
            ]
          },
          { name: 'User.CB03', label: 'I am notifying the defendant', type: 'checkbox' },
          {
            name: 'User.CB04', label: 'Second box after "defendant" (unlabeled; goes with the blank that follows)', type: 'checkbox',
            verify: 'The printed form has no words next to this box. Check the PDF before relying on it.'
          },
          {
            name: 'User.Undersigned', label: 'Blank after "defendant" (22 characters max)', maxLength: 22,
            verify: 'Unlabeled blank on the printed form.'
          }
        ]
      },
      {
        title: 'Documents included',
        fields: [
          { name: 'User.CB05', label: 'Complaint', type: 'checkbox' },
          { name: 'User.Date1', label: 'Complaint filed on', type: 'date', format: 'date-numeric' },
          { name: 'User.CB06', label: 'Other document', type: 'checkbox' },
          { name: 'User.Describe', label: 'Other – describe' },
          { name: 'User.Date2', label: 'Other document filed on', type: 'date', format: 'date-numeric' },
          { name: 'User.Date3', label: 'Date sent (extra copy of this notice and prepaid means of compliance)', type: 'date', format: 'date-numeric' },
          { name: 'User.Means', label: 'Sent by the following means' }
        ]
      },
      {
        title: 'Signature block',
        fields: [
          { name: 'User.Date4', label: 'Date', type: 'date', format: 'date-numeric', source: 'today' },
          { name: 'User.CBRolePlt', label: 'Signed as PLAINTIFF', type: 'checkbox', source: 'signer.role', when: ['PLAINTIFF_PRO_SE'] },
          { name: 'User.CBRoleAtt', label: 'Signed as ATTORNEY', type: 'checkbox', source: 'signer.role', when: ['ATTORNEY_FOR_PLAINTIFF'] },
          { name: 'User.Name', label: 'Print name', source: 'signer.nameWithVSB' },
          { name: 'User.Address', label: 'Address / telephone number', source: 'signer.addressPhone' },
          { name: 'User.CBAddPlt', label: 'Address is of PLAINTIFF', type: 'checkbox', source: 'signer.role', when: ['PLAINTIFF_PRO_SE'] },
          { name: 'User.CBAddAtt', label: 'Address is of ATTORNEY', type: 'checkbox', source: 'signer.role', when: ['ATTORNEY_FOR_PLAINTIFF'] },
          { name: 'User.Email', label: 'Email address', source: 'signer.email' },
          { name: 'User.CBEmailPlt', label: 'Email is of PLAINTIFF', type: 'checkbox', source: 'signer.role', when: ['PLAINTIFF_PRO_SE'] },
          { name: 'User.CBEmailAtt', label: 'Email is of ATTORNEY', type: 'checkbox', source: 'signer.role', when: ['ATTORNEY_FOR_PLAINTIFF'] }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
