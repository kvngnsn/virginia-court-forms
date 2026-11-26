/* CC-1435 field map. Labels transcribed from the printed form, page one 07/22, page two 07/26. */
(function (root) {
  'use strict'
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  const def = {
    id: 'cc1435',
    number: 'CC-1435',
    title: 'Affidavit for Order of Publication',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-316, 20-104',
    revision: '07/22 (p.1), 07/26 (p.2)',
    pdf: 'forms/cc1435.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1435.pdf',
    status: 'mapped',
    notes: [
      'Mark one or more reasons. The form notes that only the judge may enter an order of publication on reason 5.',
      'The requesting-party signature lines and the jurat on page two are not fillable.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          { name: 'User.CaseNo', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'User.City', label: 'In the ___ Circuit Court (locality)', source: 'case.courtLocality' },
          { name: 'User.Plaintiff', label: 'Plaintiff', source: 'case.plaintiffs' },
          { name: 'User.Defendant', label: 'Defendant', source: 'case.defendants' },
          { name: 'User.ComesNow', label: 'Comes now (party seeking service by order of publication)', source: 'case.plaintiff' },
          cb('CB1', 'The requesting party proceeds under Va. Code § 20-104 and has been determined to be indigent')
        ]
      },
      {
        title: 'The party to be served (mark one or more)',
        fields: [
          cb('CB2', '1. is a foreign corporation'),
          cb('CB3', '1. is a foreign unincorporated association'),
          cb('CB4', '1. is a foreign unincorporated common carrier'),
          cb('CB5', '1. is a non-resident individual (other than a non-resident fiduciary who has appointed a statutory agent)'),
          cb('CB6', '2. cannot be found, and diligence has been used without effect to locate the party'),
          { name: 'User.Textbox1', label: '2. Efforts made to locate the party', multiline: true },
          cb('CB7', '3. cannot be served at the last known residence; sheriff’s return shows process held 21 days without service'),
          cb('CB8', '4. is set out in the pleading as “parties unknown”'),
          { name: 'User.Textbox2', label: '4. Nature of the unknown parties’ interest', multiline: true },
          cb('CB9', '5. are parties appearing by pleading or exhibit who represent like interests; defendants served exceed ten')
        ]
      },
      {
        title: 'Party against whom publication is requested',
        fields: [
          cb('CB10', 'Name and last known address given below'),
          { name: 'User.PartyName1', label: 'Name of party against whom service by order of publication is requested', source: 'case.defendant' },
          { name: 'User.PartyName2', label: 'Last known address', source: 'defendant.fullAddress' },
          cb('CB11', 'Last known address not known')
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
