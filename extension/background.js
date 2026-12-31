const HELPER = 'http://127.0.0.1:8137';
const HOME = HELPER + '/home';
const GOOGLE = ['docs.google.com', 'drive.google.com', 'accounts.google.com'];
const GOOGLE_FILES = ['gstatic.com', 'googleusercontent.com', 'googleapis.com', 'ggpht.com'];
const SHARED_HOSTING = ['google.com', 'vercel.app', 'github.io', 'netlify.app', 'pages.dev', 'web.app', 'firebaseapp.com',
  'herokuapp.com', 'glitch.me', 'replit.app', 'onrender.com', 'surge.sh', 'workers.dev', 'appspot.com', 'render.com'];
const TWO_PART = ['co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'net.au', 'org.au', 'co.nz', 'co.za', 'com.br',
  'co.jp', 'co.in', 'co.kr'];
const BLOCKED = [
  'facebook.com', 'instagram.com', 'tiktok.com', 'twitter.com', 'x.com', 'threads.net', 'bsky.app', 'snapchat.com',
  'pinterest.com', 'tumblr.com', 'linkedin.com', 'mastodon.social', 'mastodon.online', 'reddit.com', 'quora.com',
  '9gag.com', 'imgur.com', 'youtube.com', 'youtu.be', 'netflix.com', 'twitch.tv', 'hulu.com', 'disneyplus.com',
  'primevideo.com', 'vimeo.com', 'dailymotion.com', 'discord.com', 'whatsapp.com', 'telegram.org', 'messenger.com',
  'amazon.com', 'amazon.co.uk', 'amazon.com.au', 'ebay.com', 'ebay.co.uk', 'ebay.com.au', 'etsy.com',
  'aliexpress.com', 'temu.com', 'shein.com', 'steampowered.com', 'steamcommunity.com', 'roblox.com', 'epicgames.com',
  'coolmathgames.com', 'miniclip.com', 'spotify.com', 'soundcloud.com', 'music.apple.com', 'pandora.com',
  'deezer.com', 'tidal.com', 'bbc.com', 'bbc.co.uk', 'cnn.com', 'theguardian.com', 'nytimes.com', 'news.com.au',
  'abc.net.au', 'dailymail.co.uk', 'foxnews.com', 'reuters.com', 'pornhub.com', 'xvideos.com', 'xnxx.com',
  'xhamster.com', 'onlyfans.com', 'redtube.com'
];

const isIn = (host, domains) => domains.some(domain => host === domain || host.endsWith('.' + domain));

function family(host) {
  const parts = host.split('.');
  const base = parts.slice(TWO_PART.includes(parts.slice(-2).join('.')) ? -3 : -2).join('.');
  return SHARED_HOSTING.includes(base) ? host : base;
}

async function isAllowed(host) {
  if (isIn(host, BLOCKED)) return false;
  if (host === '127.0.0.1' || GOOGLE.includes(host) || isIn(host, GOOGLE_FILES)) return true;
  const { 'qh-user-apps': apps = [] } = await chrome.storage.local.get('qh-user-apps');
  return apps.some(app => family(new URL(app.url).hostname) === family(host));
}

async function goHome(tabId) {
  const tabs = await chrome.tabs.query({});
  if (tabs.length > 1) chrome.tabs.remove(tabId);
  else chrome.tabs.update(tabId, { url: HOME });
}

chrome.webNavigation.onBeforeNavigate.addListener(async page => {
  if (page.frameId !== 0 || !page.url.startsWith('http')) return;
  const { hostname } = new URL(page.url);
  if (await isAllowed(hostname)) return;
  chrome.storage.local.set({ 'qh-blocked-at': hostname });
  goHome(page.tabId);
});

chrome.webNavigation.onErrorOccurred.addListener(page => {
  if (page.frameId !== 0 || !page.url.startsWith('http') || page.url.startsWith(HELPER)) return;
  if (!page.error.includes('ABORTED')) goHome(page.tabId);
});

chrome.tabs.onZoomChange.addListener(zoom => {
  if (zoom.newZoomFactor !== 1) chrome.tabs.setZoom(zoom.tabId, 1);
});

async function helper({ path, body }) {
  try {
    const reply = await fetch(HELPER + path, body ? { method: 'POST', body: JSON.stringify(body) } : {});
    return { ok: reply.ok, body: await reply.text() };
  } catch {
    return { ok: false, body: '' };
  }
}
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  helper(message).then(reply);
  return true;
});

async function watchIdle() {
  const { 'qh-screen-idle': seconds = 300 } = await chrome.storage.local.get('qh-screen-idle');
  chrome.idle.setDetectionInterval(seconds || 86400);
}
watchIdle();
chrome.storage.onChanged.addListener(changes => changes['qh-screen-idle'] && watchIdle());
chrome.idle.onStateChanged.addListener(now => now === 'idle' && helper({ path: '/screen-off', body: {} }));
