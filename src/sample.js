/*
 * sample.js - a synthetic case profile for the demo and the tests.
 * Every name, address, phone number and bar number here is fictional
 * (phone numbers use the reserved 555-01xx range; emails use example.com/.org).
 */
(function (root) {
  'use strict'
  const SAMPLE_PROFILE = {
    case: {
      caseNumber: 'CL26-0001',
      courtLevel: 'CIRCUIT',
      courtLocality: 'Example County',
      courtName: '',
      courtAddress: '1 Courthouse Square, Example, VA 23000',
      plaintiffs: 'Avery Quill',
      defendants: 'Rowan Pike\nPike Hauling LLC'
    },
    plaintiff: {
      street: '12 Sample Road', city: 'Richmond', state: 'VA', zip: '23219',
      phone: '804-555-0101', email: 'avery.quill@example.com'
    },
    defendant: {
      street: '400 Fictional Boulevard', city: 'Norfolk', state: 'VA', zip: '23510',
      phone: '757-555-0102', email: 'rowan.pike@example.org'
    },
    signer: {
      type: 'attorney',
      side: 'PLAINTIFF',
      name: 'Morgan Ellery',
      vsb: '99999',
      firm: 'Ellery & Vance PLLC',
      street: '100 Example Avenue',
      street2: 'Suite 5',
      city: 'Richmond',
      state: 'VA',
      zip: '23219',
      phone: '804-555-0142',
      email: 'counsel@example.com'
    }
  }

  const api = { SAMPLE_PROFILE }
  if (typeof module === 'object' && module.exports) module.exports = api
  else (root.VCF = root.VCF || {}).sample = api
})(typeof globalThis !== 'undefined' ? globalThis : this)
