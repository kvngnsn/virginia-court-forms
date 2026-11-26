/* SF-95 field map. Labels follow the field tooltips built into the PDF, revision 2/2007. */
(function (root) {
  'use strict'
  const P1 = 'topmostSubform[0].Page1[0].'
  const P2 = 'topmostSubform[0].Page2[0].'
  function t (name, label, extra) { return Object.assign({ name, label }, extra || {}) }
  function cb (name, label) { return { name, label, type: 'checkbox' } }
  const def = {
    id: 'sf95',
    number: 'SF-95',
    title: 'Claim for Damage, Injury, or Death (Federal Tort Claims Act)',
    court: 'Federal agency (administrative claim)',
    authority: 'Prescribed by Dept. of Justice; OMB No. 1105-0008',
    revision: 'REV. 2/2007',
    pdf: 'forms/sf95.pdf',
    sourceUrl: 'https://www.gsa.gov/system/files/SF95-07a.pdf',
    status: 'mapped',
    notes: [
      'Federal form, not a Virginia court form. It is filed with the federal agency, not a court.',
      'The PDF also carries an Adobe XFA layer. pdf-lib removes it when filling, so the filled copy is a plain AcroForm PDF.',
      'Box 13a (signature) has no fillable field. Read the instructions on the back of the form; the form warns that failing to state a sum certain (12d) may forfeit rights.'
    ],
    sections: [
      {
        title: 'Claimant',
        fields: [
          t(P1 + 'SubmittoAgency[0]', '1. Submit to appropriate federal agency', { multiline: true }),
          t(P1 + 'NameandAddress[0]', '2. Name and address of claimant and claimant’s personal representative, if any', { multiline: true }),
          cb(P1 + 'Military[0]', '3. Type of employment: military'),
          cb(P1 + 'Civilian[0]', '3. Type of employment: civilian'),
          t(P1 + 'DateofBirth[0]', '4. Date of birth', { type: 'date', format: 'date-short' }),
          t(P1 + 'MaritalStatus[0]', '5. Marital status')
        ]
      },
      {
        title: 'Accident',
        fields: [
          t(P1 + 'DateofAccident[0]', '6. Date of accident', { type: 'date', format: 'date-short' }),
          t(P1 + 'DayofAccident[0]', '6. Day of accident (day of week)'),
          t(P1 + 'Time[0]', '7. Time (a.m. or p.m.)', { type: 'time' }),
          t(P1 + 'BasisofClaim[0]', '8. Basis of claim (known facts and circumstances, persons and property involved, place and cause)', { multiline: true })
        ]
      },
      {
        title: 'Property damage and injury',
        fields: [
          t(P1 + 'OtherName[0]', '9. Property damage: name and address of owner, if other than claimant'),
          t(P1 + 'Description[0]', '9. Describe the property, nature and extent of damage, and where it may be inspected', { multiline: true }),
          t(P1 + 'PersonalInjury[0]', '10. Personal injury/wrongful death: nature and extent of each injury or cause of death (name the injured person or decedent if not the claimant)', { multiline: true })
        ]
      },
      {
        title: '11. Witnesses',
        fields: [
          t(P1 + 'Name1[0]', 'Witness 1 – name'),
          t(P1 + 'Address1[0]', 'Witness 1 – address'),
          t(P1 + 'Name2[0]', 'Witness 2 – name'),
          t(P1 + 'Address2[0]', 'Witness 2 – address'),
          t(P1 + 'Name3[0]', 'Witness 3 – name'),
          t(P1 + 'Address3[0]', 'Witness 3 – address')
        ]
      },
      {
        title: '12. Amount of claim (in dollars)',
        fields: [
          t(P1 + 'PropertyDamage[0]', '12a. Property damage', { format: 'currency' }),
          t(P1 + 'PersonalInjury1[0]', '12b. Personal injury', { format: 'currency' }),
          t(P1 + 'WrongfulDeath[0]', '12c. Wrongful death', { format: 'currency' }),
          t(P1 + 'TotalAmount[0]', '12d. Total (failure to specify may cause forfeiture of your rights)', { format: 'currency' })
        ]
      },
      {
        title: 'Signature',
        fields: [
          t(P1 + 'PhoneNumber[0]', '13b. Phone number of person signing form', { format: 'phone' }),
          t(P1 + 'DateofSignature[0]', '14. Date of signature', { type: 'date', format: 'date-short', source: 'today' })
        ]
      },
      {
        title: 'Insurance coverage (page two)',
        fields: [
          cb(P2 + 'Yes[0]', '15. Do you carry accident insurance? Yes'),
          cb(P2 + 'No[0]', '15. Do you carry accident insurance? No'),
          t(P2 + 'AutoInsurance[0]', '15. If yes: insurance company name and address, and policy number', { multiline: true }),
          cb(P2 + 'Yes1[0]', '16. Have you filed a claim with your insurance carrier? Yes'),
          cb(P2 + 'No1[0]', '16. Have you filed a claim with your insurance carrier? No'),
          t(P2 + 'FullCoverage[0]', '16. Full coverage or deductible?', { multiline: true }),
          t(P2 + 'DeductibleAmount[0]', '17. If deductible, state amount', { format: 'currency' }),
          t(P2 + 'Action[0]', '18. Action your insurer has taken or proposes to take on your claim', { multiline: true }),
          cb(P2 + 'Yes2[0]', '19. Do you carry public liability and property damage insurance? Yes'),
          cb(P2 + 'No2[0]', '19. Do you carry public liability and property damage insurance? No'),
          t(P2 + 'AddressofCarrier[0]', '19. If yes: insurance carrier name and address', { multiline: true })
        ]
      }
    ]
  }
  if (typeof module === 'object' && module.exports) module.exports = def
  else { const V = root.VCF = root.VCF || {}; (V.forms = V.forms || {})[def.id] = def }
})(typeof globalThis !== 'undefined' ? globalThis : this)
