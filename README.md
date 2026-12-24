# 🌐 Steam Localization Badge

![Localization Badge promotional illustration](docs/media/preview.png)

[![GitHub stars](https://img.shields.io/github/stars/yataktyni/steam-localization-badge?style=flat&logo=github)](https://github.com/yataktyni/steam-localization-badge/stargazers)
[![Latest Release](https://img.shields.io/github/v/release/yataktyni/steam-localization-badge?color=brightgreen&label=latest%20release)](https://github.com/yataktyni/steam-localization-badge/releases/latest)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

[🇬🇧 English](#-english) • [🇺🇦 Українська](#-українська)

---

## 📷 Screenshots / Скриншоти

**Steam Store in a Chromium browser / Магазин Steam у браузері**

![Steam Store home with localization badges](docs/media/screenshots/browser-store.png)

<details>
<summary>More screenshots / Більше скриншотів</summary>

**Game page in a browser / Сторінка гри в браузері**

![Steam Store game page with an official language badge](docs/media/screenshots/browser-game.png)

**Steam client / Клієнт Steam**

![Steam client search suggestions with localization badges](docs/media/screenshots/extendium-search.png)

![Steam client game page with an official language badge](docs/media/screenshots/extendium-game.png)

**Extension settings and LBK bridge / Налаштування розширення та міст LBK**

![Extension settings with the LBK bridge connected](docs/media/screenshots/extendium-settings.png)

![Extension settings in English](docs/media/screenshots/settings-english.png)

</details>

## 🇬🇧 English

A Chromium extension and all-in-one [**Millennium**](https://steambrew.app/) plugin by [**Yataktyni**](https://x.com/yataktyni) that displays game localization badges across **Steam Store**, **Cart & Bundles**, **Wishlist**, **Steam Community**, and *(via Millennium)* **Steam Library covers, game detail pages, and achievements**. Supports **29 Steam languages** with full UI localization and deep Ukrainian community integration (**Kuli.com.ua** & **LBK Launcher**). Built with shared concepts from [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge).

### 🧭 Choose Your Setup

| Where you use Steam | What to install | Library badges & achievements | Store, Cart, Bundles & Community | LBK integration |
|---|---|---|---|---|
| **Desktop Steam + Millennium** | [Millennium plugin](millennium-plugin/README.md) | Yes | Yes | Built-in (`lbk.db` via native SQLite + Workshop ACF, no bridge or Python required) |
| **Browser** (Chrome, Vivaldi, Edge, Brave) | Chrome Web Store / ZIP extension | No | Yes | Optional native bridge (`lbk-setup.zip`) |
| **Vanilla Steam Desktop** (no Millennium) | Chrome extension via Steam `chrome://extensions/` | No | Yes | Optional native bridge (`lbk-setup.zip`) |
| **Steam Deck (Decky Loader)** | [Decky plugin](https://github.com/yataktyni/decky-lang-badge) | Yes | Yes | Built-in (`lbk.db` + Workshop ACF + 1-click AppImage) |

### ✨ Features

- **🌐 29 Steam Languages + Full UI Translation**: automatically follows your browser or Steam locale (or lets you pick any of 29 languages manually) and translates all badge labels, modals, and settings UI.
- **🇺🇦 Optional Trophy Language**: redeem a free promotional code in the **Info** tab to unlock an additional language and its community resources. Request a code from [@yataktyni on X](https://x.com/yataktyni); codes are issued manually and may be limited. Donations are voluntary and never required for a code.
- **🖼️ Store, Wishlist, Cart & Bundle Cover Badges**: compact 6px-rounded badges on visible Steam Store capsules, search results and suggestions, Wishlist rows, Cart items, and Bundles. Bundle covers show **Official** only when every included game is confirmed officially supported, or **Community** when every included game has official or confirmed community coverage.
- **🎮 Game Page & Community Badges**: displays clear localization status (**Official**, **Installed**, **Community**, **None**) next to titles on Steam Store pages, Steam Community game hubs, and profile game lists.
- **🧩 All-in-One Millennium Desktop Support**: inside desktop Steam with Millennium, the plugin also badges Library grid/hero covers and Library game pages using local Steam `AppOverview` bitfields, displays LBK translation progress/updates (`✓`, `⬆`, `🎙`), and translates achievements when `lbk-bridge` is not active. Reads local `lbk.db` directly via native SQLite FFI (`winsqlite3.dll` on Windows, `libsqlite3` on Linux/macOS) with zero Python requirement.
- **🧩 LBK Launcher Setup**: when LBK integration is enabled for Ukrainian, install [LBK Launcher](https://lbklauncher.com/setup) on your PC first and open it once to sync its catalog. In standalone browsers / vanilla Steam, connect the optional local bridge to unlock `lbk.db` / Workshop checks and 1-click `lbk://` launches. Settings warn clearly when LBK Launcher or the bridge is missing.
- **🌍 Community Portals**: quick links in settings for community translation portals across supported languages.

**Badge meanings:** Official means Steam lists official support for the selected language; Installed means an LBK translation or subscribed Steam Workshop localization is present locally (`✓` up to date, `⬆` update available); Community means a confirmed translation exists on LBK or Kuli; None means no official or community translation was found. The plugin reports availability and does not translate game files itself.

Ukrainian catalog lookups use the [Ihrovyi Prystanok API](https://prystanok.com.ua/) by Steam AppID, with direct KULI lookup as fallback. Remote LBK catalog entries do not indicate local installation.

### 🌐 Supported Languages (29)

🇺🇦 Ukrainian • 🇵🇱 Polish • 🇨🇿 Czech • 🇹🇷 Turkish • 🇧🇷 Portuguese (Brazil) • 🇵🇹 Portuguese • 🇪🇸 Spanish • 🌎 Spanish (LatAm) • 🇩🇪 German • 🇫🇷 French • 🇮🇹 Italian • 🇯🇵 Japanese • 🇰🇷 Korean • 🇨🇳 Simplified Chinese • 🇹🇼 Traditional Chinese • 🇳🇱 Dutch • 🇸🇪 Swedish • 🇩🇰 Danish • 🇫🇮 Finnish • 🇳🇴 Norwegian • 🇭🇺 Hungarian • 🇷🇴 Romanian • 🇧🇬 Bulgarian • 🇬🇷 Greek • 🇸🇦 Arabic • 🇹🇭 Thai • 🇻🇳 Vietnamese • 🇮🇩 Indonesian • 🇬🇧 English

### 📥 Installation

#### Method 1: Desktop Steam with Millennium (Recommended All-in-One)

Covers **Steam Library** (covers, game pages, LBK modal, achievement translations, Workshop sync) **and Store / Wishlist / Cart / Bundles / Community** without Extendium or the external browser bridge:

1. Install [Millennium](https://steambrew.app/) for desktop Steam (Windows, Linux, or macOS).
2. Download `steam-localization-badge-millennium-<version>.zip` from the [latest release](https://github.com/yataktyni/steam-localization-badge/releases/latest).
3. Extract the archive so `plugin.json` is at:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Restart Steam, enable **Steam Localization Badge** in **Millennium Settings -> Plugins**, and configure it under **Millennium Settings -> Localization Badge**.
5. For Ukrainian LBK integration, install [LBK Launcher](https://lbklauncher.com/setup) on your PC and open it once to sync its catalog (no Python needed on Windows with native `winsqlite3.dll`, or Linux/macOS with `libsqlite3`).

Full details: [Millennium Plugin README](millennium-plugin/README.md).

#### Method 2: Browser Extension (Chrome Web Store or Unpacked ZIP)

**From Chrome Web Store:** install **Steam Localization Badge** once listed, open the extension Options page to choose your language and sources, and reload Steam tabs.

**From GitHub Releases (unpacked):**
1. Download `steam-localization-badge-<version>.zip` from [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) and extract it to a permanent folder.
2. Open `chrome://extensions` (`vivaldi://extensions` / `edge://extensions`), enable **Developer mode**, and click **Load unpacked**.
3. Select the extracted folder containing `manifest.json`.
4. To update an unpacked install, replace the files in that folder, click **Reload** on the extension card, and refresh open Steam pages.

#### <a id="vanilla-steam"></a>Method 3: Vanilla Steam Desktop Client (without Millennium)

Steam's built-in Chromium (`steamwebhelper`) supports MV3 extensions for Store and Community pages:

1. Open Steam's internal web browser (via Steam Overlay `Shift+Tab` or a web window).
2. Open the **Chrome Web Store** page or `chrome://extensions/` inside that window.
3. Install **Steam Localization Badge** from the store, or enable Developer mode and **Load unpacked**.
4. Open extension Options to choose your language and, if desired, configure the optional local LBK bridge below.

*Note: Vanilla Steam extensions only run on Store and Community web pages (`store.steampowered.com` / `steamcommunity.com`). Steam Library covers and game pages require the Millennium plugin.*

#### 🧩 Method 4: Optional Local LBK Bridge (Browser & Vanilla Steam only)

**Who needs this:** only users running the Chrome extension outside Millennium who want local `lbk.db` / Workshop checks and 1-click `lbk://` launches from Store pages.

1. Install [LBK Launcher](https://lbklauncher.com/setup) on your PC and open it once to sync its catalog.
2. Install Python 3 (with the `py` launcher on Windows, or `python3` with `sqlite3` on macOS/Linux).
3. Open extension Options -> **Display** (with Ukrainian active and LBK enabled) or **Steam Client & LBK** -> **Optional local LBK bridge**.
4. Download and extract `lbk-setup.zip`, then copy the displayed extension ID:
   - **Windows:** run `Install-LBK-Bridge.cmd` and paste the extension ID.
   - **macOS / Linux:** run `sh install.sh` in terminal inside the extracted folder and paste the extension ID.
5. Click **Check again** in Options and refresh open Steam tabs.

<details>
<summary>How to uninstall the local LBK bridge</summary>

- **Windows:** delete `%LOCALAPPDATA%\SteamLocalizationBadge\native` and registry key `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`.
- **macOS:** delete `~/Library/Application Support/SteamLocalizationBadge/native` and `com.steam_localization_badge.lbk.json` symlinks inside `~/Library/Application Support/*/NativeMessagingHosts`.
- **Linux:** delete `~/.local/share/steam-localization-badge/native` and `com.steam_localization_badge.lbk.json` symlinks inside `~/.config/*/NativeMessagingHosts`.

</details>

### ⚙️ Settings Overview

- **Browser Extension Options**: organized into **Display** (target language picker, game page badges, cover card badges, badge corner & style, Ukrainian Kuli & LBK Launcher sources + setup status), **Steam Client & LBK** (Millennium / Vanilla Steam / Decky comparison and optional native bridge installer), and **Info & Support** (community portals, optional promo code activation, GitHub source, voluntary Ko-fi & crypto links).
- **Millennium Settings UI**: organized into **General** (language, badge type, Library/Store toggles, Kuli & LBK integration, LBK setup status & catalog refresh), **Layout** (Game page corner & Cover badge corner), and **Info** (promo code, Ko-fi, crypto, source, and portal links).

### Installing Community Translations

Community patches are created by independent authors, and installation steps vary per game. Always check game version compatibility and back up saves before applying third-party files.

- For Ukrainian games in **LBK Launcher**, click any yellow or green **LBK** badge to open the translation dialog with progress, teams, voiceover availability, and 1-click **Open in LBK Launcher** launch.
- For other languages or non-LBK patches, use the community links shown in the Info tab or directly from [Kuli](https://kuli.com.ua/) (Ukrainian), [Graj Po Polsku](https://grajpopolsku.pl/) (Polish), [Lokalizace.net](https://lokalizace.net/) & [PřekladyHer.eu](https://prekladyher.eu/) (Czech), [Sirius Çeviri](https://siriusceviri.com/) (Turkish), [TraduSquare](https://tradusquare.es/) (Spanish), [Tribo Gamer](https://tribogamer.com/) (Brazilian Portuguese), [schote.biz](https://www.schote.biz/) (German), [TraductionJeux.com](https://traductionjeux.com/) (French), [RPG Italia](https://www.rpgitalia.net/) (Italian), [Magyarítások Portál](https://magyaritasok.hu/) (Hungarian), and [Việt Hóa Game](https://viethoagame.com/) (Vietnamese).

### 🔒 Data & Privacy

Read the full [Privacy Policy](PRIVACY.md).

Steam AppIDs are requested from the Steam Store API and, for enabled Ukrainian community lookups, sent to Ihrovyi Prystanok. When enabled, Ukrainian community lookup checks Kuli; the optional trophy-language lookup queries a third-party index; promo activation sends the code and a random profile claim to the Cloudflare Worker service. Both Millennium and the optional LBK bridge read local `lbk.db` and Steam Workshop ACF files in read-only mode on your PC without uploading them anywhere.

### 🛠️ Building & Testing from Source

**Requirements:** Node.js 20+, Python 3.11+, and optionally `luajit` for backend Lua FFI tests.

```bash
git clone https://github.com/yataktyni/steam-localization-badge.git
cd steam-localization-badge

# JavaScript tests & Python tests (including LuaJIT FFI + native bridge checks)
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'

# Build deterministic Chrome extension & Millennium release ZIPs into dist/
python3 dev/package.py
```

### 🔗 Support & Links

- ❤️ [Support on Ko-fi](https://ko-fi.com/yataktyni/tip)
- 💚 [Crypto Donation (NOWPayments)](https://nowpayments.io/donation/yataktyni)
- 🐦 [X (Twitter)](https://x.com/yataktyni)
- 📦 [GitHub Repository](https://github.com/yataktyni/steam-localization-badge)
- 🎮 [Steam Deck Decky Plugin (`decky-lang-badge`)](https://github.com/yataktyni/decky-lang-badge)
- 🎈 [Kuli.com.ua](https://kuli.com.ua/) • 🧩 [LBK Launcher](https://lbklauncher.com/) ([GitHub](https://github.com/Vadko/lbk-launcher))

### ⚖️ Credits & Disclaimer

- **[LBK Launcher](https://lbklauncher.com/)** is created by [Vadko](https://github.com/Vadko/lbk-launcher) and the Ukrainian localization community under **GNU GPL v3.0**. `Steam Localization Badge` is created by Yataktyni and is not affiliated with or endorsed by Valve, Steam, Kuli, or LBK Launcher.
- Flag icons are from [flag-icons](https://github.com/lipis/flag-icons) under the [MIT license](flags/LICENSE). Third-party license: [Ultimate Steam Enhancer](LICENSE-ultimate-steam-enhancer). Shared concepts and achievement logic derive from [decky-lang-badge](https://github.com/yataktyni/decky-lang-badge) under GPL-3.0.

---

## 🇺🇦 Українська

Розширення для Chromium і все-в-одному плагін для [**Millennium**](https://steambrew.app/) від [**Yataktyni**](https://x.com/yataktyni), який показує бейджі локалізації в **магазині Steam**, **кошику й бандлах**, **списку бажаного**, **спільноті Steam**, а через Millennium також на **обкладинках Бібліотеки, сторінках ігор і в досягненнях**. Підтримує **29 мов Steam** із повним перекладом інтерфейсу та глибокою інтеграцією з українською спільнотою локалізаторів (**Kuli.com.ua** і **LBK Launcher**). Створено разом із плагіном [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge) для Steam Deck.

### 🧭 Який варіант обрати

| Де ви користуєтеся Steam | Що встановлювати | Бейджі в бібліотеці та досягнення | Крамниця, кошик, бандли і спільнота | Інтеграція з LBK |
|---|---|---|---|---|
| **Десктопний Steam + Millennium** | [Плагін Millennium](millennium-plugin/README.md) | Так | Так | Вбудована (читає `lbk.db` через нативний SQLite + Workshop ACF, без моста й без Python) |
| **Браузер** (Chrome, Vivaldi, Edge, Brave) | Розширення Chrome / ZIP | Ні | Так | Опційний локальний міст (`lbk-setup.zip`) |
| **Ванільний клієнт Steam** (без Millennium) | Розширення через `chrome://extensions/` у Steam | Ні | Так | Опційний локальний міст (`lbk-setup.zip`) |
| **Steam Deck (Decky Loader)** | [Плагін Decky](https://github.com/yataktyni/decky-lang-badge) | Так | Так | Вбудована (`lbk.db` + Workshop ACF + AppImage в 1 клік) |

### ✨ Можливості

- **🌐 29 мов Steam + повний переклад інтерфейсу**: автовизначення мови браузера або Steam чи ручний вибір у налаштуваннях; усі бейджі, модалки й інтерфейс миттєво перекладаються.
- **🇺🇦 Опційна трофейна мова**: активуйте безкоштовний промокод у вкладці «Інфо», щоб розблокувати додаткову мову та ресурси спільноти. Запитати код можна в [@yataktyni у X](https://x.com/yataktyni); коди видаються вручну, підтримка донатами добровільна й не обов'язкова для отримання коду.
- **🖼️ Картки Крамниці, Списку бажаного, Кошика та Бандлів**: компактні бейджі зі скругленням `6px` на картках магазину, у пошуку та підказках, списку бажаного, кошику та на обкладинках бандлів. Для бандлу показується **Офіційна**, лише якщо офіційно підтримується кожна гра комплекту, або **Спільнота** (жовтий бейдж), якщо для всіх ігор є офіційний або підтверджений переклад спільноти.
- **🎮 Сторінки ігор і Спільнота**: чіткий індикатор локалізації (**Офіційна**, **Встановлено**, **Спільнота**, **Відсутня**) біля назви гри в Крамниці та центрах спільноти.
- **🧩 Нативний плагін Millennium (усе в одному)**: у десктопному Steam додатково додає бейджі на обкладинки та сторінки ігор Бібліотеки через локальні бітові поля `AppOverview`, показує встановлені переклади та оновлення (`✓`, `⬆`, `🎙`) і перекладає досягнення, якщо не активний `lbk-bridge`. Читає `lbk.db` напряму через нативний SQLite FFI (`winsqlite3.dll` на Windows, `libsqlite3` на Linux/macOS), тому на Windows не вимагає встановленого Python.
- **🧩 Підказки та налаштування LBK**: якщо для української увімкнено інтеграцію з LBK, спочатку встановіть [LBK Launcher](https://lbklauncher.com/setup) на ПК і відкрийте його один раз для синхронізації каталогу. У звичайному браузері чи ванільному Steam підключіть опційний локальний міст для перевірки `lbk.db` і запуску `lbk://` в 1 клік. Налаштування чітко попереджають, якщо лаунчер або міст ще не встановлені.
- **🌍 Портали спільнот**: швидкі посилання в налаштуваннях на портали локалізацій для вибраної мови.

**Значення бейджів:** «Офіційна» (зелений) означає підтверджену офіційну підтримку Steam; «Встановлено» (`✓` / `⬆`) показує локально встановлений українізатор LBK або підписку Steam Workshop; «Спільнота» (жовтий) означає підтверджений переклад у LBK або на Kuli; «Відсутня» (червоний) - переклад не знайдено. Плагін інформує про локалізацію й не перекладає ігри самостійно.

Для пошуку українських локалізацій використовується [API Ігрового пристанку](https://prystanok.com.ua/) за Steam AppID, із резервним пошуком безпосередньо на KULI. Запис у каталозі LBK не означає, що переклад встановлено.

### 🌐 Підтримувані мови (29)

🇺🇦 Українська • 🇵🇱 Польська • 🇨🇿 Чеська • 🇹🇷 Турецька • 🇧🇷 Португальська (Бразилія) • 🇵🇹 Португальська • 🇪🇸 Іспанська • 🌎 Іспанська (ЛатАм) • 🇩🇪 Німецька • 🇫🇷 Французька • 🇮🇹 Італійська • 🇯🇵 Японська • 🇰🇷 Корейська • 🇨🇳 Китайська (спрощена) • 🇹🇼 Китайська (традиційна) • 🇳🇱 Нідерландська • 🇸🇪 Шведська • 🇩🇰 Данська • 🇫🇮 Фінська • 🇳🇴 Норвезька • 🇭🇺 Угорська • 🇷🇴 Румунська • 🇧🇬 Болгарська • 🇬🇷 Грецька • 🇸🇦 Арабська • 🇹🇭 Тайська • 🇻🇳 В'єтнамська • 🇮🇩 Індонезійська • 🇬🇧 Англійська

### 📥 Встановлення

#### Спосіб 1: Десктопний Steam із Millennium (рекомендовано, усе в одному)

Покриває **Бібліотеку Steam** (обкладинки, сторінки ігор, модалку LBK, досягнення, виявлення Workshop) **та Крамницю / Список бажаного / Кошик / Бандли / Спільноту** без Extendium і без браузерного моста:

1. Встановіть [Millennium](https://steambrew.app/) для десктопного Steam (Windows, Linux або macOS).
2. Завантажте `steam-localization-badge-millennium-<версія>.zip` з [останнього релізу](https://github.com/yataktyni/steam-localization-badge/releases/latest).
3. Розпакуйте архів так, щоб `plugin.json` лежав за шляхом:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Перезапустіть Steam, увімкніть **Steam Localization Badge** у **Millennium Settings -> Plugins** та відкрийте **Millennium Settings -> Localization Badge**.
5. Для інтеграції з LBK встановіть [LBK Launcher](https://lbklauncher.com/setup) на ПК і відкрийте його один раз для синхронізації каталогу (на Windows і Linux/macOS читання `lbk.db` працює напряму через нативний SQLite FFI без Python).

Детальніше: [документація плагіна Millennium](millennium-plugin/README.md).

#### Спосіб 2: Розширення для браузера (Chrome Web Store або ZIP вручну)

**Із Chrome Web Store:** встановіть **Steam Localization Badge**, відкрийте налаштування розширення, виберіть мову й оновіть вкладки Steam.

**Із релізів GitHub (розпакованим архівом):**
1. Завантажте `steam-localization-badge-<версія>.zip` зі сторінки [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) та розпакуйте в постійну папку.
2. Відкрийте `chrome://extensions` (`vivaldi://extensions` / `edge://extensions`), увімкніть **Режим розробника** і натисніть **Завантажити розпаковане**.
3. Виберіть розпаковану папку з `manifest.json`. Для оновлення замініть файли, перезавантажте розширення та оновіть сторінки Steam.

#### Спосіб 3: Ванільний клієнт Steam (без Millennium)

Внутрішній Chromium клієнта Steam (`steamwebhelper`) підтримує розширення MV3 на вебсторінках Магазину та Спільноти:

1. Відкрийте внутрішній браузер Steam (через оверлей `Shift+Tab` або вебвікно Steam).
2. Перейдіть на сторінку **Chrome Web Store** або відкрийте `chrome://extensions/`.
3. Встановіть **Steam Localization Badge** (або увімкніть режим розробника і завантажте розпакований архів).
4. У налаштуваннях розширення оберіть мову й, за бажання, підключіть опційний міст LBK нижче.

*Примітка: розширення у ванільному Steam не працює в Бібліотеці Steam (`steamloopback.host`). Для повної підтримки Бібліотеки використовуйте плагін Millennium.*

#### 🧩 Спосіб 4: Опційний локальний міст LBK (лише для браузера й ванільного Steam)

**Кому потрібно:** тим, хто користується розширенням без Millennium і хоче бачити локальні переклади з `lbk.db` / Workshop та відкривати LBK Launcher у 1 клік зі сторінок Крамниці.

1. Встановіть [LBK Launcher](https://lbklauncher.com/setup) на ПК і відкрийте його один раз для синхронізації каталогу.
2. Встановіть Python 3 (на Windows із компонентом `py`, на macOS/Linux пакет `python3` із `sqlite3`).
3. Відкрийте налаштування розширення -> **Відображення** (з українською мовою та увімкненим LBK) або **Клієнт Steam і LBK** -> **Опційний локальний міст LBK**.
4. Завантажте й розпакуйте `lbk-setup.zip`, скопіюйте ID розширення:
   - **Windows:** запустіть `Install-LBK-Bridge.cmd` і вставте ID.
   - **macOS / Linux:** відкрийте термінал у розпакованій папці, виконайте `sh install.sh` і вставте ID.
5. Натисніть **Перевірити знову** та оновіть вкладки Steam.

<details>
<summary>Як видалити локальний міст LBK</summary>

- **Windows:** видаліть `%LOCALAPPDATA%\SteamLocalizationBadge\native` та ключ реєстру `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`.
- **macOS:** видаліть `~/Library/Application Support/SteamLocalizationBadge/native` та симлінки `com.steam_localization_badge.lbk.json` у `~/Library/Application Support/*/NativeMessagingHosts`.
- **Linux:** видаліть `~/.local/share/steam-localization-badge/native` та симлінки `com.steam_localization_badge.lbk.json` у `~/.config/*/NativeMessagingHosts`.

</details>

### ⚙️ Огляд налаштувань

- **Параметри веброзширення**: **Відображення** (вибір мови, бейджі сторінок і обкладинок, кут і стиль бейджа, джерела Kuli та LBK Launcher з підказкою встановлення), **Клієнт Steam і LBK** (варіанти для клієнта та майстер локального моста), **Інфо та підтримка** (ресурси спільнот, промокод, код на GitHub, добровільні донати).
- **Налаштування плагіна Millennium**: **Загальні** (мова, тип бейджа, перемикачі Бібліотеки/Крамниці, Kuli і LBK Launcher, статус встановлення та кнопка оновлення бази LBK), **Позиція** (кут на сторінці гри та на обкладинках), **Інфо** (промокод, Ko-fi, крипто, посилання на спільноти й GitHub).

### Встановлення перекладів спільноти

Переклади створюють незалежні автори, тому спосіб встановлення залежить від конкретної гри. Завжди перевіряйте сумісність із вашою версією гри й робіть резервні копії збережень.

- Для українських ігор із каталогу **LBK Launcher** натисніть на жовтий або зелений бейдж **LBK**, щоб переглянути команди, прогрес перекладу, наявність озвучки й відкрити гру в **LBK Launcher** в 1 клік.
- Для інших мов використовуйте портали у вкладці «Інфо» або на [Kuli.com.ua](https://kuli.com.ua/) (українська), [Graj Po Polsku](https://grajpopolsku.pl/) (польська), [Lokalizace.net](https://lokalizace.net/) і [PřekladyHer.eu](https://prekladyher.eu/) (чеська), [Sirius Çeviri](https://siriusceviri.com/) (турецька), [TraduSquare](https://tradusquare.es/) (іспанська), [Tribo Gamer](https://tribogamer.com/) (бразильська португальська), [schote.biz](https://www.schote.biz/) (німецька), [TraductionJeux.com](https://traductionjeux.com/) (французька), [RPG Italia](https://www.rpgitalia.net/) (італійська), [Magyarítások Portál](https://magyaritasok.hu/) (угорська) та [Việt Hóa Game](https://viethoagame.com/) (в'єтнамська).

### 🔒 Дані та приватність

Повна [політика приватності](PRIVACY.md).

До Steam Store API надсилаються AppID ігор; для увімкненого пошуку українських локалізацій AppID також надсилаються до Ігрового пристанку. Якщо ввімкнено пошук спільноти, назви ігор можуть надсилатися до Kuli або до каталогу трофейної мови; активація промокоду надсилає код і випадковий ідентифікатор профілю до Cloudflare Worker. І плагін Millennium, і локальний міст LBK читають `lbk.db` та файли Workshop лише локально в режимі читання без жодного вивантаження на сервери.

### 🛠️ Збірка й тестування з вихідного коду

**Вимоги:** Node.js 20+, Python 3.11+ та за бажанням `luajit` для перевірки нативного SQLite FFI у Lua.

```bash
git clone https://github.com/yataktyni/steam-localization-badge.git
cd steam-localization-badge

# Тести JS і Python (включно з перевіркою LuaJIT FFI та нативного моста)
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'

# Збірка детермінованих релізних архівів у папку dist/
python3 dev/package.py
```

### 🔗 Підтримка та посилання

- ❤️ [Підтримати на Ko-fi](https://ko-fi.com/yataktyni/tip)
- 💚 [Підтримати криптовалютою через NOWPayments](https://nowpayments.io/donation/yataktyni)
- 🐦 [X (Twitter)](https://x.com/yataktyni)
- 📦 [Репозиторій на GitHub](https://github.com/yataktyni/steam-localization-badge)
- 🎮 [Плагін Decky для Steam Deck (`decky-lang-badge`)](https://github.com/yataktyni/decky-lang-badge)
- 🎈 [Kuli.com.ua](https://kuli.com.ua/) • 🧩 [LBK Launcher](https://lbklauncher.com/) ([GitHub](https://github.com/Vadko/lbk-launcher))

### ⚖️ Подяки та відмова від відповідальності

- **[LBK Launcher](https://lbklauncher.com/)** створений [Vadko](https://github.com/Vadko/lbk-launcher) та українською спільнотою локалізаторів за ліцензією **GNU GPL v3.0**. `Steam Localization Badge` створений Yataktyni та не афілійований із Valve, Steam, Kuli або LBK Launcher.
- Іконки прапорів узято з [flag-icons](https://github.com/lipis/flag-icons) за [ліцензією MIT](flags/LICENSE). Стороння ліцензія: [Ultimate Steam Enhancer](LICENSE-ultimate-steam-enhancer). Спільна логіка бейджів і перекладу досягнень походить із [decky-lang-badge](https://github.com/yataktyni/decky-lang-badge) за ліцензією GPL-3.0.

---

## 📊 Project statistics / Статистика проєкту

[![Release downloads / Завантаження релізів](https://img.shields.io/github/downloads/yataktyni/steam-localization-badge/total)](https://github.com/yataktyni/steam-localization-badge/releases)

[![Release download history / Історія завантажень](https://release-monitor.com/chart/yataktyni/steam-localization-badge.svg?range=month&theme=dark)](https://release-monitor.com/#/yataktyni/steam-localization-badge)

[![Star history / Історія зірок](https://repostars.dev/api/embed?repo=yataktyni/steam-localization-badge&theme=dark)](https://repostars.dev/?repos=yataktyni/steam-localization-badge&theme=dark)

---

## 📄 License

Copyright © 2025-2026 Yataktyni.

This project is licensed under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE). Any forks or derivative works must preserve copyright notices and remain open source under GPL-3.0.
