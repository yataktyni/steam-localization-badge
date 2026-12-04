// Adapted from decky-lang-badge src/patches/StoreTiles.ts and StorePatch.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe (GPL-3.0-only).
(async () => {
  if (typeof window !== 'undefined' && window.PLUGIN_LIST?.['steam-localization-badge']) return;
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

  function setBadgeLink(text, href, title, onClick) {
    const link = document.createElement('a');
    link.href = href;
    if (/^https?:\/\//i.test(href)) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    link.textContent = text;
    link.setAttribute('aria-label', title || text);
    if (onClick) link.addEventListener('click', event => onClick(event, link));
    badge.title = title || text;
    badge.textContent = '';
    badge.appendChild(link);
    return link;
  }

  function validLbkTranslations(result) {
    if (result?.catalog !== 'available' || !Array.isArray(result.translations)) return [];
    return result.translations.filter(item =>
      typeof item?.slug === 'string' && item.slug && typeof item?.team === 'string' && item.team);
  }

  function applyLbkTarget(text, lbkResult) {
    const translations = validLbkTranslations(lbkResult);
    if (!translations.length) return false;
    let selected = translations[0];
    const link = setBadgeLink(
      text,
      `lbk://games/${encodeURIComponent(selected.slug)}/${encodeURIComponent(selected.team)}`,
      `Відкрити переклад ${selected.team} у LBK Launcher`,
      async event => {
        if (!event.isTrusted) return;
        event.preventDefault();
        try {
          const opened = await chrome.runtime.sendMessage({ type: 'lbk-open', id: appId, ...selected });
          if (!opened?.success) throw new Error('LBK launch failed');
        } catch {
          link.textContent = `${text} ⚠`;
          badge.title = 'Не вдалося відкрити LBK. Оновіть локальний міст і перевірте встановлення лаунчера.';
          link.setAttribute('aria-label', badge.title);
        }
      }
    );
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
      select.addEventListener('change', () => {
        selected = translations[Number(select.value)];
        link.href = `lbk://games/${encodeURIComponent(selected.slug)}/${encodeURIComponent(selected.team)}`;
        badge.title = `Відкрити переклад ${selected.team} у LBK Launcher`;
        link.setAttribute('aria-label', badge.title);
      });
      container.appendChild(select);
    }
    return true;
  }

  const lbkLookup = settings.showLbk && languageCode === 'uk'
    ? chrome.runtime.sendMessage({ type: 'lbk-lookup', id: appId }).catch(() => null)
    : Promise.resolve(null);

  try {
    const steam = await chrome.runtime.sendMessage({ type: 'steam-languages', id: appId, language: languageCode }).catch(() => null);
    let lbkResult = null;
    if (settings.showLbk && languageCode === 'uk') {
      let lbkTimer;
      lbkResult = await Promise.race([
        lbkLookup,
        new Promise(resolve => { lbkTimer = setTimeout(() => resolve({ timedOut: true }), 3000); }),
      ]).finally(() => clearTimeout(lbkTimer));
    }

    if (steam?.official === true) {
      const audio = languageCode === 'ru' && typeof steam.fullAudio === 'boolean'
        ? steam.fullAudio ? ' (с озвучкой)' : ' (текст и/или субтитры, без полной озвучки)' : '';
      const text = `${slbText(languageCode, 'official')}: ${language.name}${audio}`;
      badge.dataset.status = 'official';
      if (!applyLbkTarget(text, lbkResult)) {
        badge.textContent = text;
        badge.title = text;
      }
      return;
    }

    if (validLbkTranslations(lbkResult).length) {
      badge.dataset.status = 'community';
      applyLbkTarget('Український переклад у LBK Launcher', lbkResult);
      return;
    }

    if (typeof steam?.official !== 'boolean') throw new Error('Languages unavailable');
    const name = steam.name;
    if (typeof name !== 'string' || !name.trim()) throw new Error('Game name unavailable');
    const kuli = languageCode === 'ru'
      ? await chrome.runtime.sendMessage({ type: 'trophy-lookup', id: appId, name }).then(x => x?.error ? x : { result: x?.url ? { status: 'community', url: x.url } : null })
      : settings.enableKuli && languageCode === 'uk'
        ? await chrome.runtime.sendMessage({ type: 'find-kuli', name })
        : { result: null };
    if (!kuli || kuli.error) throw new Error('Kuli unavailable');
    if (kuli.result) {
      const text = languageCode === 'ru'
        ? 'Перевод сообщества'
        : kuli.result.status === 'community' ? 'Переклад спільноти на Kuli' : 'Офіційна локалізація за даними Kuli';
      setBadgeLink(text, kuli.result.url, text);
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
