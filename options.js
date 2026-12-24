const defaults = { dataConsentVersion: 0, showPages: true, showTiles: true, enableKuli: true, showLbk: true, tilePosition: 'top-right', badgeType: 'full', targetLanguage: 'uk', trophyUnlocked: false };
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
const copyByLang = {
  uk: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Бейджі локалізації для Steam Store та Steam Community.',
    tabDisplay: 'Відображення', tabSteam: 'Клієнт Steam і LBK', tabInfo: 'Інфо та підтримка',
    display: 'Відображення', pagesHelp: 'Статус біля назви гри', tilesHelp: 'Бейджі на видимих обкладинках',
    sources: 'Джерела перекладів', kuliHelp: 'Переклади спільноти',
    lbkHelp: 'Опційний локальний міст для перевірки каталогу LBK і запуску в один клік',
    lbkInstallInfo: 'Спочатку встановіть LBK Launcher на ПК і відкрийте його один раз для синхронізації, потім підключіть локальний міст.',
    checkAgain: 'Перевірити знову', openBridgeGuide: 'Налаштувати локальний міст або клієнт Steam',
    welcomeTitle: 'Варіанти роботи в Steam', welcomeBrowser: 'Відкрити Steam у браузері ↗',
    downloadLbk: 'Завантажити LBK Launcher ↗', steamSetupTitle: 'Клієнт Steam на ПК та Steam Deck',
    steamSetupFirst: 'Повний клієнт Steam (Millennium): покриває Бібліотеку, обкладинки, Магазин, Спільноту, модалку LBK і досягнення без Extendium і без моста. Розпакуйте архів плагіна в Steam\\millennium\\plugins\\steam-localization-badge й увімкніть у Millennium.',
    steamSetupMillenniumGuide: 'Інструкція Millennium ↗', steamSetupMillenniumDownload: 'Завантажити реліз ↗',
    steamSetupSecond: 'Ванільний клієнт Steam (без Millennium): відкрийте chrome://extensions/ або сторінку Chrome Web Store у внутрішньому браузері Steam та встановіть це розширення (працює на сторінках Магазину та Спільноти; Бібліотека доступна лише через Millennium).',
    steamSetupGuide: 'Інструкція на GitHub ↗', steamSetupDownload: 'Завантажити архів ↗',
    welcomeDeck: 'Для Steam Deck встановіть Decky-плагін ↗',
    setupTitle: 'Опційний локальний міст LBK (лише для браузера та ванільного Steam без Millennium)',
    bridgeWhy: 'Міст потрібний лише якщо ви користуєтеся цим розширенням без Millennium і хочете бачити встановлені в lbk.db або Workshop переклади та запускати LBK Launcher прямо зі сторінок крамниці Steam.',
    setupPython: 'Встановіть Python 3 (на Windows із компонентом py, на macOS або Linux пакет python3 із sqlite3) та LBK Launcher.',
    pythonLink: 'Завантажити Python ↗', downloadBridge: 'Завантажте набір мосту',
    extractBridge: 'і розпакуйте ZIP, наприклад у папку Завантаження.',
    setupCommand: 'Скопіюйте ID нижче, відкрийте розпаковану папку: на Windows запустіть Install-LBK-Bridge.cmd, на macOS або Linux виконайте в терміналі sh install.sh, вставте ID та натисніть Enter.',
    setupRefresh: 'Після повідомлення про успіх поверніться на вкладку «Відображення» й натисніть «Перевірити знову».',
    setupExample: 'Наприклад: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) або sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID цього розширення:', copySetup: 'Скопіювати ID',
    bridgeHelp: 'Міст реєструється для поточного користувача Windows, macOS або Linux і лише читає локальну базу LBK без фонового автозапуску.',
    supportTitle: 'Підтримати проєкт', supportHelp: 'Добровільна підтримка розвитку розширення та версії для Steam Deck.',
    cryptoSupport: 'Підтримати криптовалютою ↗', about: 'Про проєкт',
    aboutHelp: 'Автор: Yataktyni (GPL-3.0). Не афілійовано зі Steam, Kuli або LBK Launcher.',
    extensionSource: 'Код розширення ↗', deckySource: 'Версія для Steam Deck ↗',
    trophyHelp: 'Безкоштовний промокод відкриває додаткову трофейну мову для цього профілю розширення.',
    promoContact: 'Запитати промокод у X',
  },
  en: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Localization badges for Steam Store and Steam Community.',
    tabDisplay: 'Display', tabSteam: 'Steam Client & LBK', tabInfo: 'Info & Support',
    display: 'Display', pagesHelp: 'Status next to game title', tilesHelp: 'Badges on visible covers',
    sources: 'Translation sources', kuliHelp: 'Community translations',
    lbkHelp: 'Optional local bridge for LBK catalog checks and 1-click launch',
    lbkInstallInfo: 'Install LBK Launcher on your PC first and open it once to sync, then connect the local bridge.',
    checkAgain: 'Check again', openBridgeGuide: 'Configure local LBK bridge or Steam client',
    welcomeTitle: 'Steam Client Options', welcomeBrowser: 'Open Steam in browser ↗',
    downloadLbk: 'Download LBK Launcher ↗', steamSetupTitle: 'Desktop Steam & Steam Deck',
    steamSetupFirst: 'Full Steam client (Millennium): covers Library, covers, Store, Community, LBK modal, and achievements without Extendium or the native bridge. Extract the plugin into Steam\\millennium\\plugins\\steam-localization-badge and enable it in Millennium.',
    steamSetupMillenniumGuide: 'Millennium guide ↗', steamSetupMillenniumDownload: 'Download release ↗',
    steamSetupSecond: 'Vanilla Steam client (without Millennium): open chrome://extensions/ or Chrome Web Store inside Steam built-in browser and install this extension (works on Store and Community pages; Steam Library requires Millennium).',
    steamSetupGuide: 'GitHub guide ↗', steamSetupDownload: 'Download ZIP ↗',
    welcomeDeck: 'On Steam Deck? Install Decky plugin ↗',
    setupTitle: 'Optional local LBK bridge (for browser & vanilla Steam without Millennium)',
    bridgeWhy: 'Only needed if you run this extension outside Millennium and want local lbk.db or Workshop status and 1-click LBK Launcher launch from Steam Store pages.',
    setupPython: 'Install Python 3 (with the py launcher on Windows, or python3 with sqlite3 on macOS/Linux) and LBK Launcher.',
    pythonLink: 'Download Python ↗', downloadBridge: 'Download the bridge package',
    extractBridge: 'and extract the ZIP, for example in Downloads.',
    setupCommand: 'Copy the ID below, open the extracted folder: on Windows run Install-LBK-Bridge.cmd, on macOS or Linux run sh install.sh in a terminal, paste the ID and press Enter.',
    setupRefresh: 'After success, return to Display and select Check again.',
    setupExample: 'Example: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) or sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'This extension ID:', copySetup: 'Copy ID',
    bridgeHelp: 'Registered per Windows, macOS or Linux user; reads the local LBK database only, with no background autostart.',
    supportTitle: 'Support the project', supportHelp: 'Voluntary support for developing this extension and the Steam Deck plugin.',
    cryptoSupport: 'Support with cryptocurrency ↗', about: 'About',
    aboutHelp: 'Author: Yataktyni (GPL-3.0). Not affiliated with Steam, Kuli or LBK Launcher.',
    extensionSource: 'Extension source ↗', deckySource: 'Steam Deck version ↗',
    trophyHelp: 'Free promo code unlocks an additional trophy language for this browser profile.',
    promoContact: 'Request a promo code on X',
  },
  ru: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Значки локализации для Steam Store и Steam Community.',
    tabDisplay: 'Отображение', tabSteam: 'Клиент Steam и LBK', tabInfo: 'Инфо и поддержка',
    display: 'Отображение', pagesHelp: 'Статус рядом с названием игры', tilesHelp: 'Значки на видимых обложках',
    sources: 'Источники переводов', kuliHelp: 'Переводы сообщества',
    lbkHelp: 'Опциональный локальный мост для проверки каталога LBK и запуска в один клик',
    lbkInstallInfo: 'Сначала установите LBK Launcher на ПК и откройте его один раз для синхронизации, затем подключите локальный мост.',
    checkAgain: 'Проверить снова', openBridgeGuide: 'Настроить локальный мост или клиент Steam',
    welcomeTitle: 'Варианты работы в Steam', welcomeBrowser: 'Открыть Steam в браузере ↗',
    downloadLbk: 'Скачать LBK Launcher ↗', steamSetupTitle: 'Клиент Steam на ПК и Steam Deck',
    steamSetupFirst: 'Полный клиент Steam (Millennium): покрывает Библиотеку, обложки, Магазин, Сообщество, модалку LBK и достижения без Extendium и моста. Распакуйте плагин в Steam\\millennium\\plugins\\steam-localization-badge и включите в Millennium.',
    steamSetupMillenniumGuide: 'Инструкция Millennium ↗', steamSetupMillenniumDownload: 'Скачать релиз ↗',
    steamSetupSecond: 'Ванильный клиент Steam (без Millennium): откройте chrome://extensions/ или Chrome Web Store во встроенном браузере Steam и установите это расширение (работает в Магазине и Сообществе; Библиотека требует Millennium).',
    steamSetupGuide: 'Инструкция на GitHub ↗', steamSetupDownload: 'Скачать архив ↗',
    welcomeDeck: 'Для Steam Deck установите плагин Decky ↗',
    setupTitle: 'Опциональный локальный мост LBK (только для браузера и ванильного Steam без Millennium)',
    bridgeWhy: 'Мост нужен только если вы используете это расширение без Millennium и хотите видеть локальные переводы lbk.db/Workshop и запускать LBK Launcher прямо из магазина Steam.',
    setupPython: 'Установите Python 3 (на Windows с компонентом py, на macOS или Linux пакет python3 с sqlite3) и LBK Launcher.',
    pythonLink: 'Скачать Python ↗', downloadBridge: 'Скачать пакет моста',
    extractBridge: 'и распакуйте ZIP, например в папку Загрузки.',
    setupCommand: 'Скопируйте ID ниже, откройте распакованную папку: на Windows запустите Install-LBK-Bridge.cmd, на macOS или Linux выполните в терминале sh install.sh, вставьте ID и нажмите Enter.',
    setupRefresh: 'После успеха вернитесь на вкладку «Отображение» и нажмите «Проверить снова».',
    setupExample: 'Например: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) или sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID этого расширения:', copySetup: 'Скопировать ID',
    bridgeHelp: 'Мост регистрируется для текущего пользователя Windows, macOS или Linux и только читает локальную базу LBK без фонового автозапуска.',
    supportTitle: 'Поддержать проект', supportHelp: 'Добровольная поддержка развития расширения и версии для Steam Deck.',
    cryptoSupport: 'Поддержать криптовалютой ↗', about: 'О проекте',
    aboutHelp: 'Автор: Yataktyni (GPL-3.0). Не связано со Steam, Kuli или LBK Launcher.',
    extensionSource: 'Код расширения ↗', deckySource: 'Версия для Steam Deck ↗',
    trophyHelp: 'Бесплатный промокод открывает дополнительный трофейный язык для этого профиля расширения.',
    promoContact: 'Запросить промокод в X',
  },
  pl: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Odznaki lokalizacji dla Steam Store i Steam Community.',
    tabDisplay: 'Wyświetlanie', tabSteam: 'Klient Steam i LBK', tabInfo: 'Informacje i wsparcie',
    display: 'Wyświetlanie', pagesHelp: 'Status obok tytułu gry', tilesHelp: 'Odznaki na widocznych okładkach',
    sources: 'Źródła tłumaczeń', kuliHelp: 'Tłumaczenia społeczności',
    lbkHelp: 'Opcjonalny mostek lokalny do sprawdzania katalogu LBK i uruchamiania jednym kliknięciem',
    lbkInstallInfo: 'Najpierw zainstaluj LBK Launcher na PC i uruchom go raz w celu synchronizacji, a następnie połącz lokalny mostek.',
    checkAgain: 'Sprawdź ponownie', openBridgeGuide: 'Skonfiguruj lokalny mostek lub klienta Steam',
    welcomeTitle: 'Opcje klienta Steam', welcomeBrowser: 'Otwórz Steam w przeglądarce ↗',
    downloadLbk: 'Pobierz LBK Launcher ↗', steamSetupTitle: 'Klient Steam na PC i Steam Deck',
    steamSetupFirst: 'Pełny klient Steam (Millennium): obejmuje Bibliotekę, okładki, Sklep, Społeczność, okno LBK i osiągnięcia bez Extendium i mostka. Rozpakuj wtyczkę do Steam\\millennium\\plugins\\steam-localization-badge i włącz w Millennium.',
    steamSetupMillenniumGuide: 'Poradnik Millennium ↗', steamSetupMillenniumDownload: 'Pobierz wydanie ↗',
    steamSetupSecond: 'Standardowy klient Steam (bez Millennium): otwórz chrome://extensions/ lub Chrome Web Store we wbudowanej przeglądarce Steam i zainstaluj to rozszerzenie (działa w Sklepie i Społeczności; Biblioteka wymaga Millennium).',
    steamSetupGuide: 'Poradnik na GitHub ↗', steamSetupDownload: 'Pobierz ZIP ↗',
    welcomeDeck: 'Na Steam Deck? Zainstaluj wtyczkę Decky ↗',
    setupTitle: 'Opcjonalny lokalny mostek LBK (tylko dla przeglądarki i standardowego Steam bez Millennium)',
    bridgeWhy: 'Potrzebny tylko poza Millennium, jeśli chcesz widzieć status lbk.db lub Workshop i uruchamiać LBK Launcher ze stron sklepu Steam.',
    setupPython: 'Zainstaluj Python 3 (z launcherem py w Windows lub python3 z sqlite3 w macOS/Linux) oraz LBK Launcher.',
    pythonLink: 'Pobierz Pythona ↗', downloadBridge: 'Pobierz pakiet mostka',
    extractBridge: 'i rozpakuj plik ZIP, na przykład w Pobranych.',
    setupCommand: 'Skopiuj poniższy identyfikator, otwórz rozpakowany folder: w Windows uruchom Install-LBK-Bridge.cmd, w macOS lub Linux wykonaj w terminalu sh install.sh, wklej ID i naciśnij Enter.',
    setupRefresh: 'Po zakończeniu wróć na kartę Wyświetlanie i kliknij Sprawdź ponownie.',
    setupExample: 'Przykład: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) lub sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID tego rozszerzenia:', copySetup: 'Kopiuj ID',
    bridgeHelp: 'Rejestrowany dla bieżącego użytkownika Windows, macOS lub Linux; tylko odczytuje lokalną bazę LBK bez autostartu.',
    supportTitle: 'Wesprzyj projekt', supportHelp: 'Dobrowolne wsparcie rozwoju tego rozszerzenia i wtyczki dla Steam Decka.',
    cryptoSupport: 'Wesprzyj kryptowalutą ↗', about: 'O projekcie',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Brak powiązań ze Steam, Kuli lub LBK Launcher.',
    extensionSource: 'Kod rozszerzenia ↗', deckySource: 'Wersja dla Steam Decka ↗',
    trophyHelp: 'Darmowy kod promocyjny odblokowuje dodatkowy język trofealny w tym profilu przeglądarki.',
    promoContact: 'Poproś o kod na X',
  },
  cs: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Odznaky lokalizace pro Steam Store a Steam Community.',
    tabDisplay: 'Zobrazení', tabSteam: 'Klient Steam a LBK', tabInfo: 'Info a podpora',
    display: 'Zobrazení', pagesHelp: 'Stav vedle názvu hry', tilesHelp: 'Odznaky na viditelných obalech',
    sources: 'Zdroje překladů', kuliHelp: 'Komunitní překlady',
    lbkHelp: 'Volitelný lokální můstek pro kontrolu katalogu LBK a spuštění jedním kliknutím',
    lbkInstallInfo: 'Nejprve nainstalujte LBK Launcher do PC a jednou jej spusťte pro synchronizaci, poté připojte lokální můstek.',
    checkAgain: 'Zkontrolovat znovu', openBridgeGuide: 'Nastavit lokální můstek nebo klienta Steam',
    welcomeTitle: 'Možnosti klienta Steam', welcomeBrowser: 'Otevřít Steam v prohlížeči ↗',
    downloadLbk: 'Stáhnout LBK Launcher ↗', steamSetupTitle: 'Steam na PC a Steam Deck',
    steamSetupFirst: 'Plný klient Steam (Millennium): pokrývá Knihovnu, obaly, Obchod, Komunitu, okno LBK i achievementy bez Extendium a můstku. Rozbalte plugin do Steam\\millennium\\plugins\\steam-localization-badge a povolte jej v Millennium.',
    steamSetupMillenniumGuide: 'Návod Millennium ↗', steamSetupMillenniumDownload: 'Stáhnout vydání ↗',
    steamSetupSecond: 'Klasický klient Steam (bez Millennium): otevřete chrome://extensions/ nebo Chrome Web Store ve vestavěném prohlížeči Steam a nainstalujte toto rozšíření (funguje v Obchodě a Komunitě; Knihovna vyžaduje Millennium).',
    steamSetupGuide: 'Návod na GitHubu ↗', steamSetupDownload: 'Stáhnout ZIP ↗',
    welcomeDeck: 'Na Steam Decku? Nainstalujte Decky plugin ↗',
    setupTitle: 'Volitelný lokální můstek LBK (pro prohlížeč a klasický Steam bez Millennium)',
    bridgeWhy: 'Nutný jen mimo Millennium, pokud chcete vidět stav lbk.db nebo Workshopu a spouštět LBK Launcher ze stránek obchodu Steam.',
    setupPython: 'Nainstalujte Python 3 (se spouštěčem py ve Windows nebo python3 se sqlite3 na macOS/Linux) a LBK Launcher.',
    pythonLink: 'Stáhnout Python ↗', downloadBridge: 'Stáhnout balíček můstku',
    extractBridge: 'a rozbalte ZIP například do složky Stažené soubory.',
    setupCommand: 'Zkopírujte ID níže, otevřete rozbalenou složku: ve Windows spusťte Install-LBK-Bridge.cmd, na macOS nebo Linuxu v terminálu sh install.sh, vložte ID a stiskněte Enter.',
    setupRefresh: 'Po dokončení se vraťte na kartu Zobrazení a klikněte na Zkontrolovat znovu.',
    setupExample: 'Příklad: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) nebo sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID tohoto rozšíření:', copySetup: 'Kopírovat ID',
    bridgeHelp: 'Registruje se pro aktuálního uživatele Windows, macOS nebo Linux; pouze čte lokální databázi LBK bez autostartu.',
    supportTitle: 'Podpořit projekt', supportHelp: 'Dobrovolná podpora vývoje tohoto rozšíření a pluginu pro Steam Deck.',
    cryptoSupport: 'Podpořit kryptoměnou ↗', about: 'O projektu',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Není spojeno se Steam, Kuli ani LBK Launcher.',
    extensionSource: 'Zdrojový kód ↗', deckySource: 'Verze pro Steam Deck ↗',
    trophyHelp: 'Bezplatný promo kód odemkne další trofejní jazyk pro tento profil prohlížeče.',
    promoContact: 'Požádat o promo kód na X',
  },
  tr: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Steam Mağaza ve Steam Topluluğu için yerelleştirme rozetleri.',
    tabDisplay: 'Görünüm', tabSteam: 'Steam İstemcisi ve LBK', tabInfo: 'Bilgi ve Destek',
    display: 'Görünüm', pagesHelp: 'Oyun adının yanındaki durum', tilesHelp: 'Görünür kapaklardaki rozetler',
    sources: 'Çeviri kaynakları', kuliHelp: 'Topluluk çevirileri',
    lbkHelp: 'LBK kataloğu kontrolü ve tek tıkla başlatma için isteğe bağlı yerel köprü',
    lbkInstallInfo: 'Önce LBK Launcher\'ı PC\'nize kurun ve eşitlemek için bir kez açın, ardından yerel köprüyü bağlayın.',
    checkAgain: 'Tekrar kontrol et', openBridgeGuide: 'Yerel LBK köprüsünü veya Steam istemcisini yapılandır',
    welcomeTitle: 'Steam İstemci Seçenekleri', welcomeBrowser: 'Steam\'i tarayıcıda aç ↗',
    downloadLbk: 'LBK Launcher İndir ↗', steamSetupTitle: 'Masaüstü Steam ve Steam Deck',
    steamSetupFirst: 'Tam Steam istemcisi (Millennium): Extendium ve köprü olmadan Kütüphane, kapaklar, Mağaza, Topluluk, LBK penceresi ve başarımları kapsar. Eklentiyi Steam\\millennium\\plugins\\steam-localization-badge içine çıkarıp Millennium\'da etkinleştirin.',
    steamSetupMillenniumGuide: 'Millennium rehberi ↗', steamSetupMillenniumDownload: 'Sürümü indir ↗',
    steamSetupSecond: 'Standart Steam istemcisi (Millennium olmadan): Steam dahili tarayıcısında chrome://extensions/ veya Chrome Web Mağazası\'nı açıp bu eklentiyi kurun (Mağaza ve Topluluk\'ta çalışır; Kütüphane için Millennium gerekir).',
    steamSetupGuide: 'GitHub rehberi ↗', steamSetupDownload: 'ZIP indir ↗',
    welcomeDeck: 'Steam Deck için Decky eklentisini kur ↗',
    setupTitle: 'İsteğe bağlı yerel LBK köprüsü (tarayıcı ve Millennium olmadan Steam için)',
    bridgeWhy: 'Yalnızca Millennium dışında kullanırken yerel lbk.db veya Workshop durumunu görmek ve Steam Mağaza sayfalarından LBK Launcher başlatmak için gerekir.',
    setupPython: 'Python 3 (Windows\'ta py ile, macOS/Linux\'ta sqlite3 içeren python3) ve LBK Launcher kurun.',
    pythonLink: 'Python İndir ↗', downloadBridge: 'Köprü paketini indir',
    extractBridge: 've ZIP dosyasını örneğin İndirilenler klasörüne çıkarın.',
    setupCommand: 'Aşağıdaki kimliği kopyalayın, çıkarılan klasörü açın: Windows\'ta Install-LBK-Bridge.cmd çalıştırın, macOS veya Linux\'ta terminalde sh install.sh çalıştırıp kimliği yapıştırın ve Enter\'a basın.',
    setupRefresh: 'Tamamlandıktan sonra Görünüm sekmesine dönüp Tekrar kontrol et düğmesine basın.',
    setupExample: 'Örnek: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) veya sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'Eklenti kimliği:', copySetup: 'Kimliği kopyala',
    bridgeHelp: 'Geçerli Windows, macOS veya Linux kullanıcısı için kaydedilir; yalnızca yerel LBK veritabanını okur ve arka planda başlamaz.',
    supportTitle: 'Projeyi destekle', supportHelp: 'Bu eklentinin ve Steam Deck sürümünün geliştirilmesine gönüllü destek.',
    cryptoSupport: 'Kripto ile destekle ↗', about: 'Hakkında',
    aboutHelp: 'Yazar: Yataktyni (GPL-3.0). Steam, Kuli veya LBK Launcher ile bağlantılı değildir.',
    extensionSource: 'Eklenti kodu ↗', deckySource: 'Steam Deck sürümü ↗',
    trophyHelp: 'Ücretsiz promosyon kodu bu tarayıcı profili için ek bir kupa dilini açar.',
    promoContact: 'X üzerinden promosyon kodu iste',
  },
  'pt-BR': {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Selos de localização para a Loja Steam e Comunidade Steam.',
    tabDisplay: 'Exibição', tabSteam: 'Cliente Steam e LBK', tabInfo: 'Sobre e Suporte',
    display: 'Exibição', pagesHelp: 'Status ao lado do título do jogo', tilesHelp: 'Selos nas capas visíveis',
    sources: 'Fontes de tradução', kuliHelp: 'Traduções da comunidade',
    lbkHelp: 'Ponte local opcional para verificar o catálogo LBK e abrir com 1 clique',
    lbkInstallInfo: 'Instale o LBK Launcher no PC primeiro e abra-o uma vez para sincronizar; depois conecte a ponte local.',
    checkAgain: 'Verificar novamente', openBridgeGuide: 'Configurar ponte LBK local ou cliente Steam',
    welcomeTitle: 'Opções do Cliente Steam', welcomeBrowser: 'Abrir Steam no navegador ↗',
    downloadLbk: 'Baixar LBK Launcher ↗', steamSetupTitle: 'Steam Desktop e Steam Deck',
    steamSetupFirst: 'Cliente Steam completo (Millennium): cobre Biblioteca, capas, Loja, Comunidade, modal LBK e conquistas sem Extendium nem ponte. Extraia o plugin em Steam\\millennium\\plugins\\steam-localization-badge e ative no Millennium.',
    steamSetupMillenniumGuide: 'Guia Millennium ↗', steamSetupMillenniumDownload: 'Baixar versão ↗',
    steamSetupSecond: 'Cliente Steam padrão (sem Millennium): abra chrome://extensions/ ou a Chrome Web Store no navegador interno do Steam e instale esta extensão (funciona na Loja e Comunidade; Biblioteca requer Millennium).',
    steamSetupGuide: 'Guia no GitHub ↗', steamSetupDownload: 'Baixar ZIP ↗',
    welcomeDeck: 'No Steam Deck? Instale o plugin Decky ↗',
    setupTitle: 'Ponte local LBK opcional (apenas navegador e Steam padrão sem Millennium)',
    bridgeWhy: 'Necessária apenas fora do Millennium para ver traduções locais de lbk.db/Workshop e abrir o LBK Launcher direto das páginas da Loja Steam.',
    setupPython: 'Instale o Python 3 (com py no Windows ou python3 com sqlite3 no macOS/Linux) e o LBK Launcher.',
    pythonLink: 'Baixar Python ↗', downloadBridge: 'Baixar pacote da ponte',
    extractBridge: 'e extraia o ZIP, por exemplo em Downloads.',
    setupCommand: 'Copie o ID abaixo, abra a pasta extraída: no Windows execute Install-LBK-Bridge.cmd, no macOS ou Linux rode sh install.sh no terminal, cole o ID e pressione Enter.',
    setupRefresh: 'Após concluir, volte para Exibição e clique em Verificar novamente.',
    setupExample: 'Exemplo: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) ou sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID desta extensão:', copySetup: 'Copiar ID',
    bridgeHelp: 'Registrada por usuário Windows, macOS ou Linux; lê apenas o banco LBK local, sem inicialização em segundo plano.',
    supportTitle: 'Apoiar o projeto', supportHelp: 'Apoio voluntário ao desenvolvimento desta extensão e da versão Steam Deck.',
    cryptoSupport: 'Apoiar com criptomoeda ↗', about: 'Sobre',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Sem afiliação com Steam, Kuli ou LBK Launcher.',
    extensionSource: 'Código da extensão ↗', deckySource: 'Versão Steam Deck ↗',
    trophyHelp: 'Um código promocional gratuito desbloqueia um idioma de troféu adicional neste perfil.',
    promoContact: 'Pedir código promocional no X',
  },
  pt: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Distintivos de localização para a Loja Steam e Comunidade Steam.',
    tabDisplay: 'Visualização', tabSteam: 'Cliente Steam e LBK', tabInfo: 'Info e Apoio',
    display: 'Visualização', pagesHelp: 'Estado junto ao título do jogo', tilesHelp: 'Distintivos nas capas visíveis',
    sources: 'Fontes de tradução', kuliHelp: 'Traduções da comunidade',
    lbkHelp: 'Ponte local opcional para consultar o catálogo LBK e abrir num clique',
    lbkInstallInfo: 'Instale primeiro o LBK Launcher no PC e abra-o uma vez para sincronizar; depois ligue a ponte local.',
    checkAgain: 'Verificar novamente', openBridgeGuide: 'Configurar ponte LBK local ou cliente Steam',
    welcomeTitle: 'Opções do Cliente Steam', welcomeBrowser: 'Abrir Steam no navegador ↗',
    downloadLbk: 'Transferir LBK Launcher ↗', steamSetupTitle: 'Steam Desktop e Steam Deck',
    steamSetupFirst: 'Cliente Steam completo (Millennium): abrange Biblioteca, capas, Loja, Comunidade, janela LBK e proezas sem Extendium nem ponte. Extraia o plugin para Steam\\millennium\\plugins\\steam-localization-badge e ative no Millennium.',
    steamSetupMillenniumGuide: 'Guia Millennium ↗', steamSetupMillenniumDownload: 'Transferir lançamento ↗',
    steamSetupSecond: 'Cliente Steam padrão (sem Millennium): abra chrome://extensions/ ou a Chrome Web Store no navegador interno do Steam e instale esta extensão (funciona na Loja e Comunidade; Biblioteca requer Millennium).',
    steamSetupGuide: 'Guia no GitHub ↗', steamSetupDownload: 'Transferir ZIP ↗',
    welcomeDeck: 'No Steam Deck? Instale o plugin Decky ↗',
    setupTitle: 'Ponte local LBK opcional (apenas navegador e Steam padrão sem Millennium)',
    bridgeWhy: 'Apenas necessária fora do Millennium para ver o estado local de lbk.db/Workshop e iniciar o LBK Launcher a partir das páginas da Loja Steam.',
    setupPython: 'Instale o Python 3 (com py no Windows ou python3 com sqlite3 no macOS/Linux) e o LBK Launcher.',
    pythonLink: 'Transferir Python ↗', downloadBridge: 'Transferir pacote da ponte',
    extractBridge: 'e extraia o ZIP, por exemplo em Transferências.',
    setupCommand: 'Copie o ID abaixo, abra a pasta extraída: no Windows execute Install-LBK-Bridge.cmd, no macOS ou Linux corra sh install.sh no terminal, cole o ID e prima Enter.',
    setupRefresh: 'Após o sucesso, regresse a Visualização e clique em Verificar novamente.',
    setupExample: 'Exemplo: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) ou sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID desta extensão:', copySetup: 'Copiar ID',
    bridgeHelp: 'Registada por utilizador Windows, macOS ou Linux; apenas lê a base de dados LBK local, sem arranque automático.',
    supportTitle: 'Apoiar o projeto', supportHelp: 'Apoio voluntário ao desenvolvimento desta extensão e do plugin Steam Deck.',
    cryptoSupport: 'Apoiar com criptomoeda ↗', about: 'Sobre',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Sem afiliação ao Steam, Kuli ou LBK Launcher.',
    extensionSource: 'Código da extensão ↗', deckySource: 'Versão Steam Deck ↗',
    trophyHelp: 'Um código promocional gratuito desbloqueia um idioma de troféu adicional neste perfil.',
    promoContact: 'Pedir código no X',
  },
  es: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Insignias de localización para Steam Store y Steam Community.',
    tabDisplay: 'Visualización', tabSteam: 'Cliente Steam y LBK', tabInfo: 'Info y Soporte',
    display: 'Visualización', pagesHelp: 'Estado junto al título del juego', tilesHelp: 'Insignias en carátulas visibles',
    sources: 'Fuentes de traducción', kuliHelp: 'Traducciones de la comunidad',
    lbkHelp: 'Puente local opcional para comprobar el catálogo LBK y abrir en 1 clic',
    lbkInstallInfo: 'Instala LBK Launcher primero en tu PC y ábrelo una vez para sincronizar; luego conecta el puente local.',
    checkAgain: 'Comprobar de nuevo', openBridgeGuide: 'Configurar puente LBK local o cliente Steam',
    welcomeTitle: 'Opciones del cliente Steam', welcomeBrowser: 'Abrir Steam en el navegador ↗',
    downloadLbk: 'Descargar LBK Launcher ↗', steamSetupTitle: 'Steam de escritorio y Steam Deck',
    steamSetupFirst: 'Cliente Steam completo (Millennium): cubre Biblioteca, carátulas, Tienda, Comunidad, modal LBK y logros sin Extendium ni puente. Extrae el plugin en Steam\\millennium\\plugins\\steam-localization-badge y actívalo en Millennium.',
    steamSetupMillenniumGuide: 'Guía de Millennium ↗', steamSetupMillenniumDownload: 'Descargar versión ↗',
    steamSetupSecond: 'Cliente Steam estándar (sin Millennium): abre chrome://extensions/ o Chrome Web Store en el navegador integrado de Steam e instala esta extensión (funciona en Tienda y Comunidad; la Biblioteca requiere Millennium).',
    steamSetupGuide: 'Guía en GitHub ↗', steamSetupDownload: 'Descargar ZIP ↗',
    welcomeDeck: '¿En Steam Deck? Instala el plugin Decky ↗',
    setupTitle: 'Puente local LBK opcional (solo para navegador y Steam estándar sin Millennium)',
    bridgeWhy: 'Solo necesario fuera de Millennium para ver traducciones locales de lbk.db/Workshop y lanzar LBK Launcher desde las páginas de la tienda Steam.',
    setupPython: 'Instala Python 3 (con el lanzador py en Windows o python3 con sqlite3 en macOS/Linux) y LBK Launcher.',
    pythonLink: 'Descargar Python ↗', downloadBridge: 'Descargar paquete del puente',
    extractBridge: 'y extrae el ZIP, por ejemplo en Descargas.',
    setupCommand: 'Copia el ID abajo, abre la carpeta extraída: en Windows ejecuta Install-LBK-Bridge.cmd, en macOS o Linux ejecuta sh install.sh en terminal, pega el ID y pulsa Enter.',
    setupRefresh: 'Tras completarlo, vuelve a Visualización y pulsa Comprobar de nuevo.',
    setupExample: 'Ejemplo: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) o sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID de esta extensión:', copySetup: 'Copiar ID',
    bridgeHelp: 'Se registra por usuario de Windows, macOS o Linux; solo lee la base de datos local de LBK sin inicio en segundo plano.',
    supportTitle: 'Apoyar el proyecto', supportHelp: 'Apoyo voluntario para el desarrollo de esta extensión y el plugin de Steam Deck.',
    cryptoSupport: 'Apoyar con criptomonedas ↗', about: 'Acerca de',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). No afiliado con Steam, Kuli ni LBK Launcher.',
    extensionSource: 'Código de la extensión ↗', deckySource: 'Versión para Steam Deck ↗',
    trophyHelp: 'Un código promocional gratuito desbloquea un idioma de trofeo adicional para este perfil.',
    promoContact: 'Solicitar código promocional en X',
  },
  'es-419': {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Insignias de localización para Steam Store y Steam Community.',
    tabDisplay: 'Visualización', tabSteam: 'Cliente Steam y LBK', tabInfo: 'Info y Soporte',
    display: 'Visualización', pagesHelp: 'Estado junto al título del juego', tilesHelp: 'Insignias en portadas visibles',
    sources: 'Fuentes de traducción', kuliHelp: 'Traducciones de la comunidad',
    lbkHelp: 'Puente local opcional para verificar el catálogo LBK y abrir en 1 clic',
    lbkInstallInfo: 'Instala LBK Launcher primero en tu PC y ábrelo una vez para sincronizar; luego conecta el puente local.',
    checkAgain: 'Comprobar de nuevo', openBridgeGuide: 'Configurar puente LBK local o cliente Steam',
    welcomeTitle: 'Opciones del cliente Steam', welcomeBrowser: 'Abrir Steam en el navegador ↗',
    downloadLbk: 'Descargar LBK Launcher ↗', steamSetupTitle: 'Steam de escritorio y Steam Deck',
    steamSetupFirst: 'Cliente Steam completo (Millennium): cubre Biblioteca, portadas, Tienda, Comunidad, ventana LBK y logros sin Extendium ni puente. Extrae el plugin en Steam\\millennium\\plugins\\steam-localization-badge y actívalo en Millennium.',
    steamSetupMillenniumGuide: 'Guía de Millennium ↗', steamSetupMillenniumDownload: 'Descargar versión ↗',
    steamSetupSecond: 'Cliente Steam estándar (sin Millennium): abre chrome://extensions/ o Chrome Web Store en el navegador interno de Steam e instala esta extensión (funciona en Tienda y Comunidad; la Biblioteca requiere Millennium).',
    steamSetupGuide: 'Guía en GitHub ↗', steamSetupDownload: 'Descargar ZIP ↗',
    welcomeDeck: '¿En Steam Deck? Instala el plugin Decky ↗',
    setupTitle: 'Puente local LBK opcional (solo para navegador y Steam estándar sin Millennium)',
    bridgeWhy: 'Solo se necesita fuera de Millennium para ver traducciones locales de lbk.db/Workshop y abrir LBK Launcher desde las páginas de Steam.',
    setupPython: 'Instala Python 3 (con py en Windows o python3 con sqlite3 en macOS/Linux) y LBK Launcher.',
    pythonLink: 'Descargar Python ↗', downloadBridge: 'Descargar paquete del puente',
    extractBridge: 'y extrae el ZIP, por ejemplo en Descargas.',
    setupCommand: 'Copia el ID abajo, abre la carpeta extraída: en Windows ejecuta Install-LBK-Bridge.cmd, en macOS o Linux ejecuta sh install.sh en la terminal, pega el ID y presiona Enter.',
    setupRefresh: 'Luego vuelve a Visualización y presiona Comprobar de nuevo.',
    setupExample: 'Ejemplo: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) o sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID de esta extensión:', copySetup: 'Copiar ID',
    bridgeHelp: 'Se registra por usuario en Windows, macOS o Linux; solo lee la base de datos LBK local, sin inicio en segundo plano.',
    supportTitle: 'Apoyar el proyecto', supportHelp: 'Apoyo voluntario para desarrollar esta extensión y el plugin de Steam Deck.',
    cryptoSupport: 'Apoyar con criptomonedas ↗', about: 'Acerca de',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Sin afiliación con Steam, Kuli ni LBK Launcher.',
    extensionSource: 'Código de la extensión ↗', deckySource: 'Versión para Steam Deck ↗',
    trophyHelp: 'Un código promocional gratuito desbloquea un idioma de trofeo adicional para este perfil.',
    promoContact: 'Pedir código promocional en X',
  },
  de: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lokalisierungsabzeichen für Steam Store und Steam Community.',
    tabDisplay: 'Anzeige', tabSteam: 'Steam-Client & LBK', tabInfo: 'Info & Support',
    display: 'Anzeige', pagesHelp: 'Status neben dem Spieltitel', tilesHelp: 'Abzeichen auf sichtbaren Covern',
    sources: 'Übersetzungsquellen', kuliHelp: 'Community-Übersetzungen',
    lbkHelp: 'Optionale lokale Brücke für LBK-Katalogprüfung und 1-Klick-Start',
    lbkInstallInfo: 'Installiere LBK Launcher zuerst auf deinem PC und öffne ihn einmal zur Synchronisierung, verbinde dann die lokale Bridge.',
    checkAgain: 'Erneut prüfen', openBridgeGuide: 'Lokale LBK-Brücke oder Steam-Client einrichten',
    welcomeTitle: 'Steam-Client-Optionen', welcomeBrowser: 'Steam im Browser öffnen ↗',
    downloadLbk: 'LBK Launcher herunterladen ↗', steamSetupTitle: 'Desktop-Steam & Steam Deck',
    steamSetupFirst: 'Vollständiger Steam-Client (Millennium): deckt Bibliothek, Cover, Shop, Community, LBK-Modal und Errungenschaften ohne Extendium oder Brücke ab. Plugin nach Steam\\millennium\\plugins\\steam-localization-badge entpacken und in Millennium aktivieren.',
    steamSetupMillenniumGuide: 'Millennium-Anleitung ↗', steamSetupMillenniumDownload: 'Release herunterladen ↗',
    steamSetupSecond: 'Standard-Steam-Client (ohne Millennium): chrome://extensions/ oder Chrome Web Store im integrierten Steam-Browser öffnen und diese Erweiterung installieren (funktioniert in Shop und Community; Bibliothek erfordert Millennium).',
    steamSetupGuide: 'GitHub-Anleitung ↗', steamSetupDownload: 'ZIP herunterladen ↗',
    welcomeDeck: 'Auf dem Steam Deck? Decky-Plugin installieren ↗',
    setupTitle: 'Optionale lokale LBK-Brücke (nur für Browser & Standard-Steam ohne Millennium)',
    bridgeWhy: 'Nur außerhalb von Millennium nötig, um lokale lbk.db/Workshop-Einträge zu sehen und den LBK Launcher direkt aus Steam-Shop-Seiten zu starten.',
    setupPython: 'Installiere Python 3 (unter Windows mit py-Launcher, unter macOS/Linux python3 mit sqlite3) und den LBK Launcher.',
    pythonLink: 'Python herunterladen ↗', downloadBridge: 'Brückenpaket herunterladen',
    extractBridge: 'und die ZIP-Datei z. B. nach Downloads entpacken.',
    setupCommand: 'ID unten kopieren, entpackten Ordner öffnen: unter Windows Install-LBK-Bridge.cmd starten, unter macOS/Linux im Terminal sh install.sh ausführen, ID einfügen und Enter drücken.',
    setupRefresh: 'Danach zurück zu Anzeige wechseln und Erneut prüfen wählen.',
    setupExample: 'Beispiel: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) oder sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID dieser Erweiterung:', copySetup: 'ID kopieren',
    bridgeHelp: 'Wird pro Windows-, macOS- oder Linux-Benutzer registriert; liest nur die lokale LBK-Datenbank ohne Hintergrund-Autostart.',
    supportTitle: 'Projekt unterstützen', supportHelp: 'Freiwillige Unterstützung für die Entwicklung dieser Erweiterung und des Steam-Deck-Plugins.',
    cryptoSupport: 'Mit Kryptowährung unterstützen ↗', about: 'Über das Projekt',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Nicht mit Steam, Kuli oder LBK Launcher verbunden.',
    extensionSource: 'Quellcode der Erweiterung ↗', deckySource: 'Steam-Deck-Version ↗',
    trophyHelp: 'Ein kostenloser Promo-Code schaltet eine zusätzliche Trophäensprache für dieses Browserprofil frei.',
    promoContact: 'Promo-Code auf X anfragen',
  },
  fr: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Badges de localisation pour Steam Store et Steam Community.',
    tabDisplay: 'Affichage', tabSteam: 'Client Steam et LBK', tabInfo: 'Infos et Support',
    display: 'Affichage', pagesHelp: 'Statut à côté du titre du jeu', tilesHelp: 'Badges sur les jaquettes visibles',
    sources: 'Sources de traduction', kuliHelp: 'Traductions de la communauté',
    lbkHelp: 'Pont local optionnel pour vérifier le catalogue LBK et lancer en 1 clic',
    lbkInstallInfo: 'Installez d\'abord LBK Launcher sur votre PC et ouvrez-le une fois pour synchroniser, puis connectez le pont local.',
    checkAgain: 'Vérifier à nouveau', openBridgeGuide: 'Configurer le pont LBK local ou le client Steam',
    welcomeTitle: 'Options du client Steam', welcomeBrowser: 'Ouvrir Steam dans le navigateur ↗',
    downloadLbk: 'Télécharger LBK Launcher ↗', steamSetupTitle: 'Steam sur PC et Steam Deck',
    steamSetupFirst: 'Client Steam complet (Millennium) : couvre la Bibliothèque, les jaquettes, le Magasin, la Communauté, la fenêtre LBK et les succès sans Extendium ni pont. Extrayez le plugin dans Steam\\millennium\\plugins\\steam-localization-badge et activez-le dans Millennium.',
    steamSetupMillenniumGuide: 'Guide Millennium ↗', steamSetupMillenniumDownload: 'Télécharger la version ↗',
    steamSetupSecond: 'Client Steam standard (sans Millennium) : ouvrez chrome://extensions/ ou le Chrome Web Store dans le navigateur intégré de Steam et installez cette extension (fonctionne sur le Magasin et la Communauté ; la Bibliothèque requiert Millennium).',
    steamSetupGuide: 'Guide sur GitHub ↗', steamSetupDownload: 'Télécharger le ZIP ↗',
    welcomeDeck: 'Sur Steam Deck ? Installer le plugin Decky ↗',
    setupTitle: 'Pont local LBK optionnel (uniquement pour navigateur et Steam standard sans Millennium)',
    bridgeWhy: 'Uniquement requis hors de Millennium pour afficher l\'état local lbk.db/Workshop et lancer LBK Launcher depuis les pages du Magasin Steam.',
    setupPython: 'Installez Python 3 (avec le lanceur py sous Windows ou python3 avec sqlite3 sous macOS/Linux) et LBK Launcher.',
    pythonLink: 'Télécharger Python ↗', downloadBridge: 'Télécharger le pack du pont',
    extractBridge: 'et extrayez le ZIP, par exemple dans Téléchargements.',
    setupCommand: 'Copiez l\'ID ci-dessous, ouvrez le dossier extrait : sous Windows lancez Install-LBK-Bridge.cmd, sous macOS ou Linux exécutez sh install.sh dans un terminal, collez l\'ID et validez.',
    setupRefresh: 'Une fois réussi, revenez dans Affichage et cliquez sur Vérifier à nouveau.',
    setupExample: 'Exemple : Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) ou sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID de cette extension :', copySetup: 'Copier l\'ID',
    bridgeHelp: 'Enregistré par utilisateur Windows, macOS ou Linux ; lit uniquement la base LBK locale sans lancement automatique.',
    supportTitle: 'Soutenir le projet', supportHelp: 'Soutien volontaire au développement de cette extension et du plugin Steam Deck.',
    cryptoSupport: 'Soutenir en cryptomonnaie ↗', about: 'À propos',
    aboutHelp: 'Auteur : Yataktyni (GPL-3.0). Non affilié à Steam, Kuli ni LBK Launcher.',
    extensionSource: 'Code de l\'extension ↗', deckySource: 'Version Steam Deck ↗',
    trophyHelp: 'Un code promo gratuit débloque une langue trophée supplémentaire pour ce profil.',
    promoContact: 'Demander un code promo sur X',
  },
  it: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Badge di localizzazione per Steam Store e Steam Community.',
    tabDisplay: 'Visualizzazione', tabSteam: 'Client Steam e LBK', tabInfo: 'Info e Supporto',
    display: 'Visualizzazione', pagesHelp: 'Stato accanto al titolo del gioco', tilesHelp: 'Badge sulle copertine visibili',
    sources: 'Fonti di traduzione', kuliHelp: 'Traduzioni della community',
    lbkHelp: 'Ponte locale opzionale per verificare il catalogo LBK e avviare in 1 clic',
    lbkInstallInfo: 'Installa prima LBK Launcher sul PC e aprilo una volta per sincronizzare, poi collega il bridge locale.',
    checkAgain: 'Ricontrolla', openBridgeGuide: 'Configura ponte LBK locale o client Steam',
    welcomeTitle: 'Opzioni del client Steam', welcomeBrowser: 'Apri Steam nel browser ↗',
    downloadLbk: 'Scarica LBK Launcher ↗', steamSetupTitle: 'Steam Desktop e Steam Deck',
    steamSetupFirst: 'Client Steam completo (Millennium): copre Libreria, copertine, Negozio, Comunità, modale LBK e obiettivi senza Extendium né ponte. Estrai il plugin in Steam\\millennium\\plugins\\steam-localization-badge e abilitalo in Millennium.',
    steamSetupMillenniumGuide: 'Guida Millennium ↗', steamSetupMillenniumDownload: 'Scarica release ↗',
    steamSetupSecond: 'Client Steam standard (senza Millennium): apri chrome://extensions/ o il Chrome Web Store nel browser integrato di Steam e installa questa estensione (funziona su Negozio e Comunità; la Libreria richiede Millennium).',
    steamSetupGuide: 'Guida su GitHub ↗', steamSetupDownload: 'Scarica ZIP ↗',
    welcomeDeck: 'Su Steam Deck? Installa il plugin Decky ↗',
    setupTitle: 'Ponte locale LBK opzionale (solo per browser e Steam standard senza Millennium)',
    bridgeWhy: 'Necessario solo fuori da Millennium per vedere lo stato locale lbk.db/Workshop e avviare LBK Launcher dalle pagine del Negozio Steam.',
    setupPython: 'Installa Python 3 (con il launcher py su Windows o python3 con sqlite3 su macOS/Linux) e LBK Launcher.',
    pythonLink: 'Scarica Python ↗', downloadBridge: 'Scarica il pacchetto ponte',
    extractBridge: 'ed estrai lo ZIP, ad esempio in Download.',
    setupCommand: 'Copia l\'ID qui sotto, apri la cartella estratta: su Windows avvia Install-LBK-Bridge.cmd, su macOS o Linux esegui sh install.sh da terminale, incolla l\'ID e premi Invio.',
    setupRefresh: 'Al termine torna in Visualizzazione e fai clic su Ricontrolla.',
    setupExample: 'Esempio: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) o sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID di questa estensione:', copySetup: 'Copia ID',
    bridgeHelp: 'Registrato per utente Windows, macOS o Linux; legge solo il database locale LBK senza avvio in background.',
    supportTitle: 'Sostieni il progetto', supportHelp: 'Supporto volontario per lo sviluppo di questa estensione e del plugin Steam Deck.',
    cryptoSupport: 'Sostieni con criptovalute ↗', about: 'Informazioni',
    aboutHelp: 'Autore: Yataktyni (GPL-3.0). Non affiliato a Steam, Kuli o LBK Launcher.',
    extensionSource: 'Codice estensione ↗', deckySource: 'Versione Steam Deck ↗',
    trophyHelp: 'Un codice promozionale gratuito sblocca una lingua trofeo aggiuntiva per questo profilo.',
    promoContact: 'Richiedi codice promo su X',
  },
  ja: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Steam ストアと Steam コミュニティ向けのローカライズバッジ。',
    tabDisplay: '表示', tabSteam: 'Steam クライアントと LBK', tabInfo: '情報とサポート',
    display: '表示', pagesHelp: 'ゲームタイトルの横のステータス', tilesHelp: '表示されているカバー上のバッジ',
    sources: '翻訳ソース', kuliHelp: 'コミュニティ翻訳',
    lbkHelp: 'LBK カタログ確認とワンクリック起動用のオプションローカルブリッジ',
    lbkInstallInfo: 'まず PC に LBK Launcher をインストールして一度開き同期してから、ローカルブリッジを接続してください。',
    checkAgain: '再確認', openBridgeGuide: 'ローカル LBK ブリッジまたは Steam クライアントを設定',
    welcomeTitle: 'Steam クライアントの選択肢', welcomeBrowser: 'ブラウザで Steam を開く ↗',
    downloadLbk: 'LBK Launcher をダウンロード ↗', steamSetupTitle: 'デスクトップ Steam と Steam Deck',
    steamSetupFirst: '完全な Steam クライアント (Millennium): Extendium やブリッジなしでライブラリ、カバー、ストア、コミュニティ、LBK モーダル、実績に対応。Steam\\millennium\\plugins\\steam-localization-badge に展開して有効化してください。',
    steamSetupMillenniumGuide: 'Millennium ガイド ↗', steamSetupMillenniumDownload: 'リリースをダウンロード ↗',
    steamSetupSecond: '通常版 Steam クライアント (Millennium なし): Steam 内蔵ブラウザで chrome://extensions/ または Chrome Web ストアを開き、この拡張機能をインストールします（ストアとコミュニティで動作、ライブラリは Millennium が必要）。',
    steamSetupGuide: 'GitHub ガイド ↗', steamSetupDownload: 'ZIP をダウンロード ↗',
    welcomeDeck: 'Steam Deck をお使いですか？ Decky プラグインをインストール ↗',
    setupTitle: 'オプションのローカル LBK ブリッジ（ブラウザおよび Millennium なしの Steam 用）',
    bridgeWhy: 'Millennium 以外の環境でローカルの lbk.db / Workshop 状態を表示し、Steam ストアページから直接 LBK Launcher を起動したい場合のみ必要です。',
    setupPython: 'Python 3（Windows は py ランチャー付き、macOS/Linux は sqlite3 対応の python3）と LBK Launcher をインストールしてください。',
    pythonLink: 'Python をダウンロード ↗', downloadBridge: 'ブリッジパッケージをダウンロード',
    extractBridge: 'し、ZIP をダウンロードフォルダなどに展開してください。',
    setupCommand: '下の ID をコピーして展開したフォルダを開き、Windows では Install-LBK-Bridge.cmd を実行、macOS/Linux ではターミナルで sh install.sh を実行し、ID を貼り付けて Enter を押します。',
    setupRefresh: '成功後、「表示」タブに戻って「再確認」をクリックしてください。',
    setupExample: '例: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) または sh ./install.sh (macOS / Linux)。',
    extensionIdLabel: '拡張機能 ID:', copySetup: 'ID をコピー',
    bridgeHelp: 'Windows / macOS / Linux のユーザー単位で登録され、ローカルの LBK DB を読み取るだけでバックグラウンド自動起動はしません。',
    supportTitle: 'プロジェクトを支援', supportHelp: 'この拡張機能と Steam Deck プラグインの開発への任意のご支援。',
    cryptoSupport: '暗号資産で支援 ↗', about: 'この拡張機能について',
    aboutHelp: '作者: Yataktyni (GPL-3.0)。Steam、Kuli、LBK Launcher とは関係ありません。',
    extensionSource: '拡張機能ソース ↗', deckySource: 'Steam Deck 版 ↗',
    trophyHelp: '無料のプロモコードでこのブラウザプロファイルの追加トロフィー言語を解除できます。',
    promoContact: 'X でプロモコードをリクエスト',
  },
  ko: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Steam 상점 및 Steam 커뮤니티용 현지화 배지.',
    tabDisplay: '표시', tabSteam: 'Steam 클라이언트 및 LBK', tabInfo: '정보 및 지원',
    display: '표시', pagesHelp: '게임 제목 옆 상태 표시', tilesHelp: '보이는 표지 위의 배지',
    sources: '번역 출처', kuliHelp: '커뮤니티 번역',
    lbkHelp: 'LBK 카탈로그 확인 및 원클릭 실행용 선택적 로컬 브리지',
    lbkInstallInfo: '먼저 PC에 LBK Launcher를 설치하고 한 번 열어 동기화한 뒤 로컬 브리지를 연결하세요.',
    checkAgain: '다시 확인', openBridgeGuide: '로컬 LBK 브리지 또는 Steam 클라이언트 설정',
    welcomeTitle: 'Steam 클라이언트 옵션', welcomeBrowser: '브라우저에서 Steam 열기 ↗',
    downloadLbk: 'LBK Launcher 다운로드 ↗', steamSetupTitle: '데스크톱 Steam 및 Steam Deck',
    steamSetupFirst: '전체 Steam 클라이언트 (Millennium): Extendium이나 브리지 없이 라이브러리, 표지, 상점, 커뮤니티, LBK 창 및 도전 과제를 지원합니다. Steam\\millennium\\plugins\\steam-localization-badge에 압축을 풀고 Millennium에서 활성화하세요.',
    steamSetupMillenniumGuide: 'Millennium 가이드 ↗', steamSetupMillenniumDownload: '릴리스 다운로드 ↗',
    steamSetupSecond: '기본 Steam 클라이언트 (Millennium 없음): Steam 내장 브라우저에서 chrome://extensions/ 또는 Chrome 웹 스토어를 열어 이 확장 프로그램을 설치하세요 (상점 및 커뮤니티에서 작동, 라이브러리는 Millennium 필요).',
    steamSetupGuide: 'GitHub 가이드 ↗', steamSetupDownload: 'ZIP 다운로드 ↗',
    welcomeDeck: 'Steam Deck 사용 중인가요? Decky 플러그인 설치 ↗',
    setupTitle: '선택적 로컬 LBK 브리지 (브라우저 및 Millennium 없는 기본 Steam 전용)',
    bridgeWhy: 'Millennium 외부에서 로컬 lbk.db/Workshop 상태를 확인하고 Steam 상점 페이지에서 직접 LBK Launcher를 실행하려는 경우에만 필요합니다.',
    setupPython: 'Python 3 (Windows는 py 런처 포함, macOS/Linux는 sqlite3 포함 python3) 및 LBK Launcher를 설치하세요.',
    pythonLink: 'Python 다운로드 ↗', downloadBridge: '브리지 패키지 다운로드',
    extractBridge: '후 다운로드 폴더 등에 ZIP 압축을 해제하세요.',
    setupCommand: '아래 ID를 복사하고 압축 푼 폴더를 열어 Windows에서는 Install-LBK-Bridge.cmd를, macOS/Linux에서는 터미널에서 sh install.sh를 실행해 ID를 붙여넣고 Enter를 누르세요.',
    setupRefresh: '완료 후 표시 탭으로 돌아가 다시 확인을 클릭하세요.',
    setupExample: '예: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) 또는 sh ./install.sh (macOS / Linux).',
    extensionIdLabel: '확장 프로그램 ID:', copySetup: 'ID 복사',
    bridgeHelp: 'Windows, macOS 또는 Linux 사용자별로 등록되며 백그라운드 자동 실행 없이 로컬 LBK DB만 읽습니다.',
    supportTitle: '프로젝트 후원', supportHelp: '이 확장 프로그램과 Steam Deck 플러그인 개발을 위한 자발적 후원입니다.',
    cryptoSupport: '암호화폐로 후원 ↗', about: '정보',
    aboutHelp: '작성자: Yataktyni (GPL-3.0). Steam, Kuli 또는 LBK Launcher와 무관합니다.',
    extensionSource: '확장 프로그램 소스 ↗', deckySource: 'Steam Deck 버전 ↗',
    trophyHelp: '무료 프로모션 코드로 이 브라우저 프로필의 추가 트로피 언어를 잠금 해제할 수 있습니다.',
    promoContact: 'X에서 프로모션 코드 요청',
  },
  'zh-CN': {
    heroTitle: 'Steam Localization Badge', heroIntro: '适用于 Steam 商店和 Steam 社区的本地化徽章。',
    tabDisplay: '显示', tabSteam: 'Steam 客户端与 LBK', tabInfo: '信息与支持',
    display: '显示', pagesHelp: '游戏标题旁边的状态', tilesHelp: '可见封面上的徽章',
    sources: '翻译来源', kuliHelp: '社区翻译',
    lbkHelp: '用于检查 LBK 目录并一键启动的可选本地桥接',
    lbkInstallInfo: '请先在电脑上安装 LBK Launcher 并打开一次以完成同步，然后再连接本地桥接。',
    checkAgain: '重新检查', openBridgeGuide: '配置本地 LBK 桥接或 Steam 客户端',
    welcomeTitle: 'Steam 客户端选项', welcomeBrowser: '在浏览器中打开 Steam ↗',
    downloadLbk: '下载 LBK Launcher ↗', steamSetupTitle: '桌面 Steam 与 Steam Deck',
    steamSetupFirst: '完整 Steam 客户端 (Millennium)：无需 Extendium 或本地桥接即可覆盖库、封面、商店、社区、LBK 弹窗和成就。请将插件解压到 Steam\\millennium\\plugins\\steam-localization-badge 并在 Millennium 中启用。',
    steamSetupMillenniumGuide: 'Millennium 指南 ↗', steamSetupMillenniumDownload: '下载发行版 ↗',
    steamSetupSecond: '原版 Steam 客户端（无 Millennium）：在 Steam 内置浏览器中打开 chrome://extensions/ 或 Chrome 网上应用店安装此扩展（支持商店和社区页面；Steam 库需要 Millennium）。',
    steamSetupGuide: 'GitHub 指南 ↗', steamSetupDownload: '下载 ZIP ↗',
    welcomeDeck: '使用 Steam Deck？安装 Decky 插件 ↗',
    setupTitle: '可选本地 LBK 桥接（仅用于浏览器及无 Millennium 的原版 Steam）',
    bridgeWhy: '仅在不使用 Millennium、且希望从 Steam 商店页面直接查看本地 lbk.db/Workshop 状态并启动 LBK Launcher 时才需要。',
    setupPython: '安装 Python 3（Windows 需含 py 启动器，macOS/Linux 需含 sqlite3 的 python3）和 LBK Launcher。',
    pythonLink: '下载 Python ↗', downloadBridge: '下载桥接包',
    extractBridge: '并将 ZIP 解压到例如下载文件夹。',
    setupCommand: '复制下方 ID，打开解压后的文件夹：Windows 运行 Install-LBK-Bridge.cmd，macOS/Linux 在终端运行 sh install.sh，粘贴 ID 并按 Enter。',
    setupRefresh: '完成后返回「显示」选项卡并点击「重新检查」。',
    setupExample: '示例：Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) 或 sh ./install.sh (macOS / Linux)。',
    extensionIdLabel: '此扩展程序 ID：', copySetup: '复制 ID',
    bridgeHelp: '按当前 Windows、macOS 或 Linux 用户注册；仅读取本地 LBK 数据库，无后台自启。',
    supportTitle: '支持本项目', supportHelp: '自愿支持此扩展和 Steam Deck 插件的开发。',
    cryptoSupport: '使用加密货币支持 ↗', about: '关于',
    aboutHelp: '作者：Yataktyni (GPL-3.0)。与 Steam、Kuli 或 LBK Launcher 无关。',
    extensionSource: '扩展源码 ↗', deckySource: 'Steam Deck 版本 ↗',
    trophyHelp: '免费兑换码可为此浏览器配置解锁额外的奖杯语言。',
    promoContact: '在 X 上申请兑换码',
  },
  'zh-TW': {
    heroTitle: 'Steam Localization Badge', heroIntro: '適用於 Steam 商店與 Steam 社群的在地化徽章。',
    tabDisplay: '顯示', tabSteam: 'Steam 用戶端與 LBK', tabInfo: '資訊與支援',
    display: '顯示', pagesHelp: '遊戲標題旁的狀態', tilesHelp: '可見封面上的徽章',
    sources: '翻譯來源', kuliHelp: '社群翻譯',
    lbkHelp: '用於檢查 LBK 目錄並一鍵啟動的選用本機橋接',
    lbkInstallInfo: '請先在電腦上安裝 LBK Launcher 並開啟一次以完成同步，然後再連接本機橋接。',
    checkAgain: '重新檢查', openBridgeGuide: '設定本機 LBK 橋接或 Steam 用戶端',
    welcomeTitle: 'Steam 用戶端選項', welcomeBrowser: '在瀏覽器中開啟 Steam ↗',
    downloadLbk: '下載 LBK Launcher ↗', steamSetupTitle: '桌面 Steam 與 Steam Deck',
    steamSetupFirst: '完整 Steam 用戶端 (Millennium)：無需 Extendium 或本機橋接即可涵蓋收藏庫、封面、商店、社群、LBK 視窗與成就。請將外掛解壓縮至 Steam\\millennium\\plugins\\steam-localization-badge 並在 Millennium 中啟用。',
    steamSetupMillenniumGuide: 'Millennium 指南 ↗', steamSetupMillenniumDownload: '下載發行版 ↗',
    steamSetupSecond: '原版 Steam 用戶端（無 Millennium）：在 Steam 內建瀏覽器開啟 chrome://extensions/ 或 Chrome 線上應用程式商店安裝此擴充功能（支援商店與社群頁面；收藏庫需要 Millennium）。',
    steamSetupGuide: 'GitHub 指南 ↗', steamSetupDownload: '下載 ZIP ↗',
    welcomeDeck: '使用 Steam Deck？安裝 Decky 外掛 ↗',
    setupTitle: '選用本機 LBK 橋接（僅用於瀏覽器與無 Millennium 的原版 Steam）',
    bridgeWhy: '僅在未使用 Millennium、且想從 Steam 商店頁面查看本機 lbk.db/Workshop 狀態並啟動 LBK Launcher 時才需要。',
    setupPython: '安裝 Python 3（Windows 需含 py 啟動器，macOS/Linux 需含 sqlite3 的 python3）與 LBK Launcher。',
    pythonLink: '下載 Python ↗', downloadBridge: '下載橋接套件',
    extractBridge: '並將 ZIP 解壓縮至例如下載資料夾。',
    setupCommand: '複製下方 ID，開啟解壓縮後的資料夾：Windows 執行 Install-LBK-Bridge.cmd，macOS/Linux 在終端機執行 sh install.sh，貼上 ID 後按 Enter。',
    setupRefresh: '成功後返回「顯示」分頁並點擊「重新檢查」。',
    setupExample: '範例：Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) 或 sh ./install.sh (macOS / Linux)。',
    extensionIdLabel: '此擴充功能 ID：', copySetup: '複製 ID',
    bridgeHelp: '依目前 Windows、macOS 或 Linux 使用者註冊；僅讀取本機 LBK 資料庫，不會背景自動啟動。',
    supportTitle: '贊助專案', supportHelp: '自願支持此擴充功能與 Steam Deck 外掛的開發。',
    cryptoSupport: '以加密貨幣贊助 ↗', about: '關於',
    aboutHelp: '作者：Yataktyni (GPL-3.0)。與 Steam、Kuli 或 LBK Launcher 無關。',
    extensionSource: '擴充原始碼 ↗', deckySource: 'Steam Deck 版本 ↗',
    trophyHelp: '免費兌換碼可為此瀏覽器設定檔解鎖額外的獎盃語言。',
    promoContact: '在 X 上索取兌換碼',
  },
  nl: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lokalisatiebadges voor Steam Store en Steam Community.',
    tabDisplay: 'Weergave', tabSteam: 'Steam-client & LBK', tabInfo: 'Info & Ondersteuning',
    display: 'Weergave', pagesHelp: 'Status naast de gametitel', tilesHelp: 'Badges op zichtbare hoezen',
    sources: 'Vertaalbronnen', kuliHelp: 'Communityvertalingen',
    lbkHelp: 'Optionele lokale bridge voor LBK-cataloguscontrole en starten met 1 klik',
    lbkInstallInfo: 'Installeer LBK Launcher eerst op je pc en open hem eenmalig om te synchroniseren; verbind daarna de lokale bridge.',
    checkAgain: 'Opnieuw controleren', openBridgeGuide: 'Lokale LBK-bridge of Steam-client instellen',
    welcomeTitle: 'Steam-clientopties', welcomeBrowser: 'Steam openen in browser ↗',
    downloadLbk: 'LBK Launcher downloaden ↗', steamSetupTitle: 'Desktop-Steam & Steam Deck',
    steamSetupFirst: 'Volledige Steam-client (Millennium): omvat Bibliotheek, hoezen, Winkel, Community, LBK-venster en prestaties zonder Extendium of bridge. Pak uit in Steam\\millennium\\plugins\\steam-localization-badge en schakel in via Millennium.',
    steamSetupMillenniumGuide: 'Millennium-gids ↗', steamSetupMillenniumDownload: 'Release downloaden ↗',
    steamSetupSecond: 'Standaard Steam-client (zonder Millennium): open chrome://extensions/ of Chrome Web Store in de ingebouwde Steam-browser en installeer deze extensie (werkt op Winkel- en Community-pagina\'s; Bibliotheek vereist Millennium).',
    steamSetupGuide: 'GitHub-gids ↗', steamSetupDownload: 'ZIP downloaden ↗',
    welcomeDeck: 'Op Steam Deck? Installeer de Decky-plugin ↗',
    setupTitle: 'Optionele lokale LBK-bridge (alleen voor browser & standaard Steam zonder Millennium)',
    bridgeWhy: 'Alleen nodig buiten Millennium als je lokale lbk.db/Workshop-status wilt zien en LBK Launcher wilt starten vanaf Steam Store-pagina\'s.',
    setupPython: 'Installeer Python 3 (met py op Windows of python3 met sqlite3 op macOS/Linux) en LBK Launcher.',
    pythonLink: 'Python downloaden ↗', downloadBridge: 'Bridgepakket downloaden',
    extractBridge: 'en pak het ZIP-bestand uit, bijvoorbeeld in Downloads.',
    setupCommand: 'Kopieer de onderstaande ID, open de uitgepakte map: start op Windows Install-LBK-Bridge.cmd, voer op macOS/Linux sh install.sh uit in een terminal, plak de ID en druk op Enter.',
    setupRefresh: 'Ga na succes terug naar Weergave en klik op Opnieuw controleren.',
    setupExample: 'Voorbeeld: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) of sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID van deze extensie:', copySetup: 'ID kopiëren',
    bridgeHelp: 'Geregistreerd per Windows-, macOS- of Linux-gebruiker; leest alleen de lokale LBK-database zonder automatisch opstarten.',
    supportTitle: 'Project steunen', supportHelp: 'Vrijwillige steun voor de ontwikkeling van deze extensie en de Steam Deck-plugin.',
    cryptoSupport: 'Steunen met crypto ↗', about: 'Over',
    aboutHelp: 'Auteur: Yataktyni (GPL-3.0). Niet gelieerd aan Steam, Kuli of LBK Launcher.',
    extensionSource: 'Broncode extensie ↗', deckySource: 'Steam Deck-versie ↗',
    trophyHelp: 'Een gratis promocode ontgrendelt een extra trofeetaal voor dit browserprofiel.',
    promoContact: 'Promocode aanvragen op X',
  },
  sv: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lokaliseringsmärken för Steam Store och Steam Community.',
    tabDisplay: 'Visning', tabSteam: 'Steam-klient & LBK', tabInfo: 'Info & Stöd',
    display: 'Visning', pagesHelp: 'Status bredvid speltiteln', tilesHelp: 'Märken på synliga omslag',
    sources: 'Översättningskällor', kuliHelp: 'Gemenskapsöversättningar',
    lbkHelp: 'Valfri lokal brygga för LBK-katalogkontroll och start med 1 klick',
    lbkInstallInfo: 'Installera LBK Launcher på din dator först och öppna den en gång för att synkronisera, anslut sedan den lokala bryggan.',
    checkAgain: 'Kontrollera igen', openBridgeGuide: 'Konfigurera lokal LBK-brygga eller Steam-klient',
    welcomeTitle: 'Alternativ för Steam-klienten', welcomeBrowser: 'Öppna Steam i webbläsaren ↗',
    downloadLbk: 'Ladda ner LBK Launcher ↗', steamSetupTitle: 'Desktop Steam & Steam Deck',
    steamSetupFirst: 'Full Steam-klient (Millennium): täcker Bibliotek, omslag, Butik, Gemenskap, LBK-fönster och prestationer utan Extendium eller brygga. Packa upp i Steam\\millennium\\plugins\\steam-localization-badge och aktivera i Millennium.',
    steamSetupMillenniumGuide: 'Millennium-guide ↗', steamSetupMillenniumDownload: 'Ladda ner version ↗',
    steamSetupSecond: 'Vanlig Steam-klient (utan Millennium): öppna chrome://extensions/ eller Chrome Web Store i Steams inbyggda webbläsare och installera tillägget (fungerar i Butik och Gemenskap; Bibliotek kräver Millennium).',
    steamSetupGuide: 'GitHub-guide ↗', steamSetupDownload: 'Ladda ner ZIP ↗',
    welcomeDeck: 'På Steam Deck? Installera Decky-plugin ↗',
    setupTitle: 'Valfri lokal LBK-brygga (endast för webbläsare & vanlig Steam utan Millennium)',
    bridgeWhy: 'Behövs bara utanför Millennium om du vill se lokal lbk.db/Workshop-status och starta LBK Launcher direkt från Steam-butikssidor.',
    setupPython: 'Installera Python 3 (med py på Windows eller python3 med sqlite3 på macOS/Linux) och LBK Launcher.',
    pythonLink: 'Ladda ner Python ↗', downloadBridge: 'Ladda ner bryggpaketet',
    extractBridge: 'och packa upp ZIP-filen, till exempel i Hämtade filer.',
    setupCommand: 'Kopiera ID:t nedan, öppna den uppackade mappen: kör Install-LBK-Bridge.cmd i Windows eller sh install.sh i terminalen på macOS/Linux, klistra in ID:t och tryck Enter.',
    setupRefresh: 'Gå sedan tillbaka till Visning och klicka på Kontrollera igen.',
    setupExample: 'Exempel: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) eller sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'Tilläggets ID:', copySetup: 'Kopiera ID',
    bridgeHelp: 'Registreras per Windows-, macOS- eller Linux-användare; läser endast den lokala LBK-databasen utan autostart.',
    supportTitle: 'Stöd projektet', supportHelp: 'Frivilligt stöd för utvecklingen av detta tillägg och Steam Deck-pluginet.',
    cryptoSupport: 'Stöd med kryptovaluta ↗', about: 'Om',
    aboutHelp: 'Upphovsperson: Yataktyni (GPL-3.0). Ej kopplat till Steam, Kuli eller LBK Launcher.',
    extensionSource: 'Tilläggets källkod ↗', deckySource: 'Steam Deck-version ↗',
    trophyHelp: 'En gratis kampanjkod låser upp ett extra troféspråk för denna webbläsarprofil.',
    promoContact: 'Be om kampanjkod på X',
  },
  da: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lokaliseringsmærker til Steam Store og Steam Community.',
    tabDisplay: 'Visning', tabSteam: 'Steam-klient & LBK', tabInfo: 'Info & Støtte',
    display: 'Visning', pagesHelp: 'Status ved siden af spiltitlen', tilesHelp: 'Mærker på synlige covers',
    sources: 'Oversættelseskilder', kuliHelp: 'Fællesskabsoversættelser',
    lbkHelp: 'Valgfri lokal bro til LBK-katalogtjek og start med 1 klik',
    lbkInstallInfo: 'Installer LBK Launcher på din pc først og åbn den én gang for at synkronisere, og tilslut derefter den lokale bro.',
    checkAgain: 'Tjek igen', openBridgeGuide: 'Konfigurer lokal LBK-bro eller Steam-klient',
    welcomeTitle: 'Indstillinger for Steam-klient', welcomeBrowser: 'Åbn Steam i browser ↗',
    downloadLbk: 'Download LBK Launcher ↗', steamSetupTitle: 'Desktop Steam & Steam Deck',
    steamSetupFirst: 'Fuld Steam-klient (Millennium): dækker Bibliotek, covers, Butik, Fællesskab, LBK-vindue og præstationer uden Extendium eller bro. Udpak til Steam\\millennium\\plugins\\steam-localization-badge og aktiver i Millennium.',
    steamSetupMillenniumGuide: 'Millennium-guide ↗', steamSetupMillenniumDownload: 'Download udgivelse ↗',
    steamSetupSecond: 'Standard Steam-klient (uden Millennium): åbn chrome://extensions/ eller Chrome Web Store i Steams indbyggede browser og installer denne udvidelse (virker på Butik og Fællesskab; Bibliotek kræver Millennium).',
    steamSetupGuide: 'GitHub-guide ↗', steamSetupDownload: 'Download ZIP ↗',
    welcomeDeck: 'På Steam Deck? Installer Decky-plugin ↗',
    setupTitle: 'Valgfri lokal LBK-bro (kun til browser & standard Steam uden Millennium)',
    bridgeWhy: 'Kun nødvendig uden for Millennium, hvis du vil se lokal lbk.db/Workshop-status og starte LBK Launcher direkte fra Steam-butikssider.',
    setupPython: 'Installer Python 3 (med py på Windows eller python3 med sqlite3 på macOS/Linux) og LBK Launcher.',
    pythonLink: 'Download Python ↗', downloadBridge: 'Download bropakken',
    extractBridge: 'og udpak ZIP-filen, f.eks. i Overførsler.',
    setupCommand: 'Kopier ID nedenfor, åbn den udpakkede mappe: kør Install-LBK-Bridge.cmd i Windows eller sh install.sh i terminalen på macOS/Linux, indsæt ID og tryk Enter.',
    setupRefresh: 'Vend derefter tilbage til Visning og klik på Tjek igen.',
    setupExample: 'Eksempel: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) eller sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'Denne udvidelses ID:', copySetup: 'Kopier ID',
    bridgeHelp: 'Registreres pr. Windows-, macOS- eller Linux-bruger; læser kun lokal LBK-database uden baggrundsautostart.',
    supportTitle: 'Støt projektet', supportHelp: 'Frivillig støtte til udvikling af denne udvidelse og Steam Deck-pluginet.',
    cryptoSupport: 'Støt med kryptovaluta ↗', about: 'Om',
    aboutHelp: 'Forfatter: Yataktyni (GPL-3.0). Ikke tilknyttet Steam, Kuli eller LBK Launcher.',
    extensionSource: 'Udvidelsens kildekode ↗', deckySource: 'Steam Deck-version ↗',
    trophyHelp: 'En gratis kampagnekode låser op for et ekstra trofæsprog i denne browserprofil.',
    promoContact: 'Anmod om kampagnekode på X',
  },
  fi: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lokalisointimerkit Steam-kauppaan ja Steam-yhteisöön.',
    tabDisplay: 'Näyttö', tabSteam: 'Steam-asiakas & LBK', tabInfo: 'Tiedot & Tuki',
    display: 'Näyttö', pagesHelp: 'Tila pelin nimen vieressä', tilesHelp: 'Merkit näkyvissä kansikuvissa',
    sources: 'Käännöslähteet', kuliHelp: 'Yhteisökäännökset',
    lbkHelp: 'Valinnainen paikallinen silta LBK-luettelon tarkistukseen ja 1-klikkauksen käynnistykseen',
    lbkInstallInfo: 'Asenna LBK Launcher ensin tietokoneelle ja avaa se kerran synkronointia varten, yhdistä sitten paikallinen silta.',
    checkAgain: 'Tarkista uudelleen', openBridgeGuide: 'Määritä paikallinen LBK-silta tai Steam-asiakas',
    welcomeTitle: 'Steam-asiakkaan vaihtoehdot', welcomeBrowser: 'Avaa Steam selaimessa ↗',
    downloadLbk: 'Lataa LBK Launcher ↗', steamSetupTitle: 'Työpöydän Steam & Steam Deck',
    steamSetupFirst: 'Täysi Steam-asiakas (Millennium): kattaa Kirjaston, kansikuvat, Kaupan, Yhteisön, LBK-ikkunan ja saavutukset ilman Extendiumia tai siltaa. Pura kansioon Steam\\millennium\\plugins\\steam-localization-badge ja ota käyttöön Millenniumissa.',
    steamSetupMillenniumGuide: 'Millennium-opas ↗', steamSetupMillenniumDownload: 'Lataa julkaisu ↗',
    steamSetupSecond: 'Tavallinen Steam-asiakas (ilman Millenniumia): avaa chrome://extensions/ tai Chrome Web Store Steamin omassa selaimessa ja asenna tämä laajennus (toimii Kaupassa ja Yhteisössä; Kirjasto vaatii Millenniumin).',
    steamSetupGuide: 'GitHub-opas ↗', steamSetupDownload: 'Lataa ZIP ↗',
    welcomeDeck: 'Steam Deckissä? Asenna Decky-lisäosa ↗',
    setupTitle: 'Valinnainen paikallinen LBK-silta (vain selaimelle ja tavalliselle Steamille ilman Millenniumia)',
    bridgeWhy: 'Tarvitaan vain Millenniumin ulkopuolella, jos haluat nähdä paikallisen lbk.db/Workshop-tilan ja käynnistää LBK Launcherin Steam-kauppasivuilta.',
    setupPython: 'Asenna Python 3 (Windowsissa py-käynnistimellä, macOS/Linuxissa sqlite3-tuettu python3) ja LBK Launcher.',
    pythonLink: 'Lataa Python ↗', downloadBridge: 'Lataa siltapaketti',
    extractBridge: 'ja pura ZIP-tiedosto esimerkiksi Lataukset-kansioon.',
    setupCommand: 'Kopioi alla oleva tunnus, avaa purettu kansio: suorita Windowsissa Install-LBK-Bridge.cmd tai macOS/Linuxissa päätteessä sh install.sh, liitä tunnus ja paina Enter.',
    setupRefresh: 'Onnistumisen jälkeen palaa Näyttö-välilehdelle ja napsauta Tarkista uudelleen.',
    setupExample: 'Esimerkki: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) tai sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'Laajennuksen tunnus:', copySetup: 'Kopioi tunnus',
    bridgeHelp: 'Rekisteröidään Windows-, macOS- tai Linux-käyttäjäkohtaisesti; lukee vain paikallista LBK-tietokantaa ilman taustakäynnistystä.',
    supportTitle: 'Tue projektia', supportHelp: 'Vapaaehtoinen tuki tämän laajennuksen ja Steam Deck -lisäosan kehitykselle.',
    cryptoSupport: 'Tue kryptovaluutalla ↗', about: 'Tietoja',
    aboutHelp: 'Tekijä: Yataktyni (GPL-3.0). Ei sidoksissa Steamiin, Kuliin tai LBK Launcheriin.',
    extensionSource: 'Laajennuksen lähdekoodi ↗', deckySource: 'Steam Deck -versio ↗',
    trophyHelp: 'Ilmainen kampanjakoodi avaa ylimääräisen palkintokielen tähän selainprofiiliin.',
    promoContact: 'Pyydä kampanjakoodia X:ssä',
  },
  no: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lokaliseringsmerker for Steam Store og Steam Community.',
    tabDisplay: 'Visning', tabSteam: 'Steam-klient og LBK', tabInfo: 'Info og Støtte',
    display: 'Visning', pagesHelp: 'Status ved siden av spilltittelen', tilesHelp: 'Merker på synlige omslag',
    sources: 'Oversettelseskilder', kuliHelp: 'Fellesskapsoversettelser',
    lbkHelp: 'Valgfri lokal bro for LBK-katalogsjekk og 1-klikks start',
    lbkInstallInfo: 'Installer LBK Launcher på PC-en først og åpne den én gang for å synkronisere, koble deretter til den lokale broen.',
    checkAgain: 'Sjekk på nytt', openBridgeGuide: 'Konfigurer lokal LBK-bro eller Steam-klient',
    welcomeTitle: 'Alternativer for Steam-klient', welcomeBrowser: 'Åpne Steam i nettleser ↗',
    downloadLbk: 'Last ned LBK Launcher ↗', steamSetupTitle: 'Desktop Steam og Steam Deck',
    steamSetupFirst: 'Full Steam-klient (Millennium): dekker Bibliotek, omslag, Butikk, Samfunn, LBK-vindu og prestasjoner uten Extendium eller bro. Pakk ut til Steam\\millennium\\plugins\\steam-localization-badge og aktiver i Millennium.',
    steamSetupMillenniumGuide: 'Millennium-veiledning ↗', steamSetupMillenniumDownload: 'Last ned utgivelse ↗',
    steamSetupSecond: 'Standard Steam-klient (uten Millennium): åpne chrome://extensions/ eller Chrome Web Store i Steams innebygde nettleser og installer utvidelsen (fungerer på Butikk og Samfunn; Bibliotek krever Millennium).',
    steamSetupGuide: 'GitHub-veiledning ↗', steamSetupDownload: 'Last ned ZIP ↗',
    welcomeDeck: 'På Steam Deck? Installer Decky-plugin ↗',
    setupTitle: 'Valgfri lokal LBK-bro (kun for nettleser og standard Steam uten Millennium)',
    bridgeWhy: 'Trengs kun utenfor Millennium hvis du vil se lokal lbk.db/Workshop-status og starte LBK Launcher fra Steam-butikksider.',
    setupPython: 'Installer Python 3 (med py på Windows eller python3 med sqlite3 på macOS/Linux) og LBK Launcher.',
    pythonLink: 'Last ned Python ↗', downloadBridge: 'Last ned bropakken',
    extractBridge: 'og pakk ut ZIP-filen, for eksempel i Nedlastinger.',
    setupCommand: 'Kopier ID-en nedenfor, åpne den utpakkede mappen: kjør Install-LBK-Bridge.cmd på Windows eller sh install.sh i terminalen på macOS/Linux, lim inn ID-en og trykk Enter.',
    setupRefresh: 'Gå deretter tilbake til Visning og klikk Sjekk på nytt.',
    setupExample: 'Eksempel: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) eller sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID for denne utvidelsen:', copySetup: 'Kopier ID',
    bridgeHelp: 'Registreres per Windows-, macOS- eller Linux-bruker; leser kun den lokale LBK-databasen uten autostart.',
    supportTitle: 'Støtt prosjektet', supportHelp: 'Frivillig støtte til utviklingen av denne utvidelsen og Steam Deck-pluginen.',
    cryptoSupport: 'Støtt med kryptovaluta ↗', about: 'Om',
    aboutHelp: 'Forfatter: Yataktyni (GPL-3.0). Ikke tilknyttet Steam, Kuli eller LBK Launcher.',
    extensionSource: 'Kildekode for utvidelse ↗', deckySource: 'Steam Deck-versjon ↗',
    trophyHelp: 'En gratis kampanjekode låser opp et ekstra troféspråk for denne nettleserprofilen.',
    promoContact: 'Be om kampanjekode på X',
  },
  hu: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Honosítási jelvények a Steam Áruházhoz és a Steam Közösséghez.',
    tabDisplay: 'Megjelenés', tabSteam: 'Steam kliens és LBK', tabInfo: 'Infó és támogatás',
    display: 'Megjelenés', pagesHelp: 'Állapot a játék címe mellett', tilesHelp: 'Jelvények a látható borítókon',
    sources: 'Fordítási források', kuliHelp: 'Közösségi fordítások',
    lbkHelp: 'Opcionális helyi híd LBK katalógus-ellenőrzéshez és egykattintásos indításhoz',
    lbkInstallInfo: 'Először telepítsd az LBK Launchert a számítógépre és nyisd meg egyszer a szinkronizáláshoz, majd csatlakoztasd a helyi hidat.',
    checkAgain: 'Ellenőrzés újra', openBridgeGuide: 'Helyi LBK híd vagy Steam kliens beállítása',
    welcomeTitle: 'Steam kliens opciók', welcomeBrowser: 'Steam megnyitása böngészőben ↗',
    downloadLbk: 'LBK Launcher letöltése ↗', steamSetupTitle: 'Asztali Steam és Steam Deck',
    steamSetupFirst: 'Teljes Steam kliens (Millennium): lefedi a Könyvtárat, borítókat, Áruházat, Közösséget, LBK ablakot és teljesítményeket Extendium és híd nélkül. Csomagold ki a Steam\\millennium\\plugins\\steam-localization-badge mappába és engedélyezd a Millenniumban.',
    steamSetupMillenniumGuide: 'Millennium útmutató ↗', steamSetupMillenniumDownload: 'Kiadás letöltése ↗',
    steamSetupSecond: 'Normál Steam kliens (Millennium nélkül): nyisd meg a chrome://extensions/ oldalt vagy a Chrome Web Store-t a Steam beépített böngészőjében és telepítsd ezt a bővítményt (Áruházban és Közösségben működik; a Könyvtárhoz Millennium kell).',
    steamSetupGuide: 'GitHub útmutató ↗', steamSetupDownload: 'ZIP letöltése ↗',
    welcomeDeck: 'Steam Decken? Telepítsd a Decky plugint ↗',
    setupTitle: 'Opcionális helyi LBK híd (böngészőhöz és Millennium nélküli Steamhez)',
    bridgeWhy: 'Csak Millenniumon kívül szükséges, ha látni szeretnéd a helyi lbk.db/Workshop állapotot és elindítani az LBK Launchert a Steam Áruház oldalairól.',
    setupPython: 'Telepítsd a Python 3-at (Windows alatt py indítóval, macOS/Linux alatt sqlite3 támogatású python3 csomaggal) és az LBK Launchert.',
    pythonLink: 'Python letöltése ↗', downloadBridge: 'Hídcsomag letöltése',
    extractBridge: 'és csomagold ki a ZIP fájlt például a Letöltések mappába.',
    setupCommand: 'Másold ki az alábbi azonosítót, nyisd meg a kicsomagolt mappát: Windowson futtasd az Install-LBK-Bridge.cmd fájlt, macOS/Linuxon a terminálban a sh install.sh parancsot, illeszd be az ID-t és nyomj Entert.',
    setupRefresh: 'Siker után térj vissza a Megjelenés fülre és kattints az Ellenőrzés újra gombra.',
    setupExample: 'Példa: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) vagy sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'Bővítmény azonosítója:', copySetup: 'ID másolása',
    bridgeHelp: 'Windows, macOS vagy Linux felhasználónként regisztrálható; csak a helyi LBK adatbázist olvassa, háttérben nem indul el magától.',
    supportTitle: 'Projekt támogatása', supportHelp: 'Önkéntes támogatás a bővítmény és a Steam Deck verzió fejlesztéséhez.',
    cryptoSupport: 'Támogatás kriptovalutával ↗', about: 'Névjegy',
    aboutHelp: 'Szerző: Yataktyni (GPL-3.0). Nem áll kapcsolatban a Steammel, a Kulival vagy az LBK Launcherrel.',
    extensionSource: 'Bővítmény forráskódja ↗', deckySource: 'Steam Deck verzió ↗',
    trophyHelp: 'Ingyenes promóciós kód felold egy további trófeanyelvet ehhez a böngészőprofilhoz.',
    promoContact: 'Promóciós kód kérése X-en',
  },
  ro: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Insigne de localizare pentru Steam Store și Steam Community.',
    tabDisplay: 'Afișare', tabSteam: 'Client Steam și LBK', tabInfo: 'Info și Suport',
    display: 'Afișare', pagesHelp: 'Stare lângă titlul jocului', tilesHelp: 'Insigne pe coperțile vizibile',
    sources: 'Surse de traducere', kuliHelp: 'Traduceri ale comunității',
    lbkHelp: 'Punte locală opțională pentru verificarea catalogului LBK și lansare cu 1 clic',
    lbkInstallInfo: 'Instalează mai întâi LBK Launcher pe PC și deschide-l o dată pentru sincronizare, apoi conectează puntea locală.',
    checkAgain: 'Verifică din nou', openBridgeGuide: 'Configurează puntea LBK locală sau clientul Steam',
    welcomeTitle: 'Opțiuni client Steam', welcomeBrowser: 'Deschide Steam în browser ↗',
    downloadLbk: 'Descarcă LBK Launcher ↗', steamSetupTitle: 'Steam Desktop și Steam Deck',
    steamSetupFirst: 'Client Steam complet (Millennium): acoperă Biblioteca, coperțile, Magazinul, Comunitatea, fereastra LBK și realizările fără Extendium sau punte. Dezarhivează în Steam\\millennium\\plugins\\steam-localization-badge și activează în Millennium.',
    steamSetupMillenniumGuide: 'Ghid Millennium ↗', steamSetupMillenniumDownload: 'Descarcă versiunea ↗',
    steamSetupSecond: 'Client Steam standard (fără Millennium): deschide chrome://extensions/ sau Chrome Web Store în browserul integrat Steam și instalează această extensie (funcționează în Magazin și Comunitate; Biblioteca necesită Millennium).',
    steamSetupGuide: 'Ghid pe GitHub ↗', steamSetupDownload: 'Descarcă ZIP ↗',
    welcomeDeck: 'Pe Steam Deck? Instalează pluginul Decky ↗',
    setupTitle: 'Punte locală LBK opțională (doar pentru browser și Steam standard fără Millennium)',
    bridgeWhy: 'Necesară doar în afara Millennium dacă vrei să vezi starea locală lbk.db/Workshop și să pornești LBK Launcher din paginile Magazinului Steam.',
    setupPython: 'Instalează Python 3 (cu py pe Windows sau python3 cu sqlite3 pe macOS/Linux) și LBK Launcher.',
    pythonLink: 'Descarcă Python ↗', downloadBridge: 'Descarcă pachetul punte',
    extractBridge: 'și extrage arhiva ZIP, de exemplu în Descărcări.',
    setupCommand: 'Copiază ID-ul de mai jos, deschide folderul extras: pe Windows rulează Install-LBK-Bridge.cmd, pe macOS/Linux execută sh install.sh în terminal, lipește ID-ul și apasă Enter.',
    setupRefresh: 'După succes, revino la Afișare și apasă Verifică din nou.',
    setupExample: 'Exemplu: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) sau sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID-ul acestei extensii:', copySetup: 'Copiază ID',
    bridgeHelp: 'Se înregistrează per utilizator Windows, macOS sau Linux; citește doar baza locală LBK fără pornire automată.',
    supportTitle: 'Susține proiectul', supportHelp: 'Sprijin voluntar pentru dezvoltarea acestei extensii și a pluginului Steam Deck.',
    cryptoSupport: 'Susține cu criptomonede ↗', about: 'Despre',
    aboutHelp: 'Autor: Yataktyni (GPL-3.0). Neafiliat cu Steam, Kuli sau LBK Launcher.',
    extensionSource: 'Cod sursă extensie ↗', deckySource: 'Versiune Steam Deck ↗',
    trophyHelp: 'Un cod promoțional gratuit deblochează o limbă trofeu suplimentară pentru acest profil.',
    promoContact: 'Solicită cod promoțional pe X',
  },
  bg: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Значки за локализация за Steam Store и Steam Community.',
    tabDisplay: 'Показване', tabSteam: 'Steam клиент и LBK', tabInfo: 'Инфо и поддръжка',
    display: 'Показване', pagesHelp: 'Статус до заглавието на играта', tilesHelp: 'Значки върху видимите корици',
    sources: 'Източници на преводи', kuliHelp: 'Преводи от общността',
    lbkHelp: 'Опционален локален мост за проверка на LBK каталога и стартиране с 1 клик',
    lbkInstallInfo: 'Първо инсталирайте LBK Launcher на компютъра и го отворете веднъж за синхронизация, след което свържете локалния мост.',
    checkAgain: 'Провери отново', openBridgeGuide: 'Настрой локален LBK мост или Steam клиент',
    welcomeTitle: 'Варианти за Steam клиент', welcomeBrowser: 'Отвори Steam в браузъра ↗',
    downloadLbk: 'Изтегли LBK Launcher ↗', steamSetupTitle: 'Настолен Steam и Steam Deck',
    steamSetupFirst: 'Пълен Steam клиент (Millennium): покрива Библиотеката, кориците, Магазина, Общността, модала LBK и постиженията без Extendium и мост. Разархивирайте в Steam\\millennium\\plugins\\steam-localization-badge и активирайте в Millennium.',
    steamSetupMillenniumGuide: 'Ръководство за Millennium ↗', steamSetupMillenniumDownload: 'Изтегли версията ↗',
    steamSetupSecond: 'Стандартен Steam клиент (без Millennium): отворете chrome://extensions/ или Chrome Web Store във вградения браузър на Steam и инсталирайте това разширение (работи в Магазина и Общността; Библиотеката изисква Millennium).',
    steamSetupGuide: 'Ръководство в GitHub ↗', steamSetupDownload: 'Изтегли ZIP ↗',
    welcomeDeck: 'На Steam Deck? Инсталирайте Decky плъгина ↗',
    setupTitle: 'Опционален локален LBK мост (само за браузър и стандартен Steam без Millennium)',
    bridgeWhy: 'Необходим е само извън Millennium, ако искате да виждате локалните преводи lbk.db/Workshop и да стартирате LBK Launcher от страниците в Steam Store.',
    setupPython: 'Инсталирайте Python 3 (с py под Windows или python3 със sqlite3 под macOS/Linux) и LBK Launcher.',
    pythonLink: 'Изтегли Python ↗', downloadBridge: 'Изтеглете пакета за моста',
    extractBridge: 'и разархивирайте ZIP файла, например в Изтегляния.',
    setupCommand: 'Копирайте ID по-долу, отворете разархивираната папка: под Windows стартирайте Install-LBK-Bridge.cmd, под macOS/Linux изпълнете sh install.sh в терминал, поставете ID и натиснете Enter.',
    setupRefresh: 'След успех се върнете в Показване и натиснете Провери отново.',
    setupExample: 'Пример: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) или sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID на разширението:', copySetup: 'Копирай ID',
    bridgeHelp: 'Регистрира се за текущия потребител на Windows, macOS или Linux; само чете локалната база LBK без фоново автостартиране.',
    supportTitle: 'Подкрепете проекта', supportHelp: 'Доброволна подкрепа за развитието на разширението и версията за Steam Deck.',
    cryptoSupport: 'Подкрепете с криптовалута ↗', about: 'За проекта',
    aboutHelp: 'Автор: Yataktyni (GPL-3.0). Не е свързано със Steam, Kuli или LBK Launcher.',
    extensionSource: 'Код на разширението ↗', deckySource: 'Версия за Steam Deck ↗',
    trophyHelp: 'Безплатен промо код отключва допълнителен трофеен език за този профил.',
    promoContact: 'Поискайте промо код в X',
  },
  el: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Σήματα τοπικοποίησης για το Steam Store και το Steam Community.',
    tabDisplay: 'Εμφάνιση', tabSteam: 'Πελάτης Steam & LBK', tabInfo: 'Πληροφορίες & Υποστήριξη',
    display: 'Εμφάνιση', pagesHelp: 'Κατάσταση δίπλα στον τίτλο του παιχνιδιού', tilesHelp: 'Σήματα στα ορατά εξώφυλλα',
    sources: 'Πηγές μεταφράσεων', kuliHelp: 'Μεταφράσεις κοινότητας',
    lbkHelp: 'Προαιρετική τοπική γέφυρα για έλεγχο καταλόγου LBK και εκκίνηση με 1 κλικ',
    lbkInstallInfo: 'Εγκαταστήστε πρώτα το LBK Launcher στον υπολογιστή και ανοίξτε το μία φορά για συγχρονισμό, έπειτα συνδέστε την τοπική γέφυρα.',
    checkAgain: 'Έλεγχος ξανά', openBridgeGuide: 'Ρύθμιση τοπικής γέφυρας LBK ή πελάτη Steam',
    welcomeTitle: 'Επιλογές πελάτη Steam', welcomeBrowser: 'Άνοιγμα Steam στο πρόγραμμα περιήγησης ↗',
    downloadLbk: 'Λήψη LBK Launcher ↗', steamSetupTitle: 'Steam υπολογιστή & Steam Deck',
    steamSetupFirst: 'Πλήρης πελάτης Steam (Millennium): καλύπτει Βιβλιοθήκη, εξώφυλλα, Κατάστημα, Κοινότητα, παράθυρο LBK και επιτεύγματα χωρίς Extendium ή γέφυρα. Αποσυμπιέστε στον φάκελο Steam\\millennium\\plugins\\steam-localization-badge και ενεργοποιήστε στο Millennium.',
    steamSetupMillenniumGuide: 'Οδηγός Millennium ↗', steamSetupMillenniumDownload: 'Λήψη έκδοσης ↗',
    steamSetupSecond: 'Τυπικός πελάτης Steam (χωρίς Millennium): ανοίξτε chrome://extensions/ ή Chrome Web Store στον ενσωματωμένο browser του Steam και εγκαταστήστε αυτή την επέκταση (λειτουργεί σε Κατάστημα & Κοινότητα· η Βιβλιοθήκη απαιτεί Millennium).',
    steamSetupGuide: 'Οδηγός στο GitHub ↗', steamSetupDownload: 'Λήψη ZIP ↗',
    welcomeDeck: 'Σε Steam Deck; Εγκαταστήστε το πρόσθετο Decky ↗',
    setupTitle: 'Προαιρετική τοπική γέφυρα LBK (μόνο για browser & τυπικό Steam χωρίς Millennium)',
    bridgeWhy: 'Χρειάζεται μόνο εκτός Millennium αν θέλετε να βλέπετε τοπικές μεταφράσεις lbk.db/Workshop και να εκκινείτε το LBK Launcher από σελίδες του Steam Store.',
    setupPython: 'Εγκαταστήστε Python 3 (με py στα Windows ή python3 με sqlite3 σε macOS/Linux) και LBK Launcher.',
    pythonLink: 'Λήψη Python ↗', downloadBridge: 'Λήψη πακέτου γέφυρας',
    extractBridge: 'και αποσυμπιέστε το ZIP, π.χ. στον φάκελο Λήψεις.',
    setupCommand: 'Αντιγράψτε το παρακάτω ID, ανοίξτε τον φάκελο: στα Windows εκτελέστε Install-LBK-Bridge.cmd, σε macOS/Linux εκτελέστε sh install.sh στο τερματικό, επικολλήστε το ID και πατήστε Enter.',
    setupRefresh: 'Μετά την επιτυχία, επιστρέψτε στην Εμφάνιση και πατήστε Έλεγχος ξανά.',
    setupExample: 'Παράδειγμα: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) ή sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID αυτής της επέκτασης:', copySetup: 'Αντιγραφή ID',
    bridgeHelp: 'Καταχωρείται ανά χρήστη Windows, macOS ή Linux· διαβάζει μόνο την τοπική βάση LBK χωρίς αυτόματη εκκίνηση.',
    supportTitle: 'Υποστηρίξτε το έργο', supportHelp: 'Εθελοντική υποστήριξη για την ανάπτυξη της επέκτασης και της έκδοσης Steam Deck.',
    cryptoSupport: 'Υποστήριξη με κρυπτονομίσματα ↗', about: 'Σχετικά',
    aboutHelp: 'Δημιουργός: Yataktyni (GPL-3.0). Δεν συνδέεται με Steam, Kuli ή LBK Launcher.',
    extensionSource: 'Πηγαίος κώδικας ↗', deckySource: 'Έκδοση Steam Deck ↗',
    trophyHelp: 'Ένας δωρεάν κωδικός προσφοράς ξεκλειδώνει μια επιπλέον γλώσσα τροπαίου για αυτό το προφίλ.',
    promoContact: 'Ζητήστε κωδικό προσφοράς στο X',
  },
  ar: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'شارات التعريب والترجمة لمتجر ومجتمع Steam.',
    tabDisplay: 'العرض', tabSteam: 'عميل Steam و LBK', tabInfo: 'معلومات ودعم',
    display: 'العرض', pagesHelp: 'الحالة بجانب عنوان اللعبة', tilesHelp: 'الشارات على الأغلفة الظاهرة',
    sources: 'مصادر الترجمة', kuliHelp: 'ترجمات المجتمع',
    lbkHelp: 'جسر محلي اختياري للتحقق من كتالوج LBK والتشغيل بنقرة واحدة',
    lbkInstallInfo: 'ثبّت LBK Launcher على جهازك أولاً وافتحه مرة واحدة للمزامنة، ثم صِل الجسر المحلي.',
    checkAgain: 'إعادة الفحص', openBridgeGuide: 'إعداد الجسر المحلي LBK أو عميل Steam',
    welcomeTitle: 'خيارات عميل Steam', welcomeBrowser: 'فتح Steam في المتصفح ↗',
    downloadLbk: 'تنزيل LBK Launcher ↗', steamSetupTitle: 'Steam لسطح المكتب و Steam Deck',
    steamSetupFirst: 'عميل Steam الكامل (Millennium): يغطي المكتبة والأغلفة والمتجر والمجتمع ونافذة LBK والإنجازات دون Extendium أو جسر. فك الضغط في Steam\\millennium\\plugins\\steam-localization-badge وفعّله في Millennium.',
    steamSetupMillenniumGuide: 'دليل Millennium ↗', steamSetupMillenniumDownload: 'تنزيل الإصدار ↗',
    steamSetupSecond: 'عميل Steam العادي (بدون Millennium): افتح chrome://extensions/ أو سوق Chrome الإلكتروني داخل متصفح Steam المدمج وثبّت هذه الإضافة (تعمل في المتجر والمجتمع؛ المكتبة تتطلب Millennium).',
    steamSetupGuide: 'دليل GitHub ↗', steamSetupDownload: 'تنزيل ZIP ↗',
    welcomeDeck: 'على Steam Deck؟ ثبّت إضافة Decky ↗',
    setupTitle: 'جسر LBK المحلي الاختياري (للمتصفح و Steam العادي بدون Millennium فقط)',
    bridgeWhy: 'مطلوب فقط خارج Millennium إذا أردت عرض حالة lbk.db أو Workshop المحلية وتشغيل LBK Launcher مباشرة من صفحات متجر Steam.',
    setupPython: 'ثبّت Python 3 (مع المشغّل py على ويندوز أو python3 مع sqlite3 على macOS/Linux) و LBK Launcher.',
    pythonLink: 'تنزيل Python ↗', downloadBridge: 'تنزيل حزمة الجسر',
    extractBridge: 'وفك ضغط ملف ZIP في مجلد التنزيلات مثلا.',
    setupCommand: 'انسخ المعرّف أدناه وافتح المجلد المستخرج: في ويندوز شغّل Install-LBK-Bridge.cmd، وفي macOS أو Linux نفّذ sh install.sh في الطرفية والصق المعرّف ثم اضغط Enter.',
    setupRefresh: 'بعد النجاح عُد إلى تبويب العرض واضغط إعادة الفحص.',
    setupExample: 'مثال: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) أو sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'معرّف هذه الإضافة:', copySetup: 'نسخ المعرّف',
    bridgeHelp: 'يُسجَّل لمستخدم Windows أو macOS أو Linux الحالي؛ يقرأ قاعدة LBK المحلية فقط دون تشغيل تلقائي في الخلفية.',
    supportTitle: 'ادعم المشروع', supportHelp: 'دعم طوعي لتطوير هذه الإضافة وإصدار Steam Deck.',
    cryptoSupport: 'الدعم بالعملات الرقمية ↗', about: 'حول',
    aboutHelp: 'المؤلف: Yataktyni (GPL-3.0). غير تابع لـ Steam أو Kuli أو LBK Launcher.',
    extensionSource: 'كود الإضافة ↗', deckySource: 'إصدار Steam Deck ↗',
    trophyHelp: 'يفتح رمز الترويج المجاني لغة كأس إضافية لملف المتصفح هذا.',
    promoContact: 'اطلب رمز الترويج على X',
  },
  th: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'ป้ายแสดงภาษาสำหรับร้านค้า Steam และชุมชน Steam',
    tabDisplay: 'การแสดงผล', tabSteam: 'ไคลเอนต์ Steam & LBK', tabInfo: 'ข้อมูลและสนับสนุน',
    display: 'การแสดงผล', pagesHelp: 'สถานะข้างชื่อเกม', tilesHelp: 'ป้ายบนหน้าปกที่มองเห็น',
    sources: 'แหล่งคำแปล', kuliHelp: 'คำแปลจากชุมชน',
    lbkHelp: 'บริดจ์ในเครื่องแบบเลือกได้สำหรับเช็กแคตตาล็อก LBK และเปิดในคลิกเดียว',
    lbkInstallInfo: 'ติดตั้ง LBK Launcher บนพีซีของคุณก่อนแล้วเปิดหนึ่งครั้งเพื่อซิงค์ จากนั้นเชื่อมต่อบริดจ์ในเครื่อง',
    checkAgain: 'ตรวจสอบอีกครั้ง', openBridgeGuide: 'ตั้งค่าบริดจ์ LBK หรือไคลเอนต์ Steam',
    welcomeTitle: 'ตัวเลือกไคลเอนต์ Steam', welcomeBrowser: 'เปิด Steam ในเบราว์เซอร์ ↗',
    downloadLbk: 'ดาวน์โหลด LBK Launcher ↗', steamSetupTitle: 'Steam เดสก์ท็อป & Steam Deck',
    steamSetupFirst: 'ไคลเอนต์ Steam เต็มรูปแบบ (Millennium): ครอบคลุมคลัง ปก ร้านค้า ชุมชน หน้าต่าง LBK และความสำเร็จโดยไม่ต้องใช้ Extendium หรือบริดจ์ แตกไฟล์ไปที่ Steam\\millennium\\plugins\\steam-localization-badge แล้วเปิดใช้งานใน Millennium',
    steamSetupMillenniumGuide: 'คู่มือ Millennium ↗', steamSetupMillenniumDownload: 'ดาวน์โหลดเวอร์ชัน ↗',
    steamSetupSecond: 'ไคลเอนต์ Steam ปกติ (ไม่มี Millennium): เปิด chrome://extensions/ หรือ Chrome Web Store ในเบราว์เซอร์ของ Steam แล้วติดตั้งส่วนขยายนี้ (ใช้ได้ในร้านค้าและชุมชน คลังเกมต้องใช้ Millennium)',
    steamSetupGuide: 'คู่มือ GitHub ↗', steamSetupDownload: 'ดาวน์โหลด ZIP ↗',
    welcomeDeck: 'บน Steam Deck? ติดตั้งปลั๊กอิน Decky ↗',
    setupTitle: 'บริดจ์ LBK ในเครื่องแบบเลือกได้ (สำหรับเบราว์เซอร์และ Steam ปกติเท่านั้น)',
    bridgeWhy: 'จำเป็นเฉพาะเมื่อใช้งานนอก Millennium เพื่อดูสถานะ lbk.db/Workshop และเปิด LBK Launcher จากหน้าร้านค้า Steam',
    setupPython: 'ติดตั้ง Python 3 (Windows มี py หรือ macOS/Linux ที่รองรับ sqlite3) และ LBK Launcher',
    pythonLink: 'ดาวน์โหลด Python ↗', downloadBridge: 'ดาวน์โหลดแพ็กเกจบริดจ์',
    extractBridge: 'แล้วแตกไฟล์ ZIP เช่นในโฟลเดอร์ดาวน์โหลด',
    setupCommand: 'คัดลอก ID ด้านล่าง เปิดโฟลเดอร์ที่แตกไฟล์: Windows รัน Install-LBK-Bridge.cmd ส่วน macOS/Linux รัน sh install.sh ในเทอร์มินัล วาง ID แล้วกด Enter',
    setupRefresh: 'เมื่อสำเร็จให้กลับมาที่แท็บ การแสดงผล แล้วกด ตรวจสอบอีกครั้ง',
    setupExample: 'ตัวอย่าง: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) หรือ sh ./install.sh (macOS / Linux)',
    extensionIdLabel: 'ID ของส่วนขยายนี้:', copySetup: 'คัดลอก ID',
    bridgeHelp: 'ลงทะเบียนแยกตามผู้ใช้ Windows, macOS หรือ Linux อ่านเฉพาะฐานข้อมูล LBK ในเครื่องโดยไม่รันเบื้องหลังอัตโนมัติ',
    supportTitle: 'สนับสนุนโปรเจกต์', supportHelp: 'สนับสนุนการพัฒนาส่วนขยายนี้และปลั๊กอิน Steam Deck ตามสมัครใจ',
    cryptoSupport: 'สนับสนุนด้วยคริปโต ↗', about: 'เกี่ยวกับ',
    aboutHelp: 'ผู้พัฒนา: Yataktyni (GPL-3.0) ไม่มีส่วนเกี่ยวข้องกับ Steam, Kuli หรือ LBK Launcher',
    extensionSource: 'ซอร์สโค้ดส่วนขยาย ↗', deckySource: 'เวอร์ชัน Steam Deck ↗',
    trophyHelp: 'โค้ดโปรโมชันฟรีจะปลดล็อกภาษาถ้วยรางวัลเพิ่มเติมสำหรับโปรไฟล์เบราว์เซอร์นี้',
    promoContact: 'ขอโค้ดโปรโมชันบน X',
  },
  vi: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Huy hiệu ngôn ngữ cho Steam Store và Steam Community.',
    tabDisplay: 'Hiển thị', tabSteam: 'Ứng dụng Steam & LBK', tabInfo: 'Thông tin & Hỗ trợ',
    display: 'Hiển thị', pagesHelp: 'Trạng thái cạnh tên trò chơi', tilesHelp: 'Huy hiệu trên ảnh bìa đang hiển thị',
    sources: 'Nguồn bản dịch', kuliHelp: 'Bản dịch cộng đồng',
    lbkHelp: 'Cầu nối cục bộ tùy chọn để kiểm tra danh mục LBK và mở bằng 1 nhấp chuột',
    lbkInstallInfo: 'Hãy cài LBK Launcher trên PC trước và mở một lần để đồng bộ, sau đó kết nối cầu nối cục bộ.',
    checkAgain: 'Kiểm tra lại', openBridgeGuide: 'Thiết lập cầu nối LBK hoặc ứng dụng Steam',
    welcomeTitle: 'Tùy chọn ứng dụng Steam', welcomeBrowser: 'Mở Steam trong trình duyệt ↗',
    downloadLbk: 'Tải LBK Launcher ↗', steamSetupTitle: 'Steam Desktop & Steam Deck',
    steamSetupFirst: 'Ứng dụng Steam đầy đủ (Millennium): hỗ trợ Thư viện, ảnh bìa, Cửa hàng, Cộng đồng, hộp thoại LBK và thành tựu mà không cần Extendium hay cầu nối. Giải nén vào Steam\\millennium\\plugins\\steam-localization-badge và bật trong Millennium.',
    steamSetupMillenniumGuide: 'Hướng dẫn Millennium ↗', steamSetupMillenniumDownload: 'Tải bản phát hành ↗',
    steamSetupSecond: 'Ứng dụng Steam chuẩn (không có Millennium): mở chrome://extensions/ hoặc Chrome Web Store trong trình duyệt tích hợp của Steam và cài tiện ích này (hoạt động ở Cửa hàng và Cộng đồng; Thư viện cần Millennium).',
    steamSetupGuide: 'Hướng dẫn GitHub ↗', steamSetupDownload: 'Tải ZIP ↗',
    welcomeDeck: 'Trên Steam Deck? Cài plugin Decky ↗',
    setupTitle: 'Cầu nối LBK cục bộ tùy chọn (chỉ cho trình duyệt & Steam chuẩn không có Millennium)',
    bridgeWhy: 'Chỉ cần ngoài Millennium khi bạn muốn xem trạng thái lbk.db/Workshop cục bộ và mở LBK Launcher từ trang Cửa hàng Steam.',
    setupPython: 'Cài đặt Python 3 (kèm py trên Windows hoặc python3 với sqlite3 trên macOS/Linux) và LBK Launcher.',
    pythonLink: 'Tải Python ↗', downloadBridge: 'Tải gói cầu nối',
    extractBridge: 'và giải nén tệp ZIP, ví dụ vào thư mục Tải xuống.',
    setupCommand: 'Sao chép ID bên dưới, mở thư mục vừa giải nén: trên Windows chạy Install-LBK-Bridge.cmd, trên macOS/Linux chạy sh install.sh trong terminal, dán ID rồi nhấn Enter.',
    setupRefresh: 'Sau khi thành công, quay lại tab Hiển thị và chọn Kiểm tra lại.',
    setupExample: 'Ví dụ: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) hoặc sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID của tiện ích này:', copySetup: 'Sao chép ID',
    bridgeHelp: 'Đăng ký theo từng người dùng Windows, macOS hoặc Linux; chỉ đọc cơ sở dữ liệu LBK cục bộ, không tự khởi chạy nền.',
    supportTitle: 'Ủng hộ dự án', supportHelp: 'Hỗ trợ tự nguyện cho việc phát triển tiện ích này và plugin Steam Deck.',
    cryptoSupport: 'Ủng hộ bằng tiền mã hóa ↗', about: 'Giới thiệu',
    aboutHelp: 'Tác giả: Yataktyni (GPL-3.0). Không liên kết với Steam, Kuli hoặc LBK Launcher.',
    extensionSource: 'Mã nguồn tiện ích ↗', deckySource: 'Phiên bản Steam Deck ↗',
    trophyHelp: 'Mã khuyến mãi miễn phí mở khóa thêm ngôn ngữ danh hiệu cho hồ sơ trình duyệt này.',
    promoContact: 'Yêu cầu mã trên X',
  },
  id: {
    heroTitle: 'Steam Localization Badge', heroIntro: 'Lencana lokalisasi untuk Steam Store dan Steam Community.',
    tabDisplay: 'Tampilan', tabSteam: 'Klien Steam & LBK', tabInfo: 'Info & Dukungan',
    display: 'Tampilan', pagesHelp: 'Status di sebelah judul game', tilesHelp: 'Lencana pada sampul yang terlihat',
    sources: 'Sumber terjemahan', kuliHelp: 'Terjemahan komunitas',
    lbkHelp: 'Jembatan lokal opsional untuk cek katalog LBK dan luncurkan 1 klik',
    lbkInstallInfo: 'Instal LBK Launcher di PC Anda terlebih dahulu dan buka sekali untuk sinkronisasi, lalu hubungkan jembatan lokal.',
    checkAgain: 'Periksa lagi', openBridgeGuide: 'Atur jembatan LBK lokal atau klien Steam',
    welcomeTitle: 'Opsi Klien Steam', welcomeBrowser: 'Buka Steam di peramban ↗',
    downloadLbk: 'Unduh LBK Launcher ↗', steamSetupTitle: 'Steam Desktop & Steam Deck',
    steamSetupFirst: 'Klien Steam lengkap (Millennium): mencakup Perpustakaan, sampul, Toko, Komunitas, modal LBK, dan pencapaian tanpa Extendium atau jembatan. Ekstrak ke Steam\\millennium\\plugins\\steam-localization-badge dan aktifkan di Millennium.',
    steamSetupMillenniumGuide: 'Panduan Millennium ↗', steamSetupMillenniumDownload: 'Unduh rilis ↗',
    steamSetupSecond: 'Klien Steam standar (tanpa Millennium): buka chrome://extensions/ atau Chrome Web Store di peramban bawaan Steam dan pasang ekstensi ini (berfungsi di Toko dan Komunitas; Perpustakaan butuh Millennium).',
    steamSetupGuide: 'Panduan GitHub ↗', steamSetupDownload: 'Unduh ZIP ↗',
    welcomeDeck: 'Di Steam Deck? Pasang plugin Decky ↗',
    setupTitle: 'Jembatan lokal LBK opsional (hanya untuk peramban & Steam standar tanpa Millennium)',
    bridgeWhy: 'Hanya diperlukan di luar Millennium jika ingin melihat status lbk.db/Workshop lokal dan membuka LBK Launcher langsung dari halaman Toko Steam.',
    setupPython: 'Pasang Python 3 (dengan py di Windows atau python3 dengan sqlite3 di macOS/Linux) dan LBK Launcher.',
    pythonLink: 'Unduh Python ↗', downloadBridge: 'Unduh paket jembatan',
    extractBridge: 'dan ekstrak ZIP, misalnya ke folder Unduhan.',
    setupCommand: 'Salin ID di bawah, buka folder hasil ekstrak: di Windows jalankan Install-LBK-Bridge.cmd, di macOS/Linux jalankan sh install.sh di terminal, tempel ID dan tekan Enter.',
    setupRefresh: 'Setelah berhasil, kembali ke Tampilan dan pilih Periksa lagi.',
    setupExample: 'Contoh: Downloads/lbk-setup/Install-LBK-Bridge.cmd (Windows) atau sh ./install.sh (macOS / Linux).',
    extensionIdLabel: 'ID ekstensi ini:', copySetup: 'Salin ID',
    bridgeHelp: 'Terdaftar per pengguna Windows, macOS, atau Linux; hanya membaca basis data LBK lokal tanpa jalan otomatis di latar belakang.',
    supportTitle: 'Dukung proyek', supportHelp: 'Dukungan sukarela untuk pengembangan ekstensi ini dan plugin Steam Deck.',
    cryptoSupport: 'Dukung dengan kripto ↗', about: 'Tentang',
    aboutHelp: 'Penulis: Yataktyni (GPL-3.0). Tidak berafiliasi dengan Steam, Kuli, atau LBK Launcher.',
    extensionSource: 'Kode sumber ekstensi ↗', deckySource: 'Versi Steam Deck ↗',
    trophyHelp: 'Kode promo gratis membuka bahasa piala tambahan untuk profil peramban ini.',
    promoContact: 'Minta kode promo di X',
  },
};
const messages = {
  uk: { checking: 'Перевіряємо...', invalid: 'Невірний формат промокоду.', success: 'Трофейну мову розблоковано.', failure: 'Не вдалося перевірити промокод. Спробуйте ще раз.', saved: 'Збережено. Оновіть сторінку Steam, щоб застосувати зміни.', saveError: 'Не вдалося зберегти налаштування.', loadError: 'Не вдалося завантажити налаштування.', copied: ' Скопійовано.', manual: ' Скопіюйте вручну:', bridgeChecking: 'Перевіряємо локальний міст...', bridgeMissing: 'Міст не підключений.', bridgeNoApp: 'Міст підключений. Протокол LBK не зареєстрований: перевірте встановлення лаунчера.', bridgeOk: 'Міст і локальний каталог LBK доступні.', bridgeUnknown: 'Міст підключений, але стан лаунчера визначити не вдалося.', bridgeNoCatalog: 'Міст підключений, але каталог LBK недоступний.' },
  en: { checking: 'Checking...', invalid: 'Invalid promo code format.', success: 'Trophy language unlocked.', failure: 'Could not verify the promo code. Try again.', saved: 'Saved. Refresh the Steam page to apply changes.', saveError: 'Could not save settings.', loadError: 'Could not load settings.', copied: ' Copied.', manual: ' Copy manually:', bridgeChecking: 'Checking the local bridge...', bridgeMissing: 'Bridge is not connected.', bridgeNoApp: 'Bridge connected. The LBK protocol is not registered; check the launcher installation.', bridgeOk: 'Bridge and local LBK catalog are available.', bridgeUnknown: 'Bridge connected, but launcher status is unknown.', bridgeNoCatalog: 'Bridge connected, but the LBK catalog is unavailable.' },
  ru: { checking: 'Проверяем...', invalid: 'Неверный формат промокода.', success: 'Трофейный язык разблокирован.', failure: 'Не удалось проверить промокод. Попробуйте еще раз.', saved: 'Сохранено. Обновите страницу Steam, чтобы применить изменения.', saveError: 'Не удалось сохранить настройки.', loadError: 'Не удалось загрузить настройки.', copied: ' Скопировано.', manual: ' Скопируйте вручную:', bridgeChecking: 'Проверяем локальный мост...', bridgeMissing: 'Мост не подключен.', bridgeNoApp: 'Мост подключен. Протокол LBK не зарегистрирован: проверьте установку лаунчера.', bridgeOk: 'Мост и локальный каталог LBK доступны.', bridgeUnknown: 'Мост подключен, но состояние лаунчера определить не удалось.', bridgeNoCatalog: 'Мост подключен, но каталог LBK недоступен.' },
  pl: { checking: 'Sprawdzanie...', invalid: 'Nieprawidłowy format kodu promocyjnego.', success: 'Odblokowano język trofealny.', failure: 'Nie udało się zweryfikować kodu promocyjnego. Spróbuj ponownie.', saved: 'Zapisano. Odśwież stronę Steam, aby zastosować zmiany.', saveError: 'Nie udało się zapisać ustawień.', loadError: 'Nie udało się wczytać ustawień.', copied: ' Skopiowano.', manual: ' Skopiuj ręcznie:', bridgeChecking: 'Sprawdzanie mostka...', bridgeMissing: 'Mostek nie jest połączony.', bridgeNoApp: 'Mostek połączony. Brak protokołu LBK.', bridgeOk: 'Mostek i lokalny katalog LBK są dostępne.', bridgeUnknown: 'Mostek połączony, status nieznany.', bridgeNoCatalog: 'Mostek połączony, katalog LBK niedostępny.' },
  cs: { checking: 'Kontrola...', invalid: 'Neplatný formát promo kódu.', success: 'Trofejní jazyk odemčen.', failure: 'Promo kód se nepodařilo ověřit. Zkuste to znovu.', saved: 'Uloženo. Obnovte stránku Steam pro použití změn.', saveError: 'Nastavení se nepodařilo uložit.', loadError: 'Nastavení se nepodařilo načíst.', copied: ' Zkopírováno.', manual: ' Zkopírujte ručně:', bridgeChecking: 'Kontrola můstku...', bridgeMissing: 'Můstek není připojen.', bridgeNoApp: 'Můstek připojen. Protokol LBK není registrován.', bridgeOk: 'Můstek a katalog LBK jsou dostupné.', bridgeUnknown: 'Můstek připojen, stav neznámý.', bridgeNoCatalog: 'Můstek připojen, katalog LBK nedostupný.' },
  tr: { checking: 'Kontrol ediliyor...', invalid: 'Geçersiz promosyon kodu biçimi.', success: 'Kupa dili açıldı.', failure: 'Promosyon kodu doğrulanamadı. Tekrar deneyin.', saved: 'Kaydedildi. Değişiklikler için Steam sayfasını yenileyin.', saveError: 'Ayarlar kaydedilemedi.', loadError: 'Ayarlar yüklenemedi.', copied: ' Kopyalandı.', manual: ' Elle kopyalayın:', bridgeChecking: 'Köprü kontrol ediliyor...', bridgeMissing: 'Köprü bağlı değil.', bridgeNoApp: 'Köprü bağlı. LBK protokolü kayıtlı değil.', bridgeOk: 'Köprü ve yerel LBK kataloğu hazır.', bridgeUnknown: 'Köprü bağlı, durum bilinmiyor.', bridgeNoCatalog: 'Köprü bağlı, LBK kataloğu kullanılamıyor.' },
  'pt-BR': { checking: 'Verificando...', invalid: 'Formato de código inválido.', success: 'Idioma de troféu desbloqueado.', failure: 'Não foi possível verificar o código. Tente novamente.', saved: 'Salvo. Atualize a página do Steam para aplicar.', saveError: 'Não foi possível salvar.', loadError: 'Não foi possível carregar.', copied: ' Copiado.', manual: ' Copie manualmente:', bridgeChecking: 'Verificando ponte...', bridgeMissing: 'Ponte desconectada.', bridgeNoApp: 'Ponte conectada. Protocolo LBK ausente.', bridgeOk: 'Ponte e catálogo LBK disponíveis.', bridgeUnknown: 'Ponte conectada, estado desconhecido.', bridgeNoCatalog: 'Ponte conectada, catálogo LBK indisponível.' },
  pt: { checking: 'A verificar...', invalid: 'Formato de código inválido.', success: 'Idioma de troféu desbloqueado.', failure: 'Não foi possível verificar o código. Tente novamente.', saved: 'Guardado. Atualize a página Steam para aplicar.', saveError: 'Não foi possível guardar.', loadError: 'Não foi possível carregar.', copied: ' Copiado.', manual: ' Copie manualmente:', bridgeChecking: 'A verificar ponte...', bridgeMissing: 'Ponte desligada.', bridgeNoApp: 'Ponte ligada. Protocolo LBK em falta.', bridgeOk: 'Ponte e catálogo LBK disponíveis.', bridgeUnknown: 'Ponte ligada, estado desconhecido.', bridgeNoCatalog: 'Ponte ligada, catálogo LBK indisponível.' },
  es: { checking: 'Comprobando...', invalid: 'Formato de código no válido.', success: 'Idioma de trofeo desbloqueado.', failure: 'No se pudo verificar el código. Inténtalo de nuevo.', saved: 'Guardado. Actualiza la página de Steam para aplicar.', saveError: 'No se pudo guardar.', loadError: 'No se pudo cargar.', copied: ' Copiado.', manual: ' Copia manualmente:', bridgeChecking: 'Comprobando puente...', bridgeMissing: 'Puente desconectado.', bridgeNoApp: 'Puente conectado. Falta el protocolo LBK.', bridgeOk: 'Puente y catálogo LBK disponibles.', bridgeUnknown: 'Puente conectado, estado desconocido.', bridgeNoCatalog: 'Puente conectado, catálogo LBK no disponible.' },
  'es-419': { checking: 'Comprobando...', invalid: 'Formato de código inválido.', success: 'Idioma de trofeo desbloqueado.', failure: 'No se pudo verificar el código. Intenta de nuevo.', saved: 'Guardado. Recarga la página de Steam para aplicar.', saveError: 'No se pudo guardar.', loadError: 'No se pudo cargar.', copied: ' Copiado.', manual: ' Copia manualmente:', bridgeChecking: 'Comprobando puente...', bridgeMissing: 'Puente no conectado.', bridgeNoApp: 'Puente conectado. Falta el protocolo LBK.', bridgeOk: 'Puente y catálogo LBK disponibles.', bridgeUnknown: 'Puente conectado, estado desconocido.', bridgeNoCatalog: 'Puente conectado, catálogo LBK no disponible.' },
  de: { checking: 'Wird geprüft...', invalid: 'Ungültiges Code-Format.', success: 'Trophäensprache freigeschaltet.', failure: 'Code konnte nicht geprüft werden. Erneut versuchen.', saved: 'Gespeichert. Steam-Seite zum Übernehmen neu laden.', saveError: 'Speichern fehlgeschlagen.', loadError: 'Laden fehlgeschlagen.', copied: ' Kopiert.', manual: ' Manuell kopieren:', bridgeChecking: 'Brücke wird geprüft...', bridgeMissing: 'Brücke nicht verbunden.', bridgeNoApp: 'Brücke verbunden. LBK-Protokoll fehlt.', bridgeOk: 'Brücke und LBK-Katalog verfügbar.', bridgeUnknown: 'Brücke verbunden, Status unbekannt.', bridgeNoCatalog: 'Brücke verbunden, LBK-Katalog nicht verfügbar.' },
  fr: { checking: 'Vérification...', invalid: 'Format de code invalide.', success: 'Langue trophée débloquée.', failure: 'Impossible de vérifier le code. Réessayez.', saved: 'Enregistré. Actualisez la page Steam pour appliquer.', saveError: 'Impossible d\'enregistrer.', loadError: 'Impossible de charger.', copied: ' Copié.', manual: ' Copier manuellement :', bridgeChecking: 'Vérification du pont...', bridgeMissing: 'Pont non connecté.', bridgeNoApp: 'Pont connecté. Protocole LBK absent.', bridgeOk: 'Pont et catalogue LBK disponibles.', bridgeUnknown: 'Pont connecté, statut inconnu.', bridgeNoCatalog: 'Pont connecté, catalogue LBK indisponible.' },
  it: { checking: 'Verifica...', invalid: 'Formato codice non valido.', success: 'Lingua trofeo sbloccata.', failure: 'Impossibile verificare il codice. Riprova.', saved: 'Salvato. Ricarica la pagina Steam per applicare.', saveError: 'Impossibile salvare.', loadError: 'Impossibile caricare.', copied: ' Copiato.', manual: ' Copia manualmente:', bridgeChecking: 'Verifica ponte...', bridgeMissing: 'Ponte non connesso.', bridgeNoApp: 'Ponte connesso. Protocollo LBK assente.', bridgeOk: 'Ponte e catalogo LBK disponibili.', bridgeUnknown: 'Ponte connesso, stato sconosciuto.', bridgeNoCatalog: 'Ponte connesso, catalogo LBK non disponibile.' },
  ja: { checking: '確認中...', invalid: 'コードの形式が無効です。', success: 'トロフィー言語を解除しました。', failure: 'コードを確認できませんでした。再試行してください。', saved: '保存しました。反映するには Steam ページを更新してください。', saveError: '保存できませんでした。', loadError: '読み込めませんでした。', copied: ' コピーしました。', manual: ' 手動でコピー:', bridgeChecking: 'ブリッジを確認中...', bridgeMissing: 'ブリッジ未接続。', bridgeNoApp: 'ブリッジ接続済み。LBK プロトコル未登録。', bridgeOk: 'ブリッジと LBK カタログが利用可能です。', bridgeUnknown: 'ブリッジ接続済み（状態不明）。', bridgeNoCatalog: 'ブリッジ接続済み（LBK カタログ利用不可）。' },
  ko: { checking: '확인 중...', invalid: '잘못된 프로모션 코드 형식입니다.', success: '트로피 언어가 잠금 해제되었습니다.', failure: '코드를 확인하지 못했습니다. 다시 시도하세요.', saved: '저장되었습니다. 적용하려면 Steam 페이지를 새로 고치세요.', saveError: '설정을 저장하지 못했습니다.', loadError: '설정을 불러오지 못했습니다.', copied: ' 복사되었습니다.', manual: ' 수동 복사:', bridgeChecking: '브리지 확인 중...', bridgeMissing: '브리지가 연결되지 않았습니다.', bridgeNoApp: '브리지 연결됨. LBK 프로토콜이 등록되지 않음.', bridgeOk: '브리지 및 로컬 LBK 카탈로그 사용 가능.', bridgeUnknown: '브리지 연결됨, 상태 알 수 없음.', bridgeNoCatalog: '브리지 연결됨, LBK 카탈로그 없음.' },
  'zh-CN': { checking: '验证中...', invalid: '兑换码格式无效。', success: '已解锁奖杯语言。', failure: '无法验证兑换码，请重试。', saved: '已保存。请刷新 Steam 页面以应用更改。', saveError: '无法保存设置。', loadError: '无法加载设置。', copied: ' 已复制。', manual: ' 请手动复制:', bridgeChecking: '正在检查桥接...', bridgeMissing: '桥接未连接。', bridgeNoApp: '桥接已连接，但未注册 LBK 协议。', bridgeOk: '桥接与本地 LBK 目录可用。', bridgeUnknown: '桥接已连接，状态未知。', bridgeNoCatalog: '桥接已连接，但 LBK 目录不可用。' },
  'zh-TW': { checking: '驗證中...', invalid: '兌換碼格式無效。', success: '已解鎖獎盃語言。', failure: '無法驗證兌換碼，請重試。', saved: '已儲存。請重新整理 Steam 頁面以套用變更。', saveError: '無法儲存設定。', loadError: '無法載入設定。', copied: ' 已複製。', manual: ' 請手動複製:', bridgeChecking: '正在檢查橋接...', bridgeMissing: '橋接未連線。', bridgeNoApp: '橋接已連線，但未註冊 LBK 協定。', bridgeOk: '橋接與本機 LBK 目錄可用。', bridgeUnknown: '橋接已連線，狀態未知。', bridgeNoCatalog: '橋接已連線，但 LBK 目錄無法使用。' },
  nl: { checking: 'Controleren...', invalid: 'Ongeldige promocode.', success: 'Trofeetaal ontgrendeld.', failure: 'Kan promocode niet verifiëren. Probeer opnieuw.', saved: 'Opgeslagen. Vernieuw de Steam-pagina om toe te passen.', saveError: 'Opslaan mislukt.', loadError: 'Laden mislukt.', copied: ' Gekopieerd.', manual: ' Handmatig kopiëren:', bridgeChecking: 'Bridge controleren...', bridgeMissing: 'Bridge niet verbonden.', bridgeNoApp: 'Bridge verbonden. LBK-protocol ontbreekt.', bridgeOk: 'Bridge en LBK-catalogus beschikbaar.', bridgeUnknown: 'Bridge verbonden, status onbekend.', bridgeNoCatalog: 'Bridge verbonden, LBK-catalogus niet beschikbaar.' },
  sv: { checking: 'Kontrollerar...', invalid: 'Ogiltigt kodformat.', success: 'Troféspråk upplåst.', failure: 'Kunde inte verifiera koden. Försök igen.', saved: 'Sparat. Ladda om Steam-sidan för att tillämpa.', saveError: 'Kunde inte spara.', loadError: 'Kunde inte läsa in.', copied: ' Kopierat.', manual: ' Kopiera manuellt:', bridgeChecking: 'Kontrollerar brygga...', bridgeMissing: 'Brygga inte ansluten.', bridgeNoApp: 'Brygga ansluten. LBK-protokoll saknas.', bridgeOk: 'Brygga och LBK-katalog tillgängliga.', bridgeUnknown: 'Brygga ansluten, okänd status.', bridgeNoCatalog: 'Brygga ansluten, LBK-katalog ej tillgänglig.' },
  da: { checking: 'Kontrollerer...', invalid: 'Ugyldigt kodeformat.', success: 'Trofæsprog låst op.', failure: 'Kunne ikke bekræfte koden. Prøv igen.', saved: 'Gemt. Genindlæs Steam-siden for at anvende.', saveError: 'Kunne ikke gemme.', loadError: 'Kunne ikke indlæse.', copied: ' Kopieret.', manual: ' Kopier manuelt:', bridgeChecking: 'Tjekker bro...', bridgeMissing: 'Bro ikke forbundet.', bridgeNoApp: 'Bro forbundet. LBK-protokol mangler.', bridgeOk: 'Bro og LBK-katalog tilgængelige.', bridgeUnknown: 'Bro forbundet, ukendt status.', bridgeNoCatalog: 'Bro forbundet, LBK-katalog ikke tilgængeligt.' },
  fi: { checking: 'Tarkistetaan...', invalid: 'Virheellinen koodimuoto.', success: 'Palkintokieli avattu.', failure: 'Koodia ei voitu tarkistaa. Yritä uudelleen.', saved: 'Tallennettu. Päivitä Steam-sivu ottaaksesi käyttöön.', saveError: 'Tallennus epäonnistui.', loadError: 'Lataus epäonnistui.', copied: ' Kopioitu.', manual: ' Kopioi käsin:', bridgeChecking: 'Tarkistetaan siltaa...', bridgeMissing: 'Siltaa ei ole yhdistetty.', bridgeNoApp: 'Silta yhdistetty. LBK-protokolla puuttuu.', bridgeOk: 'Silta ja LBK-luettelo käytettävissä.', bridgeUnknown: 'Silta yhdistetty, tila tuntematon.', bridgeNoCatalog: 'Silta yhdistetty, LBK-luettelo ei saatavilla.' },
  no: { checking: 'Sjekker...', invalid: 'Ugyldig kodeformat.', success: 'Troféspråk låst opp.', failure: 'Kunne ikke bekrefte koden. Prøv igjen.', saved: 'Lagret. Last inn Steam-siden på nytt for å bruke.', saveError: 'Kunne ikke lagre.', loadError: 'Kunne ikke laste inn.', copied: ' Kopiert.', manual: ' Kopier manuelt:', bridgeChecking: 'Sjekker bro...', bridgeMissing: 'Bro ikke tilkoblet.', bridgeNoApp: 'Bro tilkoblet. LBK-protokoll mangler.', bridgeOk: 'Bro og LBK-katalog tilgjengelig.', bridgeUnknown: 'Bro tilkoblet, ukjent status.', bridgeNoCatalog: 'Bro tilkoblet, LBK-katalog utilgjengelig.' },
  hu: { checking: 'Ellenőrzés...', invalid: 'Érvénytelen kódformátum.', success: 'Trófeanyelv feloldva.', failure: 'Nem sikerült ellenőrizni a kódot. Próbáld újra.', saved: 'Mentve. Frissítsd a Steam oldalt az alkalmazáshoz.', saveError: 'Mentés sikertelen.', loadError: 'Betöltés sikertelen.', copied: ' Másolva.', manual: ' Másold kézzel:', bridgeChecking: 'Híd ellenőrzése...', bridgeMissing: 'Híd nincs csatlakoztatva.', bridgeNoApp: 'Híd csatlakoztatva. LBK protokoll hiányzik.', bridgeOk: 'Híd és LBK katalógus elérhető.', bridgeUnknown: 'Híd csatlakoztatva, állapot ismeretlen.', bridgeNoCatalog: 'Híd csatlakoztatva, LBK katalógus nem elérhető.' },
  ro: { checking: 'Se verifică...', invalid: 'Format cod invalid.', success: 'Limba trofeu deblocată.', failure: 'Codul nu a putut fi verificat. Încearcă din nou.', saved: 'Salvat. Reîncarcă pagina Steam pentru aplicare.', saveError: 'Nu s-a putut salva.', loadError: 'Nu s-a putut încărca.', copied: ' Copiat.', manual: ' Copiază manual:', bridgeChecking: 'Se verifică puntea...', bridgeMissing: 'Puntea nu este conectată.', bridgeNoApp: 'Punte conectată. Lipsește protocolul LBK.', bridgeOk: 'Puntea și catalogul LBK sunt disponibile.', bridgeUnknown: 'Punte conectată, stare necunoscută.', bridgeNoCatalog: 'Punte conectată, catalog LBK indisponibil.' },
  bg: { checking: 'Проверка...', invalid: 'Невалиден формат на кода.', success: 'Трофейният език е отключен.', failure: 'Кодът не можа да бъде проверен. Опитайте отново.', saved: 'Запазено. Презаредете страницата в Steam.', saveError: 'Неуспешен запис.', loadError: 'Неуспешно зареждане.', copied: ' Копирано.', manual: ' Копирайте ръчно:', bridgeChecking: 'Проверка на моста...', bridgeMissing: 'Мостът не е свързан.', bridgeNoApp: 'Мостът е свързан. Липсва LBK протокол.', bridgeOk: 'Мостът и LBK каталогът са налични.', bridgeUnknown: 'Мостът е свързан, статусът е неизвестен.', bridgeNoCatalog: 'Мостът е свързан, LBK каталогът не е наличен.' },
  el: { checking: 'Έλεγχος...', invalid: 'Μη έγκυρη μορφή κωδικού.', success: 'Η γλώσσα τροπαίου ξεκλειδώθηκε.', failure: 'Αδυναμία επαλήθευσης κωδικού. Δοκιμάστε ξανά.', saved: 'Αποθηκεύτηκε. Ανανεώστε τη σελίδα Steam.', saveError: 'Αποτυχία αποθήκευσης.', loadError: 'Αποτυχία φόρτωσης.', copied: ' Αντιγράφηκε.', manual: ' Αντιγράψτε χειροκίνητα:', bridgeChecking: 'Έλεγχος γέφυρας...', bridgeMissing: 'Η γέφυρα δεν είναι συνδεδεμένη.', bridgeNoApp: 'Γέφυρα συνδεδεμένη. Λείπει το πρωτόκολλο LBK.', bridgeOk: 'Γέφυρα και κατάλογος LBK διαθέσιμα.', bridgeUnknown: 'Γέφυρα συνδεδεμένη, άγνωστη κατάσταση.', bridgeNoCatalog: 'Γέφυρα συνδεδεμένη, κατάλογος LBK μη διαθέσιμος.' },
  ar: { checking: 'جارٍ التحقق...', invalid: 'تنسيق الرمز غير صالح.', success: 'تم فتح لغة الكأس.', failure: 'تعذّر التحقق من الرمز. حاول مرة أخرى.', saved: 'تم الحفظ. حدّث صفحة Steam لتطبيق التغييرات.', saveError: 'تعذّر الحفظ.', loadError: 'تعذّر التحميل.', copied: ' تم النسخ.', manual: ' انسخ يدوياً:', bridgeChecking: 'جارٍ فحص الجسر...', bridgeMissing: 'الجسر غير متصل.', bridgeNoApp: 'الجسر متصل، وبروتوكول LBK غير مسجل.', bridgeOk: 'الجسر وكتالوج LBK متاحان.', bridgeUnknown: 'الجسر متصل والحالة غير معروفة.', bridgeNoCatalog: 'الجسر متصل وكتالوج LBK غير متاح.' },
  th: { checking: 'กำลังตรวจสอบ...', invalid: 'รูปแบบโค้ดไม่ถูกต้อง', success: 'ปลดล็อกภาษาถ้วยรางวัลแล้ว', failure: 'ไม่สามารถตรวจสอบโค้ดได้ กรุณาลองใหม่', saved: 'บันทึกแล้ว รีเฟรชหน้า Steam เพื่อใช้งาน', saveError: 'ไม่สามารถบันทึกการตั้งค่า', loadError: 'ไม่สามารถโหลดการตั้งค่า', copied: ' คัดลอกแล้ว', manual: ' คัดลอกด้วยตนเอง:', bridgeChecking: 'กำลังตรวจสอบบริดจ์...', bridgeMissing: 'ไม่ได้เชื่อมต่อบริดจ์', bridgeNoApp: 'เชื่อมต่อบริดจ์แล้ว ไม่พบโปรโตคอล LBK', bridgeOk: 'บริดจ์และแคตตาล็อก LBK พร้อมใช้งาน', bridgeUnknown: 'เชื่อมต่อบริดจ์แล้ว ไม่ทราบสถานะ', bridgeNoCatalog: 'เชื่อมต่อบริดจ์แล้ว ไม่พบแคตตาล็อก LBK' },
  vi: { checking: 'Đang kiểm tra...', invalid: 'Định dạng mã không hợp lệ.', success: 'Đã mở khóa ngôn ngữ danh hiệu.', failure: 'Không thể xác minh mã. Vui lòng thử lại.', saved: 'Đã lưu. Tải lại trang Steam để áp dụng.', saveError: 'Không thể lưu cài đặt.', loadError: 'Không thể tải cài đặt.', copied: ' Đã sao chép.', manual: ' Sao chép thủ công:', bridgeChecking: 'Đang kiểm tra cầu nối...', bridgeMissing: 'Cầu nối chưa kết nối.', bridgeNoApp: 'Đã kết nối cầu nối. Thiếu giao thức LBK.', bridgeOk: 'Cầu nối và danh mục LBK khả dụng.', bridgeUnknown: 'Đã kết nối cầu nối, không rõ trạng thái.', bridgeNoCatalog: 'Đã kết nối cầu nối, danh mục LBK không khả dụng.' },
  id: { checking: 'Memeriksa...', invalid: 'Format kode tidak valid.', success: 'Bahasa piala terbuka.', failure: 'Gagal memverifikasi kode. Coba lagi.', saved: 'Tersimpan. Segarkan halaman Steam untuk menerapkan.', saveError: 'Gagal menyimpan.', loadError: 'Gagal memuat.', copied: ' Disalin.', manual: ' Salin manual:', bridgeChecking: 'Memeriksa jembatan...', bridgeMissing: 'Jembatan tidak terhubung.', bridgeNoApp: 'Jembatan terhubung. Protokol LBK belum terdaftar.', bridgeOk: 'Jembatan dan katalog LBK tersedia.', bridgeUnknown: 'Jembatan terhubung, status tidak diketahui.', bridgeNoCatalog: 'Jembatan terhubung, katalog LBK tidak tersedia.' },
};
let currentLang = 'uk';
const consentCopy = {
  en: {
    title: 'Privacy and badge activation',
    detail: 'To show language badges, this extension reads game IDs, titles and URLs from the Steam pages you visit. It queries Steam, and depending on your settings, Prystanok and Kuli; an optional unlocked trophy language uses Zone of Games. These services receive request data needed for lookups, including your IP address.',
    local: 'If enabled, the optional local LBK bridge reads the local translation catalog and installed-translation status. Promo activation sends your code and a random profile claim to the developer’s Cloudflare service.',
    policy: 'Privacy policy', enabled: 'Badges and lookups are enabled. Refresh Steam pages to apply.',
    disabled: 'Badges and lookups are disabled until you enable them.',
    enable: 'Enable badges', decline: 'Not now', revoke: 'Disable badges',
    promo: 'Activating sends your promo code and a random profile claim to the developer’s Cloudflare service, which uses your IP address for abuse prevention.',
  },
  uk: {
    title: 'Конфіденційність і ввімкнення бейджів',
    detail: 'Щоб показувати бейджі мов, розширення читає ідентифікатори, назви ігор та адреси відкритих сторінок Steam. Воно звертається до Steam, а залежно від налаштувань, до Ігрового пристанку та Kuli; опційна трофейна мова використовує Zone of Games. Ці сервіси отримують дані, потрібні для пошуку, зокрема вашу IP-адресу.',
    local: 'Якщо увімкнено, опційний локальний міст LBK читає локальний каталог і стан встановлених перекладів. Активація промокоду надсилає код і випадковий ідентифікатор профілю до сервісу розробника на Cloudflare.',
    policy: 'Політика конфіденційності', enabled: 'Бейджі та пошук увімкнено. Оновіть сторінки Steam, щоб застосувати зміни.',
    disabled: 'Бейджі та пошук вимкнено, доки ви їх не ввімкнете.',
    enable: 'Увімкнути бейджі', decline: 'Не зараз', revoke: 'Вимкнути бейджі',
    promo: 'Активація надсилає промокод і випадковий ідентифікатор профілю до сервісу розробника на Cloudflare; для захисту від зловживань він використовує вашу IP-адресу.',
  },
};
let consentEnabled = false;
let consentEpoch = 0;
let consentController = new AbortController();
function renderConsent() {
  // The disclosure follows the browser UI language, not the badge target language.
  const copy = /^uk(?:-|$)/i.test(navigator.language || '') ? consentCopy.uk : consentCopy.en;
  for (const element of document.querySelectorAll('[data-consent-copy]')) {
    element.textContent = element.id === 'consentStatus' ? copy[consentEnabled ? 'enabled' : 'disabled'] : copy[element.dataset.consentCopy];
  }
  for (const id of ['consentEnable', 'consentDecline', 'consentRevoke']) {
    const element = document.getElementById(id);
    if (element) element.hidden = id === 'consentRevoke' ? !consentEnabled : consentEnabled;
  }
  for (const id of ['checkBridge', 'promoCode', 'promoSubmit']) {
    const element = document.getElementById(id);
    if (element) element.disabled = !consentEnabled;
  }
  if (!consentEnabled) {
    const output = document.getElementById('bridgeStatus');
    if (output) output.textContent = copy.disabled;
  }
}
async function hasConsent(epoch = consentEpoch) {
  try {
    const state = await chrome.storage.local.get({ dataConsentVersion: 0 });
    if (epoch === consentEpoch && consentEnabled && state.dataConsentVersion !== 1) observeConsent(0);
    return consentEnabled && epoch === consentEpoch && state.dataConsentVersion === 1;
  } catch { if (epoch === consentEpoch && consentEnabled) observeConsent(0); return false; }
}
function observeConsent(value) {
  consentEpoch++;
  consentController.abort();
  consentController = new AbortController();
  consentEnabled = value === 1;
  renderConsent();
}
chrome.storage.onChanged?.addListener((changes, area) => {
  if (area === 'local' && Object.hasOwn(changes, 'dataConsentVersion')) observeConsent(changes.dataConsentVersion.newValue);
});
let choicePending = false;
async function chooseConsent(value) {
  if (choicePending) return;
  choicePending = true;
  // Fail locally closed immediately on revoke; persist only the explicit choice.
  if (value !== 1) observeConsent(0);
  try {
    await chrome.storage.local.set({ dataConsentVersion: value });
    const state = await chrome.storage.local.get({ dataConsentVersion: 0 });
    observeConsent(state.dataConsentVersion);
    if (consentEnabled && currentLang === 'uk' && document.getElementById('showLbk')?.checked) void checkBridge();
  } catch { observeConsent(0); status.textContent = msg('saveError'); }
  finally { choicePending = false; }
}
document.getElementById('consentEnable')?.addEventListener('click', () => chooseConsent(1));
document.getElementById('consentDecline')?.addEventListener('click', () => chooseConsent(0));
document.getElementById('consentRevoke')?.addEventListener('click', () => chooseConsent(0));

