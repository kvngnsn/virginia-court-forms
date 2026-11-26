/* CC-1480 field map. Labels transcribed from the printed form, revision 07/23. */
(function (root) {
  'use strict'
  function t (name, label, extra) { return Object.assign({ name, label }, extra || {}) }
  function cb (name, label) { return { name, label, type: 'checkbox' } }
  function contact (suffix, who) {
    return [
      t('UndersignedName' + suffix, who + ' – name(s)'),
      t('UndersignedAddress' + suffix, who + ' – address'),
      t('UndersignedCity' + suffix, who + ' – city'),
      t('UndersignedState' + suffix, who + ' – state', { maxLength: 2 }),
      t('UndersignedZip' + suffix, who + ' – ZIP'),
      t('UndersignedEmail' + suffix, who + ' – email address'),
      t('UndersignedPhone' + suffix, who + ' – telephone number', { format: 'phone' })
    ]
  }
  const def = {
    id: 'cc1480',
    number: 'CC-1480',
    title: 'Notice of Claim of Lien for Attorney Fees',
    court: 'Circuit Court',
    authority: 'Va. Code § 54.1-3932',
    revision: '07/23',
    pdf: 'forms/cc1480.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1480.pdf',
    status: 'mapped',
    notes: [
      'The client-name field is spelled “CientName” inside the PDF. The map uses that real name.',
      'The 45-day notice language is printed on the form. This tool does not compute it.'
    ],
    sections: [
      {
        title: 'Court and case',
        fields: [
          cb('CityCB', 'In the Circuit Court of the City'),
          cb('CountyCB', 'In the Circuit Court of the County'),
          t('CountyName', 'City/County name', { source: 'case.courtLocality' }),
          cb('CB01', 'This notice is filed in connection with the following case'),
          t('CaseNumber1', 'Case No.', { source: 'case.caseNumber' }),
          t('Plaintiffs', 'Plaintiff(s)', { source: 'case.plaintiffs' }),
          t('Defendants', 'Defendant(s)', { source: 'case.defendants' }),
          cb('CB02', 'To the best of my knowledge, no case asserting the cause of action below has been filed'),
          t('CaseNumber2', 'Case No. (under the “no case filed” option)')
        ]
      },
      {
        title: 'Attorney',
        fields: [
          t('AttorneyName', 'Name', { source: 'signer.name' }),
          t('AttorneyAddress', 'Address', { source: 'signer.street' }),
          t('AttorneyCity', 'City', { source: 'signer.city' }),
          t('AttorneyState', 'State', { maxLength: 2, source: 'signer.state' }),
          t('AttorneyZip', 'ZIP', { source: 'signer.zip' }),
          t('AttorneyEmail', 'Email address', { source: 'signer.email' }),
          t('AttorneyPhone', 'Telephone number', { format: 'phone', source: 'signer.phone' }),
          t('AttorneyStateBarNo', 'Virginia State Bar No.', { source: 'signer.vsb' })
        ]
      },
      {
        title: 'Client(s)',
        fields: [
          t('CientName', 'Name(s)', { source: 'case.plaintiffs' }),
          t('ClientAddress', 'Address', { source: 'plaintiff.street' }),
          t('ClientCity', 'City', { source: 'plaintiff.city' }),
          t('ClientState', 'State', { maxLength: 2, source: 'plaintiff.state' }),
          t('ClientZip', 'ZIP', { source: 'plaintiff.zip' }),
          t('ClientEmail', 'Email address (optional)', { source: 'plaintiff.email' }),
          t('ClientPhone', 'Telephone number', { format: 'phone', source: 'plaintiff.phone' }),
          t('DescriptionOfCause', 'Description of cause of action or claim upon which a lien is asserted', { multiline: true })
        ]
      },
      {
        title: 'Certificate of notice (page two)',
        fields: [
          cb('CB03', 'Copy also provided to any opposing party'),
          cb('CB04', 'Copy also provided to such party’s attorney(s) or agent(s)')
        ].concat(contact('1', 'Recipient 1'), contact('2', 'Recipient 2'))
      },
      {
        title: 'Signature',
        fields: [
          t('DateSigned', 'Date', { type: 'date', format: 'date-numeric', source: 'today' }),
          t('PrintedAttorneyName', 'Printed name of attorney', { source: 'signer.name' }),
          t('Address', 'Signatory address (only if different from attorney on page one)'),
          t('City', 'Signatory city'),
          t('State', 'Signatory state', { maxLength: 2 }),
          t('Zip', 'Signatory ZIP'),
          t('Email', 'Signatory email address'),
          t('Phone', 'Signatory telephone number', { format: 'phone' }),
          t('StateBarNo', 'Signatory Virginia State Bar No.')
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
