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
    if (m.includes('not confirmed')) return 'أكّد إيميلك أولًا من الرسالة اللي وصلتك (شوف السبام).';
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
        <button class="cm-link" type="button" id="au-s" style="color:var(--brand)">${mode === 'in' ? 'ما عندك حساب؟ سجّل الآن' : 'عندك حساب؟ سجّل الدخول'}</button>
      </form>`;
      g.querySelector('#au-s').onclick = () => { mode = mode === 'in' ? 'up' : 'in'; draw(); };
      g.querySelector('#au-f').onsubmit = async (e) => {
        e.preventDefault();
        const m = g.querySelector('#au-m'); m.textContent = 'لحظة…'; m.className = 'up-msg';
        const email = g.querySelector('#au-e').value.trim(), password = g.querySelector('#au-p').value;
        const r = mode === 'in'
          ? await sb.auth.signInWithPassword({ email, password })
          : await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + "/account.html", data: { name: g.querySelector('#au-n').value.trim() } } });
        if (r.error) { m.textContent = errAr(r.error); return; }
        if (!r.data.session) { m.textContent = 'أرسلنا رابط تأكيد إلى إيميلك. افتحه ثم سجّل الدخول هنا (شوف السبام إذا ما وصلك).'; mode = 'in'; }
      };
    };
    draw();
  }

  /* ---------- مستخدم ---------- */
  async function user() {
    $('ac-guest').hidden = true; $('ac-user').hidden = false; $('ac-msg').textContent = '';
    const n = nameOf(me);
    $('ac-name').textContent = n; $('ac-email').textContent = me.email || '';
    $('ac-av').textContent = (n || '?').trim().charAt(0).toUpperCase();
    $('st-since').textContent = new Date(me.created_at).toLocaleDateString('ar', { year: 'numeric', month: 'short' });
    const { data, error } = await sb.from('photos').select('*, likes(count)').eq('user_id', me.id).order('created_at', { ascending: false });
    if (error) { $('ac-msg').textContent = 'تعذّر تحميل صورك.'; return; }
    mine = (data || []).map(p => ({ ...p, n: (p.likes && p.likes[0] && p.likes[0].count) || 0 }));
    $('st-photos').textContent = mine.length;
    $('st-likes').textContent = mine.reduce((a, p) => a + p.n, 0);
    $('ac-empty').hidden = mine.length > 0;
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
    } catch (e) { alert('تعذّر حذف الحساب. حاول مرة ثانية.'); b.disabled = false; b.textContent = 'حذف حسابي'; }
  };

  const NEXT = (new URLSearchParams(location.search).get('next') || '').match(/^[a-z-]+\.html$/) ? new URLSearchParams(location.search).get('next') : '';
  const apply = (s) => { me = s ? s.user : null; if (me && NEXT) { location.replace(NEXT); return; } me ? user() : guest(); };
  sb.auth.onAuthStateChange((_e, s) => apply(s));
  sb.auth.getSession().then(({ data }) => apply(data.session));
});
