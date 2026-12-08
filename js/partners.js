/* طلبات الرحلات الجبلية والسيارات والمرشدين + تسجيل المزوّدين (تُرسل بالبريد عبر FormSubmit) */
(function () {
  const $ = (i) => document.getElementById(i);
  const opt = (a) => a.map(x => `<option>${x}</option>`).join('');
  const f = (id, label, html) => `<div class="pl-q"><label for="${id}">${label}</label>${html}</div>`;
  const inp = (id, type, extra) => `<input id="${id}" type="${type || 'text'}" ${extra || ''}>`;
  const govs = GOVERNORATES.map(g => g.name);
  const T = {
    hike: ['اطلب عرض سعر لرحلة جبلية. سنرسل طلبك لمنظّمي الرحلات ويرجعون لك بالسعر وطرق الدفع.',
      f('pt-a1', 'المنطقة المفضلة', `<select id="pt-a1">${opt(govs)}</select>`) +
      f('pt-a2', 'عدد الأشخاص', inp('pt-a2', 'number', 'min="1" max="100" value="2"')) +
      f('pt-a3', 'التاريخ المتوقع', inp('pt-a3', 'date')) +
      f('pt-a4', 'مستوى الصعوبة', `<select id="pt-a4">${opt(['سهل', 'متوسط', 'صعب', 'لا أعرف'])}</select>`)],
    car: ['اطلب سيارة للإيجار، وترجع لك الشركات بالسعر والشروط.',
      f('pt-a1', 'مكان الاستلام', `<select id="pt-a1">${opt(['مطار مسقط', 'مسقط', 'صلالة', 'صحار', 'نزوى', 'أخرى'])}</select>`) +
      f('pt-a2', 'نوع السيارة', `<select id="pt-a2">${opt(['اقتصادية', 'عائلية', 'دفع رباعي', 'لا فرق'])}</select>`) +
      f('pt-a3', 'من تاريخ', inp('pt-a3', 'date')) + f('pt-a4', 'إلى تاريخ', inp('pt-a4', 'date'))],
    guide: ['اطلب مرشدًا سياحيًا مرخّصًا، وسنوصل طلبك للمرشدين المتاحين.',
      f('pt-a1', 'المنطقة', `<select id="pt-a1">${opt(govs)}</select>`) +
      f('pt-a2', 'اللغة المطلوبة', `<select id="pt-a2">${opt(['العربية', 'English', 'Deutsch', 'Français', 'हिन्दी', 'Русский', '中文', 'أخرى'])}</select>`) +
      f('pt-a3', 'التاريخ', inp('pt-a3', 'date')) + f('pt-a4', 'عدد الأيام', inp('pt-a4', 'number', 'min="1" max="30" value="1"'))],
    join: ['هل تقدّم رحلات جبلية أو تأجير سيارات أو إرشادًا سياحيًا؟ سجّل بياناتك ونتواصل معك. اذكر الترخيص إن وجد.',
      f('pt-a1', 'نوع الخدمة', `<select id="pt-a1">${opt(['رحلات جبلية', 'تأجير سيارات', 'إرشاد سياحي', 'أخرى'])}</select>`) +
      f('pt-a2', 'اسم الشركة أو النشاط', inp('pt-a2', 'text', 'maxlength="100"')) +
      f('pt-a3', 'رقم الترخيص (إن وجد)', inp('pt-a3', 'text', 'maxlength="60"')) +
      f('pt-a4', 'طرق الدفع المتاحة', inp('pt-a4', 'text', 'maxlength="120" placeholder="نقدًا، تحويل بنكي، بطاقة..."'))]
  };
  const L = { hike: ['المنطقة', 'عدد الأشخاص', 'التاريخ', 'الصعوبة'], car: ['الاستلام', 'نوع السيارة', 'من', 'إلى'], guide: ['المنطقة', 'اللغة', 'التاريخ', 'الأيام'], join: ['الخدمة', 'النشاط', 'الترخيص', 'طرق الدفع'] };
  const N = { hike: 'رحلة جبلية', car: 'تأجير سيارة', guide: 'مرشد سياحي', join: 'تسجيل مزوّد' };
  let cur = 'hike';
  function show(k) {
    cur = k;
    $('pt-intro').textContent = T[k][0]; $('pt-fields').innerHTML = T[k][1];
    document.querySelectorAll('#pt-tabs .chip').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    $('pt-msg').textContent = '';
  }
  document.addEventListener('DOMContentLoaded', () => {
    show('hike');
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { show(b.dataset.go); $('pt-form').scrollIntoView({ behavior: 'smooth' }); } });
    $('pt-tabs').onclick = (e) => { const b = e.target.closest('.chip'); if (b) show(b.dataset.k); };
    $('pt-form').onsubmit = async (e) => {
      e.preventDefault();
      const U = (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.upload) || {};
      const m = $('pt-msg');
      if (!U.email) { m.textContent = 'الإرسال غير مفعّل بعد. حاول لاحقًا.'; return; }
      const fd = new FormData();
      fd.append('_subject', 'طلب جديد: ' + N[cur]); fd.append('_captcha', 'false'); fd.append('_template', 'box');
      fd.append('الاسم', $('pt-name').value.trim()); fd.append('التواصل', $('pt-contact').value.trim());
      L[cur].forEach((l, i) => fd.append(l, ($('pt-a' + (i + 1)) || {}).value || ''));
      fd.append('ملاحظات', $('pt-note').value.trim());
      $('pt-send').disabled = true; m.textContent = 'جارٍ الإرسال…';
      try { await fetch('https://formsubmit.co/' + encodeURIComponent(U.email), { method: 'POST', body: fd, mode: 'no-cors' }); m.textContent = 'وصل طلبك، سنتواصل معك قريبًا.'; $('pt-form').reset(); show(cur); m.textContent = 'وصل طلبك، سنتواصل معك قريبًا.'; }
      catch (x) { m.textContent = 'تعذّر الإرسال. حاول مرة ثانية.'; }
      $('pt-send').disabled = false;
    };
  });
})();
