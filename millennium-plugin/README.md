# Steam Localization Badge (Millennium Plugin)

All-in-one native Millennium v2 plugin for the desktop Steam client covering **Steam Library** (covers, game pages, LBK modal, LBK achievements, Steam Workshop local detection) and **Steam Store / Wishlist / Steam Community** inside Steam, without Extendium and without the external native messaging bridge.

> **When to use the Millennium plugin vs Chrome extension**
> - Use this **Millennium plugin** if you use desktop Steam with Millennium: it handles Library covers and game pages (`steamloopback.host` / `SharedJSContext`) plus Store, Wishlist, and Community with native read-only access to `lbk.db` and Steam Workshop ACF files.
> - Use the **Chrome extension** ([main README](../README.md)) if you browse Steam in a web browser (Chrome, Vivaldi, Edge, Brave) or use **vanilla Steam without Millennium** via `chrome://extensions/`.

## Features

- **All 30 Steam Languages**: full UI, modal, settings tabs (`General`, `Layout`, `Info`), and badge localization with crisp SVG flags across Library covers, Library game pages, Store, Search suggestions, Wishlist, and Steam Community.
- **Zero-delay Library Checks**: uses Steam's local `AppOverview` bitfield plus Steam Store API fallback.
- **Ukrainian Community Sources**: [Kuli](https://kuli.com.ua/), local [LBK Launcher](https://lbklauncher.com/) catalog (`lbk.db` + installed cache + Steam Workshop `appworkshop_*.acf` + live `GetDownloadedWorkshopItems`), interactive modal (`lbk://games/...` native launch), and LBK achievement localization (auto-skipped when `lbk-bridge` is already active).
- **Synced Settings**: shared settings across Library and Store/Community with 3 compact tabs (`General`, `Layout`, `Info`) inside Millennium's sidebar.

## Requirements

- [Millennium](https://steambrew.app/) installed for desktop Steam (Windows, Linux, or macOS).
- Optional: Python 3 (`py`/`python` on Windows, `python3` on Linux/macOS) if you use [LBK Launcher](https://github.com/Vadko/lbk-launcher) for local `lbk.db`, Workshop detection, and `lbk://` launches.

## Installation (English)

1. Download `steam-localization-badge-millennium-<version>.zip` from [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) (or copy the `millennium-plugin` folder from this repository).
2. Extract the archive so the plugin folder contains `plugin.json`, `backend/`, `flags/`, and `.millennium/`.
3. Place that folder into your Steam Millennium plugins directory:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Restart Steam, open **Millennium Settings -> Plugins**, and enable **Steam Localization Badge**.
5. Open **Millennium Settings -> Localization Badge** and select your language, layout corners, and Ukrainian community sources.

Related projects: [Browser & Vanilla Steam Extension](../README.md) · [Decky Plugin for Steam Deck](https://github.com/yataktyni/decky-lang-badge)

---

# Steam Localization Badge (Плагін для Millennium)

Єдиний нативний плагін Millennium v2 для десктопного клієнта Steam, який покриває **бібліотеку Steam** (обкладинки, сторінки ігор, модалка LBK, локалізація досягнень, виявлення локалізацій зі Steam Workshop) і **магазин Steam / список бажаного / спільноту** всередині клієнта без Extendium та без окремого моста.

> **Коли обирати Millennium-плагін, а коли розширення для браузера**
> - Обирайте **Millennium-плагін**, якщо користуєтеся десктопним Steam із Millennium: він охоплює й бібліотеку (`steamloopback.host` / `SharedJSContext`), і крамницю зі спільнотою, і напряму читає `lbk.db` та файли Steam Workshop.
> - Обирайте **розширення для Chrome** ([головний README](../README.md)), якщо переглядаєте Steam у браузері (Chrome, Vivaldi, Edge, Brave) або ставите розширення на **ванільний Steam без Millennium** через `chrome://extensions/`.

## Встановлення (Українською)

1. Завантажте `steam-localization-badge-millennium-<version>.zip` зі сторінки [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) (або скопіюйте папку `millennium-plugin` із репозиторію).
2. Розпакуйте архів так, щоб у папці плагіна лежали `plugin.json`, `backend/`, `flags/` та `.millennium/`.
3. Скопіюйте цю папку до каталогу плагінів Millennium:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Перезапустіть Steam, відкрийте **Millennium Settings -> Plugins** та увімкніть **Steam Localization Badge**.
5. Оберіть мову, позицію бейджів і джерела українізаторів у вкладці **Millennium Settings -> Localization Badge**.
6. За бажанням для інтеграції з [LBK Launcher](https://lbklauncher.com/setup): переконайтеся, що в системі встановлений Python 3 (`py`/`python` у Windows або `python3` у Linux/macOS) для читання `lbk.db` та запуску перекладів.

Пов'язані версії: [Розширення для браузера і ванільного Steam](../README.md) · [Плагін Decky для Steam Deck](https://github.com/yataktyni/decky-lang-badge)
