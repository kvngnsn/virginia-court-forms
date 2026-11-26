/* CC-1463 field map. Labels transcribed from the printed form, revision 07/16. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name: 'User.' + name, label }, extra || {}) }
  const def = {
    id: 'cc1463',
    number: 'CC-1463',
    title: 'Authorization for Entry of Satisfaction of Judgment and/or Release of Judgment Lien',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 8.01-453, 8.01-454',
    revision: '07/16',
    pdf: 'forms/cc1463.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1463.pdf',
    status: 'mapped',
    notes: ['The jurat and the clerk’s filing block are not fillable.'],
    sections: [
      {
        title: 'Judgment',
        fields: [
          t('Name1', '1. Case style – plaintiff', { source: 'case.plaintiffs' }),
          t('Name2', '1. Case style – defendant (after “v.”)', { source: 'case.defendants' }),
          t('CourtName', '2. Court where judgment entered'),
          {
            name: 'User.CB01', label: '3. Court on whose judgment lien docket the lien is to be released', type: 'choice', markers: ['0'],
            options: [{ on: '1', label: 'Court named in No. 2, above' }, { on: '2', label: 'Other court (name below)' }]
          },
          t('Other', '3. Other court'),
          t('JudgmentDocketDate', '4. Judgment docketed on', { type: 'date', format: 'date-short' }),
          t('PageFrame', '4. Judgment lien docket page no.'),
          t('BookReel', '4. Book no.'),
          t('InstrumentImage', '4. OR instrument no.'),
          t('OriginalJudgmentAmount', '5. Original judgment amount $', { format: 'amount' }),
          t('DateOfJudgment', '6. Date of judgment', { type: 'date', format: 'date-short' }),
          t('Creditors', '7. Judgment creditor(s)', { source: 'case.plaintiffs' }),
          t('Debtor', '8. Judgment debtor(s) by whom the judgment is satisfied', { source: 'case.defendants' })
        ]
      },
      {
        title: '9. Satisfaction',
        fields: [
          {
            name: 'User.CB02', label: '9.', type: 'choice', markers: ['0'],
            options: [
              { on: '1', label: 'The judgment debtor(s) has/have satisfied the entire remaining unpaid judgment' },
              { on: '2', label: 'Full satisfaction not made; release authorized against the parcel(s) below' }
            ]
          },
          t('Parcels', 'Parcel(s) of real property', { multiline: true })
        ]
      },
      {
        title: 'Signature',
        fields: [
          t('Date2', 'Date', { type: 'date', format: 'date-short', source: 'today' }),
          {
            name: 'User.CB03', label: 'Plaintiff, by', type: 'choice', source: 'signer.role', markers: ['0'],
            options: [
              { on: '1', label: 'PLAINTIFF’S ATTORNEY', when: ['ATTORNEY_FOR_PLAINTIFF'] },
              { on: '2', label: 'PLAINTIFF’S AGENT' }
            ]
          }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
