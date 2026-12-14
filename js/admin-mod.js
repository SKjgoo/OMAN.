(function () {
  const $ = (i) => document.getElementById(i);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let sb = null, started = false;
  const when = (t) => new Date(t).toLocaleString('ar-OM-u-nu-latn');
  async function reload() {
    const [c, r] = await Promise.all([
      sb.from('comments').select('id,photo_id,user_name,body,created_at').order('created_at', { ascending: false }).limit(60),
      sb.from('reviews').select('id,dest_id,user_name,stars,body,created_at').order('created_at', { ascending: false }).limit(60)
    ]);
    const cs = c.data || [], rs = r.data || [];
    $('md-cc').textContent = '(' + cs.length + ')'; $('md-rc').textContent = '(' + rs.length + ')';
    $('md-comments').innerHTML = cs.length ? cs.map(x => '<div class="item" data-t="comments" data-id="' + x.id + '"><div><b>' + esc(x.user_name) + '</b><br>' + esc(x.body) + '<br><small class="muted">' + when(x.created_at) + '</small></div><button class="btn2 red" type="button" data-a="del">حذف</button></div>').join('') : '<p class="muted">لا توجد تعليقات.</p>';
    $('md-reviews').innerHTML = rs.length ? rs.map(x => '<div class="item" data-t="reviews" data-id="' + x.id + '"><div><b>' + esc(x.user_name) + '</b> · ' + '★'.repeat(x.stars) + ' · <small>' + esc(x.dest_id) + '</small>' + (x.body ? '<br>' + esc(x.body) : '') + '<br><small class="muted">' + when(x.created_at) + '</small></div><button class="btn2 red" type="button" data-a="del">حذف</button></div>').join('') : '<p class="muted">لا توجد تقييمات.</p>';
  }
  function bind() {
    if (started) return; started = true;
    ['md-comments', 'md-reviews'].forEach(id => $(id).addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a=del]'); if (!b || !confirm('حذف نهائيًا؟')) return;
      const it = b.closest('.item');
      await sb.from(it.dataset.t).delete().eq('id', it.dataset.id); reload();
    }));
  }
  async function gate(session) {
    const ok = session && session.user && (session.user.email || '').toLowerCase() === 'osidy2010@gmail.com';
    $('md-gate').hidden = !!ok; $('md-body').hidden = !ok;
    if (ok) { bind(); reload(); } else $('md-gate-t').textContent = 'سجّل دخول المشرف من تبويب «المجتمع» أولًا.';
  }
  PLUS.client().then(c => { sb = c; c.auth.getSession().then(r => gate(r.data.session)); c.auth.onAuthStateChange((_e, s) => gate(s)); })
    .catch(() => { $('md-gate-t').textContent = 'تعذّر تحميل الخدمة.'; });
})();
