const el = id => document.getElementById(id);
const endpoint = new URL('/extension/pro', chrome.runtime.getManifest().host_permissions[0]).href;
const messages = {
  expired: 'This code or connection expired. Get a new code from your account.',
  inactive: 'An active AI Prompt Index Pro subscription is required.',
  billing: 'Could not verify your plan. Please try again.',
  conflict: 'Another device changed this item. Copy your edits, then cancel and sync before editing again.',
  missing: 'This item no longer exists. Cancel and sync to refresh your list.',
  invalid: 'Check for empty or duplicate fields. Each item must fit within 12 KB.',
  full: 'Your workspace has reached 100 items. Delete one to make room.',
  offline: 'Could not sync. Check your connection and try again.',
};
const labels = { profile: 'Profile', prompt: 'Private prompt', workflow: 'Workflow' };
let token;
let items = [];
let editing;
let kind;
let busy = false;
let onSync;
let openPrivate;
let lastSync = 0;
let favorites;

function node(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}

function button(label, fn) {
  const control = node('button', label);
  control.type = 'button';
  control.onclick = fn;
  return control;
}

async function request(body, credential = token) {
  const response = await fetch(endpoint, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', 'X-Prompt-Device': credential },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok || result.error) throw new Error(result.error || 'offline');
  return result;
}

function notify(text) {
  el('notice').textContent = text;
}

function display() {
  el('pair').hidden = !!token;
  el('connected').hidden = !token || !!editing;
  el('compose').hidden = !editing;
  el('pro-button').disabled = !!editing;
  el('pro-button').textContent = el('pro').hidden ? 'Pro' : 'Library';
  el('pro-button').setAttribute('aria-expanded', String(!el('pro').hidden));
}

function clearEditor() {
  editing = null;
  el('rows').replaceChildren();
  el('versions').replaceChildren();
  el('name').value = '';
  display();
}

function forget() {
  token = null;
  items = [];
  favorites = null;
  el('items').replaceChildren();
  el('private-search').value = '';
  el('pair-code').value = '';
  el('profile').replaceChildren();
  el('profile').onchange = el('apply').onclick = null;
  el('matches').textContent = '';
  el('profiles').hidden = true;
  clearEditor();
  onSync(null);
}

async function run(fn) {
  if (busy) return;
  busy = true;
  const startToken = token;
  notify('Syncing…');
  el('pro').inert = true;
  el('library').setAttribute('aria-busy', 'true');
  try {
    await fn();
  } catch (err) {
    if (['expired', 'inactive'].includes(err.message) && startToken === token && token) {
      forget();
      await chrome.storage.local.remove('proToken');
    }
    notify(messages[err.message] || messages.offline);
    if (el('pro').hidden) el('error').textContent = el('notice').textContent;
  } finally {
    busy = false;
    el('pro').inert = false;
    el('library').removeAttribute('aria-busy');
  }
}

async function sync(body = { op: 'read' }) {
  const grant = token;
  const result = await request(body);
  if (grant !== token) return;
  items = result.items;
  favorites = result.favorites;
  lastSync = Date.now();
  clearEditor();
  render();
  onSync(favorites);
  const local = await localStars();
  el('import').hidden = !local.some(slug => !favorites.includes(slug));
  notify('Synced · ' + favorites.length + ' saved');
  el('error').textContent = '';
}

async function localStars() {
  const data = await chrome.storage.local.get(null);
  return Object.keys(data).filter(key => key.startsWith('saved-') && data[key]).map(key => key.slice(6));
}

export function cloudStar(slug, save) {
  if (!token) return false;
  if (busy) {
    el('error').textContent = 'A sync is in progress. Try saving again when it finishes.';
    return true;
  }
  run(() => sync({ op: 'favorite', slugs: [slug], save }));
  return true;
}

export function showPro(visible) {
  el('pro').hidden = !visible;
  el('library').hidden = visible;
  display();
  if (visible && token && !editing) run(() => sync());
  window.scrollTo(0, 0);
}

function render() {
  const filter = el('private-search').value.trim().toLowerCase();
  const rows = items.filter(i => i.content.title.toLowerCase().includes(filter))
    .sort((a, b) => b.updated - a.updated).map(item => {
      const { title, kind } = item.content;
      const row = node('div', '');
      row.className = 'row';
      const heading = node('strong', '');
      const meta = node('span', labels[kind] + ' · v' + item.revision);
      meta.className = 'meta';
      heading.append(meta, title);
      row.append(heading);
      if (kind !== 'profile') row.append(button('Use', () => {
        el('pro').hidden = true;
        openPrivate(asTemplate(item));
      }));
      row.append(button('Edit', () => compose(item)));
      return row;
    });
  el('items').replaceChildren(...(rows.length ? rows : [node('p', filter ? 'No matches.' : 'Create a profile, prompt or workflow to get started.')]));
}

function asTemplate({ id, content }) {
  const texts = content.rows.map(row => row.value);
  const names = new Set(texts.flatMap(text => [...text.matchAll(/\[([A-Z][A-Z0-9_ ]*)\]/g)].map(match => match[1])));
  return {
    private: true, slug: id, title: content.title, toolName: 'Pro', categoryName: labels[content.kind],
    promptText: texts[0], tip: 'Your entries are only used in this session.',
    variables: [...names].map(name => ({ name, description: name.replaceAll('_', ' ') })),
    flow: texts.length > 1 ? { steps: content.rows.map(row => row.key), prompts: texts.slice(1) } : null,
  };
}

function addRow(key = '', value = '') {
  const row = document.createElement('fieldset');
  const profile = kind === 'profile';
  const name = document.createElement('input');
  name.required = true;
  name.maxLength = 60;
  name.value = key || (kind === 'prompt' ? 'Prompt' : '');
  const label = node('label', profile ? 'Field name' : 'Step name');
  label.hidden = kind === 'prompt';
  label.append(name);
  const text = document.createElement('textarea');
  text.required = true;
  text.rows = profile ? 2 : 5;
  text.value = value;
  const body = node('label', profile ? 'Value' : 'Prompt text');
  body.append(text);
  row.append(label, body);
  if (kind !== 'prompt') row.append(button('Remove', () => row.remove()));
  el('rows').append(row);
}

function compose(item, type = item?.content.kind) {
  editing = item || { revision: 0 };
  kind = type;
  el('kind').textContent = labels[kind];
  el('name').value = item?.content.title || '';
  el('format').textContent = kind === 'profile'
    ? 'Use field names like AUDIENCE or BRAND_NAME. Only save details you want to reuse across devices.'
    : 'Write [TOPIC] or [AUDIENCE] for reusable fields. Use the same name across steps.';
  el('add-row').hidden = kind === 'prompt';
  el('add-row').textContent = kind === 'profile' ? '+ Add field' : '+ Add step';
  el('version-actions').hidden = !item;
  el('rows').replaceChildren();
  el('versions').replaceChildren();
  if (item) item.content.rows.forEach(row => addRow(row.key, row.value));
  else {
    addRow();
    if (kind === 'workflow') addRow();
  }
  display();
  notify('');
  el('name').focus();
}

function persist(content) {
  return sync({ op: 'save', id: editing.id, revision: editing.revision, content });
}

function showVersions(versions) {
  const list = versions.map(version => {
    const details = document.createElement('details');
    details.append(node('summary', 'v' + version.revision + ' · ' + version.content.title + ' · ' + new Date(version.updated).toLocaleDateString()));
    for (const row of version.content.rows) details.append(node('p', row.key + '\n' + row.value));
    details.append(button('Restore as a new version', () => run(() => persist(version.content))));
    return details;
  });
  el('versions').replaceChildren(...(list.length ? list : [node('p', 'No previous versions yet.')]));
}

export function setupProfiles() {
  const select = el('profile');
  const inputs = [...el('fields').querySelectorAll('textarea')];
  const profiles = items.filter(item => item.content.kind === 'profile' &&
    item.content.rows.some(row => inputs.some(input => row.key === input.name)));
  el('profiles').hidden = !profiles.length;
  select.replaceChildren(new Option('Select a profile', ''), ...profiles.map(p => new Option(p.content.title, p.id)));
  const fields = () => (profiles.find(p => p.id === select.value)?.content.rows || [])
    .filter(row => inputs.some(input => row.key === input.name && !input.value.trim()));
  select.onchange = () => {
    const matching = fields();
    el('matches').textContent = matching.map(row => row.key + ' → ' + row.value).join('\n');
    el('apply').hidden = !matching.length;
  };
  el('apply').onclick = () => {
    for (const row of fields()) {
      const input = inputs.find(input => input.name === row.key);
      input.value = row.value;
      input.dispatchEvent(new Event('input'));
    }
    select.value = '';
    select.onchange();
  };
  select.onchange();
}

export async function initPro(onChange, open) {
  onSync = onChange;
  openPrivate = open;
  el('pro-button').onclick = () => showPro(el('pro').hidden);
  el('pair-form').onsubmit = event => {
    event.preventDefault();
    const code = el('pair-code').value.trim();
    run(async () => {
      const response = await request({ op: 'exchange' }, code);
      token = response.token;
      el('pair-code').value = '';
      await chrome.storage.local.set({ proToken: token });
      display();
      await sync();
    });
  };
  el('disconnect').onclick = () => run(async () => {
    const revoked = await request({ op: 'disconnect' }).then(() => true, () => false);
    forget();
    await chrome.storage.local.remove('proToken');
    notify(revoked ? 'Disconnected from this device.' :
      'Signed out locally. Use Disconnect all devices on your account page to revoke the server connection.');
  });
  el('import').onclick = () => run(async () => sync({ op: 'favorite', slugs: await localStars(), save: true }));
  el('refresh').onclick = () => run(() => sync());
  el('private-search').oninput = render;
  for (const button of document.querySelectorAll('[data-create]')) {
    button.onclick = () => compose(null, button.dataset.create);
  }
  el('add-row').onclick = () => addRow();
  el('cancel').onclick = () => { clearEditor(); notify(''); };
  el('compose').onsubmit = event => {
    event.preventDefault();
    const rows = [...el('rows').children].map(row => ({
      key: row.querySelector('input').value.trim(),
      value: row.querySelector('textarea').value.trim(),
    }));
    if (kind === 'profile') for (const row of rows) row.key = row.key.toUpperCase().replace(/^\[|\]$/g, '');
    if (!rows.length || (kind === 'workflow' && rows.length < 2)) return notify('Add at least ' + (kind === 'workflow' ? 'two steps.' : 'one field.'));
    run(() => persist({ kind, title: el('name').value.trim(), rows }));
  };
  el('history').onclick = () => run(async () => {
    const { versions } = await request({ op: 'history', id: editing.id });
    showVersions(versions);
    notify('Up to 20 earlier versions.');
  });
  el('delete').onclick = () => {
    if (confirm('Permanently delete this item and its version history?')) {
      run(() => sync({ op: 'delete', id: editing.id, revision: editing.revision }));
    }
  };
  token = (await chrome.storage.local.get('proToken')).proToken;
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.proToken && changes.proToken.newValue !== token) {
      forget();
      token = changes.proToken.newValue;
      display();
      if (token) run(() => sync());
    }
  });
  display();
  if (token) await run(() => sync());
  window.addEventListener('focus', () => {
    if (token && !editing && el('editor').hidden && Date.now() - lastSync > 30000) run(() => sync());
  });
}
