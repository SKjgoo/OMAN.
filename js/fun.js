(function () {
  const $ = (i) => document.getElementById(i);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gname = (id) => (GOVERNORATES.find(g => g.id === id) || {}).name || '';
  const maps = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const TL = { zoo: 'حيوانات وأحياء مائية', garden: 'حديقة', fun: 'ألعاب وملاهي' };
  let type = 'all';
  function draw() {
    const g = $('hp-gov').value;
    const l = FUN_PLACES.filter(x => (g === 'all' || x.g === g) && (type === 'all' || x.t === type));
    let h = l.map(x => `<article class="hp-card">
      <div class="hp-img"><img src="images/fun/${x.id}.jpg" alt="${esc(x.n)}" loading="lazy" onerror="this.parentNode.classList.add('empty');this.remove()"><span>مكان الصورة</span></div>
      <div class="hp-b"><b>${esc(x.n)}</b><span class="pl-tag">${TL[x.t]} · ${esc(gname(x.g))}</span>
      ${x.note ? `<div class="pl-m">${esc(x.note)}</div>` : ''}
      <a class="btn small" target="_blank" rel="noopener" href="${maps(x.n + ' ' + gname(x.g) + ' عُمان')}">الخريطة</a></div></article>`).join('');
    if (!l.length) h = '<p class="pl-note">لا توجد نتائج في القائمة لهذا الاختيار.</p>';
    $('hp-list').innerHTML = h;
  }
  document.addEventListener('DOMContentLoaded', () => {
    $('hp-gov').innerHTML = '<option value="all">كل المحافظات</option>' + GOVERNORATES.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('');
    $('hp-gov').onchange = draw;
    $('hp-type').onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; type = b.dataset.k; document.querySelectorAll('#hp-type .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    draw();
  });
})();
