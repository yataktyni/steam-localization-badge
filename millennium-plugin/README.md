# 🌐 Steam Localization Badge (Millennium Plugin)

![Localization Badge promotional illustration](../docs/media/preview.png)

[![Latest Release](https://img.shields.io/github/v/release/yataktyni/steam-localization-badge?color=brightgreen&label=latest%20release)](https://github.com/yataktyni/steam-localization-badge/releases/latest)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](../LICENSE)

[🇬🇧 English](#-english) • [🇺🇦 Українська](#-українська)

---

## 🇬🇧 English

All-in-one native **Millennium v2** plugin for the desktop Steam client covering **Steam Library** (grid/hero covers, game pages, LBK modal, LBK achievements, Steam Workshop local detection) and **Steam Store / Wishlist / Cart / Bundles / Steam Community** inside Steam, without Extendium and without the external browser native messaging bridge.

> **When to use the Millennium plugin vs Chrome extension**
> - Use this **Millennium plugin** if you use desktop Steam with [Millennium](https://steambrew.app/): it handles Library covers and game pages (`steamloopback.host` / `SharedJSContext`) plus Store, Wishlist, Cart, Bundles, and Community with native read-only SQLite access to `lbk.db` and Steam Workshop ACF files.
> - Use the **Chrome extension** ([main README](../README.md)) if you browse Steam in Chrome, Vivaldi, Edge, or Brave, or use **vanilla Steam without Millennium** via `chrome://extensions/`.

### ✨ Features

- **🌐 29 Steam Languages + Trophy Mode**: full UI, modal, 3-tab settings (`General`, `Layout`, `Info`), and 6px-rounded badge localization across Library covers, Library game pages, Store, Search suggestions, Wishlist, Cart, Bundles, and Steam Community.
- **⚡ Zero-delay Library Checks**: uses Steam's local `AppOverview` `bitfield_supported_languages` plus Steam Store API fallback.
- **🧩 Native LBK & Kuli Integration (Zero Python Required)**: reads [LBK Launcher](https://lbklauncher.com/) `lbk.db` directly via LuaJIT FFI SQLite (`C:\Windows\System32\winsqlite3.dll` on Windows, `libsqlite3` on Linux/macOS, with optional `lbk_query.py` fallback), reads `installation-cache` + Steam Workshop `appworkshop_*.acf` + live `GetDownloadedWorkshopItems`, shows `✓` / `⬆` / `🎙`, launches `lbk://games/...` natively, and falls back to [Kuli.com.ua](https://kuli.com.ua/).
- **🏆 LBK Achievement Translations**: translates Library achievement titles and descriptions from `achievement-strings` without breaking React DOM updates, and automatically steps aside when official `lbk-bridge` is active.
- **🛠️ Synced Settings & Clear LBK Setup**: shares settings seamlessly between Library and Store/Community contexts; when LBK integration is turned on and LBK Launcher is not installed yet, settings show a clear hint and direct setup link (`https://lbklauncher.com/setup`).

The [Ihrovyi Prystanok API](https://prystanok.com.ua/) provides Ukrainian KULI and LBK catalog lookups by Steam AppID. Local installation state remains on your computer. Ukrainian lookups send AppIDs to the service.

### 📦 Requirements

- [Millennium](https://steambrew.app/) installed for desktop Steam (Windows, Linux, or macOS).
- *Optional for Ukrainian LBK:* install [LBK Launcher](https://lbklauncher.com/setup) on your PC and open it once to sync its local catalog. No separate Python installation is required on standard Windows 10/11 or Linux/macOS with `libsqlite3`.

### 📥 Installation

1. Download `steam-localization-badge-millennium-<version>.zip` from [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) (or copy the `millennium-plugin` folder from this repository).
2. Extract the archive so the plugin folder contains `plugin.json`, `backend/`, `flags/`, and `.millennium/`.
3. Place that folder into your Steam Millennium plugins directory:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Restart Steam, open **Millennium Settings -> Plugins**, and enable **Steam Localization Badge**.
5. Open **Millennium Settings -> Localization Badge** to choose your language, badge corners, and Ukrainian community sources.
6. If using LBK Launcher integration, make sure LBK Launcher is installed on your PC and opened once so `lbk.db` is synced.

Related projects: [Browser & Vanilla Steam Extension](../README.md) • [Decky Plugin for Steam Deck](https://github.com/yataktyni/decky-lang-badge)

---

## 🇺🇦 Українська

Єдиний нативний плагін **Millennium v2** для десктопного клієнта Steam, який покриває **Бібліотеку Steam** (обкладинки, сторінки ігор, модалку LBK, переклад досягнень, виявлення локалізацій зі Steam Workshop) і **Крамницю Steam / Список бажаного / Кошик / Бандли / Спільноту** всередині клієнта без Extendium та без окремого браузерного моста.

> **Коли обирати Millennium-плагін, а коли розширення для браузера**
> - Обирайте **Millennium-плагін**, якщо користуєтеся десктопним Steam із [Millennium](https://steambrew.app/): він охоплює й Бібліотеку (`steamloopback.host` / `SharedJSContext`), і Крамницю, Список бажаного, Кошик, Бандли та Спільноту, і напряму читає `lbk.db` та файли Steam Workshop.
> - Обирайте **розширення для Chrome** ([головний README](../README.md)), якщо переглядаєте Steam у браузері або ставите розширення на **ванільний Steam без Millennium** через `chrome://extensions/`.

### ✨ Можливості

- **🌐 29 мов Steam + трофейна мова**: повністю перекладений інтерфейс, модалка, 3 вкладки налаштувань (`Загальні`, `Позиція`, `Інфо`) і бейджі зі скругленням `6px` на обкладинках Бібліотеки, сторінках ігор, у Крамниці, підказках пошуку, Списку бажаного, Кошику, на Бандлах і в Спільноті.
- **⚡ Миттєва перевірка Бібліотеки**: читає локальні бітові поля `AppOverview` у Steam із резервним запитом до Steam Store API.
- **🧩 Нативна інтеграція LBK і Kuli без Python**: читає локальний каталог [LBK Launcher](https://lbklauncher.com/) (`lbk.db`) напряму через LuaJIT FFI SQLite (`C:\Windows\System32\winsqlite3.dll` на Windows, `libsqlite3` на Linux/macOS, із резервним `lbk_query.py`), зчитує `installation-cache`, підписки Steam Workshop (`appworkshop_*.acf` і живе оновлення `GetDownloadedWorkshopItems`), показує `✓` / `⬆` / `🎙`, відкриває `lbk://games/...` нативно та перевіряє [Kuli.com.ua](https://kuli.com.ua/).
- **🏆 Локалізація досягнень LBK**: перекладає назви й описи досягнень у Бібліотеці з `achievement-strings` без поломки React-вузлів і автоматично поступається місцем офіційному `lbk-bridge`, коли той активний.
- **🛠️ Спільні налаштування й підказка встановлення LBK**: синхронізує параметри між Бібліотекою та Крамницею; коли інтеграція з LBK увімкнена, а лаунчер іще не встановлений, у налаштуваннях показується пояснення і пряме посилання на [lbklauncher.com/setup](https://lbklauncher.com/setup).

[API Ігрового пристанку](https://prystanok.com.ua/) допомагає знаходити українські локалізації KULI та LBK за Steam AppID. Стан встановлення зберігається на комп’ютері; AppID для пошуку надсилаються сервісу.

### 📦 Вимоги

- Встановлений [Millennium](https://steambrew.app/) для десктопного Steam (Windows, Linux або macOS).
- *За бажанням для українських перекладів LBK:* встановіть [LBK Launcher](https://lbklauncher.com/setup) на ПК і відкрийте його один раз для синхронізації каталогу. На чистій Windows 10/11 або Linux/macOS із `libsqlite3` встановлювати Python окремо **не потрібно**.

### 📥 Встановлення

1. Завантажте `steam-localization-badge-millennium-<версія>.zip` зі сторінки [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) (або скопіюйте папку `millennium-plugin` із репозиторію).
2. Розпакуйте архів так, щоб у папці плагіна лежали `plugin.json`, `backend/`, `flags/` та `.millennium/`.
3. Скопіюйте цю папку до каталогу плагінів Millennium:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Перезапустіть Steam, відкрийте **Millennium Settings -> Plugins** та увімкніть **Steam Localization Badge**.
5. Оберіть мову, позицію бейджів і джерела українізаторів у вкладці **Millennium Settings -> Localization Badge**.
6. Якщо використовуєте LBK Launcher, спершу встановіть його на ПК і відкрийте один раз, щоб синхронізувався локальний каталог `lbk.db`.

Пов'язані версії: [Розширення для браузера і ванільного Steam](../README.md) • [Плагін Decky для Steam Deck](https://github.com/yataktyni/decky-lang-badge)