const msg = key => (messages[currentLang] || messages.en)[key];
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
  const copyDict = copyByLang[lang] || copyByLang.en;
  for (const element of document.querySelectorAll('[data-i18n]')) element.textContent = slbText(lang, element.dataset.i18n);
  for (const element of document.querySelectorAll('[data-copy]')) element.textContent = copyDict[element.dataset.copy] || copyByLang.en[element.dataset.copy];
  if (languageSelect.options?.[0]) languageSelect.options[0].textContent = slbText(lang, 'target_language_auto');
  const heroFlag = document.getElementById('heroFlag');
  if (heroFlag) heroFlag.src = `flags/${SLB_LANGUAGES[lang]?.flag || 'ua'}.svg`;
  if (typeof syncLangPicker === 'function') syncLangPicker(code);
  document.documentElement.lang = lang;
  renderConsent();
}
document.getElementById('version').textContent = `v${chrome.runtime.getManifest().version}`;
document.getElementById('extensionId').textContent = chrome.runtime.id;

const langPicker = document.getElementById('langPicker');
const langPickerBtn = document.getElementById('langPickerBtn');
const langPickerIcon = document.getElementById('langPickerIcon');
const langPickerText = document.getElementById('langPickerText');
const langPickerMenu = document.getElementById('langPickerMenu');

