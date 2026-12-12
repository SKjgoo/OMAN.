document.addEventListener('DOMContentLoaded', async () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ERR = {
    login_required: 'سجّل دخولك أولًا.',
    invalid_code: 'الكود غير صحيح. تأكد من الحروف الكبيرة والصغيرة.',
    used_code: 'هذا الكود مستخدم من قبل.'
  };
  async function render(force) {
    const s = await PLUS.status(force);
    const box = $('pl-status');
    if (s.offline) box.innerHTML = '<p class="muted">تعذّر الاتصال بالخدمة. تأكد من الإنترنت.</p>';
    else if (!s.logged) box.innerHTML = '<p>لست مسجّل الدخول. <a href="account.html">سجّل دخولك</a> لتفعيل بلس أو معرفة حالة اشتراكك.</p>';
    else if (s.plus && s.until) box.innerHTML = '<p><b>اشتراكك فعّال ✓</b></p><p class="muted">ينتهي في ' + esc(PLUS.fmtDate(s.until)) + '</p>';
    else if (s.plus) box.innerHTML = '<p><b>حساب المشرف ✓</b></p>';
    else box.innerHTML = '<p>ليس لديك اشتراك بلس حاليًا.</p>';
    $('pl-login-hint').hidden = !!s.logged;
    $('pl-guides-sec').hidden = !s.plus;
    if (s.plus) loadGuides();
  }
  async function loadGuides() {
    const sb = await PLUS.client();
    const { data, error } = await sb.from('plus_guides').select('*').order('sort');
    if (error) { $('pl-guides').innerHTML = '<p class="muted">تعذّر تحميل الأدلة.</p>'; return; }
    $('pl-guides').innerHTML = (data || []).length ? data.map(g =>
      '<details class="pl-card" style="margin-bottom:10px"><summary><b>' + esc(g.title) + '</b></summary><div class="pl-guide-body" style="margin-top:10px;white-space:pre-wrap;line-height:1.9">' + esc(g.body) + '</div></details>').join('')
      : '<p class="muted">لا توجد أدلة بعد.</p>';
  }
  $('pl-redeem').addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = $('pl-redeem-msg'), code = $('pl-code').value.trim();
    m.style.color = '#b3261e';
    if (!/^[A-Za-z0-9]{8,9}$/.test(code)) { m.textContent = 'الكود 8 أو 9 خانات (حروف وأرقام إنجليزية).'; return; }
    const s = await PLUS.status();
    if (!s.logged) { m.textContent = ERR.login_required; return; }
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      const sb = await PLUS.client();
      const { data, error } = await sb.rpc('redeem_plus_code', { p_code: code });
      if (error) { const k = Object.keys(ERR).find(k => (error.message || '').includes(k)); m.textContent = k ? ERR[k] : 'تعذّر التفعيل. حاول لاحقًا.'; }
      else { m.style.color = '#14532d'; m.textContent = 'تم التفعيل ✓ ينتهي اشتراكك في ' + PLUS.fmtDate(new Date(data)); $('pl-code').value = ''; render(true); }
    } catch (x) { m.textContent = 'تعذّر الاتصال. حاول لاحقًا.'; }
    btn.disabled = false;
  });
  $('pl-req').addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = $('pl-req-msg'); m.style.color = '#b3261e';
    const row = { name: $('pr-name').value.trim(), phone: $('pr-phone').value.trim(), email: $('pr-email').value.trim() || null, note: $('pr-note').value.trim() || null };
    if (!/^[0-9+ ()-]{6,20}$/.test(row.phone)) { m.textContent = 'اكتب رقم الجوال بشكل صحيح (أرقام فقط).'; return; }
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      const sb = await PLUS.client();
      const s = await PLUS.status();
      if (s.logged) row.user_id = s.user.id;
      const { error } = await sb.from('plus_requests').insert(row);
      if (error) m.textContent = 'تعذّر إرسال الطلب. تأكد من البيانات وحاول مرة ثانية.';
      else { m.style.color = '#14532d'; m.textContent = 'وصل طلبك ✓ سنتواصل معك على الواتساب.'; e.target.reset(); }
    } catch (x) { m.textContent = 'تعذّر الاتصال. حاول لاحقًا.'; }
    btn.disabled = false;
  });
  render();
});
