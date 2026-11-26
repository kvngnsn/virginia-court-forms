/*
 * resolvers.js - pure functions that answer "what goes in this field?" from
 * the case profile alone.
 *
 * Ported from the source app's form engine (resolvers and the param
 * builder). Design rules kept from the source:
 *   - Signer identity is a case fact. If it cannot be determined, throw
 *     MissingSignerError instead of guessing.
 *   - Values are plain data. Formatting happens later, in the engine.
 *   - Court level is never guessed: no hint in the court name means null.
 */
(function (root) {
  'use strict'

  const fmt = typeof require === 'function' ? require('./formatters.js') : root.VCF.formatters

  const SIGNER_ROLES = ['ATTORNEY_FOR_PLAINTIFF', 'ATTORNEY_FOR_DEFENDANT', 'PLAINTIFF_PRO_SE', 'DEFENDANT_PRO_SE']
  const COURT_LEVELS = ['CIRCUIT', 'GENERAL_DISTRICT', 'JDR']

  class MissingSignerError extends Error {
    constructor (detail) {
      super('Cannot resolve signer: no attorney with an address and no pro se party name.' +
        (detail ? ' (' + detail + ')' : ''))
      this.name = 'MissingSignerError'
    }
  }

  function clean (v) { return v == null ? '' : String(v).trim() }

  function attorneyName (a) {
    if (!a) return ''
    if (clean(a.name)) return clean(a.name)
    return [clean(a.firstName), clean(a.lastName)].filter(Boolean).join(' ')
  }

  /**
   * Derive the signer from case facts. Resolution order (unchanged from the
   * source):
   *   1. attorney named + firm/office info present -> ATTORNEY_FOR_{side}
   *   2. no attorney, pro se party has a name     -> {side}_PRO_SE
   *   3. neither                                  -> throw MissingSignerError
   * Firm contact details win over the attorney's personal ones.
   */
  function resolveSigner (input) {
    const side = input && input.representing === 'DEFENDANT' ? 'DEFENDANT' : 'PLAINTIFF'
    const attorney = input && input.attorney
    const firm = input && input.firm
    const name = attorneyName(attorney)

    if (name) {
      // A bare name without an address is not a usable signature block.
      if (!firm) throw new MissingSignerError('attorney has no firm or office address')
      return {
        role: side === 'PLAINTIFF' ? 'ATTORNEY_FOR_PLAINTIFF' : 'ATTORNEY_FOR_DEFENDANT',
        name,
        vsbNumber: clean(attorney.vaBarNumber) || null,
        email: clean(firm.email) || clean(attorney.email) || null,
        phone: clean(firm.phone) || clean(attorney.phone) || null,
        address: {
          firmName: clean(firm.name) || null,
          line1: clean(firm.address) || null,
          line2: clean(firm.address2) || null,
          city: clean(firm.city) || null,
          state: clean(firm.state) || null,
          zip: clean(firm.zip) || null
        }
      }
    }

    const p = input && input.proSeParty
    if (p && clean(p.name)) {
      return {
        role: side === 'PLAINTIFF' ? 'PLAINTIFF_PRO_SE' : 'DEFENDANT_PRO_SE',
        name: clean(p.name),
        vsbNumber: null,
        email: clean(p.email) || null,
        phone: clean(p.phone) || null,
        address: {
          line1: clean(p.address) || null,
          city: clean(p.city) || null,
          state: clean(p.state) || null,
          zip: clean(p.zip) || null
        }
      }
    }

    throw new MissingSignerError()
  }

  /** "Name (VSB No. 12345)" for attorneys with a bar number; bare name otherwise. */
  function signerNameWithVSB (signer) {
    if (!signer) return ''
    if (String(signer.role).startsWith('ATTORNEY_') && signer.vsbNumber) {
      return signer.name + ' (VSB No. ' + signer.vsbNumber + ')'
    }
    return signer.name
  }

  /** Explicit level wins; otherwise parse the court name; otherwise null. */
  function resolveCourtLevel (input) {
    const i = input || {}
    if (i.courtLevel && COURT_LEVELS.includes(i.courtLevel)) return i.courtLevel
    const name = i.courtName || ''
    if (/juvenile/i.test(name)) return 'JDR'
    if (/general\s+district\s+court/i.test(name)) return 'GENERAL_DISTRICT'
    if (/circuit\s+court/i.test(name)) return 'CIRCUIT'
    return null
  }

  /** Locality, e.g. "Arlington County". Explicit wins; else strip court words. */
  function resolveCourtCounty (input) {
    const i = input || {}
    if (clean(i.courtCounty)) return clean(i.courtCounty)
    const name = i.courtName || ''
    if (!name) return null
    return name
      .replace(/\s*circuit\s+court\s*(of\s*)?/i, ' ')
      .replace(/\s*general\s+district\s+court\s*(of\s*)?/i, ' ')
      .replace(/\s*juvenile\s+(and|&)\s+domestic\s+relations\s+(district\s+)?court\s*(of\s*)?/i, ' ')
      .replace(/\s+/g, ' ')
      .trim() || null
  }

  function splitNames (v) {
    if (Array.isArray(v)) return v.map(clean).filter(Boolean)
    return clean(v).split(/\r?\n|;/).map(clean).filter(Boolean)
  }

  function partyValues (prefix, names, p, out) {
    const party = p || {}
    const street = clean(party.street)
    const csz = fmt.formatCityStateZip(clean(party.city), clean(party.state), clean(party.zip))
    out[prefix + '.street'] = street
    out[prefix + '.city'] = clean(party.city)
    out[prefix + '.state'] = clean(party.state)
    out[prefix + '.zip'] = clean(party.zip)
    out[prefix + '.cityState'] = [clean(party.city), clean(party.state)].filter(Boolean).join(', ')
    out[prefix + '.cityStateZip'] = csz
    out[prefix + '.fullAddress'] = [street, csz].filter(Boolean).join(', ')
    out[prefix + '.phone'] = clean(party.phone)
    out[prefix + '.email'] = clean(party.email)
    out[prefix + '.nameAndAddress'] = [names[0] || '', street, csz].filter(Boolean).join(', ')
  }

  /**
   * Turn the case profile the user typed into the flat source-value map that
   * field definitions point at with `source: '...'`. Never throws: a missing
   * signer becomes a warning and blank signer fields.
   */
  function resolveProfile (profile, opts) {
    const p = profile || {}
    const c = p.case || {}
    const s = p.signer || {}
    const out = {}
    const warnings = []

    const plaintiffs = splitNames(c.plaintiffs)
    const defendants = splitNames(c.defendants)

    out['case.caseNumber'] = clean(c.caseNumber)
    out['case.courtLevel'] = resolveCourtLevel({ courtLevel: c.courtLevel, courtName: c.courtName })
    out['case.courtLocality'] = resolveCourtCounty({ courtCounty: c.courtLocality, courtName: c.courtName }) || ''
    out['case.courtAddress'] = clean(c.courtAddress)
    out['case.plaintiff'] = plaintiffs[0] || ''
    out['case.plaintiffs'] = plaintiffs.join('; ')
    out['case.plaintiffList'] = plaintiffs
    out['case.defendant'] = defendants[0] || ''
    out['case.defendants'] = defendants.join('; ')
    out['case.defendantList'] = defendants

    partyValues('plaintiff', plaintiffs, p.plaintiff, out)
    partyValues('defendant', defendants, p.defendant, out)

    const side = s.side === 'DEFENDANT' ? 'DEFENDANT' : 'PLAINTIFF'
    const partyForSide = side === 'PLAINTIFF' ? p.plaintiff || {} : p.defendant || {}
    const hasOffice = [s.firm, s.street, s.city, s.zip].some(function (x) { return clean(x) })
    let signer = null
    try {
      signer = resolveSigner({
        representing: side,
        attorney: s.type === 'attorney' ? { name: s.name, vaBarNumber: s.vsb, email: s.email, phone: s.phone } : null,
        firm: s.type === 'attorney' && hasOffice
          ? { name: s.firm, address: s.street, address2: s.street2, city: s.city, state: s.state, zip: s.zip, email: s.email, phone: s.phone }
          : null,
        proSeParty: s.type === 'attorney' ? null : {
          name: (side === 'PLAINTIFF' ? plaintiffs : defendants)[0],
          address: partyForSide.street,
          city: partyForSide.city,
          state: partyForSide.state,
          zip: partyForSide.zip,
          phone: partyForSide.phone,
          email: partyForSide.email
        }
      })
    } catch (err) {
      if (!(err instanceof MissingSignerError)) throw err
      warnings.push(err.message)
    }

    const a = (signer && signer.address) || {}
    out['signer.role'] = signer ? signer.role : null
    out['signer.name'] = signer ? signer.name : ''
    out['signer.nameWithVSB'] = signer ? signerNameWithVSB(signer) : ''
    out['signer.vsb'] = signer && signer.vsbNumber ? signer.vsbNumber : ''
    out['signer.firm'] = a.firmName || ''
    out['signer.street'] = [a.line1, a.line2].filter(Boolean).join(', ')
    out['signer.city'] = a.city || ''
    out['signer.state'] = a.state || ''
    out['signer.zip'] = a.zip || ''
    out['signer.cityStateZip'] = fmt.formatCityStateZip(a.city, a.state, a.zip)
    out['signer.phone'] = signer && signer.phone ? fmt.formatPhone(signer.phone) : ''
    out['signer.email'] = signer && signer.email ? signer.email : ''
    out['signer.addressLine'] = [a.firmName, a.line1, a.line2].filter(Boolean).join(', ')
    out['signer.cityStateZipPhone'] = [out['signer.cityStateZip'], out['signer.phone']].filter(Boolean).join(', ')
    out['signer.addressPhone'] = signer
      ? fmt.formatAddressSingleLine({ line1: a.line1, line2: a.line2, city: a.city, state: a.state, zip: a.zip, phone: signer.phone })
      : ''
    // Address object; the engine picks single-line vs multiline per field.
    out['signer.addressBlock'] = signer ? Object.assign({}, a, { phone: signer.phone }) : null

    out.today = fmt.todayISO(opts && opts.now)

    return { values: out, signer, warnings }
  }

  const api = {
    SIGNER_ROLES,
    COURT_LEVELS,
    MissingSignerError,
    resolveSigner,
    signerNameWithVSB,
    resolveCourtLevel,
    resolveCourtCounty,
    resolveProfile,
    splitNames
  }

  if (typeof module === 'object' && module.exports) module.exports = api
  else (root.VCF = root.VCF || {}).resolvers = api
})(typeof globalThis !== 'undefined' ? globalThis : this)