function makeLangIcon(code) {
  if (code === 'auto') {
    if (typeof document.createElementNS === 'function') {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', '8');
      circle.setAttribute('cy', '8');
      circle.setAttribute('r', '6.25');
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', 'currentColor');
      circle.setAttribute('stroke-width', '1.3');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', 'M1.9 8h12.2M8 1.75c1.8 1.9 2.7 4 2.7 6.25S9.8 12.35 8 14.25M8 1.75C6.2 3.65 5.3 5.75 5.3 8s.9 4.35 2.7 6.25');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '1.2');
      svg.appendChild(circle);
      svg.appendChild(path);
      return svg;
    }
    const span = document.createElement('span');
    span.textContent = '🌐';
    return span;
  }
  const img = document.createElement('img');
  img.className = 'flag-icon';
  img.src = `flags/${SLB_LANGUAGES[code]?.flag || 'ua'}.svg`;
  img.alt = '';
  img.width = 20;
  img.height = 14;
  return img;
}

function cleanAutoLabel(text) {
  return String(text || '').replace(/^🌐\s*/, '');
}

function setLangPickerOpen(open) {
  if (!langPickerBtn || !langPickerMenu) return;
  langPickerMenu.hidden = !open;
  langPickerBtn.setAttribute?.('aria-expanded', String(open));
}

