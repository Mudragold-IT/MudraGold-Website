/* Mudra Gold content admin.
   No framework, no build step: the page talks to /api/admin/* (Cloudflare Pages
   Functions). Every field on the site lives in a content JSON file, so this
   editor walks that JSON and renders an input for each value. Nothing about a
   section is hard-coded here: add a field in the content file and it appears. */
const $ = (s) => document.querySelector(s)
const state = { files: [], path: null, json: null, sha: null, dirty: false }

const IMG = /\.(png|jpe?g|webp|avif|svg)$/i
const isLoc = (v) => v && typeof v === 'object' && !Array.isArray(v) && ('en' in v || 'hi' in v) &&
  Object.keys(v).every((k) => k === 'en' || k === 'hi')

async function api(path, opts = {}) {
  const res = await fetch('/api/admin' + path, {
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    ...opts,
  })
  if (res.status === 401) { showGate('Session expired, sign in again.'); throw new Error('unauthorised') }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || ('Request failed (' + res.status + ')'))
  return data
}

function showGate(msg = '') {
  $('#app').hidden = true
  $('#gate').hidden = false
  $('#gateMsg').textContent = msg
}
function showApp() {
  $('#gate').hidden = true
  $('#app').hidden = false
}
function setState(text, kind = '') {
  const el = $('#state'); el.textContent = text; el.className = 'state' + (kind ? ' state--' + kind : '')
}

/* ---------------- sign in ---------------- */
$('#gate').addEventListener('submit', async (e) => {
  e.preventDefault()
  $('#gateMsg').textContent = ''
  try {
    await api('/login', { method: 'POST', body: JSON.stringify({ password: $('#pw').value }) })
    $('#pw').value = ''
    await boot()
  } catch (err) {
    $('#gateMsg').textContent = err.message === 'unauthorised' ? 'Wrong password.' : err.message
  }
})
$('#logout').addEventListener('click', async () => {
  await api('/logout', { method: 'POST' }).catch(() => {})
  showGate('Signed out.')
})

/* ---------------- file list ---------------- */
async function boot() {
  const { files } = await api('/files')
  state.files = files
  renderNav()
  showApp()
  const first = files.find((f) => f.path === state.path) || files[0]
  if (first) open(first.path)
}

function renderNav() {
  const nav = $('#nav'); nav.innerHTML = ''
  const groups = {}
  for (const f of state.files) (groups[f.group] ||= []).push(f)
  for (const [group, items] of Object.entries(groups)) {
    const h = document.createElement('h2'); h.textContent = group; nav.append(h)
    for (const f of items) {
      const b = document.createElement('button')
      b.type = 'button'; b.textContent = f.label
      b.dataset.path = f.path
      b.addEventListener('click', () => open(f.path))
      nav.append(b)
    }
  }
}

async function open(path) {
  if (state.dirty && !confirm('You have unsaved changes on this page. Leave anyway?')) return
  setState('Loading…')
  const data = await api('/file?path=' + encodeURIComponent(path))
  state.path = path; state.json = data.json; state.sha = data.sha; state.dirty = false
  const meta = state.files.find((f) => f.path === path)
  $('#title').textContent = meta ? meta.label : path
  $('#sub').textContent = meta && meta.help ? meta.help : 'Changes go live about a minute after you save.'
  $('#save').disabled = true
  for (const b of document.querySelectorAll('#nav button')) b.setAttribute('aria-current', String(b.dataset.path === path))
  renderForm()
  setState('')
}

/* ---------------- generic form ---------------- */
const label = (k) => String(k).replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

function markDirty() {
  state.dirty = true
  $('#save').disabled = false
  setState('Unsaved changes')
}

function renderForm() {
  const form = $('#form'); form.innerHTML = ''
  form.append(...renderValue(state.json, '', 0))
}

function field(text, value, onChange, opts = {}) {
  const wrap = document.createElement('div'); wrap.className = 'row'
  const id = 'f' + Math.random().toString(36).slice(2, 8)
  const l = document.createElement('label'); l.className = 'fld'; l.htmlFor = id; l.textContent = text
  const input = document.createElement(opts.multiline ? 'textarea' : 'input')
  input.id = id; input.value = value == null ? '' : String(value)
  if (!opts.multiline) input.type = 'text'
  input.addEventListener('input', () => { onChange(input.value); markDirty() })
  wrap.append(l, input)
  if (opts.hint) { const h = document.createElement('p'); h.className = 'hint'; h.textContent = opts.hint; wrap.append(h) }
  return wrap
}

