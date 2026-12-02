# 🌐 Steam Localization Badge

![Localization Badge promotional illustration](docs/media/preview.png)

[![GitHub stars](https://img.shields.io/github/stars/yataktyni/steam-localization-badge?style=flat&logo=github)](https://github.com/yataktyni/steam-localization-badge/stargazers)
[![GitHub release](https://img.shields.io/github/v/release/yataktyni/steam-localization-badge)](https://github.com/yataktyni/steam-localization-badge/releases/latest)
[![License: GPL v3](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](LICENSE)

**Steam Localization Badge** is a Chromium extension by [**Yataktyni**](https://x.com/yataktyni) that shows game language support on Steam pages and cards. It brings ideas from [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge) to Chromium browsers and Steam Store via Extendium.

[🇺🇦 Українська](#-українська) · [Features](#-features) · [Installation](#-installation) · [Support the project](#-support--links)

## ✨ Features

- **🌍 29 Steam languages**: choose a target language or automatically follow the browser language. The optional trophy language can be unlocked with a promo code. Some settings text currently falls back to English or Ukrainian.
- **🎮 Game pages and cards**: see official language support on Steam Store game pages, supported Store cards, search results and suggestions, wishlists, Steam Community game hubs and supported profile game lists. Cards load as they become visible.
- **🇺🇦 Community translations**: for Ukrainian, optionally check [Kuli](https://kuli.com.ua/) and the local [LBK Launcher](https://lbklauncher.com/) catalog. Kuli and LBK controls are available when Ukrainian is selected.
- **🧩 LBK Launcher integration on Windows**: an optional local bridge checks the installed LBK catalog and opens a matching translation in the launcher. If the bridge detects no registered launcher, the button leads to LBK setup. If the bridge or catalog cannot be reached, the general LBK catalog opens instead. A working catalog with no matching game hides the game-page LBK button.
- **🛠️ Flexible display**: toggle badges on pages or cards, choose one of four card corners, and choose a flag with text or a flag-only badge on game pages. Refresh the Steam page after changing settings.
- **🔗 Community resources**: the settings page links to available language-specific portals. A portal link does not imply that a translation exists for a particular game.
- **🎁 Trophy language**: request a free promo code from [@yataktyni on X](https://x.com/yataktyni); donations are optional and are not required for a code. Codes are issued manually and availability may be limited. An activated single-use code is tied to the extension profile. Game-page community lookup uses exact titles and does not select ambiguous matches.

### What the badges mean

On game pages, green means official language support, yellow points to a community translation, red means official support is not listed, and grey means the check is pending or unavailable. On cards, green indicates official support and yellow indicates a community match; cards without a confirmed match do not show a final badge. A badge reports available information, it does not translate the game itself.

Steam Store also works inside Steam through Extendium. Steam library cover support is experimental; library game details are not implemented.

## 📥 Installation

The Chrome Web Store listing is not available yet. Install the GitHub release as follows:

1. Download `steam-localization-badge-<version>.zip` from [GitHub Releases](https://github.com/yataktyni/steam-localization-badge/releases) and extract it to a permanent folder.
2. Open your browser's extensions manager (for example, `chrome://extensions` in Chrome), enable **Developer mode**, and choose **Load unpacked**.
3. Select the extracted folder containing `manifest.json`. Click the extension icon, choose your target language, and refresh any Steam pages already open.
4. To update a manually installed version, replace the files in the same extracted folder with the new release, reload the extension in the manager, and refresh Steam pages.

### Steam client with Extendium

1. Install [Millennium](https://steambrew.app/) and [Extendium](https://github.com/BossSloth/Extendium), enable Extendium in Millennium, and restart Steam as directed by Extendium.
2. Download and extract this extension's release ZIP. In Steam, open Extendium's puzzle menu and choose **Manage extensions**.
3. Choose **Advanced extension management**, enable **Developer mode**, click **Load unpacked**, and select the extracted folder containing `manifest.json`.
4. Enable the extension and refresh the Steam Store page. For help with Extendium, see its [manual extension installation guide](https://github.com/BossSloth/Extendium#manual-extension-installation).

The Store and supported Community pages use the extension's web integration; library covers are experimental, and library game details are not implemented. Installation and updates in Extendium are separate from your browser installation.

### 🧩 Set up LBK on Windows

1. Install Python 3 with the Windows `py` launcher and [LBK Launcher](https://lbklauncher.com/setup).
2. In extension settings, select Ukrainian and open **Set up LBK on Windows**.
3. Download and extract the bridge ZIP, then copy the displayed command and run it in PowerShell, supplying the extracted folder path.
4. Reload the extension and the Steam page. The settings page can check the bridge connection again.

The installer registers the bridge for the current Windows user. It reads the local LBK database without uploading it and opens a selected translation only after checking the local catalog. Run the installer again when the host changes. Unregistered or portable launcher installations may not be detected. The extension cannot install native software silently.

To remove the bridge, delete `%LOCALAPPDATA%\SteamLocalizationBadge\native` and the registry key `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`.

## 🔒 Data and privacy

Read the full [Privacy Policy](PRIVACY.md).

Steam AppIDs are sent to the Steam Store API. When enabled, Ukrainian community lookup may send game titles to Kuli; the optional trophy-language lookup may send titles to a third-party translation index. These services receive the connection IP and may be unavailable on some networks. Visible cards can trigger lookups.

Promo activation sends the code and a randomly generated profile claim to the promotion service. A code activated in Decky does not automatically unlock a separate browser profile. The optional LBK bridge reads the local catalog on the user's computer; the LBK website is not scraped.

## 🛠️ Build and verification

Requirements: Node.js, Python 3, and a Chromium-based browser. Windows LBK integration also requires the `py` launcher.

```bash
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
python3 dev/package.py
```

GitHub Actions checks pushes and pull requests, including the Windows bridge installer. A tag matching the manifest version creates a draft GitHub release with a ZIP and SHA-256 checksum. Publishing the draft and submitting to the Chrome Web Store are separate steps.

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

**Steam client with Extendium / Клієнт Steam з Extendium**

![Steam client search suggestions with localization badges](docs/media/screenshots/extendium-search.png)

![Steam client game page with an official language badge](docs/media/screenshots/extendium-game.png)

**Extension settings and LBK bridge / Налаштування розширення та міст LBK**

![Extension settings with the LBK bridge connected](docs/media/screenshots/extendium-settings.png)

![Extension settings in English](docs/media/screenshots/settings-english.png)

</details>

## 🇺🇦 Українська

**Steam Localization Badge** від [**Yataktyni**](https://x.com/yataktyni) показує підтримку мов на сторінках і картках ігор Steam. Розширення використовує напрацювання [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge) для Chromium-браузерів і магазину Steam через Extendium.

### ✨ Можливості

- **🌍 29 мов Steam**: вибір мови вручну або автоматично за мовою браузера. Додаткова трофейна мова відкривається промокодом. Частина текстів налаштувань поки відображається англійською або українською.
- **🎮 Бейджі в Steam**: статус офіційної локалізації на сторінках ігор, підтримуваних картках магазину, у пошуку та його підказках, списку бажаного, центрах спільноти та підтримуваних списках ігор профілю. Картки перевіряються під час появи на екрані.
- **🇺🇦 Переклади спільноти**: для української можна ввімкнути перевірку [Kuli](https://kuli.com.ua/) та локального каталогу [LBK Launcher](https://lbklauncher.com/). Налаштування цих джерел доступні для української мови.
- **🧩 LBK у Windows**: необов'язковий локальний міст знаходить гру в каталозі LBK та відкриває вибраний переклад у лаунчері. Якщо міст не знаходить зареєстрованого лаунчера, кнопка веде на сторінку налаштування LBK. Якщо міст або каталог недоступні, відкривається загальний каталог. Якщо робочий каталог не містить гри, кнопка LBK на її сторінці приховується.
- **🛠️ Налаштування вигляду**: окремі перемикачі для сторінок і карток, чотири кути для карток, прапор із текстом або лише прапор на сторінці гри. Після змін оновіть сторінку Steam.
- **🔗 Ресурси спільноти**: у налаштуваннях є посилання на доступні портали для вибраної мови. Посилання саме по собі не підтверджує наявність перекладу гри.
- **🎁 Трофейна мова**: безкоштовний промокод можна запитати в [@yataktyni у X](https://x.com/yataktyni); донат є добровільним і не потрібний для отримання коду. Коди видаються вручну, їхня кількість може бути обмежена. Одноразовий код прив'язується до профілю розширення. Пошук перекладів на сторінці гри використовує точну назву й не вибирає неоднозначні результати автоматично.

### Що означають бейджі

На сторінці гри зелений означає офіційну підтримку мови, жовтий вказує на переклад спільноти, червоний означає, що офіційну підтримку не вказано, а сірий показує перевірку або недоступність даних. На картках зелений позначає офіційну підтримку, жовтий - знайдений переклад спільноти; без підтвердженого результату остаточний бейдж не показується. Бейдж показує доступну інформацію, а не перекладає гру самостійно.

Магазин Steam також працює через Extendium у клієнті Steam. Бейджі обкладинок бібліотеки експериментальні, інтеграцію зі сторінками ігор бібліотеки ще не реалізовано.

### 📥 Встановлення

Публікація в Chrome Web Store ще попереду. Встановіть реліз із GitHub так:

1. Завантажте `steam-localization-badge-<версія>.zip` зі [сторінки релізів GitHub](https://github.com/yataktyni/steam-localization-badge/releases) і розпакуйте в постійну папку.
2. Відкрийте менеджер розширень браузера (наприклад, `chrome://extensions` у Chrome), увімкніть **режим розробника** та виберіть **Завантажити розпаковане розширення**.
3. Виберіть розпаковану папку з файлом `manifest.json`. Натисніть іконку розширення, виберіть мову й оновіть уже відкриті сторінки Steam.
4. Для оновлення замініть файли в тій самій папці файлами з нового релізу, натисніть оновлення розширення в менеджері та оновіть сторінки Steam.

### Клієнт Steam з Extendium

1. Встановіть [Millennium](https://steambrew.app/) та [Extendium](https://github.com/BossSloth/Extendium), увімкніть Extendium у Millennium і перезапустіть Steam за його інструкцією.
2. Завантажте й розпакуйте ZIP релізу цього розширення. У Steam відкрийте меню Extendium з іконкою пазла та виберіть **Manage extensions**.
3. Натисніть **Advanced extension management**, увімкніть **Developer mode**, виберіть **Load unpacked** і вкажіть розпаковану папку з `manifest.json`.
4. Увімкніть розширення й оновіть сторінку магазину Steam. Деталі є в [інструкції Extendium](https://github.com/BossSloth/Extendium#manual-extension-installation).

Магазин і підтримувані сторінки спільноти працюють через вебінтеграцію; обкладинки бібліотеки експериментальні, а сторінки ігор бібліотеки ще не підтримуються. Встановлення та оновлення в Extendium виконується окремо від браузера.

### 🧩 Налаштування LBK у Windows

1. Встановіть Python 3 із компонентом `py` та [LBK Launcher](https://lbklauncher.com/setup).
2. У налаштуваннях розширення виберіть українську мову й відкрийте **Налаштувати LBK у Windows**.
3. Завантажте та розпакуйте архів мосту. Скопіюйте запропоновану команду, запустіть її в PowerShell і вкажіть шлях до розпакованої папки.
4. Оновіть розширення та сторінку Steam. Стан мосту можна перевірити в налаштуваннях.

Міст реєструється для поточного користувача Windows, читає локальну базу LBK без її завантаження в мережу та перевіряє вибраний переклад перед відкриттям. Після оновлення файлів мосту запустіть встановлення повторно. Портативний або незареєстрований лаунчер може не визначитися.

Для видалення мосту видаліть `%LOCALAPPDATA%\SteamLocalizationBadge\native` та ключ реєстру `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`.

### 🔒 Дані та приватність

Повна [політика приватності](PRIVACY.md).

AppID ігор надсилаються до Steam Store API. Залежно від налаштувань назви ігор можуть надсилатися до Kuli або стороннього каталогу трофейної мови; ці сервіси отримують IP-адресу з'єднання і можуть бути недоступні в окремих мережах. Запити можуть виконуватися для видимих карток.

Для активації промокоду сервіс отримує код і випадково згенерований ідентифікатор профілю. Активація в Decky автоматично не переноситься до іншого профілю браузера. Міст LBK читає каталог локально, сайт LBK не сканується.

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
