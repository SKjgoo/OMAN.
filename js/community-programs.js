/* ===== برامج المسافرين: نشر تلقائي + بلاغ + حذف ===== */
const SB_URL = 'https://wwtxsbvnnizuwdyrqzkf.supabase.co';
const SB_KEY = 'sb_publishable_LT2tqeb-ZJyMk7vRqLv85A_g3MjSvex';
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const grid = $('cp-grid'); if (!grid) return;
  if (!window.supabase) { grid.innerHTML = '<p class="muted">تعذّر تحميل برامج المسافرين.</p>'; return; }
  const sb = window.supabase.createClient(SB_URL, SB_KEY);
  const nameOf = (u) => (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0] || 'زائر';
  let me = null, list = [], reported = new Set();
  try { reported = new Set(JSON.parse(localStorage.getItem('cpRep') || '[]')); } catch (e) {}

  async function load() {
    const { data, error } = await sb.from('programs').select('*').eq('hidden', false).order('created_at', { ascending: false }).limit(100);
    if (error) { grid.innerHTML = '<p class="muted">تعذّر التحميل. حاول لاحقًا.</p>'; return; }
    list = data || []; draw();
  }
  function draw() {
    $('cp-count').textContent = list.length ? `(${list.length})` : '';
    if (!list.length) { grid.innerHTML = '<p class="muted">ما فيه برامج من المسافرين لحد الحين. كن أول من يضيف برنامجه.</p>'; return; }
    grid.innerHTML = list.map(p => `<article class="card prog-card" data-id="${p.id}">
      <h3>${esc(p.title)}${p.women ? ' <span class="prog-tag">للنساء والعائلات</span>' : ''}</h3>
      ${p.note ? `<p class="muted">${esc(p.note)}</p>` : ''}
      <table class="table-x"><tbody>${(p.days || []).map(d => `<tr><td><b>${esc(d.d)}</b></td><td>${esc(d.t)}</td></tr>`).join('')}</tbody></table>
      <p class="muted cp-by">بواسطة ${esc(p.user_name)}</p>
      <div class="cp-act">
        ${me && me.id === p.user_id ? '<button class="cm-link" data-a="del" type="button">حذف برنامجي</button>' : `<button class="cm-link" data-a="rep" type="button">${reported.has(p.id) ? 'تم الإبلاغ' : 'إبلاغ'}</button>`}
      </div></article>`).join('');
  }
  grid.onclick = async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.closest('[data-id]').dataset.id;
    if (b.dataset.a === 'del') {
      if (!confirm('حذف هذا البرنامج؟')) return;
      const { error } = await sb.from('programs').delete().eq('id', id);
      if (error) alert('تعذّر الحذف.'); else { list = list.filter(p => p.id !== id); draw(); }
    }
    if (b.dataset.a === 'rep') {
      if (!me) { location.href = 'account.html?next=programs.html'; return; }
      if (reported.has(id)) return;
      if (!confirm('إبلاغ عن هذا البرنامج لأنه مخالف أو غير مناسب؟')) return;
      const { error } = await sb.from('program_reports').insert({ program_id: id });
      if (error && error.code !== '23505') { alert('تعذّر الإبلاغ.'); return; }
      reported.add(id); try { localStorage.setItem('cpRep', JSON.stringify([...reported])); } catch (x) {}
      draw(); alert('وصل بلاغك للمشرف، شكرًا لك.');
    }
  };

  /* ---------- نموذج إضافة برنامج ---------- */
  const dlg = $('cp-dlg');
  $('cp-add').onclick = () => {
    if (!me) { location.href = 'account.html?next=programs.html'; return; }
    form();
  };
  function form() {
    dlg.innerHTML = `<form class="up-form" id="cp-f">
      <h3>أضف برنامجك</h3>
      <label>العنوان<input id="cp-t" maxlength="120" required placeholder="مثال: ٣ أيام في مسقط"></label>
      <label>ملاحظة قصيرة (اختياري)<input id="cp-n" maxlength="300" placeholder="مناسب لـ… / أفضل موسم…"></label>
      <label class="prog-check"><input type="checkbox" id="cp-w"> <span>مناسب للنساء والعائلات</span></label>
      <b>الأيام</b><div id="cp-days"></div>
      <button class="cm-link" type="button" id="cp-more" style="color:var(--brand)">+ يوم</button>
      <p class="up-msg" id="cp-m" aria-live="polite"></p>
      <div class="up-row"><button class="btn" type="submit">نشر</button><button class="btn ghost" type="button" id="cp-x">إلغاء</button></div>
    </form>`;
    const days = dlg.querySelector('#cp-days');
    const add = () => { const n = days.children.length + 1; if (n > 14) return; const r = document.createElement('div'); r.className = 'cp-day';
      r.innerHTML = `<input class="cp-d" value="اليوم ${n}" maxlength="30" aria-label="اليوم"><textarea class="cp-x" rows="2" maxlength="400" placeholder="وش تسوي بهذا اليوم؟" required></textarea>`; days.appendChild(r); };
    add();
    dlg.querySelector('#cp-more').onclick = add;
    dlg.querySelector('#cp-x').onclick = () => dlg.close();
    dlg.querySelector('#cp-f').onsubmit = async (e) => {
      e.preventDefault();
      const m = dlg.querySelector('#cp-m'), btn = e.submitter; if (btn) btn.disabled = true; m.textContent = 'جاري النشر...';
      const ds = [...days.children].map(r => ({ d: r.querySelector('.cp-d').value.trim(), t: r.querySelector('.cp-x').value.trim() })).filter(d => d.t);
      if (!ds.length) { m.textContent = 'اكتب يوم واحد على الأقل.'; if (btn) btn.disabled = false; return; }
      const { error } = await sb.from('programs').insert({ user_name: nameOf(me), title: dlg.querySelector('#cp-t').value.trim(), note: dlg.querySelector('#cp-n').value.trim() || null, women: dlg.querySelector('#cp-w').checked, days: ds });
      if (error) { m.textContent = /daily_limit/.test(error.message || '') ? 'وصلت الحد اليومي (3 برامج). حاول بكرة.' : 'تعذّر النشر. تأكد من تعبئة الحقول وحاول مرة ثانية.'; if (btn) btn.disabled = false; return; }
      dlg.close(); load();
    };
    dlg.showModal();
  }

  sb.auth.getSession().then(({ data }) => { me = data.session ? data.session.user : null; draw(); });
  sb.auth.onAuthStateChange((_e, s) => { me = s ? s.user : null; draw(); });
  load();
});
