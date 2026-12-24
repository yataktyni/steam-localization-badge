const MILLENNIUM_IS_CLIENT_MODULE = !1, pluginName = "steam-localization-badge";
(window.PLUGIN_LIST ||= {})[pluginName] ||= {};
window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS ||= {};

let PluginEntryPointMain = function () {
  "use strict";

  const PAGE_BADGE_CLASS = "slb-webkit-page-badge";
  const TILE_BADGE_CLASS = "slb-webkit-tile-badge";
  const MODAL_ID = "slb-webkit-modal";

  const LANGUAGES = [
    { code: "uk", flagAsset: "ua", name: "Українська", store: s => s.includes("ukrainian"), ukCommunity: true },
    { code: "pl", flagAsset: "pl", name: "Polski", store: s => s.includes("polish") },
    { code: "cs", flagAsset: "cz", name: "Čeština", store: s => s.includes("czech") },
    { code: "tr", flagAsset: "tr", name: "Türkçe", store: s => s.includes("turkish") },
    { code: "pt-BR", flagAsset: "br", name: "Português (Brasil)", store: s => s.includes("portuguese - brazil") },
    { code: "pt", flagAsset: "pt", name: "Português", store: s => s.includes("portuguese - portugal") || (s.includes("portuguese") && !s.includes("brazil")) },
    { code: "es", flagAsset: "es", name: "Español", store: s => s.includes("spanish - spain") || (s.includes("spanish") && !s.includes("latin america")) },
    { code: "es-419", flagAsset: "un", name: "Español (LatAm)", store: s => s.includes("spanish - latin america") },
    { code: "de", flagAsset: "de", name: "Deutsch", store: s => s.includes("german") },
    { code: "fr", flagAsset: "fr", name: "Français", store: s => s.includes("french") },
    { code: "it", flagAsset: "it", name: "Italiano", store: s => s.includes("italian") },
    { code: "ja", flagAsset: "jp", name: "日本語", store: s => s.includes("japanese") },
    { code: "ko", flagAsset: "kr", name: "한국어", store: s => s.includes("korean") },
    { code: "zh-CN", flagAsset: "cn", name: "简体中文", store: s => s.includes("simplified chinese") },
    { code: "zh-TW", flagAsset: "tw", name: "繁體中文", store: s => s.includes("traditional chinese") },
    { code: "nl", flagAsset: "nl", name: "Nederlands", store: s => s.includes("dutch") },
    { code: "sv", flagAsset: "se", name: "Svenska", store: s => s.includes("swedish") },
    { code: "da", flagAsset: "dk", name: "Dansk", store: s => s.includes("danish") },
    { code: "fi", flagAsset: "fi", name: "Suomi", store: s => s.includes("finnish") },
    { code: "no", flagAsset: "no", name: "Norsk", store: s => s.includes("norwegian") },
    { code: "hu", flagAsset: "hu", name: "Magyar", store: s => s.includes("hungarian") },
    { code: "ro", flagAsset: "ro", name: "Română", store: s => s.includes("romanian") },
    { code: "bg", flagAsset: "bg", name: "Български", store: s => s.includes("bulgarian") },
    { code: "el", flagAsset: "gr", name: "Ελληνικά", store: s => s.includes("greek") },
    { code: "ar", flagAsset: "sa", name: "العربية", store: s => s.includes("arabic") },
    { code: "th", flagAsset: "th", name: "ไทย", store: s => s.includes("thai") },
    { code: "vi", flagAsset: "vn", name: "Tiếng Việt", store: s => s.includes("vietnamese") },
    { code: "id", flagAsset: "id", name: "Bahasa Indonesia", store: s => s.includes("indonesian") },
    { code: "en", flagAsset: "gb", name: "English", store: s => s.includes("english") },
    { code: "ru", flagAsset: "ua", name: "Трофейный", store: s => s.includes("russian"), trophy: true },
  ];

    const UI_STRINGS = {
    "en": {"official": "Official", "community": "Community", "installed": "Installed", "none": "None", "checking": "Checking...", "unavailable": "Unavailable", "update": "Update", "text": "Text", "voice": "Voice", "achievements": "Achievements", "modalTitle": "LBK Launcher Translations", "openInLbk": "Open in LBK Launcher", "openingLbk": "Opening LBK Launcher...", "lbkNotInstalled": "LBK Launcher is not installed or registered.", "lbkLaunchFail": "Could not launch LBK Launcher.", "openKuli": "Open on Kuli.com.ua"},
    "uk": {"official": "Офіційна", "community": "Спільнота", "installed": "Встановлено", "none": "Відсутня", "checking": "Перевірка...", "unavailable": "Недоступно", "update": "Оновлення", "text": "Текст", "voice": "Озвучка", "achievements": "Досягнення", "modalTitle": "Переклади в LBK Launcher", "openInLbk": "Відкрити в LBK Launcher", "openingLbk": "Запуск LBK Launcher...", "lbkNotInstalled": "LBK Launcher не встановлено або не зареєстровано.", "lbkLaunchFail": "Не вдалося запустити LBK Launcher.", "openKuli": "Відкрити на Kuli.com.ua"},
    "ru": {"official": "Официальный", "community": "Сообщество", "installed": "Установлено", "none": "Отсутствует", "checking": "Проверка...", "unavailable": "Недоступно", "update": "Обновление", "text": "Текст", "voice": "Озвучка", "achievements": "Достижения", "modalTitle": "Переводы LBK Launcher", "openInLbk": "Открыть в LBK Launcher", "openingLbk": "Запуск LBK Launcher...", "lbkNotInstalled": "LBK Launcher не установлен или не зарегистрирован.", "lbkLaunchFail": "Не удалось запустить LBK Launcher.", "openKuli": "Открыть на Kuli.com.ua"},
    "pl": {"official": "Oficjalna", "community": "Społeczność", "installed": "Zainstalowano", "none": "Brak", "checking": "Sprawdzanie...", "unavailable": "Niedostępne", "update": "Aktualizacja", "text": "Tekst", "voice": "Dubbing", "achievements": "Osiągnięcia", "modalTitle": "Tłumaczenia w LBK Launcher", "openInLbk": "Otwórz LBK Launcher", "openingLbk": "Otwieranie LBK Launcher...", "lbkNotInstalled": "LBK Launcher nie jest zainstalowany lub zarejestrowany.", "lbkLaunchFail": "Nie udało się otworzyć LBK Launcher", "openKuli": "Otwórz na Kuli.com.ua"},
    "cs": {"official": "Oficiální", "community": "Komunita", "installed": "Nainstalováno", "none": "Chybí", "checking": "Kontrola...", "unavailable": "Nedostupné", "update": "Aktualizace", "text": "Text", "voice": "Dabing", "achievements": "Achievementy", "modalTitle": "Překlady v LBK Launcher", "openInLbk": "Otevřít LBK Launcher", "openingLbk": "Otevírání LBK Launcher...", "lbkNotInstalled": "LBK Launcher není nainstalován ani zaregistrován.", "lbkLaunchFail": "Nepodařilo se otevřít LBK Launcher", "openKuli": "Otevřít na Kuli.com.ua"},
    "tr": {"official": "Resmi", "community": "Topluluk", "installed": "Yüklendi", "none": "Yok", "checking": "Kontrol ediliyor...", "unavailable": "Kullanılamıyor", "update": "Güncelleme", "text": "Metin", "voice": "Seslendirme", "achievements": "Başarımlar", "modalTitle": "LBK Launcher Çevirileri", "openInLbk": "LBK Launcher'ı Aç", "openingLbk": "LBK Launcher açılıyor...", "lbkNotInstalled": "LBK Launcher yüklü veya kayıtlı değil.", "lbkLaunchFail": "LBK Launcher açılamadı", "openKuli": "Kuli.com.ua üzerinde aç"},
    "pt-BR": {"official": "Oficial", "community": "Comunidade", "installed": "Instalado", "none": "Nenhuma", "checking": "Verificando...", "unavailable": "Indisponível", "update": "Atualização", "text": "Texto", "voice": "Dublagem", "achievements": "Conquistas", "modalTitle": "Traduções no LBK Launcher", "openInLbk": "Abrir LBK Launcher", "openingLbk": "Abrindo LBK Launcher...", "lbkNotInstalled": "LBK Launcher não está instalado ou registrado.", "lbkLaunchFail": "Falha ao abrir LBK Launcher", "openKuli": "Abrir em Kuli.com.ua"},
    "pt": {"official": "Oficial", "community": "Comunidade", "installed": "Instalado", "none": "Nenhuma", "checking": "A verificar...", "unavailable": "Indisponível", "update": "Atualização", "text": "Texto", "voice": "Dobragem", "achievements": "Proezas", "modalTitle": "Traduções no LBK Launcher", "openInLbk": "Abrir LBK Launcher", "openingLbk": "A abrir LBK Launcher...", "lbkNotInstalled": "LBK Launcher não está instalado ou registado.", "lbkLaunchFail": "Falha ao abrir LBK Launcher", "openKuli": "Abrir em Kuli.com.ua"},
    "es": {"official": "Oficial", "community": "Comunidad", "installed": "Instalado", "none": "Ninguna", "checking": "Comprobando...", "unavailable": "No disponible", "update": "Actualización", "text": "Texto", "voice": "Doblaje", "achievements": "Logros", "modalTitle": "Traducciones en LBK Launcher", "openInLbk": "Abrir LBK Launcher", "openingLbk": "Abriendo LBK Launcher...", "lbkNotInstalled": "LBK Launcher no está instalado ni registrado.", "lbkLaunchFail": "No se pudo abrir LBK Launcher", "openKuli": "Abrir en Kuli.com.ua"},
    "es-419": {"official": "Oficial", "community": "Comunidad", "installed": "Instalado", "none": "Ninguna", "checking": "Comprobando...", "unavailable": "No disponible", "update": "Actualización", "text": "Texto", "voice": "Doblaje", "achievements": "Logros", "modalTitle": "Traducciones en LBK Launcher", "openInLbk": "Abrir LBK Launcher", "openingLbk": "Abriendo LBK Launcher...", "lbkNotInstalled": "LBK Launcher no está instalado ni registrado.", "lbkLaunchFail": "No se pudo abrir LBK Launcher", "openKuli": "Abrir en Kuli.com.ua"},
    "de": {"official": "Offiziell", "community": "Community", "installed": "Installiert", "none": "Keine", "checking": "Prüfung läuft...", "unavailable": "Nicht verfügbar", "update": "Update", "text": "Text", "voice": "Sprachausgabe", "achievements": "Errungenschaften", "modalTitle": "Übersetzungen im LBK Launcher", "openInLbk": "LBK Launcher öffnen", "openingLbk": "LBK Launcher wird geöffnet...", "lbkNotInstalled": "LBK Launcher ist nicht installiert oder registriert.", "lbkLaunchFail": "LBK Launcher konnte nicht geöffnet werden", "openKuli": "Auf Kuli.com.ua öffnen"},
    "fr": {"official": "Officielle", "community": "Communauté", "installed": "Installé", "none": "Aucune", "checking": "Vérification...", "unavailable": "Indisponible", "update": "Mise à jour", "text": "Texte", "voice": "Doublage", "achievements": "Succès", "modalTitle": "Traductions dans LBK Launcher", "openInLbk": "Ouvrir LBK Launcher", "openingLbk": "Ouverture de LBK Launcher...", "lbkNotInstalled": "LBK Launcher n'est pas installé ou enregistré.", "lbkLaunchFail": "Impossible d'ouvrir LBK Launcher", "openKuli": "Ouvrir sur Kuli.com.ua"},
    "it": {"official": "Ufficiale", "community": "Comunità", "installed": "Installato", "none": "Nessuna", "checking": "Controllo...", "unavailable": "Non disponibile", "update": "Aggiornamento", "text": "Testo", "voice": "Doppiaggio", "achievements": "Obiettivi", "modalTitle": "Traduzioni in LBK Launcher", "openInLbk": "Apri LBK Launcher", "openingLbk": "Apertura di LBK Launcher...", "lbkNotInstalled": "LBK Launcher non è installato o registrato.", "lbkLaunchFail": "Impossibile aprire LBK Launcher", "openKuli": "Apri su Kuli.com.ua"},
    "ja": {"official": "公式", "community": "コミュニティ", "installed": "インストール済み", "none": "なし", "checking": "確認中...", "unavailable": "利用不可", "update": "更新あり", "text": "テキスト", "voice": "音声", "achievements": "実績", "modalTitle": "LBK Launcher の翻訳", "openInLbk": "LBK Launcher を開く", "openingLbk": "LBK Launcher を起動しています...", "lbkNotInstalled": "LBK Launcher がインストールまたは登録されていません。", "lbkLaunchFail": "LBK Launcher を起動できませんでした", "openKuli": "Kuli.com.ua で開く"},
    "ko": {"official": "공식", "community": "커뮤니티", "installed": "설치됨", "none": "없음", "checking": "확인 중...", "unavailable": "사용 불가", "update": "업데이트", "text": "텍스트", "voice": "음성", "achievements": "도전 과제", "modalTitle": "LBK Launcher 번역", "openInLbk": "LBK Launcher 열기", "openingLbk": "LBK Launcher 여는 중...", "lbkNotInstalled": "LBK Launcher가 설치 또는 등록되지 않았습니다.", "lbkLaunchFail": "LBK Launcher를 열지 못했습니다", "openKuli": "Kuli.com.ua에서 열기"},
    "zh-CN": {"official": "官方", "community": "社区", "installed": "已安装", "none": "无", "checking": "检查中...", "unavailable": "不可用", "update": "有更新", "text": "文本", "voice": "配音", "achievements": "成就", "modalTitle": "LBK Launcher 翻译", "openInLbk": "打开 LBK Launcher", "openingLbk": "正在打开 LBK Launcher...", "lbkNotInstalled": "LBK Launcher 未安装或未注册。", "lbkLaunchFail": "无法打开 LBK Launcher", "openKuli": "在 Kuli.com.ua 打开"},
    "zh-TW": {"official": "官方", "community": "社群", "installed": "已安裝", "none": "無", "checking": "檢查中...", "unavailable": "無法使用", "update": "有更新", "text": "文字", "voice": "配音", "achievements": "成就", "modalTitle": "LBK Launcher 翻譯", "openInLbk": "開啟 LBK Launcher", "openingLbk": "正在開啟 LBK Launcher...", "lbkNotInstalled": "LBK Launcher 未安裝或未註冊。", "lbkLaunchFail": "無法開啟 LBK Launcher", "openKuli": "在 Kuli.com.ua 開啟"},
    "nl": {"official": "Officieel", "community": "Community", "installed": "Geïnstalleerd", "none": "Geen", "checking": "Controleren...", "unavailable": "Niet beschikbaar", "update": "Update", "text": "Tekst", "voice": "Stemmen", "achievements": "Prestaties", "modalTitle": "Vertalingen in LBK Launcher", "openInLbk": "LBK Launcher openen", "openingLbk": "LBK Launcher openen...", "lbkNotInstalled": "LBK Launcher is niet geïnstalleerd of geregistreerd.", "lbkLaunchFail": "Kan LBK Launcher niet openen", "openKuli": "Openen op Kuli.com.ua"},
    "sv": {"official": "Officiell", "community": "Gemenskap", "installed": "Installerad", "none": "Saknas", "checking": "Kontrollerar...", "unavailable": "Ej tillgänglig", "update": "Uppdatering", "text": "Text", "voice": "Röst", "achievements": "Prestationer", "modalTitle": "Översättningar i LBK Launcher", "openInLbk": "Öppna LBK Launcher", "openingLbk": "Öppnar LBK Launcher...", "lbkNotInstalled": "LBK Launcher är inte installerad eller registrerad.", "lbkLaunchFail": "Kunde inte öppna LBK Launcher", "openKuli": "Öppna på Kuli.com.ua"},
    "da": {"official": "Officiel", "community": "Fællesskab", "installed": "Installeret", "none": "Ingen", "checking": "Tjekker...", "unavailable": "Utilgængelig", "update": "Opdatering", "text": "Tekst", "voice": "Tale", "achievements": "Præstationer", "modalTitle": "Oversættelser i LBK Launcher", "openInLbk": "Åbn LBK Launcher", "openingLbk": "Åbner LBK Launcher...", "lbkNotInstalled": "LBK Launcher er ikke installeret eller registreret.", "lbkLaunchFail": "Kunne ikke åbne LBK Launcher", "openKuli": "Åbn på Kuli.com.ua"},
    "fi": {"official": "Virallinen", "community": "Yhteisö", "installed": "Asennettu", "none": "Ei ole", "checking": "Tarkistetaan...", "unavailable": "Ei saatavilla", "update": "Päivitys", "text": "Teksti", "voice": "Ääninäyttely", "achievements": "Saavutukset", "modalTitle": "LBK Launcher -käännökset", "openInLbk": "Avaa LBK Launcher", "openingLbk": "Avataan LBK Launcher...", "lbkNotInstalled": "LBK Launcheria ei ole asennettu tai rekisteröity.", "lbkLaunchFail": "LBK Launcheria ei voitu avata", "openKuli": "Avaa osoitteessa Kuli.com.ua"},
    "no": {"official": "Offisiell", "community": "Fellesskap", "installed": "Installert", "none": "Ingen", "checking": "Sjekker...", "unavailable": "Utilgjengelig", "update": "Oppdatering", "text": "Tekst", "voice": "Tale", "achievements": "Prestasjoner", "modalTitle": "Oversettelser i LBK Launcher", "openInLbk": "Åpne LBK Launcher", "openingLbk": "Åpner LBK Launcher...", "lbkNotInstalled": "LBK Launcher er ikke installert eller registrert.", "lbkLaunchFail": "Kunne ikke åpne LBK Launcher", "openKuli": "Åpne på Kuli.com.ua"},
    "hu": {"official": "Hivatalos", "community": "Közösségi", "installed": "Telepítve", "none": "Nincs", "checking": "Ellenőrzés...", "unavailable": "Nem elérhető", "update": "Frissítés", "text": "Szöveg", "voice": "Szinkron", "achievements": "Teljesítmények", "modalTitle": "LBK Launcher fordítások", "openInLbk": "LBK Launcher megnyitása", "openingLbk": "LBK Launcher megnyitása...", "lbkNotInstalled": "Az LBK Launcher nincs telepítve vagy regisztrálva.", "lbkLaunchFail": "Az LBK Launcher megnyitása sikertelen", "openKuli": "Megnyitás a Kuli.com.ua oldalon"},
    "ro": {"official": "Oficială", "community": "Comunitate", "installed": "Instalat", "none": "Lipsă", "checking": "Se verifică...", "unavailable": "Indisponibil", "update": "Actualizare", "text": "Text", "voice": "Dublaj", "achievements": "Realizări", "modalTitle": "Traduceri în LBK Launcher", "openInLbk": "Deschide LBK Launcher", "openingLbk": "Se deschide LBK Launcher...", "lbkNotInstalled": "LBK Launcher nu este instalat sau înregistrat.", "lbkLaunchFail": "Nu s-a putut deschide LBK Launcher", "openKuli": "Deschide pe Kuli.com.ua"},
    "bg": {"official": "Официална", "community": "Общност", "installed": "Инсталирано", "none": "Липсва", "checking": "Проверка...", "unavailable": "Недостъпно", "update": "Актуализация", "text": "Текст", "voice": "Озвучаване", "achievements": "Постижения", "modalTitle": "Преводи в LBK Launcher", "openInLbk": "Отвори LBK Launcher", "openingLbk": "Отваряне на LBK Launcher...", "lbkNotInstalled": "LBK Launcher не е инсталиран или регистриран.", "lbkLaunchFail": "Неуспешно отваряне на LBK Launcher", "openKuli": "Отвори в Kuli.com.ua"},
    "el": {"official": "Επίσημη", "community": "Κοινότητα", "installed": "Εγκατεστημένο", "none": "Καμία", "checking": "Έλεγχος...", "unavailable": "Μη διαθέσιμο", "update": "Ενημέρωση", "text": "Κείμενο", "voice": "Μεταγλώττιση", "achievements": "Επιτεύγματα", "modalTitle": "Μεταφράσεις στο LBK Launcher", "openInLbk": "Άνοιγμα LBK Launcher", "openingLbk": "Άνοιγμα LBK Launcher...", "lbkNotInstalled": "Το LBK Launcher δεν είναι εγκατεστημένο ή καταχωρημένο.", "lbkLaunchFail": "Αποτυχία ανοίγματος LBK Launcher", "openKuli": "Άνοιγμα στο Kuli.com.ua"},
    "ar": {"official": "رسمي", "community": "المجتمع", "installed": "مثبّت", "none": "لا يوجد", "checking": "جارٍ التحقق...", "unavailable": "غير متاح", "update": "تحديث", "text": "النص", "voice": "الدبلجة", "achievements": "الإنجازات", "modalTitle": "ترجمات LBK Launcher", "openInLbk": "فتح LBK Launcher", "openingLbk": "جارٍ فتح LBK Launcher...", "lbkNotInstalled": "LBK Launcher غير مثبت أو غير مسجل.", "lbkLaunchFail": "تعذر فتح LBK Launcher", "openKuli": "فتح على Kuli.com.ua"},
    "th": {"official": "ทางการ", "community": "ชุมชน", "installed": "ติดตั้งแล้ว", "none": "ไม่มี", "checking": "กำลังตรวจสอบ...", "unavailable": "ไม่พร้อมใช้งาน", "update": "อัปเดต", "text": "ข้อความ", "voice": "เสียงพากย์", "achievements": "รางวัลความสำเร็จ", "modalTitle": "คำแปลใน LBK Launcher", "openInLbk": "เปิด LBK Launcher", "openingLbk": "กำลังเปิด LBK Launcher...", "lbkNotInstalled": "LBK Launcher ยังไม่ได้ติดตั้งหรือลงทะเบียน", "lbkLaunchFail": "เปิด LBK Launcher ไม่สำเร็จ", "openKuli": "เปิดบน Kuli.com.ua"},
    "vi": {"official": "Chính thức", "community": "Cộng đồng", "installed": "Đã cài đặt", "none": "Không", "checking": "Đang kiểm tra...", "unavailable": "Không khả dụng", "update": "Cập nhật", "text": "Văn bản", "voice": "Lồng tiếng", "achievements": "Thành tựu", "modalTitle": "Bản dịch trên LBK Launcher", "openInLbk": "Mở LBK Launcher", "openingLbk": "Đang mở LBK Launcher...", "lbkNotInstalled": "LBK Launcher chưa được cài đặt hoặc đăng ký.", "lbkLaunchFail": "Không thể mở LBK Launcher", "openKuli": "Mở trên Kuli.com.ua"},
    "id": {"official": "Resmi", "community": "Komunitas", "installed": "Terpasang", "none": "Tidak ada", "checking": "Memeriksa...", "unavailable": "Tidak tersedia", "update": "Pembaruan", "text": "Teks", "voice": "Sulih Suara", "achievements": "Pencapaian", "modalTitle": "Terjemahan di LBK Launcher", "openInLbk": "Buka LBK Launcher", "openingLbk": "Membuka LBK Launcher...", "lbkNotInstalled": "LBK Launcher belum terpasang atau terdaftar.", "lbkLaunchFail": "Gagal membuka LBK Launcher", "openKuli": "Buka di Kuli.com.ua"},
  };

  let settings = {
    targetLanguage: "auto",
    showOnPage: true,
    showOnCovers: true,
    badgeType: "full",
    coverPosition: "top-right",
    enableKuli: true,
    enableLbk: true,
    trophyUnlocked: false,
  };
  let flagDataUris = {};
  let lbkGames = {};
  const steamCache = new Map();
  const communityCache = new Map();

  async function callServer(method, args = {}) {
    if (typeof Millennium === "undefined" || typeof Millennium.callServerMethod !== "function") return null;
    const raw = await Millennium.callServerMethod(pluginName, method, args);
    if (typeof raw === "string") {
      try { return JSON.parse(raw); } catch { return null; }
    }
    return raw ?? null;
  }

  function detectLocale() {
    const loc = String(navigator.language || "en").toLowerCase().replace(/_/g, "-");
    if (loc.startsWith("uk")) return "uk";
    if (loc.startsWith("pt-br")) return "pt-BR";
    if (loc.startsWith("zh-tw") || loc.startsWith("zh-hk") || loc.includes("hant")) return "zh-TW";
    if (loc.startsWith("zh")) return "zh-CN";
    const base = loc.split("-")[0];
    return LANGUAGES.find(l => l.code === base && !l.trophy)?.code || "en";
  }

  function resolveTargetLang() {
    let code = settings.targetLanguage;
    if (code === "ru" && !settings.trophyUnlocked) code = "auto";
    if (!code || code === "auto") code = detectLocale();
    return LANGUAGES.find(l => l.code === code) || LANGUAGES.find(l => l.code === "en");
  }

  function t(key, code) {
    return (UI_STRINGS[code] || UI_STRINGS.en)[key] || UI_STRINGS.en[key] || key;
  }

  function appendFlagImg(parent, flagAsset, width = 16, height = 12) {
    const src = flagDataUris[flagAsset];
    if (!src) return;
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.style.cssText = `width:${width}px;height:${height}px;object-fit:cover;border-radius:2px;display:inline-block;vertical-align:middle;flex-shrink:0;`;
    parent.appendChild(img);
  }

  async function fetchSteam(appId, targetLang) {
    if (steamCache.has(appId)) {
      const c = steamCache.get(appId);
      return c ? { official: targetLang.store(c.supported), name: c.name } : null;
    }
    const res = await callServer("FetchSteamStore", { app_id: String(appId) });
    if (res?.rateLimited) return { rateLimited: true };
    if (res?.success) {
      const entry = { name: res.name || "", supported: String(res.supported_languages || "").toLowerCase() };
      steamCache.set(appId, entry);
      return { official: targetLang.store(entry.supported), name: entry.name };
    }
    return null;
  }

  async function fetchCommunity(appId, name, targetLang) {
    const key = `${targetLang.code}:${appId}:${settings.enableKuli ? 1 : 0}:${settings.enableLbk ? 1 : 0}`;
    const cached = communityCache.get(key);
    if (cached && Date.now() - cached.time < 600000) return cached.value;
    let result = { status: null, url: null };
    if (targetLang.ukCommunity && (settings.enableKuli || settings.enableLbk)) {
      const remote = await callServer("GetPrystanok", { app_id: String(appId) }).catch(() => null);
      if (settings.enableLbk && remote?.lbk?.url) result.lbk = remote.lbk;
      if (settings.enableKuli && remote?.kuli?.url) {
        result.status = /(?:^|,\s*)(?:Unofficial|SemiOfficial)(?:,|$)/.test(remote.kuli.flags) ? "COMMUNITY" : "OFFICIAL";
        result.url = remote.kuli.url;
      } else if (settings.enableKuli && name) {
        const res = await callServer("CheckKuli", { name });
        if (res?.error && !result.lbk) return { error: true };
        if (res?.result) { result.status = res.result.status === "official" ? "OFFICIAL" : "COMMUNITY"; result.url = res.result.url; }
      }
    } else if (targetLang.trophy && name) {
      const res = await callServer("CheckZog", { name });
      if (res?.error) return { error: true };
      if (res?.url) result = { status: "COMMUNITY", url: res.url };
    }
    communityCache.set(key, { value: result, time: Date.now() });
    return result;
  }

  function openLbkModal(appId, gameName, translations, kuliUrl, uiLang, flagAsset) {
    document.getElementById(MODAL_ID)?.remove();
    const overlay = document.createElement("div");
    overlay.id = MODAL_ID;
    overlay.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(10,14,20,0.8);display:flex;align-items:center;justify-content:center;padding:20px;";
    overlay.addEventListener("click", ev => { if (ev.target === overlay) overlay.remove(); });

    const box = document.createElement("div");
    box.style.cssText = "width:min(520px,92vw);max-height:80vh;overflow:auto;background:#1b2838;color:#e5e7eb;border:1px solid rgba(255,255,255,0.16);border-radius:10px;padding:18px;box-shadow:0 18px 42px rgba(0,0,0,0.65);font-family:'Motiva Sans',sans-serif;display:flex;flex-direction:column;gap:12px;";

    const header = document.createElement("div");
    header.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:16px;font-weight:700;";
    const titleWrap = document.createElement("div");
    titleWrap.style.cssText = "display:flex;align-items:center;gap:8px;";
    appendFlagImg(titleWrap, flagAsset, 20, 14);
    const titleText = document.createElement("span");
    titleText.textContent = gameName || t("modalTitle", uiLang);
    titleWrap.appendChild(titleText);
    header.appendChild(titleWrap);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "✕";
    closeBtn.style.cssText = "background:transparent;border:none;color:#9ca3af;font-size:16px;cursor:pointer;";
    closeBtn.onclick = () => overlay.remove();
    header.appendChild(closeBtn);
    box.appendChild(header);

    const statusLine = document.createElement("div");
    statusLine.style.cssText = "font-size:12px;color:#f87171;display:none;";

    const setupButton = document.createElement("button");
    setupButton.type = "button";
    setupButton.textContent = "LBK Launcher ↗";
    setupButton.style.cssText = "display:none;padding:8px 12px;border-radius:6px;cursor:pointer;";
    setupButton.onclick = () => window.open("https://lbklauncher.com/setup", "_blank", "noopener");
    box.appendChild(setupButton);
    callServer("GetLbkStatus", {}).then(result => {
      if (result?.installed === false && overlay.isConnected) {
        statusLine.textContent = t("lbkNotInstalled", uiLang);
        statusLine.style.display = "block";
        setupButton.style.display = "";
      }
    }).catch(() => {});

    for (const tr of translations) {
      const card = document.createElement("div");
      card.style.cssText = `padding:12px;border-radius:8px;display:flex;flex-direction:column;gap:8px;background:${tr.installed ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)"};border:1px solid ${tr.installed ? "rgba(16,185,129,0.45)" : "rgba(255,255,255,0.12)"};`;

      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700;";
      topRow.textContent = `${tr.team || tr.name}${tr.version ? ` v${tr.version}` : ""}`;
      const tagText = tr.has_update
        ? `⬆ ${t("update", uiLang)}${tr.installed_version && tr.version ? ` (v${tr.installed_version} → v${tr.version})` : ""}`
        : `✓ ${t("installed", uiLang)}`;
      if (tr.installed) {
        const tag = document.createElement("span");
        tag.style.cssText = `font-size:12px;color:${tr.has_update ? "#facc15" : "#4ade80"};`;
        tag.textContent = tagText;
        topRow.appendChild(tag);
      }
      card.appendChild(topRow);

      const meta = document.createElement("div");
      meta.style.cssText = "font-size:12px;opacity:0.85;display:flex;gap:10px;flex-wrap:wrap;";
      const parts = [`${t("text", uiLang)}: ${tr.translation_progress || 0}%`];
      if (tr.has_voice) parts.push(`🎙 ${t("voice", uiLang)}${tr.voice_progress != null ? ` ${tr.voice_progress}%` : ""}`);
      if (tr.has_achievements) parts.push(`🏆 ${t("achievements", uiLang)}`);
      if (tr.ai) parts.push(`AI (${tr.ai})`);
      meta.textContent = parts.join("  •  ");
      card.appendChild(meta);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = t("openInLbk", uiLang);
      btn.style.cssText = "padding:8px 12px;border:none;border-radius:6px;background:#1a9fff;color:#fff;font-weight:700;cursor:pointer;text-align:center;";
      btn.onclick = async () => {
        btn.disabled = true;
        btn.textContent = t("openingLbk", uiLang);
        statusLine.style.display = "none";
        const res = await callServer("LaunchLbk", { payload: JSON.stringify({ app_id: String(appId), translation_id: String(tr.id) }) });
        if (res?.success) {
          overlay.remove();
          return;
        }
        btn.disabled = false;
        btn.textContent = t("openInLbk", uiLang);
        statusLine.textContent = res?.error === "not_installed" ? t("lbkNotInstalled", uiLang) : t("lbkLaunchFail", uiLang);
        statusLine.style.display = "block";
        if (res?.error === "not_installed") setupButton.style.display = "";
      };
      card.appendChild(btn);
      box.appendChild(card);
    }

    box.appendChild(statusLine);
    if (kuliUrl) {
      const link = document.createElement("a");
      link.href = kuliUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = t("openKuli", uiLang);
      link.style.cssText = "padding:8px 12px;border:1px solid rgba(255,255,255,0.2);border-radius:6px;background:rgba(255,255,255,0.08);color:#fff;font-weight:600;text-align:center;text-decoration:none;";
      box.appendChild(link);
    }

    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  function createStatusIcon(status) {
    const paths = {
      OFFICIAL: "M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.248-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.248 16.379 6.248 22.628 0z",
      INSTALLED: "M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.248-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.248 16.379 6.248 22.628 0z",
      COMMUNITY: "M256 8C119.043 8 8 119.083 8 256c0 136.997 111.043 248 248 248s248-111.003 248-248C504 119.083 392.957 8 256 8zm0 110c23.196 0 42 18.804 42 42s-18.804 42-42 42-42-18.804-42-42 18.804-42 42-42zm56 254c0 6.627-5.373 12-12 12h-88c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h12v-64h-12c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h64c6.627 0 12 5.373 12 12v100h12c6.627 0 12 5.373 12 12v24z",
      NONE: "M256 8C119.033 8 8 119.033 8 256s111.033 248 248 248 248-111.033 248-248S392.967 8 256 8zm84.426 312.441c4.7 4.7 4.7 12.312 0 17.012l-10.118 10.119c-4.7 4.7-12.312 4.7-17.012 0L256 289.426l-57.296 57.297c-4.7 4.7-12.312 4.7-17.012 0l-10.118-10.119c-4.7-4.7-4.7-12.312 0-17.012L228.872 256l-57.297-57.296c-4.7-4.7-4.7-12.312 0-17.012l10.118-10.119c4.7-4.7 12.312-4.7 17.012 0L256 222.574l57.296-57.297c4.7-4.7 12.312-4.7 17.012 0l10.118 10.119c4.7 4.7 4.7 12.312 0 17.012L283.128 256l57.298 57.441z",
    };
    const d = paths[status];
    if (!d) return null;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 512 512");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "14");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "display:inline-block;vertical-align:middle;flex-shrink:0;";
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    return svg;
  }

  async function initGamePage(targetLang) {
    if (!settings.showOnPage) return;
    document.querySelectorAll(".steam-localization-badge, .steam-localization-lbk-link, .steam-localization-lbk-select").forEach(el => el.remove());
    const appId = location.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
    const container = document.querySelector(".apphub_AppName");
    if (!appId || !container || container.querySelector(`.${PAGE_BADGE_CLASS}`)) return;

    const uiLang = UI_STRINGS[targetLang.code] ? targetLang.code : "en";
    const badge = document.createElement("button");
    badge.type = "button";
    badge.className = PAGE_BADGE_CLASS;
    badge.style.cssText = "display:inline-flex;align-items:center;gap:8px;margin-left:10px;padding:6px 12px;border:none;border-radius:6px !important;background:#666666;color:#fff;font-family:'Motiva Sans',sans-serif;font-size:13px;font-weight:700;line-height:1.2;vertical-align:middle;cursor:default;box-shadow:0 4px 12px rgba(102,102,102,0.4);";
    appendFlagImg(badge, targetLang.flagAsset, 20, 14);
    const labelSpan = document.createElement("span");
    labelSpan.textContent = t("checking", uiLang);
    badge.appendChild(labelSpan);
    container.appendChild(badge);

    const steam = await fetchSteam(appId, targetLang);
    const lbk = targetLang.ukCommunity && settings.enableLbk ? lbkGames[String(appId)] : null;
    const comm = (!steam?.official || targetLang.ukCommunity) && (steam?.name || targetLang.ukCommunity) ? await fetchCommunity(appId, steam?.name, targetLang) : { status: null, url: null };

    let status = "NONE";
    if (steam?.official) status = "OFFICIAL";
    else if (lbk?.installed) status = "INSTALLED";
    else if (lbk?.translations?.length || comm.lbk) status = "COMMUNITY";
    else if (comm.status) status = comm.status;
    else if (!steam || comm.error) status = "UNAVAILABLE";

    const palette = {
      OFFICIAL: { bg: "#28a745", fg: "#ffffff", shadow: "rgba(40,167,69,0.4)", key: "official" },
      INSTALLED: { bg: "#10b981", fg: "#ffffff", shadow: "rgba(16,185,129,0.45)", key: "installed" },
      COMMUNITY: { bg: "#ffc107", fg: "#000000", shadow: "rgba(255,193,7,0.4)", key: "community" },
      NONE: { bg: "#dc3545", fg: "#ffffff", shadow: "rgba(220,53,69,0.4)", key: "none" },
      UNAVAILABLE: { bg: "#666666", fg: "#ffffff", shadow: "rgba(102,102,102,0.4)", key: "unavailable" },
    }[status];

    if (comm.lbk && !lbk?.translations?.length) badge.title = [comm.lbk.descriptor, comm.lbk.flags].filter(Boolean).join(" | ");
    badge.style.background = palette.bg;
    badge.style.color = palette.fg;
    badge.style.boxShadow = `0 4px 12px ${palette.shadow}`;
    badge.style.opacity = status === "NONE" ? "0.85" : "1";

    const icon = createStatusIcon(status);
    if (icon) badge.insertBefore(icon, labelSpan);

    const text = settings.badgeType === "full" ? t(palette.key, uiLang) : "";
    labelSpan.textContent = text;
    labelSpan.style.display = text ? "" : "none";

    if (lbk?.translations?.length || comm.lbk) {
      const hasVoice = lbk?.translations?.some(tr => tr.has_voice);
      const lbkTag = [
        lbk?.has_update ? "⬆" : lbk?.installed && status === "OFFICIAL" ? "✓" : "",
        hasVoice ? "🎙" : "",
        "LBK",
      ].filter(Boolean).join(" ");
      const pill = document.createElement("span");
      pill.textContent = lbkTag;
      pill.style.cssText = `font-size:11px;padding:1px 5px;border-radius:4px;background:${lbk?.installed ? "rgba(0,0,0,0.22)" : "rgba(0,0,0,0.16)"};line-height:1.3;`;
      badge.appendChild(pill);
    }

    if (lbk?.translations?.length) {
      badge.style.cursor = "pointer";
      badge.onclick = ev => {
        ev.preventDefault();
        ev.stopPropagation();
        openLbkModal(appId, steam?.name || container.textContent, lbk.translations, comm.url, uiLang, targetLang.flagAsset);
      };
    } else if (comm.lbk?.url || comm.url) {
      badge.style.cursor = "pointer";
      badge.onclick = ev => {
        ev.preventDefault();
        ev.stopPropagation();
        window.open(comm.lbk?.url || comm.url, "_blank", "noopener,noreferrer");
      };
    }
  }

  function cornerCss(corner) {
    if (corner === "top-left") return "top:6px;left:6px;";
    if (corner === "bottom-left") return "bottom:6px;left:6px;";
    if (corner === "bottom-right") return "bottom:6px;right:6px;";
    return "top:6px;right:6px;";
  }

  function initTileBadges(targetLang) {
    if (!settings.showOnCovers) return;
    const attached = new Map();
    const visibleCards = new Set();
    const pending = new Set();
    const queue = [];
    const results = new Map();
    let running = 0;
    let pausedUntil = 0;
    let queueTimer = null;

    function isIgnoredImg(img) {
      const src = img.getAttribute?.("src") || "";
      if (img.getAttribute?.("role") === "presentation" && !/\/(?:apps|bundles)\/\d+\//i.test(src)) return true;
      if (img.classList?.contains("curator_capsule_avatar")) return true;
      if (img.closest?.(".avatar, .curator_capsule_link, .main_reason_topseller")) return true;
      return /blank\.gif|rank_icon|\/avatars\//i.test(src);
    }

    function getCoverImage(root) {
      if (!root) return null;
      const explicit = root.querySelector?.(".match_img img, .search_capsule img, img.tab_row_capsule, img.sale_capsule_image");
      if (explicit && !isIgnoredImg(explicit)) return explicit;
      const all = root.querySelectorAll?.("img");
      if (!all) {
        const single = root.querySelector?.("img");
        return single && !isIgnoredImg(single) ? single : null;
      }
      let best = null;
      let bestArea = -1;
      for (const img of all) {
        if (isIgnoredImg(img)) continue;
        const r = img.getBoundingClientRect?.();
        const area = r ? r.width * r.height : 0;
        if (!best || area > bestArea) {
          best = img;
          bestArea = area;
        }
      }
      return best;
    }

    function getBadgeTarget(tile) {
      if (tile.matches?.("a.match")) return tile.querySelector(".match_img") || tile;
      if (tile.matches?.("a.search_result_row")) return tile.querySelector(".search_capsule") || tile;
      const capsule = tile.querySelector?.(".tab_item_header.capsule_image_ctn, .tab_item_header .capsule_image_ctn, .capsule_image_ctn");
      if (capsule) return capsule;
      const cover = getCoverImage(tile);
      if (cover?.parentElement && cover.parentElement !== tile && tile.contains(cover.parentElement)) {
        return cover.parentElement;
      }
      return tile;
    }

    function renderTile(tile, id) {
      if (!tile.isConnected || attached.get(tile) !== id) return;
      const res = results.get(id);
      const target = getBadgeTarget(tile);
      target.querySelector?.(`:scope > .${TILE_BADGE_CLASS}`)?.remove();
      tile.querySelector?.(`:scope > .${TILE_BADGE_CLASS}`)?.remove();
      if (!res) return;
      const coverImg = getCoverImage(target) || getCoverImage(tile);
      const targetRect = target.getBoundingClientRect?.();
      const imgRect = coverImg?.getBoundingClientRect?.();
      const hasBgCapsule = target.hasAttribute?.("data-background-image2x-url") || target.hasAttribute?.("data-background-image-url");
      if (!hasBgCapsule && coverImg && imgRect && imgRect.width > 0 && (imgRect.width < 32 || imgRect.height < 16)) {
        if (!coverImg.dataset.localizationLoadHooked) {
          coverImg.dataset.localizationLoadHooked = "1";
          coverImg.addEventListener?.("load", () => {
            delete coverImg.dataset.localizationLoadHooked;
            renderTile(tile, id);
          }, { once: true });
        }
        return;
      }
      let insetTop = 0;
      let insetRight = 0;
      let insetBottom = 0;
      let insetLeft = 0;
      if (coverImg && targetRect && targetRect.width >= 32 && targetRect.height >= 20 && imgRect && imgRect.width >= 32 && imgRect.height >= 20) {
        const top = Math.max(0, Math.round(imgRect.top - targetRect.top));
        const right = Math.max(0, Math.round(targetRect.right - imgRect.right));
        const bottom = Math.max(0, Math.round(targetRect.bottom - imgRect.bottom));
        const left = Math.max(0, Math.round(imgRect.left - targetRect.left));
        if (top + bottom < targetRect.height - 16 && left + right < targetRect.width - 24) {
          insetTop = top;
          insetRight = right;
          insetBottom = bottom;
          insetLeft = left;
        }
      }
      if (getComputedStyle(target).position === "static") target.style.position = "relative";
      const isCompact = (target.matches?.(".match_img, .search_capsule, .tab_item_header") ?? false) || (!!imgRect && imgRect.height > 0 && imgRect.height < 76);
      const edge = isCompact ? 3 : 6;
      const [vertical, horizontal] = (settings.coverPosition || "top-right").split("-");
      const vertCss = vertical === "bottom" ? `bottom:${edge + insetBottom}px;` : `top:${edge + insetTop}px;`;
      const horizCss = horizontal === "left" ? `left:${edge + insetLeft}px;` : `right:${edge + insetRight}px;`;
      const badge = document.createElement("span");
      badge.className = TILE_BADGE_CLASS;
      badge.style.cssText = `position:absolute;${vertCss}${horizCss}z-index:8;display:inline-flex;align-items:center;gap:4px;padding:${isCompact ? "2px 4px" : "4px 6px"};border-radius:6px !important;background:${res.bg};color:${res.fg};font-family:'Motiva Sans',sans-serif;font-size:${isCompact ? 10 : 11}px;font-weight:700;line-height:1;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,0.45);`;
      appendFlagImg(badge, targetLang.flagAsset, isCompact ? 16 : 20, isCompact ? 11 : 13);
      if (res.suffix) {
        const s = document.createElement("span");
        s.textContent = res.suffix;
        badge.appendChild(s);
      }
      target.appendChild(badge);
    }

    function drain() {
      queueTimer = null;
      if (Date.now() < pausedUntil) {
        queueTimer = setTimeout(drain, pausedUntil - Date.now());
        return;
      }
      while (running < 4 && queue.length) {
        const id = queue.shift();
        const isStillVisible = [...visibleCards].some(tile => tile.isConnected && attached.get(tile) === id);
        if (!isStillVisible) {
          pending.delete(id);
          continue;
        }
        running++;
        (async () => {
          try {
            const steam = await fetchSteam(id, targetLang);
            if (steam?.rateLimited) {
              pausedUntil = Date.now() + 60000;
              queue.unshift(id);
              return;
            }
            const lbk = targetLang.ukCommunity && settings.enableLbk ? lbkGames[String(id)] : null;
            let badge = null;
            let resolved = false;
            if (lbk?.installed) {
              badge = { suffix: lbk.has_update ? "⬆" : "✓", bg: "rgba(16,185,129,0.94)", fg: "#ffffff" };
              resolved = true;
            } else if (steam?.official) {
              badge = { suffix: "", bg: "rgba(40,167,69,0.92)", fg: "#ffffff" };
              resolved = true;
            } else if (lbk?.translations?.length) {
              badge = { suffix: "LBK", bg: "rgba(255,193,7,0.94)", fg: "#000000" };
              resolved = true;
            } else if (steam?.name || targetLang.ukCommunity) {
              const comm = await fetchCommunity(id, steam?.name, targetLang);
              if (comm?.lbk && !lbk) badge = { suffix: "LBK", bg: "rgba(255,193,7,0.94)", fg: "#000000" };
              else if (comm?.status === "OFFICIAL") badge = { suffix: "", bg: "rgba(40,167,69,0.92)", fg: "#ffffff" };
              else if (comm?.status === "COMMUNITY") badge = { suffix: "", bg: "rgba(255,193,7,0.94)", fg: "#000000" };
              if (!comm?.error) resolved = true;
            }
            if (resolved) {
              results.set(id, badge);
              for (const tile of visibleCards) {
                if (attached.get(tile) === id) renderTile(tile, id);
              }
            }
          } finally {
            pending.delete(id);
            running--;
            if (queue.length && !queueTimer) drain();
          }
        })();
      }
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const tile = entry.target;
        const id = attached.get(tile);
        if (!entry.isIntersecting) { visibleCards.delete(tile); continue; }
        visibleCards.add(tile);
        if (!id) continue;
        if (results.has(id)) {
          renderTile(tile, id);
        } else if (!pending.has(id)) {
          pending.add(id);
          queue.push(id);
          if (!queueTimer) drain();
        }
      }
    });

    function extractAppId(tile) {
      if (tile.id?.match(/^game_\d+$/)) return tile.id.slice(5);
      if (tile.href) {
        try {
          const url = new URL(tile.href, location.href);
          if (url.hostname === "store.steampowered.com") {
            const idFromUrl = url.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
            if (idFromUrl) return idFromUrl;
          }
          if (url.hostname === "steamcommunity.com") return url.pathname.match(/^\/(?:app|stats)\/(\d+)(?:\/|$)/)?.[1];
        } catch {}
      }
      if (location.pathname?.startsWith('/cart/')) {
        const src = tile.querySelector?.('img')?.getAttribute?.('src') || '';
        const match = src.match(/^https:\/\/(?:shared|cdn|store)\.[a-z0-9.-]*steam(?:static|powered)\.com\/(?:store_item_assets\/steam\/)?apps\/(\d+)\//i);
        if (match) return match[1];
      }
      const dsId = tile.getAttribute?.("data-ds-appid")?.trim();
      if (dsId && /^\d+$/.test(dsId)) return dsId;
      return null;
    }

    function restore(tile) {
      observer.unobserve(tile);
      visibleCards.delete(tile);
      getBadgeTarget(tile).querySelector?.(`:scope > .${TILE_BADGE_CLASS}`)?.remove();
      tile.querySelector?.(`:scope > .${TILE_BADGE_CLASS}`)?.remove();
      attached.delete(tile);
    }

  // A bundle gets a badge only when every included app is confirmed.
  const bundleChecks = new Map();
  const bundleCovers = new Map();
  function bundleIdForImage(img) {
    const rawSrc = img.currentSrc || img.getAttribute?.("src") || "";
    if (img.classList?.contains("gameColor") || img.classList?.contains("gameTexture") || img.closest?.(".game_page_background_ctn") || /\/page_bg_/i.test(rawSrc)) {
      return null;
    }
    const pathId = location.pathname?.match(/^\/bundle\/(\d+)(?:\/|$)/)?.[1];
    if (pathId && img.matches?.('img.package_header')) return pathId;
    if (pathId) return null;
    try {
      const src = new URL(rawSrc, location.href);
      if (!/(^|\.)steamstatic\.com$/i.test(src.hostname)) return null;
      return src.pathname.match(/\/bundles\/(\d+)\//)?.[1] || null;
    } catch { return null; }
  }
  async function bundleHasLanguage(id) {
    const response = await fetch(`/bundle/${id}/`, { credentials: 'same-origin' });
    if (!response.ok) throw new Error('Bundle unavailable');
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    const raw = doc.querySelector('[data-ds-bundle-data]')?.getAttribute('data-ds-bundle-data');
    const items = JSON.parse(raw || 'null')?.m_rgItems;
    if (!Array.isArray(items) || !items.length || items.length > 100 || items.some(item => !Array.isArray(item.m_rgIncludedAppIDs) || !item.m_rgIncludedAppIDs.length)) throw new Error('Incomplete bundle');
    const ids = [...new Set(items.flatMap(item => item.m_rgIncludedAppIDs.map(String)))];
    if (!ids.length || ids.length > 100 || ids.some(app => !/^\d+$/.test(app))) throw new Error('Invalid bundle');
    let community = false;
    for (const app of ids) {
      const steam = await fetchSteam(app, targetLang);
      if (steam?.official === true) continue;
      if (targetLang.ukCommunity && settings.enableLbk && lbkGames[app]?.translations?.length) { community = true; continue; }
      if (steam?.name) {
        const result = await fetchCommunity(app, steam.name, targetLang);
        if (result?.lbk) { community = true; continue; }
        if (result?.status === 'OFFICIAL') continue;
        if (result?.status === 'COMMUNITY') { community = true; continue; }
      }
      return null;
    }
    return community ? 'community' : 'official';
  }
  function scanBundles() {
    if (!/^\/(?:cart|bundle)(?:\/|$)/.test(location.pathname || '')) return;
    const images = document.querySelectorAll('img.package_header, img[src*="/bundles/"]');
    for (const [img, entry] of bundleCovers) {
      if (!img.isConnected || bundleIdForImage(img) !== entry.id || img.parentElement !== entry.target) {
        entry.badge?.remove();
        bundleCovers.delete(img);
      }
    }
    images.forEach(img => {
      const id = bundleIdForImage(img);
      const target = img.parentElement;
      if (!id || !target || bundleCovers.has(img)) return;
      const initialRect = target.getBoundingClientRect?.();
      if (initialRect && initialRect.width === 0 && initialRect.height === 0) return;
      const entry = { id, target, badge: null };
      bundleCovers.set(img, entry);
      if (!bundleChecks.has(id)) {
        const promise = bundleHasLanguage(id).catch(() => { bundleChecks.delete(id); return null; });
        bundleChecks.set(id, promise);
      }
      bundleChecks.get(id).then(supported => {
        if (!supported || !img.isConnected || bundleCovers.get(img) !== entry || bundleIdForImage(img) !== id) return;
        if (getComputedStyle(target).position === "static") target.style.position = "relative";
        const badge = document.createElement('span');
        badge.className = TILE_BADGE_CLASS;
        const pos = settings.coverPosition || "top-right";
        badge.style.cssText = `position:absolute;${cornerCss(pos)}z-index:8;display:inline-flex;align-items:center;padding:4px 6px;border-radius:6px !important;background:${supported === "official" ? "#28a745" : "#ffc107"};pointer-events:none;`;
        appendFlagImg(badge, targetLang.flagAsset, 20, 14);
        const targetRect = target.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();
        if (targetRect.width && imgRect.width) {
          if (pos.startsWith('bottom-')) {
            badge.style.top = '';
            badge.style.bottom = `${6 + Math.max(0, targetRect.bottom - imgRect.bottom)}px`;
          } else {
            badge.style.bottom = '';
            badge.style.top = `${6 + Math.max(0, imgRect.top - targetRect.top)}px`;
          }
          if (pos.endsWith('-left')) {
            badge.style.right = '';
            badge.style.left = `${6 + Math.max(0, imgRect.left - targetRect.left)}px`;
          } else {
            badge.style.left = '';
            badge.style.right = `${6 + Math.max(0, targetRect.right - imgRect.right)}px`;
          }
        }
        badge.title = t(supported, targetLang.code);
        badge.setAttribute('aria-label', badge.title);
        target.appendChild(badge);
        entry.badge = badge;
      });
    });
  }
    function scan() {
      scanBundles();
      document.querySelectorAll(".steam-localization-badge, .steam-localization-lbk-link, .steam-localization-lbk-select, .steam-localization-tile").forEach(el => el.remove());
      for (const [tile, id] of attached) {
        if (!tile.isConnected || extractAppId(tile) !== id) restore(tile);
        else if (visibleCards.has(tile) && !tile.querySelector?.(`.${TILE_BADGE_CLASS}`)) renderTile(tile, id);
      }
      const candidates = Array.from(document.querySelectorAll('a[href*="/app/"], a[data-ds-appid], a[href*="/stats/"], .gameListRow[id^="game_"], .bundle_package_item .tab_item[data-ds-appid]'));
    if (location.pathname?.startsWith('/cart/')) {
      document.querySelectorAll('img[src*="/apps/"]').forEach(img => { if (img.parentElement && !img.closest('a[href*="/app/"], a[data-ds-appid]')) candidates.push(img.parentElement); });
    }
    candidates.forEach(tile => {
        if (attached.has(tile)) return;
        if (!getCoverImage(tile) && !tile.querySelector("[data-background-image2x-url]")) return;
        if (tile.closest('.gameListRow[id^="game_"]') && !tile.matches(".gameListRow")) return;
        const id = extractAppId(tile);
        if (!id) return;
        const rect = tile.getBoundingClientRect();
        if ((rect.width > 0 && rect.width < 70) || (rect.height > 0 && rect.height < 28)) return;
        attached.set(tile, id);
        observer.observe(tile);
      });
    }

    let scanTimer = null;
    const domObserver = new MutationObserver(mutations => {
      if (mutations.some(m => (m.type === "attributes" && !m.target?.classList?.contains(TILE_BADGE_CLASS) && !m.target?.classList?.contains(PAGE_BADGE_CLASS)) ||
          [...m.addedNodes].some(n => n.nodeType === 1 && !n.classList.contains(TILE_BADGE_CLASS) && !n.classList.contains(PAGE_BADGE_CLASS)))) {
        clearTimeout(scanTimer);
        scanTimer = setTimeout(scan, 120);
      }
    });
    if (document.body) {
      domObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["href", "src", "style", "class", "data-ds-appid"],
      });
      scan();
    }
  }

  return {
    default: async function () {
      const host = location.hostname;
      if (host !== "store.steampowered.com" && host !== "steamcommunity.com") return;
      document.documentElement?.setAttribute("data-slb-millennium", "1");

      const [remoteSettings, icons, lbk] = await Promise.all([
        callServer("GetSettings", {}).catch(() => null),
        callServer("GetFlagIcons", {}).catch(() => null),
        callServer("GetLbkData", { force: false }).catch(() => null),
      ]);
      if (remoteSettings && typeof remoteSettings === "object") {
        settings = { ...settings, ...remoteSettings };
      }
      if (icons && typeof icons === "object") {
        for (const [k, svg] of Object.entries(icons)) {
          if (typeof svg === "string" && svg.trim()) {
            flagDataUris[k] = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
          }
        }
      }
      if (lbk?.games && typeof lbk.games === "object") {
        lbkGames = lbk.games;
      }

      const targetLang = resolveTargetLang();
      await initGamePage(targetLang);
      initTileBadges(targetLang);
    },
  };
};

(async () => {
  const mod = PluginEntryPointMain();
  Object.assign(window.PLUGIN_LIST[pluginName], { ...mod, __millennium_internal_plugin_name_do_not_use_or_change__: pluginName });
  await mod.default();
})();

