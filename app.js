import { generate, normalize, parseUri } from './otp.js';
import decodeQR from './vendor/qr/decode.js';

const $ = (selector) => document.querySelector(selector);
const isPopup = location.search === '?popup';
const { local } = chrome.storage;

let accounts = [], categories = [], rows = [];
let selected = ''; // '' is the "All" tab
let hideMessage;

function say(message) {
  // An open dialog covers the rest of the page, so the message goes inside it.
  ($('dialog[open]') ?? document.body).append($('#message'));
  $('#message').textContent = message;
  clearTimeout(hideMessage);
  hideMessage = setTimeout(() => { $('#message').textContent = ''; }, 6000);
}

const on = (target, event, work) => target.addEventListener(event, async (...args) => {
  try {
    await work(...args);
  } catch (error) {
    say(error.message);
  }
});

/** Opens the dialog and resolves to whether the user agreed. `input` is the label of a text field to show. */
function ask(question, details, action, { danger = false, input = '', value = '' } = {}) {
  const dialog = $('#ask');
  $('#question').textContent = question;
  $('#details').textContent = details;
  $('#details').hidden = !details;
  $('#ok').textContent = action;
  $('#ok').classList.toggle('danger', danger);
  $('#answer').value = value;
  $('#answer').placeholder = $('#answer').ariaLabel = input;
  $('#answer').hidden = $('#answer').disabled = !input;
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
  });
}
$('#cancel').addEventListener('click', () => $('#ask').close());

// ---- Storage ----

const read = async () => ({ accounts: [], categories: [], ...await local.get(['accounts', 'categories']) });

// Always changes the stored copy, so the popup and a tab cannot overwrite each other.
const update = async (change) => {
  await navigator.locks.request('storage', async () => local.set(change(await read())));
  await render();
};

/** Adds the accounts that are not saved yet and returns a message saying so. */
async function add(list, newCategories = []) {
  let added = 0;
  await update((data) => {
    const fresh = new Map(list.map((account) => [account.secret, account]));
    for (const { secret } of data.accounts) fresh.delete(secret);
    added = fresh.size;
    const used = [...newCategories, ...[...fresh.values()].map(({ category }) => category)].filter(Boolean);
    return { accounts: [...data.accounts, ...fresh.values()], categories: [...new Set([...data.categories, ...used])] };
  });
  if (added && $('#search').value) { // otherwise the search could hide the new accounts
    $('#search').value = '';
    await render();
  }
  const known = list.length - added;
  return `${added} added${known ? `, ${known} already saved` : ''}.`;
}

// ---- List ----

const short = (name) => name.length > 15 ? `${name.slice(0, 15)}…` : name;
const titleOf = ({ issuer, name }) => [issuer, name].filter(Boolean).join(' ');

const shown = () => {
  const words = $('#search').value.toLowerCase().split(/\s+/);
  const list = accounts.filter((account) => (!selected || account.category === selected)
    && words.every((word) => titleOf(account).toLowerCase().includes(word)));
  if (localStorage.sort === 'newest') list.reverse();
  if (localStorage.sort === 'name') list.sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
  return list;
};

/** Slides the elements in: from the right for a positive direction, from the left for a negative one. */
function slide(elements, direction) {
  if (!direction || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const element of elements) {
    element.animate([{ translate: `${Math.sign(direction) * 80}px`, opacity: 0 }, {}], { duration: 220, easing: 'ease-out' });
  }
}

