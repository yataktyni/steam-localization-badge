# 🌐 Steam Localization Badge

![Localization Badge promotional illustration](docs/media/preview.png)

[![GitHub stars](https://img.shields.io/github/stars/yataktyni/steam-localization-badge?style=flat&logo=github)](https://github.com/yataktyni/steam-localization-badge/stargazers)
[![GitHub release](https://img.shields.io/github/v/release/yataktyni/steam-localization-badge)](https://github.com/yataktyni/steam-localization-badge/releases/latest)
[![License: GPL v3](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](LICENSE)

**Steam Localization Badge** is a Chromium extension and companion Millennium plugin by [**Yataktyni**](https://x.com/yataktyni) that shows official and community localization badges across Steam. Built with shared concepts from [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge).

[🇺🇦 Українська](#-українська) · [Installation](#-installation) · [Vanilla Steam](#vanilla-steam) · [Millennium Plugin](millennium-plugin/README.md) · [Optional LBK Bridge](#-optional-local-lbk-bridge-windows-macos-linux) · [Support](#-support--links)

## Choose your setup

| Where you use Steam | What to install | Library badges | Store & Community | LBK integration |
|---|---|---|---|---|
| **Browser** (Chrome, Vivaldi, Edge, Brave) | Chrome Web Store extension | No | Yes | Optional native bridge (`lbk-setup.zip`) |
| **Vanilla Steam Desktop** (no Millennium) | Chrome extension via Steam `chrome://extensions/` | No | Yes | Optional native bridge (`lbk-setup.zip`) |
| **Desktop Steam + Millennium** | [Millennium plugin](millennium-plugin/README.md) | Yes (+ achievements) | Yes | Built-in (`lbk.db` + Workshop ACF, no bridge) |
| **Steam Deck (Decky Loader)** | [Decky plugin](https://github.com/yataktyni/decky-lang-badge) | Yes (+ achievements) | Yes | Built-in (`lbk.db` + Workshop ACF + AppImage) |

## ✨ Features

- **🌍 29 Steam languages + full localization**: choose a target language or automatically follow the browser/Steam locale. An optional trophy language can be unlocked with a free promo code. All badge labels and statuses are translated across all 30 supported languages.
- **🎮 Game pages and cards**: displays official language support on Steam Store game pages, Store home/sale cards, search results and suggestions, wishlists, Steam Community game hubs, and profile game lists.
- **🇺🇦 Community translations**: for Ukrainian, optionally checks [Kuli](https://kuli.com.ua/) and [LBK Launcher](https://lbklauncher.com/) (including Steam Workshop subscriptions tracked by LBK).
- **🧩 Why the local LBK bridge is optional**: in standalone browsers or **vanilla Steam without Millennium**, browser sandboxes cannot read your local LBK database (`lbk.db`) or `appworkshop_*.acf` files. Installing the optional bridge lets the extension detect your locally available/installed LBK translations and launch `lbk://games/...` directly from Steam Store pages. If you only want Steam + Kuli badges or already use the Millennium plugin, you do not need the bridge.
- **🎁 Trophy language**: request a free promo code from [@yataktyni on X](https://x.com/yataktyni); donations are voluntary and never required for a code.

### What the badges mean

- **Green**: official Steam support (or **Installed** when an LBK translation is installed locally or via Steam Workshop).
- **Yellow**: community translation found (LBK Launcher or Kuli).
- **Red**: official support not listed and no community match found.
- **Grey**: lookup pending or temporarily unavailable.

## 📥 Installation

### 1. Browser extension (Chrome Web Store or unpacked release)

**From Chrome Web Store:** install **Steam Localization Badge** once the listing is live, pin or open extension options to pick your language, and refresh open Steam tabs.

**From GitHub Releases (unpacked):**
1. Download `steam-localization-badge-<version>.zip` from [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) and extract it to a permanent folder.
2. Open `chrome://extensions` (or `vivaldi://extensions` / `edge://extensions`), enable **Developer mode**, and click **Load unpacked**.
3. Select the extracted folder containing `manifest.json`.
4. To update an unpacked install, replace the files in that folder, reload the extension in the manager, and refresh Steam pages.

### <a id="vanilla-steam"></a>2. Vanilla Steam Desktop Client (without Millennium)

Steam's desktop client (`steamwebhelper`) runs Chromium with built-in MV3 extension support for Store and Community web pages (`store.steampowered.com` and `steamcommunity.com`):

1. Open Steam's internal browser (for example via Steam Overlay Shift+Tab browser or opening a web window inside Steam).
2. Navigate to the **Chrome Web Store** extension page or `chrome://extensions/` inside that Steam browser window.
3. Install **Steam Localization Badge** from the store (or enable Developer mode -> **Load unpacked** with the extracted ZIP folder).
4. Open the extension's Options tab to set your language, and optionally set up the LBK bridge below if you also use LBK Launcher without Millennium.

*Note: Vanilla Steam extensions only inject into Store and Community pages. For Steam Library covers, Library game pages, LBK modal, and achievement translations, use the Millennium plugin instead.*

### 3. Desktop Steam with Millennium (Recommended All-in-One)

If you use [Millennium](https://steambrew.app/), you do **not** need Extendium or the browser native bridge. One Millennium plugin covers **Steam Library (covers, game pages, LBK modal, LBK achievements, Workshop detection) AND Steam Store / Wishlist / Community**:

1. Install [Millennium](https://steambrew.app/) for desktop Steam (Windows, Linux, or macOS).
2. Download `steam-localization-badge-millennium-<version>.zip` from [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases/latest) (or copy [`millennium-plugin`](millennium-plugin/)).
3. Extract so `plugin.json` is located at:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Restart Steam, enable **Steam Localization Badge** in **Millennium Settings -> Plugins**, and configure it under **Millennium Settings -> Localization Badge**.
5. Optional: install Python 3 (`py`/`python` on Windows, `python3` on Linux/macOS) if you use LBK Launcher so the plugin can read `lbk.db` and `appworkshop_*.acf`.

Full details: [Millennium Plugin README](millennium-plugin/README.md).

### 🧩 Optional local LBK bridge (Windows, macOS, Linux)

**Who needs this:** only users running the Chrome extension in a standalone browser or vanilla Steam (without Millennium) who want local `lbk.db` / Workshop detection and 1-click LBK Launcher launch from Store/Community pages.

1. Install Python 3 (with the Windows `py` launcher, or `python3` with `sqlite3` on macOS/Linux) and [LBK Launcher](https://lbklauncher.com/setup).
2. Open extension Options -> **Steam Client & LBK** -> **Optional local LBK bridge**, or in the Display tab select Ukrainian and click **Configure local LBK bridge**.
3. Download and extract `lbk-setup.zip`, then copy the displayed extension ID.
   - **Windows:** double-click `Install-LBK-Bridge.cmd` and paste the extension ID.
   - **macOS / Linux:** open a terminal inside the extracted folder, run `sh install.sh`, and paste the extension ID.
4. Click **Check again** in Options and refresh Steam tabs.

To uninstall the bridge:
- **Windows:** remove `%LOCALAPPDATA%\SteamLocalizationBadge\native` and registry key `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`.
- **macOS:** remove `~/Library/Application Support/SteamLocalizationBadge/native` and symlinks `com.steam_localization_badge.lbk.json` inside `~/Library/Application Support/*/NativeMessagingHosts`.
- **Linux:** remove `~/.local/share/steam-localization-badge/native` and symlinks `com.steam_localization_badge.lbk.json` inside `~/.config/*/NativeMessagingHosts`.

## 🔒 Data and privacy

Read the full [Privacy Policy](PRIVACY.md).

Steam AppIDs are sent to the Steam Store API. When enabled, Ukrainian community lookup may send game titles to Kuli; the optional trophy-language lookup may send titles to a third-party translation index. Promo activation sends the code and a random profile claim to the Cloudflare Worker service. The optional LBK bridge reads local `lbk.db` and Workshop ACF files on disk without uploading them.

## 🛠️ Build and verification

Requirements: Node.js 20+, Python 3.11+ (plus `py` launcher checks on Windows CI).

```bash
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
python3 dev/package.py
```

`python3 dev/package.py` produces deterministic release archives in `dist/`:
- `steam-localization-badge-<version>.zip` (Chrome Web Store / unpacked Chromium extension)
- `steam-localization-badge-millennium-<version>.zip` (all-in-one Millennium desktop plugin)

## ❤️ Support & links

- [Support on Ko-fi](https://ko-fi.com/yataktyni/tip)
- [Crypto donations via NOWPayments](https://nowpayments.io/donation/yataktyni)
- [Contact Yataktyni on X](https://x.com/yataktyni)
- [Decky Localization Badge for Steam Deck](https://github.com/yataktyni/decky-lang-badge)
- [Kuli](https://kuli.com.ua/) · [LBK Launcher](https://lbklauncher.com/) · [LBK on GitHub](https://github.com/Vadko/lbk-launcher)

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

## 🇺🇦 Українська

**Steam Localization Badge** від [**Yataktyni**](https://x.com/yataktyni) показує офіційну підтримку мов та переклади спільноти на сторінках і картках Steam. Проєкт створено разом із [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge) для Steam Deck.

### Який варіант обрати

| Де ви користуєтеся Steam | Що встановлювати | Бейджі в бібліотеці | Крамниця і Спільнота | Інтеграція з LBK |
|---|---|---|---|---|
| **Браузер** (Chrome, Vivaldi, Edge, Brave) | Розширення Chrome | Ні | Так | Опційний міст (`lbk-setup.zip`) |
| **Ванільний клієнт Steam** (без Millennium) | Розширення через `chrome://extensions/` у Steam | Ні | Так | Опційний міст (`lbk-setup.zip`) |
| **Десктопний Steam + Millennium** | [Плагін Millennium](millennium-plugin/README.md) | Так (+ досягнення) | Так | Вбудована (`lbk.db` + Workshop ACF, без моста) |
| **Steam Deck (Decky Loader)** | [Плагін Decky](https://github.com/yataktyni/decky-lang-badge) | Так (+ досягнення) | Так | Вбудована (`lbk.db` + Workshop ACF + AppImage) |

### ✨ Можливості

- **🌍 29 мов Steam + повний переклад**: вибір мови вручну або автоматично за мовою браузера чи Steam; додаткова трофейна мова відкривається промокодом. Статуси, бейджі, модалки та елементи інтерфейсу перекладені для всіх 30 мов.
- **🎮 Сторінки й картки ігор**: статус офіційної локалізації на сторінках ігор, обкладинках головної сторінки, у пошуку та його підказках, списку бажаного, центрах спільноти та списках ігор профілю.
- **🇺🇦 Переклади спільноти**: для української перевіряється [Kuli](https://kuli.com.ua/) та каталог [LBK Launcher](https://lbklauncher.com/) (включно з перекладами зі Steam Workshop).
- **🧩 Навіщо потрібен опційний міст LBK**: у звичайному браузері або у ванільному Steam без Millennium браузерне розширення ізольоване й не бачить локальний `lbk.db` та файли Workshop. Якщо ви хочете бачити вже встановлені переклади LBK і відкривати ігри в лаунчері прямо з крамниці Steam без Millennium, установіть опційний міст. Якщо достатньо перевірки Steam + Kuli або ви ставите плагін Millennium, міст не потрібен.
- **🎁 Трофейна мова**: безкоштовний промокод можна попросити в [@yataktyni у X](https://x.com/yataktyni); підтримка донатами добровільна і не потрібна для отримання коду.

### 📥 Встановлення

#### 1. Розширення для браузера (Chrome Web Store або вручну)

**Із Chrome Web Store:** встановіть **Steam Localization Badge** зі сторінки магазину, відкрийте налаштування розширення для вибору мови й оновіть вкладки Steam.

**Вручну з GitHub Releases:**
1. Завантажте `steam-localization-badge-<версія>.zip` зі [сторінки релізів GitHub](https://github.com/yataktyni/steam-localization-badge/releases/latest) і розпакуйте в постійну папку.
2. Відкрийте `chrome://extensions` (або `vivaldi://extensions` / `edge://extensions`), увімкніть **Режим розробника** й натисніть **Завантажити розпаковане розширення**.
3. Виберіть папку з файлом `manifest.json`. Для оновлення замініть файли в тій самій папці, оновіть розширення в менеджері та перезавантажте сторінки Steam.

#### 2. Ванільний клієнт Steam (без Millennium)

Сучасний `steamwebhelper` використовує Chromium із підтримкою розширень MV3 на вебсторінках Steam:

1. Відкрийте внутрішній браузер Steam (наприклад, через оверлей Shift+Tab або вебвікно Steam).
2. Перейдіть у тому вікні на сторінку **Chrome Web Store** або відкрийте `chrome://extensions/`.
3. Встановіть **Steam Localization Badge** (або увімкніть режим розробника і завантажте розпакований архів).
4. У налаштуваннях розширення оберіть мову та, за бажання, підключіть опційний міст LBK для перевірки локальної бази `lbk.db`.

*Примітка: розширення на ванільному Steam працює лише на сторінках Крамниці та Спільноти. Для обкладинок і сторінок ігор у бібліотеці Steam (`steamloopback.host`), досягнень і вбудованої інтеграції LBK без моста використовуйте плагін Millennium.*

#### 3. Десктопний Steam із Millennium (рекомендовано, усе в одному)

Якщо у вас встановлено [Millennium](https://steambrew.app/), вам **не потрібні** ні Extendium, ні браузерний міст:

1. Встановіть [Millennium](https://steambrew.app/) для Steam (Windows, Linux або macOS).
2. Завантажте `steam-localization-badge-millennium-<версія>.zip` зі сторінки [релізів GitHub](https://github.com/yataktyni/steam-localization-badge/releases/latest).
3. Розпакуйте файли плагіна так, щоб `plugin.json` лежав за шляхом:
   - **Windows:** `C:\Program Files (x86)\Steam\millennium\plugins\steam-localization-badge\plugin.json`
   - **Linux:** `~/.local/share/Steam/millennium/plugins/steam-localization-badge/plugin.json`
   - **macOS:** `~/Library/Application Support/Steam/millennium/plugins/steam-localization-badge/plugin.json`
4. Перезапустіть Steam, увімкніть **Steam Localization Badge** у **Millennium Settings -> Plugins** та налаштуйте його у вкладці **Millennium Settings -> Localization Badge**.
5. За бажанням для [LBK Launcher](https://lbklauncher.com/setup): встановіть Python 3 (`py`/`python` у Windows або `python3` у Linux/macOS), щоб читати локальну базу `lbk.db` і файли Steam Workshop.

Детальніше: [документація плагіна Millennium](millennium-plugin/README.md).

#### 🧩 Налаштування опційного моста LBK (Windows, macOS, Linux)

**Кому це потрібно:** лише тим, хто користується розширенням у звичайному браузері або у ванільному Steam без Millennium і хоче бачити локальні переклади з `lbk.db`/Workshop та відкривати LBK Launcher в один клік.

1. Встановіть Python 3 (на Windows із компонентом `py`, на macOS/Linux пакет `python3` із `sqlite3`) та [LBK Launcher](https://lbklauncher.com/setup).
2. У налаштуваннях розширення виберіть українську мову й відкрийте вкладку **Клієнт Steam і LBK** -> **Опційний локальний міст LBK**.
3. Завантажте та розпакуйте `lbk-setup.zip`, скопіюйте показаний ID розширення.
   - **Windows:** двічі натисніть `Install-LBK-Bridge.cmd` і вставте ID.
   - **macOS / Linux:** відкрийте термінал у розпакованій папці, виконайте `sh install.sh` і вставте ID.
4. Натисніть **Перевірити знову** в налаштуваннях і оновіть вкладки Steam.

Щоб видалити міст:
- **Windows:** видаліть `%LOCALAPPDATA%\SteamLocalizationBadge\native` та ключ реєстру `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`.
- **macOS:** видаліть `~/Library/Application Support/SteamLocalizationBadge/native` і симлінки `com.steam_localization_badge.lbk.json` у `~/Library/Application Support/*/NativeMessagingHosts`.
- **Linux:** видаліть `~/.local/share/steam-localization-badge/native` і симлінки `com.steam_localization_badge.lbk.json` у `~/.config/*/NativeMessagingHosts`.

### 🔒 Дані та приватність

Повна [політика приватності](PRIVACY.md).

AppID ігор надсилаються до Steam Store API. Залежно від налаштувань назви ігор можуть надсилатися до Kuli або стороннього каталогу трофейної мови. Для активації промокоду сервіс отримує код і випадково згенерований ідентифікатор профілю. Опційний міст LBK читає локальну базу `lbk.db` і файли Workshop лише локально без завантаження на сервер.

### ❤️ Підтримка та посилання

- [Підтримати на Ko-fi](https://ko-fi.com/yataktyni/tip)
- [Підтримати криптовалютою через NOWPayments](https://nowpayments.io/donation/yataktyni)
- [Зв'язатися з Yataktyni у X](https://x.com/yataktyni)
- [Decky Localization Badge для Steam Deck](https://github.com/yataktyni/decky-lang-badge)
- [Kuli](https://kuli.com.ua/) · [LBK Launcher](https://lbklauncher.com/) · [LBK на GitHub](https://github.com/Vadko/lbk-launcher)

## 📊 Project statistics / Статистика проєкту

[![Release downloads / Завантаження релізів](https://img.shields.io/github/downloads/yataktyni/steam-localization-badge/total)](https://github.com/yataktyni/steam-localization-badge/releases)

[![Star history / Історія зірок](https://repostars.dev/api/embed?repo=yataktyni/steam-localization-badge&theme=dark)](https://repostars.dev/?repos=yataktyni/steam-localization-badge&theme=dark)

## ⚖️ Credits & license / Подяки та ліцензія

Copyright © 2025-2026 Yataktyni. Licensed under [GNU GPL v3.0](LICENSE). Steam, [Kuli](https://kuli.com.ua/) and [LBK Launcher](https://lbklauncher.com/) belong to their respective owners. This project is not affiliated with or endorsed by them.

Flag icons are from [flag-icons](https://github.com/lipis/flag-icons) under the [MIT license](flags/LICENSE). Adapted Decky logic identifies its source revision in the relevant files. Third-party license: [Ultimate Steam Enhancer](LICENSE-ultimate-steam-enhancer).
