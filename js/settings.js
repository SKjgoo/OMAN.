(function () {
  const $ = (id) => document.getElementById(id);
  const rd = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  const wr = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} if (window.FX_APPLY) FX_APPLY(); };
  const NAMES = { default: ['اللون الأصلي', '#3a75d0'], green: ['لون أخضر', '#1f7a4d'], red: ['لون أحمر', '#b3262d'], gold: ['لون ذهبي', '#a9741a'], purple: ['لون بنفسجي', '#6b3fa0'], teal: ['لون تركوازي', '#0f7c86'], pink: ['لون وردي', '#c2357a'] };

  function marks() {
    const th = rd('theme', null); const mode = th === 'dark' || th === 'light' ? th : 'auto';
    $('st-mode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
    const f = rd('fx_font', 'cairo'); $('st-font').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === f));
    const a = rd('fx_accent', 'default');
    $('st-colors').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === a));
    const sz = rd('fx_size', '100'); $('st-size').value = sz; $('st-size-v').textContent = sz + '%';
    $('st-prev').style.fontSize = '';
    $('st-bold').checked = rd('fx_bold') === '1'; $('st-contrast').checked = rd('fx_contrast') === '1';
    $('st-sound').checked = rd('fx_sound', '1') === '1'; $('st-vib').checked = rd('fx_vib', '1') === '1';
    $('st-anim').checked = rd('fx_anim', '1') !== '0'; $('st-splash').checked = rd('fx_splash', '1') !== '0';
    if (/^#[0-9a-f]{6}$/i.test(a)) $('st-custom').value = a;
  }
  function setMode(v) {
    const sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (v === 'auto') { try { localStorage.removeItem('theme'); } catch (e) {} document.documentElement.setAttribute('data-theme', sys); }
    else if (window.setTheme) setTheme(v); else { wr('theme', v); document.documentElement.setAttribute('data-theme', v); }
    if (window.FX_APPLY) FX_APPLY(); marks();
  }
  $('st-colors').innerHTML = Object.keys(NAMES).map(k => `<button type="button" data-v="${k}" aria-label="${NAMES[k][0]}"><i style="background:${NAMES[k][1]}"></i><span>${NAMES[k][0]}</span></button>`).join('');
  $('st-colors').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; wr('fx_accent', b.dataset.v === 'default' ? null : b.dataset.v); marks(); };
  $('st-custom').oninput = (e) => { wr('fx_accent', e.target.value); marks(); };
  $('st-mode').onclick = (e) => { const b = e.target.closest('button'); if (b) setMode(b.dataset.v); };
  $('st-font').onclick = (e) => { const b = e.target.closest('button'); if (b) { wr('fx_font', b.dataset.v === 'cairo' ? null : b.dataset.v); marks(); } };
  $('st-size').oninput = (e) => { wr('fx_size', e.target.value === '100' ? null : e.target.value); $('st-size-v').textContent = e.target.value + '%'; };
  const sw = (id, key, onVal, offVal, after) => { $(id).onchange = (e) => { wr(key, e.target.checked ? onVal : offVal); if (after) after(e.target.checked); }; };
  sw('st-bold', 'fx_bold', '1', null); sw('st-contrast', 'fx_contrast', '1', null);
  sw('st-sound', 'fx_sound', '1', '0', (v) => { if (window.FX) { FX.setSound(v); if (v) FX.play('on'); } });
  sw('st-vib', 'fx_vib', '1', '0', (v) => { if (v && window.FX) FX.buzz(30); });
  sw('st-anim', 'fx_anim', '1', '0'); sw('st-splash', 'fx_splash', '1', '0');
  $('st-test').onclick = () => { if (window.FX) { FX.play('open'); FX.buzz(20); } };
  $('st-reset').onclick = () => {
    if (!confirm('إعادة كل الإعدادات للأصل؟')) return;
    ['fx_size', 'fx_font', 'fx_bold', 'fx_contrast', 'fx_accent', 'fx_sound', 'fx_vib', 'fx_anim', 'fx_splash'].forEach(k => wr(k, null));
    if (window.FX) FX.setSound(true); setMode('auto');
  };
  marks();
})();
