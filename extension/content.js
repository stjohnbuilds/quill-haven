const HOME = 'http://127.0.0.1:8137/home';
const LOCAL = { version: '2.4.9', emoji: '🍄' };
const REMOTE = 'https://raw.githubusercontent.com/stjohnbuilds/quill-haven/main/version.json';

const icon = (paths, size = 17, width = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const wifiIcon = (signal = 100) => icon(`<path opacity="${signal >= 35 ? 1 : 0.25}" d="M5 12.55a11 11 0 0 1 14.08 0"/><path opacity="${signal >= 65 ? 1 : 0.25}" d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>`, 15);

const ICONS = {
  gear: icon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 15),
  battery: '<svg width="22" height="14" viewBox="0 0 28 14" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="2" width="22" height="10" rx="2.5"/><rect class="qh-batt-fill" x="3.5" y="4.5" width="15" height="5" rx="1" fill="currentColor" stroke="none" opacity="0.65"/><rect x="23" y="5" width="3" height="4" rx="1" fill="currentColor" stroke="none" opacity="0.4"/></svg>',
  bolt: '<svg class="qh-batt-bolt" width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  apps: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  grip: '<svg width="10" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="5" r="1.6"/><circle cx="15" cy="5" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="19" r="1.6"/><circle cx="15" cy="19" r="1.6"/></svg>',
  home: icon('<path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/>', 20, 1.8),
  check: icon('<path d="M20 6 9 17l-5-5"/>', 16, 2.4),
  lock: icon('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 14),
  sleep: icon('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  restart: icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
  power: icon('<path d="M12 2v9"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>'),
  terminal: icon('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M13 15h4"/>'),
  sliders: icon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  edit: icon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 16),
  trash: icon('<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>', 16)
};

const APP_ICONS = [
  '',
  '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>',
  '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/>',
  '<path d="M20.8 5.1a5 5 0 0 0-7.1 0L12 6.8l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.8a5 5 0 0 0 0-7.1z"/>',
  '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4"/>'
].map(paths => paths && icon(paths, 20, 1.7));

const COLOURS = [['#f7cfe6', '#eeb1cf'], ['#d9c2f5', '#b083e0'], ['#dfeede', '#bcd9bc'], ['#c4d4f7', '#a0bcee'],
  ['#f7ddc6', '#eebfa0'], ['#c2e8e0', '#8fd6c9'], ['#f7c6c6', '#ec9b9b'], ['#f6e6b8', '#e7cf86'],
  ['#c9efd6', '#9bdcb0'], ['#bfe3f5', '#8ec9ea'], ['#cfc4f0', '#a98fe0'], ['#dadae4', '#b3b3c2']];
const SLEEP = [[30, '30 seconds'], [60, '1 minute'], [120, '2 minutes'], [300, '5 minutes'], [600, '10 minutes'],
  [900, '15 minutes'], [1800, '30 minutes'], [0, 'Off']];
const DOCS = { id: 'docs', name: 'Google Docs', url: 'https://docs.google.com', c1: '#f7cfe6', c2: '#eeb1cf',
  icon: '<svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="white" stroke-width="1.4" stroke-linecap="round"><rect x="6" y="2" width="16" height="22" rx="2.5" opacity="0.9"/><line x1="9" y1="10" x2="19" y2="10" opacity="0.75"/><line x1="9" y1="13.5" x2="16" y2="13.5" opacity="0.6"/><line x1="9" y1="17" x2="18" y2="17" opacity="0.5"/></svg>' };

const state = { 'qh-theme': 'purple', 'qh-hue': 0, 'qh-user-apps': [], 'qh-hidden-apps': [], 'qh-bar-pos': null,
  'qh-screen-idle': 300, 'qh-updating-to': '', 'qh-blocked-at': '' };
let pending = null, updating = false, networks = [], draft = {}, onConfirm = null, waiting = null, sending = false, battery = null;

const save = (key, value) => chrome.storage.local.set({ [key]: value });
const helper = async (path, body) => await chrome.runtime.sendMessage({ path, body }) ?? { ok: false, body: '' };
const esc = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const gradient = app => `background:linear-gradient(145deg,${app.c1},${app.c2})`;
const allApps = () => [DOCS, ...state['qh-user-apps']];
const visibleApps = () => allApps().filter(app => !state['qh-hidden-apps'].includes(app.id));

const button = (action, picture, label, extra = '') =>
  `<button class="qh-pwr ${extra}" data-do="${action}">${picture}<span>${label}</span></button>`;
const toggle = (action, value = '', on = false) => `<label class="qh-switch">
  <input type="checkbox" data-do="${action}" data-v="${value}" ${on ? 'checked' : ''}><span class="qh-slider"></span></label>`;
const row = (label, control) => `<div class="qh-row"><span>${label}</span>${control}</div>`;
const box = (name, title, body) => `<div class="qh-overlay" data-box="${name}"><div class="qh-card">
  <div class="qh-head"><div class="qh-title">${title}</div><button class="qh-close" data-do="close">&#x2715;</button></div>
  ${body}</div></div>`;

const host = document.createElement('div');
host.style.cssText = 'position:fixed!important;inset:0!important;margin:0!important;display:block!important;'
  + 'visibility:hidden!important;pointer-events:none!important;z-index:2147483600!important';
const root = host.attachShadow({ mode: 'closed' });
const $ = selector => root.querySelector(selector);
root.innerHTML = `
  <link rel="stylesheet" href="${chrome.runtime.getURL('shell.css')}">
  <div class="qh-bar">
    <span class="qh-grip">${ICONS.grip}</span>
    <button class="qh-icon" data-do="wifi" title="Wi-Fi">${wifiIcon()}</button>
    <button class="qh-icon" data-do="system" title="Battery">${ICONS.battery}${ICONS.bolt}</button>
    <span class="qh-batt-pct"></span>
    <button class="qh-icon" data-do="settings" title="Settings">${ICONS.gear}</button>
    <button class="qh-icon qh-version" data-do="version" title="Updates"><span class="qh-emoji">${LOCAL.emoji}</span></button>
    <button class="qh-time" data-do="settings"></button>
  </div>
  <button class="qh-dock-btn" data-do="dock" title="Apps">${ICONS.apps}</button>
  <div class="qh-dock-panel"></div>
  ${box('settings', 'Settings', `
    <div class="qh-section">Device</div>
    <div class="qh-group">
      <div class="qh-row col"><div>Brightness</div><input type="range" min="20" max="100" data-set="brightness"></div>
      <div class="qh-power-row">
        ${button('wifi', wifiIcon(), 'Wi-Fi', 'qh-wifi-btn')}
        ${button('terminal', ICONS.terminal, 'Terminal')}
        ${button('preferences', ICONS.sliders, 'Preferences')}
      </div>
    </div>
    <div class="qh-section">Apps</div>
    <div class="qh-group">
      <div class="qh-manage-list"></div>
      <div class="qh-add-row"><button class="qh-btn-save" data-do="edit">Add app</button></div>
    </div>
    <div class="qh-section">Power</div>
    <div class="qh-group"><div class="qh-power-row">
      ${button('sleep', ICONS.sleep, 'Sleep')}
      ${button('restart', ICONS.restart, 'Restart')}
      ${button('poweroff', ICONS.power, 'Off', 'danger')}
      ${button('system', ICONS.battery, 'System')}
    </div></div>
    <div class="qh-foot"><div class="qh-date"></div>Quill Haven ${LOCAL.version} ${LOCAL.emoji}</div>`)}
  ${box('preferences', 'Preferences', `<div class="qh-group">
    ${row('Colour', `<div class="qh-theme-dots">
      <button class="qh-dot purple" data-do="theme" data-v="purple" title="Purple"></button>
      <button class="qh-dot dark" data-do="theme" data-v="dark" title="Dark"></button></div>`)}
    ${row('Tint', '<input type="range" min="0" max="360" data-set="hue">')}
    ${row('Screen sleep', `<select data-set="sleep">${SLEEP.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select>`)}
    ${row('Trackpad like a Mac', toggle('pref', 'natural'))}
    ${row('Tap to click', toggle('pref', 'tap'))}
    ${row('Pointer speed', '<input type="range" min="-0.5" max="0.5" step="0.05" data-set="speed">')}
  </div>`)}
  ${box('app', '', `<form class="qh-form" data-form="app">
    <input class="qh-input" name="name" placeholder="Name (e.g. Notion)" maxlength="24" autocomplete="off" required>
    <input class="qh-input" name="url" placeholder="Website (e.g. notion.so)" autocomplete="off" required>
    <div class="qh-pick-label">Colour</div><div class="qh-picks qh-colours"></div>
    <div class="qh-pick-label">Icon</div><div class="qh-picks qh-app-icons"></div>
    <button class="qh-btn-save">Save</button>
  </form>`)}
  ${box('update', `<svg width="190" viewBox="61 -747 9777 789" role="img" aria-label="Quill Haven" fill="currentColor"><path d="M535 -33H809V0H485ZM71 -352Q71 -426 99 -492Q127 -557 176 -607Q226 -657 292 -686Q357 -714 431 -714Q506 -714 571 -686Q636 -657 686 -607Q736 -557 764 -492Q793 -426 793 -352Q793 -278 764 -212Q736 -147 686 -98Q636 -48 571 -20Q506 8 431 8Q357 8 292 -18Q226 -45 176 -94Q127 -142 99 -208Q71 -274 71 -352ZM106 -351Q106 -283 131 -224Q156 -165 200 -120Q245 -75 304 -50Q363 -25 429 -25Q498 -25 558 -50Q617 -75 662 -120Q706 -165 732 -224Q758 -284 758 -352Q758 -420 732 -479Q707 -538 662 -584Q617 -629 558 -655Q498 -681 431 -681Q362 -681 302 -654Q243 -628 199 -582Q155 -536 130 -476Q106 -417 106 -351ZM1328 -235Q1328 -169 1354 -122Q1380 -75 1426 -50Q1471 -25 1529 -25Q1588 -25 1634 -50Q1680 -75 1706 -122Q1733 -169 1733 -235V-706H1766V-232Q1766 -155 1734 -102Q1703 -48 1650 -20Q1596 8 1529 8Q1462 8 1409 -20Q1356 -48 1325 -102Q1294 -155 1294 -232V-706H1328ZM2296 -706H2330V0H2296ZM2862 -706H2896V-33H3292V0H2862ZM3759 -706H3793V-33H4189V0H3759ZM5772 -706V0H5738V-339H5294V0H5260V-706H5294V-371H5738V-706ZM6244 0 6540 -737H6543L6838 0H6800L6531 -682L6554 -693L6278 0ZM6377 -281H6706L6714 -249H6370ZM7286 -706 7555 -21 7537 -23 7802 -706H7840L7543 32L7247 -706ZM8308 -706H8736V-673H8342V-372H8697V-340H8342V-33H8750V0H8308ZM9827 15 9267 -640 9276 -650 9277 0H9243V-719H9245L9808 -58L9796 -56V-706H9828V15Z"/></svg>`, `<div class="qh-update-body">
    <div class="qh-update-emoji"></div>
    <div class="qh-update-version">You have version ${LOCAL.version}</div>
    <div class="qh-update-status"></div>
    <button class="qh-btn-save qh-update-now" data-do="update">Update now</button>
    <button class="qh-btn" data-do="check">Check for updates</button>
  </div>`)}
  ${box('system', 'System', `<div class="qh-group">
    ${row('Battery', '<span class="qh-battery"></span>')}<div class="qh-system"></div></div>`)}
  ${box('wifi', 'Wi-Fi', `<div class="qh-wifi-list"></div>
    <div class="qh-wifi-foot"><button class="qh-wifi-rescan" data-do="wifi">${wifiIcon()}<span>Refresh</span></button></div>`)}
  ${box('confirm', '', `<div class="qh-confirm-actions">
    <button class="qh-btn" data-do="close">Cancel</button><button class="qh-btn-save" data-do="confirm"></button></div>`)}
  <div class="qh-toast"></div>`;

const boxOf = name => $(`[data-box="${name}"]`);
const open = name => boxOf(name).classList.add('open');
function close(name) {
  if (!(updating && name === 'update')) boxOf(name).classList.remove('open');
}
function confirm(question, yes, action) {
  boxOf('confirm').querySelector('.qh-title').textContent = question;
  $('[data-do="confirm"]').textContent = yes;
  onConfirm = action;
  open('confirm');
}
function toast(message) {
  $('.qh-toast').textContent = message;
  $('.qh-toast').classList.add('show');
  setTimeout(() => $('.qh-toast').classList.remove('show'), 5000);
}

function render() {
  const dark = state['qh-theme'] === 'dark', tint = state['qh-hue'];
  host.classList.toggle('theme-dark', dark);
  host.style.setProperty('--tint', tint);
  if (location.href === HOME) {
    document.documentElement.classList.toggle('theme-dark', dark);
    document.body.style.filter = tint ? `hue-rotate(${tint}deg)` : '';
  }
  root.querySelectorAll('.qh-dot').forEach(dot => dot.classList.toggle('active', dot.classList.contains('dark') === dark));
  $('[data-set="hue"]').value = state['qh-hue'];
  $('[data-set="sleep"]').value = state['qh-screen-idle'];
  $('.qh-dock-panel').innerHTML = `<button class="qh-app" data-do="go" data-v="${HOME}">
    <span class="qh-app-icon qh-home-icon">${ICONS.home}</span><span class="qh-app-name">Home</span></button><div class="qh-dock-sep"></div>`
    + visibleApps().map(app => `<button class="qh-app" data-do="go" data-v="${esc(app.url)}">
    <span class="qh-app-icon" style="${gradient(app)}">${app.icon || esc(app.name[0].toUpperCase())}</span>
    <span class="qh-app-name">${esc(app.name)}</span></button>`).join('');
  $('.qh-manage-list').innerHTML = allApps().map(app => `<div class="qh-manage-row">
    <span class="qh-manage-dot" style="${gradient(app)}">${app.icon || ''}</span><span class="qh-manage-name">${esc(app.name)}</span>
    ${app === DOCS ? '' : `<button class="qh-manage-act" data-do="edit" data-v="${app.id}" title="Edit">${ICONS.edit}</button>
    <button class="qh-manage-act" data-do="remove" data-v="${app.id}" title="Remove">${ICONS.trash}</button>`}
    ${toggle('show', app.id, visibleApps().includes(app))}</div>`).join('');
  placeBar(state['qh-bar-pos']);
}
function renderPicks() {
  $('.qh-colours').innerHTML = COLOURS.map(([c1, c2], i) => `<button type="button" data-do="colour" data-v="${i}"
    class="qh-pick ${c1 === draft.c1 ? 'active' : ''}" style="${gradient({ c1, c2 })}"></button>`).join('');
  $('.qh-app-icons').innerHTML = APP_ICONS.map((svg, i) => `<button type="button" data-do="icon" data-v="${i}"
    class="qh-pick ${svg === (draft.icon || '') ? 'active' : ''}">${svg || 'A'}</button>`).join('');
}

function placeBar(position) {
  if (!position?.right) return;
  const bar = $('.qh-bar'), clamp = (value, space) => Math.max(4, Math.min(value, space - 4)) + 'px';
  bar.style.right = clamp(position.right, innerWidth - bar.offsetWidth);
  bar.style.top = clamp(position.top, innerHeight - bar.offsetHeight);
}
$('.qh-bar').addEventListener('pointerdown', down => {
  const bar = $('.qh-bar'), start = bar.getBoundingClientRect(), drag = new AbortController();
  const right = innerWidth - start.right + down.clientX, top = start.top - down.clientY;
  addEventListener('pointermove', e => {
    if (!bar.hasPointerCapture(e.pointerId)) {
      if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 5) return;
      bar.setPointerCapture(e.pointerId);
    }
    placeBar({ right: Math.max(4, right - e.clientX), top: top + e.clientY });
  }, { signal: drag.signal });
  addEventListener('pointerup', e => {
    drag.abort();
    if (!bar.hasPointerCapture(e.pointerId)) return;
    save('qh-bar-pos', { right: parseFloat(getComputedStyle(bar).right), top: parseFloat(getComputedStyle(bar).top) });
  }, { signal: drag.signal });
});