/** Selects the category, runs `work` (which must render) and slides its list in. */
async function openTab(category, work = render) {
  const from = ['', ...categories].indexOf(selected);
  selected = category;
  await work();
  $('#tabs [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  slide([$('#accounts'), $('#empty')], ['', ...categories].indexOf(selected) - from);
}

async function render() {
  const data = await read();
  categories = data.categories;
  // Older versions also stored deletion markers and counter-based accounts.
  accounts = data.accounts.filter(({ type }) => type === 'totp');
  if (!categories.includes(selected)) selected = '';

  $('#tabs').replaceChildren(...['', ...categories].map((category) => {
    const tab = document.createElement('button');
    const count = document.createElement('span');
    count.textContent = accounts.filter((account) => !category || account.category === category).length;
    tab.append(short(category) || 'All', count);
    tab.title = category;
    tab.ariaPressed = category === selected;
    on(tab, 'click', () => openTab(category));
    return tab;
  }));

  rows = shown().map(createRow);
  $('#accounts').replaceChildren(...rows.map(({ li }) => li));
  const searching = accounts.length > 0 && $('#search').value.trim() !== '';
  $('#search').hidden = !accounts.length;
  $('#empty').hidden = rows.length > 0;
  $('#empty').textContent = searching ? `No accounts match${selected && ` in ${selected}`}.` : 'No accounts here yet. Add one below.';
  $('#remove-category').hidden = !selected;
  $('#delete-all').hidden = !rows.length || searching; // "all" would be unclear next to a filtered list
  $('#delete-all').textContent = `Delete all ${rows.length}`;
  await tick();
}

function createRow(account) {
  const li = $('#account').content.firstElementChild.cloneNode(true);
  const { issuer, name, secret } = account;
  const title = titleOf(account);
  li.querySelector('.name').title = title;
  li.querySelector('.name strong').textContent = issuer || name;
  li.querySelector('.name .muted').textContent = issuer ? name : '';

  const select = li.querySelector('select');
  select.append(new Option('No category', ''), ...categories.map((category) => {
    const option = new Option(short(category), category);
    option.title = category;
    return option;
  }));
  select.value = select.title = account.category ?? '';
  select.ariaLabel = `Category of ${title}`;
  on(select, 'change', () => update((data) => ({
    accounts: data.accounts.map((saved) => saved.secret === secret ? { ...saved, category: select.value } : saved),
  })));

  const button = (selector, label, work) => {
    li.querySelector(selector).ariaLabel = `${label} ${title}`;
    on(li.querySelector(selector), 'click', work);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(await generate(account));
    if (isPopup && localStorage.close === 'on') return window.close();
    say('Code copied.');
  };
  button('.copy', 'Copy the code of', copy);
  on(li.querySelector('.code'), 'click', copy); // no label: screen readers must still read the code
  button('.rename', 'Rename', async () => {
    if (!await ask('Rename account', '', 'Save', { input: 'Account name', value: title })) return;
    const typed = $('#answer').value.trim();
    // The issuer stays separate as long as the new name still starts with it.
    const renamed = issuer && typed.startsWith(`${issuer} `)
      ? { issuer, name: typed.slice(issuer.length).trim() }
      : { issuer: '', name: typed };
    await update((data) => ({
      accounts: data.accounts.map((saved) => saved.secret === secret ? { ...saved, ...renamed } : saved),
    }));
  });
  button('.delete', 'Delete', () => remove([account], title));
  return { account, li };
}

async function remove(list, what) {
  if (!await ask(`Delete ${what}?`, 'You will no longer get these codes, and this cannot be undone.', 'Delete', { danger: true })) return;
  const secrets = new Set(list.map(({ secret }) => secret));
  await update((data) => ({ accounts: data.accounts.filter(({ secret }) => !secrets.has(secret)) }));
}

const tick = () => Promise.all(rows.map(async ({ account, li }) => {
  const now = Date.now();
  const code = await generate(account, now);
  const left = account.period - Math.floor(now / 1000) % account.period;
  li.querySelector('.code').textContent = `${code.slice(0, code.length / 2)} ${code.slice(code.length / 2)}`;
  li.querySelector('.seconds').textContent = left;
  li.querySelector('.left').style.strokeDashoffset = 100 - left / account.period * 100;
}));

on($('#delete-all'), 'click', () => remove(shown(), `all ${rows.length} accounts${selected && ` in ${selected}`}`));
on($('#new-category'), 'click', async () => {
  if (!await ask('New category', '', 'Add', { input: 'Category name' })) return;
  const name = $('#answer').value.trim();
  await openTab(name, () => update((data) => ({ categories: [...new Set([...data.categories, name])] })));
});
on($('#search'), 'input', render);
on($('#remove-category'), 'click', ({ detail }) => {
  if (detail > 1) return; // a double click would also remove the category it moves to
  const removed = selected;
  const previous = categories[categories.indexOf(removed) - 1] ?? '';
  return openTab(previous, () => update((data) => ({
    categories: data.categories.filter((category) => category !== removed),
    accounts: data.accounts.map((account) => account.category === removed ? { ...account, category: '' } : account),
  })));
});
// Dropdowns always open downwards. Opening one focuses an option, so scroll until the list fits.
on(document, 'focusin', ({ target }) => {
  const select = target.matches('option') && target.closest('select');
  if (select) scrollBy({ top: Math.max(0, select.getBoundingClientRect().bottom + 256 - innerHeight) });
});

// ---- Settings ----

function showPanel(name) {
  const panels = [...$('#panels').children];
  const from = panels.findIndex((panel) => !panel.hidden);
  for (const tab of $('#setting-tabs').children) tab.ariaPressed = tab.value === name;
  for (const panel of panels) panel.hidden = panel.id !== name;
  slide([$(`#${name}`)], panels.findIndex((panel) => !panel.hidden) - from);
}
for (const tab of $('#setting-tabs').children) on(tab, 'click', () => showPanel(tab.value));
on($('#open-settings'), 'click', () => $('#settings').showModal());

const showSize = () => { $('output').textContent = `${$('[name=size]').value}px`; };
for (const input of $('#settings form').elements) {
  const saved = localStorage[input.name];
  if (!input.name || saved === undefined) continue;
  if (input.type === 'radio') input.checked = input.value === saved;
  else if (input.type === 'checkbox') input.checked = saved === 'on';
  else input.value = saved;
}
showSize();
on($('#settings form'), 'input', ({ target }) => {
  localStorage[target.name] = target.type === 'checkbox' ? (target.checked ? 'on' : 'off') : target.value;
  applyLook(); // from theme.js
  showSize();
  if (target.name === 'sort') return render();
});
$('#version').textContent = chrome.runtime.getManifest().version;

// ---- Add accounts ----

function decode(source, width, height) {
  const context = new OffscreenCanvas(width, height).getContext('2d');
  context.fillStyle = '#fff'; // transparent PNGs would otherwise read as black
  context.fillRect(0, 0, width, height);
  context.drawImage(source, 0, 0);
  return decodeQR(context.getImageData(0, 0, width, height));
}

async function readQR(blob) {
  let text;
  try {
    const image = await createImageBitmap(blob);
    text = decode(image, image.width, image.height);
  } catch {
    throw new Error('No QR code found. Make sure all of it is visible.');
  }
  return parseUri(text);
}

async function addImages(files) {
  const category = selected;
  const found = [], failed = [];
  for (const file of files) {
    try {
      found.push(...await readQR(file));
    } catch (error) {
      failed.push(`${file.name}: ${error.message}`);
    }
  }
  const added = found.length ? await add(found.map((account) => ({ ...account, category }))) : '';
  say([added, ...failed].join(' '));
}

async function scanWebcam() {
  const category = selected;
  const video = $('#camera video');
  let stream;
  $('#webcam').disabled = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 } } });
  } catch (error) {
    throw new Error(error.name === 'NotAllowedError'
      ? 'The camera is blocked. Allow it with the icon in the address bar, then try again.'
      : 'No camera found, or another app is using it.');
  } finally {
    $('#webcam').disabled = false;
  }
  video.srcObject = stream;
  $('#camera').showModal();
  while (video.srcObject === stream) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    let text;
    try {
      text = decode(video, video.videoWidth, video.videoHeight);
    } catch {
      continue; // no QR code in this picture
    }
    try {
      const found = parseUri(text);
      $('#camera').close();
      return say(await add(found.map((account) => ({ ...account, category }))));
    } catch (error) {
      say(error.message);
    }
  }
}

