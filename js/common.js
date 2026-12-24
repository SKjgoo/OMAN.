window.GOOGLE_LOGIN = false; // غيّرها إلى true بعد تفعيل Google في Supabase
/* رابط استعادة كلمة المرور يوصل لأي صفحة → حسابي */
if (/type=recovery/.test(location.hash) && !/account\.html/.test(location.pathname)) location.replace('account.html' + location.hash);
/* ============================================================
   دوال مشتركة بين كل الصفحات: الترويسة والتذييل والبطاقات
   يجب تحميله بعد data.js
   ============================================================ */
const NAV = [
  { href: 'index.html',        label: 'الرئيسية',        key: 'home',    icon: '' },
  { href: 'history.html',      label: 'عُمان عبر الزمان', key: 'history', icon: '' },
  { href: 'governorates.html', label: 'المحافظات',       key: 'gov',     icon: '' },
  { href: 'destinations.html', label: 'الوجهات',         key: 'dest',    icon: '' },
  { href: 'map.html',          label: 'الخريطة',         key: 'map',     icon: '' },
  { href: 'community.html',    label: 'صور المجتمع',     key: 'community', icon: '' },
  { href: 'account.html',      label: 'حسابي',           key: 'account', icon: '' },
  { href: 'trip.html',         label: 'الرحلة',          key: 'trip',    icon: '' },
  { href: 'crafts.html',       label: 'الحرف والأسواق',  key: 'crafts',  icon: '' },
  { href: 'adventure.html',    label: 'المغامرة',        key: 'adv',     icon: '' },
  { href: 'eco.html',          label: 'البيئة والتخييم', key: 'eco',     icon: '' },
  { href: 'safety.html',       label: 'الأمان والطقس',   key: 'safety',  icon: '' },
  { href: 'vr.html',           label: 'جولات VR 360°',   key: 'vr',      icon: '' },
  { href: 'plan.html',         label: 'خطّط رحلتك',      key: 'plan',    icon: '' },
  { href: 'ferry.html',        label: 'عبارات مصيرة',    key: 'ferry', icon: '' },
  { href: 'offline.html',      label: 'خرائط بدون نت',   key: 'offline', icon: '' },
  { href: 'fun.html',          label: 'ترفيه عائلي',     key: 'fun', icon: '' },
  { href: 'access.html',       label: 'أماكن ميسّرة الوصول', key: 'access', icon: '' },
  { href: 'hospitals.html',    label: 'المستشفيات',      key: 'hospitals', icon: '' },
  { href: 'partners.html',     label: 'رحلات وسيارات ومرشدون', key: 'partners', icon: '' },
  { href: 'about.html',        label: 'عن الموقع',        key: 'about',   icon: '' },
  { href: 'settings.html',     label: 'الإعدادات',        key: 'settings', icon: '' },
  { href: 'plus.html',         label: 'عُمان بلس',       key: 'plus',    icon: '' },
  { href: 'planner.html',      label: 'منسّق الرحلة',    key: 'planner', icon: '' },
  { href: 'programs.html',     label: 'برامج الرحلات',   key: 'programs', icon: '' },
  { href: '#support', label: 'خدمة العملاء', key: 'support', icon: '' },
  { href: 'sos.html',          label: 'موقعي والطوارئ',  key: 'sos',     icon: '' }
];


/* ترتيب القائمة الجانبية في مجموعات */
const RAIL_GROUPS = [
  [null, ['home']],
  ['اكتشف عُمان', ['history', 'dest', 'map', 'offline']],
  ['تجارب ومغامرات', ['community', 'adv', 'eco', 'fun', 'crafts']],
  ['خطط رحلتك', ['plan', 'planner', 'ferry', 'programs', 'partners', 'vr']],
  ['خدماتك', ['safety', 'hospitals', 'access', '#fx', 'support']],
  ['-', ['plus', 'settings', 'about', 'account']],
  [null, ['sos']]
];
const RAIL_LABELS = { dest: 'الوجهات السياحية', map: 'الخريطة التفاعلية', plan: 'مخطط الرحلات', adv: 'المغامرات', sos: 'الطوارئ SOS' };
function railHTML(page) {
  const link = (n) => `<a href="${n.href}"${n.ext ? ' target="_blank" rel="noopener"' : ''} class="rail-link${n.key === 'sos' ? ' rail-sos' : ''} ${n.key === page ? 'active' : ''}" ${n.key === page ? 'aria-current="page"' : ''}><span class="ri">${n.icon}</span><span>${RAIL_LABELS[n.key] || n.label}</span></a>`;
  return RAIL_GROUPS.map(([h, keys]) =>
    (h === '-' ? '<div class="rail-sep"></div>' : h ? `<div class="rail-h">${h}</div>` : '') +
    keys.map(k => k === '#fx' ? '<span id="fx-slot"></span>' : link(NAV.find(n => n.key === k))).join('')
  ).join('');
}

