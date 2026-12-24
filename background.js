importScripts('languages.js');

// No data-bearing handler runs before explicit versioned consent. A revoked
// generation cannot start additional requests or disclose completed responses.
let consentEpoch = 0;
let consentGranted = false;
let consentController = new AbortController();
async function hasConsent(epoch) {
  try {
    const saved = await chrome.storage.local.get({ dataConsentVersion: 0 });
    if (epoch !== consentEpoch) return false;
    if (saved.dataConsentVersion !== 1) {
      if (consentGranted) invalidateConsent();
      return false;
    }
    consentGranted = true;
    return true;
  } catch { if (epoch === consentEpoch && consentGranted) invalidateConsent(); return false; }
}
function guardedListener(types, handler) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!types.includes(message?.type)) return;
    const epoch = consentEpoch;
    void (async () => {
      if (!await hasConsent(epoch)) { sendResponse({ error: 'consent_required', activated: false }); return; }
      let responded = false;
      const respond = result => {
        if (responded) return;
        responded = true;
        // Storage can change before onChanged is delivered. Read it again at response time.
        void hasConsent(epoch).then(allowed => sendResponse(allowed && epoch === consentEpoch ? result : { error: 'consent_required', activated: false }));
      };
      try {
        const asyncResponse = handler(message, sender, respond, epoch);
        if (!asyncResponse) respond(undefined);
      } catch { respond({ error: true, activated: false }); }
    })();
    return true;
  });
}
async function consentFetch(epoch, url, options = {}) {
  if (!await hasConsent(epoch)) throw new Error('Consent required');
  const signal = options.signal ? AbortSignal.any([options.signal, consentController.signal]) : consentController.signal;
  const response = await fetch(url, { ...options, signal });
  if (!await hasConsent(epoch)) throw new Error('Consent revoked');
  return response;
}


