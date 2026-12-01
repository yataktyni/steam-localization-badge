// Adapted from decky-lang-badge src/patches/StoreTiles.ts and StorePatch.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe (GPL-3.0-only).
(async () => {
  const appId = location.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
  if (!appId) return;
  const settings = await chrome.storage.local.get({ showPages: true, enableKuli: true, showLbk: true, badgeType: 'full', targetLanguage: 'uk', trophyUnlocked: false });
  if (!settings.showPages) return;

  const languageCode = resolveLanguage(settings.targetLanguage === 'ru' && !settings.trophyUnlocked ? 'uk' : settings.targetLanguage, typeof navigator === 'undefined' ? '' : navigator.language);
  const language = SLB_LANGUAGES[languageCode];
  const container = document.querySelector('.apphub_AppName');
  if (!container) return;
  const badge = document.createElement('span');
  badge.className = 'steam-localization-badge';
  badge.dataset.type = settings.badgeType;
  badge.dataset.flag = language.flag;
  badge.setAttribute('role', 'status');
  badge.textContent = slbText(languageCode, 'checking');
  container.appendChild(badge);
  let lbkLookup = Promise.resolve(null);
  if (settings.showLbk && languageCode === 'uk') {
    const lbk = document.createElement('a');
    lbk.className = 'steam-localization-lbk-link btnv6_blue_hoverfade btn_medium';
    lbk.href = 'https://lbklauncher.com/games';
    lbk.target = '_blank';
    lbk.rel = 'noopener noreferrer';
    lbk.textContent = 'LBK';
    lbk.title = 'Відкрити каталог LBK Launcher';
    lbk.setAttribute('aria-label', lbk.title);
    container.appendChild(lbk);
    let selectedTranslation;
    lbk.addEventListener('click', async event => {
      if (!selectedTranslation || !event.isTrusted) return;
      event.preventDefault();
      try {
        const opened = await chrome.runtime.sendMessage({ type: 'lbk-open', id: appId, ...selectedTranslation });
        if (!opened?.success) throw new Error('LBK launch failed');
      } catch {
        lbk.textContent = 'LBK ⚠';
        lbk.title = 'Не вдалося відкрити LBK. Оновіть локальний міст і перевірте встановлення лаунчера.';
        lbk.setAttribute('aria-label', lbk.title);
      }
    });
    lbkLookup = chrome.runtime.sendMessage({ type: 'lbk-lookup', id: appId }).then(result => {
      if (result?.installed === false) {
        lbk.href = 'https://lbklauncher.com/setup';
        lbk.title = 'Налаштувати або завантажити LBK Launcher';
      } else if (result?.installed === true && result.catalog === 'available') {
        const translations = Array.isArray(result.translations) ? result.translations.filter(item =>
          typeof item?.slug === 'string' && item.slug && typeof item.team === 'string' && item.team) : [];
        if (!translations.length) {
          lbk.remove();
          return result;
        }
        const setLink = item => {
          selectedTranslation = item;
          lbk.href = `lbk://games/${encodeURIComponent(item.slug)}/${encodeURIComponent(item.team)}`;
          lbk.removeAttribute('target');
          lbk.title = `Відкрити переклад ${item.team} у LBK Launcher`;
          lbk.setAttribute('aria-label', lbk.title);
        };
        setLink(translations[0]);
        if (translations.length > 1) {
          const select = document.createElement('select');
          select.className = 'steam-localization-lbk-select';
          select.setAttribute('aria-label', 'Команда перекладачів LBK');
          translations.forEach((item, index) => {
            const option = document.createElement('option');
            option.value = String(index);
            option.textContent = item.team;
            select.appendChild(option);
          });
          select.addEventListener('change', () => setLink(translations[Number(select.value)]));
          lbk.insertAdjacentElement('beforebegin', select);
        }
      }
      lbk.setAttribute('aria-label', lbk.title);
      return result;
    }).catch(() => null);
  }


  try {
    const steam = await chrome.runtime.sendMessage({ type: 'steam-languages', id: appId, language: languageCode }).catch(() => null);
    if (steam?.official === true) {
      const audio = languageCode === 'ru' && typeof steam.fullAudio === 'boolean'
        ? steam.fullAudio ? ' (с озвучкой)' : ' (текст и/или субтитры, без полной озвучки)' : '';
      badge.textContent = `${slbText(languageCode, 'official')}: ${language.name}${audio}`;
      badge.title = badge.textContent;
      badge.dataset.status = 'official';
      return;
    }

    // shortcut: wait at most three seconds for LBK, revisit if real hosts need longer.
    let lbkTimer;
    const lbkResult = await Promise.race([lbkLookup, new Promise(resolve => { lbkTimer = setTimeout(() => resolve({ timedOut: true }), 3000); })])
      .finally(() => clearTimeout(lbkTimer));
    if (lbkResult?.catalog === 'available' && Array.isArray(lbkResult.translations) &&
        lbkResult.translations.some(item => typeof item?.slug === 'string' && item.slug && typeof item.team === 'string' && item.team)) {
      badge.textContent = 'Український переклад у LBK Launcher';
      badge.title = badge.textContent;
      badge.dataset.status = 'community';
      return;
    }
    if (typeof steam?.official !== 'boolean') throw new Error('Languages unavailable');
    const name = steam.name;
    if (typeof name !== 'string' || !name.trim()) throw new Error('Game name unavailable');
    const kuli = languageCode === 'ru' ? await chrome.runtime.sendMessage({ type: 'trophy-lookup', id: appId, name }).then(x => x?.error ? x : { result: x?.url ? { status: 'community', url: x.url } : null }) : settings.enableKuli && languageCode === 'uk' ? await chrome.runtime.sendMessage({ type: 'find-kuli', name }) : { result: null };
    if (!kuli || kuli.error) throw new Error('Kuli unavailable');
    if (kuli.result) {
      const link = document.createElement('a');
      link.href = kuli.result.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = languageCode === 'ru' ? 'Перевод сообщества' : kuli.result.status === 'community' ? 'Переклад спільноти на Kuli' : 'Офіційна локалізація за даними Kuli';
      link.setAttribute('aria-label', link.textContent);
      badge.title = link.textContent;
      badge.textContent = '';
      badge.appendChild(link);
      badge.dataset.status = kuli.result.status;
    } else {
      if (lbkResult?.timedOut) throw new Error('LBK lookup timed out');
      badge.textContent = `${slbText(languageCode, 'official')}: ${slbText(languageCode, 'none')}`;
      badge.title = badge.textContent;
      badge.dataset.status = 'none';
    }
  } catch {
    badge.textContent = slbText(languageCode, 'unavailable');
    badge.title = badge.textContent;
    badge.dataset.status = 'unavailable';
  }
})();
