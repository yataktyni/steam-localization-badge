const defaults = { showPages: true, showTiles: true, enableKuli: true, showLbk: true, tilePosition: 'top-right', badgeType: 'full', targetLanguage: 'uk', trophyUnlocked: false };
const status = document.getElementById('status');
const languageSelect = document.getElementById('targetLanguage');
const ukrainianSources = document.getElementById('ukrainianSources');
const communityResources = document.getElementById('communityResources');
const communityLinks = document.getElementById('communityLinks');
const promoStatus = document.getElementById('promoStatus');
const promoLocked = document.getElementById('promoLocked');
const promoActivated = document.getElementById('promoActivated');
const tabButtons = [...(document.querySelectorAll('[role="tab"]') || [])];
const tabPanels = {
  display: document.getElementById('panelDisplay'),
  steam: document.getElementById('panelSteam'),
  info: document.getElementById('panelInfo'),
};
function switchTab(name, focusBtn = false) {
  for (const btn of tabButtons) {
    const active = btn.dataset?.tab === name;
    btn.setAttribute?.('aria-selected', String(active));
    if (active && focusBtn) btn.focus?.();
  }
  for (const [key, panel] of Object.entries(tabPanels)) {
    if (panel) panel.hidden = key !== name;
  }
}
for (let i = 0; i < tabButtons.length; i++) {
  const btn = tabButtons[i];
  btn.addEventListener?.('click', () => switchTab(btn.dataset?.tab));
  btn.addEventListener?.('keydown', event => {
    if (event.key === 'ArrowRight') switchTab(tabButtons[(i + 1) % tabButtons.length].dataset?.tab, true);
    else if (event.key === 'ArrowLeft') switchTab(tabButtons[(i - 1 + tabButtons.length) % tabButtons.length].dataset?.tab, true);
  });
}
document.getElementById('openSteamSetup')?.addEventListener('click', event => {
  event?.preventDefault?.();
  switchTab('steam');
  const setupEl = document.getElementById('steam-setup');
  const bridgeEl = document.getElementById('bridge-setup');
  if (setupEl) setupEl.open = true;
  if (bridgeEl) bridgeEl.open = true;
});
let trophyUnlocked = false;
const englishCopy = {
  tabDisplay: 'Display', tabSteam: 'Steam Client & LBK', tabInfo: 'Info & Support',
  welcomeTitle: 'Steam Client Options', welcomeBrowser: 'Open Steam in browser ↗', steamSetupTitle: 'Desktop Steam & Steam Deck',
  steamSetupFirst: 'Full Steam client (Millennium): covers Library, covers, Store, Community, LBK modal, and achievements without Extendium or the native bridge. Extract the plugin into Steam\\millennium\\plugins\\steam-localization-badge and enable it in Millennium.',
  steamSetupMillenniumGuide: 'Millennium guide ↗', steamSetupMillenniumDownload: 'Download release ↗',
  steamSetupSecond: 'Vanilla Steam client (without Millennium): open chrome://extensions/ or Chrome Web Store inside Steam built-in browser and install this extension (works on Store and Community pages; Steam Library requires Millennium).',
  steamSetupGuide: 'GitHub guide ↗', steamSetupDownload: 'Download ZIP ↗', welcomeDeck: 'On Steam Deck? Install Decky plugin ↗',
  heroTitle: 'Steam Localization Badge', heroIntro: 'Localization badges for Steam Store and Steam Community.',
  display: 'Display', pagesHelp: 'Status next to game title', tilesHelp: 'Badges on visible covers',
  sources: 'Translation sources', kuliHelp: 'Community translations',
  lbkHelp: 'Optional local bridge for LBK catalog checks and 1-click launch', openBridgeGuide: 'Configure local LBK bridge or Steam client',
  setupTitle: 'Optional local LBK bridge (for browser & vanilla Steam without Millennium)',
  bridgeWhy: 'Only needed if you run this extension outside Millennium and want local lbk.db or Workshop status and 1-click LBK Launcher launch from Steam Store pages.',
  supportTitle: 'Support the project', supportHelp: 'Voluntary support for developing this extension and the Steam Deck plugin.',
  trophyHelp: 'Free promo code unlocks an additional trophy language for this browser profile.',
  promoContact: 'Request a promo code on X',
  checkAgain: 'Check again',
  setupPython: 'Install Python 3 (with the py launcher on Windows, or python3 with sqlite3 on macOS/Linux) and LBK Launcher.',
  pythonLink: 'Download Python ↗', downloadBridge: 'Download the bridge package', extractBridge: 'and extract the ZIP, for example in Downloads.',
  setupCommand: 'Copy the ID below, open the extracted folder: on Windows run Install-LBK-Bridge.cmd, on macOS or Linux run sh install.sh in a terminal, paste the ID and press Enter.',
  setupRefresh: 'After success, return to Display and select Check again.',
  setupExample: 'Example: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) or sh ./install.sh (macOS / Linux).',
  extensionIdLabel: 'This extension ID:', copySetup: 'Copy ID',
  bridgeHelp: 'Registered per Windows, macOS or Linux user; reads the local LBK database only, with no background autostart.',
  downloadLbk: 'Download LBK Launcher ↗', cryptoSupport: 'Support with cryptocurrency ↗', extensionSource: 'Extension source ↗', deckySource: 'Steam Deck version ↗',
  about: 'About', aboutHelp: 'Author: Yataktyni (GPL-3.0). Not affiliated with Steam, Kuli or LBK Launcher.',
};
const trophyCopy = {
  tabDisplay: 'Отображение', tabSteam: 'Клиент Steam и LBK', tabInfo: 'Инфо и поддержка',
  welcomeTitle: 'Варианты работы в Steam', welcomeBrowser: 'Открыть Steam в браузере ↗', steamSetupTitle: 'Клиент Steam на ПК и Steam Deck',
  steamSetupFirst: 'Полный клиент Steam (Millennium): покрывает Библиотеку, обложки, Магазин, Сообщество, модалку LBK и достижения без Extendium и моста. Распакуйте плагин в Steam\\millennium\\plugins\\steam-localization-badge и включите в Millennium.',
  steamSetupMillenniumGuide: 'Инструкция Millennium ↗', steamSetupMillenniumDownload: 'Скачать релиз ↗',
  steamSetupSecond: 'Ванильный клиент Steam (без Millennium): откройте chrome://extensions/ или Chrome Web Store во встроенном браузере Steam и установите это расширение (работает в Магазине и Сообществе; Библиотека требует Millennium).',
  steamSetupGuide: 'Инструкция на GitHub ↗', steamSetupDownload: 'Скачать архив ↗', welcomeDeck: 'Для Steam Deck установите плагин Decky ↗',
  heroTitle: 'Steam Localization Badge', heroIntro: 'Значки локализации для Steam Store и Steam Community.',
  display: 'Отображение', pagesHelp: 'Статус рядом с названием игры', tilesHelp: 'Значки на видимых обложках',
  sources: 'Источники переводов', kuliHelp: 'Переводы сообщества',
  lbkHelp: 'Опциональный локальный мост для проверки каталога LBK и запуска в один клик', openBridgeGuide: 'Настроить локальный мост или клиент Steam',
  setupTitle: 'Опциональный локальный мост LBK (только для браузера и ванильного Steam без Millennium)',
  bridgeWhy: 'Мост нужен только если вы используете это расширение без Millennium и хотите видеть локальные переводы lbk.db/Workshop и запускать LBK Launcher прямо из магазина Steam.',
  supportTitle: 'Поддержать проект', supportHelp: 'Добровольная поддержка развития расширения и версии для Steam Deck.',
  trophyHelp: 'Бесплатный промокод открывает дополнительный трофейный язык для этого профиля расширения.',
  promoContact: 'Запросить промокод в X',
  about: 'О проекте', aboutHelp: 'Автор: Yataktyni (GPL-3.0). Не связано со Steam, Kuli или LBK Launcher.',
  checkAgain: 'Проверить снова',
  setupPython: 'Установите Python 3 (на Windows с компонентом py, на macOS или Linux пакет python3 с sqlite3) и LBK Launcher.',
  pythonLink: 'Скачать Python ↗', downloadBridge: 'Скачать пакет моста', extractBridge: 'и распакуйте ZIP, например в папку Загрузки.',
  setupCommand: 'Скопируйте ID ниже, откройте распакованную папку: на Windows запустите Install-LBK-Bridge.cmd, на macOS или Linux выполните в терминале sh install.sh, вставьте ID и нажмите Enter.',
  setupRefresh: 'После успеха вернитесь на вкладку «Отображение» и нажмите «Проверить снова».',
  setupExample: 'Например: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) или sh ./install.sh (macOS / Linux).',
  extensionIdLabel: 'ID этого расширения:', copySetup: 'Скопировать ID',
  bridgeHelp: 'Мост регистрируется для текущего пользователя Windows, macOS или Linux и только читает локальную базу LBK без фонового автозапуска.',
  downloadLbk: 'Скачать LBK Launcher ↗', cryptoSupport: 'Поддержать криптовалютой ↗', extensionSource: 'Код расширения ↗', deckySource: 'Версия для Steam Deck ↗',
};
const messages = {
  uk: { checking: 'Перевіряємо...', invalid: 'Невірний формат промокоду.', success: 'Трофейну мову розблоковано.', failure: 'Не вдалося перевірити промокод. Спробуйте ще раз.', saved: 'Збережено. Оновіть сторінку Steam, щоб застосувати зміни.', saveError: 'Не вдалося зберегти налаштування.', loadError: 'Не вдалося завантажити налаштування.', copied: ' Скопійовано.', manual: ' Скопіюйте вручну:', bridgeChecking: 'Перевіряємо локальний міст...', bridgeMissing: 'Міст не підключений.', bridgeNoApp: 'Міст підключений. Протокол LBK не зареєстрований: перевірте встановлення лаунчера.', bridgeOk: 'Міст і локальний каталог LBK доступні.', bridgeUnknown: 'Міст підключений, але стан лаунчера визначити не вдалося.', bridgeNoCatalog: 'Міст підключений, але каталог LBK недоступний.' },
  en: { checking: 'Checking...', invalid: 'Invalid promo code format.', success: 'Trophy language unlocked.', failure: 'Could not verify the promo code. Try again.', saved: 'Saved. Refresh the Steam page to apply changes.', saveError: 'Could not save settings.', loadError: 'Could not load settings.', copied: ' Copied.', manual: ' Copy manually:', bridgeChecking: 'Checking the local bridge...', bridgeMissing: 'Bridge is not connected.', bridgeNoApp: 'Bridge connected. The LBK protocol is not registered; check the launcher installation.', bridgeOk: 'Bridge and local LBK catalog are available.', bridgeUnknown: 'Bridge connected, but launcher status is unknown.', bridgeNoCatalog: 'Bridge connected, but the LBK catalog is unavailable.' },
  ru: { checking: 'Проверяем...', invalid: 'Неверный формат промокода.', success: 'Трофейный язык разблокирован.', failure: 'Не удалось проверить промокод. Попробуйте еще раз.', saved: 'Сохранено. Обновите страницу Steam, чтобы применить изменения.', saveError: 'Не удалось сохранить настройки.', loadError: 'Не удалось загрузить настройки.', copied: ' Скопировано.', manual: ' Скопируйте вручную:', bridgeChecking: 'Проверяем локальный мост...', bridgeMissing: 'Мост не подключен.', bridgeNoApp: 'Мост подключен. Протокол LBK не зарегистрирован: проверьте установку лаунчера.', bridgeOk: 'Мост и локальный каталог LBK доступны.', bridgeUnknown: 'Мост подключен, но состояние лаунчера определить не удалось.', bridgeNoCatalog: 'Мост подключен, но каталог LBK недоступен.' },
};
let currentLang = 'uk';
const msg = key => (messages[currentLang] || messages.en)[key];
const ukrainianCopy = {};
for (const element of document.querySelectorAll('[data-copy]')) ukrainianCopy[element.dataset.copy] = element.textContent;
function translateOptions(code) {
  const lang = resolveLanguage(code, navigator.language);
  currentLang = lang;
  ukrainianSources.hidden = lang !== 'uk';
  const links = SLB_COMMUNITY_LINKS[lang] || [];
  communityResources.hidden = links.length === 0;
  communityLinks.textContent = '';
  for (const [label, url] of links) {
    const link = document.createElement('a');
    link.className = 'inline-link';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = `${label} ↗`;
    communityLinks.appendChild(link);
  }
  for (const element of document.querySelectorAll('[data-i18n]')) element.textContent = slbText(lang, element.dataset.i18n);
  for (const element of document.querySelectorAll('[data-copy]')) element.textContent = (lang === 'uk' ? ukrainianCopy : lang === 'ru' ? trophyCopy : englishCopy)[element.dataset.copy];
  if (languageSelect.options?.[0]) languageSelect.options[0].textContent = slbText(lang, 'target_language_auto');
  document.documentElement.lang = lang;
}
document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`;
document.getElementById('extensionId').textContent = chrome.runtime.id;

function addLanguages(unlocked) {
  languageSelect.textContent = '';
  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = slbText(currentLang, 'target_language_auto');
  languageSelect.appendChild(auto);
  for (const [code, language] of Object.entries(SLB_LANGUAGES)) {
    if (code === 'ru' && !unlocked) continue;
    const option = document.createElement('option');
    option.value = code;
    option.textContent = language.name;
    languageSelect.appendChild(option);
  }
}

async function checkBridge() {
  const output = document.getElementById('bridgeStatus');
  output.textContent = msg('bridgeChecking');
  try {
    const result = await chrome.runtime.sendMessage({ type: 'lbk-lookup', id: '730' });
    output.textContent = result?.error ? msg('bridgeMissing') : result?.installed === false
      ? msg('bridgeNoApp')
      : result?.installed === true && result.catalog === 'available'
        ? msg('bridgeOk') : result?.catalog === 'available'
          ? msg('bridgeUnknown') : msg('bridgeNoCatalog');
  } catch { output.textContent = msg('bridgeMissing'); }
}

document.getElementById('checkBridge').addEventListener('click', checkBridge);
document.getElementById('copySetup').addEventListener('click', async () => {
  const output = document.getElementById('copyStatus');
  const id = chrome.runtime.id;
  try { await navigator.clipboard.writeText(id); output.textContent = msg('copied'); }
  catch { output.textContent = `${msg('manual')} ${id}`; }
});

function withTimeout(promise, delay = 10000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Timed out')), delay); }),
  ]).finally(() => clearTimeout(timer));
}

async function redeemTrophy(code, claim) {
  try {
    const result = await withTimeout(chrome.runtime.sendMessage({ type: 'redeem-trophy', code, claim }));
    if (result && typeof result.activated === 'boolean') return result;
  } catch { /* Some extension hosts do not respond to background messages. */ }
  const response = await withTimeout(fetch('https://decky-promo.hungryrabbitjam.workers.dev/redeem', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, claim }),
  }));
  return { activated: response.ok && (await withTimeout(response.json())).activated === true };
}

document.getElementById('promoForm').addEventListener('submit', async event => {
  event.preventDefault();
  const input = document.getElementById('promoCode');
  const button = document.getElementById('promoSubmit');
  const code = input.value.trim();
  if (!/^[A-Za-z0-9_-]{32}$/.test(code)) { promoStatus.textContent = msg('invalid'); return; }
  button.disabled = true;
  promoStatus.textContent = msg('checking');
  try {
    let { trophyClaim } = await withTimeout(chrome.storage.local.get({ trophyClaim: '' }));
    if (!trophyClaim) {
      trophyClaim = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_');
      await withTimeout(chrome.storage.local.set({ trophyClaim }));
    }
    const result = await redeemTrophy(code, trophyClaim);
    if (!result?.activated) throw new Error('Activation failed');
    await withTimeout(chrome.storage.local.set({ trophyUnlocked: true }));
    const selected = languageSelect.value;
    addLanguages(true);
    languageSelect.value = selected;
    input.value = '';
    trophyUnlocked = true;
    promoLocked.hidden = true;
    promoActivated.hidden = false;
    promoStatus.textContent = '';
  } catch { promoStatus.textContent = msg('failure'); }
  finally { button.disabled = false; }
});

(async () => {
  try {
    const settings = await chrome.storage.local.get(defaults);
    if (typeof location !== 'undefined' && (location.hash === '#steam-setup' || location.hash === '#bridge-setup')) {
      switchTab('steam');
      const targetEl = document.getElementById(location.hash.slice(1));
      if (targetEl) targetEl.open = true;
    }
    trophyUnlocked = settings.trophyUnlocked;
    promoLocked.hidden = trophyUnlocked;
    promoActivated.hidden = !trophyUnlocked;
    promoStatus.textContent = '';
    addLanguages(trophyUnlocked);
    translateOptions(settings.targetLanguage === 'ru' && !settings.trophyUnlocked ? 'uk' : settings.targetLanguage);
    for (const [key, value] of Object.entries(settings)) {
      if (key === 'trophyUnlocked') continue;
      const input = document.getElementById(key);
      if (input.type === 'checkbox') input.checked = value;
      else input.value = key === 'targetLanguage' && value === 'ru' && !settings.trophyUnlocked ? 'uk' : value;
      input.addEventListener('change', async () => {
        try {
          await chrome.storage.local.set({ [key]: input.type === 'checkbox' ? input.checked : input.value });
          if (key === 'targetLanguage') {
            translateOptions(input.value);
            if (currentLang === 'uk') void checkBridge();
          }
          status.textContent = msg('saved');
        } catch { status.textContent = msg('saveError'); }
      });
    }
    if (currentLang === 'uk') await checkBridge();
  } catch { status.textContent = msg('loadError'); }
})();
