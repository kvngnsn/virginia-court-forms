/*
 * index.js - registry of supported forms plus the shared modules.
 * In Node: require('./src'). In the browser: globalThis.VCF (see docs/vcf.js).
 */
(function (root) {
  'use strict'

  // Display order. Add a new form id here after creating src/forms/<id>.js.
  const FORM_IDS = [
    'cc1416', 'cc1433', 'cc1406', 'cc1407', 'cc1418', 'cc1435',
    'cc1342', 'cc1414', 'cc1345', 'cc1480',
    'cc1420', 'cc1481', 'cc1485', 'cc1486', 'cc1478',
    'cc1462', 'cc1463', 'cc1501', 'cc1505',
    'sf95'
  ]

  const isNode = typeof require === 'function' && typeof module === 'object'
  const forms = FORM_IDS.map(function (id) {
    return isNode ? require('./forms/' + id + '.js') : root.VCF.forms[id]
  })

  function getForm (id) {
    return forms.find(function (f) { return f.id === id }) || null
  }

  const api = {
    FORM_IDS,
    forms,
    getForm,
    formatters: isNode ? require('./formatters.js') : root.VCF.formatters,
    resolvers: isNode ? require('./resolvers.js') : root.VCF.resolvers,
    engine: isNode ? require('./engine.js') : root.VCF.engine,
    sample: isNode ? require('./sample.js') : root.VCF.sample
  }

  if (isNode) module.exports = api
  else Object.assign(root.VCF, { FORM_IDS, formList: forms, getForm })
})(typeof globalThis !== 'undefined' ? globalThis : this)