$('#scan').hidden = !isPopup;
on($('#scan'), 'click', async () => {
  const category = selected;
  let shot;
  try {
    shot = await chrome.tabs.captureVisibleTab({ format: 'png' });
  } catch {
    throw new Error('The browser does not allow scanning this page. Paste a screenshot of the QR code instead (Ctrl+V).');
  }
  const found = await readQR(await (await fetch(shot)).blob());
  say(await add(found.map((account) => ({ ...account, category }))));
});
on($('#webcam'), 'click', async () => {
  // A popup cannot show the browser's camera question, so the first scan happens in a tab.
  if (isPopup && (await navigator.permissions.query({ name: 'camera' })).state !== 'granted') return openPage('camera');
  return scanWebcam();
});
on($('#close-camera'), 'click', () => $('#camera').close());
on($('#camera'), 'close', () => {
  const video = $('#camera video');
  for (const track of video.srcObject.getTracks()) track.stop();
  video.srcObject = null;
});

const manual = $('#manual form');
const isLink = () => /^\s*otpauth/i.test(manual.key.value);
const showNames = () => { manual.issuer.disabled = manual.elements.name.disabled = isLink(); };
on($('#enter-key'), 'click', () => {
  manual.reset();
  showNames();
  $('#manual').showModal();
});
on($('#cancel-manual'), 'click', () => $('#manual').close());
on(manual.key, 'input', showNames);
on(manual, 'submit', async (event) => {
  event.preventDefault();
  const found = isLink()
    ? parseUri(manual.key.value.trim())
    : [normalize({ secret: manual.key.value, issuer: manual.issuer.value, name: manual.elements.name.value })];
  const added = await add(found.map((account) => ({ ...account, category: selected })));
  $('#manual').close();
  say(added);
});
// Firefox closes the popup when a file window opens, so there the file is chosen in a tab.
const isFirefoxPopup = isPopup && chrome.runtime.getURL('').startsWith('moz-');
const openPage = (action) => chrome.tabs.create({ url: `app.html?${action}` });
on($('#upload'), 'click', () => isFirefoxPopup ? openPage('upload') : $('#images').click());
on($('#images'), 'change', async ({ target }) => {
  await addImages([...target.files]);
  target.value = '';
});
on(document, 'paste', ({ clipboardData }) => clipboardData.files.length && addImages([...clipboardData.files]));
on(document, 'dragover', (event) => event.preventDefault());
on(document, 'drop', (event) => {
  event.preventDefault();
  if (event.dataTransfer.files.length) return addImages([...event.dataTransfer.files]);
});

