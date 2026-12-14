/* تقييمات الزوار للوجهة (جدول reviews) */
document.addEventListener('DOMContentLoaded', async () => {
  const id = new URLSearchParams(location.search).get('id');
  const sec = document.getElementById('rv-sec');
  if (!id || !sec || !window.PLUS) return;
  const esc = SOCIAL.esc;
  const stars = (n) => '<span class="rv-stars" aria-label="' + n + '/5">' + [1, 2, 3, 4, 5].map(i => '<span class="' + (i <= Math.round(n) ? '' : 'off') + '">★</span>').join('') + '</span>';
  const ago = (t) => { const d = (Date.now() - new Date(t)) / 864e5; return d < 1 ? 'اليوم' : d < 2 ? 'أمس' : d < 30 ? 'قبل ' + Math.floor(d) + ' يومًا' : new Date(t).toLocaleDateString('ar', { year: 'numeric', month: 'short' }); };
  sec.hidden = false;
  sec.innerHTML = '<div class="container"><div class="section-head"><div><span class="kicker">آراء الزوار</span><h2>تقييمات الزوار</h2></div></div><div id="rv-body"><p class="muted">جارٍ التحميل…</p></div></div>';
  const body = document.getElementById('rv-body');
  let pick = 0;

  async function draw() {
    let sb;
    try { sb = await PLUS.client(); } catch (e) { body.innerHTML = '<p class="muted">تعذّر تحميل التقييمات.</p>'; return; }
    const st = await PLUS.status();
    const r = await sb.from('reviews').select('id,user_id,user_name,stars,body,created_at').eq('dest_id', id).order('created_at', { ascending: false }).limit(100);
    if (r.error) { body.innerHTML = '<p class="muted">تعذّر تحميل التقييمات.</p>'; return; }
    const rows = r.data || [];
    await SOCIAL.load(rows.map(x => x.user_id));
    const sum = await sb.rpc('review_summary');
    const s = (sum.data || []).find(x => x.dest_id === id);
    const n = s ? Number(s.n) : rows.length;
    const avg = s ? Number(s.avg_stars) : (rows.length ? rows.reduce((a, x) => a + x.stars, 0) / rows.length : 0);
    const mine = st.logged ? rows.find(x => x.user_id === st.user.id) : null;
    if (mine && !pick) pick = mine.stars;
    let form;
    if (!st.logged) form = '<p class="muted"><a href="account.html">سجّل دخولك</a> لتضيف تقييمك.</p>';
    else form = '<div class="pl-card"><b>' + (mine ? 'تقييمك' : 'قيّم هذه الوجهة') + '</b><div class="rv-pick" id="rv-pick" style="margin:6px 0">' +
      [1, 2, 3, 4, 5].map(i => '<button type="button" data-s="' + i + '" class="' + (i <= pick ? 'on' : '') + '" aria-label="' + i + '">★</button>').join('') + '</div>' +
      '<textarea id="rv-text" maxlength="500" rows="3" placeholder="اكتب رأيك (اختياري)" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--text);font:inherit">' + esc(mine ? mine.body || '' : '') + '</textarea>' +
      '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn" id="rv-send" type="button">' + (mine ? 'تحديث تقييمك' : 'أرسل تقييمك') + '</button>' + (mine ? '<button class="btn light" id="rv-del" type="button">حذف تقييمي</button>' : '') + '</div><p class="up-msg" id="rv-msg" aria-live="polite" style="margin-top:8px"></p></div>';
    body.innerHTML = '<div class="rv-summary">' + (n ? '<b>' + avg.toFixed(1) + '</b>' + stars(avg) + '<span class="muted">(' + n + ')</span>' : '<span class="muted">لا توجد تقييمات بعد. كن أول من يقيّم.</span>') + '</div>' + form +
      '<div id="rv-list" style="margin-top:12px">' + rows.map(x => '<div class="rv-item"><div class="rv-head">' + SOCIAL.av(x.user_id, x.user_name) + '<b>' + esc(x.user_name) + '</b>' + stars(x.stars) + '<small>' + ago(x.created_at) + '</small></div>' + (x.body ? '<p>' + esc(x.body) + '</p>' : '') + '</div>').join('') + '</div>';
    const pk = document.getElementById('rv-pick');
    if (pk) pk.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.s; [...pk.children].forEach(c => c.classList.toggle('on', +c.dataset.s <= pick)); };
    const msg = document.getElementById('rv-msg');
    const send = document.getElementById('rv-send');
    if (send) send.onclick = async () => {
      msg.className = 'up-msg';
      if (!pick) { msg.textContent = 'اختر عدد النجوم أولًا.'; return; }
      send.disabled = true;
      const text = document.getElementById('rv-text').value.trim() || null;
      const res = mine ? await sb.from('reviews').update({ stars: pick, body: text }).eq('id', mine.id)
                       : await sb.from('reviews').insert({ dest_id: id, stars: pick, body: text });
      if (res.error) { send.disabled = false; msg.textContent = /daily_limit/.test(res.error.message) ? 'وصلت الحد اليومي للتقييمات.' : 'تعذّر إرسال التقييم.'; return; }
      pick = 0; draw();
    };
    const del = document.getElementById('rv-del');
    if (del) del.onclick = async () => { if (!confirm('حذف تقييمك؟')) return; await sb.from('reviews').delete().eq('id', mine.id); pick = 0; draw(); };
  }
  draw();
});
