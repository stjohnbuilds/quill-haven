'use strict';

var HELPER = 'http://127.0.0.1:8137';
var HOME_URL = HELPER + '/home';

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || msg.type !== 'helper' || typeof msg.path !== 'string') return;
  var ALLOWED = ['/sleep', '/reboot', '/poweroff', '/wifi-settings', '/go-home', '/terminal', '/apply-update', '/screen-off', '/wifi-list', '/wifi-connect', '/wifi-toggle', '/wifi-disconnect', '/wifi-forget'];
  if (ALLOWED.indexOf(msg.path) < 0) { sendResponse({ ok: false, reason: 'not-allowed' }); return; }
  var opts = { method: msg.method === 'GET' ? 'GET' : 'POST', cache: 'no-store', credentials: 'omit' };
  if (msg.body != null) { opts.body = JSON.stringify(msg.body); opts.headers = { 'Content-Type': 'application/json' }; }
  fetch(HELPER + msg.path, opts)
    .then(function (r) { return r.text().then(function (t) { sendResponse({ ok: r.ok, reason: r.ok ? 'ok' : 'http-' + r.status, body: t }); }); })
    .catch(function (e) { sendResponse({ ok: false, reason: String((e && e.message) || e) }); });
  return true;
});

var INFRA_SUFFIXES = ['gstatic.com', 'googleusercontent.com', 'googleapis.com', 'ggpht.com'];

var PLATFORM_ALLOW = {
  'google.com': ['docs.google.com', 'accounts.google.com', 'drive.google.com']
};

var HOST_ONLY_PLATFORMS = ['vercel.app', 'github.io', 'netlify.app', 'pages.dev',
  'web.app', 'firebaseapp.com', 'herokuapp.com', 'glitch.me', 'replit.app',
  'onrender.com', 'surge.sh', 'workers.dev', 'appspot.com', 'render.com'];

var BLOCKED = [

  'facebook.com', 'instagram.com', 'tiktok.com', 'twitter.com', 'x.com', 'threads.net',
  'bsky.app', 'snapchat.com', 'pinterest.com', 'tumblr.com', 'linkedin.com',
  'mastodon.social', 'mastodon.online', 'reddit.com', 'quora.com', '9gag.com', 'imgur.com',

  'youtube.com', 'youtu.be', 'netflix.com', 'twitch.tv', 'hulu.com', 'disneyplus.com',
  'primevideo.com', 'vimeo.com', 'dailymotion.com',

  'discord.com', 'whatsapp.com', 'telegram.org', 'messenger.com',

  'amazon.com', 'amazon.co.uk', 'amazon.com.au', 'ebay.com', 'ebay.co.uk', 'ebay.com.au',
  'etsy.com', 'aliexpress.com', 'temu.com', 'shein.com',

  'steampowered.com', 'steamcommunity.com', 'roblox.com', 'epicgames.com', 'coolmathgames.com', 'miniclip.com',

  'spotify.com', 'soundcloud.com', 'music.apple.com', 'pandora.com', 'deezer.com', 'tidal.com',

  'bbc.com', 'bbc.co.uk', 'cnn.com', 'theguardian.com', 'nytimes.com', 'news.com.au',
  'abc.net.au', 'dailymail.co.uk', 'foxnews.com', 'reuters.com',

  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'onlyfans.com', 'redtube.com'
];
function isBlocked(host) {
  if (!host) return false;
  for (var i = 0; i < BLOCKED.length; i++) {
    var s = BLOCKED[i];
    if (host === s || host.slice(-(s.length + 1)) === '.' + s) return true;
  }
  return false;
}

var state = { homeHost: hostOf(HOME_URL), homeUrl: HOME_URL, loaded: false, appHosts: [] };

var TWO_PART_TLDS = ['co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'net.au', 'org.au',
  'co.nz', 'co.za', 'com.br', 'co.jp', 'co.in', 'co.kr'];

function baseDomain(host) {
  var parts = String(host || '').toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  var lastTwo = parts.slice(-2).join('.');
  if (TWO_PART_TLDS.indexOf(lastTwo) >= 0 && parts.length >= 3) return parts.slice(-3).join('.');
  return lastTwo;
}
function hostOf(url) { try { return new URL(url).hostname.toLowerCase(); } catch (e) { return ''; } }
function endsWithDomain(host, suffix) { return host === suffix || host.slice(-(suffix.length + 1)) === '.' + suffix; }