// ---- Export and import ----

on($('#export'), 'click', async () => {
  if (!accounts.length) throw new Error('There are no accounts to export.');
  if (!await ask('Export accounts?', 'The file will contain your secret keys without a password. Anyone who gets it can generate your codes.', 'Export')) return;
  const link = document.createElement('a');
  link.href = `data:application/json,${encodeURIComponent(JSON.stringify({ categories, accounts }, null, 2))}`;
  link.download = 'authnest-export.json';
  link.click();
});
on($('#import'), 'click', () => isFirefoxPopup ? openPage('import') : $('#backup').click());
on($('#home-export'), 'click', () => $('#export').click());
on($('#home-import'), 'click', () => $('#import').click());
on($('#backup'), 'change', async ({ target }) => {
  const [file] = target.files;
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch { /* reported below */ }
  target.value = '';
  if (!Array.isArray(data?.accounts)) throw new Error('This is not an export file from this extension.');
  const list = data.accounts.filter((account) => account?.type === 'totp').map(normalize);
  const names = Array.isArray(data.categories) ? data.categories.map((name) => String(name).trim()) : [];
  say(await add(list, names));
});

await render();
setInterval(tick, 1000);
if (location.search === '?camera') $('#webcam').click();
// A page may open a file window only after a click, so the new tab asks for one.
if (location.search === '?upload' && await ask('Upload images', 'Choose the images of your QR codes.', 'Choose images')) $('#images').click();
if (location.search === '?import' && await ask('Import accounts', 'Choose the file you exported from AuthNest.', 'Choose file')) $('#backup').click();
