'use strict'
// Every form definition must match its official PDF exactly: every fillable
// field mapped once, right type, real widget on-states, matching multiline
// and max-length flags, and a blank (unfilled) PDF.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { ROOT, PDFLib, VCF, pdfBytes, loadPdf } = require('./helpers')

const { engine } = VCF
const TEXT_TYPES = ['text', 'date', 'time']

function indexRows () {
  const md = fs.readFileSync(path.join(ROOT, 'docs', 'forms', 'INDEX.md'), 'utf8')
  const rows = {}
  for (const line of md.split('\n')) {
    const m = line.match(/^\|\s*\[?([A-Z0-9-]+)\]?.*\|\s*`([a-z0-9]+\.pdf)`\s*\|\s*([0-9a-f]{64})\s*\|/)
    if (m) rows[m[2]] = { number: m[1], sha256: m[3], line }
  }
  return rows
}

test('registry lists every form file exactly once', () => {
  const files = fs.readdirSync(path.join(ROOT, 'src', 'forms')).filter((f) => f.endsWith('.js'))
  assert.deepEqual(files.map((f) => f.replace(/\.js$/, '')).sort(), [...VCF.FORM_IDS].sort())
  const pdfs = fs.readdirSync(path.join(ROOT, 'docs', 'forms')).filter((f) => f.endsWith('.pdf'))
  assert.deepEqual(pdfs.sort(), VCF.forms.map((d) => path.basename(d.pdf)).sort())
})

const rows = indexRows()

for (const def of VCF.forms) {
  test(def.number + ' definition matches the official PDF', async () => {
    assert.match(def.id, /^[a-z0-9]+$/)
    assert.ok(def.title && def.revision && def.authority !== undefined, 'metadata present')
    assert.match(def.sourceUrl, /^https:\/\/www\.(vacourts\.gov|gsa\.gov)\//)
    assert.ok(['mapped'].includes(def.status), 'status')

    const bytes = pdfBytes(def)
    const row = rows[path.basename(def.pdf)]
    assert.ok(row, 'forms/INDEX.md has a row for ' + def.pdf)
    assert.equal(row.number, def.number, 'INDEX.md form number')
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), row.sha256, 'INDEX.md sha256')
    assert.ok(row.line.includes(def.revision), 'INDEX.md shows revision ' + def.revision)

    const doc = await loadPdf(bytes)
    const inventory = engine.inspectForm(PDFLib, doc).filter((f) => f.type !== 'button')
    const byName = new Map(inventory.map((f) => [f.name, f]))
    const fields = engine.listFields(def)

    // Coverage: each fillable PDF field mapped exactly once, nothing invented.
    const names = fields.map((f) => f.name)
    assert.equal(new Set(names).size, names.length, 'no duplicate field names in definition')
    assert.deepEqual([...names].sort(), [...byName.keys()].sort(), 'definition covers exactly the PDF fields')

    for (const field of fields) {
      const pdfField = byName.get(field.name)
      const type = field.type || 'text'
      const where = def.number + ' ' + field.name
      assert.ok(engine.FIELD_TYPES.includes(type), where + ' type')
      assert.ok(field.label && field.label.length > 1, where + ' label')

      if (TEXT_TYPES.includes(type)) {
        assert.equal(pdfField.type, 'text', where + ' is a text field in the PDF')
        assert.equal(Boolean(field.multiline), pdfField.multiline, where + ' multiline flag')
        if (pdfField.maxLength !== undefined && pdfField.maxLength < 200) {
          assert.equal(field.maxLength, pdfField.maxLength, where + ' maxLength')
        }
        // Blank check: no pre-filled text except documented calculated defaults.
        assert.equal(pdfField.value, field.pdfDefault || '', where + ' is blank in the official PDF')
        if (field.format) assert.ok(VCF.formatters.FORMAT_NAMES.includes(field.format), where + ' format')
      } else if (type === 'checkbox') {
        assert.equal(pdfField.type, 'checkbox', where + ' is a checkbox in the PDF')
        assert.equal(pdfField.widgets.length, 1, where + ' has one widget (use type "choice" otherwise)')
      } else if (type === 'choice') {
        assert.equal(pdfField.type, 'checkbox', where + ' is a checkbox group in the PDF')
        const pdfOns = pdfField.widgets.map((w) => w.on)
        const optionOns = field.options.map((o) => o.on)
        assert.equal(new Set(optionOns).size, optionOns.length, where + ' option on-states unique')
        for (const on of optionOns) assert.ok(pdfOns.includes(on), where + ' has a widget /' + on)
        const unlisted = pdfOns.filter((on) => !optionOns.includes(on))
        assert.deepEqual(unlisted.sort(), [...(field.markers || [])].sort(), where + ' unlisted widgets are documented markers')
      } else if (type === 'radio') {
        assert.equal(pdfField.type, 'radio', where + ' is a radio group in the PDF')
        for (const o of field.options) assert.ok(pdfField.options.includes(o.on), where + ' radio option ' + o.on)
      }
    }

    // Blank check for boxes: nothing that maps to a real option is ticked.
    const form = doc.getForm()
    for (const field of fields) {
      const type = field.type || 'text'
      if (type !== 'checkbox' && type !== 'choice') continue
      const state = engine.readCheckState(PDFLib, form.getField(field.name))
      const real = type === 'checkbox' ? state.widgets.map((w) => w.on) : field.options.map((o) => o.on)
      for (const on of state.selected) {
        assert.ok(!real.includes(on), def.number + ' ' + field.name + ' /' + on + ' is not pre-checked')
      }
    }
  })
}