function imageField(text, value, onChange) {
  const wrap = document.createElement('div'); wrap.className = 'row'
  const l = document.createElement('label'); l.className = 'fld'; l.textContent = text
  const row = document.createElement('div'); row.className = 'imgrow'
  const img = document.createElement('img'); img.alt = ''; img.src = value || ''
  const input = document.createElement('input'); input.type = 'text'; input.value = value || ''
  input.addEventListener('input', () => { onChange(input.value); img.src = input.value; markDirty() })
  const up = document.createElement('button'); up.type = 'button'; up.className = 'btn btn--ghost'
  up.style.color = 'var(--navy)'; up.style.borderColor = '#cfd6ea'; up.textContent = 'Upload'
  const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true
  up.addEventListener('click', () => file.click())
  file.addEventListener('change', async () => {
    const f = file.files[0]; if (!f) return
    setState('Uploading…')
    const body = new FormData(); body.append('file', f)
    const res = await fetch('/api/admin/upload', { method: 'POST', credentials: 'same-origin', body })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) { setState(data.error || 'Upload failed', 'err'); return }
    input.value = data.path; img.src = data.path; onChange(data.path); markDirty()
    setState('Uploaded', 'ok')
  })
  row.append(img, input, up, file)
  wrap.append(l, row)
  return wrap
}

function renderValue(value, key, depth, skipTitle) {
  const nodes = []
  if (isLoc(value)) {
    const g = document.createElement('div'); g.className = 'group'
    const t = document.createElement('p'); t.className = 'group__title'; t.textContent = label(key || 'text'); g.append(t)
    const pair = document.createElement('div'); pair.className = 'pair'
    pair.append(
      field('English', value.en, (v) => { value.en = v }),
      field('Hindi', value.hi == null ? '' : value.hi, (v) => { value.hi = v }),
    )
    g.append(pair); nodes.push(g); return nodes
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => {
      if (isLoc(item)) { nodes.push(field(label(key) + ' ' + (i + 1), item.en, (v) => { item.en = v })); return }
      if (item && typeof item === 'object') {
        const g = document.createElement('div'); g.className = 'group'
        const t = document.createElement('p'); t.className = 'group__title'; t.textContent = label(key) + ' ' + (i + 1)
        g.append(t, ...renderValue(item, key, depth + 1, true)); nodes.push(g)
      } else {
        nodes.push(field(label(key) + ' ' + (i + 1), item, (v) => { value[i] = v }))
      }
    })
    return nodes
  }
  if (value && typeof value === 'object') {
    if (depth > 0) {
      const g = document.createElement('div'); g.className = 'group'
      if (!skipTitle) {
        const t = document.createElement('p'); t.className = 'group__title'; t.textContent = label(key || 'details')
        g.append(t)
      }
      for (const [k, v] of Object.entries(value)) g.append(...renderValue(v, k, depth + 1))
      nodes.push(g); return nodes
    }
    for (const [k, v] of Object.entries(value)) nodes.push(...renderValue(v, k, depth + 1))
    return nodes
  }
  if (typeof value === 'boolean') {
    const wrap = document.createElement('div'); wrap.className = 'row'
    const l = document.createElement('label'); l.className = 'fld'; l.textContent = label(key)
    const sel = document.createElement('select')
    sel.innerHTML = '<option value="true">Yes</option><option value="false">No</option>'
    sel.value = String(value)
    sel.addEventListener('change', () => { value; markDirty() })
    wrap.append(l, sel)
    nodes.push(wrap); return nodes
  }
  if (typeof value === 'string' && IMG.test(value)) { nodes.push(imageField(label(key), value, () => {})); return nodes }
  nodes.push(field(label(key), value, () => {}))
  return nodes
}

/* ---------------- save ---------------- */
$('#save').addEventListener('click', async () => {
  if (!state.path) return
  $('#save').disabled = true
  setState('Saving…')
  try {
    const res = await api('/file', {
      method: 'POST',
      body: JSON.stringify({ path: state.path, json: state.json, sha: state.sha, message: 'Content update from the admin panel' }),
    })
    state.sha = res.sha
    state.dirty = false
    setState('Saved. The site rebuilds in about a minute.', 'ok')
  } catch (err) {
    setState(err.message, 'err')
    $('#save').disabled = false
  }
})

window.addEventListener('beforeunload', (e) => { if (state.dirty) { e.preventDefault(); e.returnValue = '' } })

boot().catch(() => showGate())