function tick() {
  const now = new Date(), format = options => now.toLocaleString('en-GB', options).replace(',', '');
  $('.qh-time').textContent = format({ weekday: 'short', day: 'numeric', month: 'short' }) + '\u2002'
    + format({ hour: '2-digit', minute: '2-digit' });
  $('.qh-date').textContent = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
function showBattery(plugged = battery?.charging) {
  if (!battery) return;
  const percent = Math.round(battery.level * 100) + '%';
  const minutes = Math.round((plugged ? battery.chargingTime : battery.dischargingTime) / 60);
  const left = minutes && isFinite(minutes) ? ` · ${Math.floor(minutes / 60)}h ${minutes % 60}m ${plugged ? 'to full' : 'left'}` : '';
  $('.qh-batt-fill').setAttribute('width', 15 * battery.level);
  $('.qh-batt-bolt').style.display = plugged ? '' : 'none';
  $('.qh-batt-pct').textContent = percent;
  $('.qh-battery').textContent = `${percent} · ${plugged ? 'plugged in' : 'on battery'}${left}`;
}
function showOnline() {
  $('.qh-bar [data-do="wifi"]').style.opacity = navigator.onLine ? '' : 0.35;
  $('.qh-wifi-btn').classList.toggle('connected', navigator.onLine);
}
async function readSystem() {
  const reply = await helper('/system'), info = reply.ok ? JSON.parse(reply.body) : {};
  $('[data-set="brightness"]').value = info.brightness || 100;
  $('[data-set="speed"]').value = info.speed || 0;
  $('[data-v="natural"]').checked = info.natural;
  $('[data-v="tap"]').checked = info.tap;
  showBattery(info.plugged);
  $('.qh-system').innerHTML = (info.health ? row('Battery health', `<span>${info.health}% of new</span>`) : '')
    + (info.temp ? row('Heat', `<span>${info.temp}°C · ${info.temp < 60 ? 'Cool' : info.temp < 80 ? 'Warm' : 'Hot'}</span>`) : '');
}

async function checkUpdate() {
  if (updating) return;
  showUpdate('Checking…');
  try {
    const latest = await (await fetch(`${REMOTE}?t=${Date.now()}`, { cache: 'no-store' })).json();
    pending = latest.version === LOCAL.version ? null : latest;
    showUpdate(pending ? `Version ${pending.version} is ready.` : 'You’re up to date.');
  } catch {
    showUpdate('Couldn’t check. Is the Wi-Fi on?');
  }
}
function showUpdate(status) {
  $('.qh-version').classList.toggle('has-update', !!pending);
  $('.qh-update-emoji').textContent = (pending || LOCAL).emoji;
  $('.qh-update-emoji').classList.toggle('qh-working', updating);
  $('.qh-update-status').textContent = status;
  $('[data-do="update"]').hidden = !pending || updating;
  $('[data-do="check"]').hidden = updating;
}
async function applyUpdate() {
  updating = true;
  showUpdate('Updating… the screen will go dark and come back on its own.');
  save('qh-updating-to', pending.version);
  const reply = await helper('/apply-update', { version: pending.version });
  if (reply.ok) return;
  updating = false;
  save('qh-updating-to', '');
  showUpdate('That update isn’t ready yet. Nothing was changed. Try again in a few minutes.');
}

const wifiSay = message => { $('.qh-wifi-list').innerHTML = `<div class="qh-wifi-msg">${esc(message)}</div>`; };
async function scanWifi() {
  wifiSay('Looking for networks…');
  const reply = await helper('/wifi-list');
  if (!reply.ok) return wifiSay('Couldn’t read Wi-Fi. Tap Refresh.');
  const found = JSON.parse(reply.body);
  networks = found.networks;
  if (found.radio) return renderWifi();
  wifiSay('Wi-Fi is off.');
  $('.qh-wifi-msg').innerHTML += '<br><button class="qh-btn-save" data-do="wifi-on">Turn Wi-Fi on</button>';
}
function renderWifi(asking, wrong) {
  if (!networks.length) return wifiSay('No networks found. Tap Refresh.');
  $('.qh-wifi-list').innerHTML = networks.map(n => `<div class="qh-wifi-row ${n.active ? 'connected' : ''}"
    ${n.active ? '' : `data-do="join" data-v="${esc(n.ssid)}"`}>${wifiIcon(n.signal)}<span class="qh-wifi-name">${esc(n.ssid)}</span>
    ${n.active ? '<button class="qh-wifi-off" data-do="leave">Disconnect</button>' : ''}
    ${n.saved ? `<button class="qh-wifi-off" data-do="forget" data-v="${esc(n.ssid)}">Forget</button>` : ''}
    ${n.active ? ICONS.check : n.secure ? ICONS.lock : ''}</div>
    ${n.ssid !== asking ? '' : `<form class="qh-wifi-edit" data-form="wifi" data-v="${esc(n.ssid)}">
      <input class="qh-input" type="password" name="password" autocomplete="off" required
        placeholder="${wrong ? 'That didn’t work. Try again' : 'Password'}"><button class="qh-btn-save">Connect</button></form>`}`).join('');
  $('.qh-wifi-edit input')?.focus();
}
async function joinWifi(ssid, password) {
  wifiSay(`Connecting to ${ssid}…`);
  const reply = await helper('/wifi-connect', { ssid, password });
  if (reply.ok) return scanWifi();
  if (reply.body === 'needs-password') return renderWifi(ssid, password);
  wifiSay(reply.body || 'Couldn’t connect. Try again.');
}
async function wifiThen(path, body) {
  wifiSay('One moment…');
  await helper(path, body);
  setTimeout(scanWifi, 1000);
}

const actions = {
  close: (_, el) => close(el.closest('.qh-overlay').dataset.box),
  confirm: () => { close('confirm'); onConfirm(); },
  dock: () => $('.qh-dock-panel').classList.toggle('open'),
  go: url => { location.href = url; },
  settings: () => { open('settings'); readSystem(); },
  preferences: () => { open('preferences'); readSystem(); },
  system: () => { open('system'); readSystem(); },
  version: () => { open('update'); checkUpdate(); },
  check: checkUpdate,
  update: applyUpdate,
  terminal: () => confirm('Open the support terminal?', 'Open', () => helper('/terminal', {})),
  sleep: () => helper('/sleep', {}),
  restart: () => confirm('Restart the laptop?', 'Restart', () => helper('/reboot', {})),
  poweroff: () => confirm('Turn the laptop off?', 'Turn off', () => helper('/poweroff', {})),
  theme: value => { save('qh-theme', value); helper('/prefs', { dark: value === 'dark' }); },
  pref: (name, el) => helper('/prefs', { [name]: el.checked }),
  show: (id, el) => {
    const hidden = state['qh-hidden-apps'].filter(other => other !== id);
    if (el.checked) save('qh-hidden-apps', hidden);
    else if (visibleApps().length > 1) save('qh-hidden-apps', [...hidden, id]);
    else el.checked = true;
  },
  edit: id => {
    draft = { c1: COLOURS[1][0], c2: COLOURS[1][1], name: '', url: '', ...state['qh-user-apps'].find(app => app.id === id) };
    boxOf('app').querySelector('.qh-title').textContent = id ? 'Edit app' : 'Add app';
    $('[name="name"]').value = draft.name;
    $('[name="url"]').value = draft.url;
    renderPicks();
    open('app');
  },
  remove: id => save('qh-user-apps', state['qh-user-apps'].filter(app => app.id !== id)),
  colour: i => { [draft.c1, draft.c2] = COLOURS[i]; renderPicks(); },
  icon: i => { draft.icon = APP_ICONS[i]; renderPicks(); },
  wifi: () => { open('wifi'); scanWifi(); },
  'wifi-on': () => wifiThen('/wifi-on', {}),
  join: ssid => joinWifi(ssid),
  leave: () => confirm('Disconnect from this Wi-Fi?', 'Disconnect', () => wifiThen('/wifi-disconnect', {})),
  forget: ssid => confirm(`Forget ${ssid}?`, 'Forget', () => wifiThen('/wifi-forget', { ssid }))
};
async function live(path, body) {
  waiting = [path, body];
  if (sending) return;
  sending = true;
  while (waiting) {
    const next = waiting;
    waiting = null;
    await helper(...next);
  }
  sending = false;
}
const settings = {
  hue: value => save('qh-hue', +value),
  sleep: value => save('qh-screen-idle', +value),
  brightness: value => live('/brightness', { value: +value }),
  speed: value => live('/prefs', { speed: +value })
};
const forms = {
  app: form => {
    const url = form.url.value.trim().replace(/^(?!https?:\/\/)/i, 'https://');
    if (!URL.canParse(url)) return form.url.focus();
    const app = { ...draft, name: form.name.value.trim(), url, id: draft.id || 'u' + Date.now().toString(36) };
    save('qh-user-apps', draft.id ? state['qh-user-apps'].map(old => old.id === app.id ? app : old) : [...state['qh-user-apps'], app]);
    close('app');
  },
  wifi: form => joinWifi(form.dataset.v, form.password.value)
};

root.addEventListener('click', e => {
  if (!e.isTrusted) return;
  const el = e.target.closest('[data-do]');
  if (el?.dataset.do !== 'dock') $('.qh-dock-panel').classList.remove('open');
  if (e.target.dataset.box) close(e.target.dataset.box);
  else if (el) actions[el.dataset.do](el.dataset.v, el);
});
root.addEventListener('input', e => settings[e.target.dataset.set]?.(e.target.value));
root.addEventListener('submit', e => {
  e.preventDefault();
  forms[e.target.dataset.form](e.target);
});
for (const type of ['keydown', 'keypress', 'keyup']) host.addEventListener(type, e => e.stopPropagation());
document.addEventListener('click', e => e.target !== host && $('.qh-dock-panel').classList.remove('open'), true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') root.querySelectorAll('.qh-overlay').forEach(el => close(el.dataset.box));
}, true);

