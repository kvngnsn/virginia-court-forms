'use strict'
// Fill every supported PDF with synthetic data using pdf-lib in Node, save
// it, load the saved bytes again and check every field reads back.
const test = require('node:test')
const assert = require('node:assert/strict')
const { PDFLib, VCF, pdfBytes, loadPdf, quiet } = require('./helpers')

const { engine } = VCF

/** One synthetic value per field, shaped to the field's type and limits. */
function syntheticValue (field, i) {
  const type = field.type || 'text'
  if (type === 'checkbox') return true
  if (type === 'choice' || type === 'radio') return field.options[field.options.length - 1].on
  if (type === 'date') return '2026-03-' + String((i % 27) + 1).padStart(2, '0')
  if (type === 'time') return '14:05'
  if (field.format === 'phone') return '804555' + String(100 + (i % 100)).padStart(4, '0').slice(-4)
  if (field.format === 'currency' || field.format === 'amount') return String(1000 + i) + '.5'
  if (field.maxLength && field.maxLength <= 4) return 'VA12'.slice(0, field.maxLength)
  let v = field.multiline ? 'Line one ' + i + '\nLine two ' + i : 'Sample ' + i + ' ' + field.label
  if (field.maxLength) v = v.slice(0, field.maxLength)
  return v
}

function syntheticValues (def) {
  const values = {}
  engine.listFields(def).forEach((field, i) => { values[field.name] = syntheticValue(field, i) })
  return values
}

for (const def of VCF.forms) {
  test(def.number + ': every field fills and reads back', async () => {
    const values = syntheticValues(def)
    const { bytes, report } = await quiet(() => engine.fillForm(PDFLib, pdfBytes(def), def, values))
    assert.deepEqual(report.errors, [], 'no write errors')
    assert.deepEqual(report.missing, [], 'no missing fields')
    assert.equal(report.filled.length, engine.listFields(def).length, 'every field written')

    const out = await loadPdf(bytes)
    const read = engine.readValues(PDFLib, out, def)
    for (const field of engine.listFields(def)) {
      const type = field.type || 'text'
      const got = read[field.name]
      const where = def.number + ' ' + field.name
      if (type === 'checkbox') {
        assert.equal(got.selected.length, 1, where + ' checked')
        assert.equal(got.value, got.selected[0], where + ' /V matches the checked widget')
      } else if (type === 'choice') {
        const on = values[field.name]
        assert.deepEqual(got.selected, [on], where + ' only option /' + on + ' is checked')
        assert.equal(got.value, on, where + ' /V = /' + on)
        for (const w of got.widgets) if (w.on !== on) assert.equal(w.as, 'Off', where + ' other widgets off')
      } else if (type === 'radio') {
        assert.equal(got, values[field.name], where + ' radio selection')
      } else {
        assert.equal(got, engine.formatValue(field, values[field.name]), where + ' text')
      }
    }
    // Still a fillable form: nothing flattened, same field count.
    const before = (await loadPdf(pdfBytes(def))).getForm().getFields().length
    assert.equal(out.getForm().getFields().length, before, 'fields kept (not flattened)')
  })
}

test('empty values leave fields blank', async () => {
  const def = VCF.getForm('cc1407')
  const { bytes, report } = await engine.fillForm(PDFLib, pdfBytes(def), def, { CaseNumber: 'CL26-0001' })
  assert.deepEqual(report.filled, ['CaseNumber'])
  const read = engine.readValues(PDFLib, await loadPdf(bytes), def)
  assert.equal(read.CaseNumber, 'CL26-0001')
  assert.equal(read.Name1, '')
  assert.deepEqual(read.CB01.selected, [])
  assert.deepEqual(read.CB03.selected, [], 'server choice untouched')
})

test('choice groups behave like radio buttons when re-filled', async () => {
  const def = VCF.getForm('cc1485')
  const first = await engine.fillForm(PDFLib, pdfBytes(def), def, { 'User.CB02': '0' })
  let read = engine.readValues(PDFLib, await loadPdf(first.bytes), def)
  assert.deepEqual(read['User.CB02'].selected, ['0'], '50% (on-state "0") is a real option on CC-1485')
  const second = await engine.fillForm(PDFLib, first.bytes, def, { 'User.CB02': '3' })
  read = engine.readValues(PDFLib, await loadPdf(second.bytes), def)
  assert.deepEqual(read['User.CB02'].selected, ['3'], 'switching to 65% clears 50%')
})

test('hidden "nothing selected" marker is switched off when an option is chosen', async () => {
  const def = VCF.getForm('cc1416')
  const blank = engine.readValues(PDFLib, await loadPdf(pdfBytes(def)), def)
  assert.deepEqual(blank['User.CBUndersigned1'].selected, ['0'], 'blank form parks on the hidden marker')
  const { bytes } = await engine.fillForm(PDFLib, pdfBytes(def), def, { 'User.CBUndersigned1': '3', 'User.CBUndersigned2': '1' })
  const read = engine.readValues(PDFLib, await loadPdf(bytes), def)
  assert.deepEqual(read['User.CBUndersigned1'].selected, ['3'])
  assert.deepEqual(read['User.CBUndersigned2'].selected, ['1'])
})

test('over-long values are rejected per field; the rest still fills', async () => {
  const def = VCF.getForm('cc1433')
  const { bytes, report } = await engine.fillForm(PDFLib, pdfBytes(def), def, {
    'User.Undersigned': 'x'.repeat(30),
    'User.CaseNumber': 'CL26-0001'
  })
  assert.equal(report.errors.length, 1)
  assert.equal(report.errors[0].name, 'User.Undersigned')
  assert.match(report.errors[0].message, /allows 22/)
  const read = engine.readValues(PDFLib, await loadPdf(bytes), def)
  assert.equal(read['User.Undersigned'], '')
  assert.equal(read['User.CaseNumber'], 'CL26-0001')
})

test('characters the standard font cannot draw become "?" instead of breaking the save', async () => {
  const def = VCF.getForm('cc1407')
  const { bytes, report } = await engine.fillForm(PDFLib, pdfBytes(def), def, { Name1: 'Zoë Quill → 李' })
  assert.deepEqual(report.errors, [])
  assert.deepEqual(report.replaced, ['Name1'])
  const read = engine.readValues(PDFLib, await loadPdf(bytes), def)
  assert.equal(read.Name1, 'Zoë Quill ? ?')
})

test('single-line fields get commas instead of line breaks', async () => {
  const def = VCF.getForm('cc1407')
  const field = engine.listFields(def).find((f) => f.name === 'Address')
  assert.equal(engine.formatValue(field, 'Rowan Pike\n400 Fictional Boulevard\nNorfolk, VA 23510'),
    'Rowan Pike, 400 Fictional Boulevard, Norfolk, VA 23510')
  const multi = engine.listFields(def).find((f) => f.name === 'OtherText3')
  assert.equal(engine.formatValue(multi, 'A\nB'), 'A\nB')
})

test('unknown option values throw instead of guessing', () => {
  const def = VCF.getForm('cc1433')
  assert.throws(() => engine.buildFillPlan(def, { 'User.CB01': '9' }), /not an option/)
})
