// Adapted from decky-lang-badge src/patches/StoreTiles.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe (GPL-3.0-only).
(async () => {
  if (typeof window !== 'undefined' && window.PLUGIN_LIST?.['steam-localization-badge']) return;
  const settings = await chrome.storage.local.get({ showTiles: true, enableKuli: true, showLbk: true, tilePosition: 'top-right', targetLanguage: 'uk', trophyUnlocked: false });
  if (!settings.showTiles) return;
  const languageCode = resolveLanguage(settings.targetLanguage === 'ru' && !settings.trophyUnlocked ? 'uk' : settings.targetLanguage, typeof navigator === 'undefined' ? '' : navigator.language);
  const language = SLB_LANGUAGES[languageCode];
  const attached = new Map();
  const results = new Map();
  const pending = new Set();
  const queue = [];
  const visibleCards = new Set();
  let timer;
  let scanTimer;
  let running = 0;
  let pausedUntil = 0;
  let lbkUnavailable = false;

  function resultKey(tile, id) {
    return id;
  }

  function getBadgeTarget(tile) {
    if (tile.matches?.('a.match')) return tile.querySelector('.match_img') || tile;
    if (tile.matches?.('a.search_result_row')) return tile.querySelector('.search_capsule') || tile;
    return tile;
  }
  function apply(tile, id) {
    if (!tile.isConnected || attached.get(tile) !== id) return;
    const target = getBadgeTarget(tile);
    target.querySelector?.(':scope > .steam-localization-tile')?.remove();
    tile.querySelector?.('.steam-localization-tile')?.remove();
    const status = results.has(id) ? results.get(id) : pending.has(id) ? 'pending' : null;
    if (!status) return;
    const badge = document.createElement('span');
    badge.className = 'steam-localization-tile';
    badge.dataset.position = location.hostname === 'store.steampowered.com' ? 'top-right' : settings.tilePosition;
    badge.dataset.flag = language.flag;
    badge.dataset.status = status;
    badge.title = status === 'pending' ? slbText(languageCode, 'checking') : status === 'lbk' ? 'Український переклад у LBK Launcher' : status === 'community' ? (languageCode === 'ru' ? 'Перевод сообщества' : 'Український переклад спільноти на Kuli') : `${slbText(languageCode, 'official')}: ${language.name}`;
    badge.setAttribute('aria-label', badge.title);
    target.appendChild(badge);
  }

  function processQueue() {
    timer = undefined;
    if (Date.now() < pausedUntil) {
      timer = setTimeout(processQueue, pausedUntil - Date.now());
      return;
    }
    while (running < 4 && queue.length) {
      const { id, key } = queue.shift();
      if (![...attached].some(([tile, tileId]) => tileId === id && visibleCards.has(tile))) {
        pending.delete(key);
        continue;
      }
      running++;
      (async () => {
        try {
          const lbkPromise = languageCode === 'uk' && settings.showLbk && !lbkUnavailable
            ? chrome.runtime.sendMessage({ type: 'lbk-lookup', id }).catch(() => ({ error: 'host_unavailable' })) : null;
          const response = await chrome.runtime.sendMessage({ type: 'steam-languages', id, language: languageCode }).catch(() => null);
          if (response?.rateLimited) {
            queue.unshift({ id, key });
            pausedUntil = Date.now() + 60000;
          } else {

            let status = response?.official ? 'official' : null;
            if (!status && lbkPromise) {
              try {
                let lbkTimer;
                const lbk = await Promise.race([lbkPromise, new Promise(resolve => {
                  lbkTimer = setTimeout(() => resolve({ error: 'host_unavailable' }), 3000);
                })]).finally(() => clearTimeout(lbkTimer));
                if (lbk?.error === 'host_unavailable') lbkUnavailable = true;
                if (lbk?.catalog === 'available' && Array.isArray(lbk.translations) && lbk.translations.length) status = 'lbk';
              } catch { lbkUnavailable = true; }
            }
            if (typeof response?.official !== 'boolean' && !status) throw new Error('Steam unavailable');
            if (!status && languageCode === 'ru') {
              const trophy = await chrome.runtime.sendMessage({ type: 'trophy-lookup', id, name: response.name });
              if (!trophy || trophy.error) throw new Error('Catalog unavailable');
              if (trophy.url) status = 'community';
            }
            if (!status && languageCode === 'uk' && settings.enableKuli && typeof response.name === 'string' && response.name.trim()) {
              const kuli = await chrome.runtime.sendMessage({ type: 'find-kuli', name: response.name });
              if (kuli?.error || !kuli) throw new Error('Kuli unavailable');
              status = kuli.result?.status || null;
            }
            results.set(key, status);
            for (const [tile, tileId] of attached) if (tileId === id && resultKey(tile, id) === key) apply(tile, id);
            pending.delete(key);
          }
        } catch {
          pending.delete(key);
          for (const [tile, tileId] of attached) if (tileId === id) apply(tile, id);
        } finally {
          running--;
          if (queue.length && !timer) processQueue();
        }
      })();
    }
  }

  const visible = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const tile = entry.target;
      if (!entry.isIntersecting) { visibleCards.delete(tile); continue; }
      visibleCards.add(tile);
      const id = attached.get(tile);
      if (!id) continue;
      apply(tile, id);
      const key = resultKey(tile, id);
      if (!results.has(key) && !pending.has(key)) {
        pending.add(key);
        apply(tile, id);
        queue.push({ id, key });
        if (!timer) processQueue();
      }
    }
  });

  function restore(tile) {
    visible.unobserve(tile);
    visibleCards.delete(tile);
    getBadgeTarget(tile).querySelector?.(':scope > .steam-localization-tile')?.remove();
    tile.querySelector?.('.steam-localization-tile')?.remove();
    if (tile.dataset.localizationOriginalPosition !== undefined) {
      tile.style.position = tile.dataset.localizationOriginalPosition;
      delete tile.dataset.localizationOriginalPosition;
    }
    attached.delete(tile);
  }
  function appId(tile) {
    try {
      if (tile.id?.match(/^game_\d+$/)) return tile.id.slice(5);
      if (tile.href) {
        const url = new URL(tile.href, location.href);
        if (url.origin === 'https://store.steampowered.com') {
          const idFromUrl = url.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
          if (idFromUrl) return idFromUrl;
        }
        if (url.origin === 'https://steamcommunity.com') return url.pathname.match(/^\/(?:app|stats)\/(\d+)(?:\/|$)/)?.[1];
      }
      const dsId = tile.getAttribute?.('data-ds-appid')?.trim();
      if (dsId && /^\d+$/.test(dsId)) return dsId;
    } catch { return undefined; }
  }
  function scan() {
    for (const [tile, id] of attached) if (!tile.isConnected || appId(tile) !== id) restore(tile);
    document.querySelectorAll('a[href*="/app/"], a[data-ds-appid], a[href*="/stats/"], .gameListRow[id^="game_"]').forEach(tile => {
      if (attached.has(tile) || !tile.querySelector('img, [data-background-image2x-url]')) return;
      if (tile.closest('.gameListRow[id^="game_"]') && !tile.matches('.gameListRow')) return;
      const id = appId(tile);
      if (!id) return;
      const rect = tile.getBoundingClientRect();
      if ((rect.width > 0 && rect.width < 70) || (rect.height > 0 && rect.height < 28)) return;
      if (getComputedStyle(tile).position === 'static') {
        tile.dataset.localizationOriginalPosition = tile.style.position;
        tile.style.position = 'relative';
      }
      attached.set(tile, id);
      visible.observe(tile);
    });
  }
  const observer = new MutationObserver(mutations => {
    if (mutations.some(mutation => (mutation.type === 'attributes' && !mutation.target?.classList?.contains('steam-localization-tile')) || [...mutation.addedNodes].some(node =>
      node.nodeType === 1 && !node.classList.contains('steam-localization-tile')))) {
      clearTimeout(scanTimer);
      scanTimer = setTimeout(scan, 120);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'style', 'class', 'data-ds-appid'] });
  scan();
})();