// Adapted from decky-lang-badge src/utils.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe (GPL-3.0-only).
function slugify(name) {
  return name.replace(/\s*\((Shortcut|Non-Steam|App|Game)\)$/i, "")
    .replace(/\s*(?:v|version|ver)\.?\s*\d+(?:\.\d+)*/i, "")
    .replace(/\s*(?:Remastered|Definitive Edition|Director's Cut|Enhanced Edition|Game of the Year|GOTY|Special Edition|Legendary Edition|Complete Edition|Deluxe Edition|Ultimate Edition)$/i, "")
    .trim().toLowerCase().replace(/[':’]/g, "").replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function pageStatus(html) {
  const page = html.toLowerCase();
  if (page.includes("page-not-found") || page.includes("сторінку не знайдено") || /<title[^>]*>\s*404\b/.test(page)) return null;
  if (!/product-details-page|product-essential|item__instruction-main/.test(page)) return null;
  return page.includes("item__instruction-main") ? "community" : "official";
}

function normalizeTitle(value) {
  return value.replace(/&(?:amp|quot|apos|#39|#x27|lt|gt|nbsp|#x[0-9a-f]+|#\d+);/gi, entity => {
    const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&#39;': "'", '&#x27;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' };
    const code = parseInt(entity.slice(2, -1).replace(/^x/i, ''), /^&#x/i.test(entity) ? 16 : 10);
    return named[entity.toLowerCase()] ?? (Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '\ufffd');
  }).replace(/\s+/g, ' ').trim().toLowerCase();
}

function searchSlug(html, name) {
  const cards = /<a\b[^>]*class="[^"]*\bproduct-item\b[^"]*"[^>]*href="\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>|<a\b[^>]*href="\/([a-z0-9-]+)"[^>]*class="[^"]*\bproduct-item\b[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  for (const card of html.matchAll(cards)) {
    const title = (card[2] || card[4]).match(/<h[1-6]\b[^>]*class="[^"]*\bproduct-title\b[^"]*"[^>]*>([\s\S]*?)<\/h[1-6]>/i)?.[1];
    if (title && normalizeTitle(title.replace(/<[^>]*>/g, ' ')) === normalizeTitle(name)) return card[1] || card[3];
  }
  return null;
}

async function kuliPage(slug, name, epoch) {
  const response = await consentFetch(epoch, `https://kuli.com.ua/${slug}`, { signal: AbortSignal.timeout(10000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Kuli request failed");
  const html = await response.text();
  const status = pageStatus(html);
  if (!status) return null;
  const title = html.match(/<h1\b[^>]*class=["'][^"']*\bproduct-title-name\b[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  if (!title) throw new Error('Kuli title unavailable');
  return normalizeTitle(title.replace(/<[^>]*>/g, ' ')) === normalizeTitle(name) ? { status, url: `https://kuli.com.ua/${slug}` } : null;
}

async function findKuli(name, epoch) {
  const slug = slugify(name);
  if (slug) {
    const direct = await kuliPage(slug, name, epoch);
    if (direct) return direct;
  }
  const response = await consentFetch(epoch, `https://kuli.com.ua/games?query=${encodeURIComponent(name)}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Kuli search failed");
  const match = searchSlug(await response.text(), name);
  return match && match !== slug ? kuliPage(match, name, epoch) : null;
}

guardedListener(['find-kuli'], (message, sender, sendResponse, epoch) => {
  if (message?.type !== "find-kuli" || !/^https:\/\/(?:steamloopback\.host\/|steamcommunity\.com\/app\/\d+(?:\/|\?|#|$)|store\.steampowered\.com\/|steamcommunity\.com\/(?:id|profiles)\/[^/]+\/games(?:\/|\?|#|$))/.test(sender.url || "") ||
      typeof message.name !== "string" || !message.name.trim() || message.name.length > 300) return;
  findKuli(message.name, epoch).then(result => sendResponse({ result }), () => sendResponse({ error: true }));
  return true;
});

const prystanokCache = new Map();
const prystanokPending = new Map();
let prystanokRetryAfter = 0;
async function findPrystanok(id, epoch) {
  const cached = prystanokCache.get(id);
  if (cached && Date.now() - cached.time < 600000) return cached.value;
  if (Date.now() < prystanokRetryAfter) return null;
  if (prystanokPending.has(id)) return prystanokPending.get(id);
  const request = (async () => {
    try {
      const response = await consentFetch(epoch, `https://prystanok.com.ua/api/games/steam?appids=${id}`, { signal: AbortSignal.timeout(8000) });
      if (epoch !== consentEpoch) return null;
      if (response.status === 429) prystanokRetryAfter = Date.now() + 60000;
      if (!response.ok) return null;
      const game = (await response.json())?.[id];
      if (!game || typeof game !== 'object') return null;
      const safeUrl = (url, host) => { try { const u = new URL(url); return u.protocol === 'https:' && u.hostname === host && !u.username && !u.password ? u.href : null; } catch { return null; } };
      const flags = value => typeof value === 'string' ? value.split(/\s*,\s*/) : [];
      const kuli = flags(game.KuliGame?.Localization);
      const lbk = flags(game.LbkLauncherGame?.Localization);
      const descriptor = flags(game.LbkLauncherGame?.Descriptor);
      const usable = values => values.includes('Text') || values.includes('Audio');
      const value = {
        kuliStatus: kuli.includes('Unofficial') || kuli.includes('SemiOfficial') ? 'community' : 'official',
        kuliUrl: usable(kuli) ? safeUrl(game.KuliGame?.Url, 'kuli.com.ua') : null,
        lbkUrl: usable(lbk) && !descriptor.includes('Planned') ? safeUrl(game.LbkLauncherGame?.Url, 'lbklauncher.com') : null,
        details: [game.LbkLauncherGame?.Descriptor, game.LbkLauncherGame?.Localization].filter(x => typeof x === 'string').join(' | '),
      };
      if (!await hasConsent(epoch)) return null;
      prystanokCache.set(id, { time: Date.now(), value });
      if (prystanokCache.size > 500) prystanokCache.delete(prystanokCache.keys().next().value);
      return value;
    } catch { return null; }
  })();
  prystanokPending.set(id, request);
  try { return await request; } finally { if (prystanokPending.get(id) === request) prystanokPending.delete(id); }
}


const steamCache = new Map();
const steamPending = new Map();

guardedListener(['steam-languages'], (message, sender, sendResponse, epoch) => {
  if (message?.type !== 'steam-languages' || !/^\d{1,12}$/.test(message.id) ||
      !/^https:\/\/(?:store\.steampowered\.com|steamcommunity\.com|steamloopback\.host)\//.test(sender.url || '')) return;
  const key = `${message.id}:${Object.hasOwn(SLB_LANGUAGES, message.language) ? message.language : 'uk'}`;
  const cached = steamCache.get(key);
  if (cached && Date.now() - cached.time < 600000) { sendResponse(cached.result); return true; }
  let pending = steamPending.get(key);
  if (!pending) {
    pending = (async () => {
    try {
      const response = await consentFetch(epoch, `https://store.steampowered.com/api/appdetails?appids=${message.id}&l=en&filters=basic`, { signal: AbortSignal.timeout(10000) });
      if (response.status === 429) return { rateLimited: true };
      if (!response.ok) throw new Error('Steam request failed');
      const result = (await response.json())[message.id];
      const languages = result?.data?.supported_languages;
      if (!result?.success || typeof languages !== 'string' || !languages.trim()) throw new Error('Languages unavailable');
      const entries = languages.toLowerCase().replace(/<br\s*\/?\s*>/g, ',').split(',');
      const names = entries.map(entry => entry.replace(/<[^>]*>/g, '').replace(/\*/g, '').trim());
      const language = Object.hasOwn(SLB_LANGUAGES, message.language) ? SLB_LANGUAGES[message.language] : SLB_LANGUAGES.uk;
      const aliases = language.steam === 'portuguese - portugal' ? ['portuguese - portugal', 'portuguese'] : language.steam === 'spanish - spain' ? ['spanish - spain', 'spanish'] : [language.steam];
      const match = names.findIndex(name => aliases.includes(name));
      return { official: match !== -1, fullAudio: match !== -1 && /\*/.test(entries[match]), name: result.data.name };
    } catch {
      return { error: true };
    }
    })();
    steamPending.set(key, pending);
    pending.then(async result => {
      if (await hasConsent(epoch) && typeof result?.official === 'boolean') steamCache.set(key, { time: Date.now(), result });
    }).finally(() => { if (steamPending.get(key) === pending) steamPending.delete(key); });
  }
  pending.then(sendResponse);
  return true;
});

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
chrome.runtime.onInstalled?.addListener(details => {
  if (details.reason === 'install' || details.reason === 'update') {
    void hasConsent(consentEpoch).then(enabled => { if (!enabled) chrome.runtime.openOptionsPage(); });
  }
});

guardedListener(['lbk-lookup', 'lbk-open'], (message, sender, sendResponse, epoch) => {
  if (!['lbk-lookup', 'lbk-open'].includes(message?.type) || !/^\d{1,12}$/.test(message.id) ||
      !(/^https:\/\/(?:steamloopback\.host\/|store\.steampowered\.com\/|steamcommunity\.com\/(?:app\/\d+(?:\/|\?|#|$)|(?:id|profiles)\/[^/]+\/games(?:\/|\?|#|$)))/.test(sender.url || '') || (message.type === 'lbk-lookup' && typeof sender.id === 'string' && sender.id === chrome.runtime.id && sender.url === chrome.runtime.getURL('options.html')))) return;
  if (message.type === 'lbk-open' && (typeof message.slug !== 'string' || typeof message.team !== 'string' || !message.slug || !message.team || message.slug.length > 300 || message.team.length > 300)) return;
  const request = message.type === 'lbk-open'
    ? { action: 'open', appId: message.id, slug: message.slug, team: message.team }
    : { action: 'lookup', appId: message.id };
  chrome.runtime.sendNativeMessage('com.steam_localization_badge.lbk', request)
    .then(sendResponse, () => sendResponse({ error: 'host_unavailable' }));
  return true;
});

// Index structure follows Ultimate Steam Enhancer by 0wn3dg0d (MIT).
const trophyIndexCache = new Map();
const trophyIndexPending = new Map();
function trophyIndexPages(name) {
  const words = name.trim().toLowerCase().split(/\s+/);
  if (!words[0]) return [];
  const cyrillic = /[а-яё]/i.test(name);
  const alphabet = cyrillic ? 'абвгдежзиклмнопрстуфхцчшщэюя' : 'abcdefghijklmnopqrstuvwxyz';
  const first = words[0][0].replace('ё', 'е').replace('й', 'и');
  const letters = !cyrillic && ['the', 'a', 'an'].includes(words[0]) && words[1] ? [first, words[1][0]] : [first];
  return [...new Set(letters.map(letter => `https://www.zoneofgames.ru/games/${cyrillic ? 'rus' : 'eng'}/${Math.max(alphabet.indexOf(letter) + 1, 0)}/`))];
}
function trophyMatches(html, name) {
  const decode = value => value.replace(/&(?:amp|quot|apos|#39|lt|gt|nbsp);/gi, entity => ({ '&amp;': '&', '&quot;': '"', '&apos;': "'", '&#39;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' })[entity.toLowerCase()]);
  const normalize = value => decode(value.replace(/<[^>]*>/g, '')).trim().replace(/\s+/g, ' ').toLowerCase();
  const paths = new Set();
  for (const cell of html.matchAll(/<td\b[^>]*class=["'][^"']*\bgameinfoblock\b[^"']*["'][^>]*>([\s\S]*?)<\/td>/gi)) {
    for (const link of cell[1].matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const title = link[2].replace(/^(.*),\s+(The|An|A)$/i, '$2 $1');
      if (/^\/games\/[a-z0-9_\/-]+$/i.test(link[1]) && normalize(title) === normalize(name)) paths.add(link[1]);
    }
  }
  return [...paths];
}
async function findTrophyTranslation(name, epoch) {
  const matches = new Set();
  for (const url of trophyIndexPages(name)) {
    let entry = trophyIndexCache.get(url);
    if (!entry || Date.now() - entry.time > 21600000) {
      if (!trophyIndexPending.has(url)) {
        const pending = (async () => {
          const response = await consentFetch(epoch, url, { signal: AbortSignal.timeout(10000) });
          if (!response.ok) throw new Error('Translation index unavailable');
          const result = { html: await response.text(), time: Date.now() };
          if (!await hasConsent(epoch)) throw new Error('Consent revoked');
          trophyIndexCache.set(url, result);
          return result;
        })().finally(() => { if (trophyIndexPending.get(url) === pending) trophyIndexPending.delete(url); });
        trophyIndexPending.set(url, pending);
      }
      entry = await trophyIndexPending.get(url);
    }
    trophyMatches(entry.html, name).forEach(path => matches.add(path));
  }
  // shortcut: ambiguous names need user selection, add a picker before accepting them.
  if (matches.size > 1) throw new Error('Ambiguous translation matches');
  if (!matches.size) return null;
  const url = 'https://www.zoneofgames.ru' + [...matches][0];
  const response = await consentFetch(epoch, url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Translation page unavailable');
  const html = await response.text();
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  return tables.some(table => /<b\b[^>]*>\s*Переводы:\s*<\/b>/i.test(table[1]) && /<a\b[^>]*href=["']\/(?!\/)/i.test(table[1])) ? url : null;
}
guardedListener(['trophy-lookup'], (message, sender, sendResponse, epoch) => {
  if (message?.type !== 'trophy-lookup' || !/^\d{1,12}$/.test(message.id) ||
      !/^https:\/\/(?:store\.steampowered\.com|steamcommunity\.com|steamloopback\.host)\//.test(sender.url || '')) return;
  if (typeof message.name !== 'string' || !message.name.trim() || message.name.length > 300) { sendResponse({ error: true }); return true; }
  findTrophyTranslation(message.name, epoch).then(url => sendResponse({ url }), () => sendResponse({ error: true }));
  return true;
});

guardedListener(['redeem-trophy'], (message, sender, sendResponse, epoch) => {
  if (message?.type !== 'redeem-trophy' || sender.id !== chrome.runtime.id || sender.url !== chrome.runtime.getURL('options.html') ||
      !/^[A-Za-z0-9_-]{32}$/.test(message.code) || !/^[A-Za-z0-9_-]{32}$/.test(message.claim)) return;
  consentFetch(epoch, 'https://decky-promo.hungryrabbitjam.workers.dev/redeem', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: message.code, claim: message.claim }), signal: AbortSignal.timeout(10000),
  }).then(async response => ({ activated: response.ok && (await response.json()).activated === true }))
    .then(sendResponse, () => sendResponse({ activated: false }));
  return true;
});

guardedListener(['prystanok-lookup'], (message, sender, sendResponse, epoch) => {
  if (message?.type !== 'prystanok-lookup' || !/^\d{1,10}$/.test(message.id) || Number(message.id) > 4294967295 ||
      !/^https:\/\/(?:store\.steampowered\.com|steamcommunity\.com|steamloopback\.host)\//.test(sender.url || '')) return;
  findPrystanok(message.id, epoch).then(sendResponse);
  return true;
});

function invalidateConsent() {
  consentGranted = false;
  consentEpoch++;
  consentController.abort();
  consentController = new AbortController();
  steamCache.clear(); steamPending.clear();
  prystanokCache.clear(); prystanokPending.clear(); prystanokRetryAfter = 0;
  trophyIndexCache.clear(); trophyIndexPending.clear();
}
chrome.storage.onChanged?.addListener((changes, area) => {
  if (area !== 'local' || !Object.hasOwn(changes, 'dataConsentVersion')) return;
  invalidateConsent();
});