function syncLangPicker(selectedValue) {
  const value = selectedValue || languageSelect?.value || 'auto';
  const isAuto = value === 'auto' || !SLB_LANGUAGES[value];
  const activeValue = isAuto ? 'auto' : value;
  const autoLabel = cleanAutoLabel(slbText(currentLang, 'target_language_auto'));
  if (langPickerIcon) {
    langPickerIcon.textContent = '';
    langPickerIcon.appendChild(makeLangIcon(activeValue));
  }
  if (langPickerText) {
    langPickerText.textContent = isAuto ? autoLabel : SLB_LANGUAGES[activeValue].name;
  }
  if (langPickerMenu?.children) {
    for (const item of langPickerMenu.children) {
      const selected = item.dataset?.value === activeValue;
      item.setAttribute?.('aria-selected', String(selected));
      if (item.dataset?.value === 'auto' && item.lastChild) item.lastChild.textContent = autoLabel;
    }
  }
}

async function selectLanguageValue(value) {
  if (!languageSelect) return;
  languageSelect.value = value;
  setLangPickerOpen(false);
  if (typeof Event === 'function' && typeof languageSelect.dispatchEvent === 'function') {
    languageSelect.dispatchEvent(new Event('change'));
  }
}

langPickerBtn?.addEventListener?.('click', () => {
  setLangPickerOpen(Boolean(langPickerMenu?.hidden));
});
langPickerBtn?.addEventListener?.('keydown', event => {
  if (event.key === 'Escape') setLangPickerOpen(false);
  else if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault?.();
    setLangPickerOpen(true);
  }
});
document.addEventListener?.('click', event => {
  if (langPicker && !langPicker.contains?.(event.target)) setLangPickerOpen(false);
});
document.addEventListener?.('keydown', event => {
  if (event.key === 'Escape') setLangPickerOpen(false);
});

