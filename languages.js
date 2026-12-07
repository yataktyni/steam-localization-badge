// Adapted from decky-lang-badge src/languages.ts at 5ea78967df527934c1d2381bdcda55f47ce32ffe (GPL-3.0-only).
var SLB_LANGUAGES = {
  "uk": {
    "name": "Українська",
    "steam": "ukrainian",
    "flag": "ua"
  },
  "pl": {
    "name": "Polski",
    "steam": "polish",
    "flag": "pl"
  },
  "cs": {
    "name": "Čeština",
    "steam": "czech",
    "flag": "cz"
  },
  "tr": {
    "name": "Türkçe",
    "steam": "turkish",
    "flag": "tr"
  },
  "pt-BR": {
    "name": "Português (Brasil)",
    "steam": "portuguese - brazil",
    "flag": "br"
  },
  "pt": {
    "name": "Português",
    "steam": "portuguese - portugal",
    "flag": "pt"
  },
  "es": {
    "name": "Español",
    "steam": "spanish - spain",
    "flag": "es"
  },
  "es-419": {
    "name": "Español (LatAm)",
    "steam": "spanish - latin america",
    "flag": "un"
  },
  "de": {
    "name": "Deutsch",
    "steam": "german",
    "flag": "de"
  },
  "fr": {
    "name": "Français",
    "steam": "french",
    "flag": "fr"
  },
  "it": {
    "name": "Italiano",
    "steam": "italian",
    "flag": "it"
  },
  "ja": {
    "name": "日本語",
    "steam": "japanese",
    "flag": "jp"
  },
  "ko": {
    "name": "한국어",
    "steam": "korean",
    "flag": "kr"
  },
  "zh-CN": {
    "name": "简体中文",
    "steam": "simplified chinese",
    "flag": "cn"
  },
  "zh-TW": {
    "name": "繁體中文",
    "steam": "traditional chinese",
    "flag": "tw"
  },
  "nl": {
    "name": "Nederlands",
    "steam": "dutch",
    "flag": "nl"
  },
  "sv": {
    "name": "Svenska",
    "steam": "swedish",
    "flag": "se"
  },
  "da": {
    "name": "Dansk",
    "steam": "danish",
    "flag": "dk"
  },
  "fi": {
    "name": "Suomi",
    "steam": "finnish",
    "flag": "fi"
  },
  "no": {
    "name": "Norsk",
    "steam": "norwegian",
    "flag": "no"
  },
  "hu": {
    "name": "Magyar",
    "steam": "hungarian",
    "flag": "hu"
  },
  "ro": {
    "name": "Română",
    "steam": "romanian",
    "flag": "ro"
  },
  "bg": {
    "name": "Български",
    "steam": "bulgarian",
    "flag": "bg"
  },
  "el": {
    "name": "Ελληνικά",
    "steam": "greek",
    "flag": "gr"
  },
  "ar": {
    "name": "العربية",
    "steam": "arabic",
    "flag": "sa"
  },
  "th": {
    "name": "ไทย",
    "steam": "thai",
    "flag": "th"
  },
  "vi": {
    "name": "Tiếng Việt",
    "steam": "vietnamese",
    "flag": "vn"
  },
  "id": {
    "name": "Bahasa Indonesia",
    "steam": "indonesian",
    "flag": "id"
  },
  "en": {
    "name": "English",
    "steam": "english",
    "flag": "gb"
  }
,
  "ru": { "name": "Трофейный", "steam": "russian", "flag": "ua" }
};


// Community portal links follow the language-specific list in Decky.
var SLB_COMMUNITY_LINKS = {
  pl: [['Graj Po Polsku', 'https://grajpopolsku.pl/']],
  cs: [['Lokalizace.net', 'https://lokalizace.net/'], ['PřekladyHer.eu', 'https://prekladyher.eu/'], ['Herní Překlady', 'https://hernipreklady.cz/']],
  tr: [['Sirius Çeviri', 'https://siriusceviri.com/'], ['Oyun Çeviri', 'https://www.oyunceviri.net/']],
  'pt-BR': [['Tribo Gamer', 'https://tribogamer.com/'], ['Central de Traduções', 'https://www.centraldetraducoes.net.br/']],
  pt: [['100Nome Traduções', 'https://100nome.net/']],
  es: [['TraduSquare', 'https://tradusquare.es/']],
  'es-419': [['TraduSquare', 'https://tradusquare.es/']],
  de: [['schote.biz', 'https://www.schote.biz/']],
  fr: [['TraductionJeux.com', 'https://traductionjeux.com/']],
  it: [['RPG Italia', 'https://www.rpgitalia.net/']],
  ja: [['日本語化まとめ Wiki', 'https://wikiwiki.jp/nihongoka/']],
  ko: [['한글로게임', 'https://www.hangulogame.com/'], ['아카라이브 한글패치', 'https://arca.live/b/koreanpatch']],
  'zh-CN': [['ParaTranz', 'https://paratranz.cn/'], ['3DMGAME', 'https://www.3dmgame.com/'], ['游侠网 (Ali213)', 'https://www.ali213.net/']],
  'zh-TW': [['巴哈姆特 (Bahamut)', 'https://forum.gamer.com.tw/']],
  nl: [['Steam Workshop (NL)', 'https://steamcommunity.com/sharedfiles/browse/?searchtext=dutch+translation']],
  sv: [['Steam Workshop (SV)', 'https://steamcommunity.com/sharedfiles/browse/?searchtext=swedish+translation']],
  da: [['Steam Workshop (DA)', 'https://steamcommunity.com/sharedfiles/browse/?searchtext=danish+translation']],
  fi: [['Steam Workshop (FI)', 'https://steamcommunity.com/sharedfiles/browse/?searchtext=finnish+translation']],
  no: [['Steam Workshop (NO)', 'https://steamcommunity.com/sharedfiles/browse/?searchtext=norwegian+translation']],
  hu: [['Magyarítások Portál', 'https://magyaritasok.hu/']],
  ro: [['LuLa Translate', 'https://lulatranslate.com/']],
  bg: [['AdventurersBG', 'https://adventurersbg.info/']],
  el: [['Greek Translation Crew', 'https://greektranslationcrew.gr/']],
  ar: [['Ta3reb', 'https://ta3reb.com/'], ['Play in Arabic', 'https://playinarabic.com/'], ['Arabic Hesham', 'https://arabichesham.com/']],
  th: [['Steam Workshop (TH)', 'https://steamcommunity.com/sharedfiles/browse/?searchtext=thai+translation']],
  vi: [['Việt Hóa Game', 'https://viethoagame.com/']],
  id: [['LOKA GAME', 'https://lokagame.id/']],
};

function resolveLanguage(setting, locale) {
  if (setting !== 'auto') return Object.hasOwn(SLB_LANGUAGES, setting) ? setting : 'uk';
  const value = String(locale || '').replace(/_/g, '-').toLowerCase();
  if (value === 'pt-br') return 'pt-BR';
  if (/^zh-(tw|hk|mo)/.test(value) || value.includes('hant')) return 'zh-TW';
  if (value.startsWith('zh')) return 'zh-CN';
  if (/^es-(419|mx|ar|co|cl|pe|ve|ec|gt|cu|bo|do|hn|py|sv|ni|cr|pa|uy|pr)/.test(value)) return 'es-419';
  const base = value.split('-')[0];
  if (base === 'nb' || base === 'nn') return 'no';
  if (base === 'en' || base === 'ru') return 'uk';
  return Object.hasOwn(SLB_LANGUAGES, base) ? base : 'uk';
}
