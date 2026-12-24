(function () {
  const $ = (i) => document.getElementById(i);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAYS = [[7, 'أسبوع تجريبي (مجاني)'], [30, 'شهر'], [90, '3 شهور'], [180, '6 شهور'], [365, 'سنة']];
  const dayName = (n) => (DAYS.find(d => d[0] === n) || [n, n + ' يوم'])[1];
  const opts = (sel) => DAYS.map(d => '<option value="' + d[0] + '"' + (d[0] === sel ? ' selected' : '') + '>' + d[1] + '</option>').join('') + '<option value="custom">مدة أخرى...</option>';
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', a = 'abcdefghijkmnpqrstuvwxyz', N = '23456789';
  function rnd(n) { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n; }
  function genCode(len) {
    const all = A + a + N;
    for (;;) {
      let s = ''; for (let i = 0; i < len; i++) s += all[rnd(all.length)];
      if (/[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s)) return s;
    }
  }
  function wa(phone, msg) {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 8) d = '968' + d;
    return 'https://wa.me/' + d + '?text=' + encodeURIComponent(msg);
  }
  function msgFor(name, code, days) {
    return 'مرحبًا ' + name + '،\nكود تفعيل عُمان بلس الخاص بك (' + dayName(days) + '):\n\n' + code +
      '\n\nسجّل دخولك في الموقع، ثم افتح صفحة «عُمان بلس» وأدخل الكود. الكود يفرّق بين الحروف الكبيرة والصغيرة.\nرابط الصفحة: ' + location.origin + '/plus.html' +
      '\n\n— — —\n\nHello ' + name + ',\nYour Oman Plus activation code (' + days + ' days):\n\n' + code +
      '\n\nSign in on the website, open the "Oman Plus" page and enter the code. The code is case-sensitive.\nLink: ' + location.origin + '/plus.html';
  }
  let sb = null, reqs = [], codes = [], members = [], users = {}, started = false;

  async function reload() {
    const [r, c, m, u] = await Promise.all([
      sb.from('plus_requests').select('*').order('created_at', { ascending: false }),
      sb.from('plus_codes').select('*').order('created_at', { ascending: false }),
      sb.from('plus_members').select('*').order('until', { ascending: false }),
      sb.rpc('admin_users')
    ]);
    reqs = r.data || []; codes = c.data || []; members = m.data || [];
    users = {}; (u.data || []).forEach(x => users[x.id] = x);
    draw();
  }
  const who = (id) => { const u = users[id]; return u ? esc(u.name || '') + ' <span dir="ltr">' + esc(u.email) + '</span>' : '—'; };
  function draw() {
    const nw = reqs.filter(x => x.status === 'new').length;
    $('pl-rc').textContent = '(' + reqs.length + (nw ? '، جديد ' + nw : '') + ')';
    $('pl-reqs').innerHTML = reqs.length ? reqs.map(q => {
      const st = q.status === 'new' ? '<span style="color:#b3261e;font-weight:700">جديد</span>' : q.status === 'sent' ? '<span style="color:#14532d;font-weight:700">أُرسل الكود</span>' : 'مرفوض';
      let act = '';
      if (q.status === 'new') act = '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px;align-items:end">' +
        '<select data-f="days">' + opts(7) + '</select><input data-f="cd" type="number" min="1" max="3650" placeholder="أيام" style="width:80px" hidden>' +
        '<input data-f="code" dir="ltr" maxlength="9" placeholder="كود (اختياري)" style="width:140px;text-align:left">' +
        '<button class="btn2" data-a="mk" type="button" style="background:#3a75d0;color:#fff;font-weight:700">جهّز الكود</button>' +
        '<button class="btn2 red" data-a="rej" type="button">رفض</button></div>';
      else if (q.code) act = '<div class="row" style="gap:6px;margin-top:8px"><code dir="ltr">' + esc(q.code) + '</code>' +
        '<a class="btn2" target="_blank" rel="noopener" href="' + wa(q.phone, msgFor(q.name, q.code, (codes.find(c => c.code === q.code) || {}).days || 30)) + '">واتساب</a></div>';
      return '<div class="item" data-id="' + q.id + '" style="flex-direction:column;align-items:stretch"><div><b>' + esc(q.name) + '</b> · ' + st +
        '<br><small dir="ltr">' + esc(q.phone) + '</small>' + (q.email ? ' · <small dir="ltr">' + esc(q.email) + '</small>' : '') +
        (q.note ? '<br><small class="muted">' + esc(q.note) + '</small>' : '') +
        '<br><small class="muted">' + new Date(q.created_at).toLocaleString('ar-OM-u-nu-latn') + '</small></div>' + act +
        '<div style="margin-top:6px"><button class="btn2 red" data-a="del" type="button" style="font-size:.75rem">حذف الطلب</button></div></div>';
    }).join('') : '<p class="muted">لا توجد طلبات.</p>';
    $('pl-cc').textContent = '(' + codes.length + ')';
    $('pl-codes').innerHTML = codes.length ? codes.map(c => '<div class="item" data-c="' + esc(c.code) + '"><div><code dir="ltr" style="font-weight:700">' + esc(c.code) + '</code> · ' + dayName(c.days) +
      (c.label ? ' · ' + esc(c.label) : '') + '<br><small class="muted">' + (c.redeemed_by ? 'استُخدم بواسطة ' + who(c.redeemed_by) : 'غير مستخدم') + '</small></div>' +
      (c.redeemed_by ? '' : '<button class="btn2 red" data-a="cdel" type="button">حذف</button>') + '</div>').join('') : '<p class="muted">لا توجد أكواد.</p>';
    $('pl-mc').textContent = '(' + members.length + ')';
    $('pl-members').innerHTML = members.length ? members.map(m => {
      const on = new Date(m.until) > new Date();
      return '<div class="item" data-u="' + m.user_id + '"><div>' + who(m.user_id) + '<br><small class="' + (on ? '' : 'muted') + '">' + (on ? 'فعّال حتى ' : 'منتهي منذ ') +
        new Date(m.until).toLocaleDateString('ar-OM-u-nu-latn') + '</small></div>' +
        (on ? '<button class="btn2 red" data-a="rev" type="button">إلغاء الاشتراك</button>' : '') + '</div>';
    }).join('') : '<p class="muted">لا يوجد مشتركون.</p>';
  }
  async function makeCode(days, custom, len, label, reqId) {
    let code = custom || genCode(len);
    if (custom && !/^[A-Za-z0-9]{8,9}$/.test(custom)) throw new Error('الكود المخصص لازم 8 أو 9 خانات (حروف إنجليزية وأرقام).');
    for (let i = 0; i < 5; i++) {
      const { error } = await sb.from('plus_codes').insert({ code, days, label: label || null, request_id: reqId || null });
      if (!error) return code;
      if (custom || !/duplicate|unique/i.test(error.message)) throw new Error(custom && /duplicate|unique/i.test(error.message) ? 'هذا الكود موجود من قبل.' : 'تعذّر إنشاء الكود.');
      code = genCode(len);
    }
    throw new Error('تعذّر إنشاء الكود.');
  }
  function daysOf(box) {
    const sel = box.querySelector('[data-f=days]'); let d = sel.value;
    if (d === 'custom') d = box.querySelector('[data-f=cd]').value;
    d = parseInt(d, 10); if (!(d >= 1 && d <= 3650)) throw new Error('اكتب مدة صحيحة بالأيام.');
    return d;
  }
  async function start() {
    if (started) return; started = true;
    $('pc-days').innerHTML = opts(7);
    $('pc-days').onchange = () => { if ($('pc-days').value === 'custom') { const v = parseInt(prompt('كم يوم؟'), 10); if (v >= 1 && v <= 3650) { const o = document.createElement('option'); o.value = v; o.textContent = v + ' يوم'; $('pc-days').insertBefore(o, $('pc-days').lastChild); $('pc-days').value = v; } else $('pc-days').value = 7; } };
    $('pl-reqs').addEventListener('change', (e) => { if (e.target.dataset.f === 'days') e.target.closest('.row').querySelector('[data-f=cd]').hidden = e.target.value !== 'custom'; });
    $('pl-reqs').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const item = b.closest('.item'), id = item.dataset.id, q = reqs.find(x => x.id === id);
      try {
        if (b.dataset.a === 'mk') {
          const days = daysOf(item), custom = item.querySelector('[data-f=code]').value.trim();
          b.disabled = true;
          const code = await makeCode(days, custom, 8, q.name, id);
          const { error } = await sb.from('plus_requests').update({ status: 'sent', code }).eq('id', id);
          if (error) throw new Error('تم إنشاء الكود لكن تعذّر تحديث الطلب.');
          await reload();
          window.open(wa(q.phone, msgFor(q.name, code, days)), '_blank', 'noopener');
        } else if (b.dataset.a === 'rej') { await sb.from('plus_requests').update({ status: 'rejected' }).eq('id', id); await reload(); }
        else if (b.dataset.a === 'del') { if (confirm('حذف الطلب؟')) { await sb.from('plus_requests').delete().eq('id', id); await reload(); } }
      } catch (x) { alert(x.message); b.disabled = false; }
    });
    $('pc-go').onclick = async () => {
      const m = $('pc-msg'); m.style.color = '#b3261e';
      try {
        let d = $('pc-days').value; d = parseInt(d, 10); if (!(d >= 1)) throw new Error('اختر المدة.');
        const code = await makeCode(d, $('pc-code').value.trim(), parseInt($('pc-len').value, 10), $('pc-label').value.trim(), null);
        m.style.color = '#14532d'; m.innerHTML = 'تم: <code dir="ltr">' + esc(code) + '</code> (' + dayName(d) + ')';
        $('pc-code').value = ''; $('pc-label').value = ''; await reload();
      } catch (x) { m.textContent = x.message; }
    };
    $('pl-codes').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a=cdel]'); if (!b) return;
      if (confirm('حذف الكود؟')) { await sb.from('plus_codes').delete().eq('code', b.closest('.item').dataset.c); await reload(); }
    });
    $('pl-members').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a=rev]'); if (!b) return;
      if (confirm('إلغاء اشتراك هذا المستخدم الآن؟')) { await sb.from('plus_members').update({ until: new Date().toISOString() }).eq('user_id', b.closest('.item').dataset.u); await reload(); }
    });
  }
  async function gate(session) {
    const ok = session && session.user && (session.user.email || '').toLowerCase() === 'osidy2010@gmail.com';
    $('pl-gate').hidden = !!ok; $('pl-body').hidden = !ok;
    if (ok) { await start(); reload(); }
    else $('pl-gate-t').textContent = 'سجّل دخول المشرف من تبويب «المجتمع» أولًا، وبعدها ترجع هنا.';
  }
  PLUS.client().then(c => { sb = c; c.auth.getSession().then(r => gate(r.data.session)); c.auth.onAuthStateChange((_e, s) => gate(s)); })
    .catch(() => { $('pl-gate-t').textContent = 'تعذّر تحميل الخدمة. تأكد من الإنترنت.'; });
})();
