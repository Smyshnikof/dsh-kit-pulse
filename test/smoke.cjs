/* Offline smoke test: no dependencies, no browser, no network. */
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const pkg = JSON.parse(read('package.json'))

// Package, bundle and client manifest.
assert.equal(pkg.name, 'dsh-kit-pulse')
assert.equal(pkg.version, '1.0.0')
assert.equal(pkg.license, 'MIT')
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(pkg.dsh.client.platform, 'web')
assert.equal(pkg.dsh.client.immediately, true)
assert.deepEqual(pkg.dsh.client.inject, [
  '@deepseek-ai/dsh-client-ui-conversation',
  '@deepseek-ai/dsh-client-ui-session-status',
])
assert.match(read('cordis.patch.yml'), /id: kit-pulse[\s\S]*name: 'dsh-kit-pulse'/)
for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/ru.json', 'locale/en.json', 'locale/zh.json']) {
  assert.equal(fs.existsSync(path.join(root, file)), true, `missing ${file}`)
}

// Localized plugin-manager metadata.
const meta = { ru: JSON.parse(read('locale/ru.json')).meta, en: JSON.parse(read('locale/en.json')).meta, zh: JSON.parse(read('locale/zh.json')).meta }
assert.equal(meta.ru.title, 'Кит-пульс')
assert.equal(meta.ru.description, 'Живой кит под полем ввода показывает состояние сессии')
assert.equal(meta.en.title, 'Kit Pulse')
assert.equal(meta.en.description, 'A living whale below the composer shows the current session state')
assert.equal(meta.zh.title, '鲸鱼脉动')
assert.equal(meta.zh.description, '输入框下方的小鲸鱼实时显示当前会话状态')

// Original artwork and marketplace assets.
assert.match(read('icon.svg'), /<svg[^>]+width="36"[^>]+height="36"[^>]+viewBox="0 0 36 36"/)
const png = fs.readFileSync(path.join(root, 'assets/icon-180.png'))
assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
assert.equal(png.readUInt32BE(16), 180, 'marketplace icon width')
assert.equal(png.readUInt32BE(20), 180, 'marketplace icon height')
const screenshots = JSON.parse(read('screenshots.json'))
assert.ok(Array.isArray(screenshots) && screenshots.length >= 1 && screenshots.length <= 8)
for (const shot of screenshots) {
  assert.ok(!shot.startsWith('/') && !shot.includes('..'), 'screenshot must stay inside the package')
  const image = fs.readFileSync(path.join(root, shot))
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `not a PNG: ${shot}`)
}
for (const doc of ['README.md', 'README.ru.md', 'README.zh-CN.md', 'LICENSE']) {
  assert.ok(read(doc).length > 1000, `${doc} should be a full document`)
}
const demos = {
  'README.md': 'assets/demo/kit-pulse-en.gif',
  'README.ru.md': 'assets/demo/kit-pulse-ru.gif',
  'README.zh-CN.md': 'assets/demo/kit-pulse-zh-CN.gif',
}
for (const [doc, gifFile] of Object.entries(demos)) {
  const gif = fs.readFileSync(path.join(root, gifFile))
  assert.equal(gif.subarray(0, 6).toString('ascii'), 'GIF89a', `not a GIF89a: ${gifFile}`)
  assert.equal(gif.readUInt16LE(6), 1080, 'demo width')
  assert.equal(gif.readUInt16LE(8), 396, 'demo height')
  assert.ok(gif.length > 1000000, `${gifFile} should contain the animated demo`)
  assert.ok(read(doc).includes(gifFile), `${doc} should embed its localized demo`)
  assert.ok(!read(doc).includes('assets/screenshots/'), `${doc} should not embed legacy static screenshots`)
}

// Load the browser bundle the same way the DSH module loader does, with a tiny React stand-in.
const source = read('client.js')
let definition
const sandbox = { window: { __ModuleLoader__: { load(def) { definition = def } } } }
vm.runInNewContext(source, sandbox, { filename: 'client.js' })
assert.ok(definition, 'client module registers a factory')
assert.equal(definition.id, 'dsh-kit-pulse')