$('link').onload = () => {
  placeBar(state['qh-bar-pos']);
  host.style.setProperty('visibility', 'visible', 'important');
};
fetch(chrome.runtime.getURL('logo.woff2')).then(file => file.arrayBuffer())
  .then(font => document.fonts.add(new FontFace('Quill Haven', font)));
document.documentElement.append(host);
chrome.storage.onChanged.addListener(changes => {
  for (const key in changes) if (key in state) state[key] = changes[key].newValue;
  render();
});
chrome.storage.local.get(state).then(saved => {
  Object.assign(state, saved);
  render();
  if (saved['qh-blocked-at']) toast('Sorry, that site is blocked.');
  if (saved['qh-updating-to'] === LOCAL.version) toast(`Updated. You’re now on ${LOCAL.emoji} version ${LOCAL.version}.`);
  chrome.storage.local.remove(['qh-blocked-at', 'qh-updating-to']);
});
navigator.getBattery?.().then(found => {
  battery = found;
  for (const event of ['level', 'charging', 'chargingtime', 'dischargingtime']) {
    battery.addEventListener(event + 'change', () => showBattery());
  }
  showBattery();
});
tick();
setInterval(tick, 10000);
showOnline();
addEventListener('online', showOnline);
addEventListener('offline', showOnline);
addEventListener('resize', () => placeBar(state['qh-bar-pos']));
checkUpdate();
setInterval(checkUpdate, 30 * 60 * 1000);
if (location.href === HOME) setTimeout(() => navigator.onLine || actions.wifi(), 8000);