function addLanguages(unlocked) {
  languageSelect.textContent = '';
  if (langPickerMenu) langPickerMenu.textContent = '';

  function appendMenuOption(code, label) {
    if (!langPickerMenu) return;
    const li = document.createElement('li');
    li.className = 'lang-picker-option';
    li.setAttribute?.('role', 'option');
    li.dataset = li.dataset || {};
    li.dataset.value = code;
    li.setAttribute?.('aria-selected', String((languageSelect.value || 'auto') === code));
    li.appendChild(makeLangIcon(code));
    const span = document.createElement('span');
    span.textContent = label;
    li.appendChild(span);
    li.addEventListener?.('click', () => { void selectLanguageValue(code); });
    langPickerMenu.appendChild(li);
  }

  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = slbText(currentLang, 'target_language_auto');
  languageSelect.appendChild(auto);
  appendMenuOption('auto', cleanAutoLabel(auto.textContent));

  for (const [code, language] of Object.entries(SLB_LANGUAGES)) {
    if (code === 'ru' && !unlocked) continue;
    const option = document.createElement('option');
    option.value = code;
    option.textContent = language.name;
    languageSelect.appendChild(option);
    appendMenuOption(code, language.name);
  }
  syncLangPicker(languageSelect.value);
}

async function checkBridge() {
  const output = document.getElementById('bridgeStatus');
  const epoch = consentEpoch;
  if (!await hasConsent(epoch)) return;
  output.textContent = msg('bridgeChecking');
  try {
    const result = await chrome.runtime.sendMessage({ type: 'lbk-lookup', id: '730' });
    if (!await hasConsent(epoch)) return;
    output.textContent = result?.error ? msg('bridgeMissing') : result?.installed === false
      ? msg('bridgeNoApp')
      : result?.installed === true && result.catalog === 'available'
        ? msg('bridgeOk') : result?.catalog === 'available'
          ? msg('bridgeUnknown') : msg('bridgeNoCatalog');
  } catch { if (await hasConsent(epoch)) output.textContent = msg('bridgeMissing'); }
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

async function redeemTrophy(code, claim, epoch) {
  if (!await hasConsent(epoch)) return { activated: false };
  try {
    const result = await withTimeout(chrome.runtime.sendMessage({ type: 'redeem-trophy', code, claim }));
    if (result && typeof result.activated === 'boolean') return result;
  } catch { /* Some extension hosts do not respond to background messages. */ }
  if (!await hasConsent(epoch)) return { activated: false };
  const response = await withTimeout(fetch('https://decky-promo.hungryrabbitjam.workers.dev/redeem', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, claim }), signal: consentController.signal,
  }));
  return { activated: response.ok && (await withTimeout(response.json())).activated === true };
}

