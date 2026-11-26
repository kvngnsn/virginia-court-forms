/* CC-1416 field map. Labels transcribed from the printed form, page one 02/23, page two 01/24. */
(function (root) {
  'use strict'
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  const ROLE = {
    PLAINTIFF: ['PLAINTIFF_PRO_SE'],
    DEFENDANT: ['DEFENDANT_PRO_SE'],
    ATTORNEY: ['ATTORNEY_FOR_PLAINTIFF', 'ATTORNEY_FOR_DEFENDANT']
  }
  const def = {
    id: 'cc1416',
    number: 'CC-1416',
    title: 'Cover Sheet for Filing Civil Actions',
    court: 'Circuit Court',
    authority: '',
    revision: '02/23 (p.1), 01/24 (p.2)',
    pdf: 'forms/cc1416.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1416.pdf',
    status: 'mapped',
    notes: [
      'Case No. is for the clerk and has no fillable field.',
      'Page two (civil action type codes) is for the clerk and has no fillable fields.',
      'Check the one box that most closely identifies the claim. The form does not stop you from checking more than one.'
    ],
    sections: [
      {
        title: 'Court and parties',
        fields: [
          { name: 'User.CourtName', label: 'Circuit Court (locality)', source: 'case.courtLocality' },
          { name: 'User.Plaintiff', label: 'Plaintiff(s) – line 1', source: 'case.plaintiffList', line: 0, lines: 2 },
          { name: 'User.Plaintiff2', label: 'Plaintiff(s) – line 2', source: 'case.plaintiffList', line: 1, lines: 2 },
          { name: 'User.InRe', label: 'Defendant(s) / In re – line 1', source: 'case.defendantList', line: 0, lines: 2 },
          { name: 'User.InRe2', label: 'Defendant(s) / In re – line 2', source: 'case.defendantList', line: 1, lines: 2 }
        ]
      },
      {
        title: 'I, the undersigned',
        fields: [
          {
            name: 'User.CBUndersigned1', label: 'I, the undersigned', type: 'choice', source: 'signer.role', markers: ['0'],
            options: [
              { on: '1', label: 'plaintiff', when: ROLE.PLAINTIFF },
              { on: '2', label: 'defendant', when: ROLE.DEFENDANT },
              { on: '3', label: 'attorney for', when: ROLE.ATTORNEY }
            ]
          },
          {
            name: 'User.CBUndersigned2', label: '… attorney for', type: 'choice', source: 'signer.role', markers: ['0'],
            options: [
              { on: '1', label: 'plaintiff', when: ['ATTORNEY_FOR_PLAINTIFF'] },
              { on: '2', label: 'defendant', when: ['ATTORNEY_FOR_DEFENDANT'] }
            ]
          }
        ]
      },
      {
        title: 'General civil – subsequent actions',
        fields: [
          cb('CB06', 'Claim Impleading Third Party Defendant'),
          cb('CB06A', '— Monetary Damages'),
          cb('CB06B', '— No Monetary Damages'),
          cb('CB09', 'Counterclaim'),
          cb('CB09A', '— Monetary Damages'),
          cb('CB09B', '— No Monetary Damages'),
          cb('CB12', 'Cross Claim'),
          cb('CB13', 'Interpleader'),
          cb('CB14', 'Reinstatement (other than divorce or driving privileges)'),
          cb('CB15', 'Removal of Case to Federal Court')
        ]
      },
      {
        title: 'General civil – business & contract',
        fields: [
          cb('CB16', 'Attachment'),
          cb('CB17', 'Confessed Judgment'),
          cb('CB18', 'Contract Action'),
          cb('CB19', 'Contract Specific Performance'),
          cb('CB20', 'Detinue'),
          cb('CB21', 'Garnishment')
        ]
      },
      {
        title: 'General civil – property',
        fields: [
          cb('CB22', 'Annexation'),
          cb('CB23', 'Condemnation'),
          cb('CB24', 'Ejectment'),
          cb('CB25', 'Encumber/Sell Real Estate'),
          cb('CB26', 'Enforce Vendor’s Lien'),
          cb('CB27', 'Escheatment'),
          cb('CB28', 'Establish Boundaries'),
          cb('CB29', 'Landlord/Tenant'),
          cb('CB29A', '— Unlawful Detainer'),
          cb('CB31', 'Mechanics Lien'),
          cb('CB32', 'Partition'),
          cb('CB33', 'Quiet Title'),
          cb('CB333', 'Termination of Mineral Rights')
        ]
      },
      {
        title: 'General civil – tort',
        fields: [
          cb('CB34', 'Asbestos Litigation'),
          cb('CB35', 'Compromise Settlement'),
          cb('CB36', 'Intentional Tort'),
          cb('CB37', 'Medical Malpractice'),
          cb('CB38', 'Motor Vehicle Tort'),
          cb('CB39', 'Product Liability'),
          cb('CB40', 'Wrongful Death'),
          cb('CB42', 'Other General Tort Liability')
        ]
      },
      {
        title: 'Administrative law',
        fields: [
          cb('CB43', 'Appeal/Judicial Review of Decision of (select one)'),
          cb('CB43A', '— ABC Board'),
          cb('CB43B', '— Board of Zoning'),
          cb('CB43C', '— Compensation Board'),
          cb('CB43D', '— DMV License Suspension'),
          cb('CB43E', '— Employee Grievance Decision'),
          cb('CB43F', '— Employment Commission'),
          cb('CB43G', '— Local Government'),
          cb('CB43H', '— Marine Resources Commission'),
          cb('CB43I', '— School Board'),
          cb('CB43J', '— Voter Registration'),
          cb('CB43K', '— Other Administrative Appeal')
        ]
      },
      {
        title: 'Domestic/family',
        fields: [
          cb('CB55', 'Adoption'),
          cb('CB55A', '— Adoption – Foreign'),
          cb('CB57', 'Adult Protection'),
          cb('CB58', 'Annulment'),
          cb('CB58A', '— Annulment – Counterclaim/Responsive Pleading'),
          cb('CB60', 'Child Abuse and Neglect – Unfounded Complaint'),
          cb('CB61', 'Civil Contempt'),
          cb('CB62', 'Divorce (select one)'),
          cb('CB62A', '— Complaint – Contested*'),
          cb('CB62B', '— Complaint – Uncontested*'),
          cb('CB62C', '— Counterclaim/Responsive Pleading'),
          cb('CB62D', '— Reinstatement – Custody/Visitation/Support/Equitable Distribution'),
          cb('CB67', 'Separate Maintenance'),
          cb('CB67A', '— Separate Maintenance Counterclaim')
        ]
      },
      {
        title: 'Writs',
        fields: [
          cb('CB368', 'Certiorari'),
          cb('CB68', 'Habeas Corpus'),
          cb('CB70', 'Mandamus'),
          cb('CB71', 'Prohibition'),
          cb('CB72', 'Quo Warranto')
        ]
      },
      {
        title: 'Probate/wills and trusts',
        fields: [
          cb('CB73', 'Accounting'),
          cb('CB74', 'Aid and Guidance'),
          cb('CB75', 'Appointment (select one)'),
          {
            name: 'User.CB75A', label: '— Appointment type', type: 'choice',
            options: [
              { on: '1', label: 'Guardian/Conservator' },
              { on: '2', label: 'Standby Guardian/Conservator' },
              { on: '3', label: 'Custodian/Successor Custodian (UTMA)' }
            ]
          },
          cb('CB78', 'Trust (select one)'),
          cb('CB78A', '— Impress/Declare/Create'),
          cb('CB78B', '— Reformation'),
          cb('CB81', 'Will (select one)'),
          cb('CB81A', '— Construe'),
          cb('CB81B', '— Contested')
        ]
      },
      {
        title: 'Miscellaneous',
        fields: [
          cb('CBAmendDeathCert', 'Amend Birth/Death Certificate'),
          cb('CB85', 'Appointment (select one)'),
          cb('CB85A', '— Church Trustee'),
          cb('CB85B', '— Conservator of Peace'),
          cb('CB85C', '— Marriage Celebrant'),
          cb('CB89', 'Approval of Transfer of Structured Settlement'),
          cb('CB91', 'Bond Forfeiture Appeal'),
          cb('CB91A', 'Declaratory Judgment'),
          cb('CB91B', 'Declare Death'),
          cb('CB92', 'Driving Privileges (select one)'),
          cb('CB92A', '— Reinstatement pursuant to § 46.2-427'),
          cb('CB92B', '— Restoration – Habitual Offender or 3rd Offense'),
          cb('CB95', 'Expungement'),
          cb('CB96', 'Firearms Rights – Restoration'),
          cb('CB97', 'Forfeiture of Property or Money'),
          cb('CB98', 'Freedom of Information'),
          cb('CB369', 'Injunction'),
          cb('CB370', 'Interdiction'),
          cb('CB371', 'Interrogatory'),
          cb('CB372', 'Judgment Lien-Bill to Enforce'),
          cb('CB373', 'Law Enforcement/Public Official Petition'),
          cb('CB374', 'Name Change'),
          cb('CB375', 'Referendum Elections'),
          cb('CB376', 'Sever Order'),
          cb('CB377', 'Taxes (select one)'),
          cb('CB377A', '— Correct Erroneous State/Local'),
          cb('CB377B', '— Delinquent'),
          cb('CB378', 'Vehicle Confiscation'),
          cb('CB379', 'Voting Rights – Restoration'),
          cb('CB380', 'Other (please specify)'),
          { name: 'User.CC1416Other', label: 'Other – specify' }
        ]
      },
      {
        title: 'Damages',
        fields: [
          cb('CB99', 'Damages are claimed'),
          { name: 'User.Damages', label: 'Damages in the amount of $', format: 'amount', maxLength: 16 }
        ]
      },
      {
        title: 'Signature block',
        fields: [
          { name: 'User.DateSigned', label: 'Date', type: 'date', format: 'date-numeric', source: 'today' },
          {
            name: 'User.CBRole', label: 'Signed as', type: 'choice', source: 'signer.role', markers: ['0'],
            options: [
              { on: '1', label: 'PLAINTIFF', when: ROLE.PLAINTIFF },
              { on: '2', label: 'DEFENDANT', when: ROLE.DEFENDANT },
              { on: '3', label: 'ATTORNEY FOR', when: ROLE.ATTORNEY }
            ]
          },
          {
            name: 'User.CBRole2', label: '… attorney for', type: 'choice', source: 'signer.role', markers: ['0'],
            options: [
              { on: '1', label: 'PLAINTIFF', when: ['ATTORNEY_FOR_PLAINTIFF'] },
              { on: '2', label: 'DEFENDANT', when: ['ATTORNEY_FOR_DEFENDANT'] }
            ]
          },
          { name: 'User.PrintName', label: 'Print name', source: 'signer.name' },
          { name: 'User.AddressPhoneSignator', label: 'Address/telephone number of signator – line 1', source: 'signer.addressLine' },
          { name: 'User.AddressPhoneSignator2', label: 'Address/telephone number of signator – line 2', source: 'signer.cityStateZipPhone' },
          { name: 'User.EmailAddress', label: 'Email address of signator (optional)', source: 'signer.email' }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
