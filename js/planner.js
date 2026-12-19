/* منسّق الرحلة: يبني جدولًا من الوجهات حسب الأيام والموسم والاهتمامات */
(function () {
  const $ = (i) => document.getElementById(i);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const WHO = { solo: 'بمفردي', couple: 'زوجان', family: 'عائلة مع أطفال', friends: 'أصدقاء', seniors: 'كبار سن' };
  const PACE = { relaxed: ['هادئ', 2], normal: ['متوازن', 3], packed: ['مكثّف', 4] };
  const st = { int: new Set(), who: 'couple', pace: 'normal' };
  const gname = (id) => (GOVERNORATES.find(g => g.id === id) || {}).name || '';
  const gcenter = (id) => {
    const l = DESTINATIONS.filter(d => d.gov === id);
    if (!l.length) return null;
    return { lat: l.reduce((s, d) => s + d.lat, 0) / l.length, lng: l.reduce((s, d) => s + d.lng, 0) / l.length };
  };
  const km = (a, b) => {
    const r = (x) => x * Math.PI / 180;
    const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h)) * 1.3;
  };
  const hrs = (k) => k / 70;
  const fmtH = (h) => { const m = Math.round(h * 60); return m < 60 ? m + ' دقيقة' : Math.floor(m / 60) + ' س' + (m % 60 ? ' ' + (m % 60) + ' د' : ''); };

  function seasonScore(d, month, base) {
    const bt = d.bestTime || '';
    const hot = month >= 5 && month <= 9;           // مايو–سبتمبر
    const khareef = month >= 6 && month <= 9;
    let s = 0;
    if (/على مدار العام/.test(bt)) s += 1;
    if (/الخريف/.test(bt)) s += khareef ? 3 : -1;
    if (/أكتوبر|نوفمبر/.test(bt)) s += (month >= 10 || month <= 4) ? 2 : -2;
    if (d.gov === 'dhofar' && khareef) s += 3;
    if (hot && !khareef && ['desert', 'nature'].includes(d.cat) && d.gov !== 'dhofar') s -= 2;
    if (hot && d.cat === 'mountain') s += 1;
    if (hot && d.cat === 'sea') s += 1;
    if (d.gov === 'dhofar' && !khareef && month >= 10) s += 0;
    return s;
  }
  const HARD = ['desert', 'mountain'];

  function build(o) {
    const per = PACE[o.pace][1];
    const origin = gcenter(o.base) || gcenter('muscat');
    let pool = DESTINATIONS.slice();
    if (o.acc) pool = pool.filter(d => !HARD.includes(d.cat));
    const scored = pool.map(d => {
      let s = seasonScore(d, o.month);
      if (o.int.size) s += o.int.has(d.cat) ? 4 : -1;
      if (o.who === 'family' && ['sea', 'museum', 'culture'].includes(d.cat)) s += 1;
      if (o.who === 'seniors' && HARD.includes(d.cat)) s -= 2;
      if (o.who === 'friends' && ['desert', 'mountain', 'nature'].includes(d.cat)) s += 1;
      const dist = km(origin, d);
      s -= Math.min(4, dist / (o.days <= 3 ? 80 : 160));  // الرحلة القصيرة تفضّل القريب
      return { d, s, dist };
    }).sort((a, b) => b.s - a.s);
    // اختيار المحافظ أولًا ثم ترتيب أقرب جار
    const need = Math.min(scored.length, o.days * per);
    let pick = scored.slice(0, need);
    const route = []; let cur = origin; const left = pick.slice();
    while (left.length) {
      let bi = 0, bd = 1e9;
      left.forEach((x, i) => { const d = km(cur, x.d); if (d < bd) { bd = d; bi = i; } });
      const x = left.splice(bi, 1)[0]; route.push({ ...x, leg: bd }); cur = x.d;
    }
    // توزيع على الأيام مع سقف قيادة ~5 ساعات
    const days = []; let day = { items: [], drive: 0 }; cur = origin;
    route.forEach(x => {
      const leg = km(cur, x.d);
      if (day.items.length && (day.items.length >= per || day.drive + hrs(leg) > 5)) { days.push(day); day = { items: [], drive: 0 }; }
      day.drive += hrs(leg); day.items.push({ ...x, leg }); cur = x.d;
    });
    if (day.items.length) days.push(day);
    return { days: days.slice(0, o.days), dropped: days.slice(o.days).reduce((n, d) => n + d.items.length, 0), origin };
  }

  function stayFor(day) {
    const g = day.items[day.items.length - 1].d.gov;
    const l = (typeof HOTELS !== 'undefined' && HOTELS[g]) || [];
    return l.slice(0, 3).map(h => h.n);
  }

  function render(o, r) {
    const cat = (k) => (CATEGORIES[k] || {}).label || '';
    let h = `<div class="pl-sum"><b>${o.days} ${o.days === 1 ? 'يوم' : 'أيام'}</b> · ${MONTHS[o.month - 1]} · ${esc(gname(o.base))} · ${WHO[o.who]} · ${PACE[o.pace][0]}</div>`;
    const khareef = o.month >= 6 && o.month <= 9;
    if (o.month >= 6 && o.month <= 9) h += '<p class="pl-warn">الصيف حار في معظم السلطنة، لذلك رتّبنا الجدول نحو ظفار (الخريف) والجبال والشواطئ. تجنّب الأنشطة الخارجية وقت الظهيرة.</p>';
    if (o.acc) h += '<p class="pl-warn">استبعدنا الصحراء والجبال. تأكّد من تهيئة كل موقع (مواقف، ممرات، مرافق) قبل الذهاب؛ لا نملك بيانات رسمية مؤكدة.</p>';
    r.days.forEach((dy, i) => {
      const stay = stayFor(dy);
      h += `<article class="pl-day"><header><span class="pl-n">اليوم ${i + 1}</span><span class="pl-meta">قيادة تقريبية: ${fmtH(dy.drive)}</span></header><ol>`;
      dy.items.forEach(x => {
        const d = x.d;
        h += `<li><a href="destination.html?id=${encodeURIComponent(d.id)}"><b>${esc(d.name)}</b></a> <span class="pl-tag">${esc(cat(d.cat))} · ${esc(gname(d.gov))}</span>
          <div class="pl-s">${esc(d.summary || '')}</div>
          <div class="pl-m">${d.duration ? 'المدة: ' + esc(d.duration) + ' · ' : ''}${d.bestTime ? 'الأفضل: ' + esc(d.bestTime) : ''}</div>
          ${x.leg > 5 ? `<div class="pl-m">من النقطة السابقة: نحو ${Math.round(x.leg)} كم (${fmtH(hrs(x.leg))})</div>` : ''}
          ${d.id === 'masirah' ? '<div class="pl-m">الوصول بالعبارة من شنة: <a href="ferry.html">المواعيد والأسعار</a></div>' : ''}
          ${(d.tips && d.tips[0]) ? `<div class="pl-m">نصيحة: ${esc(d.tips[0])}</div>` : ''}</li>`;
      });
      h += '</ol>';
      if (stay.length) h += `<p class="pl-stay">أمثلة مبيت قرب المحطة الأخيرة: ${stay.map(esc).join('، ')} <small>(للمثال فقط؛ تحقق من التوفر والسعر)</small></p>`;
      h += '</article>';
    });
    if (r.dropped) h += `<p class="pl-warn">لم تتسع ${r.dropped} وجهات لعدد أيامك؛ زد الأيام أو اختر إيقاعًا مكثفًا لتشملها.</p>`;
    h += '<p class="pl-note">المسافات والأزمنة تقديرية. تحقق من مواعيد العمل والطقس قبل الانطلاق.</p>';
    h += '<div class="pl-act"><button class="btn small" id="pl-print" type="button">طباعة</button> <button class="btn small" id="pl-share" type="button">نسخ / مشاركة</button> <button class="btn small" id="pl-redo" type="button">تعديل الإجابات</button> <button class="btn small" id="pl-save" type="button">حفظ الجدول ★ بلس</button> <input type="date" id="pl-start" aria-label="تاريخ بداية الرحلة"> <button class="btn small" id="pl-ics" type="button">تصدير للتقويم ★ بلس</button></div><p class="pl-note" id="pl-save-msg" role="status"></p>';
    const out = $('pl-out'); out.innerHTML = h; out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('pl-print').onclick = () => window.print();
    $('pl-redo').onclick = () => $('pl-form').scrollIntoView({ behavior: 'smooth' });
    $('pl-share').onclick = async () => {
      const t = 'جدولي في عُمان\n' + r.days.map((dy, i) => 'اليوم ' + (i + 1) + ': ' + dy.items.map(x => x.d.name).join(' ← ')).join('\n');
      try { if (navigator.share) await navigator.share({ title: 'جدولي في عُمان', text: t }); else { await navigator.clipboard.writeText(t); $('pl-share').textContent = 'تم النسخ'; } } catch (e) {}
    };
    $('pl-save').onclick = () => savePlan(o);
    $('pl-ics').onclick = () => exportIcs(o, r);
    try { localStorage.setItem('planner_last', JSON.stringify({ ...o, int: [...o.int] })); } catch (e) {}
  }

  function chips(id, map, single, key) {
    const box = $(id);
    box.innerHTML = Object.keys(map).map(k => `<button type="button" class="chip" data-k="${k}">${esc(Array.isArray(map[k]) ? map[k][0] : (map[k].label || map[k]))}</button>`).join('');
    const sync = () => box.querySelectorAll('.chip').forEach(b => b.classList.toggle('on', single ? st[key] === b.dataset.k : st.int.has(b.dataset.k)));
    box.onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      if (single) st[key] = b.dataset.k; else { st.int.has(b.dataset.k) ? st.int.delete(b.dataset.k) : st.int.add(b.dataset.k); }
      sync();
    };
    sync();
  }

  /* ===== حفظ الجداول (عُمان بلس) ===== */
  const PLUS_LINK = '<a href="plus.html">فعّل عُمان بلس</a>';
  function planTitle(o) {
    const g = GOVERNORATES.find(x => x.id === o.base);
    return (o.days + ' أيام من ' + (g ? g.name : '') + ' — ' + MONTHS[o.month - 1]).slice(0, 80);
  }
  async function savePlan(o) {
    const m = $('pl-save-msg'); m.style.color = '';
    if (!window.PLUS) { m.textContent = 'تعذّر تحميل الخدمة.'; return; }
    const s = await PLUS.status();
    if (s.offline) { m.textContent = 'تعذّر الاتصال بالخدمة. حاول لاحقًا.'; return; }
    if (!s.logged) { m.innerHTML = 'سجّل دخولك من <a href="account.html">حسابي</a> ثم احفظ جدولك. الحفظ لأعضاء عُمان بلس.'; return; }
    if (!s.plus) { m.innerHTML = 'حفظ الجداول لأعضاء بلس. ' + PLUS_LINK + ' لتحفظ جدولك وترجع له من أي جهاز.'; return; }
    const sb = await PLUS.client();
    const { error } = await sb.from('saved_plans').insert({ title: planTitle(o), data: { ...o, int: [...o.int] } });
    if (error) { m.textContent = 'تعذّر الحفظ. حاول مرة أخرى.'; return; }
    m.textContent = 'تم حفظ الجدول في حسابك ✓'; loadSaved();
  }
  async function exportIcs(o, r) {
    const m = $('pl-save-msg'); m.style.color = '';
    const st0 = $('pl-start').value;
    if (!st0) { m.textContent = 'اختر تاريخ بداية الرحلة أولًا.'; return; }
    if (!window.PLUS) { m.textContent = 'تعذّر تحميل الخدمة.'; return; }
    const s = await PLUS.status();
    if (s.offline) { m.textContent = 'تعذّر الاتصال بالخدمة. حاول لاحقًا.'; return; }
    if (!s.plus) { m.innerHTML = 'التصدير للتقويم لأعضاء بلس. ' + PLUS_LINK; return; }
    const ymd = (dt) => dt.getUTCFullYear() + String(dt.getUTCMonth() + 1).padStart(2, '0') + String(dt.getUTCDate()).padStart(2, '0');
    const esc2 = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const b = new Date(st0 + 'T00:00:00Z');
    let L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Discover Oman//AR', 'CALSCALE:GREGORIAN'];
    r.days.forEach((dy, i) => {
      const a = new Date(b.getTime() + i * 864e5), z = new Date(a.getTime() + 864e5);
      L.push('BEGIN:VEVENT', 'UID:oman-' + ymd(b) + '-' + i + '@oman', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
        'DTSTART;VALUE=DATE:' + ymd(a), 'DTEND;VALUE=DATE:' + ymd(z),
        'SUMMARY:' + esc2('اليوم ' + (i + 1) + ': ' + dy.items.map(x => x.d.name).join(' ← ')),
        'DESCRIPTION:' + esc2(dy.items.map(x => x.d.name + (x.d.duration ? ' (' + x.d.duration + ')' : '')).join('\n')), 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    const blob = new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'oman-trip.ics'; document.body.appendChild(a); a.click(); a.remove();
    m.textContent = 'تم تنزيل ملف التقويم ✓';
  }
  async function loadSaved() {
    const box = $('pl-saved'); if (!box || !window.PLUS) return;
    const s = await PLUS.status();
    if (!s.plus) { box.hidden = true; return; }
    const sb = await PLUS.client();
    const { data } = await sb.from('saved_plans').select('id,title,data,created_at').order('created_at', { ascending: false });
    box.hidden = false;
    box.innerHTML = '<h3>جداولي المحفوظة</h3>' + ((data || []).length ? data.map(x => `<div class="pl-day" data-id="${x.id}" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1;min-width:160px">${esc(x.title)}</b><button class="btn small" data-a="open" type="button">فتح الجدول</button><button class="btn small ghost" data-a="del" type="button">حذف</button></div>`).join('') : '<p class="muted">ما عندك جداول محفوظة بعد.</p>');
    box.onclick = async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const id = b.closest('[data-id]').dataset.id, row = (data || []).find(x => x.id === id);
      if (b.dataset.a === 'del') { if (confirm('حذف هذا الجدول؟')) { await sb.from('saved_plans').delete().eq('id', id); loadSaved(); } return; }
      const d = row.data;
      $('pl-days').value = d.days; $('pl-dv').textContent = d.days; $('pl-month').value = String(d.month); $('pl-base').value = d.base; $('pl-acc').checked = !!d.acc;
      st.int = new Set(d.int || []); st.who = d.who || st.who; st.pace = d.pace || st.pace;
      chips('pl-int', CATEGORIES, false); chips('pl-who', WHO, true, 'who'); chips('pl-pace', PACE, true, 'pace');
      const o = { days: +d.days, month: +d.month, base: d.base, int: new Set(st.int), who: st.who, pace: st.pace, acc: !!d.acc };
      render(o, build(o));
    };
  }

  let _i = 0;
  function init() {
    if (_i++) return;
    $('pl-month').innerHTML = MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
    $('pl-month').value = String(new Date().getMonth() + 1);
    $('pl-base').innerHTML = GOVERNORATES.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('');
    $('pl-base').value = 'muscat';
    chips('pl-int', CATEGORIES, false); chips('pl-who', WHO, true, 'who'); chips('pl-pace', PACE, true, 'pace');
    $('pl-days').oninput = () => { $('pl-dv').textContent = $('pl-days').value; };
    loadSaved();
    $('pl-form').onsubmit = (e) => {
      e.preventDefault();
      const o = { days: +$('pl-days').value, month: +$('pl-month').value, base: $('pl-base').value, int: new Set(st.int), who: st.who, pace: st.pace, acc: $('pl-acc').checked };
      render(o, build(o));
    };
  }
  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
})();
