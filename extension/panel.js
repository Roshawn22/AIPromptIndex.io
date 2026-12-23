import { initPro, cloudStar, setupProfiles, showPro } from './pro.js';
import { workflows } from './workflows.js';

const byId = id => document.getElementById(id);
const search = byId('search');
const tool = byId('tool');
const category = byId('category');
const results = byId('results');
const save = byId('save');
const status = byId('status');
const preview = byId('preview');
const suggestion = byId('suggestion');
const error = byId('error');
let catalog = [];
let saved = {};
let cloud = null;
let view = 'all';
let current;
let step = 0;
let previousScroll = 0;
let values = {};
let timer;
let inExample = false;
let previewRevision = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function setSaved(button, prompt, compact) {
  const active = isSaved(prompt.slug);
  button.textContent = compact ? (active ? '★' : '☆') : (active ? 'Saved' : 'Save');
  button.setAttribute('aria-label', 'Save ' + prompt.title);
  button.setAttribute('aria-pressed', String(active));
}

function isSaved(slug) {
  return cloud ? cloud.includes(slug) : Boolean(saved['saved-' + slug]);
}

async function toggle(prompt) {
  if (cloudStar(prompt.slug, !isSaved(prompt.slug))) return;
  const key = 'saved-' + prompt.slug;
  try {
    if (saved[key]) await chrome.storage.local.remove(key);
    else await chrome.storage.local.set({ [key]: true });
  } catch {
    error.textContent = 'Could not update saved prompts. Try again.';
  }
}

function renderLibrary() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  const matches = catalog.filter(p =>
    (view !== 'saved' || isSaved(p.slug)) &&
    (view !== 'flows' || workflows[p.slug]) &&
    (!tool.value || p.toolName === tool.value) &&
    (!category.value || p.categoryName === category.value) &&
    terms.every(term => p.index.includes(term))
  );
  const noun = view === 'flows' ? 'workflow' : 'prompt';
  byId('count').textContent = matches.length + ' ' + noun + (matches.length === 1 ? '' : 's');
  byId('clear').hidden = !(search.value || tool.value || category.value);
  const fragment = document.createDocumentFragment();
  if (!matches.length) {
    fragment.append(element('p', view === 'saved' && byId('clear').hidden
      ? 'Choose the star next to any prompt to save it here.'
      : 'No matches. Try another search or clear your filters.'));
  }
  for (const p of matches) {
    const flow = workflows[p.slug];
    const row = element('div', '', 'row');
    const open = element('button', '', 'open');
    open.dataset.slug = p.slug;
    open.append(element('span', p.toolName + ' · ' + p.categoryName, 'meta'),
      view === 'flows' ? flow.title : p.title);
    if (flow) open.append(element('span', flow.steps.join(' → '), 'flow'));
    open.onclick = () => openPrompt(p);
    const star = element('button', '', 'star');
    setSaved(star, p, true);
    star.onclick = () => toggle(p);
    row.append(open, star);
    fragment.append(row);
  }
  results.replaceChildren(fragment);
}

function updatePreview() {
  previewRevision++;
  clearTimeout(timer);
  const flow = current.flow || workflows[current.slug];
  const template = step ? flow.prompts[step - 1] : current.promptText;
  const missing = new Set();
  preview.textContent = template.replace(/\[([A-Z_0-9 ]+)\]/g, (part, name) => {
    if (!current.variables.some(v => v.name === name)) return part;
    if (values[name]?.trim()) return values[name];
    missing.add(name);
    return part;
  });
  byId('progress').textContent = missing.size ? missing.size + (missing.size === 1 ? ' field left' : ' fields left') : 'Ready to copy';
  byId('copy').textContent = missing.size ? 'Copy template' : 'Copy prompt';
  byId('next').hidden = true;
  byId('start-own').hidden = true;
  status.textContent = '';
}

