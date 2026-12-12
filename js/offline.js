/* خرائط بدون إنترنت: تنزيل بلاطات المحافظة (z7 حتى z12 بحد أقصى) إلى كاش المتصفح */
(function () {
  const $ = (i) => document.getElementById(i);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CACHE = 'oman-tiles', MAXT = 600, MINZ = 7, MAXZ = 12, KB = 16;
  const KEY = 'offline_regions';
  const lsGet = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const lsSet = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  const tx = (lng, z) => Math.floor((lng + 180) / 360 * 2 ** z);
  const ty = (lat, z) => { const r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };

  function bbox(g) {
    const l = DESTINATIONS.filter(d => d.gov === g.id && d.lat);
    if (!l.length) return null;
    const pad = 0.3;
    return [Math.min(...l.map(d => d.lat)) - pad, Math.min(...l.map(d => d.lng)) - pad, Math.max(...l.map(d => d.lat)) + pad, Math.max(...l.map(d => d.lng)) + pad];
  }
  function tiles(b) {
    // أعلى تكبير لا يتجاوز الحد الأقصى لعدد البلاطات
    let top = MINZ, all = [];
    for (let z = MINZ; z <= MAXZ; z++) {
      const x0 = tx(b[1], z), x1 = tx(b[3], z), y0 = ty(b[2], z), y1 = ty(b[0], z);
      const part = [];
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) part.push(`/osm/${z}/${x}/${y}.png`);
      if (all.length + part.length > MAXT && z > MINZ) break;
      all = all.concat(part); top = z;
    }
    return { urls: all, top };
  }
  const regions = GOVERNORATES.map(g => { const b = bbox(g); if (!b) return null; const t = tiles(b); return { g, urls: t.urls, top: t.top }; }).filter(Boolean);

  async function download(r, bar, btn, msg) {
    if (!('caches' in window)) { msg.textContent = 'متصفحك لا يدعم الحفظ دون إنترنت.'; return; }
    const c = await caches.open(CACHE);
    btn.disabled = true; let done = 0, fail = 0, i = 0;
    const next = async () => {
      while (i < r.urls.length && fail < 8) {
        const u = r.urls[i++];
        try {
          if (!(await c.match(u))) {
            const res = await fetch(u);
            if (!res.ok || !/image/.test(res.headers.get('content-type') || '')) throw 0;
            await c.put(u, res);
          }
          fail = 0;
        } catch (e) { fail++; }
        done++; bar.style.width = Math.round(done / r.urls.length * 100) + '%';
        msg.textContent = 'جارٍ التنزيل… ' + done + ' / ' + r.urls.length;
        await new Promise(s => setTimeout(s, 60));
      }
    };
    await Promise.all([next(), next(), next()]);
    if (fail >= 8) { msg.textContent = 'تعذّر التنزيل. تأكد من الاتصال وحاول مرة أخرى.'; btn.disabled = false; return; }
    const s = lsGet(); s[r.g.id] = Date.now(); lsSet(s); draw();
  }
  async function remove(r) {
    const s = lsGet(); delete s[r.g.id]; lsSet(s);
    const keep = new Set(); regions.forEach(x => { if (s[x.g.id]) x.urls.forEach(u => keep.add(u)); });
    const c = await caches.open(CACHE);
    for (const u of r.urls) if (!keep.has(u)) await c.delete(u);
    draw();
  }
  function draw() {
    const s = lsGet();
    const box = $('hp-list'); box.innerHTML = '';
    regions.forEach(r => {
      const on = !!s[r.g.id], mb = Math.max(1, Math.round(r.urls.length * KB / 1024));
      const el = document.createElement('article'); el.className = 'hp-card';
      el.innerHTML = `<div class="hp-b"><b>${esc(r.g.name)}</b>
        <span class="pl-tag">نحو ${mb} ميجابايت · حتى تكبير ${r.top}${on ? ' · تم التنزيل' : ''}</span>
        <div style="width:100%;height:6px;background:var(--surface-2);border-radius:4px;overflow:hidden"><div class="of-bar" style="height:100%;width:${on ? 100 : 0}%;background:var(--brand)"></div></div>
        <div class="pl-m of-msg"></div>
        <button class="btn small of-btn" type="button">${on ? 'حذف' : 'تنزيل'}</button></div>`;
      const bar = el.querySelector('.of-bar'), btn = el.querySelector('.of-btn'), msg = el.querySelector('.of-msg');
      btn.onclick = async () => {
        if (on) return remove(r);
        const have = Object.keys(lsGet()).filter(k => lsGet()[k]).length;
        if (have >= 1) {
          const st = window.PLUS ? await PLUS.status() : { plus: false };
          if (!st.plus) { msg.innerHTML = 'المجاني ينزّل محافظة واحدة. لتنزيل كل المحافظات <a href="plus.html">فعّل عُمان بلس</a>.'; return; }
        }
        download(r, bar, btn, msg);
      };
      box.appendChild(el);
    });
  }
  document.addEventListener('DOMContentLoaded', async () => {
    draw();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); const e = await navigator.storage.estimate(); if (e && e.quota) $('of-store').textContent = 'المساحة المتاحة في المتصفح: نحو ' + Math.round((e.quota - e.usage) / 1048576) + ' ميجابايت.'; } catch (x) {}
  });
})();
