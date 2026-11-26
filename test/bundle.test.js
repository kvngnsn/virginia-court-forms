'use strict'
// The Pages app ships committed files. Make sure they match the sources and
// that the bundle works the way a browser loads it (plain scripts, no require).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { ROOT, VCF } = require('./helpers')
const { bundle, OUT } = require('../scripts/build.js')

test('docs/vcf.js is up to date (run `npm run build` if this fails)', () => {
  assert.equal(fs.readFileSync(OUT, 'utf8'), bundle())
})

test('bundle loads as a browser script and exposes every form', () => {
  const sandbox = { console }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(fs.readFileSync(OUT, 'utf8'), sandbox)
  const V = sandbox.VCF
  assert.ok(V.formatters && V.resolvers && V.engine && V.sample)
  assert.deepEqual([...V.FORM_IDS], VCF.FORM_IDS)
  assert.equal(V.formList.length, VCF.forms.length)
  assert.equal(V.getForm('cc1433').number, 'CC-1433')
  assert.equal(V.formatters.formatDateLong('2026-03-12'), 'March 12, 2026')
})

test('vendored pdf-lib is the pinned 1.17.1 UMD build', () => {
  const file = path.join(ROOT, 'docs', 'vendor', 'pdf-lib-1.17.1.min.js')
  const PDFLib = require(file)
  assert.equal(typeof PDFLib.PDFDocument.load, 'function')
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'vendor', 'pdf-lib-1.17.1.LICENSE.txt')))
  const html = fs.readFileSync(path.join(ROOT, 'docs', 'index.html'), 'utf8')
  assert.match(html, /vendor\/pdf-lib-1\.17\.1\.min\.js/)
  assert.doesNotMatch(html, /https?:\/\/(cdn|unpkg|cdnjs)/, 'no CDN at runtime')
})
