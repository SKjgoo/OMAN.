/* تجربة التطبيق: أصوات، اهتزاز، حركات، شاشة بداية */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  let soundOn = get('fx_sound', '1') === '1';
  let ctx;
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(f, t0, dur, type, vol, slideTo) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const SND = {
    tap() { tone(640, 0, 0.07, 'sine', 0.05, 520); },
    nav() { tone(300, 0, 0.16, 'triangle', 0.04, 620); },
    on() { tone(520, 0, 0.08, 'sine', 0.05); tone(780, 0.07, 0.12, 'sine', 0.05); },
    off() { tone(520, 0, 0.08, 'sine', 0.04); tone(360, 0.07, 0.12, 'sine', 0.04); },
    open() { tone(420, 0, 0.1, 'sine', 0.04); tone(630, 0.08, 0.14, 'sine', 0.04); }
  };
  function play(n) { if (soundOn && SND[n]) SND[n](); }
  function buzz(ms) { if (soundOn && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }
  window.FX = { play, buzz };

  /* موجة اللمس */
  function ripple(el, x, y) {
    if (reduce) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.6;
    const i = document.createElement('i'); i.className = 'fx-rip';
    i.style.cssText = `width:${s}px;height:${s}px;left:${x - r.left - s / 2}px;top:${y - r.top - s / 2}px`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.classList.add('fx-host'); el.appendChild(i); setTimeout(() => i.remove(), 600);
  }
  const SEL = '.btn,button,.chip,.hm-card,.dest-card,.nav a,.rail a,.bn a,a.card,.dc';
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(SEL); if (!el || el.disabled || el.id === 'fx-snd') return;
    ripple(el, e.clientX, e.clientY);
  }, { passive: true });

  document.addEventListener('click', (e) => {
    if (e.target.closest('#fx-snd')) return;
    const a = e.target.closest('a[href]');
    const cb = e.target.closest('input[type=checkbox],input[type=radio]');
    if (cb) { play(cb.checked ? 'on' : 'off'); buzz(10); return; }
    const fav = e.target.closest('#fav'); if (fav) { setTimeout(() => play(fav.getAttribute('aria-pressed') === 'true' ? 'on' : 'off'), 0); buzz(15); return; }
    if (a) {
      const u = a.getAttribute('href');
      const internal = a.origin === location.origin && !a.target && !a.hasAttribute('download') && !/^(#|mailto:|tel:|javascript:)/.test(u) && a.pathname !== location.pathname + 'x';
      if (internal && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0 && !(a.pathname === location.pathname && a.hash)) {
        play('nav'); buzz(8);
        if (!reduce) { e.preventDefault(); document.body.classList.add('fx-leave'); setTimeout(() => { location.href = a.href; }, 140); }
        return;
      }
      play('tap'); return;
    }
    if (e.target.closest('button,.chip,summary,[role=button]')) { play('tap'); buzz(8); }
  });

  /* ظهور تدريجي عند التمرير */
  function reveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    const io = reveal.io || (reveal.io = new IntersectionObserver((es) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('fx-in'); io.unobserve(en.target); } }), { threshold: 0.08 }));
    document.querySelectorAll('.panel,.hm-card,.pl-day,.act,.sec-card,.feat,.cmt-card').forEach(el => {
      if (el.dataset.fx) return; el.dataset.fx = 1;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) return;
      el.classList.add('fx-rv'); io.observe(el);
    });
  }

  /* زر الصوت */
  function sndBtn() {
    const b = document.createElement('button'); b.id = 'fx-snd'; b.type = 'button';
    b.setAttribute('aria-label', 'الصوت'); b.textContent = soundOn ? '🔊' : '🔇';
    b.onclick = () => { soundOn = !soundOn; try { localStorage.setItem('fx_sound', soundOn ? '1' : '0'); } catch (e) {} b.textContent = soundOn ? '🔊' : '🔇'; if (soundOn) { play('on'); buzz(10); } };
    document.body.appendChild(b);
  }

  /* شاشة البداية (عند فتح التطبيق فقط) */
  function splash() {
    if (!standalone || reduce) return;
    try { if (sessionStorage.getItem('fx_splash')) return; sessionStorage.setItem('fx_splash', '1'); } catch (e) {}
    const s = document.createElement('div'); s.id = 'fx-splash';
    s.innerHTML = '<img src="images/icon-192.png" alt=""><b>أرشدني</b><span>دليلك السياحي في عُمان</span>';
    document.body.appendChild(s);
    setTimeout(() => { s.classList.add('out'); setTimeout(() => s.remove(), 450); }, 900);
  }

  window.addEventListener('pageshow', (e) => { document.body.classList.remove('fx-leave'); });
  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('fx-enter');
    sndBtn(); splash(); reveal(); setTimeout(reveal, 600); setTimeout(reveal, 1800);
  });
})();