/* ---------- الترجمة إلى عدة لغات (Google Translate عبر translate.goog، تحتاج إنترنت) ---------- */
/* [رمز قوقل، الاسم بلغته، رمز النطق للمرشد الصوتي] */
const LANGS = [
  ['ar', 'العربية', 'ar-SA'], ['en', 'English', 'en-US'], ['hi', 'हिन्दी', 'hi-IN'], ['ur', 'اردو', 'ur-PK'],
  ['de', 'Deutsch', 'de-DE'], ['fr', 'Français', 'fr-FR'], ['zh-CN', '中文', 'zh-CN'], ['ru', 'Русский', 'ru-RU'],
  ['es', 'Español', 'es-ES'], ['tr', 'Türkçe', 'tr-TR'], ['fa', 'فارسی', 'fa-IR'], ['it', 'Italiano', 'it-IT'],
  ['ja', '日本語', 'ja-JP'], ['ko', '한국어', 'ko-KR'], ['id', 'Indonesia', 'id-ID'], ['bn', 'বাংলা', 'bn-BD'], ['ml', 'മലയാളം', 'ml-IN']
];
/* لغات بترجمة مدمجة (بدون قوقل): ملف js/i18n-<لغة>.js */
const PACKS = ['en', 'de', 'fr', 'hi', 'ru', 'ur', 'zh-CN', 'es', 'it', 'tr', 'id', 'ja', 'ko', 'bn', 'ml', 'fa'];
const isPack = (c) => PACKS.includes(c);
const TG = '.translate.goog';
const onProxy = () => location.hostname.endsWith(TG);
const langKnown = (c) => LANGS.some(l => l[0] === c);
function origHost() { // skjgoo-github-io.translate.goog  ->  skjgoo.github.io
  return location.hostname.slice(0, -TG.length).replace(/--/g, '\u0000').replace(/-/g, '.').replace(/\u0000/g, '-');
}
function getLang() {
  if (onProxy()) {
    const c = new URLSearchParams(location.search).get('_x_tr_tl');
    if (langKnown(c)) { try { sessionStorage.setItem('trl', c); } catch (e) { /* */ } return c; }
    try { const k = sessionStorage.getItem('trl'); if (langKnown(k)) return k; } catch (e) { /* */ }
    return 'en';
  }
  if (/^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) {
    try { const q = new URLSearchParams(location.search).get('lang'); if (isPack(q)) localStorage.setItem('lang', q); const k = localStorage.getItem('lang'); if (isPack(k)) return k; localStorage.removeItem('lang'); } catch (e) { /* */ }   // الإنجليزية مدمجة؛ باقي اللغات عبر translate.goog
    return 'ar';
  }
  try { const k = localStorage.getItem('lang'); return langKnown(k) ? k : 'ar'; }
  catch (e) { const m = /googtrans=\/ar\/([\w-]+)/.exec(document.cookie); return m && langKnown(m[1]) ? m[1] : 'ar'; }
}
const speechLang = () => (LANGS.find(l => l[0] === getLang()) || LANGS[0])[2];
function proxyUrl(l, href) {
  const h = location.hostname.replace(/-/g, '--').replace(/\./g, '-') + TG;
  const u = new URL(href || location.href);
  u.searchParams.set('_x_tr_sl', 'ar'); u.searchParams.set('_x_tr_tl', l); u.searchParams.set('_x_tr_hl', l);
  return 'https://' + h + u.pathname + u.search + u.hash;
}
function setLang(l) {
  if (!langKnown(l)) return;
  const web = /^https?:$/.test(location.protocol);
  if (onProxy()) {
    if (l === 'ar' || isPack(l)) {        // العربية أو لغة مدمجة: افتح الموقع الأصلي
      const u = new URL(location.href);
      if (l !== 'ar') u.searchParams.set('lang', l);
      ['_x_tr_sl', '_x_tr_tl', '_x_tr_hl', '_x_tr_pto', '_x_tr_hist'].forEach(k => u.searchParams.delete(k));
      try { sessionStorage.removeItem('trl'); } catch (e) { /* */ }
      location.href = 'https://' + origHost() + u.pathname + u.search + u.hash;
    } else {                               // تغيير لغة الترجمة
      const u = new URL(location.href); u.searchParams.set('_x_tr_tl', l); u.searchParams.set('_x_tr_hl', l);
      try { sessionStorage.setItem('trl', l); } catch (e) { /* */ }
      location.href = u.href;
    }
    return;
  }
  if (isPack(l) || l === 'ar') {          // مدمجة: بدون قوقل
    try { l !== 'ar' ? localStorage.setItem('lang', l) : localStorage.removeItem('lang'); } catch (e) { /* */ }
    const c = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'; document.cookie = c;
    location.reload(); return;
  }
  if (l !== 'ar' && web && !/^(localhost|127\.)/.test(location.hostname)) {
    location.href = proxyUrl(l); return;   // أوثق طريقة على جوال سفاري
  }
  try { localStorage.setItem('lang', l); } catch (e) { /* التخزين غير متاح */ }
  const past = '; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  if (l !== 'ar') {
    document.cookie = 'googtrans=/ar/' + l + '; path=/';
    try { document.cookie = 'googtrans=/ar/' + l + '; path=/; domain=' + location.hostname; } catch (e) {}
  } else {
    document.cookie = 'googtrans=' + past;
    try { document.cookie = 'googtrans=' + past + '; domain=' + location.hostname; } catch (e) {}
  }
  location.reload();
}
/* على نسخة الترجمة: أبقِ اللغة عند الانتقال بين الصفحات */
if (onProxy()) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank') return;
    let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (x) { return; }
    if (u.hostname !== location.hostname || u.searchParams.has('_x_tr_tl')) return;
    u.searchParams.set('_x_tr_sl', 'ar'); u.searchParams.set('_x_tr_tl', getLang()); u.searchParams.set('_x_tr_hl', getLang());
    a.href = u.href;
  }, true);
}
(function(){var s=document.createElement('script');s.src='js/emergency.js?v=186';s.defer=true;document.head.appendChild(s);})();
if (isPack(getLang()) && !onProxy()) {
  document.write('<script src="js/i18n-' + getLang() + '.js?v=186"><\/script><script src="js/i18n-menu.js?v=186"><\/script><script src="js/i18n.js?v=186"><\/script>');
}
if (getLang() !== 'ar') {
  document.documentElement.lang = getLang();
  // اتجاه الصفحة يتبع اللغة: يسار-يمين للإنجليزية وغيرها، ويبقى يمين-يسار للأوردو والفارسية
  document.documentElement.dir = ['ur', 'fa', 'ar'].includes(getLang()) ? 'rtl' : 'ltr';
  document.documentElement.classList.add('is-en');
}
function loadTranslator() {
  if (getLang() === 'ar' || onProxy() || (isPack(getLang()) && window.I18N_DICT)) return;
  const box = document.createElement('div');
  box.id = 'google_translate_element'; box.style.display = 'none';
  document.body.appendChild(box);
  window.googleTranslateElementInit = () => {
    new google.translate.TranslateElement({ pageLanguage: 'ar', includedLanguages: LANGS.map(l => l[0]).join(','), autoDisplay: false }, 'google_translate_element');
  };
  const s = document.createElement('script');
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  s.async = true; document.head.appendChild(s);
}