document.getElementById('promoForm').addEventListener('submit', async event => {
  event.preventDefault();
  const epoch = consentEpoch;
  if (!await hasConsent(epoch)) return;
  const input = document.getElementById('promoCode');
  const button = document.getElementById('promoSubmit');
  const code = input.value.trim();
  if (!/^[A-Za-z0-9_-]{32}$/.test(code)) { promoStatus.textContent = msg('invalid'); return; }
  button.disabled = true;
  promoStatus.textContent = msg('checking');
  try {
    let { trophyClaim } = await withTimeout(chrome.storage.local.get({ trophyClaim: '' }));
    if (!await hasConsent(epoch)) return;
    if (!trophyClaim) {
      trophyClaim = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_');
      await withTimeout(chrome.storage.local.set({ trophyClaim }));
    }
    const result = await redeemTrophy(code, trophyClaim, epoch);
    if (!await hasConsent(epoch)) return;
    if (!result?.activated) throw new Error('Activation failed');
    await withTimeout(chrome.storage.local.set({ trophyUnlocked: true }));
    const selected = languageSelect.value;
    addLanguages(true);
    languageSelect.value = selected;
    syncLangPicker(selected);
    input.value = '';
    trophyUnlocked = true;
    promoLocked.hidden = true;
    promoActivated.hidden = false;
    promoStatus.textContent = '';
  } catch { if (epoch === consentEpoch) promoStatus.textContent = msg('failure'); }
  finally { button.disabled = !consentEnabled; }
});