function showStep(index) {
  step = index;
  const flow = current.flow || workflows[current.slug];
  byId('steps').hidden = !flow;
  if (flow) {
    byId('guide').textContent = inExample ? [
      'Copy the outline prompt and paste it into your chat. When the outline appears, choose Next: Draft.',
      'Paste this prompt into the same chat. When the draft appears, choose Next: Review.',
      'Paste this last prompt into the same chat. Check the suggested edits against the draft.',
    ][step] : step
      ? 'Paste this follow-up into the same chat after the previous reply.'
      : 'Fill in the fields, then copy each step into the same chat. Wait for a reply between steps.';
    byId('stages').replaceChildren(...flow.steps.map((name, i) => {
      const button = element('button', (i + 1) + '. ' + name);
      button.setAttribute('aria-pressed', String(i === step));
      button.onclick = () => {
        showStep(i);
        byId('stages').children[i].focus();
      };
      return button;
    }));
  }
  byId('profiles').hidden = step !== 0 || byId('profile').options.length < 2;
  byId('fields').hidden = step !== 0;
  byId('reset').hidden = step !== 0;
  byId('tip').textContent = step === 2 && flow?.check ? flow.check : current.tip;
  updatePreview();
}

function openPrompt(prompt, exampleValues) {
  previousScroll = window.scrollY;
  current = prompt;
  inExample = !!exampleValues;
  values = { ...exampleValues };
  byId('instructions').hidden = true;
  byId('help').setAttribute('aria-expanded', 'false');
  byId('library').hidden = true;
  byId('editor').hidden = false;
  byId('pro-button').hidden = true;
  byId('source').hidden = save.hidden = !!prompt.private;
  byId('back').textContent = prompt.private ? '← Workspace' : '← Library';
  byId('title').textContent = prompt.title;
  byId('meta').textContent = prompt.toolName + ' · ' + prompt.categoryName;
  byId('source').href = 'https://aipromptindex.io/prompts/' + prompt.slug + '/';
  setSaved(save, prompt, false);
  byId('fields').replaceChildren(...prompt.variables.map(v => {
    const label = element('label', v.description);
    const input = document.createElement('textarea');
    input.name = v.name;
    input.value = values[v.name] ?? '';
    input.rows = 2;
    input.placeholder = v.example || v.name;
    input.autocomplete = 'off';
    input.oninput = () => {
      values[v.name] = input.value;
      updatePreview();
    };
    label.append(input);
    return label;
  }));
  setupProfiles();
  showStep(0);
  byId('title').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function back() {
  previewRevision++;
  inExample = false;
  byId('editor').hidden = true;
  byId('library').hidden = false;
  byId('fields').replaceChildren();
  preview.textContent = '';
  byId('pro-button').hidden = false;
  const wasPrivate = current.private;
  const previous = results.querySelector('[data-slug="' + current.slug + '"]');
  current = null;
  values = {};
  if (wasPrivate) return showPro(true);
  (previous || search).focus({ preventScroll: true });
  window.scrollTo(0, previousScroll);
}

byId('help').onclick = () => {
  const instructions = byId('instructions');
  instructions.hidden = !instructions.hidden;
  byId('help').setAttribute('aria-expanded', String(!instructions.hidden));
};
byId('back').onclick = back;
byId('next').onclick = () => {
  showStep(step + 1);
  byId('stages').children[step].focus({ preventScroll: true });
  window.scrollTo(0, 0);
};
save.onclick = () => toggle(current);
function resetFields() {
  inExample = false;
  values = {};
  for (const input of byId('fields').querySelectorAll('textarea')) input.value = '';
  setupProfiles();
  showStep(0);
}
byId('reset').onclick = resetFields;
byId('start-own').onclick = () => {
  resetFields();
  byId('fields').querySelector('textarea').focus();
};
byId('copy').onclick = async () => {
  const revision = ++previewRevision;
  clearTimeout(timer);
  byId('next').hidden = byId('start-own').hidden = true;
  try {
    await navigator.clipboard.writeText(preview.textContent);
    if (revision !== previewRevision) return;
    status.textContent = step ? 'Copied. Paste in the same chat.' : 'Copied. Paste in your chat.';
    const next = (current.flow || workflows[current.slug])?.steps[step + 1];
    if (next) {
      byId('next').textContent = 'Next: ' + next + ' →';
      byId('next').hidden = false;
    } else if (inExample) {
      status.textContent = 'Review prompt copied. Paste it in the same chat, then check the suggested edits.';
      byId('start-own').hidden = false;
      return;
    }
    timer = setTimeout(() => { status.textContent = ''; }, 2500);
  } catch {
    if (revision !== previewRevision) return;
    preview.focus();
    window.getSelection()?.selectAllChildren(preview);
    status.textContent = 'Copy the selected text manually.';
  }
};

search.oninput = tool.onchange = category.onchange = renderLibrary;
byId('clear').onclick = () => {
  search.value = tool.value = category.value = '';
  renderLibrary();
  search.focus();
};
for (const button of document.querySelectorAll('[data-view]')) {
  button.onclick = () => {
    view = button.dataset.view;
    for (const item of document.querySelectorAll('[data-view]')) {
      item.setAttribute('aria-pressed', String(item === button));
    }
    renderLibrary();
  };
}

async function init() {
  const response = await fetch('catalog.json');
  catalog = (await response.json()).map(p => ({
    ...p,
    index: [p.title, p.categoryName, p.toolName, ...p.tags, workflows[p.slug]?.title].join(' ').toLowerCase(),
  }));
  for (const [select, key] of [[tool, 'toolName'], [category, 'categoryName']]) {
    for (const name of [...new Set(catalog.map(p => p[key]))].sort()) select.add(new Option(name, name));
  }
  const windowKey = 'tool-' + (await chrome.windows.getCurrent()).id;
  const suggest = name => {
    suggestion.hidden = !name;
    suggestion.textContent = 'Show ' + name + ' prompts';
    suggestion.onclick = () => {
      tool.value = name;
      renderLibrary();
    };
  };
  saved = await chrome.storage.local.get(catalog.map(p => 'saved-' + p.slug));
  suggest((await chrome.storage.session.get(windowKey))[windowKey]);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'session' && changes[windowKey]) suggest(changes[windowKey].newValue);
    if (area !== 'local') return;
    if (!Object.keys(changes).some(key => key.startsWith('saved-'))) return;
    for (const [key, change] of Object.entries(changes)) saved[key] = change.newValue;
    const focused = document.activeElement?.closest('.row')?.querySelector('.open')?.dataset.slug;
    renderLibrary();
    if (current) setSaved(save, current, false);
    if (focused) (results.querySelector('[data-slug="' + focused + '"] + .star') || search).focus();
  });
  renderLibrary();
  const example = catalog.find(p => p.slug === 'blog-post-outline-generator');
  const welcome = byId('welcome');
  if (example) {
    welcome.hidden = !!(await chrome.storage.local.get('intro-v1'))['intro-v1'];
    byId('replay-example').hidden = false;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes['intro-v1']?.newValue) welcome.hidden = true;
    });
    function dismiss() {
      welcome.hidden = true;
      void chrome.storage.local.set({ 'intro-v1': true }).catch(() => {});
    }
    byId('skip-example').onclick = () => { dismiss(); search.focus(); };
    byId('replay-example').onclick = byId('try-example').onclick = () => {
      if (byId('library').hidden) return;
      dismiss();
      openPrompt(example, { TOPIC: 'growing herbs on a balcony', AUDIENCE: 'first-time gardeners', WORD_COUNT: '600' });
    };
  }
  await initPro(favorites => {
    cloud = favorites;
    if (current && !cloud) {
      const privatePrompt = current.private;
      back();
      if (privatePrompt) showPro(true);
    }
    if (current) setSaved(save, current, false);
    renderLibrary();
  }, openPrompt);
}

init().catch(() => {
  byId('count').textContent = '';
  error.textContent = 'Could not load your library. Close and reopen AI Prompt Index.';
});