/* ---------- الوضع الداكن / الفاتح ---------- */
function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('theme', t); } catch (e) { /* التخزين غير متاح */ }
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t === 'dark' ? '#0a1210' : '#f1f4f1');
  document.querySelectorAll('.theme-switch button').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
}

/* ---------- أدوات صغيرة ---------- */
const qs = (name) => new URLSearchParams(location.search).get(name);
const govById  = (id) => GOVERNORATES.find(g => g.id === id);
const destById = (id) => DESTINATIONS.find(d => d.id === id);
const destsOfGov = (id) => DESTINATIONS.filter(d => d.gov === id);
const vrImage = (d) => `images/360/${d.id}.jpg`;
const mapsLink = (d) => `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;
const dirLink  = (d) => `https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}`;

function distKm(a, b) {
  const R = 6371, rad = (x) => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const BRAND_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l6 12 13-2-5 12 11 8-12 6 1 14-12-7-12 7 1-14L2 32l11-8-5-12 13 2z" fill="none" stroke="#e3b95a" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="25" r="5" fill="#e3b95a"/></svg>`;

/* زخارف عُمانية متحركة في الواجهة + ظهور تدريجي للعناصر */
function omaniDecor() {
  const hero = document.querySelector('.hero');
  if (hero && !hero.querySelector('.hero-deco')) {
    const d = document.createElement('div');
    d.className = 'hero-deco'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `
      <svg class="bigstar" viewBox="0 0 200 200"><g fill="none" stroke="#d9b25a" stroke-width="1.4"><path d="M100 6l17 38 41-9-9 41 36 22-36 22 9 41-41-9-17 38-17-38-41 9 9-41-36-22 36-22-9-41 41 9z"/><circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="58" stroke-dasharray="3 6"/></g></svg>
      <svg class="mab" viewBox="0 0 120 150"><g class="smoke"><path d="M60 46c-14-10 10-18-2-30"/><path d="M52 46c-12-8 8-16-2-26"/><path d="M68 46c-12-8 8-16-2-26"/></g>
        <path d="M30 70a30 26 0 0 1 60 0z" fill="#d9b25a"/><path d="M26 70h68l-6 18H32z" fill="#b8892b"/><circle cx="60" cy="48" r="4" fill="#d9b25a"/>
        <path d="M54 88h12l4 34H50z" fill="#c9a24b"/><path d="M34 128h52l6 16H28z" fill="#d9b25a"/><path d="M38 76h44" stroke="#7a5a18" stroke-width="2"/></svg>`;
    hero.insertBefore(d, hero.firstChild);
  }
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  const SEL = '.card,.gov-card,.item-card,.stat,.lm,.panel,.cat-tile,.section-head,.contact-card,.how,.era,.vr-item';
  const scan = () => {
    let i = 0;
    document.querySelectorAll(SEL).forEach(el => {
      if (el.dataset.rv) return;
      el.dataset.rv = '1';
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) return;
      el.classList.add('rv'); el.style.setProperty('--d', (i++ % 6) * 70 + 'ms'); io.observe(el);
    });
  };
  scan();
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 80); }).observe(document.body, { childList: true, subtree: true });
}

