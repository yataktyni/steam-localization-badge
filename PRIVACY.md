# Privacy Policy: Steam Localization Badge

Last updated: 4 December 2026

Steam Localization Badge is developed by Yataktyni. It displays language support and available community translations for games on supported Steam pages. Contact: [@yataktyni on X](https://x.com/yataktyni).

## Information used by the extension

In the browser extension (v0.5.1 and later), badge processing, service lookups, the optional native LBK bridge and promo redemption remain off until you explicitly choose **Enable badges** in Options. You can choose **Not now** or **Disable badges** at any time; this stops new lookups and clears temporary badge caches without deleting your preferences. An already-started external or native-host operation may finish, but its result is not applied after the browser observes or rechecks revocation. Refresh Steam pages after enabling again. Existing native-host installation and already redeemed codes are not automatically removed.

The extension reads information on supported Steam Store and Steam Community pages, including game names, game identifiers and page URLs, to display badges. It may also read supported Steam client library pages when run in a compatible environment. Settings, the chosen language and optional promotion activation information are stored in the browser's extension storage. Temporary results may be cached in memory. The extension does not need access to your Steam password or payment information.

## Requests to other services

- **Steam Store, operated by Valve:** game identifiers are sent to Steam to obtain language metadata.
- **Ihrovyi Prystanok:** when Ukrainian Kuli or LBK checks are enabled, Steam game IDs are sent to prystanok.com.ua to look up community localization data.
- **Kuli:** when the Ukrainian community check is enabled, game titles may be sent to Kuli to find translations. The check can run for visible game cards and game pages.
- **Optional trophy-language catalog:** if that language is unlocked and selected, game titles may be sent to the third-party Zone of Games catalog to look for community translations.
- **Promotion service:** if you submit a promo code, the code and a randomly generated profile claim are sent to the developer's service hosted by Cloudflare. The service uses the request IP address to limit abuse. For single-use codes, it stores hashes of the code and profile claim and the redemption time in a Cloudflare D1 database. This associates redemption with the profile claim without storing the code or claim in plain text in that database.

These services receive the network information needed to handle requests, such as your IP address. Their operators and infrastructure providers may process request data under their own policies. Lookups may occur for visible game cards as well as game pages. Kuli checks can be disabled in the extension settings; the optional trophy-language lookup is used only when that language is unlocked and selected.

## Optional LBK integration

On Windows, macOS, or Linux, you may separately install an optional local helper to connect the extension to LBK Launcher (needed only outside Millennium). The helper checks the local launcher registration and reads the local LBK catalog and Steam Workshop `appworkshop_*.acf` files to find translations for a game. On your request, it opens a selected translation in LBK Launcher. The helper does not upload the LBK database. Communication between the extension and helper uses browser native messaging.

## Retention and controls

Browser settings and the activation claim remain in extension storage until changed or removed by the browser or user. In-memory caches are temporary. Single-use redemption records are stored by the promotion service until they are removed; the checked-in service does not define an automatic expiration period. Infrastructure providers may retain operational or security logs under their own settings and policies. Contact the developer about a deletion request or questions about retention.

You can disable supported community sources in settings, avoid redeeming a promo code, or uninstall the extension. Removing the extension does not automatically uninstall the separately installed LBK helper; removal instructions are in the [README](https://github.com/yataktyni/steam-localization-badge#-optional-local-lbk-bridge-windows-macos-linux).

The extension may link to other sites, including Kuli, LBK Launcher, donation services and X. Those services have their own privacy practices. Steam Localization Badge is not affiliated with or endorsed by these services or by Valve.

The use and transfer of information received from Google APIs will adhere to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements.
