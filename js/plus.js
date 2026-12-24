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
  /* رمز الدولة: 40 دولة، الأسماء تتغير حسب لغة الموقع */
  const CC = [['OM',968],['SA',966],['AE',971],['KW',965],['QA',974],['BH',973],['EG',20],['JO',962],['LB',961],['IQ',964],['SY',963],['YE',967],['PS',970],['MA',212],['DZ',213],['TN',216],['LY',218],['SD',249],['IN',91],['PK',92],['BD',880],['ID',62],['PH',63],['TR',90],['IR',98],['US',1],['CA',1],['GB',44],['DE',49],['FR',33],['IT',39],['ES',34],['RU',7],['CN',86],['JP',81],['KR',82],['NL',31],['MY',60],['SG',65],['AU',61]];
  (function () {
    const hid = $('pr-cc'), btn = $('pr-cc-btn'), pop = $('cc-pop'), q = $('cc-q'), ul = $('cc-list'); if (!hid) return;
    let dn = null; try { dn = new Intl.DisplayNames([typeof getLang === 'function' ? getLang() : 'ar'], { type: 'region' }); } catch (e) { /* */ }
    const flag = (c) => String.fromCodePoint(...c.split('').map(ch => 127397 + ch.charCodeAt(0)));
    const items = CC.map(([c, d]) => ({ c, d, n: (dn && dn.of(c)) || c }));
    let cur = 'OM'; try { const r = (navigator.language || '').split('-')[1]; if (r && CC.some(x => x[0] === r.toUpperCase())) cur = r.toUpperCase(); } catch (e) { /* */ }
    const set = (c) => { const it = items.find(x => x.c === c) || items[0]; cur = it.c; hid.value = it.d; btn.innerHTML = '<span>' + flag(it.c) + '</span><b>+' + it.d + '</b><i aria-hidden="true">▾</i>'; };
    const draw = () => { const t = q.value.trim().toLowerCase().replace(/^\+/, ''); ul.innerHTML = items.filter(x => !t || x.n.toLowerCase().includes(t) || String(x.d).startsWith(t) || x.c.toLowerCase() === t).map(x => '<li role="option" data-c="' + x.c + '"' + (x.c === cur ? ' aria-selected="true"' : '') + '><span>' + flag(x.c) + '</span><em>' + x.n + '</em><b>+' + x.d + '</b></li>').join('') || '<li class="cc-none">-</li>'; };
    const close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.onclick = () => { if (pop.hidden) { q.value = ''; draw(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); setTimeout(() => q.focus(), 30); } else close(); };
    q.oninput = draw;
    pop.addEventListener('click', (e) => e.preventDefault()); /* لا يُعيد الـ label الضغط على الزر */
    ul.onclick = (e) => { const li = e.target.closest('li[data-c]'); if (!li) return; set(li.dataset.c); close(); $('pr-phone').focus(); };
    document.addEventListener('click', (e) => { if (!e.target.closest('.cc-box')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    set(cur);
  })();
  $('pl-req').addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = $('pl-req-msg'); m.style.color = '#b3261e';
    let raw = $('pr-phone').value.trim().replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x660));
    let digits = raw.replace(/\D/g, '');
    if (/^(\+|00)/.test(raw)) { digits = digits.replace(/^00/, ''); }
    else { digits = digits.replace(/^0+/, ''); digits = ($('pr-cc') ? $('pr-cc').value : '968') + digits; }
    const row = { name: $('pr-name').value.trim(), phone: '+' + digits, email: $('pr-email').value.trim() || null, note: $('pr-note').value.trim() || null };
    if (!/^[0-9+ ()-]{6,20}$/.test(raw) || digits.length < 9 || digits.length > 15) { m.textContent = 'اكتب رقم الجوال بشكل صحيح (أرقام فقط).'; return; }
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
