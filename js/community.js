/* ===== صور المجتمع (Supabase: دخول + رفع + إعجاب + إبلاغ) ===== */
const SB_URL = 'https://wwtxsbvnnizuwdyrqzkf.supabase.co';
const SB_KEY = 'sb_publishable_LT2tqeb-ZJyMk7vRqLv85A_g3MjSvex';
const ADMIN_EMAIL = 'osidy2010@gmail.com';
const CM_CATS = { nature: 'الطبيعة', castles: 'القلاع والحصون', beaches: 'الشواطئ', wadis: 'الوديان', villages: 'القرى' };

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!window.supabase) { $('cm-msg').textContent = 'تعذّر تحميل الخدمة. تأكد من الاتصال بالإنترنت.'; return; }
  const sb = window.supabase.createClient(SB_URL, SB_KEY);
  let mode = 'grid', cmap = null, cLayer = null;
  let me = null, photos = [], liked = new Set(), cat = '', reported = new Set();
  const isAdmin = () => !!me && (me.email || '').toLowerCase() === ADMIN_EMAIL;
  const pub = (p) => `${SB_URL}/storage/v1/object/public/photos/${p}`;
  const nameOf = (u) => (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0] || 'زائر';
  const ago = (t) => { const d = (Date.now() - new Date(t)) / 864e5; return d < 1 ? 'اليوم' : d < 2 ? 'أمس' : d < 30 ? `قبل ${Math.floor(d)} يوم` : new Date(t).toLocaleDateString('ar'); };
  const open = (d) => (d.showModal ? d.showModal() : d.setAttribute('open', ''));
  const errAr = (e) => {
    const m = (e && e.message || '').toLowerCase();
    if (m.includes('not confirmed')) return 'أكّد إيميلك أولًا من الرسالة اللي وصلتك.';
    if (m.includes('invalid login')) return 'الإيميل أو كلمة المرور غير صحيحة.';
    if (m.includes('already registered') || m.includes('already been registered')) return 'هذا الإيميل مسجّل. سجّل الدخول.';
    if (m.includes('password')) return 'كلمة المرور قصيرة (6 أحرف على الأقل).';
    if (m.includes('email') && m.includes('confirm')) return 'تحتاج تأكيد الإيميل أولًا.';
    if (m.includes('rate') || m.includes('limit')) return 'محاولات كثيرة. انتظر قليلًا.';
    return 'حصل خطأ. حاول مرة ثانية.';
  };

  /* ---------- الحساب ---------- */
  function renderUser() {
    $('cm-user').innerHTML = me
      ? `<span>أهلًا ${esc(nameOf(me))}${isAdmin() ? ' (مشرف)' : ''}</span> <button type="button" class="cm-link" id="cm-out">تسجيل الخروج</button> • <a class="cm-link" href="account.html">حسابي</a>`
      : `<button type="button" class="cm-link" id="cm-in">تسجيل الدخول</button>`;
    const o = $('cm-out'); if (o) o.onclick = async () => { await sb.auth.signOut(); };
    const i = $('cm-in'); if (i) i.onclick = () => authDlg();
  }
  function authDlg(then) {
    const d = $('cm-auth'); let mode = 'in';
    const draw = () => {
      d.innerHTML = `<form class="up-form" id="au-f" method="dialog">
        <h3>${mode === 'in' ? 'تسجيل الدخول' : 'حساب جديد'}</h3>
        ${mode === 'up' ? '<label>الاسم الذي يظهر على صورك<input id="au-n" autocomplete="name" required></label>' : ''}
        <label>الإيميل<input id="au-e" type="email" dir="ltr" autocomplete="email" required></label>
        <label>كلمة المرور<input id="au-p" type="password" dir="ltr" minlength="6" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" required></label>
        <p class="up-msg" id="au-m" aria-live="polite"></p>
        <div class="btn-row"><button class="btn" type="submit">${mode === 'in' ? 'دخول' : 'إنشاء الحساب'}</button><button class="btn light" type="button" id="au-x">إغلاق</button></div>
        ${window.GOOGLE_LOGIN ? '<div class="g-or">أو</div><button class="btn light g-btn" type="button" id="au-g">الدخول بحساب قوقل</button>' : ''}
        ${mode === 'in' ? '<button class="cm-link" type="button" id="au-fg">نسيت كلمة المرور؟</button>' : ''}
        <button class="cm-link" type="button" id="au-s">${mode === 'in' ? 'ما عندك حساب؟ سجّل الآن' : 'عندك حساب؟ سجّل الدخول'}</button>
      </form>`;
      d.querySelector('#au-x').onclick = () => d.close();

      const gb = d.querySelector('#au-g'); if (gb) gb.onclick = async () => {
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname + location.search } });
        if (error) { d.querySelector('#au-m').textContent = 'تعذّر الدخول بقوقل.'; }
      };
      const fg = d.querySelector('#au-fg'); if (fg) fg.onclick = async () => {
        const em = d.querySelector('#au-e').value.trim(), mm = d.querySelector('#au-m');
        if (!em) { mm.textContent = 'اكتب إيميلك أولًا ثم اضغط «نسيت كلمة المرور».'; return; }
        mm.textContent = 'لحظة…';
        const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + '/account.html' });
        mm.textContent = error ? errAr(error) : 'أرسلنا رابط استعادة كلمة المرور إلى إيميلك.';
      };
      d.querySelector('#au-s').onclick = () => { mode = mode === 'in' ? 'up' : 'in'; draw(); };
      d.querySelector('#au-f').onsubmit = async (e) => {
        e.preventDefault();
        const m = d.querySelector('#au-m'); m.className = 'up-msg'; m.textContent = 'لحظة…';
        const email = d.querySelector('#au-e').value.trim(), password = d.querySelector('#au-p').value;
        const r = mode === 'in'
          ? await sb.auth.signInWithPassword({ email, password })
          : await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + "/account.html", data: { name: d.querySelector('#au-n').value.trim() } } });
        if (r.error) { m.textContent = errAr(r.error); return; }
        if (!r.data.session) { m.textContent = 'أرسلنا رابط تأكيد إلى إيميلك. افتحه ثم سجّل الدخول هنا.'; mode = 'in'; return; }
        d.close(); if (then) then();
      };
    };
    draw(); open(d);
  }

  /* ---------- التحميل ---------- */
  let plusIds = new Set();
  const badge = (p) => plusIds.has(p.user_id) ? ' <span class="cm-plus" role="img" aria-label="Plus" title="Oman Plus"><i></i></span>' : '';
  async function load() {
    $('cm-msg').textContent = 'جارٍ التحميل…';
    const { data, error } = await sb.from('photos').select('*, likes(count)').order('created_at', { ascending: false }).limit(300);
    if (error) { $('cm-msg').textContent = 'تعذّر تحميل الصور.'; return; }
    photos = (data || []).map(p => ({ ...p, n: (p.likes && p.likes[0] && p.likes[0].count) || 0 }));
    liked = new Set();
    try { const pr = await sb.rpc('plus_user_ids'); plusIds = new Set((pr.data || []).map(x => (typeof x === 'string' ? x : Object.values(x)[0]))); } catch (e) { plusIds = new Set(); }
    if (plusIds.size) {
      try {
        const have = new Set(photos.map(p => p.id));
        const r2 = await sb.from('photos').select('*, likes(count)').in('user_id', [...plusIds]).order('created_at', { ascending: false }).limit(150);
        (r2.data || []).forEach(p => { if (!have.has(p.id)) photos.push({ ...p, n: (p.likes && p.likes[0] && p.likes[0].count) || 0 }); });
      } catch (e) { /* */ }
    }
    if (me) {
      const r = await sb.from('likes').select('photo_id').eq('user_id', me.id);
      (r.data || []).forEach(x => liked.add(x.photo_id));
    }
    try { await SOCIAL.load(photos.map(p => p.user_id)); } catch (e) { /* */ }
    $('cm-msg').textContent = '';
    render();
  }
  const norm = (s) => (s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  function render() {
    const q = norm($('cm-q').value.trim());
    let list = photos.filter(p => (!cat || p.category === cat) && (!q || norm(p.place + ' ' + p.caption + ' ' + p.user_name).includes(q)));
    if ($('cm-sort').value === 'likes') list = list.slice().sort((a, b) => b.n - a.n);
    if (plusIds.size) list = list.filter(p => plusIds.has(p.user_id)).concat(list.filter(p => !plusIds.has(p.user_id)));
    $('cm-grid').innerHTML = list.map(p => `
      <button type="button" class="cm-card${p.hidden ? ' is-hidden' : ''}" data-id="${p.id}">
        <img loading="lazy" src="${pub(p.kind === 'video' ? (p.thumb || p.path) : p.path)}" alt="${esc(p.place)}">${p.kind === 'video' ? '<span class="cm-play" aria-hidden="true">▶</span>' : ''}
        <span class="cm-likes">${liked.has(p.id) ? '♥' : '♡'} ${p.n}</span>
        <span class="cm-cap"><b>${esc(p.place)}</b><small>${SOCIAL.av(p.user_id, p.user_name)}${esc(p.user_name)}${badge(p)}</small></span>
      </button>`).join('');
    if (mode === 'map') drawMap(list);
    if (!list.length) $('cm-msg').textContent = photos.length ? 'لا توجد نتائج.' : 'كن أول من يشارك صورة أو مقطعًا!';
    else $('cm-msg').textContent = '';
  }
  $('cm-cats').innerHTML = `<button class="chip on" data-c="">الكل</button>` + Object.entries(CM_CATS).map(([k, v]) => `<button class="chip" data-c="${k}">${v}</button>`).join('');
  $('cm-cats').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $('cm-cats').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); render(); };
  $('cm-q').addEventListener('input', render); $('cm-sort').addEventListener('change', render);
  $('cm-grid').onclick = (e) => { const c = e.target.closest('.cm-card'); if (c) view(c.dataset.id); };

  /* ---------- خريطة الصور ---------- */
  function setMode(m) {
    mode = m;
    $('cm-m-grid').classList.toggle('on', m === 'grid'); $('cm-m-map').classList.toggle('on', m === 'map');
    $('cm-map').hidden = m !== 'map'; $('cm-grid').hidden = m === 'map';
    if (m === 'map' && !cmap && window.L) {
      cmap = baseMap('cm-map', { scrollWheelZoom: true }); cmap.fitBounds(OMAN_BOUNDS); cLayer = L.layerGroup().addTo(cmap);
    }
    render();
    if (cmap) setTimeout(() => cmap.invalidateSize(), 80);
  }
  function drawMap(list) {
    if (!cmap) return;
    cLayer.clearLayers();
    const pts = list.filter(p => p.lat != null && p.lng != null);
    pts.forEach(p => {
      const th = pub(p.kind === 'video' ? (p.thumb || p.path) : p.path);
      const m = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'cm-pin-w', html: `<div class="cm-pin"><img src="${th}" alt="">${p.kind === 'video' ? '<b>▶</b>' : ''}</div>`, iconSize: [46, 46], iconAnchor: [23, 23] }) });
      m.on('click', () => view(p.id)); m.addTo(cLayer);
    });
    if (pts.length) cmap.fitBounds(L.latLngBounds(pts.map(p => [p.lat, p.lng])).pad(0.3), { maxZoom: 12 });
    $('cm-msg').textContent = pts.length ? '' : 'لا توجد صور محددة الموقع بعد. عند إضافة صورة حدّد موقعها على الخريطة.';
  }
  $('cm-m-grid').onclick = () => setMode('grid'); $('cm-m-map').onclick = () => setMode('map');


  /* ---------- التعليقات ---------- */
  async function loadComments(d, p) {
    const list = d.querySelector('#v-cl'), form = d.querySelector('#v-cf'), cn = d.querySelector('#v-cn');
    const r = await sb.from('comments').select('id,user_id,user_name,body,created_at').eq('photo_id', p.id).order('created_at', { ascending: true }).limit(200);
    if (r.error) { list.innerHTML = '<p class="muted">تعذّر تحميل التعليقات.</p>'; return; }
    const rows = r.data || [];
    await SOCIAL.load(rows.map(x => x.user_id));
    const owner = me && p.user_id === me.id;
    cn.textContent = rows.length ? '(' + rows.length + ')' : '';
    list.innerHTML = rows.length ? rows.map(x => `<div class="cmt" data-id="${x.id}">${SOCIAL.av(x.user_id, x.user_name)}<div class="cmt-b"><b>${esc(x.user_name)}</b><small>${ago(x.created_at)}</small><p>${esc(x.body)}</p>${me && (x.user_id === me.id || owner || isAdmin()) ? '<button type="button" class="cmt-x">حذف التعليق</button>' : ''}</div></div>`).join('') : '<p class="muted">كن أول من يعلّق.</p>';
    list.scrollTop = list.scrollHeight;
    list.onclick = async (e) => {
      const b = e.target.closest('.cmt-x'); if (!b || !confirm('حذف التعليق؟')) return;
      const id = b.closest('.cmt').dataset.id;
      const x = await sb.from('comments').delete().eq('id', id);
      if (x.error) return;
      loadComments(d, p);
    };
    if (!me) { form.innerHTML = '<p class="muted"><a href="#" id="v-cl-login">سجّل دخولك</a> لتعلّق.</p>'; const a = form.querySelector('#v-cl-login'); a.onclick = (e) => { e.preventDefault(); d.close(); authDlg(() => view(p.id)); }; return; }
    form.innerHTML = '<div class="cmt-form"><textarea id="v-ct" maxlength="500" rows="1" placeholder="اكتب تعليقًا…"></textarea><button class="btn" id="v-cs" type="button">إرسال</button></div><p class="up-msg" id="v-cm" aria-live="polite"></p>';
    const send = form.querySelector('#v-cs'), ta = form.querySelector('#v-ct'), msg = form.querySelector('#v-cm');
    send.onclick = async () => {
      const body = ta.value.trim(); if (!body) return;
      send.disabled = true; msg.textContent = '';
      const x = await sb.from('comments').insert({ photo_id: p.id, body });
      send.disabled = false;
      if (x.error) { msg.className = 'up-msg'; msg.textContent = /daily_limit/.test(x.error.message) ? 'وصلت الحد اليومي للتعليقات. حاول غدًا.' : 'تعذّر إرسال التعليق.'; return; }
      ta.value = ''; loadComments(d, p);
    };
  }

  /* ---------- عرض الصورة ---------- */
  function view(id) {
    const p = photos.find(x => x.id === id); if (!p) return;
    const d = $('cm-view');
    const mine = me && p.user_id === me.id;
    d.innerHTML = `<div class="cm-v">
      ${p.kind === 'video' ? `<video src="${pub(p.path)}" poster="${p.thumb ? pub(p.thumb) : ''}" controls playsinline autoplay></video>` : `<img src="${pub(p.path)}" alt="${esc(p.place)}">`}
      <div class="cm-v-info">
        <h3>${esc(p.place)}${p.hidden ? ' <small>(مخفية)</small>' : ''}</h3>
        ${p.caption ? `<p>${esc(p.caption)}</p>` : ''}
        <p class="muted">${SOCIAL.av(p.user_id, p.user_name)}${esc(p.user_name)}${badge(p)} • ${ago(p.created_at)} • ${esc(CM_CATS[p.category] || '')}</p>
        <div class="btn-row">
          <button class="btn" id="v-like" type="button">${liked.has(p.id) ? '♥' : '♡'} <span id="v-n">${p.n}</span></button>
          ${mine || isAdmin() ? '<button class="btn light" id="v-del" type="button">حذف</button>' : ''}
          ${isAdmin() ? `<button class="btn light" id="v-hide" type="button">${p.hidden ? 'إظهار' : 'إخفاء'}</button>` : ''}
          ${!mine ? '<button class="btn light" id="v-rep" type="button">إبلاغ</button>' : ''}
          <button class="btn light" id="v-x" type="button">إغلاق</button>
        </div>
        <p class="up-msg" id="v-m" aria-live="polite"></p>
        <div class="cmt-wrap"><b>التعليقات <span id="v-cn"></span></b>
          <div class="cmt-list" id="v-cl"><p class="muted">جارٍ التحميل…</p></div>
          <div id="v-cf"></div></div>
      </div></div>`;
    loadComments(d, p);
    const m = (t, ok) => { const x = d.querySelector('#v-m'); x.textContent = t; x.className = 'up-msg' + (ok ? ' ok' : ''); };
    d.querySelector('#v-x').onclick = () => d.close();
    d.querySelector('#v-like').onclick = async () => {
      if (!me) { d.close(); authDlg(() => view(id)); return; }
      if (liked.has(id)) { await sb.from('likes').delete().eq('photo_id', id).eq('user_id', me.id); liked.delete(id); p.n--; }
      else { const r = await sb.from('likes').insert({ photo_id: id }); if (r.error) return m('تعذّر الإعجاب.'); liked.add(id); p.n++; }
      d.querySelector('#v-like').innerHTML = `${liked.has(id) ? '♥' : '♡'} <span>${p.n}</span>`; render();
    };
    const del = d.querySelector('#v-del');
    if (del) del.onclick = async () => {
      if (!confirm(p.kind === 'video' ? 'حذف هذا المقطع؟' : 'حذف هذه الصورة؟')) return;
      await sb.storage.from('photos').remove([p.path].concat(p.thumb ? [p.thumb] : []));
      const r = await sb.from('photos').delete().eq('id', id);
      if (r.error) return m('تعذّر الحذف.');
      photos = photos.filter(x => x.id !== id); d.close(); render();
    };
    const hide = d.querySelector('#v-hide');
    if (hide) hide.onclick = async () => {
      const r = await sb.from('photos').update({ hidden: !p.hidden }).eq('id', id);
      if (r.error) return m('تعذّر التحديث.'); p.hidden = !p.hidden; d.close(); render();
    };
    const rep = d.querySelector('#v-rep');
    if (rep) rep.onclick = async () => {
      if (!me) { d.close(); authDlg(() => view(id)); return; }
      const r = await sb.from('reports').insert({ photo_id: id });
      if (r.error && !/duplicate/i.test(r.error.message)) return m('تعذّر الإبلاغ.');
      m('وصلنا بلاغك، شكرًا لك.', true); rep.disabled = true;
    };
    open(d);
  }
  $('cm-view').addEventListener('click', (e) => { if (e.target === $('cm-view')) $('cm-view').close(); });

  /* ---------- إضافة صورة ---------- */
  async function shrink(f) {
    const bm = await createImageBitmap(f);
    const k = Math.min(1, 1600 / Math.max(bm.width, bm.height));
    const c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
    c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
  }
  function vthumb(f) {
    return new Promise((res) => {
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(f);
      const done = (b) => { URL.revokeObjectURL(v.src); res(b); };
      v.onerror = () => done(null);
      v.onloadeddata = () => { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); };
      v.onseeked = () => {
        const k = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight, 1));
        const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k) || 400; c.height = Math.round(v.videoHeight * k) || 300;
        try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(done, 'image/jpeg', 0.8); } catch (e) { done(null); }
      };
      setTimeout(() => done(null), 8000);
    });
  }
  function addDlg() {
    if (!me) { authDlg(addDlg); return; }
    const d = $('cm-up'); let file = null, loc = null, amap = null, amk = null;
    d.innerHTML = `<form class="up-form" id="ad-f" method="dialog">
      <h3>أضف صورة أو مقطعًا</h3>
      <label class="up-pick">اختر صورة أو مقطع فيديو<input type="file" id="ad-file" accept="image/*,video/*"></label>
      <div class="up-prev" id="ad-prev"></div>
      <label>اسم المكان<input id="ad-place" required maxlength="80" list="ad-dl" autocomplete="off"></label>
      <datalist id="ad-dl">${(typeof DESTINATIONS !== 'undefined' ? DESTINATIONS : []).map(x => `<option value="${esc(x.name)}">`).join('')}</datalist>
      <div class="ad-loc"><b>📍 موقع الصورة على الخريطة</b> <small class="muted">(اضغط على الخريطة لتحديده)</small>
        <div id="ad-map" class="ad-map"></div>
        <div class="row-s"><small id="ad-loc-t" class="muted">لم يُحدَّد الموقع</small><button type="button" class="btn light small" id="ad-loc-x">مسح</button></div></div>
      <label>وصف بسيط (اختياري)<input id="ad-cap" maxlength="200"></label>
      <label>التصنيف<select id="ad-cat">${Object.entries(CM_CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <p class="muted" style="font-size:.85rem">بنشر صورتك أو مقطعك تؤكد أنه من تصويرك (المقطع حتى 60 ثانية و30 ميجا)، وتظهر باسمك للجميع.</p>
      <p class="up-msg" id="ad-m" aria-live="polite"></p>
      <div class="btn-row"><button class="btn" type="submit" id="ad-go">نشر</button><button class="btn light" type="button" id="ad-x">إغلاق</button></div>
    </form>`;
    const msg = (t, ok) => { const x = d.querySelector('#ad-m'); x.textContent = t; x.className = 'up-msg' + (ok ? ' ok' : ''); };
    const setLoc = (ll, zoom) => {
      loc = ll;
      if (amk) { amap.removeLayer(amk); amk = null; }
      if (ll && amap) { amk = L.marker([ll.lat, ll.lng]).addTo(amap); if (zoom) amap.setView([ll.lat, ll.lng], zoom); }
      d.querySelector('#ad-loc-t').textContent = ll ? `تم تحديد الموقع (${ll.lat.toFixed(4)}، ${ll.lng.toFixed(4)})` : 'لم يُحدَّد الموقع';
    };
    d.querySelector('#ad-x').onclick = () => d.close();
    d.querySelector('#ad-loc-x').onclick = () => setLoc(null);
    d.querySelector('#ad-place').addEventListener('input', (e) => {
      const v = e.target.value.trim(); const hit = (typeof DESTINATIONS !== 'undefined' ? DESTINATIONS : []).find(x => x.name === v);
      if (hit && !loc) setLoc({ lat: hit.lat, lng: hit.lng }, 11);
    });
    d.querySelector('#ad-file').onchange = (e) => {
      file = e.target.files[0]; const pv = d.querySelector('#ad-prev'); pv.innerHTML = '';
      const isVid = file && /^video\//.test(file.type);
      if (isVid) {
        if (file.size > 30 * 1024 * 1024) { msg('المقطع أكبر من 30 ميجا. اختر مقطعًا أقصر.'); file = null; e.target.value = ''; return; }
        const v = document.createElement('video'); v.src = URL.createObjectURL(file); v.muted = true; v.playsInline = true; v.controls = true; pv.appendChild(v);
        v.onloadedmetadata = () => { if (v.duration > 61) { msg('المقطع أطول من 60 ثانية.'); file = null; pv.innerHTML = ''; e.target.value = ''; } else msg(''); };
      } else if (file) { msg(''); const im = new Image(); im.src = URL.createObjectURL(file); im.alt = ''; pv.appendChild(im); }
      if (file && !isVid && window.readPhotoGps && !d.querySelector('#ad-place').value) {
        window.readPhotoGps(file).then(g => { if (g && !loc) setLoc({ lat: g.lat, lng: g.lng }, 13); const h = g && window.nearestDestination && window.nearestDestination(g, 25); if (h && !d.querySelector('#ad-place').value) d.querySelector('#ad-place').value = h.dest.name; }).catch(() => {});
      }
    };
    d.querySelector('#ad-f').onsubmit = async (e) => {
      e.preventDefault();
      if (!file) return msg('اختر صورة أو مقطعًا.');
      const go = d.querySelector('#ad-go'); go.disabled = true; msg('جارٍ الرفع…', true);
      try {
        const isVid = /^video\//.test(file.type), id0 = `${me.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        let blob, path, thumb = null, tpath = null, ctype = 'image/jpeg';
        if (isVid) {
          ctype = file.type || 'video/mp4'; blob = file;
          path = id0 + (/quicktime/.test(ctype) ? '.mov' : /webm/.test(ctype) ? '.webm' : '.mp4');
          thumb = await vthumb(file); tpath = id0 + '-t.jpg';
        } else { blob = await shrink(file); path = id0 + '.jpg'; }
        const up = await sb.storage.from('photos').upload(path, blob, { contentType: ctype, cacheControl: '31536000' });
        if (up.error) throw up.error;
        if (thumb) { const ut = await sb.storage.from('photos').upload(tpath, thumb, { contentType: 'image/jpeg', cacheControl: '31536000' }); if (ut.error) tpath = null; }
        const r = await sb.from('photos').insert({ kind: isVid ? 'video' : 'photo', thumb: tpath, lat: loc ? loc.lat : null, lng: loc ? loc.lng : null, user_name: nameOf(me), place: d.querySelector('#ad-place').value.trim(), caption: d.querySelector('#ad-cap').value.trim() || null, category: d.querySelector('#ad-cat').value, path });
        if (r.error) { await sb.storage.from('photos').remove([path].concat(tpath ? [tpath] : [])); throw r.error; }
        d.close(); load();
      } catch (er) { console.error(er); msg(/daily_limit/.test((er && er.message) || '') ? (file && /^video\//.test(file.type) ? 'وصلت الحد اليومي (3 مقاطع). حاول بكرة.' : 'وصلت الحد اليومي (10 صور). حاول بكرة.') : 'تعذّر النشر: ' + ((er && (er.message || er.error_description)) || 'خطأ غير معروف')); go.disabled = false; }
    };
    open(d);
    if (window.L && window.baseMap) setTimeout(() => {
      amap = baseMap('ad-map', { scrollWheelZoom: false }); amap.fitBounds(OMAN_BOUNDS); amap.on('click', (e) => setLoc({ lat: e.latlng.lat, lng: e.latlng.lng }));
      setTimeout(() => amap.invalidateSize(), 150);
    }, 60);
  }
  $('cm-add').onclick = addDlg;

  /* ---------- المتصلون الآن (Realtime Presence) ---------- */
  try {
    if (sb.channel) {
      const key = 'v' + Math.random().toString(36).slice(2, 10);
      const ch = sb.channel('community-online', { config: { presence: { key } } });
      const draw = () => {
        const n = Object.keys(ch.presenceState()).length;
        const el = $('cm-online'); if (!el) return;
        el.hidden = n < 1; el.querySelector('span').textContent = n === 1 ? 'أنت متصل الآن' : n + ' متصلون الآن';
      };
      ch.on('presence', { event: 'sync' }, draw).subscribe((st) => { if (st === 'SUBSCRIBED') ch.track({ t: Date.now() }); });
    }
  } catch (e) { /* العداد اختياري */ }

  sb.auth.onAuthStateChange((_ev, s) => { me = s ? s.user : null; renderUser(); load(); });
  sb.auth.getSession().then(({ data }) => { me = data.session ? data.session.user : null; renderUser(); load(); });
});
