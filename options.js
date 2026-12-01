const defaults = { showPages: true, showTiles: true, enableKuli: true, showLbk: true, tilePosition: 'top-right', badgeType: 'full', targetLanguage: 'uk', trophyUnlocked: false };
const status = document.getElementById('status');
const languageSelect = document.getElementById('targetLanguage');
const ukrainianSources = document.getElementById('ukrainianSources');
const communityResources = document.getElementById('communityResources');
const communityLinks = document.getElementById('communityLinks');
const promoStatus = document.getElementById('promoStatus');
const promoLocked = document.getElementById('promoLocked');
const promoActivated = document.getElementById('promoActivated');
let trophyUnlocked = false;
const englishCopy = {
  heroTitle: 'Games in your language', heroIntro: 'Configure localization badges for Steam Store and Steam Community.',
  display: 'Display', pagesHelp: 'Show the status next to the game title', tilesHelp: 'Show badges on visible covers',
  sources: 'Translation sources', sourcesHelp: 'Kuli and LBK are checked for Ukrainian.', kuliHelp: 'Find community translations',
  lbkHelp: 'Show the link and check the local catalog', setupTitle: 'Set up LBK on Windows',
  supportTitle: 'Enjoying the extension?', supportHelp: 'Your support helps develop this project and its Steam Deck version.',
  trophyHelp: 'Unlock a special trophy language with a promo code. A single-use code is tied to this extension profile.',
  promoContact: 'For a promo code, contact on X',
  refreshHelp: 'Refresh the Steam page to apply changes.', checkAgain: 'Check again',
  setupPython: 'Install Python 3 with the py launcher if needed.', downloadBridge: 'Download the bridge package', extractBridge: 'and extract the ZIP.',
  setupCommand: 'Copy the command below, run it in PowerShell and enter the extracted folder path.', setupRefresh: 'Reload the extension and game page.',
  copySetup: 'Copy PowerShell command', bridgeHelp: 'The bridge is registered for the current Windows user and reads the local LBK database. Extensions cannot run programs automatically.',
  downloadLbk: 'Download LBK Launcher ↗', cryptoSupport: 'Support with cryptocurrency ↗', extensionSource: 'Extension source ↗', deckySource: 'Steam Deck version ↗', supportEyebrow: 'SUPPORT THE PROJECT',
  about: 'About', aboutHelp: 'Open-source extension by Yataktyni. Not affiliated with Steam, Kuli or LBK Launcher.',
};
const trophyCopy = {
  heroTitle: 'Игры на вашем языке', heroIntro: 'Настройте значки локализации для Steam Store и Steam Community.',
  display: 'Отображение', pagesHelp: 'Показывать статус рядом с названием игры', tilesHelp: 'Значки на видимых обложках',
  sources: 'Источники переводов', sourcesHelp: 'Kuli и LBK проверяются для украинского языка.', kuliHelp: 'Искать переводы сообщества',
  lbkHelp: 'Показывать ссылку и проверять локальный каталог', setupTitle: 'Настроить LBK в Windows',
  supportTitle: 'Нравится расширение?', supportHelp: 'Поддержка помогает развивать проект и его версию для Steam Deck.',
  trophyHelp: 'Откройте особый трофейный язык с помощью промокода. Одноразовый код привязывается к этому профилю расширения.', promoContact: 'Чтобы получить промокод, напишите в X',
  about: 'О проекте', aboutHelp: 'Автор расширения с открытым кодом: Yataktyni. Проект не связан со Steam, Kuli или LBK Launcher.',
  refreshHelp: 'Обновите страницу Steam, чтобы применить изменения.', checkAgain: 'Проверить снова',
  setupPython: 'Установите Python 3 с компонентом py, если он еще не установлен.', downloadBridge: 'Скачать пакет моста', extractBridge: 'и распакуйте ZIP в удобную папку.',
  setupCommand: 'Скопируйте команду ниже, запустите ее в PowerShell и укажите путь к распакованной папке.', setupRefresh: 'Обновите расширение и страницу игры.',
  copySetup: 'Скопировать команду PowerShell', bridgeHelp: 'Мост регистрируется для текущего пользователя Windows и читает локальную базу LBK. Расширение не может запускать программы автоматически.',
  downloadLbk: 'Скачать LBK Launcher ↗', cryptoSupport: 'Поддержать криптовалютой ↗', extensionSource: 'Код расширения ↗', deckySource: 'Версия для Steam Deck ↗', supportEyebrow: 'ПОДДЕРЖАТЬ ПРОЕКТ',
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
  const command = `powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path (Read-Host 'LBK setup folder') 'install.ps1') -ExtensionId ${chrome.runtime.id}`;
  try { await navigator.clipboard.writeText(command); output.textContent = msg('copied'); }
  catch { output.textContent = `${msg('manual')} ${command}`; }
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
