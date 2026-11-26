/* CC-1342 field map. Labels transcribed from the printed form, revision 07/13. */
(function (root) {
  'use strict'
  const def = {
    id: 'cc1342',
    number: 'CC-1342',
    title: 'Subpoena for Witness',
    court: 'Circuit Court (criminal)',
    authority: 'Rule 3A:12(a); Va. Code § 19.2-267',
    revision: '07/13',
    pdf: 'forms/cc1342.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1342.pdf',
    status: 'mapped',
    notes: [
      'This is the criminal-case witness subpoena (Rule 3A:12(a)). Civil subpoenas use other forms.',
      'The judge/clerk signature and the return of service are not fillable.'
    ],
    sections: [
      {
        title: 'Court and officer',
        fields: [
          { name: 'User.CaseNumber', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'User.Court', label: 'Court name (the form prints “Court” after it)' },
          { name: 'User.CourtAddress', label: 'Address of court', source: 'case.courtAddress' },
          { name: 'User.Officer', label: 'TO: designation of officer (or any other authorized officer)' }
        ]
      },
      {
        title: 'Witness and appearance',
        fields: [
          { name: 'User.Summoned', label: 'Person to summon (name and address)' },
          { name: 'User.Month', label: 'Appear on – month and day' },
          { name: 'User.Year', label: 'Appear on – year' },
          { name: 'User.Time', label: 'Appear at – time', type: 'time' }
        ]
      },
      {
        title: 'Case style',
        fields: [
          { name: 'User.DefendantName', label: 'Commonwealth v. (defendant)' },
          { name: 'User.Name1', label: 'Other case style – first party (line below “Commonwealth v.”)' },
          { name: 'User.Name2', label: 'Other case style – second party' }
        ]
      },
      {
        title: 'Issued on application of',
        fields: [
          {
            name: 'User.ApplicationRB', label: 'Issued on application of the', type: 'radio',
            options: [
              { on: '1', label: 'Commonwealth' },
              { on: '2', label: 'County' },
              { on: '3', label: 'City' },
              { on: '4', label: 'Town' },
              { on: '5', label: 'Defendant' },
              { on: '6', label: 'Plaintiff' },
              { on: '7', label: 'Juvenile' }
            ]
          },
          { name: 'User.DateSigned', label: 'Date', type: 'date', format: 'date-long' },
          {
            name: 'User.SignedRB', label: 'Requested by', type: 'radio',
            options: [
              { on: '3', label: 'Prosecuting attorney' },
              { on: '4', label: 'Defense attorney' }
            ]
          }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
