/* طقس الوجهة + مشاركة الموقع (مجانية) */
document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id');
  const d = (typeof DESTINATIONS !== 'undefined' ? DESTINATIONS : []).find(x => x.id === id);
  const sec = document.getElementById('wx-sec');
  if (!d || !sec || d.lat == null) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* كلمات قصيرة تُترجم من جدول خاص (القاموس العام يستبدل النصوص الجزئية فيخرّب كلمات مثل مطرح) */
  const wxt = (k) => { try { const l = typeof getLang === 'function' ? getLang() : 'ar'; return (l !== 'ar' && window.WX_I18N && WX_I18N[l] && WX_I18N[l][k]) || k; } catch (e) { return k; } };
  const WMO = (c) => wxt(c === 0 ? 'صافٍ' : c <= 2 ? 'صافٍ غالبًا' : c === 3 ? 'غائم' : c <= 48 ? 'ضباب' : c <= 57 ? 'رذاذ' : c <= 67 ? 'مطر' : c <= 77 ? 'ثلج' : c <= 82 ? 'زخات مطر' : c >= 95 ? 'عواصف رعدية' : 'متقلب');
  const icon = (c) => c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 82 ? '🌧️' : c >= 95 ? '⛈️' : '🌥️';
  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const hm = (s) => (s || '').slice(11, 16);

  async function weather() {
    const key = 'wx_' + id;
    try { const c = JSON.parse(sessionStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 30 * 60 * 1000) return c.d; } catch (e) { /* */ }
    const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + d.lat + '&longitude=' + d.lng +
      '&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&forecast_days=3&timezone=auto';
    const r = await fetch(u); if (!r.ok) throw new Error('wx');
    const j = await r.json();
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: j })); } catch (e) { /* */ }
    return j;
  }
  function drawWeather(j) {
    const c = j.current, dl = j.daily;
    const rows = dl.time.map((t, i) => {
      const dt = new Date(t + 'T12:00:00');
      return '<div class="wx-day"><b>' + wxt(i === 0 ? 'اليوم' : i === 1 ? 'غدًا' : DAYS[dt.getDay()]) + '</b><span class="wx-ic">' + icon(dl.weather_code[i]) + '</span><span>' +
        Math.round(dl.temperature_2m_max[i]) + '° / ' + Math.round(dl.temperature_2m_min[i]) + '°</span><small>' + wxt('احتمال المطر') + ' ' + '<bdi dir="ltr">' + (dl.precipitation_probability_max[i] == null ? '—' : dl.precipitation_probability_max[i] + '%') + '</bdi>' + '</small></div>';
    }).join('');
    return '<div class="wx-now"><span class="wx-big">' + icon(c.weather_code) + ' ' + Math.round(c.temperature_2m) + '°</span><div><b>' + WMO(c.weather_code) + '</b><br><small>' + wxt('الرياح') + ' ' + Math.round(c.wind_speed_10m) + ' ' + wxt('كم/س') + '</small></div>' +
      '<div class="wx-sun"><small>' + wxt('الشروق') + '</small> <b>' + hm(dl.sunrise[0]) + '</b><br><small>' + wxt('الغروب') + '</small> <b>' + hm(dl.sunset[0]) + '</b></div></div><div class="wx-days">' + rows + '</div>' +
      '<p class="muted" style="font-size:.78rem;margin:8px 0 0">مصدر البيانات: Open-Meteo. توقعات تقريبية، تأكد من الطقس قبل الرحلات البعيدة.</p>';
  }
  sec.hidden = false;
  sec.innerHTML = '<div class="container"><div class="section-head"><div><span class="kicker">قبل ما تروح</span><h2>الطقس والشروق والغروب</h2></div></div>' +
    '<div class="pl-card" id="wx-box"><p class="muted">جارٍ التحميل…</p></div>' +
    '<div class="pl-card" style="margin-top:12px"><b>رحلة بعيدة؟ شارك موقعك</b><p class="muted" style="margin:6px 0 10px">أرسل موقعك الحالي لشخص تثق فيه قبل ما تدخل منطقة بعيدة أو بدون تغطية. الموقع يُرسل من جهازك مباشرة ولا نحفظه.</p>' +
    '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="sh-wa" type="button">أرسل موقعي عبر واتساب</button><button class="btn light" id="sh-cp" type="button">نسخ رابط موقعي</button></div>' +
    '<p class="up-msg" id="sh-msg" aria-live="polite" style="margin-top:8px"></p><p class="muted" style="font-size:.8rem;margin:6px 0 0">في الطوارئ اتصل بـ 9999.</p></div></div>';
  weather().then(j => { document.getElementById('wx-box').innerHTML = drawWeather(j); })
    .catch(() => { document.getElementById('wx-box').innerHTML = '<p class="muted">تعذّر تحميل الطقس الآن. حاول لاحقًا.</p>'; });

  const msg = document.getElementById('sh-msg');
  function locate() {
    return new Promise((res, rej) => {
      if (!navigator.geolocation) return rej(new Error('nogeo'));
      navigator.geolocation.getCurrentPosition(p => res(p), e => rej(e), { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    });
  }
  async function build() {
    msg.className = 'up-msg'; msg.textContent = 'جارٍ تحديد موقعك…';
    try {
      const p = await locate();
      const la = p.coords.latitude.toFixed(5), ln = p.coords.longitude.toFixed(5);
      const t = new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
      msg.textContent = '';
      return 'أنا الحين قرب «' + d.name + '».\nموقعي: https://maps.google.com/?q=' + la + ',' + ln + '\nالدقة تقريبًا ' + Math.round(p.coords.accuracy) + ' متر · ' + t;
    } catch (e) {
      msg.textContent = e && e.code === 1 ? 'ما سمحت للموقع. فعّل إذن الموقع للمتصفح وحاول مرة ثانية.' : 'تعذّر تحديد موقعك. تأكد من تشغيل الموقع (GPS).';
      return null;
    }
  }
  document.getElementById('sh-wa').onclick = async () => { const t = await build(); if (t) window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); };
  document.getElementById('sh-cp').onclick = async () => {
    const t = await build(); if (!t) return;
    try { await navigator.clipboard.writeText(t); msg.style.color = '#14532d'; msg.textContent = 'تم نسخ موقعك ✓'; } catch (e) { msg.textContent = t; }
  };
});
