// Adapted from decky-lang-badge src/patches/StoreTiles.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe (GPL-3.0-only).
(async () => {
  if (typeof window !== 'undefined' && (window.PLUGIN_LIST?.['steam-localization-badge'] || (typeof document !== 'undefined' && document.documentElement?.dataset?.slbMillennium))) return;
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

  function isIgnoredImg(img) {
    if (img.getAttribute?.('role') === 'presentation') return true;
    if (img.classList?.contains('curator_capsule_avatar')) return true;
    if (img.closest?.('.avatar, .curator_capsule_link, .main_reason_topseller')) return true;
    const src = img.getAttribute?.('src') || '';
    return /blank\.gif|rank_icon|\/avatars\//i.test(src);
  }
  function getCoverImage(root) {
    if (!root) return null;
    const explicit = root.querySelector?.('.match_img img, .search_capsule img, img.tab_row_capsule, img.sale_capsule_image');
    if (explicit && !isIgnoredImg(explicit)) return explicit;
    const all = root.querySelectorAll?.('img');
    if (!all) {
      const single = root.querySelector?.('img');
      return single && !isIgnoredImg(single) ? single : null;
    }
    let best = null;
    let bestArea = -1;
    for (const img of all) {
      if (isIgnoredImg(img)) continue;
      const r = img.getBoundingClientRect?.();
      const area = r ? r.width * r.height : 0;
      if (!best || area > bestArea) {
        best = img;
        bestArea = area;
      }
    }
    return best;
  }
  function getBadgeTarget(tile) {
    if (tile.matches?.('a.match')) return tile.querySelector('.match_img') || tile;
    if (tile.matches?.('a.search_result_row')) return tile.querySelector('.search_capsule') || tile;
    const capsule = tile.querySelector?.('.tab_item_header.capsule_image_ctn, .tab_item_header .capsule_image_ctn, .capsule_image_ctn');
    if (capsule) return capsule;
    const cover = getCoverImage(tile);
    if (cover?.parentElement && cover.parentElement !== tile && tile.contains(cover.parentElement)) {
      return cover.parentElement;
    }
    return tile;
  }
  function ensureTargetRelative(el) {
    if (!el?.style || !el?.dataset) return;
    if (el.style.position !== 'relative' && getComputedStyle(el).position === 'static') {
      if (el.dataset.localizationOriginalPosition === undefined) {
        el.dataset.localizationOriginalPosition = el.style.position;
      }
      el.style.position = 'relative';
    }
  }
  function apply(tile, id) {
    if (!tile.isConnected || attached.get(tile) !== id) return;
    const target = getBadgeTarget(tile);
    target.querySelector?.(':scope > .steam-localization-tile')?.remove();
    tile.querySelector?.('.steam-localization-tile')?.remove();
    const entry = results.has(id) ? results.get(id) : pending.has(id) ? { status: 'pending', suffix: '' } : null;
    if (!entry) return;
    const status = entry.status;
    const suffix = entry.suffix || '';
    const coverImg = getCoverImage(target) || getCoverImage(tile);
    const targetRect = target.getBoundingClientRect?.();
    const imgRect = coverImg?.getBoundingClientRect?.();
    const hasBgCapsule = target.hasAttribute?.('data-background-image2x-url') || target.hasAttribute?.('data-background-image-url');
    if (!hasBgCapsule && coverImg && imgRect && imgRect.width > 0 && (imgRect.width < 32 || imgRect.height < 16)) {
      if (!coverImg.dataset.localizationLoadHooked) {
        coverImg.dataset.localizationLoadHooked = '1';
        coverImg.addEventListener?.('load', () => {
          delete coverImg.dataset.localizationLoadHooked;
          apply(tile, id);
        }, { once: true });
      }
      return;
    }
    ensureTargetRelative(target);
    const pos = settings.tilePosition;
    const badge = document.createElement('span');
    badge.className = 'steam-localization-tile';
    badge.dataset.position = pos;
    badge.dataset.flag = language.flag;
    badge.dataset.status = status;
    if (coverImg && targetRect && targetRect.width >= 32 && targetRect.height >= 20 && imgRect && imgRect.width >= 32 && imgRect.height >= 20) {
      const topInset = Math.max(0, Math.round(imgRect.top - targetRect.top));
      const rightInset = Math.max(0, Math.round(targetRect.right - imgRect.right));
      const bottomInset = Math.max(0, Math.round(targetRect.bottom - imgRect.bottom));
      const leftInset = Math.max(0, Math.round(imgRect.left - targetRect.left));
      if (topInset + bottomInset < targetRect.height - 16 && leftInset + rightInset < targetRect.width - 24) {
        const isCompact = target.matches?.('.match_img, .search_capsule, .tab_item_header') || imgRect.height < 76;
        const edge = isCompact ? 3 : 6;
        if (pos.startsWith('bottom-')) {
          if (bottomInset > 0 || isCompact) badge.style.bottom = `${edge + bottomInset}px`;
        } else if (topInset > 0 || isCompact) {
          badge.style.top = `${edge + topInset}px`;
        }
        if (pos.endsWith('-left')) {
          if (leftInset > 0 || isCompact) badge.style.left = `${edge + leftInset}px`;
        } else if (rightInset > 0 || isCompact) {
          badge.style.right = `${edge + rightInset}px`;
        }
        if (isCompact && !target.matches?.('.match_img, .search_capsule')) {
          badge.style.padding = '2px 4px';
        }
      }
    }
    if (suffix && badge.appendChild) {
      const text = document.createElement('span');
      text.textContent = suffix;
      badge.appendChild(text);
    }
    badge.title = status === 'pending' ? slbText(languageCode, 'checking') : status === 'installed' ? slbText(languageCode, 'installed') : status === 'lbk' ? 'Український переклад у LBK Launcher' : status === 'community' ? (languageCode === 'ru' ? 'Перевод сообщества' : 'Український переклад спільноти на Kuli') : `${slbText(languageCode, 'official')}: ${language.name}`;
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

            let resolved = null;
            let lbk = null;
            if (lbkPromise) {
              try {
                let lbkTimer;
                lbk = await Promise.race([lbkPromise, new Promise(resolve => {
                  lbkTimer = setTimeout(() => resolve({ error: 'host_unavailable' }), 3000);
                })]).finally(() => clearTimeout(lbkTimer));
                if (lbk?.error === 'host_unavailable') lbkUnavailable = true;
              } catch { lbkUnavailable = true; }
            }
            const lbkTranslations = lbk?.catalog === 'available' && Array.isArray(lbk.translations) ? lbk.translations : [];
            const lbkInstalled = Boolean(lbk?.installed_any || lbkTranslations.some(tr => tr.installed));
            const lbkHasUpdate = Boolean(lbk?.has_update_any || lbkTranslations.some(tr => tr.has_update));

            if (lbkInstalled) {
              resolved = { status: 'installed', suffix: lbkHasUpdate ? '⬆' : '✓' };
            } else if (response?.official) {
              resolved = { status: 'official', suffix: '' };
            } else if (lbkTranslations.length) {
              resolved = { status: 'lbk', suffix: 'LBK' };
            }
            if (typeof response?.official !== 'boolean' && !resolved) throw new Error('Steam unavailable');
            if (!resolved && languageCode === 'ru') {
              const trophy = await chrome.runtime.sendMessage({ type: 'trophy-lookup', id, name: response.name });
              if (!trophy || trophy.error) throw new Error('Catalog unavailable');
              if (trophy.url) resolved = { status: 'community', suffix: '' };
            }
            if (!resolved && languageCode === 'uk' && settings.enableKuli && typeof response.name === 'string' && response.name.trim()) {
              const kuli = await chrome.runtime.sendMessage({ type: 'find-kuli', name: response.name });
              if (kuli?.error || !kuli) throw new Error('Kuli unavailable');
              if (kuli.result?.status) resolved = { status: kuli.result.status, suffix: '' };
            }
            results.set(key, resolved);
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
    const target = getBadgeTarget(tile);
    target.querySelector?.(':scope > .steam-localization-tile')?.remove();
    tile.querySelector?.('.steam-localization-tile')?.remove();
    for (const el of [tile, target]) {
      if (el?.dataset?.localizationOriginalPosition !== undefined) {
        el.style.position = el.dataset.localizationOriginalPosition;
        delete el.dataset.localizationOriginalPosition;
      }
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
    for (const [tile, id] of attached) {
      if (!tile.isConnected || appId(tile) !== id) restore(tile);
      else if (visibleCards.has(tile) && !tile.querySelector?.('.steam-localization-tile')) apply(tile, id);
    }
    document.querySelectorAll('a[href*="/app/"], a[data-ds-appid], a[href*="/stats/"], .gameListRow[id^="game_"]').forEach(tile => {
      if (attached.has(tile)) return;
      if (!getCoverImage(tile) && !tile.querySelector('[data-background-image2x-url]')) return;
      if (tile.closest('.gameListRow[id^="game_"]') && !tile.matches('.gameListRow')) return;
      const id = appId(tile);
      if (!id) return;
      const rect = tile.getBoundingClientRect();
      if ((rect.width > 0 && rect.width < 70) || (rect.height > 0 && rect.height < 28)) return;
      if (getComputedStyle(tile).position === 'static') {
        if (tile.dataset.localizationOriginalPosition === undefined) {
          tile.dataset.localizationOriginalPosition = tile.style.position;
        }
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
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'src', 'style', 'class', 'data-ds-appid'] });
  scan();
})();
