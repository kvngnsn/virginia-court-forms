'use strict'
// Shared test helpers. Tests use the SAME vendored pdf-lib build the browser
// app loads, so a passing test means the shipped file works.
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.join(__dirname, '..')
const PDFLib = require(path.join(ROOT, 'docs', 'vendor', 'pdf-lib-1.17.1.min.js'))
const VCF = require(path.join(ROOT, 'src'))

function pdfBytes (def) {
  return fs.readFileSync(path.join(ROOT, 'docs', def.pdf))
}

async function loadPdf (bytes) {
  // getForm() on XFA forms (SF-95) logs a warning while it drops the XFA
  // packet; keep test output quiet.
  const warn = console.warn
  console.warn = function () {}
  try {
    const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true })
    doc.getForm()
    return doc
  } finally {
    console.warn = warn
  }
}

async function quiet (fn) {
  const warn = console.warn
  console.warn = function () {}
  try { return await fn() } finally { console.warn = warn }
}

module.exports = { ROOT, PDFLib, VCF, pdfBytes, loadPdf, quiet }