const React = {
  createElement(type, props, ...children) {
    const merged = { ...(props || {}) }
    if (children.length === 1) merged.children = children[0]
    else if (children.length > 1) merged.children = children
    if (typeof type === 'function') return type(merged)
    return { type, props: props || {}, children }
  },
  useId() { return ':smoke:' },
  Fragment: Symbol('Fragment'),
}
const plugin = definition.factory(name => {
  assert.equal(name, 'react')
  return React
})
for (const key of ['slots', 'locale', 'uiSession', 'uiSession.sessionStatus']) {
  assert.ok(plugin.inject.includes(key), `missing client inject: ${key}`)
}

const disposers = []
const registrations = []
const locales = []
const ctx = {
  effect(fn, label) {
    const dispose = fn()
    assert.equal(typeof dispose, 'function', `effect should return cleanup: ${label}`)
    disposers.push(dispose)
  },
  locale: {
    register(ns, locale, dict) {
      locales.push({ ns, locale, dict })
      return () => {}
    },
    bind(ns) {
      return key => locales.find(item => item.ns === ns && item.locale === 'ru')?.dict[key] ?? key
    },
  },
  slots: {
    inject(slot, callback) {
      assert.equal(slot, 'conversation.composer.dock')
      const dispose = callback()
      disposers.push(dispose)
      return dispose
    },
    register(options, component) {
      registrations.push({ options, component })
      return () => {}
    },
  },
}
plugin.apply(ctx)

assert.equal(locales.length, 3, 'registers Russian, English and Chinese copy')
assert.deepEqual(locales.map(item => item.locale).sort(), ['en', 'ru', 'zh'])
const dictionaries = Object.fromEntries(locales.map(item => [item.locale, item.dict]))
const copyKeys = Object.keys(dictionaries.ru).sort()
for (const locale of ['en', 'zh']) assert.deepEqual(Object.keys(dictionaries[locale]).sort(), copyKeys)
assert.equal(registrations.length, 1)
const reg = registrations[0]
assert.equal(reg.options.name, 'conversation.composer.dock')
assert.equal(reg.options.id, 'kit-pulse')
assert.equal(reg.options.order, 20)
assert.equal(reg.options.locale, 'kitPulse')
assert.equal(reg.options.label(), 'Кит-пульс')

const SESSION = 'session-smoke'
const expected = {
  ru: { idle: 'Дремлет', running: 'Ныряет', waiting: 'Ждёт вашего „да“', failed: 'Сбой — смотреть журнал', kicker: 'Кит-пульс' },
  en: { idle: 'Dozing', running: 'Diving', waiting: 'Waiting for your “yes”', failed: 'Failure — check the log', kicker: 'Kit Pulse' },
  zh: { idle: '打盹中', running: '下潜中', waiting: '等您说“好”', failed: '故障 — 查看日志', kicker: '鲸鱼脉动' },
}
const statuses = [
  ['idle', { running: false, pendingInteraction: undefined, completionUnread: false, completionFailed: false }, 'idle'],
  ['running', { running: true, pendingInteraction: undefined, completionUnread: false, completionFailed: false }, 'running'],
  ['waiting', { running: false, pendingInteraction: { kind: 'approval', key: 'q1' }, completionUnread: false, completionFailed: false }, 'waiting'],
  ['waiting', { running: true, pendingInteraction: { kind: 'approval', key: 'q2' }, completionUnread: false, completionFailed: false }, 'waiting'],
  ['running', { running: true, pendingInteraction: undefined, completionUnread: true, completionFailed: true }, 'running'],
  ['failed', { running: false, pendingInteraction: undefined, completionUnread: true, completionFailed: true }, 'failed'],
  ['idle', { running: undefined, pendingInteraction: undefined, completionUnread: false, completionFailed: false }, 'idle'],
]
const flat = (node, out = []) => {
  if (node == null || node === false) return out
  if (Array.isArray(node)) { node.forEach(child => flat(child, out)); return out }
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out }
  if (typeof node === 'object' && Array.isArray(node.children)) node.children.forEach(child => flat(child, out))
  return out
}
const findAll = (node, test, out = []) => {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) { node.forEach(child => findAll(child, test, out)); return out }
  if (test(node)) out.push(node)
  if (Array.isArray(node.children)) node.children.forEach(child => findAll(child, test, out))
  return out
}
function render(locale, status) {
  let selected = false
  const useSessionStatus = selector => {
    selected = true
    return selector(new Map([[SESSION, status]]))
  }
  const tree = reg.component({ sessionId: SESSION, useSessionStatus, t: key => dictionaries[locale][key] })
  assert.ok(selected, 'uses the standard useSessionStatus(snapshot => snapshot.get(sessionId)) hook')
  return tree
}

