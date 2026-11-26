/*
 * formatters.js - value formatters for AcroForm fields.
 *
 * Ported from the source app's form engine (formatters module).
 * One place to normalise phones, addresses, money, dates and names so every
 * form writes the same conventions.
 *
 * Works as a CommonJS module (Node tests) and as a plain browser script
 * (attaches to globalThis.VCF.formatters). No dependencies.
 */
(function (root) {
  'use strict'

  // ---------------------------------------------------------------- phone

  /**
   * Normalise a US phone number to "(XXX) XXX-XXXX". Anything that is not a
   * 10-digit number (optionally with a leading 1) is returned unchanged, so
   * international or partial numbers are never mangled.
   */
  function formatPhone (raw) {
    if (!raw) return ''
    const s = String(raw)
    const digits = s.replace(/\D/g, '')
    const ten = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
    if (ten.length !== 10) return s
    return '(' + ten.slice(0, 3) + ') ' + ten.slice(3, 6) + '-' + ten.slice(6)
  }

  // -------------------------------------------------------------- address

  /** US postal "City, ST ZIP" - one space before the ZIP, no comma. */
  function formatCityStateZip (city, state, zip) {
    const cityState = [city, state].filter(Boolean).join(', ')
    return [cityState, zip].filter(Boolean).join(' ').trim()
  }

  function addressParts (addr) {
    const a = addr || {}
    const csz = formatCityStateZip(a.city, a.state, a.zip)
    const phone = a.phone ? formatPhone(a.phone) : null
    return [a.firmName, a.line1, a.line2, csz, phone]
      .map(function (p) { return p == null ? '' : String(p).trim() })
      .filter(Boolean)
  }

  /** Comma-joined one-liner, for single-line fields that drop newlines. */
  function formatAddressSingleLine (addr) {
    return addressParts(addr).join(', ')
  }

  /**
   * Line-separated block for multiline fields. The source engine used "\r"
   * because Acrobat, Preview and pdf.js all honour it; "\n" is accepted too.
   */
  function formatAddressMultiline (addr, sep) {
    return addressParts(addr).join(sep || '\r')
  }

  /** Pick the single-line or multiline form from the target field's flag. */
  function formatAddressBlock (addr, opts) {
    return opts && opts.multiline ? formatAddressMultiline(addr) : formatAddressSingleLine(addr)
  }

  // ---------------------------------------------------------------- money

  function parseAmount (raw) {
    if (raw === null || raw === undefined || raw === '') return null
    const num = typeof raw === 'number' ? raw : Number(String(raw).replace(/[$,\s]/g, ''))
    return Number.isFinite(num) ? num : null
  }

  function groupThousands (num) {
    const neg = num < 0
    const fixed = Math.abs(num).toFixed(2)
    const parts = fixed.split('.')
    const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    return (neg ? '-' : '') + whole + '.' + parts[1]
  }

  /** "$12,345.67". Unparseable input comes back unchanged (never zeroed). */
  function formatCurrency (raw) {
    if (raw === null || raw === undefined || raw === '') return ''
    const num = parseAmount(raw)
    if (num === null) return String(raw)
    const g = groupThousands(num)
    return g.startsWith('-') ? '-$' + g.slice(1) : '$' + g
  }

  /** "12,345.67" - for boxes where the form already prints the "$". */
  function formatAmount (raw) {
    if (raw === null || raw === undefined || raw === '') return ''
    const num = parseAmount(raw)
    if (num === null) return String(raw)
    return groupThousands(num)
  }

  // ---------------------------------------------------------------- dates

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December']
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  /**
   * Bare YYYY-MM-DD strings are read as LOCAL dates. new Date('2026-03-12')
   * is UTC midnight, which is the previous day in every US time zone.
   */
  function coerceDate (input) {
    if (!input) return null
    if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input
    const s = String(input).trim()
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (m) return validDate(Number(m[1]), Number(m[2]), Number(m[3]))
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (m) return validDate(Number(m[3]), Number(m[1]), Number(m[2]))
    return null
  }

  function validDate (y, mo, d) {
    const dt = new Date(y, mo - 1, d)
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null
    return dt
  }

  function pad2 (n) { return n < 10 ? '0' + n : String(n) }

  function rawOrEmpty (input) { return typeof input === 'string' ? input : '' }

  /** "03/12/2026" (MM/DD/YYYY). Unparseable input comes back unchanged. */
  function formatDateShort (input) {
    const d = coerceDate(input)
    if (!d) return rawOrEmpty(input)
    return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + '/' + d.getFullYear()
  }

  /** "3/12/2026" (M/D/YYYY) - matches forms whose field hint is m/d/yyyy. */
  function formatDateNumeric (input) {
    const d = coerceDate(input)
    if (!d) return rawOrEmpty(input)
    return (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear()
  }

  /** "March 12, 2026". Unparseable input comes back unchanged. */
  function formatDateLong (input) {
    const d = coerceDate(input)
    if (!d) return rawOrEmpty(input)
    return MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear()
  }

  /** "Thursday". Unparseable input comes back unchanged. */
  function formatWeekday (input) {
    const d = coerceDate(input)
    if (!d) return rawOrEmpty(input)
    return WEEKDAYS[d.getDay()]
  }

  /** "14:05" or "2:05 pm" -> "2:05 PM". Anything else comes back unchanged. */
  function formatTime (input) {
    if (!input) return ''
    const s = String(input).trim()
    const m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp][Mm])?$/)
    if (!m) return s
    let h = Number(m[1])
    const min = m[2]
    let ampm = m[3] ? m[3].toUpperCase() : null
    if (!ampm) {
      if (h > 23) return s
      ampm = h >= 12 ? 'PM' : 'AM'
      h = h % 12
      if (h === 0) h = 12
    } else if (h < 1 || h > 12) {
      return s
    }
    return h + ':' + min + ' ' + ampm
  }

  /** Local "today" as YYYY-MM-DD (the value an <input type="date"> holds). */
  function todayISO (now) {
    const d = now || new Date()
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
  }

  // ---------------------------------------------------------------- names

  /** ALL CAPS, for captions and signature blocks that require it. */
  function formatNameCaps (raw) {
    return (raw == null ? '' : String(raw)).toUpperCase()
  }

  /**
   * Spread names over a fixed number of form lines. Fits: one per line.
   * Overflow: the last line gets the remaining names joined with "; ".
   * (Port of distributeNames from the source pdfHelpers.)
   */
  function distributeNames (names, lineCount) {
    const list = (names || []).map(function (n) { return String(n).trim() }).filter(Boolean)
    const out = new Array(lineCount).fill('')
    if (list.length === 0 || lineCount < 1) return out
    if (list.length <= lineCount) {
      for (let i = 0; i < list.length; i++) out[i] = list[i]
      return out
    }
    for (let i = 0; i < lineCount - 1; i++) out[i] = list[i]
    out[lineCount - 1] = list.slice(lineCount - 1).join('; ')
    return out
  }

  // ----------------------------------------------------------- dispatcher

  const FORMATS = {
    phone: formatPhone,
    currency: formatCurrency,
    amount: formatAmount,
    'date-short': formatDateShort,
    'date-numeric': formatDateNumeric,
    'date-long': formatDateLong,
    weekday: formatWeekday,
    time: formatTime,
    'name-caps': formatNameCaps
  }

  /** Apply a named format by key (used by the engine when walking a map). */
  function applyFormat (name, value) {
    const str = value == null ? '' : String(value)
    if (!name) return str
    const fn = FORMATS[name]
    if (!fn) throw new Error('Unknown format: ' + name)
    return fn(str)
  }

  const api = {
    formatPhone,
    formatCityStateZip,
    formatAddressSingleLine,
    formatAddressMultiline,
    formatAddressBlock,
    formatCurrency,
    formatAmount,
    formatDateShort,
    formatDateNumeric,
    formatDateLong,
    formatWeekday,
    formatTime,
    formatNameCaps,
    distributeNames,
    coerceDate,
    todayISO,
    applyFormat,
    FORMAT_NAMES: Object.keys(FORMATS)
  }

  if (typeof module === 'object' && module.exports) module.exports = api
  else (root.VCF = root.VCF || {}).formatters = api
})(typeof globalThis !== 'undefined' ? globalThis : this)
