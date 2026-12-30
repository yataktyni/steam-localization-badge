const MILLENNIUM_IS_CLIENT_MODULE = !0, pluginName = "steam-localization-badge";
(window.PLUGIN_LIST ||= {})[pluginName] ||= {};
window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS ||= {};

let PluginEntryPointMain = function () {
  "use strict";

  const STORAGE_KEY = "slb_millennium_settings_v1";
  const KULI_TTL_MS = 6 * 3600 * 1000;
  const BADGE_ID = "slb-millennium-game-badge";
  const MODAL_ID = "slb-millennium-modal";
  const TILE_CLASS = "slb-millennium-tile";
  const ACH_ATTR = "data-slb-ach-done";

  const LANGUAGES = [
    { code: "uk", bit: 26, flagAsset: "ua", name: "Українська", store: s => s.includes("ukrainian"), ukCommunity: true },
    { code: "pl", bit: 12, flagAsset: "pl", name: "Polski", store: s => s.includes("polish") },
    { code: "cs", bit: 19, flagAsset: "cz", name: "Čeština", store: s => s.includes("czech") },
    { code: "tr", bit: 21, flagAsset: "tr", name: "Türkçe", store: s => s.includes("turkish") },
    { code: "pt-BR", bit: 22, flagAsset: "br", name: "Português (Brasil)", store: s => s.includes("portuguese - brazil") },
    { code: "pt", bit: 11, flagAsset: "pt", name: "Português", store: s => s.includes("portuguese - portugal") || (s.includes("portuguese") && !s.includes("brazil")) },
    { code: "es", bit: 5, flagAsset: "es", name: "Español", store: s => s.includes("spanish - spain") || (s.includes("spanish") && !s.includes("latin america")) },
    { code: "es-419", bit: 27, flagAsset: "un", name: "Español (LatAm)", store: s => s.includes("spanish - latin america") },
    { code: "de", bit: 1, flagAsset: "de", name: "Deutsch", store: s => s.includes("german") },
    { code: "fr", bit: 2, flagAsset: "fr", name: "Français", store: s => s.includes("french") },
    { code: "it", bit: 3, flagAsset: "it", name: "Italiano", store: s => s.includes("italian") },
    { code: "ja", bit: 10, flagAsset: "jp", name: "日本語", store: s => s.includes("japanese") },
    { code: "ko", bit: 4, flagAsset: "kr", name: "한국어", store: s => s.includes("korean") },
    { code: "zh-CN", bit: 6, flagAsset: "cn", name: "简体中文", store: s => s.includes("simplified chinese") },
    { code: "zh-TW", bit: 7, flagAsset: "tw", name: "繁體中文", store: s => s.includes("traditional chinese") },
    { code: "nl", bit: 14, flagAsset: "nl", name: "Nederlands", store: s => s.includes("dutch") },
    { code: "sv", bit: 17, flagAsset: "se", name: "Svenska", store: s => s.includes("swedish") },
    { code: "da", bit: 13, flagAsset: "dk", name: "Dansk", store: s => s.includes("danish") },
    { code: "fi", bit: 15, flagAsset: "fi", name: "Suomi", store: s => s.includes("finnish") },
    { code: "no", bit: 16, flagAsset: "no", name: "Norsk", store: s => s.includes("norwegian") },
    { code: "hu", bit: 18, flagAsset: "hu", name: "Magyar", store: s => s.includes("hungarian") },
    { code: "ro", bit: 20, flagAsset: "ro", name: "Română", store: s => s.includes("romanian") },
    { code: "bg", bit: 23, flagAsset: "bg", name: "Български", store: s => s.includes("bulgarian") },
    { code: "el", bit: 24, flagAsset: "gr", name: "Ελληνικά", store: s => s.includes("greek") },
    { code: "ar", bit: 25, flagAsset: "sa", name: "العربية", store: s => s.includes("arabic") },
    { code: "th", bit: 9, flagAsset: "th", name: "ไทย", store: s => s.includes("thai") },
    { code: "vi", bit: 28, flagAsset: "vn", name: "Tiếng Việt", store: s => s.includes("vietnamese") },
    { code: "id", bit: 30, flagAsset: "id", name: "Bahasa Indonesia", store: s => s.includes("indonesian") },
    { code: "en", bit: 0, flagAsset: "gb", name: "English", store: s => s.includes("english") },
    { code: "ru", bit: 8, flagAsset: "ua", name: "Трофейный", store: s => s.includes("russian"), trophy: true },
  ];

  const UI_BASE = {"en":{"official":"Official","community":"Community","none":"None","title":"Localization Badge Settings","language":"Localization Language","auto":"Auto (Steam Language)","showCovers":"Show on Library Thumbnails","badgeType":"Badge Type","typeFull":"Icon + Text","typeIcon":"Icon Only","badgePos":"Badge Position","topLeft":"Top Left","topRight":"Top Right","bottomLeft":"Bottom Left","bottomRight":"Bottom Right","promoCode":"Promo code","activate":"Activate","promoOk":"Trophy language unlocked","promoFail":"Invalid code or service unavailable"},"uk":{"official":"Офіційна","community":"Спільнота","none":"Відсутня","title":"Налаштування бейджа локалізації","language":"Мова локалізації","auto":"Авто (мова Steam)","showCovers":"Показувати на мініатюрах у бібліотеці","badgeType":"Тип бейджа","typeFull":"Іконка + Текст","typeIcon":"Лише іконка","badgePos":"Позиція бейджа","topLeft":"Вгорі зліва","topRight":"Вгорі справа","bottomLeft":"Знизу зліва","bottomRight":"Знизу справа","promoCode":"Промокод","activate":"Активувати","promoOk":"Трофейну мову розблоковано","promoFail":"Недійсний код або сервіс недоступний"},"ru":{"official":"Официальный","community":"Сообщество","none":"Отсутствует","title":"Настройки значка локализации","language":"Язык локализации","auto":"Авто (язык Steam)","showCovers":"Показывать на обложках в библиотеке","badgeType":"Тип значка","typeFull":"Значок и текст","typeIcon":"Только значок","badgePos":"Положение значка","topLeft":"Сверху слева","topRight":"Сверху справа","bottomLeft":"Снизу слева","bottomRight":"Снизу справа","promoCode":"Промокод","activate":"Активировать","promoOk":"Трофейный язык разблокирован","promoFail":"Неверный код или сервис недоступен"},"pl":{"official":"Oficjalna","community":"Społeczność","none":"Brak","title":"Ustawienia odznaki lokalizacji","language":"Język lokalizacji","auto":"Auto (język Steam)","showCovers":"Pokaż na miniaturach w bibliotece","badgeType":"Typ odznaki","typeFull":"Ikona + Tekst","typeIcon":"Tylko ikona","badgePos":"Pozycja odznaki","topLeft":"Góra lewo","topRight":"Góra prawo","bottomLeft":"Dół lewo","bottomRight":"Dół prawo","promoCode":"Kod promocyjny","activate":"Aktywuj","promoOk":"Odblokowano język trofealny","promoFail":"Nieprawidłowy kod lub usługa jest niedostępna"},"cs":{"official":"Oficiální","community":"Komunita","none":"Chybí","title":"Nastavení odznaku lokalizace","language":"Jazyk lokalizace","auto":"Auto (jazyk Steamu)","showCovers":"Zobrazit na miniaturách v knihovně","badgeType":"Typ odznaku","typeFull":"Ikona + Text","typeIcon":"Pouze ikona","badgePos":"Pozice odznaku","topLeft":"Nahoře vlevo","topRight":"Nahoře vpravo","bottomLeft":"Dole vlevo","bottomRight":"Dole vpravo","promoCode":"Propagační kód","activate":"Aktivovat","promoOk":"Trofejní jazyk odemčen","promoFail":"Neplatný kód nebo nedostupná služba"},"tr":{"official":"Resmi","community":"Topluluk","none":"Yok","title":"Yerelleştirme Rozeti Ayarları","language":"Yerelleştirme Dili","auto":"Otomatik (Steam Dili)","showCovers":"Kütüphane Kapaklarında Göster","badgeType":"Rozet Türü","typeFull":"Simge + Metin","typeIcon":"Yalnızca Simge","badgePos":"Rozet Konumu","topLeft":"Sol Üst","topRight":"Sağ Üst","bottomLeft":"Sol Alt","bottomRight":"Sağ Alt","promoCode":"Promosyon kodu","activate":"Etkinleştir","promoOk":"Ganimet dili açıldı","promoFail":"Kod geçersiz veya hizmet kullanılamıyor"},"pt-BR":{"official":"Oficial","community":"Comunidade","none":"Nenhuma","title":"Configurações do Selo de Idioma","language":"Idioma da Localização","auto":"Automático (Idioma do Steam)","showCovers":"Mostrar nas Capas da Biblioteca","badgeType":"Tipo do Selo","typeFull":"Ícone + Texto","typeIcon":"Apenas Ícone","badgePos":"Posição do Selo","topLeft":"Superior Esquerdo","topRight":"Superior Direito","bottomLeft":"Inferior Esquerdo","bottomRight":"Inferior Direito","promoCode":"Código promocional","activate":"Ativar","promoOk":"Idioma troféu desbloqueado","promoFail":"Código inválido ou serviço indisponível"},"pt":{"official":"Oficial","community":"Comunidade","none":"Nenhuma","title":"Definições do Selo de Idioma","language":"Idioma da Localização","auto":"Automático (Idioma do Steam)","showCovers":"Mostrar nas Miniaturas da Biblioteca","badgeType":"Tipo de Selo","typeFull":"Ícone + Texto","typeIcon":"Apenas Ícone","badgePos":"Posição do Selo","topLeft":"Superior Esquerdo","topRight":"Superior Direito","bottomLeft":"Inferior Esquerdo","bottomRight":"Inferior Direito","promoCode":"Código promocional","activate":"Ativar","promoOk":"Idioma troféu desbloqueado","promoFail":"Código inválido ou serviço indisponível"},"es":{"official":"Oficial","community":"Comunidad","none":"Ninguna","title":"Ajustes de Insignia de Idioma","language":"Idioma de Localización","auto":"Auto (Idioma de Steam)","showCovers":"Mostrar en Portadas de Biblioteca","badgeType":"Tipo de Insignia","typeFull":"Icono + Texto","typeIcon":"Solo Icono","badgePos":"Posición de Insignia","topLeft":"Arriba Izquierda","topRight":"Arriba Derecha","bottomLeft":"Abajo Izquierda","bottomRight":"Abajo Derecha","promoCode":"Código promocional","activate":"Activar","promoOk":"Idioma trofeo desbloqueado","promoFail":"Código no válido o servicio no disponible"},"es-419":{"official":"Oficial","community":"Comunidad","none":"Ninguna","title":"Ajustes de Insignia de Idioma","language":"Idioma de Localización","auto":"Auto (Idioma de Steam)","showCovers":"Mostrar en Portadas de Biblioteca","badgeType":"Tipo de Insignia","typeFull":"Icono + Texto","typeIcon":"Solo Icono","badgePos":"Posición de Insignia","topLeft":"Arriba Izquierda","topRight":"Arriba Derecha","bottomLeft":"Abajo Izquierda","bottomRight":"Abajo Derecha"},"de":{"official":"Offiziell","community":"Community","none":"Keine","title":"Sprach-Badge Einstellungen","language":"Zielsprache","auto":"Auto (Steam-Sprache)","showCovers":"Auf Bibliothek-Covern anzeigen","badgeType":"Badge-Typ","typeFull":"Symbol + Text","typeIcon":"Nur Symbol","badgePos":"Badge-Position","topLeft":"Oben links","topRight":"Oben rechts","bottomLeft":"Unten links","bottomRight":"Unten rechts","promoCode":"Aktionscode","activate":"Aktivieren","promoOk":"Trophäensprache freigeschaltet","promoFail":"Ungültiger Code oder Dienst nicht verfügbar"},"fr":{"official":"Officielle","community":"Communauté","none":"Aucune","title":"Paramètres du badge de langue","language":"Langue de localisation","auto":"Auto (Langue Steam)","showCovers":"Afficher sur les jaquettes","badgeType":"Type de badge","typeFull":"Icône + Texte","typeIcon":"Icône seule","badgePos":"Position du badge","topLeft":"Haut gauche","topRight":"Haut droite","bottomLeft":"Bas gauche","bottomRight":"Bas droite","promoCode":"Code promotionnel","activate":"Activer","promoOk":"Langue trophée débloquée","promoFail":"Code invalide ou service indisponible"},"it":{"official":"Ufficiale","community":"Comunità","none":"Nessuna","title":"Impostazioni Badge Lingua","language":"Lingua di localizzazione","auto":"Auto (Lingua Steam)","showCovers":"Mostra sulle copertine","badgeType":"Tipo di badge","typeFull":"Icona + Testo","typeIcon":"Solo icona","badgePos":"Posizione badge","topLeft":"In alto a sinistra","topRight":"In alto a destra","bottomLeft":"In basso a sinistra","bottomRight":"In basso a destra","promoCode":"Codice promozionale","activate":"Attiva","promoOk":"Lingua trofeo sbloccata","promoFail":"Codice non valido o servizio non disponibile"},"ja":{"official":"公式","community":"コミュニティ","none":"なし","title":"言語バッジ設定","language":"対象言語","auto":"自動 (Steam言語)","showCovers":"ライブラリカバーに表示","badgeType":"バッジ表示","typeFull":"アイコン + 文字","typeIcon":"アイコンのみ","badgePos":"バッジ位置","topLeft":"左上","topRight":"右上","bottomLeft":"左下","bottomRight":"右下","promoCode":"プロモーションコード","activate":"有効化","promoOk":"トロフィー言語を解除しました","promoFail":"コードが無効か、サービスを利用できません"},"ko":{"official":"공식","community":"커뮤니티","none":"없음","title":"언어 배지 설정","language":"대상 언어","auto":"자동 (Steam 언어)","showCovers":"라이브러리 썸네일에 표시","badgeType":"배지 유형","typeFull":"아이콘 + 텍스트","typeIcon":"아이콘만","badgePos":"배지 위치","topLeft":"왼쪽 위","topRight":"오른쪽 위","bottomLeft":"왼쪽 아래","bottomRight":"오른쪽 아래","promoCode":"프로모션 코드","activate":"활성화","promoOk":"트로피 언어가 잠금 해제되었습니다","promoFail":"코드가 올바르지 않거나 서비스를 사용할 수 없습니다"},"zh-CN":{"official":"官方","community":"社区","none":"无","title":"语言徽章设置","language":"目标语言","auto":"自动（Steam 语言）","showCovers":"在游戏库封面上显示","badgeType":"徽章样式","typeFull":"图标 + 文字","typeIcon":"仅图标","badgePos":"徽章位置","topLeft":"左上角","topRight":"右上角","bottomLeft":"左下角","bottomRight":"右下角","promoCode":"促销代码","activate":"激活","promoOk":"已解锁战利品语言","promoFail":"代码无效或服务不可用"},"zh-TW":{"official":"官方","community":"社群","none":"無","title":"語言徽章設定","language":"目標語言","auto":"自動（Steam 語言）","showCovers":"在收藏庫封面上顯示","badgeType":"徽章樣式","typeFull":"圖示 + 文字","typeIcon":"僅圖示","badgePos":"徽章位置","topLeft":"左上角","topRight":"右上角","bottomLeft":"左下角","bottomRight":"右下角","promoCode":"促銷代碼","activate":"啟用","promoOk":"已解鎖戰利品語言","promoFail":"代碼無效或服務無法使用"},"nl":{"official":"Officieel","community":"Community","none":"Geen","title":"Taalbadge-instellingen","language":"Doeltaal","auto":"Auto (Steam-taal)","showCovers":"Toon op bibliotheekcovers","badgeType":"Type badge","typeFull":"Icoon + Tekst","typeIcon":"Alleen icoon","badgePos":"Badge-positie","topLeft":"Linksboven","topRight":"Rechtsboven","bottomLeft":"Linksonder","bottomRight":"Rechtsonder","promoCode":"Promotiecode","activate":"Activeren","promoOk":"Trofeetaal ontgrendeld","promoFail":"Ongeldige code of dienst niet beschikbaar"},"sv":{"official":"Officiell","community":"Gemenskap","none":"Saknas","title":"Inställningar för språkmärke","language":"Målspråk","auto":"Auto (Steam-språk)","showCovers":"Visa på omslag i biblioteket","badgeType":"Märkestyp","typeFull":"Ikon + Text","typeIcon":"Endast ikon","badgePos":"Märkesposition","topLeft":"Uppe vänster","topRight":"Uppe höger","bottomLeft":"Nere vänster","bottomRight":"Nere höger","promoCode":"Kampanjkod","activate":"Aktivera","promoOk":"Troféspråk upplåst","promoFail":"Ogiltig kod eller tjänsten är inte tillgänglig"},"da":{"official":"Officiel","community":"Fællesskab","none":"Ingen","title":"Indstillinger for sprogmærke","language":"Målsprog","auto":"Auto (Steam-sprog)","showCovers":"Vis på biblioteksforsider","badgeType":"Mærketype","typeFull":"Ikon + Tekst","typeIcon":"Kun ikon","badgePos":"Mærkeplacering","topLeft":"Øverst venstre","topRight":"Øverst højre","bottomLeft":"Nederst venstre","bottomRight":"Nederst højre","promoCode":"Kampagnekode","activate":"Aktivér","promoOk":"Trofæsprog låst op","promoFail":"Ugyldig kode, eller tjenesten er utilgængelig"},"fi":{"official":"Virallinen","community":"Yhteisö","none":"Ei ole","title":"Kielimerkin asetukset","language":"Kohdekieli","auto":"Automaattinen (Steam-kieli)","showCovers":"Näytä kirjaston kansikuvissa","badgeType":"Merkin tyyppi","typeFull":"Kuvake + Teksti","typeIcon":"Vain kuvake","badgePos":"Merkin sijainti","topLeft":"Ylävasen","topRight":"Yläoikea","bottomLeft":"Alavasen","bottomRight":"Alaoikea","promoCode":"Kampanjakoodi","activate":"Aktivoi","promoOk":"Palkintokieli avattu","promoFail":"Virheellinen koodi tai palvelu ei ole käytettävissä"},"no":{"official":"Offisiell","community":"Fellesskap","none":"Ingen","title":"Innstillinger for språkmerke","language":"Målspråk","auto":"Auto (Steam-språk)","showCovers":"Vis på biblioteksomslag","badgeType":"Merketype","typeFull":"Ikon + Tekst","typeIcon":"Kun ikon","badgePos":"Merkeplassering","topLeft":"Øverst venstre","topRight":"Øverst høyre","bottomLeft":"Nederst venstre","bottomRight":"Nederst høyre","promoCode":"Kampanjekode","activate":"Aktiver","promoOk":"Troféspråk låst opp","promoFail":"Ugyldig kode eller tjenesten er inte tillgänglig"},"hu":{"official":"Hivatalos","community":"Közösségi","none":"Nincs","title":"Nyelvi jelvény beállítások","language":"Fordítás nyelve","auto":"Automatikus (Steam nyelve)","showCovers":"Megjelenítés a könyvtár borítókon","badgeType":"Jelvény típusa","typeFull":"Ikon + Szöveg","typeIcon":"Csak ikon","badgePos":"Jelvény helye","topLeft":"Bal felső","topRight":"Jobb felső","bottomLeft":"Bal alsó","bottomRight":"Jobb alsó","promoCode":"Promóciós kód","activate":"Aktiválás","promoOk":"Trófeanyelv feloldva","promoFail":"Érvénytelen kód vagy a szolgáltatás nem érhető el"},"ro":{"official":"Oficială","community":"Comunitate","none":"Lipsă","title":"Setări insignă localizare","language":"Limba localizării","auto":"Auto (Limba Steam)","showCovers":"Afișează pe coperțile din bibliotecă","badgeType":"Tip insignă","typeFull":"Pictogramă + Text","typeIcon":"Doar pictogramă","badgePos":"Poziție insignă","topLeft":"Stânga sus","topRight":"Dreapta sus","bottomLeft":"Stânga jos","bottomRight":"Dreapta jos","promoCode":"Cod promoțional","activate":"Activează","promoOk":"Limba trofeu a fost deblocată","promoFail":"Cod invalid sau serviciul nu este disponibil"},"bg":{"official":"Официална","community":"Общност","none":"Липсва","title":"Настройки на значката за език","language":"Език на локализация","auto":"Авто (език на Steam)","showCovers":"Показвай върху обложките","badgeType":"Тип значка","typeFull":"Икона + Текст","typeIcon":"Само икона","badgePos":"Позиция на значката","topLeft":"Горе вляво","topRight":"Горе вдясно","bottomLeft":"Долу вляво","bottomRight":"Долу вдясно","promoCode":"Промоционален код","activate":"Активирай","promoOk":"Трофейният език е отключен","promoFail":"Невалиден код или услугата не е достъпна"},"el":{"official":"Επίσημη","community":"Κοινότητα","none":"Καμία","title":"Ρυθμίσεις σήματος γλώσσας","language":"Γλώσσα μετάφρασης","auto":"Αυτόματα (Γλώσσα Steam)","showCovers":"Εμφάνιση στα εξώφυλλα βιβλιοθήκης","badgeType":"Τύπος σήματος","typeFull":"Εικονίδιο + Κείμενο","typeIcon":"Μόνο εικονίδιο","badgePos":"Θέση σήματος","topLeft":"Πάνω αριστερά","topRight":"Πάνω δεξιά","bottomLeft":"Κάτω αριστερά","bottomRight":"Κάτω δεξιά","promoCode":"Κωδικός προσφοράς","activate":"Ενεργοποίηση","promoOk":"Η γλώσσα τροπαίου ξεκλειδώθηκε","promoFail":"Μη έγκυρος κωδικός ή μη διαθέσιμη υπηρεσία"},"ar":{"official":"رسمي","community":"المجتمع","none":"لا يوجد","title":"إعدادات شارة اللغة","language":"لغة الترجمة","auto":"تلقائي (لغة Steam)","showCovers":"إظهار على أغلفة المكتبة","badgeType":"نوع الشارة","typeFull":"أيقونة + نص","typeIcon":"أيقونة فقط","badgePos":"موضع الشارة","topLeft":"أعلى اليسار","topRight":"أعلى اليمين","bottomLeft":"أسفل اليسار","bottomRight":"أسفل اليمين","promoCode":"رمز ترويجي","activate":"تفعيل","promoOk":"تم فتح لغة الغنيمة","promoFail":"الرمز غير صالح أو الخدمة غير متاحة"},"th":{"official":"ทางการ","community":"ชุมชน","none":"ไม่มี","title":"ตั้งค่าป้ายภาษา","language":"ภาษาที่ตรวจสอบ","auto":"อัตโนมัติ (ภาษา Steam)","showCovers":"แสดงบนปกเกมในคลัง","badgeType":"รูปแบบป้าย","typeFull":"ไอคอน + ข้อความ","typeIcon":"ไอคอนเท่านั้น","badgePos":"ตำแหน่งป้าย","topLeft":"บนซ้าย","topRight":"บนขวา","bottomLeft":"ล่างซ้าย","bottomRight":"ล่างขวา","promoCode":"รหัสโปรโมชั่น","activate":"เปิดใช้งาน","promoOk":"ปลดล็อกภาษาถ้วยรางวัลแล้ว","promoFail":"รหัสไม่ถูกต้องหรือบริการไม่พร้อมใช้งาน"},"vi":{"official":"Chính thức","community":"Cộng đồng","none":"Không","title":"Cài đặt huy hiệu ngôn ngữ","language":"Ngôn ngữ bản dịch","auto":"Tự động (Ngôn ngữ Steam)","showCovers":"Hiển thị trên ảnh bìa thư viện","badgeType":"Kiểu huy hiệu","typeFull":"Biểu tượng + Chữ","typeIcon":"Chỉ biểu tượng","badgePos":"Vị trí huy hiệu","topLeft":"Trên trái","topRight":"Trên phải","bottomLeft":"Dưới trái","bottomRight":"Dưới phải","promoCode":"Mã khuyến mãi","activate":"Kích hoạt","promoOk":"Đã mở khóa ngôn ngữ chiến lợi phẩm","promoFail":"Mã không hợp lệ hoặc dịch vụ không khả dụng"},"id":{"official":"Resmi","community":"Komunitas","none":"Tidak ada","title":"Pengaturan Lencana Bahasa","language":"Bahasa Lokalisasi","auto":"Otomatis (Bahasa Steam)","showCovers":"Tampilkan di Sampul Pustaka","badgeType":"Jenis Lencana","typeFull":"Ikon + Teks","typeIcon":"Ikon Saja","badgePos":"Posisi Lencana","topLeft":"Kiri Atas","topRight":"Kanan Atas","bottomLeft":"Kiri Bawah","bottomRight":"Kanan Bawah","promoCode":"Kode promosi","activate":"Aktifkan","promoOk":"Bahasa trofi terbuka","promoFail":"Kode tidak valid atau layanan tidak tersedia"}};

    const UI_EXTRA = {
    "en": {"showPage":"Show badge on Library game pages","pagePos":"Game Page Badge Position","coverPos":"Cover Badge Position","enableKuli":"Check Kuli.com.ua","enableLbk":"LBK Launcher integration","refreshLbk":"Refresh LBK Database & Cache","refreshed":"LBK catalog refreshed","lbkCatalogMissing":"LBK catalog is not synced yet. Open LBK Launcher once, then refresh.","lbkPythonMissing":"LBK database found, but SQLite/Python support is unavailable to read the catalog.","installed":"Installed","update":"Update","text":"Text","voice":"Voice","achievements":"Achievements","modalTitle":"LBK Launcher Translations","openInLbk":"Open in LBK Launcher","openingLbk":"Opening LBK Launcher...","lbkNotInstalled":"LBK Launcher is not installed yet. Install it on your PC first and open it once to sync.","lbkLaunchFail":"Could not launch LBK Launcher.","openKuli":"Open on Kuli.com.ua","tabGeneral":"General","tabLayout":"Layout","tabInfo":"Info","supportKofi":"Support on Ko-fi","supportCrypto":"Crypto","sourceCode":"GitHub Source","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "uk": {"showPage":"Показувати бейдж на сторінках ігор у бібліотеці","pagePos":"Позиція бейджа на сторінці гри","coverPos":"Позиція бейджа на обкладинках","enableKuli":"Перевіряти Kuli.com.ua","enableLbk":"Інтеграція з LBK Launcher","refreshLbk":"Оновити базу LBK та кеш","refreshed":"Базу LBK оновлено","lbkCatalogMissing":"Каталог LBK ще не синхронізовано. Відкрийте LBK Launcher і натисніть оновлення.","lbkPythonMissing":"Базу LBK знайдено, але підтримка SQLite/Python недоступна для читання каталогу.","installed":"Встановлено","update":"Оновлення","text":"Текст","voice":"Озвучка","achievements":"Досягнення","modalTitle":"Переклади в LBK Launcher","openInLbk":"Відкрити в LBK Launcher","openingLbk":"Запуск LBK Launcher...","lbkNotInstalled":"LBK Launcher ще не встановлено. Спочатку встановіть його на ПК і відкрийте один раз для синхронізації.","lbkLaunchFail":"Не вдалося запустити LBK Launcher.","openKuli":"Відкрити на Kuli.com.ua","tabGeneral":"Загальні","tabLayout":"Позиція","tabInfo":"Інфо","supportKofi":"Підтримати на Ko-fi","supportCrypto":"Підтримати криптою","sourceCode":"Код на GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "ru": {"showPage":"Показывать значок на страницах игр в библиотеке","pagePos":"Положение на странице игры","coverPos":"Положение на обложках","enableKuli":"Проверять Kuli.com.ua","enableLbk":"Интеграция с LBK Launcher","refreshLbk":"Обновить базу LBK и кеш","refreshed":"База LBK обновлена","lbkCatalogMissing":"Каталог LBK еще не синхронизирован. Откройте LBK Launcher и обновите базу.","lbkPythonMissing":"База LBK найдена, но SQLite/Python недоступен для чтения каталога.","installed":"Установлено","update":"Обновление","text":"Текст","voice":"Озвучка","achievements":"Достижения","modalTitle":"Переводы LBK Launcher","openInLbk":"Открыть в LBK Launcher","openingLbk":"Запуск LBK Launcher...","lbkNotInstalled":"LBK Launcher еще не установлен. Сначала установите его на ПК и откройте один раз для синхронизации.","lbkLaunchFail":"Не удалось запустить LBK Launcher.","openKuli":"Открыть на Kuli.com.ua","tabGeneral":"Общие","tabLayout":"Расположение","tabInfo":"Информация","supportKofi":"Поддержать на Ko-fi","supportCrypto":"Криптовалюта","sourceCode":"Исходный код на GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "pl": {"showPage":"Pokaż odznakę na stronach gier w bibliotece","pagePos":"Pozycja odznaki (strona)","coverPos":"Pozycja odznaki (okładka)","enableKuli":"Sprawdź Kuli.com.ua","enableLbk":"Integracja z LBK Launcher","refreshLbk":"Odśwież bazę LBK i pamięć podręczną","refreshed":"Odświeżono katalog LBK i pamięć podręczną","lbkCatalogMissing":"Katalog LBK nie jest jeszcze zsynchronizowany. Otwórz LBK Launcher i odśwież.","lbkPythonMissing":"Znaleziono bazę LBK, ale obsługa SQLite/Python jest niedostępna do odczytu katalogu.","installed":"Zainstalowano","update":"Aktualizacja","text":"Tekst","voice":"Dubbing","achievements":"Osiągnięcia","modalTitle":"Tłumaczenia w LBK Launcher","openInLbk":"Otwórz LBK Launcher","openingLbk":"Otwieranie LBK Launcher...","lbkNotInstalled":"LBK Launcher nie jest jeszcze zainstalowany. Najpierw zainstaluj go na PC i uruchom raz, aby zsynchronizować.","lbkLaunchFail":"Nie udało się otworzyć LBK Launcher","openKuli":"Otwórz na Kuli.com.ua","tabGeneral":"Ogólne","tabLayout":"Układ","tabInfo":"Info","supportKofi":"Wesprzyj na Ko-fi","supportCrypto":"Krypto","sourceCode":"Kod na GitHubie","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "cs": {"showPage":"Zobrazit odznak na stránkách her v knihovně","pagePos":"Pozice odznaku (stránka)","coverPos":"Pozice odznaku (obálka)","enableKuli":"Zkontrolovat Kuli.com.ua","enableLbk":"Integrace LBK Launcher","refreshLbk":"Obnovit databázi LBK a mezipaměť","refreshed":"Katalog LBK a mezipaměť obnoveny","lbkCatalogMissing":"Katalog LBK ještě není synchronizován. Otevřete LBK Launcher a obnovte jej.","lbkPythonMissing":"Databáze LBK byla nalezena, ale podpora SQLite/Pythonu pro čtení katalogu není dostupná.","installed":"Nainstalováno","update":"Aktualizace","text":"Text","voice":"Dabing","achievements":"Achievementy","modalTitle":"Překlady v LBK Launcher","openInLbk":"Otevřít LBK Launcher","openingLbk":"Otevírání LBK Launcher...","lbkNotInstalled":"LBK Launcher ještě není nainstalován. Nejprve ho nainstalujte do PC a jednou spusťte pro synchronizaci.","lbkLaunchFail":"Nepodařilo se otevřít LBK Launcher","openKuli":"Otevřít na Kuli.com.ua","tabGeneral":"Obecné","tabLayout":"Rozložení","tabInfo":"Info","supportKofi":"Podpořit na Ko-fi","supportCrypto":"Krypto","sourceCode":"Kód na GitHubu","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "tr": {"showPage":"Kütüphane oyun sayfalarında rozeti göster","pagePos":"Rozet Konumu (Sayfa)","coverPos":"Rozet Konumu (Kapak)","enableKuli":"Kuli.com.ua'yı kontrol et","enableLbk":"LBK Launcher Entegrasyonu","refreshLbk":"LBK Veritabanını ve Önbelleği Yenile","refreshed":"LBK kataloğu ve önbellek yenilendi","lbkCatalogMissing":"LBK kataloğu henüz senkronize edilmedi. LBK Launcher'ı açıp yenileyin.","lbkPythonMissing":"LBK veritabanı bulundu, ancak kataloğu okumak için SQLite/Python desteği kullanılamıyor.","installed":"Yüklendi","update":"Güncelleme","text":"Metin","voice":"Seslendirme","achievements":"Başarımlar","modalTitle":"LBK Launcher Çevirileri","openInLbk":"LBK Launcher'ı Aç","openingLbk":"LBK Launcher açılıyor...","lbkNotInstalled":"LBK Launcher henüz yüklü değil. Önce PC'nize kurun ve eşitlemek için bir kez açın.","lbkLaunchFail":"LBK Launcher açılamadı","openKuli":"Kuli.com.ua üzerinde aç","tabGeneral":"Genel","tabLayout":"Konum","tabInfo":"Bilgi","supportKofi":"Ko-fi üzerinden destekle","supportCrypto":"Kripto","sourceCode":"GitHub Kaynak Kodu","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "pt-BR": {"showPage":"Mostrar selo nas páginas de jogos da biblioteca","pagePos":"Posição do Selo (Página)","coverPos":"Posição do Selo (Capa)","enableKuli":"Verificar Kuli.com.ua","enableLbk":"Integração com LBK Launcher","refreshLbk":"Atualizar Banco e Cache LBK","refreshed":"Catálogo e cache LBK atualizados","lbkCatalogMissing":"O catálogo LBK ainda não foi sincronizado. Abra o LBK Launcher e atualize.","lbkPythonMissing":"Banco LBK encontrado, mas o suporte SQLite/Python está indisponível para ler o catálogo.","installed":"Instalado","update":"Atualização","text":"Texto","voice":"Dublagem","achievements":"Conquistas","modalTitle":"Traduções no LBK Launcher","openInLbk":"Abrir LBK Launcher","openingLbk":"Abrindo LBK Launcher...","lbkNotInstalled":"LBK Launcher ainda não está instalado. Instale-o no PC primeiro e abra uma vez para sincronizar.","lbkLaunchFail":"Falha ao abrir LBK Launcher","openKuli":"Abrir em Kuli.com.ua","tabGeneral":"Geral","tabLayout":"Posição","tabInfo":"Info","supportKofi":"Apoiar no Ko-fi","supportCrypto":"Cripto","sourceCode":"Código no GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "pt": {"showPage":"Mostrar selo nas páginas de jogos da biblioteca","pagePos":"Posição do Selo (Página)","coverPos":"Posição do Selo (Capa)","enableKuli":"Verificar Kuli.com.ua","enableLbk":"Integração com LBK Launcher","refreshLbk":"Atualizar Base e Cache LBK","refreshed":"Catálogo e cache LBK atualizados","lbkCatalogMissing":"O catálogo LBK ainda não está sincronizado. Abra o LBK Launcher e atualize.","lbkPythonMissing":"Base LBK encontrada, mas o suporte SQLite/Python não está disponível para ler o catálogo.","installed":"Instalado","update":"Atualização","text":"Texto","voice":"Dobragem","achievements":"Proezas","modalTitle":"Traduções no LBK Launcher","openInLbk":"Abrir LBK Launcher","openingLbk":"A abrir LBK Launcher...","lbkNotInstalled":"O LBK Launcher ainda não está instalado. Instale-o primeiro no PC e abra-o uma vez para sincronizar.","lbkLaunchFail":"Falha ao abrir LBK Launcher","openKuli":"Abrir em Kuli.com.ua","tabGeneral":"Geral","tabLayout":"Posição","tabInfo":"Info","supportKofi":"Apoiar no Ko-fi","supportCrypto":"Cripto","sourceCode":"Código no GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "es": {"showPage":"Mostrar insignia en páginas de juegos de la biblioteca","pagePos":"Posición de insignia (Página)","coverPos":"Posición de insignia (Portada)","enableKuli":"Comprobar Kuli.com.ua","enableLbk":"Integración con LBK Launcher","refreshLbk":"Actualizar base y caché de LBK","refreshed":"Catálogo y caché de LBK actualizados","lbkCatalogMissing":"El catálogo de LBK aún no está sincronizado. Abre LBK Launcher y actualiza.","lbkPythonMissing":"Se encontró la base de LBK, pero no hay soporte SQLite/Python para leer el catálogo.","installed":"Instalado","update":"Actualización","text":"Texto","voice":"Doblaje","achievements":"Logros","modalTitle":"Traducciones en LBK Launcher","openInLbk":"Abrir LBK Launcher","openingLbk":"Abriendo LBK Launcher...","lbkNotInstalled":"LBK Launcher aún no está instalado. Instálalo primero en tu PC y ábrelo una vez para sincronizar.","lbkLaunchFail":"No se pudo abrir LBK Launcher","openKuli":"Abrir en Kuli.com.ua","tabGeneral":"General","tabLayout":"Posición","tabInfo":"Info","supportKofi":"Apoyar en Ko-fi","supportCrypto":"Cripto","sourceCode":"Código en GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "es-419": {"showPage":"Mostrar insignia en páginas de juegos de la biblioteca","pagePos":"Posición de insignia (Página)","coverPos":"Posición de insignia (Portada)","enableKuli":"Comprobar Kuli.com.ua","enableLbk":"Integración con LBK Launcher","refreshLbk":"Actualizar base y caché de LBK","refreshed":"Catálogo y caché de LBK actualizados","lbkCatalogMissing":"El catálogo de LBK aún no está sincronizado. Abre LBK Launcher y actualiza.","lbkPythonMissing":"Se encontró la base de LBK, pero no hay soporte SQLite/Python para leer el catálogo.","installed":"Instalado","update":"Actualización","text":"Texto","voice":"Doblaje","achievements":"Logros","modalTitle":"Traducciones en LBK Launcher","openInLbk":"Abrir LBK Launcher","openingLbk":"Abriendo LBK Launcher...","lbkNotInstalled":"LBK Launcher aún no está instalado. Instálalo primero en tu PC y ábrelo una vez para sincronizar.","lbkLaunchFail":"No se pudo abrir LBK Launcher","openKuli":"Abrir en Kuli.com.ua","tabGeneral":"General","tabLayout":"Posición","tabInfo":"Info","supportKofi":"Apoyar en Ko-fi","supportCrypto":"Cripto","sourceCode":"Código en GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "de": {"showPage":"Badge auf Bibliotheks-Spielseiten anzeigen","pagePos":"Badge-Position (Spielseite)","coverPos":"Badge-Position (Cover)","enableKuli":"Kuli.com.ua prüfen","enableLbk":"LBK-Launcher-Integration","refreshLbk":"LBK-Datenbank & Cache aktualisieren","refreshed":"LBK-Katalog & Cache aktualisiert","lbkCatalogMissing":"LBK-Katalog ist noch nicht synchronisiert. LBK Launcher öffnen und aktualisieren.","lbkPythonMissing":"LBK-Datenbank gefunden, aber SQLite/Python-Unterstützung zum Lesen des Katalogs fehlt.","installed":"Installiert","update":"Update","text":"Text","voice":"Sprachausgabe","achievements":"Errungenschaften","modalTitle":"Übersetzungen im LBK Launcher","openInLbk":"LBK Launcher öffnen","openingLbk":"LBK Launcher wird geöffnet...","lbkNotInstalled":"LBK Launcher ist noch nicht installiert. Installiere ihn zuerst auf dem PC und öffne ihn einmal zur Synchronisierung.","lbkLaunchFail":"LBK Launcher konnte nicht geöffnet werden","openKuli":"Auf Kuli.com.ua öffnen","tabGeneral":"Allgemein","tabLayout":"Position","tabInfo":"Info","supportKofi":"Auf Ko-fi unterstützen","supportCrypto":"Krypto","sourceCode":"GitHub-Quellcode","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "fr": {"showPage":"Afficher le badge sur les pages de jeux de la bibliothèque","pagePos":"Position du badge (Page)","coverPos":"Position du badge (Jaquette)","enableKuli":"Vérifier Kuli.com.ua","enableLbk":"Intégration LBK Launcher","refreshLbk":"Actualiser la base et le cache LBK","refreshed":"Catalogue et cache LBK actualisés","lbkCatalogMissing":"Le catalogue LBK n'est pas encore synchronisé. Ouvrez LBK Launcher puis actualisez.","lbkPythonMissing":"Base LBK trouvée, mais la prise en charge SQLite/Python est indisponible pour lire le catalogue.","installed":"Installé","update":"Mise à jour","text":"Texte","voice":"Doublage","achievements":"Succès","modalTitle":"Traductions dans LBK Launcher","openInLbk":"Ouvrir LBK Launcher","openingLbk":"Ouverture de LBK Launcher...","lbkNotInstalled":"LBK Launcher n'est pas encore installé. Installez-le d'abord sur votre PC puis ouvrez-le une fois pour synchroniser.","lbkLaunchFail":"Impossible d'ouvrir LBK Launcher","openKuli":"Ouvrir sur Kuli.com.ua","tabGeneral":"Général","tabLayout":"Position","tabInfo":"Info","supportKofi":"Soutenir sur Ko-fi","supportCrypto":"Crypto","sourceCode":"Code sur GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "it": {"showPage":"Mostra il badge nelle pagine dei giochi in libreria","pagePos":"Posizione badge (Pagina)","coverPos":"Posizione badge (Copertina)","enableKuli":"Controlla Kuli.com.ua","enableLbk":"Integrazione LBK Launcher","refreshLbk":"Aggiorna database e cache LBK","refreshed":"Catalogo e cache LBK aggiornati","lbkCatalogMissing":"Il catalogo LBK non è ancora sincronizzato. Apri LBK Launcher e aggiorna.","lbkPythonMissing":"Database LBK trovato, ma il supporto SQLite/Python non è disponibile per leggere il catalogo.","installed":"Installato","update":"Aggiornamento","text":"Testo","voice":"Doppiaggio","achievements":"Obiettivi","modalTitle":"Traduzioni in LBK Launcher","openInLbk":"Apri LBK Launcher","openingLbk":"Apertura di LBK Launcher...","lbkNotInstalled":"LBK Launcher non è ancora installato. Installalo prima sul PC e aprilo una volta per sincronizzare.","lbkLaunchFail":"Impossibile aprire LBK Launcher","openKuli":"Apri su Kuli.com.ua","tabGeneral":"Generale","tabLayout":"Posizione","tabInfo":"Info","supportKofi":"Supporta su Ko-fi","supportCrypto":"Crypto","sourceCode":"Codice GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "ja": {"showPage":"ライブラリのゲームページにバッジを表示","pagePos":"バッジ位置 (ゲームページ)","coverPos":"バッジ位置 (カバー)","enableKuli":"Kuli.com.ua を確認","enableLbk":"LBK Launcher 連携","refreshLbk":"LBK データベースとキャッシュを更新","refreshed":"LBK カタログとキャッシュを更新しました","lbkCatalogMissing":"LBK カタログはまだ同期されていません。LBK Launcher を開いて更新してください。","lbkPythonMissing":"LBK データベースが見つかりましたが、カタログを読むための SQLite/Python サポートが利用できません。","installed":"インストール済み","update":"更新あり","text":"テキスト","voice":"音声","achievements":"実績","modalTitle":"LBK Launcher の翻訳","openInLbk":"LBK Launcher を開く","openingLbk":"LBK Launcher を起動しています...","lbkNotInstalled":"LBK Launcher はまだインストールされていません。先に PC へインストールし、一度開いて同期してください。","lbkLaunchFail":"LBK Launcher を起動できませんでした","openKuli":"Kuli.com.ua で開く","tabGeneral":"一般","tabLayout":"配置","tabInfo":"情報","supportKofi":"Ko-fi で支援する","supportCrypto":"暗号資産","sourceCode":"GitHub ソース","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "ko": {"showPage":"라이브러리 게임 페이지에 배지 표시","pagePos":"배지 위치 (게임 페이지)","coverPos":"배지 위치 (커버)","enableKuli":"Kuli.com.ua 확인","enableLbk":"LBK Launcher 연동","refreshLbk":"LBK 데이터베이스 및 캐시 새로 고침","refreshed":"LBK 카탈로그 및 캐시를 새로 고쳤습니다","lbkCatalogMissing":"LBK 카탈로그가 아직 동기화되지 않았습니다. LBK Launcher를 연 뒤 새로 고침하세요.","lbkPythonMissing":"LBK 데이터베이스를 찾았지만 카탈로그를 읽기 위한 SQLite/Python 지원이 없습니다.","installed":"설치됨","update":"업데이트","text":"텍스트","voice":"음성","achievements":"도전 과제","modalTitle":"LBK Launcher 번역","openInLbk":"LBK Launcher 열기","openingLbk":"LBK Launcher 여는 중...","lbkNotInstalled":"LBK Launcher가 아직 설치되지 않았습니다. 먼저 PC에 설치하고 한 번 열어 동기화하세요.","lbkLaunchFail":"LBK Launcher를 열지 못했습니다","openKuli":"Kuli.com.ua에서 열기","tabGeneral":"일반","tabLayout":"위치","tabInfo":"정보","supportKofi":"Ko-fi에서 후원하기","supportCrypto":"암호화폐","sourceCode":"GitHub 소스","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "zh-CN": {"showPage":"在库游戏页面显示徽章","pagePos":"徽章位置（游戏页面）","coverPos":"徽章位置（封面）","enableKuli":"检查 Kuli.com.ua","enableLbk":"LBK Launcher 集成","refreshLbk":"刷新 LBK 数据库与缓存","refreshed":"已刷新 LBK 目录与缓存","lbkCatalogMissing":"LBK 目录尚未同步。请先打开 LBK Launcher 然后刷新。","lbkPythonMissing":"已找到 LBK 数据库，但缺少读取目录所需的 SQLite/Python 支持。","installed":"已安装","update":"有更新","text":"文本","voice":"配音","achievements":"成就","modalTitle":"LBK Launcher 翻译","openInLbk":"打开 LBK Launcher","openingLbk":"正在打开 LBK Launcher...","lbkNotInstalled":"尚未安装 LBK Launcher。请先在电脑上安装并打开一次以同步目录。","lbkLaunchFail":"无法打开 LBK Launcher","openKuli":"在 Kuli.com.ua 打开","tabGeneral":"常规","tabLayout":"位置","tabInfo":"信息","supportKofi":"在 Ko-fi 上支持","supportCrypto":"加密货币","sourceCode":"GitHub 源码","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "zh-TW": {"showPage":"在收藏庫遊戲頁面顯示徽章","pagePos":"徽章位置（遊戲頁面）","coverPos":"徽章位置（封面）","enableKuli":"檢查 Kuli.com.ua","enableLbk":"LBK Launcher 整合","refreshLbk":"重新整理 LBK 資料庫與快取","refreshed":"已重新整理 LBK 目錄與快取","lbkCatalogMissing":"LBK 目錄尚未同步。請先開啟 LBK Launcher 後再重新整理。","lbkPythonMissing":"已找到 LBK 資料庫，但缺少讀取目錄所需的 SQLite/Python 支援。","installed":"已安裝","update":"有更新","text":"文字","voice":"配音","achievements":"成就","modalTitle":"LBK Launcher 翻譯","openInLbk":"開啟 LBK Launcher","openingLbk":"正在開啟 LBK Launcher...","lbkNotInstalled":"尚未安裝 LBK Launcher。請先在電腦上安裝並開啟一次以同步目錄。","lbkLaunchFail":"無法開啟 LBK Launcher","openKuli":"在 Kuli.com.ua 開啟","tabGeneral":"一般","tabLayout":"位置","tabInfo":"資訊","supportKofi":"在 Ko-fi 支持","supportCrypto":"加密貨幣","sourceCode":"GitHub 原始碼","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "nl": {"showPage":"Toon badge op bibliotheek-gamepagina's","pagePos":"Badge-positie (Pagina)","coverPos":"Badge-positie (Cover)","enableKuli":"Kuli.com.ua controleren","enableLbk":"LBK Launcher-integratie","refreshLbk":"LBK-database en cache vernieuwen","refreshed":"LBK-catalogus en cache vernieuwd","lbkCatalogMissing":"LBK-catalogus is nog niet gesynchroniseerd. Open LBK Launcher en vernieuw.","lbkPythonMissing":"LBK-database gevonden, maar SQLite/Python-ondersteuning is niet beschikbaar om de catalogus te lezen.","installed":"Geïnstalleerd","update":"Update","text":"Tekst","voice":"Stemmen","achievements":"Prestaties","modalTitle":"Vertalingen in LBK Launcher","openInLbk":"LBK Launcher openen","openingLbk":"LBK Launcher openen...","lbkNotInstalled":"LBK Launcher is nog niet geïnstalleerd. Installeer deze eerst op je pc en open hem eenmalig om te synchroniseren.","lbkLaunchFail":"Kan LBK Launcher niet openen","openKuli":"Openen op Kuli.com.ua","tabGeneral":"Algemeen","tabLayout":"Positie","tabInfo":"Info","supportKofi":"Steun op Ko-fi","supportCrypto":"Crypto","sourceCode":"GitHub-broncode","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "sv": {"showPage":"Visa märke på bibliotekets spelsidor","pagePos":"Märkesposition (Spelsida)","coverPos":"Märkesposition (Omslag)","enableKuli":"Kontrollera Kuli.com.ua","enableLbk":"LBK Launcher-integration","refreshLbk":"Uppdatera LBK-databas & cache","refreshed":"LBK-katalog & cache uppdaterade","lbkCatalogMissing":"LBK-katalogen är inte synkroniserad ännu. Öppna LBK Launcher och uppdatera.","lbkPythonMissing":"LBK-databasen hittades, men SQLite/Python-stöd saknas för att läsa katalogen.","installed":"Installerad","update":"Uppdatering","text":"Text","voice":"Röst","achievements":"Prestationer","modalTitle":"Översättningar i LBK Launcher","openInLbk":"Öppna LBK Launcher","openingLbk":"Öppnar LBK Launcher...","lbkNotInstalled":"LBK Launcher är inte installerad ännu. Installera den på din dator först och öppna den en gång för att synkronisera.","lbkLaunchFail":"Kunde inte öppna LBK Launcher","openKuli":"Öppna på Kuli.com.ua","tabGeneral":"Allmänt","tabLayout":"Position","tabInfo":"Info","supportKofi":"Stöd på Ko-fi","supportCrypto":"Krypto","sourceCode":"GitHub-källkod","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "da": {"showPage":"Vis mærke på bibliotekets spilsider","pagePos":"Mærkeplacering (Side)","coverPos":"Mærkeplacering (Forside)","enableKuli":"Tjek Kuli.com.ua","enableLbk":"LBK Launcher-integration","refreshLbk":"Opdater LBK-database & cache","refreshed":"LBK-katalog & cache opdateret","lbkCatalogMissing":"LBK-kataloget er ikke synkroniseret endnu. Åbn LBK Launcher og opdater.","lbkPythonMissing":"LBK-database fundet, men SQLite/Python-understøttelse er utilgængelig til at læse kataloget.","installed":"Installeret","update":"Opdatering","text":"Tekst","voice":"Tale","achievements":"Præstationer","modalTitle":"Oversættelser i LBK Launcher","openInLbk":"Åbn LBK Launcher","openingLbk":"Åbner LBK Launcher...","lbkNotInstalled":"LBK Launcher er ikke installeret endnu. Installer den på din pc først og åbn den én gang for at synkronisere.","lbkLaunchFail":"Kunne ikke åbne LBK Launcher","openKuli":"Åbn på Kuli.com.ua","tabGeneral":"Generelt","tabLayout":"Placering","tabInfo":"Info","supportKofi":"Støt på Ko-fi","supportCrypto":"Krypto","sourceCode":"GitHub-kildekode","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "fi": {"showPage":"Näytä merkki kirjaston pelisivuilla","pagePos":"Merkin sijainti (Sivu)","coverPos":"Merkin sijainti (Kansikuva)","enableKuli":"Tarkista Kuli.com.ua","enableLbk":"LBK Launcher -integraatio","refreshLbk":"Päivitä LBK-tietokanta ja välimuisti","refreshed":"LBK-luettelo ja välimuisti päivitetty","lbkCatalogMissing":"LBK-luetteloa ei ole vielä synkronoitu. Avaa LBK Launcher ja päivitä.","lbkPythonMissing":"LBK-tietokanta löytyi, mutta SQLite/Python-tuki ei ole käytettävissä luettelon lukemiseen.","installed":"Asennettu","update":"Päivitys","text":"Teksti","voice":"Ääninäyttely","achievements":"Saavutukset","modalTitle":"LBK Launcher -käännökset","openInLbk":"Avaa LBK Launcher","openingLbk":"Avataan LBK Launcher...","lbkNotInstalled":"LBK Launcheria ei ole vielä asennettu. Asenna se ensin tietokoneelle ja avaa kerran synkronointia varten.","lbkLaunchFail":"LBK Launcheria ei voitu avata","openKuli":"Avaa osoitteessa Kuli.com.ua","tabGeneral":"Yleiset","tabLayout":"Sijainti","tabInfo":"Tiedot","supportKofi":"Tue Ko-fi-palvelussa","supportCrypto":"Krypto","sourceCode":"GitHub-lähdekoodi","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "no": {"showPage":"Vis merke på bibliotekets spillsider","pagePos":"Merkeplassering (Side)","coverPos":"Merkeplassering (Omslag)","enableKuli":"Sjekk Kuli.com.ua","enableLbk":"LBK Launcher-integrasjon","refreshLbk":"Oppdater LBK-database & hurtigbuffer","refreshed":"LBK-katalog & hurtigbuffer oppdatert","lbkCatalogMissing":"LBK-katalogen er ikke synkronisert ennå. Åpne LBK Launcher og oppdater.","lbkPythonMissing":"LBK-database funnet, men SQLite/Python-støtte er utilgjengelig for å lese katalogen.","installed":"Installert","update":"Oppdatering","text":"Tekst","voice":"Tale","achievements":"Prestasjoner","modalTitle":"Oversettelser i LBK Launcher","openInLbk":"Åpne LBK Launcher","openingLbk":"Åpner LBK Launcher...","lbkNotInstalled":"LBK Launcher er ikke installert ennå. Installer den først på PC-en og åpne den én gang for å synkronisere.","lbkLaunchFail":"Kunne ikke åpne LBK Launcher","openKuli":"Åpne på Kuli.com.ua","tabGeneral":"Generelt","tabLayout":"Plassering","tabInfo":"Info","supportKofi":"Støtt på Ko-fi","supportCrypto":"Krypto","sourceCode":"GitHub-kildekode","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "hu": {"showPage":"Jelvény megjelenítése a könyvtár játékoldalain","pagePos":"Jelvény helye (Oldal)","coverPos":"Jelvény helye (Borító)","enableKuli":"Kuli.com.ua ellenőrzése","enableLbk":"LBK Launcher integráció","refreshLbk":"LBK adatbázis és gyorsítótár frissítése","refreshed":"LBK katalógus és gyorsítótár frissítve","lbkCatalogMissing":"Az LBK katalógus még nincs szinkronizálva. Nyisd meg az LBK Launchert és frissíts.","lbkPythonMissing":"Az LBK adatbázis megvan, de az SQLite/Python támogatás nem elérhető a katalógus olvasásához.","installed":"Telepítve","update":"Frissítés","text":"Szöveg","voice":"Szinkron","achievements":"Teljesítmények","modalTitle":"LBK Launcher fordítások","openInLbk":"LBK Launcher megnyitása","openingLbk":"LBK Launcher megnyitása...","lbkNotInstalled":"Az LBK Launcher még nincs telepítve. Előbb telepítsd a számítógépre, és nyisd meg egyszer a szinkronizáláshoz.","lbkLaunchFail":"Az LBK Launcher megnyitása sikertelen","openKuli":"Megnyitás a Kuli.com.ua oldalon","tabGeneral":"Általános","tabLayout":"Pozíció","tabInfo":"Infó","supportKofi":"Támogatás a Ko-fi oldalon","supportCrypto":"Kriptó","sourceCode":"GitHub forráskód","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "ro": {"showPage":"Afișează insigna pe paginile jocurilor din bibliotecă","pagePos":"Poziție insignă (Pagină)","coverPos":"Poziție insignă (Copertă)","enableKuli":"Verifică Kuli.com.ua","enableLbk":"Integrare LBK Launcher","refreshLbk":"Reîmprospătează baza și cache-ul LBK","refreshed":"Catalogul și cache-ul LBK reîmprospătate","lbkCatalogMissing":"Catalogul LBK nu este sincronizat încă. Deschide LBK Launcher și reîmprospătează.","lbkPythonMissing":"Baza de date LBK a fost găsită, dar suportul SQLite/Python lipsește pentru citirea catalogului.","installed":"Instalat","update":"Actualizare","text":"Text","voice":"Dublaj","achievements":"Realizări","modalTitle":"Traduceri în LBK Launcher","openInLbk":"Deschide LBK Launcher","openingLbk":"Se deschide LBK Launcher...","lbkNotInstalled":"LBK Launcher nu este instalat încă. Instalează-l mai întâi pe PC și deschide-l o dată pentru sincronizare.","lbkLaunchFail":"Nu s-a putut deschide LBK Launcher","openKuli":"Deschide pe Kuli.com.ua","tabGeneral":"General","tabLayout":"Poziție","tabInfo":"Info","supportKofi":"Susține pe Ko-fi","supportCrypto":"Crypto","sourceCode":"Cod pe GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "bg": {"showPage":"Показвай значка на страниците на игрите в библиотеката","pagePos":"Позиция на значката (Страница)","coverPos":"Позиция на значката (Корица)","enableKuli":"Проверявай Kuli.com.ua","enableLbk":"Интеграция с LBK Launcher","refreshLbk":"Обнови базата и кеша на LBK","refreshed":"Каталогът и кешът на LBK са обновени","lbkCatalogMissing":"Каталогът на LBK все още не е синхронизиран. Отворете LBK Launcher и обновете.","lbkPythonMissing":"Базата данни на LBK е намерена, но поддръжката на SQLite/Python е недостъпна за четене на каталога.","installed":"Инсталирано","update":"Актуализация","text":"Текст","voice":"Озвучаване","achievements":"Постижения","modalTitle":"Преводи в LBK Launcher","openInLbk":"Отвори LBK Launcher","openingLbk":"Отваряне на LBK Launcher...","lbkNotInstalled":"LBK Launcher все още не е инсталиран. Първо го инсталирайте на компютъра и го отворете веднъж за синхронизация.","lbkLaunchFail":"Неуспешно отваряне на LBK Launcher","openKuli":"Отвори в Kuli.com.ua","tabGeneral":"Общи","tabLayout":"Позиция","tabInfo":"Инфо","supportKofi":"Подкрепи в Ko-fi","supportCrypto":"Крипто","sourceCode":"Код в GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "el": {"showPage":"Εμφάνιση σήματος στις σελίδες παιχνιδιών της βιβλιοθήκης","pagePos":"Θέση σήματος (Σελίδα)","coverPos":"Θέση σήματος (Εξώφυλλο)","enableKuli":"Έλεγχος Kuli.com.ua","enableLbk":"Ενσωμάτωση LBK Launcher","refreshLbk":"Ανανέωση βάσης και cache LBK","refreshed":"Ο κατάλογος και η cache LBK ανανεώθηκαν","lbkCatalogMissing":"Ο κατάλογος LBK δεν έχει συγχρονιστεί ακόμα. Ανοίξτε το LBK Launcher και ανανεώστε.","lbkPythonMissing":"Βρέθηκε η βάση LBK, αλλά δεν υπάρχει υποστήριξη SQLite/Python για την ανάγνωση του καταλόγου.","installed":"Εγκατεστημένο","update":"Ενημέρωση","text":"Κείμενο","voice":"Μεταγλώττιση","achievements":"Επιτεύγματα","modalTitle":"Μεταφράσεις στο LBK Launcher","openInLbk":"Άνοιγμα LBK Launcher","openingLbk":"Άνοιγμα LBK Launcher...","lbkNotInstalled":"Το LBK Launcher δεν έχει εγκατασταθεί ακόμα. Εγκαταστήστε το πρώτα στον υπολογιστή και ανοίξτε το μία φορά για συγχρονισμό.","lbkLaunchFail":"Αποτυχία ανοίγματος LBK Launcher","openKuli":"Άνοιγμα στο Kuli.com.ua","tabGeneral":"Γενικά","tabLayout":"Θέση","tabInfo":"Πληρ.","supportKofi":"Υποστήριξη στο Ko-fi","supportCrypto":"Κρυπτο","sourceCode":"Κώδικας GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "ar": {"showPage":"إظهار الشارة في صفحات ألعاب المكتبة","pagePos":"موضع الشارة (الصفحة)","coverPos":"موضع الشارة (الغلاف)","enableKuli":"التحقق من Kuli.com.ua","enableLbk":"تكامل LBK Launcher","refreshLbk":"تحديث قاعدة وذاكرة التخزين المؤقت لـ LBK","refreshed":"تم تحديث فهرس وذاكرة LBK","lbkCatalogMissing":"لم تتم مزامنة كتالوج LBK بعد. افتح LBK Launcher ثم أعد التحديث.","lbkPythonMissing":"تم العثور على قاعدة بيانات LBK، لكن دعم SQLite/Python غير متاح لقراءة الكتالوج.","installed":"مثبّت","update":"تحديث","text":"النص","voice":"الدبلجة","achievements":"الإنجازات","modalTitle":"ترجمات LBK Launcher","openInLbk":"فتح LBK Launcher","openingLbk":"جارٍ فتح LBK Launcher...","lbkNotInstalled":"لم يتم تثبيت LBK Launcher بعد. ثبّته على جهازك أولاً وافتحه مرة واحدة للمزامنة.","lbkLaunchFail":"تعذر فتح LBK Launcher","openKuli":"فتح على Kuli.com.ua","tabGeneral":"عام","tabLayout":"الموضع","tabInfo":"معلومات","supportKofi":"الدعم على Ko-fi","supportCrypto":"عملات رقمية","sourceCode":"كود GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "th": {"showPage":"แสดงป้ายบนหน้าเกมในคลัง","pagePos":"ตำแหน่งป้าย (หน้าเกม)","coverPos":"ตำแหน่งป้าย (ปกเกม)","enableKuli":"ตรวจสอบ Kuli.com.ua","enableLbk":"การเชื่อมต่อ LBK Launcher","refreshLbk":"รีเฟรชฐานข้อมูลและแคช LBK","refreshed":"รีเฟรชแคตตาล็อกและแคช LBK แล้ว","lbkCatalogMissing":"ยังไม่ได้ซิงค์แคตตาล็อก LBK เปิด LBK Launcher ก่อนแล้วกดรีเฟรช","lbkPythonMissing":"พบฐานข้อมูล LBK แต่ไม่รองรับ SQLite/Python สำหรับอ่านแคตตาล็อก","installed":"ติดตั้งแล้ว","update":"อัปเดต","text":"ข้อความ","voice":"เสียงพากย์","achievements":"รางวัลความสำเร็จ","modalTitle":"คำแปลใน LBK Launcher","openInLbk":"เปิด LBK Launcher","openingLbk":"กำลังเปิด LBK Launcher...","lbkNotInstalled":"ยังไม่ได้ติดตั้ง LBK Launcher กรุณาติดตั้งบนพีซีของคุณก่อนและเปิดหนึ่งครั้งเพื่อซิงค์","lbkLaunchFail":"เปิด LBK Launcher ไม่สำเร็จ","openKuli":"เปิดบน Kuli.com.ua","tabGeneral":"ทั่วไป","tabLayout":"ตำแหน่ง","tabInfo":"ข้อมูล","supportKofi":"สนับสนุนบน Ko-fi","supportCrypto":"คริปโต","sourceCode":"ซอร์สโค้ด GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "vi": {"showPage":"Hiển thị huy hiệu trên trang trò chơi trong thư viện","pagePos":"Vị trí huy hiệu (Trang game)","coverPos":"Vị trí huy hiệu (Ảnh bìa)","enableKuli":"Kiểm tra Kuli.com.ua","enableLbk":"Tích hợp LBK Launcher","refreshLbk":"Làm mới cơ sở dữ liệu & bộ nhớ đệm LBK","refreshed":"Đã làm mới danh mục & bộ nhớ đệm LBK","lbkCatalogMissing":"Danh mục LBK chưa được đồng bộ. Hãy mở LBK Launcher rồi làm mới.","lbkPythonMissing":"Đã tìm thấy cơ sở dữ liệu LBK nhưng không có hỗ trợ SQLite/Python để đọc danh mục.","installed":"Đã cài đặt","update":"Cập nhật","text":"Văn bản","voice":"Lồng tiếng","achievements":"Thành tựu","modalTitle":"Bản dịch trên LBK Launcher","openInLbk":"Mở LBK Launcher","openingLbk":"Đang mở LBK Launcher...","lbkNotInstalled":"LBK Launcher chưa được cài đặt. Hãy cài trên PC trước và mở một lần để đồng bộ.","lbkLaunchFail":"Không thể mở LBK Launcher","openKuli":"Mở trên Kuli.com.ua","tabGeneral":"Chung","tabLayout":"Vị trí","tabInfo":"Thông tin","supportKofi":"Ủng hộ trên Ko-fi","supportCrypto":"Tiền mã hóa","sourceCode":"Mã nguồn GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
    "id": {"showPage":"Tampilkan lencana di halaman gim pustaka","pagePos":"Posisi Lencana (Halaman)","coverPos":"Posisi Lencana (Sampul)","enableKuli":"Periksa Kuli.com.ua","enableLbk":"Integrasi LBK Launcher","refreshLbk":"Segarkan Basis Data & Cache LBK","refreshed":"Katalog & cache LBK disegarkan","lbkCatalogMissing":"Katalog LBK belum disinkronkan. Buka LBK Launcher lalu segarkan.","lbkPythonMissing":"Basis data LBK ditemukan, tetapi dukungan SQLite/Python tidak tersedia untuk membaca katalog.","installed":"Terpasang","update":"Pembaruan","text":"Teks","voice":"Sulih Suara","achievements":"Pencapaian","modalTitle":"Terjemahan di LBK Launcher","openInLbk":"Buka LBK Launcher","openingLbk":"Membuka LBK Launcher...","lbkNotInstalled":"LBK Launcher belum terpasang. Instal terlebih dahulu di PC Anda lalu buka sekali untuk sinkronisasi.","lbkLaunchFail":"Gagal membuka LBK Launcher","openKuli":"Buka di Kuli.com.ua","tabGeneral":"Umum","tabLayout":"Posisi","tabInfo":"Info","supportKofi":"Dukung di Ko-fi","supportCrypto":"Kripto","sourceCode":"Kode GitHub","lbkSite":"LBK Launcher","kuliSite":"Kuli.com.ua"},
  };

  const DEFAULT_SETTINGS = {
    targetLanguage: "auto",
    showOnPage: true,
    showOnCovers: true,
    badgeType: "full",
    pagePosition: "top-left",
    coverPosition: "top-right",
    enableKuli: true,
    enableLbk: true,
    trophyUnlocked: false,
    promoClaim: "",
  };

  let settings = loadSettings();
  let lbkState = { available: false, dbFound: false, games: {}, achievements: { v: 1, apps: {} } };
  let lbkLoaded = false;
  let lbkLoadedAt = 0;
  let lbkPromise = null;
  const LBK_TTL_MS = 30000;
  let flagDataUris = {};
  let flagsLoaded = false;
  let flagsPromise = null;
  const communityCache = new Map();
  const storeFallbackCache = new Map();
  const listeners = new Set();
  const trackedDocs = new WeakMap();

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(patch) {
    settings = { ...settings, ...patch };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    void callServer("SaveSettings", { payload: JSON.stringify(settings) });
    listeners.forEach(fn => { try { fn(settings); } catch {} });
    rescanAllWindows();
  }

  async function syncSharedSettings() {
    try {
      const remote = await callServer("GetSettings", {});
      if (remote && typeof remote === "object" && Object.keys(remote).length > 0) {
        settings = { ...DEFAULT_SETTINGS, ...remote };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {}
        listeners.forEach(fn => { try { fn(settings); } catch {} });
      } else {
        await callServer("SaveSettings", { payload: JSON.stringify(settings) });
      }
    } catch {}
  }

  function detectSteamLocale() {
    try {
      const loc = (window.LocalizationManager?.m_rgLocalesToUse?.[0] || navigator.language || "en").toLowerCase().replace(/_/g, "-");
      if (loc.startsWith("uk")) return "uk";
      if (loc.startsWith("pt-br")) return "pt-BR";
      if (loc.startsWith("zh-tw") || loc.startsWith("zh-hk") || loc.includes("hant")) return "zh-TW";
      if (loc.startsWith("zh")) return "zh-CN";
      const base = loc.split("-")[0];
      return LANGUAGES.find(l => l.code === base && !l.trophy)?.code || "en";
    } catch {
      return "en";
    }
  }

  function resolveTargetLang(cfgObj = settings) {
    let code = cfgObj.targetLanguage;
    if (code === "ru" && !cfgObj.trophyUnlocked) code = "auto";
    if (!code || code === "auto") code = detectSteamLocale();
    return LANGUAGES.find(l => l.code === code) || LANGUAGES.find(l => l.code === "en");
  }

  function resolveUiLang(targetLang) {
    return UI_BASE[targetLang.code] ? targetLang.code : "en";
  }

  function t(key, langCode) {
    const base = UI_BASE[langCode] || UI_BASE.en;
    const extra = UI_EXTRA[langCode] || UI_EXTRA.en;
    if (key === "pagePos" && !UI_EXTRA[langCode]) return `${base.badgePos || UI_BASE.en.badgePos} (Page)`;
    if (key === "coverPos" && !UI_EXTRA[langCode]) return `${base.badgePos || UI_BASE.en.badgePos} (Cover)`;
    return base[key] || extra[key] || UI_BASE.en[key] || UI_EXTRA.en[key] || key;
  }

  async function callServer(method, args = {}) {
    if (typeof Millennium === "undefined" || typeof Millennium.callServerMethod !== "function") return null;
    const raw = await Millennium.callServerMethod(pluginName, method, args);
    if (typeof raw === "string") {
      try { return JSON.parse(raw); } catch { return null; }
    }
    return raw ?? null;
  }

  async function loadFlagIcons() {
    if (flagsLoaded) return flagDataUris;
    if (flagsPromise) return flagsPromise;
    flagsPromise = (async () => {
      try {
        const res = await callServer("GetFlagIcons", {});
        if (res && typeof res === "object") {
          const mapped = {};
          for (const [k, svg] of Object.entries(res)) {
            if (typeof svg === "string" && svg.trim()) {
              mapped[k] = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
            }
          }
          flagDataUris = mapped;
          flagsLoaded = true;
        }
      } catch (e) {
        console.warn("[SLB] GetFlagIcons failed:", e);
      } finally {
        flagsPromise = null;
      }
      return flagDataUris;
    })();
    return flagsPromise;
  }

  function appendFlagDom(parent, doc, flagAsset, width = 16, height = 12) {
    const src = flagDataUris[flagAsset];
    if (!src) return false;
    const img = doc.createElement("img");
    img.src = src;
    img.alt = "";
    img.style.cssText = `width:${width}px;height:${height}px;object-fit:cover;border-radius:2px;display:inline-block;vertical-align:middle;flex-shrink:0;box-shadow:0 0 1px rgba(0,0,0,0.5);`;
    parent.appendChild(img);
    return true;
  }

  function renderReactFlag(React, flagAsset, width = 18, height = 13) {
    const src = flagDataUris[flagAsset];
    if (!src) return null;
    return React.createElement("img", {
      src,
      alt: "",
      style: { width: `${width}px`, height: `${height}px`, objectFit: "cover", borderRadius: "2px", display: "inline-block", verticalAlign: "middle", flexShrink: 0, boxShadow: "0 0 1px rgba(0,0,0,0.5)" },
    });
  }

  async function loadLbkData(force = false) {
    if (!force && lbkLoaded && (Date.now() - lbkLoadedAt) < LBK_TTL_MS) return lbkState;
    if (!force && lbkPromise) return lbkPromise;
    lbkPromise = (async () => {
      try {
        const res = await callServer("GetLbkData", { force: Boolean(force) });
        if (res && typeof res === "object") {
          lbkState = {
            available: Boolean(res.available),
            dbFound: Boolean(res.db_found),
            games: res.games && typeof res.games === "object" ? res.games : {},
            achievements: res.achievements && typeof res.achievements === "object" ? res.achievements : { v: 1, apps: {} },
          };
          lbkLoaded = true;
          lbkLoadedAt = Date.now();
        }
      } catch (e) {
        console.warn("[SLB] GetLbkData failed:", e);
      } finally {
        lbkPromise = null;
      }
      return lbkState;
    })();
    return lbkPromise;
  }

  function hasOfficialFromAppStore(appId, targetLang) {
    try {
      const ov = window.appStore?.GetAppOverviewByAppID?.(Number(appId));
      if (!ov || ov.bitfield_supported_languages == null) return null;
      const bits = BigInt(ov.bitfield_supported_languages);
      return (bits & (1n << BigInt(targetLang.bit))) !== 0n;
    } catch {
      return null;
    }
  }

  function getAppName(appId) {
    try {
      return window.appStore?.GetAppOverviewByAppID?.(Number(appId))?.display_name || "";
    } catch {
      return "";
    }
  }

  async function checkSteamOfficial(appId, targetLang) {
    const direct = hasOfficialFromAppStore(appId, targetLang);
    if (typeof direct === "boolean") {
      return { official: direct, name: getAppName(appId) };
    }
    const cached = storeFallbackCache.get(appId);
    if (cached) {
      return { official: targetLang.store(cached.supported), name: cached.name || getAppName(appId) };
    }
    const res = await callServer("FetchSteamStore", { app_id: String(appId) });
    if (res?.success) {
      const entry = { name: res.name || "", supported: String(res.supported_languages || "").toLowerCase() };
      storeFallbackCache.set(appId, entry);
      return { official: targetLang.store(entry.supported), name: entry.name };
    }
    return { official: null, name: getAppName(appId) };
  }

  async function checkCommunity(appId, name, targetLang) {
    const cacheKey = `${targetLang.code}:${appId}:${settings.enableKuli ? 1 : 0}:${settings.enableLbk ? 1 : 0}`;
    const existing = communityCache.get(cacheKey);
    if (existing && (Date.now() - existing.ts) < KULI_TTL_MS) {
      return existing.value;
    }
    let value = { status: null, url: null };
    if (targetLang.ukCommunity && (settings.enableKuli || settings.enableLbk)) {
      const remote = await callServer("GetPrystanok", { app_id: String(appId) }).catch(() => null);
      if (settings.enableLbk && remote?.lbk?.url) value.lbk = remote.lbk;
      if (settings.enableKuli && remote?.kuli?.url) {
        value.status = /(?:^|,\s*)(?:Unofficial|SemiOfficial)(?:,|$)/.test(remote.kuli.flags) ? "COMMUNITY" : "OFFICIAL";
        value.url = remote.kuli.url;
      } else if (settings.enableKuli && name) {
        const res = await callServer("CheckKuli", { name });
        if (res && !res.error && res.result) {
          value.status = res.result.status === "official" ? "OFFICIAL" : "COMMUNITY";
          value.url = res.result.url;
        } else if (res?.error) {
          return value;
        }
      }
    } else if (targetLang.trophy && name) {
      const res = await callServer("CheckZog", { name });
      if (res && !res.error && res.url) {
        value = { status: "COMMUNITY", url: res.url };
      } else if (res?.error) {
        return value;
      }
    }
    communityCache.set(cacheKey, { value, ts: Date.now() });
    return value;
  }

  function openUrl(url) {
    if (!url) return;
    try {
      if (window.SteamClient?.System?.OpenInSystemBrowser) {
        window.SteamClient.System.OpenInSystemBrowser(url);
        return;
      }
    } catch {}
    try {
      window.open(url, "_blank");
    } catch {}
  }

  function getLbkEntry(appId) {
    if (!settings.enableLbk) return null;
    const entry = lbkState.games?.[String(appId)];
    if (!entry || !Array.isArray(entry.translations) || !entry.translations.length) return null;
    return entry;
  }

  function openLbkModal(doc, appId, gameName, translations, kuliUrl, uiLang, flagAsset) {
    doc.getElementById(MODAL_ID)?.remove();
    const overlay = doc.createElement("div");
    overlay.id = MODAL_ID;
    overlay.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(10,14,20,0.78);display:flex;align-items:center;justify-content:center;padding:20px;";
    overlay.addEventListener("click", ev => { if (ev.target === overlay) overlay.remove(); });

    const box = doc.createElement("div");
    box.style.cssText = "width:min(520px,92vw);max-height:80vh;overflow:auto;background:#1b2838;color:#e5e7eb;border:1px solid rgba(255,255,255,0.16);border-radius:10px;padding:18px;box-shadow:0 18px 42px rgba(0,0,0,0.65);font-family:'Motiva Sans',sans-serif;display:flex;flex-direction:column;gap:12px;";

    const header = doc.createElement("div");
    header.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:16px;font-weight:700;";
    const titleWrap = doc.createElement("div");
    titleWrap.style.cssText = "display:flex;align-items:center;gap:8px;";
    appendFlagDom(titleWrap, doc, flagAsset, 20, 14);
    const titleText = doc.createElement("span");
    titleText.textContent = gameName || t("modalTitle", uiLang);
    titleWrap.appendChild(titleText);
    header.appendChild(titleWrap);

    const closeTop = doc.createElement("button");
    closeTop.textContent = "✕";
    closeTop.style.cssText = "background:transparent;border:none;color:#9ca3af;font-size:16px;cursor:pointer;";
    closeTop.onclick = () => overlay.remove();
    header.appendChild(closeTop);
    box.appendChild(header);

    const statusLine = doc.createElement("div");
    statusLine.style.cssText = "font-size:12px;color:#f87171;display:none;";

    const setupButton = doc.createElement("button");
    setupButton.type = "button";
    setupButton.textContent = "LBK Launcher ↗";
    setupButton.style.cssText = "display:none;padding:8px 12px;border-radius:6px;cursor:pointer;";
    setupButton.onclick = () => openUrl("https://lbklauncher.com/setup");
    box.appendChild(setupButton);
    callServer("GetLbkStatus", {}).then(result => {
      if (result?.installed === false && overlay.isConnected) {
        statusLine.textContent = t("lbkNotInstalled", uiLang);
        statusLine.style.display = "block";
        setupButton.style.display = "";
      }
    }).catch(() => {});

    for (const tr of translations) {
      const card = doc.createElement("div");
      card.style.cssText = `padding:12px;border-radius:8px;display:flex;flex-direction:column;gap:8px;background:${tr.installed ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.06)"};border:1px solid ${tr.installed ? "rgba(16,185,129,0.45)" : "rgba(255,255,255,0.12)"};`;

      const topRow = doc.createElement("div");
      topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700;";
      topRow.textContent = `${tr.team || tr.name}${tr.version ? ` v${tr.version}` : ""}`;
      if (tr.installed) {
        const tag = doc.createElement("span");
        tag.style.cssText = `font-size:12px;color:${tr.has_update ? "#facc15" : "#4ade80"};`;
        tag.textContent = tr.has_update
          ? `⬆ ${t("update", uiLang)}${tr.installed_version && tr.version ? ` (v${tr.installed_version} → v${tr.version})` : ""}`
          : `✓ ${t("installed", uiLang)}`;
        topRow.appendChild(tag);
      }
      card.appendChild(topRow);

      const meta = doc.createElement("div");
      meta.style.cssText = "font-size:12px;opacity:0.85;display:flex;gap:10px;flex-wrap:wrap;";
      const parts = [`${t("text", uiLang)}: ${tr.translation_progress || 0}%`];
      if (tr.has_voice) parts.push(`🎙 ${t("voice", uiLang)}${tr.voice_progress != null ? ` ${tr.voice_progress}%` : ""}`);
      if (tr.has_achievements) parts.push(`🏆 ${t("achievements", uiLang)}`);
      if (tr.ai) parts.push(`AI (${tr.ai})`);
      meta.textContent = parts.join("  •  ");
      card.appendChild(meta);

      const btn = doc.createElement("button");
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
      const kuliBtn = doc.createElement("button");
      kuliBtn.type = "button";
      kuliBtn.textContent = t("openKuli", uiLang);
      kuliBtn.style.cssText = "padding:8px 12px;border:1px solid rgba(255,255,255,0.2);border-radius:6px;background:rgba(255,255,255,0.08);color:#fff;font-weight:600;cursor:pointer;";
      kuliBtn.onclick = () => { openUrl(kuliUrl); };
      box.appendChild(kuliBtn);
    }

    overlay.appendChild(box);
    doc.body.appendChild(overlay);
  }

  function extractCoverFromCard(card) {
    for (const img of card.querySelectorAll("img")) {
      const src = img.currentSrc || img.src || "";
      if (/screenshot|recording|timeline|steamusercontent|steamuserimages|\/ugc\/|\/icon|community_assets\/images\/apps|steamcommunity\/public\/images\/apps/i.test(src)) continue;
      if (img.closest('[class*="Achievement"], [class*="Activity"]')) continue;
      const pCls = img.parentElement?.className ? String(img.parentElement.className) : "";
      if (/GameIcon|Achievement|IconWrapper/i.test(pCls)) continue;
      const rect = img.getBoundingClientRect();
      if (rect.width > 0 && (rect.width < 80 || rect.height < 45)) continue;
      const m = src.match(/\/(?:apps|assets)\/(\d+)(?:[/_]|$)/);
      if (m) return { appId: m[1], img };
    }
    return null;
  }

  function positionStyleForCorner(corner) {
    if (corner === "top-right") return "top:6px;right:6px;";
    if (corner === "bottom-left") return "bottom:6px;left:6px;";
    if (corner === "bottom-right") return "bottom:6px;right:6px;";
    return "top:6px;left:6px;";
  }

  function pagePositionStyleForCorner(corner) {
    if (corner === "top-right") return "top:16px;right:26px;";
    if (corner === "bottom-left") return "bottom:16px;left:26px;";
    if (corner === "bottom-right") return "bottom:16px;right:26px;";
    return "top:16px;left:26px;";
  }

  function renderCoverBadges(doc, route) {
    if (!settings.showOnCovers || /\/(?:library\/app\/|media|settings|downloads|friends|chat)/i.test(route || "")) {
      doc.querySelectorAll(`.${TILE_CLASS}`).forEach(el => el.remove());
      return;
    }
    const targetLang = resolveTargetLang();
    const cards = doc.querySelectorAll('[role="gridcell"], [role="listitem"]');
    for (const card of cards) {
      if (card.className && String(card.className).includes("GameIcon")) continue;
      if (card.closest('[class*="Achievement"], [class*="Activity"]')) continue;
      const rect = card.getBoundingClientRect();
      if (rect.width > 0 && (rect.width < 90 || rect.height < 45)) continue;
      const cover = extractCoverFromCard(card);
      if (!cover) continue;
      const appId = cover.appId;

      const official = hasOfficialFromAppStore(appId, targetLang);
      const lbk = targetLang.ukCommunity ? getLbkEntry(appId) : null;
      const cachedComm = communityCache.get(`${targetLang.code}:${appId}:${settings.enableKuli ? 1 : 0}:${settings.enableLbk ? 1 : 0}`)?.value;

      let suffix = null;
      let bg = "rgba(40,167,69,0.92)";
      let fg = "#ffffff";
      if (lbk?.installed) {
        suffix = lbk.has_update ? "⬆" : "✓";
        bg = "rgba(16,185,129,0.94)";
      } else if (official) {
        suffix = "";
      } else if (lbk) {
        suffix = "LBK";
        bg = "rgba(255,193,7,0.94)";
        fg = "#000000";
      } else if (cachedComm?.status === "OFFICIAL") {
        suffix = "";
      } else if (cachedComm?.status === "COMMUNITY") {
        suffix = "";
        bg = "rgba(255,193,7,0.94)";
        fg = "#000000";
      }

      const target = cover.img.parentElement || card;
      const existing = target.querySelector(`:scope > .${TILE_CLASS}`);
      if (suffix === null) {
        existing?.remove();
        continue;
      }
      const hasFlag = Boolean(flagDataUris[targetLang.flagAsset]);
      const sig = `${targetLang.flagAsset}:${hasFlag ? 1 : 0}:${suffix}:${bg}:${settings.coverPosition}`;
      if (existing && existing.getAttribute("data-slb-sig") === sig) {
        continue;
      }
      existing?.remove();
      if (getComputedStyle(target).position === "static") target.style.position = "relative";
      const badge = doc.createElement("span");
      badge.className = TILE_CLASS;
      badge.setAttribute("data-slb-sig", sig);
      badge.style.cssText = `position:absolute;${positionStyleForCorner(settings.coverPosition)}z-index:4;display:inline-flex;align-items:center;gap:4px;padding:4px 6px;border-radius:6px !important;background:${bg};color:${fg};font-size:11px;font-weight:700;line-height:1;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,0.45);font-family:'Motiva Sans',sans-serif;`;
      appendFlagDom(badge, doc, targetLang.flagAsset, 20, 13);
      if (suffix) {
        const span = doc.createElement("span");
        span.textContent = suffix;
        badge.appendChild(span);
      }
      target.appendChild(badge);
    }
  }

  function findGamePageCapsule(doc) {
    const isVisibleHero = el => {
      const r = el.getBoundingClientRect();
      return r.width > 300 && r.height > 120;
    };
    // Steam's Dec 2026 CSS module changed TopCapsule to a hash. Prefer the
    // semantic legacy class, then its verified current class. The renderer
    // also sets --header-height on the hero wrapper, independent of its hash.
    const legacy = Array.from(doc.querySelectorAll('div[class*="TopCapsule"]')).find(isVisibleHero);
    if (legacy) return legacy;
    const current = Array.from(doc.querySelectorAll('div.i9KcRmbfbvg-')).find(isVisibleHero);
    if (current) return current;
    return Array.from(doc.querySelectorAll('div[style*="--header-height"]')).find(el =>
      Boolean(el.style.getPropertyValue('--header-height').trim()) && isVisibleHero(el)
    ) || null;
  }

  let pageRenderSeq = 0;
  async function renderGamePageBadge(doc, appId) {
    const seq = ++pageRenderSeq;
    if (!settings.showOnPage || !appId) {
      doc.getElementById(BADGE_ID)?.remove();
      return;
    }

    const existingBadge = doc.getElementById(BADGE_ID);
    if (existingBadge && existingBadge.getAttribute("data-slb-app-id") !== String(appId)) {
      existingBadge.remove();
    }

    const topCapsule = findGamePageCapsule(doc);
    if (!topCapsule) return;

    const targetLang = resolveTargetLang();
    const uiLang = resolveUiLang(targetLang);
    await Promise.all([loadLbkData(false), loadFlagIcons()]);
    if (seq !== pageRenderSeq) return;

    const steam = await checkSteamOfficial(appId, targetLang);
    if (seq !== pageRenderSeq) return;
    let lbk = targetLang.ukCommunity ? getLbkEntry(appId) : null;
    if (lbk && lbk.translations.some(tr => tr.workshop_id && !tr.installed)) {
      try {
        const appsApi = window.SteamClient?.Apps;
        if (typeof appsApi?.GetDownloadedWorkshopItems === "function") {
          const items = await Promise.race([
            appsApi.GetDownloadedWorkshopItems(Number(appId)),
            new Promise(r => setTimeout(() => r(null), 800)),
          ]);
          if (seq !== pageRenderSeq) return;
          if (Array.isArray(items) && items.length > 0) {
            const wsSet = new Set(items.map(i => String(i?.publishedfileid ?? "")));
            const updatedTrs = lbk.translations.map(tr =>
              tr.workshop_id && wsSet.has(String(tr.workshop_id)) ? { ...tr, installed: true } : tr
            );
            lbk = {
              ...lbk,
              installed: updatedTrs.some(tr => tr.installed),
              translations: updatedTrs,
            };
          }
        }
      } catch {}
    }
    const comm = (!steam.official || targetLang.ukCommunity) ? await checkCommunity(appId, steam.name, targetLang) : { status: null, url: null };
    if (seq !== pageRenderSeq) return;

    let status = "NONE";
    if (steam.official) status = "OFFICIAL";
    else if (lbk?.installed) status = "INSTALLED";
    else if (lbk || comm.lbk) status = "COMMUNITY";
    else if (comm.status) status = comm.status;

    const colors = {
      OFFICIAL: { bg: "#28a745", fg: "#ffffff" },
      INSTALLED: { bg: "#10b981", fg: "#ffffff" },
      COMMUNITY: { bg: "#ffc107", fg: "#000000" },
      NONE: { bg: "#dc3545", fg: "#ffffff" },
    }[status];

    const labelKey = status === "INSTALLED" ? "installed" : status.toLowerCase();
    const labelText = settings.badgeType === "full" ? t(labelKey, uiLang) : "";
    const hasVoice = Boolean(lbk?.translations?.some(tr => tr.has_voice));
    const lbkPill = (lbk || comm.lbk) ? [
      lbk?.has_update ? "⬆" : lbk?.installed && status === "OFFICIAL" ? "✓" : "",
      hasVoice ? "🎙" : "",
      "LBK",
    ].filter(Boolean).join(" ") : "";
    const clickable = Boolean(lbk || comm.lbk?.url || comm.url);
    const hasFlag = Boolean(flagDataUris[targetLang.flagAsset]);
    const sig = `${appId}:${targetLang.code}:${uiLang}:${status}:${settings.badgeType}:${settings.pagePosition}:${lbkPill}:${clickable}:${hasFlag ? 1 : 0}`;

    const prev = doc.getElementById(BADGE_ID);
    if (prev && prev.getAttribute("data-slb-sig") === sig && prev.parentElement === topCapsule) return;
    prev?.remove();

    if (getComputedStyle(topCapsule).position === "static") topCapsule.style.position = "relative";
    const btn = doc.createElement("button");
    btn.id = BADGE_ID;
    btn.type = "button";
    btn.setAttribute("data-slb-app-id", String(appId));
    btn.setAttribute("data-slb-sig", sig);
    btn.style.cssText = `position:absolute;${pagePositionStyleForCorner(settings.pagePosition)}z-index:50;display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border:none;border-radius:6px !important;background:${colors.bg};color:${colors.fg};font-family:'Motiva Sans',sans-serif;font-size:13px;font-weight:700;line-height:1.2;box-shadow:0 4px 12px rgba(0,0,0,0.45);cursor:${clickable ? "pointer" : "default"};pointer-events:auto;opacity:${status === "NONE" ? "0.85" : "1"};`;
    appendFlagDom(btn, doc, targetLang.flagAsset, 20, 14);
    const svgPaths = {
      OFFICIAL: "M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.248-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.248 16.379 6.248 22.628 0z",
      INSTALLED: "M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.248-16.379-6.248-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.248 16.379 6.248 22.628 0z",
      COMMUNITY: "M256 8C119.043 8 8 119.083 8 256c0 136.997 111.043 248 248 248s248-111.003 248-248C504 119.083 392.957 8 256 8zm0 110c23.196 0 42 18.804 42 42s-18.804 42-42 42-42-18.804-42-42 18.804-42 42-42zm56 254c0 6.627-5.373 12-12 12h-88c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h12v-64h-12c-6.627 0-12-5.373-12-12v-24c0-6.627 5.373-12 12-12h64c6.627 0 12 5.373 12 12v100h12c6.627 0 12 5.373 12 12v24z",
      NONE: "M256 8C119.033 8 8 119.033 8 256s111.033 248 248 248 248-111.033 248-248S392.967 8 256 8zm84.426 312.441c4.7 4.7 4.7 12.312 0 17.012l-10.118 10.119c-4.7 4.7-12.312 4.7-17.012 0L256 289.426l-57.296 57.297c-4.7 4.7-12.312 4.7-17.012 0l-10.118-10.119c-4.7-4.7-4.7-12.312 0-17.012L228.872 256l-57.297-57.296c-4.7-4.7-4.7-12.312 0-17.012l10.118-10.119c4.7-4.7 12.312-4.7 17.012 0L256 222.574l57.296-57.297c4.7-4.7 12.312-4.7 17.012 0l10.118 10.119c4.7 4.7 4.7 12.312 0 17.012L283.128 256l57.298 57.441z",
    };
    const svgPath = svgPaths[status];
    if (svgPath) {
      const iconSvg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      iconSvg.setAttribute("viewBox", "0 0 512 512");
      iconSvg.setAttribute("width", "14");
      iconSvg.setAttribute("height", "14");
      iconSvg.setAttribute("fill", "currentColor");
      iconSvg.setAttribute("aria-hidden", "true");
      iconSvg.style.cssText = "display:inline-block;vertical-align:middle;flex-shrink:0;";
      const p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", svgPath);
      iconSvg.appendChild(p);
      btn.appendChild(iconSvg);
    }
    if (labelText) {
      const span = doc.createElement("span");
      span.textContent = labelText;
      btn.appendChild(span);
    }
    if (lbkPill) {
      const pill = doc.createElement("span");
      pill.textContent = lbkPill;
      pill.style.cssText = `font-size:11px;padding:1px 5px;border-radius:4px;background:${lbk?.installed ? "rgba(0,0,0,0.22)" : "rgba(0,0,0,0.16)"};line-height:1.3;`;
      btn.appendChild(pill);
    }
    if (comm.lbk && !lbk) btn.title = [comm.lbk.descriptor, comm.lbk.flags].filter(Boolean).join(" | ");
    if (clickable) {
      const stop = ev => ev.stopPropagation();
      btn.addEventListener("pointerdown", stop);
      btn.addEventListener("mousedown", stop);
      btn.onclick = ev => {
        ev.preventDefault();
        ev.stopPropagation();
        if (lbk) {
          openLbkModal(doc, appId, steam.name, lbk.translations, comm.url, uiLang, targetLang.flagAsset);
        } else if (comm.lbk?.url || comm.url) {
          openUrl(comm.lbk?.url || comm.url);
        }
      };
    }
    topCapsule.appendChild(btn);
  }

  function translateAchievementsInDoc(doc, appId) {
    if (window.__LBK_BRIDGE__ || !settings.enableLbk || resolveTargetLang().code !== "uk" || !appId) return;
    const strings = lbkState.achievements?.apps?.[String(appId)];
    if (!strings || typeof strings !== "object") return;
    const nodes = doc.querySelectorAll('[class*="Achievement"] [class*="Title"], [class*="Achievement"] [class*="Description"], [class*="achievement"] [class*="title"], [class*="achievement"] [class*="desc"]');
    for (const el of nodes) {
      if (el.getAttribute(ACH_ATTR)) continue;
      const orig = el.textContent?.trim();
      if (orig && Object.prototype.hasOwnProperty.call(strings, orig) && typeof strings[orig] === "string") {
        const walker = doc.createTreeWalker(el, 4);
        const textNodes = [];
        while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) textNodes.push(walker.currentNode);
        // shortcut: skip split text until translation can preserve its markup.
        if (textNodes.length !== 1 || textNodes[0].nodeValue.trim() !== orig) continue;
        // Keep React's text node attached so its reconciliation references remain valid.
        textNodes[0].nodeValue = strings[orig];
        el.setAttribute(ACH_ATTR, "1");
      }
    }
  }

  function findLiveWindowForDoc(doc) {
    for (const w of window.SteamUIStore?.WindowStore?.SteamUIWindows || []) {
      if ((w.BrowserWindow?.document || w.m_popup?.document) === doc) return w;
    }
    return null;
  }

  function scanDoc(doc) {
    if (!doc?.body) return;
    const win = findLiveWindowForDoc(doc);
    if (!win) return;
    const path = win.m_history?.location?.pathname || "";
    renderCoverBadges(doc, path);
    const appMatch = path.match(/^\/library\/app\/(\d+)/);
    if (appMatch) {
      void renderGamePageBadge(doc, appMatch[1]);
      translateAchievementsInDoc(doc, appMatch[1]);
    } else {
      doc.getElementById(BADGE_ID)?.remove();
    }
  }

  function isOwnNode(node) {
    return Boolean(node && node.nodeType === 1 && (
      node.id === BADGE_ID ||
      node.id === MODAL_ID ||
      (node.classList && node.classList.contains(TILE_CLASS))
    ));
  }

  function ensureDocObserved(doc) {
    if (!doc?.body) return;
    if (!trackedDocs.has(doc)) {
      let timer = null;
      const schedule = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => { timer = null; scanDoc(doc); }, 150);
      };
      const observer = new MutationObserver(mutations => {
        for (const m of mutations) {
          for (const n of m.addedNodes) {
            if (!isOwnNode(n)) { schedule(); return; }
          }
          for (const n of m.removedNodes) {
            if (!isOwnNode(n)) { schedule(); return; }
          }
        }
      });
      observer.observe(doc.body, { childList: true, subtree: true });
      trackedDocs.set(doc, observer);
    }
    scanDoc(doc);
  }

  function rescanAllWindows() {
    if (!lbkLoaded || (Date.now() - lbkLoadedAt) >= LBK_TTL_MS) {
      void loadLbkData(false);
    }
    for (const win of window.SteamUIStore?.WindowStore?.SteamUIWindows || []) {
      const doc = win?.BrowserWindow?.document || win?.m_popup?.document;
      if (doc) ensureDocObserved(doc);
    }
  }

  function SettingsPanel() {
    const React = window.SP_REACT;
    const [cfg, setCfg] = React.useState(settings);
    const [tab, setTab] = React.useState("general");
    const [flagsReady, setFlagsReady] = React.useState(flagsLoaded);
    const [statusMsg, setStatusMsg] = React.useState("");
    const [promoInput, setPromoInput] = React.useState("");
    const [launcherInstalled, setLauncherInstalled] = React.useState(null);
    const [lbkMeta, setLbkMeta] = React.useState(() => ({ loaded: lbkLoaded, available: lbkState.available, dbFound: lbkState.dbFound }));
    React.useEffect(() => {
      const fn = next => setCfg(next);
      listeners.add(fn);
      void callServer("GetLbkStatus", {}).then(result => setLauncherInstalled(result?.installed ?? null)).catch(() => {});
      void loadLbkData(false).then(next => setLbkMeta({ loaded: lbkLoaded, available: Boolean(next?.available), dbFound: Boolean(next?.dbFound) })).catch(() => {});
      if (!flagsReady) {
        void loadFlagIcons().then(() => setFlagsReady(true));
      }
      return () => listeners.delete(fn);
    }, []);

    const activeTarget = resolveTargetLang(cfg);
    const lang = resolveUiLang(activeTarget);
    const h = React.createElement;
    const rowStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" };
    const selectStyle = { background: "#0e1621", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "6px", padding: "6px 10px" };
    const btnStyle = { padding: "8px 12px", border: "none", borderRadius: "6px", background: "#1a9fff", color: "#fff", fontWeight: 600, cursor: "pointer" };
    const tabBtnStyle = active => ({
      flex: 1,
      padding: "8px 10px",
      border: active ? "1px solid rgba(103,193,245,0.55)" : "1px solid rgba(255,255,255,0.12)",
      borderRadius: "6px",
      background: active ? "#294b62" : "rgba(255,255,255,0.04)",
      color: active ? "#ffffff" : "#9fb3c8",
      fontWeight: 600,
      fontSize: "13px",
      cursor: "pointer",
    });

    const toggle = (key, label) => h("label", { style: { ...rowStyle, cursor: "pointer" } },
      h("span", null, label),
      h("input", { type: "checkbox", checked: Boolean(cfg[key]), onChange: e => saveSettings({ [key]: e.target.checked }) })
    );

    const visibleLangs = LANGUAGES.filter(l => !l.trophy || cfg.trophyUnlocked);

    return h("div", { style: { padding: "16px", color: "#e5e7eb", fontFamily: "'Motiva Sans',sans-serif", display: "flex", flexDirection: "column", gap: "12px", maxWidth: "560px" } },
      h("h2", { style: { margin: 0, fontSize: "18px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" } }, renderReactFlag(React, activeTarget.flagAsset, 20, 14), t("title", lang)),
      h("div", { role: "tablist", style: { display: "flex", gap: "8px", paddingBottom: "8px", borderBottom: "1px solid rgba(255,255,255,0.1)" } },
        h("button", { type: "button", role: "tab", "aria-selected": tab === "general", style: tabBtnStyle(tab === "general"), onClick: () => setTab("general") }, t("tabGeneral", lang)),
        h("button", { type: "button", role: "tab", "aria-selected": tab === "layout", style: tabBtnStyle(tab === "layout"), onClick: () => setTab("layout") }, t("tabLayout", lang)),
        h("button", { type: "button", role: "tab", "aria-selected": tab === "info", style: tabBtnStyle(tab === "info"), onClick: () => setTab("info") }, t("tabInfo", lang))
      ),
      tab === "general" && h("div", { role: "tabpanel" },
        h("div", { style: rowStyle },
          h("span", null, t("language", lang)),
          h("div", { style: { display: "flex", alignItems: "center", gap: "8px" } },
            renderReactFlag(React, activeTarget.flagAsset, 20, 14),
            h("select", { style: selectStyle, value: cfg.targetLanguage, onChange: e => saveSettings({ targetLanguage: e.target.value }) },
              h("option", { value: "auto" }, t("auto", lang)),
              visibleLangs.map(l => h("option", { key: l.code, value: l.code }, l.name))
            )
          )
        ),
        h("div", { style: rowStyle },
          h("span", null, t("badgeType", lang)),
          h("select", { style: selectStyle, value: cfg.badgeType, onChange: e => saveSettings({ badgeType: e.target.value }) },
            h("option", { value: "full" }, t("typeFull", lang)),
            h("option", { value: "icon" }, t("typeIcon", lang))
          )
        ),
        toggle("showOnPage", t("showPage", lang)),
        toggle("showOnCovers", t("showCovers", lang)),
        activeTarget.ukCommunity && toggle("enableKuli", t("enableKuli", lang)),
        activeTarget.ukCommunity && toggle("enableLbk", t("enableLbk", lang)),
        activeTarget.ukCommunity && cfg.enableLbk && launcherInstalled === false && h("div", { role: "status", style: { color: "#facc15", paddingTop: "10px" } },
          h("div", null, t("lbkNotInstalled", lang)),
          h("button", { type: "button", style: { ...btnStyle, marginTop: "8px" }, onClick: () => openUrl("https://lbklauncher.com/setup") }, "LBK Launcher ↗")
        ),
        activeTarget.ukCommunity && cfg.enableLbk && launcherInstalled === true && lbkMeta.loaded && !lbkMeta.available && h("div", { role: "status", style: { color: "#facc15", paddingTop: "10px" } },
          h("div", null, t(lbkMeta.dbFound ? "lbkPythonMissing" : "lbkCatalogMissing", lang)),
          !lbkMeta.dbFound && h("button", { type: "button", style: { ...btnStyle, marginTop: "8px" }, onClick: () => openUrl("lbk://") }, t("openInLbk", lang))
        ),
        activeTarget.ukCommunity && cfg.enableLbk && h("div", { style: { display: "flex", gap: "12px", alignItems: "center", paddingTop: "12px" } },
          h("button", {
            type: "button",
            style: btnStyle,
            onClick: async () => {
              const next = await loadLbkData(true);
              const launcher = await callServer("GetLbkStatus", {});
              setLauncherInstalled(launcher?.installed ?? null);
              setLbkMeta({ loaded: lbkLoaded, available: Boolean(next?.available), dbFound: Boolean(next?.dbFound) });
              rescanAllWindows();
              setStatusMsg(next?.available ? t("refreshed", lang) : "");
            },
          }, t("refreshLbk", lang)),
          statusMsg && h("span", { style: { color: "#4ade80", fontSize: "13px" } }, statusMsg)
        )
      ),
      tab === "layout" && h("div", { role: "tabpanel" },
        h("div", { style: rowStyle },
          h("span", null, t("pagePos", lang)),
          h("select", { style: selectStyle, value: cfg.pagePosition, onChange: e => saveSettings({ pagePosition: e.target.value }) },
            h("option", { value: "top-left" }, t("topLeft", lang)),
            h("option", { value: "top-right" }, t("topRight", lang)),
            h("option", { value: "bottom-left" }, t("bottomLeft", lang)),
            h("option", { value: "bottom-right" }, t("bottomRight", lang))
          )
        ),
        h("div", { style: rowStyle },
          h("span", null, t("coverPos", lang)),
          h("select", { style: selectStyle, value: cfg.coverPosition, onChange: e => saveSettings({ coverPosition: e.target.value }) },
            h("option", { value: "top-left" }, t("topLeft", lang)),
            h("option", { value: "top-right" }, t("topRight", lang)),
            h("option", { value: "bottom-left" }, t("bottomLeft", lang)),
            h("option", { value: "bottom-right" }, t("bottomRight", lang))
          )
        )
      ),
      tab === "info" && h("div", { role: "tabpanel", style: { display: "flex", flexDirection: "column", gap: "12px" } },
        cfg.trophyUnlocked
          ? h("div", { style: { padding: "10px 12px", borderRadius: "6px", background: "rgba(16,185,129,0.14)", border: "1px solid rgba(16,185,129,0.35)", color: "#b4e9bd", fontSize: "13px", fontWeight: 600 } }, "✓ ", t("promoOk", lang))
          : h("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
            h("input", {
              type: "text",
              placeholder: t("promoCode", lang),
              value: promoInput,
              onChange: e => setPromoInput(e.target.value),
              style: { ...selectStyle, flex: 1 },
            }),
            h("button", {
              type: "button",
              style: btnStyle,
              onClick: async () => {
                const code = promoInput.trim();
                if (!/^[A-Za-z0-9_-]{32}$/.test(code)) { setStatusMsg(t("promoFail", lang)); return; }
                const claim = cfg.promoClaim || (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : String(Date.now()).padEnd(32, "0").slice(0, 32));
                try {
                  const resp = await fetch("https://decky-promo.hungryrabbitjam.workers.dev/redeem", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ code, claim }),
                  });
                  const data = await resp.json();
                  if (resp.ok && data?.activated) {
                    saveSettings({ trophyUnlocked: true, promoClaim: claim, targetLanguage: "ru" });
                    setPromoInput("");
                    setStatusMsg(t("promoOk", lang));
                  } else {
                    setStatusMsg(t("promoFail", lang));
                  }
                } catch {
                  setStatusMsg(t("promoFail", lang));
                }
              },
            }, t("activate", lang))
          ),
        statusMsg && h("div", { style: { color: "#93c5fd", fontSize: "13px" } }, statusMsg),
        h("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px", paddingTop: "4px" } },
          h("button", { type: "button", style: { ...btnStyle, background: "#2a475e" }, onClick: () => openUrl("https://ko-fi.com/yataktyni/tip") }, t("supportKofi", lang)),
          h("button", { type: "button", style: { ...btnStyle, background: "#2a475e" }, onClick: () => openUrl("https://nowpayments.io/donation/yataktyni") }, t("supportCrypto", lang)),
          h("button", { type: "button", style: { ...btnStyle, background: "#2a475e" }, onClick: () => openUrl("https://github.com/yataktyni/steam-localization-badge") }, t("sourceCode", lang)),
          activeTarget.ukCommunity && h("button", { type: "button", style: { ...btnStyle, background: "#2a475e" }, onClick: () => openUrl("https://lbklauncher.com/") }, t("lbkSite", lang)),
          activeTarget.ukCommunity && h("button", { type: "button", style: { ...btnStyle, background: "#2a475e" }, onClick: () => openUrl("https://kuli.com.ua/") }, t("kuliSite", lang)),
          h("button", { type: "button", style: { ...btnStyle, background: "#2a475e" }, onClick: () => openUrl("https://prystanok.com.ua/") }, "Ігровий пристанок · API")
        )
      )
    );
  }

  return {
    default: async function () {
      await Promise.all([syncSharedSettings(), loadLbkData(false), loadFlagIcons()]);
      try {
        const appsApi = window.SteamClient?.Apps;
        const onWorkshopChange = () => {
          lbkLoadedAt = 0;
          void loadLbkData(true).then(() => rescanAllWindows());
        };
        appsApi?.RegisterForWorkshopItemInstalled?.(onWorkshopChange);
        appsApi?.RegisterForWorkshopChanges?.(onWorkshopChange);
      } catch {}
      window.Millennium?.AddWindowCreateHook?.(ctx => {
        if (!ctx?.m_strName?.startsWith("SP ")) return;
        setTimeout(() => {
          const doc = ctx.m_popup?.document;
          if (doc) ensureDocObserved(doc);
        }, 150);
      });
      rescanAllWindows();
      setInterval(rescanAllWindows, 2000);

      const React = window.SP_REACT;
      const iconFlag = renderReactFlag(React, resolveTargetLang(settings).flagAsset, 18, 13);
      return {
        title: "Localization Badge",
        icon: React ? (iconFlag || React.createElement("span", { style: { fontSize: "14px", fontWeight: 700 } }, "UA")) : null,
        content: React ? React.createElement(SettingsPanel) : null,
      };
    },
  };
};

(async () => {
  const mod = PluginEntryPointMain();
  Object.assign(window.PLUGIN_LIST[pluginName], { ...mod, __millennium_internal_plugin_name_do_not_use_or_change__: pluginName });
  const panel = await mod.default();
  if (panel && panel.title !== undefined && panel.icon !== undefined && panel.content !== undefined) {
    window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS[pluginName] = panel;
  }
  MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName });
})();
