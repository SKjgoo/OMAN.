(function () {
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gname = (id) => (GOVERNORATES.find(g => g.id === id) || {}).name || '';
  const maps = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('hp-list').innerHTML = ACCESS_PLACES.map(x => `<article class="hp-card">
      <div class="hp-img"><img src="images/access/${x.id}.jpg" alt="${esc(x.n)}" loading="lazy" onerror="this.parentNode.classList.add('empty');this.remove()"><span>مكان الصورة</span></div>
      <div class="hp-b"><b>${esc(x.n)}</b><span class="pl-tag">${esc(gname(x.g))} · غير مؤكد رسميًا</span>
      ${x.note ? `<div class="pl-m">${esc(x.note)}</div>` : ''}
      <a class="btn small" target="_blank" rel="noopener" href="${maps(x.n + ' ' + gname(x.g) + ' عُمان')}">الخريطة</a></div></article>`).join('');
  });
})();