(async () => {
  try {
    const observed = consentEpoch;
    const settings = await chrome.storage.local.get(defaults);
    if (observed === consentEpoch) observeConsent(settings.dataConsentVersion);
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
    const lbkSetupInfo = document.getElementById('lbkSetupInfo');
    const syncLbkSetupVisibility = () => {
      if (lbkSetupInfo) lbkSetupInfo.hidden = !document.getElementById('showLbk')?.checked;
    };
    for (const [key, value] of Object.entries(settings)) {
      if (key === 'trophyUnlocked' || key === 'dataConsentVersion') continue;
      const input = document.getElementById(key);
      if (input.type === 'checkbox') input.checked = value;
      else {
        input.value = key === 'targetLanguage' && value === 'ru' && !settings.trophyUnlocked ? 'uk' : value;
        if (key === 'targetLanguage') syncLangPicker(input.value);
      }
      input.addEventListener('change', async () => {
        try {
          await chrome.storage.local.set({ [key]: input.type === 'checkbox' ? input.checked : input.value });
          if (key === 'targetLanguage') {
            translateOptions(input.value);
            if (currentLang === 'uk' && document.getElementById('showLbk')?.checked) void checkBridge();
          } else if (key === 'showLbk') {
            syncLbkSetupVisibility();
            if (input.checked && currentLang === 'uk') void checkBridge();
          }
          status.textContent = msg('saved');
        } catch { status.textContent = msg('saveError'); }
      });
    }
    syncLbkSetupVisibility();
    if (consentEnabled && currentLang === 'uk' && settings.showLbk) await checkBridge();
  } catch { status.textContent = msg('loadError'); }
})();
