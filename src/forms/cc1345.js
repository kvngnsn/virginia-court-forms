/* CC-1345 field map. Labels transcribed from the printed form, page one 01/24, page two 07/25. */
(function (root) {
  'use strict'
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  function ml (name, label) { return { name: 'User.' + name, label, multiline: true } }
  const def = {
    id: 'cc1345',
    number: 'CC-1345',
    title: 'Notice of Appeal from Trial Court',
    court: 'Circuit Court (appeal to the Court of Appeals of Virginia)',
    authority: 'Va. Code § 17.1-407; Rule 5A:6',
    revision: '01/24 (p.1), 07/25 (p.2)',
    pdf: 'forms/cc1345.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1345.pdf',
    status: 'mapped',
    notes: [
      'The form itself states the filing and fee requirements (see “Notice to Appellant” on page two). This tool does not compute appeal deadlines.',
      '“Will” and “will not” are separate boxes on the PDF. Check only one of each pair.'
    ],
    sections: [
      {
        title: 'Appeal',
        fields: [
          { name: 'User.City', label: 'In the Circuit Court of (county/city)', source: 'case.courtLocality' },
          { name: 'User.Name1', label: 'Case style – first party', source: 'case.plaintiffs' },
          { name: 'User.Name2', label: 'Case style – second party (after “v.”)', source: 'case.defendants' },
          { name: 'User.Parties', label: 'Name(s) of party(ies) appealing' },
          { name: 'User.Plaintiff', label: 'Plaintiff, respondent or other designation in trial court' },
          { name: 'User.FinalJudgement', label: 'Appeals from the (final judgment / appealable order or decree)' },
          { name: 'User.Date', label: 'Entered on', type: 'date', format: 'date-numeric' },
          { name: 'User.CaseNumbers', label: 'In case no(s).', source: 'case.caseNumber' }
        ]
      },
      {
        title: 'Please check if',
        fields: [
          cb('CB01', 'This is a termination of parental rights case'),
          cb('CB02A', 'A transcript WILL be filed'),
          cb('CB03A', 'A transcript will NOT be filed'),
          cb('CB02B', 'A statement of facts, testimony and other incidents of the case WILL be filed'),
          cb('CB03B', 'A statement of facts, testimony and other incidents of the case will NOT be filed'),
          cb('CB04', '[Criminal cases only] Appellant asks the clerk to have a transcript prepared of these proceedings'),
          ml('Text1', 'Circuit court proceedings to be transcribed')
        ]
      },
      {
        title: 'Certificate',
        fields: [
          ml('Text2', '(1) Name(s) and address(es) of appellant(s)'),
          cb('CB05', 'Appellant(s) not represented by counsel'),
          ml('Text3', 'Appellant(s) telephone, fax (if any) and email (if any)'),
          ml('Text4', '(2) Counsel for appellant(s): name, VSB number, address, telephone, fax, email'),
          ml('Text5', '(3) Name(s) and address(es) of appellee(s)'),
          cb('CB06', 'Appellee(s) not represented by counsel'),
          ml('Text6', 'Appellee(s) telephone, fax (if any) and email (if any)'),
          ml('Text7', '(4) Counsel for appellee(s): name, VSB number, address, telephone, fax, email'),
          ml('Text8', '(5) Guardian(s) ad litem for the child(ren): name, address, telephone'),
          cb('CB07', '(6) [Civil cases only] Transcript has been ordered from the court reporter (Rule 5A:8(a))'),
          cb('CB08', '(7) [Criminal and TPR cases] Counsel for appellant has been appointed'),
          cb('CB09', '(7) [Criminal and TPR cases] Counsel for appellant has been privately retained'),
          { name: 'User.DateSigned', label: 'Date', type: 'date', format: 'date-numeric', source: 'today' }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
