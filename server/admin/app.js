const $ = (id) => document.getElementById(id);
const STATUS = { pending: 'Pending', confirmed: 'Confirmed', checked_in: 'Checked in', cancelled: 'Cancelled' };
const SOURCE = { online: 'Online', spot: 'Spot' };
const DISTRICTS = ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram',
  'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad', 'Outside Kerala'];
const COLUMNS = [
  ['name', 'Name', true], ['phone', 'Contact'], ['age', 'Age', true], ['district', 'District', true],
  ['source', 'Type', true], ['status', 'Status', true], ['created_at', 'Registered', true],
];
const FILTERS = ['q', 'source', 'district', 'gender', 'from', 'to'];
const DEFAULTS = { q: '', status: '', source: '', district: '', gender: '', from: '', to: '', sort: 'created_at', order: 'desc', page: '1' };

/** Builds an element. Text is always set as text, never as HTML, so nothing a visitor typed can run here. */
function h(tag, props, ...children) {
  const e = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on')) e.addEventListener(key.slice(2), value);
    else if (key === 'class') e.className = value;
    else e.setAttribute(key, value === true ? '' : value);
  }
  e.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return e;
}
const format = (options) => {
  const f = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...options });
  return (iso) => f.format(new Date(iso));
};
const shortTime = format({ day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const longTime = format({ day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const count = (n) => n.toLocaleString('en-IN');
const badge = (status) => h('span', { class: `status ${status}` }, STATUS[status]);

async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api/admin${path}`, {
      method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (res.ok) return data;
  if (res.status === 401 && path !== '/login') showLogin(path === '/me' ? '' : data?.error);
  throw new Error(data?.error || 'Something went wrong. Please try again.');
}

/* ---- Signing in and out ---- */
function showLogin(message = '') {
  if ($('detail').open) $('detail').close();
  $('panel').hidden = true;
  $('login').hidden = false;
  $('rows').replaceChildren(); // leave no personal details behind the sign-in page
  $('login-error').textContent = message;
  $('login-form').elements.email.focus();
}
function showPanel(admin) {
  $('login').hidden = true;
  $('panel').hidden = false;
  $('who').textContent = admin.name;
  refresh();
}
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget, button = form.querySelector('button');
  button.disabled = true;
  $('login-error').textContent = '';
  try {
    const { admin } = await api('/login', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
    form.reset();
    showPanel(admin);
  } catch (err) {
    $('login-error').textContent = err.message;
  } finally {
    button.disabled = false;
  }
});
$('logout').addEventListener('click', async () => {
  try {
    await api('/logout', { method: 'POST' });
    showLogin();
  } catch (err) {
    $('list-error').textContent = err.message;
  }
});

/* ---- The list. What is shown lives in the address, so refreshing or sharing the link keeps it ---- */
let view = { ...DEFAULTS };
let latest = 0;

const params = () => new URLSearchParams(Object.entries(view).filter(([key, value]) => value && value !== DEFAULTS[key]));
function readAddress() {
  const q = new URLSearchParams(location.search);
  view = Object.fromEntries(Object.entries(DEFAULTS).map(([key, value]) => [key, q.get(key) ?? value]));
  fillFilters();
}
function fillFilters() {
  const { elements } = $('filters');
  for (const key of FILTERS) elements[key].value = view[key];
  elements.sorting.value = `${view.sort} ${view.order}`;
}
function change(next) {
  view = { ...view, page: '1', ...next };
  const q = params().toString();
  history.replaceState(null, '', q ? `?${q}` : location.pathname);
  load();
}

function drawHead() {
  $('head').replaceChildren(...COLUMNS.map(([key, label, sortable]) => {
    const active = view.sort === key;
    if (!sortable) return h('th', { scope: 'col' }, label);
    const order = active ? (view.order === 'asc' ? 'desc' : 'asc') : key === 'created_at' ? 'desc' : 'asc';
    return h('th', { scope: 'col', 'aria-sort': active && (view.order === 'asc' ? 'ascending' : 'descending') },
      h('button', { type: 'button', 'data-sort': key, onclick: () => { change({ sort: key, order }); $('head').querySelector(`[data-sort=${key}]`).focus(); } }, label));
  }));
}
function drawRow(r) {
  return h('tr', { onclick: () => openDetail(r.id) },
    h('td', { class: 'c-name' }, h('button', { type: 'button', class: 'name' }, r.name), h('small', null, r.place)),
    h('td', { class: 'c-phone' }, r.phone, h('small', null, r.email)),
    h('td', { class: 'c-age nowrap' }, String(r.age)),
    h('td', { class: 'c-district' }, r.district),
    h('td', { class: 'c-source' }, SOURCE[r.source]),
    h('td', { class: 'c-status' }, badge(r.status)),
    h('td', { class: 'c-created_at nowrap' }, shortTime(r.createdAt)));
}

async function load() {
  const turn = ++latest; // a slow old answer must not replace a newer one
  drawHead();
  drawTiles();
  $('filters').elements.sorting.value = `${view.sort} ${view.order}`;
  $('export').href = `/api/admin/registrations/export.csv?${params()}`;
  const wrap = document.querySelector('.table-wrap');
  wrap.classList.add('loading');
  try {
    const data = await api(`/registrations?${params()}`);
    if (turn !== latest) return;
    if (data.page > data.pages) return change({ page: String(data.pages) });
    $('list-error').textContent = '';
    $('rows').replaceChildren(...data.registrations.map(drawRow));
    const filtered = view.status || FILTERS.some((key) => view[key]);
    $('empty').hidden = data.total > 0;
    $('empty').textContent = filtered ? 'No registrations match. Try clearing a filter.' : 'No registrations yet. They appear here as soon as someone signs up.';
    $('pager').hidden = data.total === 0;
    const first = (data.page - 1) * data.pageSize + 1;
    $('page-info').textContent = `${count(first)} to ${count(first + data.registrations.length - 1)} of ${count(data.total)}`;
    $('prev').disabled = data.page <= 1;
    $('next').disabled = data.page >= data.pages;
  } catch (err) {
    if (turn === latest) $('list-error').textContent = err.message;
  } finally {
    if (turn === latest) wrap.classList.remove('loading');
  }
}

let stats = null;
function drawTiles() {
  const tiles = [['', 'All', stats?.total], ...Object.entries(STATUS).map(([key, label]) => [key, label, stats?.[key]])];
  $('tiles').replaceChildren(...tiles.map(([key, label, n]) =>
    h('button', { type: 'button', 'aria-pressed': String(view.status === key), 'data-status': key,
      onclick: () => { change({ status: key }); $('tiles').querySelector(`[data-status="${key}"]`).focus(); } },
      h('b', null, n === undefined ? '–' : count(n)), label)));
}
async function loadStats() {
  try {
    stats = await api('/stats');
    $('summary').textContent = `${count(stats.today)} today. ${count(stats.spot)} registered on the spot.`;
    drawTiles();
  } catch { /* the list shows the error */ }
}
const refresh = () => Promise.all([loadStats(), load()]);

for (const d of DISTRICTS) $('filters').elements.district.append(h('option', null, d));
let typing;
$('filters').addEventListener('input', (e) => {
  clearTimeout(typing);
  const { name, value } = e.target;
  if (name === 'sorting') {
    const [sort, order] = value.split(' ');
    return change({ sort, order });
  }
  if (name === 'q') typing = setTimeout(() => change({ q: value.trim() }), 250);
  else change({ [name]: value });
});
$('filters').addEventListener('submit', (e) => e.preventDefault());
$('clear').addEventListener('click', () => {
  clearTimeout(typing);
  change({ ...DEFAULTS, sort: view.sort, order: view.order });
  fillFilters();
});
$('refresh').addEventListener('click', refresh);
$('prev').addEventListener('click', () => change({ page: String(Number(view.page) - 1) }));
$('next').addEventListener('click', () => change({ page: String(Number(view.page) + 1) }));

/* ---- One registration ---- */
const dialog = $('detail');
async function openDetail(id) {
  try {
    drawDetail(await api(`/registrations/${id}`));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  } catch (err) {
    $('list-error').textContent = err.message;
  }
}
function drawDetail({ registration: r, history: past }) {
  const facts = [
    ['WhatsApp', h('a', { href: `https://wa.me/91${r.phone}`, target: '_blank', rel: 'noopener noreferrer' }, `+91 ${r.phone}`)],
    ['Email', h('a', { href: `mailto:${encodeURIComponent(r.email).replace('%40', '@')}` }, r.email)],
    ['Age', String(r.age)], ['Gender', r.gender], ['District', r.district], ['Institution or organisation', r.place],
    ['Done an Art of Living program', r.attendedProgram ? 'Yes' : 'Not yet'], ['Type', SOURCE[r.source]],
    ['Registered', longTime(r.createdAt)], ['Last updated', longTime(r.updatedAt)], ['Agreed to be contacted', longTime(r.consentedAt)],
  ];
  const note = h('textarea', { rows: '2', maxlength: '300' });
  const error = h('p', { class: 'error', role: 'alert' });
  const choices = Object.keys(STATUS).filter((s) => s !== r.status).map((status) =>
    h('button', { type: 'button', onclick: () => save(status) }, STATUS[status]));

  async function save(status) {
    for (const b of choices) b.disabled = true;
    error.textContent = '';
    try {
      const updated = await api(`/registrations/${r.id}/status`, { method: 'PATCH', body: { status, note: note.value } });
      drawDetail(updated);
      dialog.querySelector('.close').focus();
      refresh();
    } catch (err) {
      error.textContent = err.message;
      for (const b of choices) b.disabled = false;
    }
  }

  dialog.replaceChildren(
    h('div', { class: 'detail-top' },
      h('div', null, h('h2', { id: 'detail-name' }, r.name), h('p', null, badge(r.status), h('strong', null, r.code))),
      h('button', { type: 'button', class: 'close', onclick: () => dialog.close() }, 'Close')),
    h('section', { class: 'change' },
      h('h3', null, 'Change status to'),
      h('label', null, 'Note (optional)', note),
      h('div', { class: 'choices' }, choices), error),
    h('dl', null, facts.flatMap(([term, value]) => [h('dt', null, term), h('dd', null, value)])),
    h('h3', null, 'Status history'),
    h('ol', { class: 'history' }, past.map((item) => h('li', null,
      item.from ? [badge(item.from), ' to ', badge(item.to)] : ['Registered as ', badge(item.to)],
      h('small', null, `${longTime(item.at)}${item.by ? `, by ${item.by}` : ''}`),
      item.note && h('p', null, item.note)))));
}
dialog.addEventListener('click', (e) => { if (e.target === dialog && e.offsetX < 0) dialog.close(); }); // the dimmed page beside it

/* ---- Start ---- */
readAddress();
api('/me').then(({ admin }) => showPanel(admin), (err) => { if ($('login').hidden) showLogin(err.message); });
