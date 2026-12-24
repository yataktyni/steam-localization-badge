// Experimental Steam library cover matching, adapted from decky-lang-badge ThumbnailPatch.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe.
(async () => {
  // Versioned affirmative consent. Existing installations also start disabled.
  let consentActive = false;
  let consentChanged = false;
  let consentCleanup = () => {};
  const consentAbort = new AbortController();
  function stopConsent() {
    if (!consentActive) return;
    consentActive = false;
    consentAbort.abort();
    consentCleanup();
  }
  chrome.storage.onChanged?.addListener((changes, area) => {
    if (area !== 'local' || !Object.hasOwn(changes, 'dataConsentVersion')) return;
    consentChanged = true;
    if (changes.dataConsentVersion.newValue !== 1) stopConsent();
  });
  try {
    const state = await chrome.storage.local.get({ dataConsentVersion: 0 });
    if (consentChanged || state.dataConsentVersion !== 1) return;
    consentActive = true;
  } catch { return; }
  // Recheck persisted consent before each data-bearing message. Re-enable by refreshing.
  async function hasConsent() {
    if (!consentActive) return false;
    try {
      const state = await chrome.storage.local.get({ dataConsentVersion: 0 });
      if (state.dataConsentVersion !== 1) stopConsent();
      return consentActive && state.dataConsentVersion === 1;
    } catch { stopConsent(); return false; }
  }
  async function consentMessage(message) {
    if (!await hasConsent()) return { error: 'consent_required' };
    const result = await chrome.runtime.sendMessage(message);
    return await hasConsent() ? result : { error: 'consent_required' };
  }
  if (typeof window !== 'undefined' && (window.PLUGIN_LIST?.['steam-localization-badge'] || (typeof document !== 'undefined' && document.documentElement?.dataset?.slbMillennium))) return;
  const settings = await chrome.storage.local.get({ showTiles: true, showLbk: true, enableKuli: true, tilePosition: 'top-right', targetLanguage: 'uk', trophyUnlocked: false });
  if (!consentActive || !settings.showTiles) return;
  const languageCode = resolveLanguage(settings.targetLanguage === 'ru' && !settings.trophyUnlocked ? 'uk' : settings.targetLanguage, typeof navigator === 'undefined' ? '' : navigator.language);
  const language = SLB_LANGUAGES[languageCode];
  const attached = new Map();
  const results = new Map();
  const pending = new Set();
  const queue = [];
  const visibleCards = new Set();
  let running = 0;
  let pausedUntil = 0;
  let timer;
  let scanTimer;
  let hostUnavailable = false;

  function appId(card) {
    if (card.querySelector('video')) return null;
    for (const image of card.querySelectorAll('img')) {
      const src = image.currentSrc || image.src || '';
      if (/screenshot|recording|timeline|steamusercontent|steamuserimages|\/ugc\/|library_hero|\/icon/i.test(src)) continue;
      const match = src.match(/\/(?:apps|assets)\/(\d+)\/[^?#]*(?:library_600x900|library_hero_2x|capsule|header)/i);
      if (match) return match[1];
    }
    return null;
  }

  function apply(card, id) {
    if (!consentActive || !card.isConnected || attached.get(card) !== id) return;
    card.querySelector('.steam-localization-tile')?.remove();
    const entry = results.has(id) ? results.get(id) : pending.has(id) ? { status: 'pending', suffix: '' } : null;
    if (!entry) return;
    const status = entry.status;
    const badge = document.createElement('span');
    badge.className = 'steam-localization-tile';
    badge.dataset.position = settings.tilePosition;
    badge.dataset.flag = language.flag;
    badge.dataset.status = status;
    if (entry.suffix && badge.appendChild) {
      const text = document.createElement('span');
      text.textContent = entry.suffix;
      badge.appendChild(text);
    }
    badge.title = status === 'pending' ? slbText(languageCode, 'checking') : status === 'installed' ? slbText(languageCode, 'installed') : status === 'lbk' ? 'Український переклад у LBK Launcher' : status === 'official' ? `${slbText(languageCode, 'official')}: ${language.name}` : languageCode === 'ru' ? 'Перевод сообщества' : 'Український переклад спільноти';
    badge.setAttribute('aria-label', badge.title);
    card.appendChild(badge);
  }

  function processQueue() {
    if (!consentActive) return;
    timer = undefined;
    if (Date.now() < pausedUntil) {
      timer = setTimeout(processQueue, pausedUntil - Date.now());
      return;
    }
    while (running < 4 && queue.length) {
      const id = queue.shift();
      if (![...attached].some(([card, cardId]) => cardId === id && visibleCards.has(card))) {
        pending.delete(id);
        continue;
      }
      running++;
      (async () => {
        try {
          const lbkPromise = languageCode === 'uk' && settings.showLbk && !hostUnavailable
            ? consentMessage({ type: 'lbk-lookup', id }).catch(() => ({ error: 'host_unavailable' })) : null;
          const remotePromise = languageCode === 'uk' && (settings.enableKuli || settings.showLbk)
            ? consentMessage({ type: 'prystanok-lookup', id }).catch(() => null) : Promise.resolve(null);
          const steam = await consentMessage({ type: 'steam-languages', id, language: languageCode }).catch(() => null);
          const remote = await remotePromise;
          if (steam?.rateLimited) {
            queue.unshift(id);
            pausedUntil = Date.now() + 60000;
            return;
          }

          let resolved = null;
          let lbk = null;
          if (lbkPromise) {
            try {
              lbk = await lbkPromise;
              if (lbk?.error === 'host_unavailable') hostUnavailable = true;
            } catch { hostUnavailable = true; }
          }
          const lbkTranslations = lbk?.catalog === 'available' && Array.isArray(lbk.translations) ? lbk.translations : [];
          const lbkInstalled = Boolean(lbk?.installed_any || lbkTranslations.some(tr => tr.installed));
          const lbkHasUpdate = Boolean(lbk?.has_update_any || lbkTranslations.some(tr => tr.has_update));

          if (lbkInstalled) {
            resolved = { status: 'installed', suffix: lbkHasUpdate ? '⬆' : '✓' };
          } else if (steam?.official) {
            resolved = { status: 'official', suffix: '' };
          } else if (lbkTranslations.length || (settings.showLbk && remote?.lbkUrl)) {
            resolved = { status: 'lbk', suffix: 'LBK' };
          }
          if (typeof steam?.official !== 'boolean' && !resolved) throw new Error('Steam unavailable');
          if (!resolved && languageCode === 'ru') {
            const trophy = await consentMessage({ type: 'trophy-lookup', id, name: steam.name });
            if (!trophy || trophy.error) throw new Error('Catalog unavailable');
            if (trophy.url) resolved = { status: 'community', suffix: '' };
          }
          if (!resolved && languageCode === 'uk' && settings.enableKuli && typeof steam.name === 'string' && steam.name.trim()) {
            const kuli = remote?.kuliUrl ? { result: { status: remote.kuliStatus, url: remote.kuliUrl } }
              : await consentMessage({ type: 'find-kuli', name: steam.name });
            if (!kuli || kuli.error) throw new Error('Kuli unavailable');
            if (kuli.result?.status) resolved = { status: kuli.result.status, suffix: '' };
          }
          if (!await hasConsent()) return;
          results.set(id, resolved);
          pending.delete(id);
          for (const [card, cardId] of attached) if (cardId === id) apply(card, id);
        } catch {
          pending.delete(id);
          for (const [card, cardId] of attached) if (cardId === id) apply(card, id);
        } finally {
          running--;
          if (queue.length && !timer) processQueue();
        }
      })();
    }
  }

  const visible = new IntersectionObserver(entries => {
    if (!consentActive) return;
    for (const entry of entries) {
      const card = entry.target;
      if (!entry.isIntersecting) { visibleCards.delete(card); continue; }
      visibleCards.add(card);
      const id = attached.get(card);
      if (!id) continue;
      apply(card, id);
      if (!results.has(id) && !pending.has(id)) {
        pending.add(id);
        apply(card, id);
        queue.push(id);
        if (!timer) processQueue();
      }
    }
  });

  function scan() {
    if (!consentActive) return;
    for (const [card, id] of attached) {
      if (!card.isConnected || appId(card) !== id) {
        visible.unobserve(card);
        visibleCards.delete(card);
        card.querySelector('.steam-localization-tile')?.remove();
        if (card.dataset.localizationOriginalPosition !== undefined) {
          card.style.position = card.dataset.localizationOriginalPosition;
          delete card.dataset.localizationOriginalPosition;
        }
        attached.delete(card);
      }
    }
    document.querySelectorAll('[role="gridcell"], [role="listitem"]').forEach(card => {
      if (attached.has(card)) return;
      const id = appId(card);
      if (!id || !card.querySelector('img')) return;
      if (getComputedStyle(card).position === 'static') {
        card.dataset.localizationOriginalPosition = card.style.position;
        card.style.position = 'relative';
      }
      attached.set(card, id);
      visible.observe(card);
    });
  }
  const observer = new MutationObserver(mutations => {
    if (!consentActive) return;
    if (mutations.some(mutation => [...mutation.addedNodes].some(node => node.nodeType === 1 && !node.classList.contains('steam-localization-tile')))) {
      clearTimeout(scanTimer);
      scanTimer = setTimeout(scan, 200);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  consentCleanup = () => {
    observer.disconnect?.(); visible.disconnect?.(); clearTimeout(timer); clearTimeout(scanTimer);
    for (const card of attached.keys()) {
      card.querySelector('.steam-localization-tile')?.remove();
      if (card.dataset.localizationOriginalPosition !== undefined) {
        card.style.position = card.dataset.localizationOriginalPosition;
        delete card.dataset.localizationOriginalPosition;
      }
    }
    attached.clear(); results.clear(); pending.clear(); visibleCards.clear(); queue.length = 0;
  };
  if (consentActive) scan();
})();
