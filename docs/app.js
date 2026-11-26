/* Virginia Court Forms - browser UI. Plain JS, no build step.
 * Depends on vendor/pdf-lib-1.17.1.min.js (global PDFLib) and vcf.js (global VCF). */
(function () {
  'use strict'

  const V = window.VCF
  const PDFLib = window.PDFLib
  const STORE_KEY = 'vcf.profile.v1'

  const GROUPS = [
    ['Filing and service', ['cc1416', 'cc1433', 'cc1406', 'cc1407', 'cc1418', 'cc1435']],
    ['Subpoena, fees and appeal', ['cc1342', 'cc1414', 'cc1345', 'cc1480']],
    ['Judgments and collection', ['cc1420', 'cc1481', 'cc1485', 'cc1486', 'cc1478', 'cc1462', 'cc1463', 'cc1501', 'cc1505']],
    ['Federal', ['sf95']]
  ]

  const LEVELS = [['', '—'], ['CIRCUIT', 'Circuit Court'], ['GENERAL_DISTRICT', 'General District Court'], ['JDR', 'Juvenile & Domestic Relations']]
  const PROFILE_FIELDS = [
    ['Case', [
      ['case.caseNumber', 'Case number'],
      ['case.courtLevel', 'Court level', 'select', LEVELS],
      ['case.courtLocality', 'Court locality (e.g. Example County)'],
      ['case.courtAddress', 'Court address'],
      ['case.plaintiffs', 'Plaintiff(s), one per line', 'textarea'],
      ['case.defendants', 'Defendant(s), one per line', 'textarea']
    ]],
    ['Plaintiff contact', [
      ['plaintiff.street', 'Street'], ['plaintiff.city', 'City'], ['plaintiff.state', 'State'],
      ['plaintiff.zip', 'ZIP'], ['plaintiff.phone', 'Phone', 'tel'], ['plaintiff.email', 'Email', 'email']
    ]],
    ['Defendant contact', [
      ['defendant.street', 'Street'], ['defendant.city', 'City'], ['defendant.state', 'State'],
      ['defendant.zip', 'ZIP'], ['defendant.phone', 'Phone', 'tel'], ['defendant.email', 'Email', 'email']
    ]],
    ['Who signs', [
      ['signer.type', 'Signer', 'select', [['attorney', 'Attorney'], ['pro_se', 'Party (pro se)']]],
      ['signer.side', 'Represents / is the', 'select', [['PLAINTIFF', 'Plaintiff'], ['DEFENDANT', 'Defendant']]],
      ['signer.name', 'Attorney name', 'text', null, true],
      ['signer.vsb', 'VSB number', 'text', null, true],
      ['signer.firm', 'Firm', 'text', null, true],
      ['signer.street', 'Office street', 'text', null, true],
      ['signer.street2', 'Suite / line 2', 'text', null, true],
      ['signer.city', 'City', 'text', null, true],
      ['signer.state', 'State', 'text', null, true],
      ['signer.zip', 'ZIP', 'text', null, true],
      ['signer.phone', 'Phone', 'tel', null, true],
      ['signer.email', 'Email', 'email', null, true]
    ]]
  ]

  const state = {
    formId: null,
    values: {},
    pdfCache: {},
    profile: emptyProfile(),
    showNames: false
  }

  // ---------------------------------------------------------------- utils

  function h (tag, attrs) {
    const el = document.createElement(tag)
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        const v = attrs[k]
        if (v == null || v === false) continue
        if (k === 'class') el.className = v
        else if (k === 'text') el.textContent = v
        else if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
        else if (v === true) el.setAttribute(k, '')
        else el.setAttribute(k, v)
      }
    }
    for (let i = 2; i < arguments.length; i++) {
      const c = arguments[i]
      if (c == null || c === false) continue
      el.append(c instanceof Node ? c : document.createTextNode(String(c)))
    }
    return el
  }

  function emptyProfile () {
    return { case: {}, plaintiff: {}, defendant: {}, signer: { type: 'attorney', side: 'PLAINTIFF' } }
  }

  function getPath (obj, path) {
    const [a, b] = path.split('.')
    return (obj[a] && obj[a][b]) || ''
  }
  function setPath (obj, path, value) {
    const [a, b] = path.split('.')
    obj[a] = obj[a] || {}
    obj[a][b] = value
  }

  function storageGet () {
    try { return JSON.parse(window.localStorage.getItem(STORE_KEY) || 'null') } catch (e) { return null }
  }
  function storageSet (value) {
    try {
      if (value) window.localStorage.setItem(STORE_KEY, JSON.stringify(value))
      else window.localStorage.removeItem(STORE_KEY)
    } catch (e) { /* storage blocked: profile simply is not remembered */ }
  }

  function currentDef () { return state.formId ? V.getForm(state.formId) : null }
  function resolved () { return V.resolvers.resolveProfile(state.profile) }
  function verifyCount (def) { return V.engine.listFields(def).filter((f) => f.verify).length }

  // ---------------------------------------------------------------- picker

  function renderList (filter) {
    const box = document.getElementById('form-list')
    box.textContent = ''
    const q = (filter || '').trim().toLowerCase()
    let shown = 0
    for (const [title, ids] of GROUPS) {
      const items = ids.map((id) => V.getForm(id)).filter((d) => d && (!q ||
        (d.number + ' ' + d.title + ' ' + d.id).toLowerCase().includes(q)))
      if (!items.length) continue
      box.append(h('p', { class: 'group-title', text: title }))
      for (const d of items) {
        shown++
        const nVerify = verifyCount(d)
        box.append(h('button', {
          type: 'button',
          class: 'form-item',
          'aria-current': d.id === state.formId ? 'true' : 'false',
          onclick: () => {
            selectForm(d.id)
            // Single-column layout: jump past the list to the form.
            if (window.innerWidth < 900) document.getElementById('form-view').scrollIntoView()
          }
        },
        h('span', { class: 'num', text: d.number }),
        h('span', { class: 'ttl', text: d.title }),
        h('span', { class: 'meta', text: 'Rev. ' + d.revision + (nVerify ? ' · ' + nVerify + ' to verify' : '') })))
      }
    }
    if (!shown) box.append(h('p', { class: 'empty', text: 'No form matches.' }))
  }

  // ---------------------------------------------------------------- profile

  function renderProfile () {
    const box = document.getElementById('profile-fields')
    box.textContent = ''
    box.classList.toggle('hidden-attorney', state.profile.signer.type !== 'attorney')
    for (const [title, items] of PROFILE_FIELDS) {
      const grid = h('div', { class: 'fields' })
      for (const [path, label, kind, options, attorneyOnly] of items) {
        const id = 'p-' + path.replace('.', '-')
        let input
        if (kind === 'select') {
          input = h('select', { id })
          for (const [v, l] of options) input.append(h('option', { value: v, text: l }))
          input.value = getPath(state.profile, path) || options[0][0]
        } else if (kind === 'textarea') {
          input = h('textarea', { id, rows: '2' })
          input.value = getPath(state.profile, path)
        } else {
          input = h('input', { id, type: kind || 'text', autocomplete: 'off' })
          input.value = getPath(state.profile, path)
        }
        input.addEventListener('input', () => onProfileInput(path, input.value))
        input.addEventListener('change', () => onProfileInput(path, input.value))
        grid.append(h('div', { class: 'field' + (kind === 'textarea' ? ' wide' : '') + (attorneyOnly ? ' attorney-only' : '') },
          h('label', { for: id, text: label }), input))
      }
      box.append(h('div', { class: 'profile-group' }, h('h3', { text: title }), grid))
    }
    showProfileWarnings()
  }

  function onProfileInput (path, value) {
    setPath(state.profile, path, value)
    if (path === 'signer.type') {
      document.getElementById('profile-fields').classList.toggle('hidden-attorney', value !== 'attorney')
    }
    if (document.getElementById('remember').checked) storageSet(state.profile)
    showProfileWarnings()
  }

  function showProfileWarnings () {
    const warn = document.getElementById('profile-warn')
    const r = resolved()
    const hasAny = JSON.stringify(state.profile.case) !== '{}'
    if (hasAny && r.warnings.length) {
      warn.hidden = false
      warn.textContent = r.warnings.join(' ') + ' Signer fields will stay blank.'
    } else {
      warn.hidden = true
    }
  }

  /** Overwrite every profile-sourced field of the current form. */
  function applyProfile (def, onlyEmpty) {
    const init = V.engine.initialValues(def, resolved().values)
    const vals = state.values[def.id] || (state.values[def.id] = {})
    for (const f of V.engine.listFields(def)) {
      if (!f.source) { if (!(f.name in vals)) vals[f.name] = init[f.name]; continue }
      const cur = vals[f.name]
      const empty = cur === undefined || cur === '' || cur === false
      if (!onlyEmpty || empty) vals[f.name] = init[f.name]
    }
  }

  // ---------------------------------------------------------------- form view

  function selectForm (id) {
    if (!V.getForm(id)) return
    state.formId = id
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id)
    const def = currentDef()
    if (!state.values[id]) applyProfile(def, false)
    renderList(document.getElementById('search').value)
    renderForm()
  }

  function renderForm () {
    const view = document.getElementById('form-view')
    view.textContent = ''
    const def = currentDef()
    if (!def) {
      view.append(h('div', { class: 'card empty', text: 'Pick a form from the list to start.' }))
      return
    }
    const vals = state.values[def.id]
    const nVerify = verifyCount(def)
    const total = V.engine.listFields(def).length

    const head = h('div', { class: 'form-head' },
      h('div', { class: 'num', text: def.number }),
      h('h2', { text: def.title }),
      h('p', { class: 'facts' },
        h('span', { text: def.court }),
        def.authority ? h('span', { text: def.authority }) : null,
        h('span', { text: 'Revision ' + def.revision }),
        h('a', { href: def.sourceUrl, rel: 'noopener', text: 'Official source' }),
        h('a', { href: def.pdf, text: 'Blank PDF' })),
      h('p', { class: 'status-line' },
        h('span', { class: 'tag tag-mapped', text: 'mapped' }), ' ',
        'All ' + total + ' fillable fields are mapped with labels from the printed form.',
        nVerify ? h('span', null, ' ', h('span', { class: 'tag tag-verify', text: 'verify' }), ' ' + nVerify + ' field' + (nVerify > 1 ? 's are' : ' is') + ' unlabeled on the form; check placement in the filled PDF.') : null),
      def.notes && def.notes.length ? h('ul', { class: 'notes' }, ...def.notes.map((n) => h('li', { text: n }))) : null)

    const namesToggle = h('input', { type: 'checkbox', id: 'show-names' })
    namesToggle.checked = state.showNames
    namesToggle.addEventListener('change', () => {
      state.showNames = namesToggle.checked
      card.classList.toggle('show-names', state.showNames)
    })
    const toolbar = h('div', { class: 'toolbar' },
      h('span', { text: 'Fields linked to the case profile are pre-filled. Edit anything before filling.' }),
      h('label', { class: 'inline-check' }, namesToggle, 'Show PDF field names'))

    const form = h('form', { novalidate: true, onsubmit: (e) => { e.preventDefault(); fillAndDownload() } })
    let idx = 0
    for (const section of def.sections) {
      const grid = h('div', { class: 'fields' })
      for (const field of section.fields) grid.append(renderField(def, field, vals, idx++))
      form.append(h('fieldset', null, h('legend', { text: section.title }), grid))
    }

    const result = h('div', { class: 'result', id: 'result', role: 'status' })
    const fillBtn = h('button', { type: 'submit', class: 'btn btn-primary', id: 'fill-btn', text: 'Fill PDF and download' })
    const resetBtn = h('button', {
      type: 'button',
      class: 'btn',
      text: 'Reset form',
      onclick: () => { delete state.values[def.id]; applyProfile(def, false); renderForm() }
    })
    form.append(h('div', { class: 'actions' }, fillBtn, resetBtn, result))

    const card = h('div', { class: 'card' + (state.showNames ? ' show-names' : '') }, head, toolbar, form)
    view.append(card)
  }

  function renderField (def, field, vals, i) {
    const type = field.type || 'text'
    const id = 'f-' + i
    const fname = h('span', { class: 'fname', text: field.name })
    const hint = field.verify ? h('p', { class: 'hint' }, h('span', { class: 'tag tag-verify', text: 'verify' }), ' ' + field.verify) : null

    if (type === 'checkbox') {
      const input = h('input', { type: 'checkbox', id })
      input.checked = vals[field.name] === true
      input.addEventListener('change', () => { vals[field.name] = input.checked })
      return h('div', { class: 'field wide' }, h('label', { class: 'checkline', for: id }, input, h('span', { text: field.label })), fname, hint)
    }

    if (type === 'choice' || type === 'radio') {
      const group = h('div', { class: 'options', role: 'radiogroup', 'aria-labelledby': id + '-l' })
      const opts = [{ on: '', label: '(leave blank)' }].concat(field.options)
      opts.forEach((o, j) => {
        const rid = id + '-' + j
        const input = h('input', { type: 'radio', name: id, id: rid, value: o.on })
        input.checked = (vals[field.name] || '') === o.on
        input.addEventListener('change', () => { if (input.checked) vals[field.name] = o.on })
        group.append(h('label', { class: 'checkline', for: rid }, input, h('span', { text: o.label })))
      })
      return h('div', { class: 'field wide' }, h('span', { class: 'label', id: id + '-l', text: field.label }), group, fname, hint)
    }

    let input
    if (field.multiline) {
      input = h('textarea', { id, rows: '3' })
    } else {
      let inputType = 'text'
      if (type === 'date') inputType = 'date'
      else if (type === 'time') inputType = 'time'
      else if (field.format === 'phone') inputType = 'tel'
      input = h('input', { id, type: inputType, autocomplete: 'off' })
      if (field.format === 'amount' || field.format === 'currency') input.setAttribute('inputmode', 'decimal')
      if (field.maxLength) input.setAttribute('maxlength', String(field.maxLength))
    }
    input.value = vals[field.name] || ''
    input.addEventListener('input', () => { vals[field.name] = input.value })
    const wide = field.multiline || field.label.length > 60
    return h('div', { class: 'field' + (wide ? ' wide' : '') }, h('label', { for: id, text: field.label }), input, fname, hint)
  }

  // ---------------------------------------------------------------- fill

  async function getBlankPdf (def) {
    if (state.pdfCache[def.id]) return state.pdfCache[def.id]
    try {
      const res = await fetch(def.pdf)
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const bytes = new Uint8Array(await res.arrayBuffer())
      state.pdfCache[def.id] = bytes
      return bytes
    } catch (err) {
      // file:// pages cannot fetch; let the user pick the blank PDF instead.
      return pickPdfFile(def)
    }
  }

  function pickPdfFile (def) {
    return new Promise((resolve, reject) => {
      const result = document.getElementById('result')
      const input = h('input', { type: 'file', accept: 'application/pdf,.pdf' })
      const box = h('div', { class: 'picker-file' },
        'The browser blocked loading ' + def.pdf + ' (this happens when the page is opened as a local file). Choose that file from the docs/forms folder: ',
        input)
      result.textContent = ''
      result.append(box)
      input.addEventListener('change', async () => {
        const file = input.files && input.files[0]
        if (!file) return reject(new Error('No file chosen'))
        const bytes = new Uint8Array(await file.arrayBuffer())
        state.pdfCache[def.id] = bytes
        resolve(bytes)
      })
    })
  }

  function download (bytes, filename) {
    const blob = new Blob([bytes], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = h('a', { href: url, download: filename })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  async function fillAndDownload () {
    const def = currentDef()
    const btn = document.getElementById('fill-btn')
    const result = document.getElementById('result')
    btn.disabled = true
    result.className = 'result'
    result.textContent = 'Filling…'
    try {
      const blank = await getBlankPdf(def)
      const { bytes, report } = await V.engine.fillForm(PDFLib, blank, def, state.values[def.id])
      download(bytes, def.number + '-filled.pdf')
      result.textContent = ''
      result.className = 'result ' + (report.errors.length || report.missing.length ? 'err' : 'ok')
      result.append(h('div', { text: 'Downloaded ' + def.number + '-filled.pdf: ' + report.filled.length + ' fields written, ' + report.skipped.length + ' left blank. The PDF stays editable.' }))
      const problems = report.errors.map((e) => e.name + ': ' + e.message)
        .concat(report.missing.map((n) => n + ': not found in this PDF'))
        .concat(report.replaced.map((n) => n + ': unsupported characters replaced with "?"'))
      if (problems.length) result.append(h('ul', null, ...problems.map((p) => h('li', { text: p }))))
    } catch (err) {
      result.className = 'result err'
      result.textContent = 'Could not fill the PDF: ' + err.message
    } finally {
      btn.disabled = false
    }
  }

  // ---------------------------------------------------------------- init

  function init () {
    if (!V || !PDFLib) {
      document.getElementById('form-view').textContent = 'Scripts failed to load.'
      return
    }
    const saved = storageGet()
    if (saved) {
      state.profile = Object.assign(emptyProfile(), saved)
      document.getElementById('remember').checked = true
    }
    document.getElementById('remember').addEventListener('change', (e) => {
      storageSet(e.target.checked ? state.profile : null)
    })
    document.getElementById('load-sample').addEventListener('click', () => {
      state.profile = JSON.parse(JSON.stringify(V.sample.SAMPLE_PROFILE))
      if (document.getElementById('remember').checked) storageSet(state.profile)
      renderProfile()
      const def = currentDef()
      if (def) { applyProfile(def, false); renderForm() }
    })
    document.getElementById('clear-profile').addEventListener('click', () => {
      state.profile = emptyProfile()
      if (document.getElementById('remember').checked) storageSet(state.profile)
      renderProfile()
    })
    document.getElementById('apply-profile').addEventListener('click', () => {
      const def = currentDef()
      if (def) { applyProfile(def, false); renderForm() }
    })
    document.getElementById('search').addEventListener('input', (e) => renderList(e.target.value))
    window.addEventListener('hashchange', () => selectForm(location.hash.slice(1)))

    renderProfile()
    const fromHash = location.hash.slice(1)
    if (V.getForm(fromHash)) selectForm(fromHash)
    else { renderList(''); renderForm() }
  }

  init()
})()
