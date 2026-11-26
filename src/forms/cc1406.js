/* CC-1406 field map. Labels transcribed from the printed form, revision 07/19. */
(function (root) {
  'use strict'
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  const def = {
    id: 'cc1406',
    number: 'CC-1406',
    title: 'Acceptance/Waiver of Service of Process and Waiver of Future Service of Process and Notice',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-327; 20-99.1:1; Rules 3:5, 3:8',
    revision: '07/19',
    pdf: 'forms/cc1406.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1406.pdf',
    status: 'mapped',
    notes: [
      'This form is signed under oath by the party, not by counsel. The notary/clerk jurat at the bottom is not fillable; complete it by hand.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          { name: 'User.CaseNo', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'User.Court', label: 'Circuit Court (locality)', source: 'case.courtLocality' },
          { name: 'User.Plaintiff', label: 'Plaintiff', source: 'case.plaintiffs' },
          { name: 'User.Defendant', label: 'Defendant', source: 'case.defendants' }
        ]
      },
      {
        title: '1–2. Party and documents received',
        fields: [
          {
            name: 'User.PartyCB', label: '1. I am a party', type: 'choice', markers: ['0'],
            options: [{ on: '1', label: 'plaintiff' }, { on: '2', label: 'defendant' }]
          },
          cb('CB22A', 'Complaint'),
          cb('CB22AB', '— filed on (date below), attached'),
          { name: 'User.Date1', label: 'Complaint filed on', type: 'date', format: 'date-long' },
          cb('CB22AC', '— pre-filing copy pursuant to Va. Code § 20-99.1:1(A), attached'),
          cb('CB22B', 'Summons with copy of Complaint filed on (date below), attached'),
          { name: 'User.Date2', label: 'Summons/Complaint filed on', type: 'date', format: 'date-long' },
          cb('CB22C', 'Other – describe'),
          { name: 'User.Other', label: 'Other document – describe' },
          { name: 'User.Date3a', label: 'Other document filed on', type: 'date', format: 'date-long' },
          {
            name: 'User.UnderstandCB', label: 'My receipt of these copies and my signature constitute', type: 'choice', markers: ['0'],
            options: [
              { on: '1', label: 'the acceptance of service of process of these copies' },
              { on: '2', label: 'a waiver of service of process and notice which may be prescribed by law' }
            ]
          }
        ]
      },
      {
        title: '3. Waiver of future service and notice',
        fields: [
          cb('CB0', 'a. the 21-day time period for filing a responsive pleading'),
          cb('CB1', 'b. any further service of process'),
          cb('CB2', 'c. notice of the appointment of a commissioner in chancery and hearings held by such commissioner'),
          cb('CB3', 'd. notice of the taking of depositions'),
          cb('CB4', 'e. notice of the filing of any reports by a commissioner in chancery or of the filing of depositions'),
          cb('CB5', 'f. notice of testimony to be given orally in open court'),
          cb('CB6', 'g. notice of entry of any order, judgment or decree, including the final decree of divorce')
        ]
      },
      {
        title: 'Signature',
        fields: [
          { name: 'User.Date4', label: 'Date', type: 'date', format: 'date-long', source: 'today' },
          {
            name: 'User.RoleCB', label: 'Signed as', type: 'choice', markers: ['0'],
            options: [{ on: '1', label: 'DEFENDANT' }, { on: '2', label: 'PLAINTIFF' }]
          }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
