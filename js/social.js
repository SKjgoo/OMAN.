/* مشترك: صور البروفايل (profiles) — يعتمد على plus-core.js */
(function () {
  const cache = new Map(); // user_id -> avatar_path|null
  const url = (p) => PLUS.URL + '/storage/v1/object/public/photos/' + p;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function load(ids) {
    const need = [...new Set(ids.filter(Boolean))].filter(i => !cache.has(i));
    if (!need.length) return;
    try {
      const sb = await PLUS.client();
      for (let i = 0; i < need.length; i += 100) {
        const part = need.slice(i, i + 100);
        const { data } = await sb.from('profiles').select('user_id,avatar_path').in('user_id', part);
        part.forEach(id => cache.set(id, null));
        (data || []).forEach(r => cache.set(r.user_id, r.avatar_path || null));
      }
    } catch (e) { need.forEach(id => cache.set(id, null)); }
  }
  function av(userId, name, cls) {
    const p = cache.get(userId);
    const ini = esc((name || '?').trim().charAt(0).toUpperCase());
    return '<span class="av ' + (cls || '') + '">' + (p ? '<img loading="lazy" alt="" src="' + url(p) + '">' : ini) + '</span>';
  }
  // قصّ مربّع وتصغير إلى 256px
  async function square(file) {
    const bm = await createImageBitmap(file);
    const s = Math.min(bm.width, bm.height), c = document.createElement('canvas');
    c.width = c.height = 256;
    c.getContext('2d').drawImage(bm, (bm.width - s) / 2, (bm.height - s) / 2, s, s, 0, 0, 256, 256);
    return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
  }
  window.SOCIAL = { load, av, url, square, esc, set: (id, p) => cache.set(id, p), get: (id) => cache.get(id) };
})();
