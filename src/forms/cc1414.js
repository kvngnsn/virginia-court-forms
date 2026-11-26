/* CC-1414 field map. Labels transcribed from the printed form, revision 07/26. */
(function (root) {
  'use strict'
  function cb (name, label) { return { name: 'User.' + name, label, type: 'checkbox' } }
  function amt (name, label) { return { name: 'User.' + name, label, format: 'amount', maxLength: 12 } }
  const def = {
    id: 'cc1414',
    number: 'CC-1414',
    title: 'Petition for Proceeding in Civil Case Without Payment of Fees or Costs',
    court: 'Circuit Court',
    authority: 'Va. Code §§ 16.1-69.48:4; 17.1-606',
    revision: '07/26',
    pdf: 'forms/cc1414.pdf',
    sourceUrl: 'https://www.vacourts.gov/forms/circuit/cc1414.pdf',
    status: 'mapped',
    notes: [
      'The petitioner signs this form. The tool does not add up totals or decide eligibility; the “court use only” boxes are not fillable.',
      'Amounts print without “$” because the form prints it.'
    ],
    sections: [
      {
        title: 'Case',
        fields: [
          { name: 'User.CaseNo', label: 'Case No.', source: 'case.caseNumber' },
          { name: 'User.CourtName', label: 'Circuit Court (locality)', source: 'case.courtLocality' },
          { name: 'User.Name1', label: 'Plaintiff', source: 'case.plaintiffs' },
          { name: 'User.Name2', label: 'Defendant', source: 'case.defendants' }
        ]
      },
      {
        title: 'Public assistance and representation',
        fields: [
          cb('CB02', 'I currently receive the following type(s) of public assistance in (city/county below)'),
          { name: 'User.CityOrCounty', label: 'Public assistance – city/county' },
          cb('CB03', 'TANF'),
          amt('TANF', 'TANF $'),
          cb('CB04', 'Medicaid'),
          cb('CB05', 'Supplemental Security Income'),
          amt('SSI', 'Supplemental Security Income $'),
          cb('CB06', 'SNAP (food stamps)'),
          amt('SNAP', 'SNAP (food stamps) $'),
          cb('CB07', 'Other (specify type and amount)'),
          { name: 'User.OtherAmount', label: 'Other assistance – type and amount' },
          cb('CB08', 'I currently do not receive public assistance'),
          cb('CB08B', 'I am represented by legal aid, pro bono counsel, or an attorney assigned or referred by legal aid')
        ]
      },
      {
        title: 'Employers',
        fields: [
          { name: 'User.Self', label: 'Name and address of employer – self' },
          { name: 'User.Spouse', label: 'Name and address of employer – spouse' }
        ]
      },
      {
        title: 'Net income',
        fields: [
          { name: 'User.PayPeriod', label: 'Pay period (weekly, every second week, twice monthly, monthly)', verify: 'Box printed right after the “Pay period” label; separate Self and Spouse boxes follow it.' },
          { name: 'User.SelfPay', label: 'Pay period – self' },
          { name: 'User.SpousePay', label: 'Pay period – spouse' },
          amt('SelfTakeHome', 'Net take-home pay – self $'),
          amt('SpouseTakeHome', 'Net take-home pay – spouse $'),
          { name: 'User.OtherText', label: 'Other income sources (specify)' },
          amt('SelfOther', 'Other income – self $'),
          amt('SpouseOther', 'Other income – spouse $'),
          amt('SelfTotalNet', 'Total income – self $'),
          amt('SpouseTotalNet', 'Total income – spouse $')
        ]
      },
      {
        title: 'Liquid assets',
        fields: [
          { name: 'User.CashOnHand', label: 'Cash on hand (description)' },
          amt('SelfCashOnHand', 'Cash on hand – self $'),
          amt('SpouseCashOnHand', 'Cash on hand – spouse $'),
          { name: 'User.BankAccounts', label: 'Bank accounts at' },
          amt('SelfBank', 'Bank accounts – self $'),
          amt('SpouseBank', 'Bank accounts – spouse $'),
          { name: 'User.OtherPropertyText', label: 'Any other liquid assets (specify)' },
          { name: 'User.ValueOf', label: 'Other liquid assets – “with a value of”', format: 'currency', maxLength: 12 },
          amt('SelfOtherProp', 'Other liquid assets – self $'),
          amt('SpouseOtherProp', 'Other liquid assets – spouse $'),
          amt('SelfTotalAssets', 'Total assets – self $'),
          amt('SpouseTotalAssets', 'Total assets – spouse $'),
          { name: 'User.NoInHousehold', label: 'Number in household I have financial responsibility for, including myself', maxLength: 2 }
        ]
      },
      {
        title: 'Exceptional expenses',
        fields: [
          { name: 'User.MedicalExp', label: 'Medical expenses (unusual and continuing only)' },
          amt('MedicalTotal', 'Medical expenses $'),
          { name: 'User.CourtOrderedPayments', label: 'Court-ordered support payments/alimony' },
          amt('CourtOrderedTotal', 'Court-ordered support/alimony $'),
          cb('CB09', 'Support/alimony deducted from paycheck'),
          cb('CB10', 'Support/alimony not deducted from paycheck'),
          { name: 'User.ChildCarePayments', label: 'Child-care payments (e.g. day care)' },
          amt('ChildCareTotal', 'Child-care payments $'),
          { name: 'User.OtherDescribe', label: 'Other expenses (describe)', multiline: true },
          { name: 'undefined_19', label: 'Other expenses $', format: 'amount', maxLength: 12 },
          { name: 'undefined_20', label: 'Total expenses $', format: 'amount', maxLength: 12 }
        ]
      },
      {
        title: 'Acknowledgement (page two)',
        fields: [
          { name: 'User.DateSigned', label: 'Date', type: 'date', format: 'date-numeric' },
          { name: 'User.PrintNamePetitioner', label: 'Print name – petitioner' },
          { name: 'User.PetitionerResidenceAddress', label: 'Residence address of petitioner' },
          { name: 'User.PetitionerTelephone', label: 'Telephone number of petitioner', format: 'phone' },
          { name: 'User.PetitionerEmail', label: 'Email address of petitioner' }
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