function rebuildState(v) {
  v = v || {};
  state.loaded = true;

  var urls = Array.isArray(v['qh-app-urls']) ? v['qh-app-urls'] : [];
  var hosts = {};
  urls.forEach(function (u) { var h = hostOf(u); if (h) hosts[h] = true; });
  state.appHosts = Object.keys(hosts);
}

function loadState() {
  try { chrome.storage.local.get(['qh-app-urls'], function (v) { if (!chrome.runtime.lastError) rebuildState(v); }); }
  catch (e) {}
}
loadState();
chrome.storage.onChanged.addListener(function (changes, area) {
  if (area === 'local' && changes['qh-app-urls']) loadState();
});

var LOCKDOWN_ENABLED = true;

function enforcing() { return LOCKDOWN_ENABLED && state.appHosts.length > 0; }

function isAllowed(host) {
  if (!host) return true;
  if (host === state.homeHost) return true;

  for (var j = 0; j < INFRA_SUFFIXES.length; j++) { if (endsWithDomain(host, INFRA_SUFFIXES[j])) return true; }
  for (var i = 0; i < state.appHosts.length; i++) {
    var appHost = state.appHosts[i];
    var base = baseDomain(appHost);
    var allowList = PLATFORM_ALLOW[base];
    if (allowList) {

      if (host === appHost) return true;
      for (var k = 0; k < allowList.length; k++) { if (host === allowList[k]) return true; }
    } else if (HOST_ONLY_PLATFORMS.indexOf(base) >= 0) {

      if (host === appHost) return true;
    } else {

      if (endsWithDomain(host, base)) return true;
    }
  }
  return false;
}

function sendHome(tabId, host) {
  try { chrome.storage.local.set({ 'qh-blocked-at': host || '1' }); } catch (e) {}
  chrome.tabs.query({}, function (tabs) {
    if (tabs.length > 1) chrome.tabs.remove(tabId);
    else chrome.tabs.update(tabId, { url: HOME_URL });
  });
}

function guardHost(tabId, host) {
  if (isBlocked(host)) { sendHome(tabId, host); return; }
  if (!enforcing()) return;
  if (isAllowed(host)) return;
  sendHome(tabId, host);
}

chrome.webNavigation.onBeforeNavigate.addListener(function (d) {
  if (d.frameId !== 0) return;
  if (!/^https?:\/\//i.test(d.url || '')) return;
  var host = hostOf(d.url);

  if (!state.loaded) {
    chrome.storage.local.get(['qh-app-urls'], function (v) {
      if (!chrome.runtime.lastError) rebuildState(v);
      guardHost(d.tabId, host);
    });
    return;
  }
  guardHost(d.tabId, host);
});

chrome.webNavigation.onErrorOccurred.addListener(function (d) {
  if (d.frameId !== 0) return;
  if (!/^https?:\/\//i.test(d.url || '')) return;
  if (/ABORTED/i.test(d.error || '')) return;
  var host = hostOf(d.url);
  if (!state.homeHost || host === state.homeHost) return;
  sendHome(d.tabId, host);
});

if (chrome.idle && chrome.idle.setDetectionInterval) {
  var idleSecs = 300;
  function applyIdle() { chrome.idle.setDetectionInterval(idleSecs > 0 ? Math.max(15, idleSecs) : 86400); }
  chrome.storage.local.get(['qh-screen-idle'], function (v) {
    if (v && typeof v['qh-screen-idle'] === 'number') idleSecs = v['qh-screen-idle'];
    applyIdle();
  });
  chrome.storage.onChanged.addListener(function (ch, area) {
    if (area === 'local' && ch['qh-screen-idle']) { idleSecs = ch['qh-screen-idle'].newValue || 0; applyIdle(); }
  });
  chrome.idle.onStateChanged.addListener(function (s) {
    if (s === 'idle' && idleSecs > 0) fetch(HELPER + '/screen-off', { method: 'POST' }).catch(function () {});
  });
}

chrome.tabs.onZoomChange.addListener(function (z) {
  if (z.newZoomFactor !== 1) chrome.tabs.setZoom(z.tabId, 1);
});