/* ---------- بطاقة وجهة ---------- */
function destCard(d) {
  const c = CATEGORIES[d.cat], g = govById(d.gov);
  return `
  <a class="card" href="destination.html?id=${d.id}">
    <div class="cover cat-${d.cat}" data-img="images/${d.id}.jpg">
      <span class="cover-icon">${c.icon}</span>
      <span class="badge">${c.label}</span>
      ${d.vr ? '<span class="vr-chip">VR 360°</span>' : ''}
    </div>
    <div class="card-body">
      <h3>${d.name}</h3>
      <p class="loc">محافظة ${g.name} <span class="dc-rate" data-rate="${d.id}"></span></p>
      <p>${d.summary}</p>
    </div>
  </a>`;
}

/* تحميل الصور الاختيارية: إن وُجد الملف يظهر وإلا يبقى التدرج اللوني */
function loadPhotos(root) {
  (root || document).querySelectorAll('[data-img]').forEach((n) => {
    if (n.dataset.done) return;
    n.dataset.done = '1';
    const im = new Image();
    im.onload = () => {
      n.style.setProperty('--img', `url('${new URL(n.dataset.img, location.href).href}')`);
      n.classList.add('has-img');
    };
    im.src = n.dataset.img;
  });
}

/* ---------- الشريط الجانبي (يمين الصفحة) والتذييل ---------- */
function buildChrome() {
  const page = document.body.dataset.page;
  document.body.classList.add('has-rail');
  const header = document.getElementById('site-header');
  if (header) {
    const brand = `
      <a class="brand" href="index.html" aria-label="اكتشف عُمان">
        <span class="brand-mark"><img src="images/logo-mark.png" alt="" width="42" height="42"></span>
        <span>اكتشف <b>عُمان</b></span>
      </a>`;
    header.innerHTML = `
    <div class="topbar">
      <button class="menu-btn" type="button" aria-label="القائمة" aria-expanded="false" aria-controls="rail">☰</button>
      ${brand}
    </div>
    <div class="rail-backdrop"></div>
    <aside class="rail" id="rail" aria-label="القائمة الرئيسية">
      ${brand}
      <nav class="rail-nav">${railHTML(page)}</nav>
      <div class="rail-spacer"></div>
      <div class="rail-sep"></div>
      <div class="theme-switch" role="group" aria-label="مظهر الموقع">
        <button type="button" data-theme="light">فاتح</button>
        <button type="button" data-theme="dark">داكن</button>
      </div>
      <label class="lang-pick notranslate" translate="no"><span aria-hidden="true">🌐</span>
        <select id="lang-sel" aria-label="Language / اللغة">${LANGS.map(l => `<option value="${l[0]}" ${l[0] === getLang() ? 'selected' : ''}>${l[1]}</option>`).join('')}</select>
      </label>
    </aside>`;
    const btn = header.querySelector('.menu-btn');
    const rail = header.querySelector('.rail');
    const back = header.querySelector('.rail-backdrop');
    const toggle = (open) => {
      rail.classList.toggle('open', open);
      back.classList.toggle('show', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '✕' : '☰';
    };
    btn.addEventListener('click', () => toggle(!rail.classList.contains('open')));
    back.addEventListener('click', () => toggle(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
    rail.querySelectorAll('.theme-switch button').forEach(b =>
      b.addEventListener('click', () => setTheme(b.dataset.theme)));
    setTheme(getTheme());
    const ls = header.querySelector('#lang-sel');
    if (ls) ls.addEventListener('change', () => setLang(ls.value));
  }
  /* ---------- شريط التنقل السفلي (الجوال) ---------- */
  if (page !== 'chat' && !document.querySelector('.bnav')) {
    const S = (p) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
    const items = [
      ['index.html', 'home', 'الرئيسية', S('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>')],
      ['destinations.html', 'dest', 'الوجهات', S('<path d="M12 21s-7-6.200-7-11.500a7 7 0 0114 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>')],
      ['map.html', 'map', 'الخريطة', S('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>')],
      ['programs.html', 'programs', 'رحلاتي', S('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>')],
      ['account.html', 'account', 'حسابي', S('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.500-6 8-6s7 2 8 6"/>')]
    ];
    const nav = document.createElement('nav');
    nav.className = 'bnav';
    nav.setAttribute('aria-label', 'التنقل السفلي');
    nav.innerHTML = items.map(i => `<a href="${i[0]}" class="${i[1] === page ? 'on' : ''}" ${i[1] === page ? 'aria-current="page"' : ''}>${i[3]}<span>${i[2]}</span></a>`).join('');
    document.body.appendChild(nav);
    document.body.classList.add('has-bnav');
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="foot-grid">
          <div>
            <h4>اكتشف عُمان</h4>
            <p>دليلك لعُمان عبر الزمان ولمحافظات السلطنة الإحدى عشرة: وجهات وخرائط ومخطّط رحلات وجولات افتراضية بتقنية 360°.</p>
          </div>
          <div>
            <h4>روابط سريعة</h4>
            <ul>${NAV.map(n => `<li><a href="${n.href}"${n.ext ? ' target="_blank" rel="noopener"' : ''}>${n.label}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h4>للطوارئ</h4>
            <p>الرقم الموحّد للطوارئ في السلطنة: <b dir="ltr">9999</b></p>
          </div>
        </div>
        <div class="foot-bottom"><span class="notranslate" translate="no" dir="ltr" style="display:block;margin-bottom:6px;opacity:.8;font-size:.85em">Other languages: Safari ▸ aA ▸ Translate Website · Chrome ▸ ⋮ ▸ Translate</span><a href="about.html">عن المشروع</a> · © ${new Date().getFullYear()} اكتشف عُمان — خرائط © مساهمو OpenStreetMap</div>
      </div>
    </footer>`;
  }
}


/* ---------- الشريط المتحرك (الصفحة الرئيسية فقط) ---------- */
function buildTicker() {
  if (document.body.dataset.page !== 'home' || typeof SITE_CONFIG === 'undefined') return;
  const cfg = SITE_CONFIG.ticker;
  if (!cfg.enabled) return;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bar = document.createElement('div');
  bar.className = 'ticker';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'شريط الإعلانات');
  document.body.insertBefore(bar, document.body.firstChild);
  const text = cfg.messages.map(m => `<span class="tk-item">${esc(m)}</span>`).join('<span class="tk-sep" aria-hidden="true">◆</span>');
  const b = cfg.button && cfg.button.label ? `<a class="btn small tk-btn tk-btn2" href="${esc(cfg.button.href || '#')}">${esc(cfg.button.label)}</a>` : '';
  bar.innerHTML = `
    <button class="btn small tk-btn tk-up" type="button" id="tk-upload">ارفع صورك</button>
    <div class="tk-view"><div class="tk-move">${text}</div></div>
    ${b}`;
  bar.querySelector('.tk-move').style.animationDuration = Math.max(22, Math.round(cfg.messages.join('').length * 0.28 + 14)) + 's';
  buildUploader(esc);
}

/* ---------- رفع الصور وإرسالها ---------- */
function buildUploader(esc) {
  const U = (SITE_CONFIG.upload || {});
  const dlg = document.createElement('dialog');
  dlg.className = 'up-dlg';
  dlg.innerHTML = `
    <form method="dialog" class="up-form" id="up-form">
      <h3>شارك صورك واحصل على فرصة للهدايا</h3>
      ${U.rules ? `<p class="muted">${esc(U.rules)}</p>` : ''}
      <label class="up-pick">اختر الصور (حتى ${U.max || 10})
        <input type="file" id="up-files" accept="image/*" multiple>
      </label>
      <div class="up-prev" id="up-prev"></div>
      <label>اسمك<input id="up-name" autocomplete="name"></label>
      <label>حساب إنستغرام (اختياري)<input id="up-contact" dir="ltr" placeholder="@username" autocapitalize="none" autocorrect="off"></label>
      <label>أين التُقطت الصور؟<input id="up-place"></label>
      <p class="up-msg" id="up-msg" aria-live="polite"></p>
      <div class="btn-row">
        <button class="btn" type="button" id="up-send">إرسال</button>
        <button class="btn light" type="button" id="up-close">إغلاق</button>
      </div>
    </form>`;
  document.body.appendChild(dlg);
  const $ = (id) => dlg.querySelector('#' + id);
  let files = [];
  const max = U.max || 10;
  const msg = (t, ok) => { $('up-msg').textContent = t; $('up-msg').className = 'up-msg' + (ok ? ' ok' : ''); };
  /* الزر يفتح صفحة صور المجتمع (الرفع بحساب) */
  document.getElementById('tk-upload').addEventListener('click', () => { location.href = 'community.html'; });
  $('up-close').addEventListener('click', () => dlg.close());
  let detected = null;
  $('up-files').addEventListener('change', async (e) => {
    files = [...e.target.files].filter(f => f.type.startsWith('image/')).slice(0, max);
    $('up-prev').innerHTML = '';
    files.forEach(f => { const im = new Image(); im.src = URL.createObjectURL(f); im.alt = ''; $('up-prev').appendChild(im); });
    detected = null;
    msg(files.length ? `تم اختيار ${files.length} صورة` : '', true);
    /* تحليل الصور: قراءة GPS وتحديد أقرب وجهة تلقائيًا */
    if (window.readPhotoGps) {
      for (const f of files) {
        const g = await window.readPhotoGps(f);
        const hit = g && window.nearestDestination(g, 25);
        if (hit) { detected = { id: hit.dest.id, name: hit.dest.name, g }; break; }
      }
      if (detected) { if (!$('up-place').value) $('up-place').value = detected.name; msg(`تعرّفنا على المكان من الصورة: ${detected.name}`, true); }
      else if (files.length) msg(`تم اختيار ${files.length} صورة. اكتب اسم المكان إن لم يُحدَّد تلقائيًا.`, true);
    }
  });
  const textOf = () => {
    const name = $('up-name').value.trim(), contact = $('up-contact').value.trim(), place = $('up-place').value.trim();
    return `صور من اكتشف عُمان\nالاسم: ${name}\nإنستغرام: ${contact}\nالمكان: ${place}` +
      (detected ? `\nالوجهة المكتشفة من GPS: ${detected.name} (${detected.id})\nالإحداثيات: ${detected.g.lat.toFixed(5)}, ${detected.g.lng.toFixed(5)}` : '') +
      `\nعدد الصور: ${files.length}`;
  };
  /* ضغط الصورة قبل الإرسال حتى لا يتجاوز المجموع حد البريد (10 ميجا) */
  async function shrink(f) {
    try {
      const bm = await createImageBitmap(f);
      const k = Math.min(1, 1600 / Math.max(bm.width, bm.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
      return blob ? new File([blob], (f.name || 'photo').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f;
    } catch (e) { return f; }
  }
  $('up-send').addEventListener('click', async () => {
    if (!files.length) { msg('اختر صورة واحدة على الأقل.'); return; }
    if (!U.email) { msg('الإرسال غير مفعّل بعد. حاول لاحقًا.'); return; }
    const btn = $('up-send'); btn.disabled = true;
    try {
      msg('جارٍ تجهيز الصور…', true);
      const small = await Promise.all(files.map(shrink));
      const fd = new FormData();
      fd.append('_subject', 'صور جديدة من اكتشف عُمان');
      fd.append('_captcha', 'false');
      fd.append('_template', 'box');
      fd.append('الاسم', $('up-name').value.trim());
      fd.append('إنستغرام', $('up-contact').value.trim());
      fd.append('المكان', $('up-place').value.trim());
      fd.append('تفاصيل', textOf());
      small.forEach((f, i) => fd.append('attachment', f, 'photo' + (i + 1) + '.jpg'));
      msg('جارٍ الإرسال…', true);
      await fetch('https://formsubmit.co/' + encodeURIComponent(U.email), { method: 'POST', body: fd, mode: 'no-cors' });
      msg('وصلتنا صورك، شكرًا لك!', true);
    } catch (e) {
      msg('تعذّر الإرسال. تأكد من الاتصال وحاول مرة ثانية.');
    }
    btn.disabled = false;
  });
}

/* زر خدمة العملاء العائم: يفتح الرابط في تبويب جديد */
const SUPPORT_URL = '#support';
const SUPPORT_WA = '96895969193', SUPPORT_IG = '_6wcy';
/* صفحة خدمة العملاء داخل نفس الصفحة (طبقة منزلقة) بدل الانتقال لموقع آخر */
function openSupport() {
  if (document.getElementById('sup-ov')) return;
  const ov = document.createElement('div');
  ov.id = 'sup-ov'; ov.className = 'sup-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'خدمة العملاء');
  ov.innerHTML = `<div class="sup-pg">
    <button type="button" class="sup-x" aria-label="إغلاق">✕</button>
    <header class="sup-h"><h2>للمناقشات والاستفسارات</h2><p>اختر الطريقة اللي تريحك</p></header>
    <div class="sup-c">
      <a class="sup-card sup-wa" href="https://wa.me/${SUPPORT_WA}" target="_blank" rel="noopener"><span class="sup-ic"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.500A8 8 0 0 1 8.400 18.600L4 20l1.400-4.100A8 8 0 1 1 20 11.500z"/><path d="M9 8.800c.3 2.600 2.700 5 5.300 5.300l1.200-1.200-1.800-1-.9.700a4.200 4.200 0 0 1-1.900-1.900l.7-.9-1-1.800z" fill="currentColor" stroke="none"/></svg></span><span class="sup-t"><b>واتساب</b><bdi dir="ltr">+968 9596 9193</bdi></span><span class="sup-go">‹</span></a>
      <button type="button" class="sup-cp" data-cp="+96895969193" data-ok="تم نسخ الرقم ✓">نسخ الرقم</button>
      <a class="sup-card sup-ig" href="https://instagram.com/${SUPPORT_IG}" target="_blank" rel="noopener"><span class="sup-ic"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.500" cy="6.500" r="1" fill="currentColor" stroke="none"/></svg></span><span class="sup-t"><b>إنستغرام</b><bdi dir="ltr">@${SUPPORT_IG}</bdi></span><span class="sup-go">‹</span></a>
      <button type="button" class="sup-cp" data-cp="@${SUPPORT_IG}" data-ok="تم نسخ اليوزر ✓">نسخ اليوزر</button>
    </div></div>`;
  document.body.appendChild(ov);
  document.documentElement.classList.add('sup-open');
  const close = () => { ov.remove(); document.documentElement.classList.remove('sup-open'); document.removeEventListener('keydown', esc); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc);
  ov.querySelector('.sup-x').onclick = close;
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  ov.querySelectorAll('.sup-cp').forEach(b => b.onclick = () => {
    const t = b.dataset.cp, done = () => { const o = b.textContent; b.textContent = b.dataset.ok; setTimeout(() => { b.textContent = o; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
  });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href="#support"]');
  if (!a) return;
  e.preventDefault();
  openSupport();
});
function buildSupport() {
  /* الزر العائم صار «اسأل المساعد»، وخدمة العملاء انتقلت للقائمة */
  if (document.querySelector('.support-fab')) return;
  if (document.body && document.body.dataset.page === 'chat') return;
  const a = document.createElement('a');
  a.className = 'support-fab ask-fab';
  a.href = 'chat.html';
  a.setAttribute('aria-label', 'اسأل المساعد'); a.title = 'اسأل المساعد';
  a.innerHTML = '<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true"><path d="M8 10h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H20l-9 7v-7H8a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" fill="#fff"/><circle cx="16" cy="23" r="2.6" fill="#0f6a41"/><circle cx="24" cy="23" r="2.6" fill="#0f6a41"/><circle cx="32" cy="23" r="2.6" fill="#0f6a41"/></svg>';
  document.body.appendChild(a);
}

/* يعمل دون إنترنت بعد أول زيارة (PWA) */
function registerSW() {
  if (!('serviceWorker' in navigator) || onProxy() || !/^https:$/.test(location.protocol)) return;
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; document.dispatchEvent(new Event('installready')); });

document.addEventListener('DOMContentLoaded', () => {
  registerSW();
  buildChrome();
  buildSupport();
  loadTranslator();
  buildTicker();
  omaniDecor();
  { let pt; new MutationObserver(() => { clearTimeout(pt); pt = setTimeout(() => loadPhotos(), 60); }).observe(document.body, { childList: true, subtree: true }); }
  loadPhotos();
});


/* ---------- متوسط تقييم الوجهات (review_summary) ---------- */
(function () {
  const U = 'https://wwtxsbvnnizuwdyrqzkf.supabase.co/rest/v1/rpc/review_summary', K = 'sb_publishable_LT2tqeb-ZJyMk7vRqLv85A_g3MjSvex';
  window.RATINGS = {};
  window.RATINGS_READY = (async () => {
    try {
      let cached = null;
      try { cached = JSON.parse(sessionStorage.getItem('rt_cache') || 'null'); } catch (e) { /* */ }
      let rows;
      if (cached && Date.now() - cached.t < 10 * 60 * 1000) rows = cached.d;
      else {
        const r = await fetch(U, { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: '{}' });
        if (!r.ok) return;
        rows = await r.json();
        try { sessionStorage.setItem('rt_cache', JSON.stringify({ t: Date.now(), d: rows })); } catch (e) { /* */ }
      }
      (rows || []).forEach(x => { window.RATINGS[x.dest_id] = { avg: Number(x.avg_stars), n: Number(x.n) }; });
    } catch (e) { /* بدون تقييمات */ }
  })();
  function fill() {
    document.querySelectorAll('.dc-rate:not([data-f])').forEach(el => {
      const r = window.RATINGS[el.dataset.rate]; if (!r) return;
      el.dataset.f = '1'; el.textContent = '★ ' + r.avg.toFixed(1) + ' (' + r.n + ')';
    });
  }
  window.fillRatings = fill;
  window.RATINGS_READY.then(fill);
  document.addEventListener('DOMContentLoaded', () => { let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(fill, 80); }).observe(document.body, { childList: true, subtree: true }); });
})();
