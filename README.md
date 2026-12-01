# Steam Localization Badge

A Chromium extension by **Yataktyni**, based on [Decky Localization Badge](https://github.com/yataktyni/decky-lang-badge). It shows Steam's official language support on game pages and visible cards. Ukrainian results can also use Kuli and the user's local LBK Launcher catalog. The optional trophy language uses the same promotional-code service and community sources as the Decky plugin. Its additional source lookup uses exact game titles on game pages; ambiguous matches are not automatically selected.

The extension offers the 29 regular target languages from Decky, an auto option, and the promotional trophy language. Automatic community lookup currently covers Ukrainian and the optional trophy language. Settings also provide language-specific community portal links where available, without asserting that a translation exists. Some interface text remains Ukrainian or English.

## Install for development

1. Open `chrome://extensions` or `vivaldi://extensions`, enable Developer mode and choose **Load unpacked**.
2. Run `python3 dev/package.py` once to generate the LBK setup archive, then select this repository directory. Alternatively, run `python3 dev/watch.py` and select `.dev-extension`.
3. Reload the extension and Steam page after source changes. Automatic reload is disabled.

Click the extension icon for settings, donation links and the optional Windows LBK setup guide. The guide downloads a setup archive containing the native host; the user extracts it and runs the displayed PowerShell command. Python 3 with the Windows `py` launcher is required. The browser extension cannot silently install native software.

The Store integration supports Chromium browsers and Steam through Extendium. Steam library cover support remains experimental; library game details are not implemented.

## LBK bridge

The Windows installer copies the host to `%LOCALAPPDATA%\SteamLocalizationBadge\native` and registers it for the current user under `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.steam_localization_badge.lbk`. Multiple extension IDs are preserved when adding a new one. The host checks the `lbk://` handler and reads `%APPDATA%\lbk-launcher\lbk.db` or `%APPDATA%\LBK Launcher\lbk.db` read-only. It receives a Steam AppID locally and does not upload the database. When requested, it verifies the selected translation against the local database before opening LBK. Rerun the installer after host changes.

If the bridge reports that the LBK protocol handler is absent, the button links to the LBK setup page. An absent handler can also mean a portable or unregistered installation. If the bridge or catalog is unavailable, the extension cannot determine installation state and links to the general LBK catalog. If a working catalog has no match, the game-page LBK button is hidden.

To remove the bridge, delete the registry key above and `%LOCALAPPDATA%\SteamLocalizationBadge\native`.

## Preparing a release

Run the checks below and review the generated ZIP. GitHub Actions runs the same checks on pushes and pull requests, including a Windows native-host installer smoke test. A tag matching the manifest version, such as `v0.2.9`, runs the checks and creates a **draft** GitHub release with the tested ZIP and its SHA-256 checksum. Review and publish the draft separately. Tags, releases, and Chrome Web Store submission are not created by the local build command.

Chrome Web Store publication is a separate process and requires a verified listing, privacy disclosures, a public privacy policy URL, and store assets.

## Data and sources

Steam app IDs are sent to the Steam Store API. For Ukrainian, game titles can be sent to Kuli when official support and local LBK data do not resolve a result; Kuli receives the connection IP. Visible cards can trigger these requests. The trophy language may send the game title to a third-party translation index; the index receives the connection IP. The index may be unreachable depending on the network; redeeming a promo code sends the code and a randomly generated profile claim to the promotion service. A single-use code is tied to that claim, so activation in Decky does not automatically unlock another browser profile.

Flag icons in `flags/` are from [flag-icons](https://github.com/lipis/flag-icons) under the MIT license reproduced in `flags/LICENSE`. Adapted Decky logic identifies its source revision in the relevant files. The LBK site is not scraped.

## Verification

```sh
node --test tests/*.test.js
python3 -m unittest discover -s tests -p 'test_*.py'
python3 dev/package.py
```

The project is under active development. Validate changes in the target browser and Steam environment before publishing.

## Українською

Розширення показує підтримку мов Steam на сторінках і картках ігор. Доступні 29 звичайних мов із Decky та трофейна мова після активації промокоду. Для української додатково перевіряються Kuli та доступний локальний каталог LBK. Переклади спільноти для інших звичайних мов поки не перевіряються; частина тексту налаштувань ще українською або англійською.

Відкрийте налаштування через іконку розширення. Для LBK у Windows завантажте набір із вкладки налаштувань, розпакуйте його та виконайте скопійовану команду в PowerShell. Якщо міст не підключений, визначити наявність LBK неможливо: кнопка відкриє загальний каталог. Якщо міст працює, але протокол LBK не зареєстрований, кнопка веде на сторінку встановлення або налаштування LBK.

Після змін коду оновлюйте розширення в браузері та сторінку Steam вручну. Для релізу тег має відповідати версії в manifest; CI перевіряє код і створює чернетку GitHub-релізу з ZIP та контрольною сумою. Сторінки магазину підтримуються в Chromium-браузерах та Steam через Extendium. Бейджі бібліотеки Steam залишаються експериментальними.

## License

GPL-3.0-only. See [LICENSE](LICENSE). Third-party licenses: [flag-icons](flags/LICENSE) and [Ultimate Steam Enhancer](LICENSE-ultimate-steam-enhancer).
