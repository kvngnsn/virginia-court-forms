#!/usr/bin/env node
'use strict'
// Print the AcroForm field inventory of a PDF: the starting point for a new
// field map. Port of the source app's inspect script.
//   node scripts/inspect.js docs/forms/cc1433.pdf          (table)
//   node scripts/inspect.js docs/forms/cc1433.pdf --json   (JSON)
// Coordinates are PDF points from the bottom-left of the page.
const fs = require('node:fs')
const path = require('node:path')
const PDFLib = require(path.join(__dirname, '..', 'docs', 'vendor', 'pdf-lib-1.17.1.min.js'))
const { inspectForm } = require(path.join(__dirname, '..', 'src', 'engine.js'))

async function main () {
  const file = process.argv[2]
  if (!file) {
    console.error('usage: node scripts/inspect.js <form.pdf> [--json]')
    process.exit(2)
  }
  const warn = console.warn
  console.warn = function () {} // pdf-lib warns when it drops an XFA layer
  const doc = await PDFLib.PDFDocument.load(fs.readFileSync(file), { ignoreEncryption: true })
  const fields = inspectForm(PDFLib, doc)
  console.warn = warn

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(fields, null, 2))
    return
  }
  console.log(fields.length + ' fields in ' + file)
  for (const f of fields) {
    let extra = ''
    if (f.type === 'text') extra = (f.multiline ? ' multiline' : '') + (f.maxLength !== undefined ? ' max=' + f.maxLength : '') + (f.value ? ' value=' + JSON.stringify(f.value) : '')
    if (f.type === 'radio') extra = ' options=' + f.options.join(',')
    console.log(f.type.padEnd(9) + ' ' + f.name + extra)
    if (f.type === 'checkbox' || f.type === 'radio') {
      f.widgets.forEach((w, i) => {
        console.log('            widget ' + i + ' on=/' + w.on + ' page ' + w.page + ' at x=' + w.rect[0].toFixed(1) + ' y=' + w.rect[1].toFixed(1))
      })
    }
  }
}

main().catch((err) => { console.error(err); process.exit(1) })