for (const locale of ['ru', 'en', 'zh']) {
  for (const [phase, status, expectedPhase] of statuses) {
    const tree = render(locale, status)
    const words = expected[locale]
    const caption = words[expectedPhase]
    assert.equal(tree.props.role, 'status')
    assert.equal(tree.props['aria-live'], 'polite')
    assert.equal(tree.props['aria-atomic'], true)
    assert.equal(tree.props['data-phase'], expectedPhase)
    assert.equal(tree.props['data-kit-pulse'], '1')
    assert.ok(tree.props['aria-label'].includes(caption), `${locale} aria-label should include state`)
    assert.ok(flat(tree).includes(caption), `${locale} visible caption in ${expectedPhase}`)
    assert.ok(flat(tree).includes(words.kicker), `${locale} kicker`)
    assert.equal(findAll(tree, n => n.type === 'style').length, 1)
    const svg = findAll(tree, n => n.type === 'svg' && n.props.className === 'kp-swimmer')[0]
    assert.ok(svg, 'whale SVG is present')
    for (const part of ['kp-tail', 'kp-fin', 'kp-fountain']) {
      assert.equal(findAll(svg, n => n.props.className === part).length, 1, `whale ${part}`)
    }
    assert.equal(findAll(tree, n => ['table', 'form', 'input', 'button', 'a'].includes(n.type)).length, 0, 'no forms, tables or controls')
    assert.equal(findAll(tree, n => n.props.className === 'kp-bubble').length, 8)
  }
}

// Missing status and absent session id both fall back to idle.
const noStatus = reg.component({ sessionId: SESSION, useSessionStatus: selector => selector(new Map()), t: key => dictionaries.ru[key] })
assert.equal(noStatus.props['data-phase'], 'idle')
const noSession = reg.component({ sessionId: undefined, useSessionStatus: selector => selector(new Map()), t: key => dictionaries.ru[key] })
assert.equal(noSession.props['data-phase'], 'idle')

// Bubbles use shorter animation durations while running than while idle.
const idleBubble = findAll(render('ru', statuses[0][1]), n => n.props.className === 'kp-bubble')[0]
const runningBubble = findAll(render('ru', statuses[1][1]), n => n.props.className === 'kp-bubble')[0]
assert.ok(parseFloat(runningBubble.props.style.animationDuration) < parseFloat(idleBubble.props.style.animationDuration))
assert.notEqual(runningBubble.props.style.animationDuration, idleBubble.props.style.animationDuration)

const css = findAll(render('ru', statuses[0][1]), n => n.type === 'style')[0].children[0]
assert.match(css, /height: 52px/)
assert.match(css, /flex: 0 1 360px/)
assert.match(css, /@container kit-pulse \(max-width: 332px\)/)
assert.match(css, /prefers-reduced-motion: reduce/)
assert.match(css, /container-type: inline-size/)
assert.match(css, /@media \(max-width: 720px\)/)
for (const forbidden of ['fetch(', 'XMLHttpRequest', 'WebSocket', 'localStorage', 'sessionStorage', '@deepseek-ai/', 'document.', 'window.']) {
  // window.__ModuleLoader__ is the single registration entry point above; the factory body must not touch the DOM.
  const body = source.slice(source.indexOf('factory(require)'))
  assert.ok(!body.includes(forbidden), `client must not use ${forbidden}`)
}
for (const d of disposers.reverse()) assert.equal(typeof d, 'function')

console.log(`SMOKE OK — ${locales.length} locales, ${statuses.length * 3} state renders, ${screenshots.length} screenshots, ${Object.keys(demos).length} localized GIF demos`)
