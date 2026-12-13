/* عُمان بلس: عميل Supabase مشترك + حالة الاشتراك (القفل الحقيقي في قاعدة البيانات، هنا للعرض فقط) */
(function () {
  const URL_ = 'https://wwtxsbvnnizuwdyrqzkf.supabase.co';
  const KEY = 'sb_publishable_LT2tqeb-ZJyMk7vRqLv85A_g3MjSvex';
  const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  let sbP = null, stP = null;

  function loadLib() {
    if (window.supabase) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = CDN; s.onload = res; s.onerror = () => rej(new Error('lib'));
      document.head.appendChild(s);
    });
  }
  function client() {
    if (!sbP) sbP = loadLib().then(() => window.supabase.createClient(URL_, KEY));
    return sbP;
  }
  function status(force) {
    if (stP && !force) return stP;
    stP = client().then(async (sb) => {
      const { data: s } = await sb.auth.getSession();
      const u = s && s.session && s.session.user;
      if (!u) return { logged: false, plus: false, until: null, user: null };
      const { data } = await sb.from('plus_members').select('until').eq('user_id', u.id).maybeSingle();
      const until = data && data.until ? new Date(data.until) : null;
      const admin = (u.email || '').toLowerCase() === 'osidy2010@gmail.com';
      return { logged: true, plus: admin || !!(until && until > new Date()), until, user: u, admin };
    }).catch(() => ({ logged: false, plus: false, until: null, user: null, offline: true }));
    return stP;
  }
  function fmtDate(d) {
    try { const lg = (typeof getLang === 'function' ? getLang() : 'ar'); return d.toLocaleDateString(lg + '-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  window.PLUS = { client, status, fmtDate, URL: URL_, KEY };
})();
