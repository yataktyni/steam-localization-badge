// Adapted from decky-lang-badge src/patches/StorePatch.ts, Badge.tsx, and LbkModal.tsx (GPL-3.0-only).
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
  const appId = location.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
  if (!appId) return;
  const settings = await chrome.storage.local.get({ showPages: true, enableKuli: true, showLbk: true, badgeType: 'full', targetLanguage: 'uk', trophyUnlocked: false });
  if (!consentActive || !settings.showPages) return;

  const languageCode = resolveLanguage(settings.targetLanguage === 'ru' && !settings.trophyUnlocked ? 'uk' : settings.targetLanguage, typeof navigator === 'undefined' ? '' : navigator.language);
  const language = SLB_LANGUAGES[languageCode];
  const container = document.querySelector('.apphub_AppName');
  if (!container) return;

  const STATUS_PATHS = {
    official: 'M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.248-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.248 16.379 6.248 22.628 0z',
    installed: 'M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.248-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.248 16.379 6.248 22.628 0z',
    community: 'M256 8C119.043 8 8 119.083 8 256c0 136.997 111.043 248 248 248s248-111.003 248-248C504 119.083 392.957 8 256 8zm0 110c23.196 0 42 18.804 42 42s-18.804 42-42 42-42-18.804-42-42 18.804-42 42-42zm56 254c0 6.627-5.373 12-12 12h-88c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h12v-64h-12c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h64c6.627 0 12 5.373 12 12v100h12c6.627 0 12 5.373 12 12v24z',
    none: 'M256 8C119.033 8 8 119.033 8 256s111.033 248 248 248 248-111.033 248-248S392.967 8 256 8zm84.426 312.441c4.7 4.7 4.7 12.312 0 17.012l-10.118 10.119c-4.7 4.7-12.312 4.7-17.012 0L256 289.426l-57.296 57.297c-4.7 4.7-12.312 4.7-17.012 0l-10.118-10.119c-4.7-4.7-4.7-12.312 0-17.012L228.872 256l-57.297-57.296c-4.7-4.7-4.7-12.312 0-17.012l10.118-10.119c4.7-4.7 12.312-4.7 17.012 0L256 222.574l57.296-57.297c4.7-4.7 12.312-4.7 17.012 0l10.118 10.119c4.7 4.7 4.7 12.312 0 17.012L283.128 256l57.298 57.441z',
  };

  function createStatusIcon(status) {
    const pathData = STATUS_PATHS[status];
    if (!pathData || typeof document.createElementNS !== 'function') return null;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'slb-badge-icon');
    svg.setAttribute('viewBox', '0 0 512 512');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    svg.appendChild(path);
    return svg;
  }

  function validLbkTranslations(result) {
    if (result?.catalog !== 'available' || !Array.isArray(result.translations)) return [];
    return result.translations.filter(item =>
      typeof item?.slug === 'string' && item.slug && typeof item?.team === 'string' && item.team);
  }

  let closeCurrentModal = () => {};
  function openLbkModal({ gameName, translations, kuliUrl, launcherInstalled }) {
    if (!consentActive) return;
    closeCurrentModal();
    document.getElementById?.('slb-extension-modal')?.remove?.();
    const overlay = document.createElement('div');
    overlay.id = 'slb-extension-modal';
    overlay.className = 'slb-modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    const closeModal = () => {
      overlay.remove?.();
      document.removeEventListener?.('keydown', onKeyDown);
      closeCurrentModal = () => {};
    };
    closeCurrentModal = closeModal;
    const onKeyDown = event => {
      if (event.key === 'Escape') closeModal();
    };
    overlay.addEventListener?.('click', event => {
      if (event.target === overlay) closeModal();
    });
    document.addEventListener?.('keydown', onKeyDown);

    const box = document.createElement('div');
    box.className = 'slb-modal';

    const header = document.createElement('div');
    header.className = 'slb-modal-header';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'slb-modal-title slb-modal-flag';
    titleWrap.dataset.flag = language.flag;
    const titleText = document.createElement('span');
    titleText.textContent = gameName || slbText(languageCode, 'lbk_modal_title');
    titleWrap.appendChild(titleText);
    header.appendChild(titleWrap);

    const closeTop = document.createElement('button');
    closeTop.type = 'button';
    closeTop.className = 'slb-modal-close-icon';
    closeTop.textContent = '✕';
    closeTop.setAttribute('aria-label', slbText(languageCode, 'close'));
    closeTop.addEventListener?.('click', closeModal);
    header.appendChild(closeTop);
    box.appendChild(header);

    const subtitle = document.createElement('div');
    subtitle.className = 'slb-modal-subtitle';
    subtitle.textContent = slbText(languageCode, 'lbk_available_translations');
    box.appendChild(subtitle);

    const feedback = document.createElement('div');
    feedback.className = 'slb-modal-feedback';
    feedback.setAttribute('role', 'status');

    const setupLink = document.createElement('a');
    setupLink.href = 'https://lbklauncher.com/setup';
    setupLink.target = '_blank';
    setupLink.rel = 'noopener noreferrer';
    setupLink.className = 'slb-modal-secondary';
    setupLink.textContent = 'LBK Launcher ↗';
    setupLink.style.display = launcherInstalled === false ? '' : 'none';
    if (launcherInstalled === false) feedback.textContent = slbText(languageCode, 'lbk_not_installed');
    box.appendChild(setupLink);

    for (const tr of translations) {
      const card = document.createElement('div');
      card.className = 'slb-modal-card';
      if (tr.installed) card.dataset.installed = 'true';

      const topRow = document.createElement('div');
      topRow.className = 'slb-modal-card-top';
      const nameWrap = document.createElement('div');
      nameWrap.textContent = tr.team || tr.name;
      if (tr.version) {
        const ver = document.createElement('span');
        ver.className = 'slb-modal-version';
        ver.textContent = `v${tr.version}`;
        nameWrap.appendChild(ver);
      }
      topRow.appendChild(nameWrap);
      if (tr.installed) {
        const tag = document.createElement('span');
        tag.className = 'slb-modal-installed-tag';
        if (tr.has_update) tag.dataset.update = 'true';
        tag.textContent = tr.has_update
          ? `⬆ ${slbText(languageCode, 'update')}${tr.installed_version && tr.version ? ` (v${tr.installed_version} → v${tr.version})` : ''}`
          : `✓ ${slbText(languageCode, 'installed')}`;
        topRow.appendChild(tag);
      }
      card.appendChild(topRow);

      const meta = document.createElement('div');
      meta.className = 'slb-modal-meta';
      const parts = [`${slbText(languageCode, 'lbk_text_progress')}: ${tr.translation_progress ?? 0}%`];
      if (tr.has_voice) {
        parts.push(`🎙 ${slbText(languageCode, 'lbk_voice')}${tr.voice_progress != null ? ` ${tr.voice_progress}%` : ''}`);
      }
      if (tr.has_achievements) parts.push(`🏆 ${slbText(languageCode, 'lbk_achievements')}`);
      if (tr.ai) parts.push(`AI (${tr.ai})`);
      meta.textContent = parts.join('  •  ');
      card.appendChild(meta);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slb-modal-primary';
      const idleLabel = slbText(languageCode, tr.installed ? 'lbk_manage_in_lbk' : 'lbk_install_in_lbk');
      btn.textContent = idleLabel;
      if (launcherInstalled === false) btn.disabled = true;
      btn.addEventListener?.('click', async () => {
        btn.disabled = true;
        btn.textContent = slbText(languageCode, 'lbk_launching');
        feedback.textContent = '';
        try {
          const opened = await consentMessage({ type: 'lbk-open', id: appId, slug: tr.slug, team: tr.team });
          if (opened?.success) {
            closeModal();
            return;
          }
          feedback.textContent = opened?.error === 'not_installed'
            ? slbText(languageCode, 'lbk_not_installed')
            : slbText(languageCode, 'lbk_launch_fail');
          if (opened?.error === 'not_installed') setupLink.style.display = '';
        } catch {
          feedback.textContent = slbText(languageCode, 'lbk_launch_fail');
        }
        btn.disabled = false;
        btn.textContent = idleLabel;
      });
      card.appendChild(btn);
      box.appendChild(card);
    }

    box.appendChild(feedback);

    const actions = document.createElement('div');
    actions.className = 'slb-modal-actions';
    if (kuliUrl) {
      const kuliLink = document.createElement('a');
      kuliLink.className = 'slb-modal-secondary';
      kuliLink.href = kuliUrl;
      kuliLink.target = '_blank';
      kuliLink.rel = 'noopener noreferrer';
      kuliLink.textContent = slbText(languageCode, 'open_kuli');
      actions.appendChild(kuliLink);
    }
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'slb-modal-secondary';
    closeBtn.textContent = slbText(languageCode, 'close');
    closeBtn.addEventListener?.('click', closeModal);
    actions.appendChild(closeBtn);
    box.appendChild(actions);

    const attribution = document.createElement('div');
    attribution.className = 'slb-modal-attribution';
    attribution.textContent = slbText(languageCode, 'lbk_modal_attribution');
    box.appendChild(attribution);

    overlay.appendChild(box);
    (document.body || document.documentElement)?.appendChild?.(overlay);
    return overlay;
  }

  if (!consentActive) return;
  const badge = document.createElement('span');
  consentCleanup = () => { badge.remove?.(); closeCurrentModal(); latestGameName = ''; latestLauncherInstalled = null; };
  badge.className = 'steam-localization-badge';
  badge.dataset.type = settings.badgeType;
  badge.dataset.flag = language.flag;
  badge.setAttribute('role', 'status');
  badge.textContent = slbText(languageCode, 'checking');
  container.appendChild(badge);

  function renderBadge({ status, labelText, tooltip, translations, externalUrl, remoteLbk }) {
    if (!consentActive) return;
    const hasLbk = translations.length > 0;
    const isInstalled = hasLbk && translations.some(tr => tr.installed);
    const hasUpdate = hasLbk && translations.some(tr => tr.has_update);
    const hasVoice = hasLbk && translations.some(tr => tr.has_voice);
    const lbkTag = hasLbk || remoteLbk
      ? [hasUpdate ? '⬆' : isInstalled && status === 'official' ? '✓' : '', hasVoice ? '🎙' : '', 'LBK'].filter(Boolean).join(' ')
      : '';

    badge.dataset.status = status;
    badge.title = [tooltip || labelText, remoteLbk?.details].filter(Boolean).join(' | ');
    badge.setAttribute('aria-label', badge.title);
    if (hasLbk && isInstalled) badge.dataset.lbkInstalled = 'true';
    else badge.removeAttribute?.('data-lbk-installed');

    const clickable = hasLbk || Boolean(externalUrl);
    if (clickable) badge.dataset.clickable = 'true';

    badge.textContent = '';
    const icon = createStatusIcon(status);
    if (icon) badge.appendChild?.(icon);

    if (typeof document.createElement === 'function' && badge.appendChild) {
      if (externalUrl && !hasLbk) {
        const link = document.createElement('a');
        link.className = settings.badgeType === 'icon' ? 'slb-badge-cover-link' : 'slb-badge-label';
        link.href = externalUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        if (settings.badgeType === 'full') link.textContent = labelText;
        link.setAttribute('aria-label', badge.title);
        badge.appendChild(link);
        badge.child = link;
      } else if (settings.badgeType === 'full' && labelText) {
        const label = document.createElement('span');
        label.className = 'slb-badge-label';
        label.textContent = labelText;
        badge.appendChild(label);
      }
      if (lbkTag) {
        const pill = document.createElement('span');
        pill.className = 'slb-lbk-pill';
        pill.textContent = lbkTag;
        badge.appendChild(pill);
      }
    }
    if (settings.badgeType === 'full' && !badge.textContent) {
      badge.textContent = [labelText, lbkTag].filter(Boolean).join('  ');
    }

    if (hasLbk) {
      badge.setAttribute('role', 'button');
      badge.setAttribute('tabindex', '0');
      const handleOpenModal = event => {
        if (!consentActive) return;
        if (event && event.isTrusted === false) return;
        event?.preventDefault?.();
        event?.stopPropagation?.();
        openLbkModal({
          gameName: latestGameName || container.textContent,
          translations,
          kuliUrl: externalUrl || null,
          launcherInstalled: latestLauncherInstalled,
        });
      };
      badge.addEventListener?.('click', handleOpenModal);
      badge.addEventListener?.('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') handleOpenModal(event);
      });
    }
  }

  let latestGameName = '';
  let latestLauncherInstalled = null;
  const lbkLookup = settings.showLbk && languageCode === 'uk'
    ? consentMessage({ type: 'lbk-lookup', id: appId }).catch(() => null)
    : Promise.resolve(null);

  try {
    const remotePromise = languageCode === 'uk' && (settings.enableKuli || settings.showLbk)
      ? consentMessage({ type: 'prystanok-lookup', id: appId }).catch(() => null) : Promise.resolve(null);
    const steam = await consentMessage({ type: 'steam-languages', id: appId, language: languageCode }).catch(() => null);
    const remote = await remotePromise;
    let lbkResult = null;
    if (settings.showLbk && languageCode === 'uk') {
      let lbkTimer;
      lbkResult = await Promise.race([
        lbkLookup,
        new Promise(resolve => { lbkTimer = setTimeout(() => resolve({ timedOut: true }), 3000); }),
      ]).finally(() => clearTimeout(lbkTimer));
    }

    if (!await hasConsent()) return;
    latestLauncherInstalled = lbkResult?.installed ?? null;
    const translations = validLbkTranslations(lbkResult);
    const lbkInstalled = Boolean(lbkResult?.installed_any || translations.some(tr => tr.installed));
    latestGameName = typeof steam?.name === 'string' ? steam.name : '';

    let comm = { result: null };
    if (languageCode === 'ru' && latestGameName.trim()) {
      const trophy = await consentMessage({ type: 'trophy-lookup', id: appId, name: latestGameName });
      if (!trophy || trophy.error) throw new Error('Trophy lookup unavailable');
      comm = { result: trophy.url ? { status: 'community', url: trophy.url } : null };
    } else if (languageCode === 'uk' && settings.enableKuli && (!steam?.official || translations.length > 0) && latestGameName.trim()) {
      const kuli = remote?.kuliUrl ? { result: { status: remote.kuliStatus, url: remote.kuliUrl } }
        : await consentMessage({ type: 'find-kuli', name: latestGameName });
      if (!kuli || kuli.error) {
        if (!steam?.official && !translations.length) throw new Error('Kuli unavailable');
      } else {
        comm = kuli;
      }
    }

    if (!await hasConsent()) return;
    if (steam?.official === true) {
      const audio = languageCode === 'ru' && typeof steam.fullAudio === 'boolean'
        ? steam.fullAudio ? ' (с озвучкой)' : ' (текст и/или субтитры, без полной озвучки)' : '';
      const labelText = `${slbText(languageCode, 'official')}${audio}`;
      renderBadge({
        status: 'official',
        labelText,
        tooltip: `${language.name}: ${labelText}`,
        translations,
        externalUrl: (!translations.length && settings.showLbk && remote?.lbkUrl) || comm.result?.url || null,
        remoteLbk: settings.showLbk && remote?.lbkUrl ? remote : null,
      });
      return;
    }

    if (lbkInstalled && translations.length) {
      const labelText = slbText(languageCode, 'installed');
      renderBadge({
        status: 'installed',
        labelText,
        tooltip: `${language.name}: ${labelText}`,
        translations,
        externalUrl: comm.result?.url || null,
      });
      return;
    }

    if (translations.length) {
      const labelText = slbText(languageCode, 'community');
      renderBadge({
        status: 'community',
        labelText,
        tooltip: `${language.name}: ${labelText}`,
        translations,
        externalUrl: comm.result?.url || null,
      });
      return;
    }

    if (settings.showLbk && remote?.lbkUrl) {
      const labelText = slbText(languageCode, 'community');
      renderBadge({ status: 'community', labelText, tooltip: `LBK: ${remote.details}`, translations: [], externalUrl: remote.lbkUrl, remoteLbk: remote });
      return;
    }

    if (typeof steam?.official !== 'boolean') throw new Error('Languages unavailable');
    if (typeof steam?.name !== 'string' || !steam.name.trim()) throw new Error('Game name unavailable');

    if (comm.result) {
      const labelText = comm.result.status === 'official' ? slbText(languageCode, 'official') : slbText(languageCode, 'community');
      renderBadge({
        status: comm.result.status,
        labelText,
        tooltip: `${language.name}: ${labelText}`,
        translations: [],
        externalUrl: comm.result.url || null,
      });
    } else {
      if (lbkResult?.timedOut) throw new Error('LBK lookup timed out');
      const labelText = slbText(languageCode, 'none');
      renderBadge({
        status: 'none',
        labelText,
        tooltip: `${language.name}: ${labelText}`,
        translations: [],
        externalUrl: null,
      });
    }
  } catch {
    if (!await hasConsent()) return;
    badge.textContent = slbText(languageCode, 'unavailable');
    badge.title = badge.textContent;
    badge.dataset.status = 'unavailable';
  }
})();
