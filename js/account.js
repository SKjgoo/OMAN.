/* ===== حسابي: معلومات الحساب وصوري وحذف الحساب ===== */
const SB_URL = 'https://wwtxsbvnnizuwdyrqzkf.supabase.co';
const SB_KEY = 'sb_publishable_LT2tqeb-ZJyMk7vRqLv85A_g3MjSvex';

document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!window.supabase) { $('ac-msg').textContent = 'تعذّر تحميل الخدمة. تأكد من الاتصال بالإنترنت.'; return; }
  const sb = window.supabase.createClient(SB_URL, SB_KEY);
  const pub = (p) => `${SB_URL}/storage/v1/object/public/photos/${p}`;
  let me = null, mine = [];
  const nameOf = (u) => (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0] || 'زائر';
  const errAr = (e) => {
    const m = (e && e.message || '').toLowerCase();
    if (m.includes('not confirmed')) return 'أكّد إيميلك أولًا من الرسالة اللي وصلتك';
    if (m.includes('invalid login')) return 'الإيميل أو كلمة المرور غير صحيحة.';
    if (m.includes('already')) return 'هذا الإيميل مسجّل. سجّل الدخول.';
    if (m.includes('password')) return 'كلمة المرور قصيرة (6 أحرف على الأقل).';
    if (m.includes('rate') || m.includes('limit')) return 'محاولات كثيرة. انتظر قليلًا.';
    return 'حصل خطأ. حاول مرة ثانية.';
  };

  /* ---------- زائر: دخول / تسجيل ---------- */
  function guest() {
    $('ac-msg').textContent = ''; $('ac-user').hidden = true; $('ac-guest').hidden = false;
    let mode = 'in';
    const g = $('ac-guest');
    const draw = () => {
      g.innerHTML = `<form class="up-form" id="au-f">
        <h3>${mode === 'in' ? 'تسجيل الدخول' : 'حساب جديد'}</h3>
        <p class="muted">سجّل لتنشر صورك وتتابعها من هنا.</p>
        ${mode === 'up' ? '<label>الاسم الذي يظهر على صورك<input id="au-n" autocomplete="name" required></label>' : ''}
        <label>الإيميل<input id="au-e" type="email" dir="ltr" autocomplete="email" required></label>
        <label>كلمة المرور<input id="au-p" type="password" dir="ltr" minlength="6" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" required></label>
        <p class="up-msg" id="au-m" aria-live="polite"></p>
        <button class="btn" type="submit">${mode === 'in' ? 'دخول' : 'إنشاء الحساب'}</button>
        ${window.GOOGLE_LOGIN ? '<div class="g-or">أو</div><button class="btn light g-btn" type="button" id="au-g">الدخول بحساب قوقل</button>' : ''}
        ${mode === 'in' ? '<button class="cm-link" type="button" id="au-fg" style="color:var(--brand)">نسيت كلمة المرور؟</button>' : ''}
        <button class="cm-link" type="button" id="au-s" style="color:var(--brand)">${mode === 'in' ? 'ما عندك حساب؟ سجّل الآن' : 'عندك حساب؟ سجّل الدخول'}</button>
      </form>`;

      const gb = g.querySelector('#au-g'); if (gb) gb.onclick = async () => {
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname + location.search } });
        if (error) { g.querySelector('#au-m').textContent = 'تعذّر الدخول بقوقل.'; }
      };
      const fg = g.querySelector('#au-fg'); if (fg) fg.onclick = async () => {
        const em = g.querySelector('#au-e').value.trim(), mm = g.querySelector('#au-m');
        if (!em) { mm.textContent = 'اكتب إيميلك أولًا ثم اضغط «نسيت كلمة المرور».'; return; }
        mm.textContent = 'لحظة…';
        const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + '/account.html' });
        mm.textContent = error ? errAr(error) : 'أرسلنا رابط استعادة كلمة المرور إلى إيميلك.';
      };
      g.querySelector('#au-s').onclick = () => { mode = mode === 'in' ? 'up' : 'in'; draw(); };
      g.querySelector('#au-f').onsubmit = async (e) => {
        e.preventDefault();
        const m = g.querySelector('#au-m'); m.textContent = 'لحظة…'; m.className = 'up-msg';
        const email = g.querySelector('#au-e').value.trim(), password = g.querySelector('#au-p').value;
        const r = mode === 'in'
          ? await sb.auth.signInWithPassword({ email, password })
          : await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + "/account.html", data: { name: g.querySelector('#au-n').value.trim() } } });
        if (r.error) { m.textContent = errAr(r.error); return; }
        if (!r.data.session) { m.textContent = 'أرسلنا رابط تأكيد إلى إيميلك. افتحه ثم سجّل الدخول هنا.'; mode = 'in'; }
      };
    };
    draw();
  }


  /* ---------- صورة البروفايل ---------- */
  async function renderAv(n) {
    n = n || nameOf(me);
    await SOCIAL.load([me.id]);
    const p = SOCIAL.get(me.id);
    const avh = p ? `<img alt="" src="${SOCIAL.url(p)}?t=${Date.now() % 100000}">` : esc((n || '?').trim().charAt(0).toUpperCase());
    $('ac-av').innerHTML = avh; $('ac-av2').innerHTML = avh;
    $('ac-av-rm').hidden = !p;
  }
  const avMsg = (t, ok) => { const m = $('ac-av-msg'); m.textContent = t; m.style.color = ok ? '#14532d' : '#b3261e'; };
  const dlg = $('ac-edit-dlg');
  $('ac-edit-open').onclick = () => { $('ac-name-in').value = nameOf(me); avMsg(''); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); };
  $('ac-edit-x').onclick = () => dlg.close();
  $('ac-photo-up').onclick = () => $('ac-av-file').click();
  $('ac-edit-f').onsubmit = async (e) => {
    e.preventDefault();
    const nm = $('ac-name-in').value.trim().replace(/\s+/g, ' ');
    if (nm.length < 2) return avMsg('الاسم قصير (حرفان على الأقل).');
    if (nm === nameOf(me)) return avMsg('ما تغيّر الاسم.', true);
    $('ac-save').disabled = true; avMsg('جارٍ الحفظ…', true);
    const r = await sb.auth.updateUser({ data: { name: nm } });
    $('ac-save').disabled = false;
    if (r.error) return avMsg('تعذّر حفظ الاسم. حاول مرة ثانية.');
    me = r.data.user || me; showName(); renderAv(nm);
    try { await sb.rpc('rename_my_photos', { p_name: nm }); } catch (x) { /* */ }
    avMsg('تم حفظ الاسم ✓', true);
  };
  $('ac-av-file').onchange = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) return avMsg('اختر صورة فقط.');
    if (f.size > 12 * 1024 * 1024) return avMsg('الصورة كبيرة، اختر صورة أصغر من 12 ميجا.');
    avMsg('جارٍ الرفع…', true); $('ac-photo-up').disabled = true;
    try {
      const blob = await SOCIAL.square(f);
      const path = `${me.id}/avatar-${Date.now()}.jpg`;
      const up = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (up.error) throw up.error;
      const old = SOCIAL.get(me.id);
      const r = await sb.from('profiles').upsert({ user_id: me.id, avatar_path: path, updated_at: new Date().toISOString() });
      if (r.error) { await sb.storage.from('photos').remove([path]); throw r.error; }
      if (old) sb.storage.from('photos').remove([old]);
      SOCIAL.set(me.id, path); renderAv(); avMsg('تم تحديث صورتك ✓', true);
    } catch (x) { avMsg('تعذّر رفع الصورة. حاول مرة ثانية.'); }
    $('ac-photo-up').disabled = false;
  };
  $('ac-av-rm').onclick = async () => {
    const old = SOCIAL.get(me.id); if (!old || !confirm('إزالة صورة البروفايل؟')) return;
    const r = await sb.from('profiles').upsert({ user_id: me.id, avatar_path: null, updated_at: new Date().toISOString() });
    if (r.error) return avMsg('تعذّرت الإزالة.');
    sb.storage.from('photos').remove([old]); SOCIAL.set(me.id, null); renderAv(); avMsg('تمت الإزالة.', true);
  };

  /* ---------- مستخدم ---------- */
  let isPlus = false;
  function showName() {
    const el = $('ac-name'); el.textContent = nameOf(me);
    if (isPlus) el.insertAdjacentHTML('beforeend', ' <span class="cm-plus" role="img" aria-label="Plus"><i></i></span>');
  }
  async function user() {
    $('ac-guest').hidden = true; $('ac-user').hidden = false; $('ac-msg').textContent = '';
    const n = nameOf(me);
    showName(); $('ac-email').textContent = me.email || '';
    (async () => {
      const box = $('ac-plus'); if (!box) return;
      try {
        const st = await PLUS.status(true);
        isPlus = !!st.plus; showName();
        const ur = $('ac-until-row');
        if (st.plus && st.until) { box.textContent = 'عضوية فعّالة ✓'; box.className = 'ac-badge'; ur.hidden = false; $('ac-until').textContent = PLUS.fmtDate(st.until); }
        else if (st.plus) { box.textContent = 'حساب المشرف ✓'; box.className = 'ac-badge'; }
        else { box.innerHTML = '<a href="plus.html">فعّل عُمان بلس</a>'; box.className = 'ac-badge off'; }
      } catch (e) { /* */ }
    })();
    renderAv(n);
    $('st-since').textContent = new Date(me.created_at).toLocaleDateString('ar', { year: 'numeric', month: 'short' });
    const { data, error } = await sb.from('photos').select('*, likes(count)').eq('user_id', me.id).order('created_at', { ascending: false });
    if (error) { $('ac-msg').textContent = 'تعذّر تحميل صورك.'; return; }
    mine = (data || []).map(p => ({ ...p, n: (p.likes && p.likes[0] && p.likes[0].count) || 0 }));
    $('st-photos').textContent = mine.length;
    $('st-likes').textContent = mine.reduce((a, p) => a + p.n, 0);
    $('ac-empty').hidden = mine.length > 0;
    $('ac-cta-t').textContent = mine.length ? 'أضف صورة' : 'أضف صورتك الأولى';
    try { const t = await sb.from('saved_plans').select('id', { count: 'exact', head: true }); $('st-trips').textContent = t.count || 0; } catch (e) { /* */ }
    $('ac-grid').innerHTML = mine.map(p => `
      <div class="cm-card${p.hidden ? ' is-hidden' : ''}">
        <img loading="lazy" src="${pub(p.path)}" alt="${esc(p.place)}">
        <span class="cm-likes">♥ ${p.n}${p.hidden ? ' • مخفية' : ''}</span>
        <span class="cm-cap"><b>${esc(p.place)}</b><small><button type="button" class="cm-link ac-rm" data-id="${p.id}">حذف</button></small></span>
      </div>`).join('');
  }
  $('ac-grid').onclick = async (e) => {
    const b = e.target.closest('.ac-rm'); if (!b) return;
    const p = mine.find(x => x.id === b.dataset.id); if (!p || !confirm('حذف هذه الصورة؟')) return;
    await sb.storage.from('photos').remove([p.path]);
    const r = await sb.from('photos').delete().eq('id', p.id);
    if (r.error) { alert('تعذّر الحذف.'); return; }
    user();
  };
  $('ac-out').onclick = () => sb.auth.signOut();
  $('ac-del').onclick = async () => {
    if (!confirm('سيتم حذف حسابك وكل صورك نهائيًا. متأكد؟')) return;
    const b = $('ac-del'); b.disabled = true; b.textContent = 'جارٍ الحذف…';
    try {
      const l = await sb.storage.from('photos').list(me.id, { limit: 1000 });
      const paths = (l.data || []).map(f => `${me.id}/${f.name}`);
      if (paths.length) await sb.storage.from('photos').remove(paths);
      const r = await sb.rpc('delete_my_account');
      if (r.error) throw r.error;
      await sb.auth.signOut(); alert('تم حذف حسابك.');
    } catch (e) { alert('تعذّر حذف الحساب. حاول مرة ثانية.'); b.disabled = false; b.textContent = 'حذف الحساب'; }
  };

  const NEXT = (new URLSearchParams(location.search).get('next') || '').match(/^[a-z-]+\.html$/) ? new URLSearchParams(location.search).get('next') : '';
  let recovering = /type=recovery/.test(location.hash);
  function resetForm() {
    $('ac-msg').textContent = ''; $('ac-user').hidden = true; const g = $('ac-guest'); g.hidden = false;
    g.innerHTML = `<form class="up-form" id="rs-f">
      <h3>كلمة مرور جديدة</h3>
      <p class="muted">اكتب كلمة المرور الجديدة لحسابك.</p>
      <label>كلمة المرور الجديدة<input id="rs-p" type="password" dir="ltr" minlength="6" autocomplete="new-password" required></label>
      <p class="up-msg" id="rs-m" aria-live="polite"></p>
      <button class="btn" type="submit">حفظ</button>
    </form>`;
    g.querySelector('#rs-f').onsubmit = async (e) => {
      e.preventDefault(); const m = g.querySelector('#rs-m'); m.textContent = 'لحظة…';
      const { error } = await sb.auth.updateUser({ password: g.querySelector('#rs-p').value });
      if (error) { m.textContent = errAr(error); return; }
      recovering = false; history.replaceState(null, '', location.pathname); alert('تم تغيير كلمة المرور.'); me ? user() : guest();
    };
  }
  const apply = (s) => { me = s ? s.user : null; if (me && recovering) { resetForm(); return; } if (me && NEXT) { location.replace(NEXT); return; } me ? user() : guest(); };
  sb.auth.onAuthStateChange((ev, s) => { if (ev === 'PASSWORD_RECOVERY') recovering = true; apply(s); });
  sb.auth.getSession().then(({ data }) => apply(data.session));
});
