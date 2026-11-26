/*
 * engine.js - deterministic AcroForm fill engine.
 *
 * Ported from the source app's map-driven engine and PDF helpers.
 * A form definition (src/forms/*.js) says
 * "AcroForm field X is labelled Y, has type Z and may default from profile
 * value S". The engine:
 *   1. builds initial UI values from the case profile (initialValues),
 *   2. turns user values into write operations, applying formatters
 *      (buildFillPlan),
 *   3. writes them with pdf-lib and reports what was filled, skipped,
 *      missing or rejected (applyFillPlan / fillForm).
 *
 * Fill rules kept from the source:
 *   - An empty value leaves the field BLANK. Nothing is invented.
 *   - The output stays fillable. The engine never flattens.
 *   - Multi-widget checkbox groups are written by the widget's own on-state
 *     name, never by position, and every other widget is switched off.
 *
 * pdf-lib is passed in (PDFLib) so the same code runs in Node and in the
 * browser with the vendored docs/vendor/pdf-lib-1.17.1.min.js.
 */
(function (root) {
  'use strict'

  const fmt = typeof require === 'function' ? require('./formatters.js') : root.VCF.formatters

  const FIELD_TYPES = ['text', 'date', 'time', 'checkbox', 'choice', 'radio']
  const DEFAULT_FORMAT = { date: 'date-short', time: 'time' }

  // ------------------------------------------------------------ helpers

  /** Every field of a definition, flattened, with its section title. */
  function listFields (def) {
    const out = []
    for (const section of def.sections) {
      for (const field of section.fields) out.push(Object.assign({ section: section.title }, field))
    }
    return out
  }

  function fieldType (field) { return field.type || 'text' }

  function optionMatches (option, value) {
    if (value == null || value === '') return false
    if (!option.when) return false
    return option.when.includes(value)
  }

  /** Value a field gets from the resolved profile, before the user edits it. */
  function initialValue (field, resolved) {
    const type = fieldType(field)
    if (!field.source) return type === 'checkbox' ? false : ''
    const v = resolved ? resolved[field.source] : undefined

    if (type === 'checkbox') return field.when ? field.when.includes(v) : Boolean(v)
    if (type === 'choice' || type === 'radio') {
      const opt = (field.options || []).find(function (o) { return optionMatches(o, v) })
      return opt ? opt.on : ''
    }
    if (v == null) return ''
    if (Array.isArray(v)) {
      if (field.lines) return fmt.distributeNames(v, field.lines)[field.line || 0] || ''
      return v.join('; ')
    }
    if (typeof v === 'object') {
      // Address object: show one line per part in a textarea, commas otherwise.
      return field.multiline ? fmt.formatAddressMultiline(v, '\n') : fmt.formatAddressSingleLine(v)
    }
    return String(v)
  }

  /** { fieldName: uiValue } for a whole definition. */
  function initialValues (def, resolved) {
    const out = {}
    for (const field of listFields(def)) out[field.name] = initialValue(field, resolved)
    return out
  }

  /** Format a raw UI value the way the field expects it on paper. */
  function formatValue (field, raw) {
    const type = fieldType(field)
    const name = field.format || DEFAULT_FORMAT[type]
    let s = fmt.applyFormat(name, raw == null ? '' : raw)
    s = String(s).replace(/\r\n?/g, '\n')
    if (!field.multiline) s = s.replace(/\s*\n+\s*/g, ', ')
    return s.trim()
  }

  /**
   * Turn UI values into an ordered list of write operations.
   * Empty text and unticked boxes produce no operation (field stays blank).
   */
  function buildFillPlan (def, values) {
    const ops = []
    const skipped = []
    for (const field of listFields(def)) {
      const type = fieldType(field)
      const raw = values ? values[field.name] : undefined
      if (type === 'checkbox') {
        if (raw === true || raw === 'true' || raw === 'on') ops.push({ op: 'check', name: field.name })
        else skipped.push(field.name)
        continue
      }
      if (type === 'choice' || type === 'radio') {
        if (raw == null || raw === '') { skipped.push(field.name); continue }
        const opt = (field.options || []).find(function (o) { return o.on === String(raw) })
        if (!opt) throw new Error(def.number + ': "' + raw + '" is not an option of ' + field.name)
        ops.push({ op: type === 'radio' ? 'radio' : 'select', name: field.name, on: opt.on })
        continue
      }
      const text = formatValue(field, raw)
      if (!text) { skipped.push(field.name); continue }
      ops.push({ op: 'text', name: field.name, value: text })
    }
    return { ops, skipped }
  }

  // ------------------------------------------------------------ pdf writes

  function onName (PDFLib, widget) {
    const on = widget.getOnValue()
    return on ? on.decodeText() : null
  }

  /**
   * Check the widget whose on-state is `on` and switch every other widget of
   * the field off. Handles VA forms that use one checkbox field with several
   * widgets as a radio group (pdf-lib's check() only knows widget 0).
   */
  function selectCheckboxWidget (PDFLib, checkBox, on) {
    const PDFName = PDFLib.PDFName
    const target = PDFName.of(on)
    const acro = checkBox.acroField
    const widgets = acro.getWidgets()
    if (!widgets.some(function (w) { return w.getOnValue() === target })) {
      throw new Error('no widget with on-state /' + on)
    }
    acro.dict.set(PDFName.of('V'), target)
    for (const w of widgets) w.setAppearanceState(w.getOnValue() === target ? target : PDFName.of('Off'))
  }

  /** Replace characters the standard Helvetica font cannot encode. */
  function toEncodable (font, text) {
    let out = ''
    for (const ch of text) {
      if (ch === '\n') { out += ch; continue }
      try { font.encodeText(ch); out += ch } catch (e) { out += '?' }
    }
    return out
  }

  /**
   * Write a fill plan into a loaded PDFDocument. Returns a report:
   *   filled   - field names written
   *   missing  - names the PDF does not have (definition is stale)
   *   errors   - { name, message } for values the PDF rejected
   *   replaced - fields where unsupported characters became "?"
   */
  async function applyFillPlan (PDFLib, pdfDoc, plan) {
    const form = pdfDoc.getForm()
    const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica)
    const report = { filled: [], skipped: plan.skipped.slice(), missing: [], errors: [], replaced: [] }

    for (const op of plan.ops) {
      let field
      try { field = form.getField(op.name) } catch (e) { report.missing.push(op.name); continue }
      try {
        if (op.op === 'text') {
          if (!(field instanceof PDFLib.PDFTextField)) throw new Error('not a text field')
          const max = field.getMaxLength()
          if (max !== undefined && op.value.length > max) {
            throw new Error('value is ' + op.value.length + ' characters; the PDF allows ' + max)
          }
          field.setText(op.value)
          try {
            field.updateAppearances(font)
          } catch (e) {
            const safe = toEncodable(font, op.value)
            field.setText(safe)
            field.updateAppearances(font)
            report.replaced.push(op.name)
          }
        } else if (op.op === 'check') {
          if (!(field instanceof PDFLib.PDFCheckBox)) throw new Error('not a checkbox')
          const first = field.acroField.getWidgets()[0]
          selectCheckboxWidget(PDFLib, field, onName(PDFLib, first) || 'Yes')
        } else if (op.op === 'select') {
          if (!(field instanceof PDFLib.PDFCheckBox)) throw new Error('not a checkbox group')
          selectCheckboxWidget(PDFLib, field, op.on)
        } else if (op.op === 'radio') {
          if (!(field instanceof PDFLib.PDFRadioGroup)) throw new Error('not a radio group')
          field.select(op.on)
        }
        report.filled.push(op.name)
      } catch (err) {
        report.errors.push({ name: op.name, message: err.message })
      }
    }
    return report
  }

  /**
   * Load a blank PDF, fill it, save it. Returns { bytes, report }.
   * The saved PDF is never flattened, so blank fields stay editable.
   */
  async function fillForm (PDFLib, pdfBytes, def, values) {
    const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes, { ignoreEncryption: true })
    const plan = buildFillPlan(def, values)
    const report = await applyFillPlan(PDFLib, pdfDoc, plan)
    const bytes = await pdfDoc.save()
    return { bytes, report }
  }

  // ------------------------------------------------------------ reads

  /** Current state of a checkbox field: /V plus each widget's on/appearance. */
  function readCheckState (PDFLib, field) {
    const acro = field.acroField
    const v = acro.dict.lookup(PDFLib.PDFName.of('V'))
    const widgets = acro.getWidgets().map(function (w) {
      const as = w.getAppearanceState()
      return { on: onName(PDFLib, w), as: as ? as.decodeText() : null }
    })
    const selected = widgets.filter(function (w) { return w.on && w.as === w.on }).map(function (w) { return w.on })
    return { value: v instanceof PDFLib.PDFName ? v.decodeText() : null, widgets, selected }
  }

  /** Read back every defined field (used by tests and the "check" view). */
  function readValues (PDFLib, pdfDoc, def) {
    const form = pdfDoc.getForm()
    const out = {}
    for (const field of listFields(def)) {
      const f = form.getField(field.name)
      if (f instanceof PDFLib.PDFTextField) out[field.name] = f.getText() || ''
      else if (f instanceof PDFLib.PDFCheckBox) out[field.name] = readCheckState(PDFLib, f)
      else if (f instanceof PDFLib.PDFRadioGroup) out[field.name] = f.getSelected() || ''
    }
    return out
  }

  /**
   * Field inventory of a PDF (port of the source inspect script): name, type,
   * multiline, maxLength, and per-widget on-state, page and rectangle.
   */
  function inspectForm (PDFLib, pdfDoc) {
    const form = pdfDoc.getForm()
    const pages = pdfDoc.getPages()
    const fields = []
    for (const f of form.getFields()) {
      let type = 'unknown'
      if (f instanceof PDFLib.PDFTextField) type = 'text'
      else if (f instanceof PDFLib.PDFCheckBox) type = 'checkbox'
      else if (f instanceof PDFLib.PDFRadioGroup) type = 'radio'
      else if (f instanceof PDFLib.PDFDropdown) type = 'dropdown'
      else if (f instanceof PDFLib.PDFOptionList) type = 'optionlist'
      else if (f instanceof PDFLib.PDFButton) type = 'button'
      else if (f instanceof PDFLib.PDFSignature) type = 'signature'
      const entry = { name: f.getName(), type }
      if (type === 'text') {
        entry.multiline = f.isMultiline()
        entry.maxLength = f.getMaxLength()
        entry.value = f.getText() || ''
      }
      if (type === 'radio') entry.options = f.getOptions()
      entry.widgets = f.acroField.getWidgets().map(function (w) {
        const r = w.getRectangle()
        const pageRef = w.P()
        const page = pages.findIndex(function (p) { return p.ref === pageRef })
        return {
          on: type === 'checkbox' || type === 'radio' ? onName(PDFLib, w) : undefined,
          page: page + 1,
          rect: [r.x, r.y, r.width, r.height]
        }
      })
      fields.push(entry)
    }
    return fields
  }

  const api = {
    FIELD_TYPES,
    listFields,
    initialValue,
    initialValues,
    formatValue,
    buildFillPlan,
    applyFillPlan,
    fillForm,
    selectCheckboxWidget,
    readCheckState,
    readValues,
    inspectForm
  }

  if (typeof module === 'object' && module.exports) module.exports = api
  else (root.VCF = root.VCF || {}).engine = api
})(typeof globalThis !== 'undefined' ? globalThis : this)
