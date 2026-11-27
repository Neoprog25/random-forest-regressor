/* Taqdimot dvigateli: masshtab, navigatsiya, skript paneli, yordamchi funksiyalar */
(function () {
  'use strict';
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const TEAM = (window.CONFIG && CONFIG.TEAM) || [];
  const N = slides.length;

  const Deck = {
    cur: -1, handlers: {}, timers: [], loops: [],
    on(n, h) { this.handlers[n] = h; },
    // Slayd almashganda avtomatik to'xtatiladigan taymerlar
    timeout(fn, ms) { const id = setTimeout(fn, ms); this.timers.push(id); return id; },
    loop(fn) { // fn(dt) false qaytarsa — to'xtaydi
      const token = { alive: true }; this.loops.push(token);
      let last = performance.now();
      const step = (t) => { if (!token.alive) return; const dt = Math.min(64, t - last); last = t; if (fn(dt, t) === false) { token.alive = false; return; } requestAnimationFrame(step); };
      requestAnimationFrame(step); return token;
    },
    stopAll() { this.timers.forEach(clearTimeout); this.timers = []; this.loops.forEach(l => l.alive = false); this.loops = []; },
    playUrl() {
      if (CONFIG.PLAY_URL) return CONFIG.PLAY_URL;
      return new URL('play.html', location.href.split('#')[0]).href;
    }
  };
  window.Deck = Deck;

  /* ---------- Masshtab ---------- */
  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
    stage.style.transformOrigin = '50% 50%';
  }
  addEventListener('resize', fit); fit();

  /* ---------- Ma'ruzachi nishoni ---------- */
  slides.forEach((el, i) => {
    const sc = (window.SCRIPTS || [])[i];
    if (!sc) return;
    const b = document.createElement('div');
    b.className = 'badge';
    b.innerHTML = `🎤 <b>${esc(TEAM[sc.presenter] || '')}</b>`;
    el.appendChild(b);
  });

  /* ---------- Navigatsiya ---------- */
  function go(i, fromHash) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === Deck.cur) return;
    const prev = Deck.cur;
    if (prev >= 0) {
      const h = Deck.handlers[prev + 1];
      Deck.stopAll();
      if (h && h.leave) try { h.leave(slides[prev]); } catch (e) { console.error(e); }
      slides[prev].classList.remove('active');
      slides[prev].classList.toggle('prev', i > prev);
    }
    slides.forEach((s, k) => { if (k !== i && k !== prev) s.classList.remove('prev'); });
    Deck.cur = i;
    slides[i].classList.remove('prev');
    slides[i].classList.add('active');
    const h = Deck.handlers[i + 1];
    if (h && h.enter) try { h.enter(slides[i]); } catch (e) { console.error(e); }
    document.getElementById('count').textContent = `${i + 1} / ${N}`;
    document.getElementById('progress').style.width = `${(i + 1) / N * 100}%`;
    if (!fromHash) history.replaceState(null, '', '#' + (i + 1));
    renderNotes();
  }
  Deck.go = go;
  const next = () => go(Deck.cur + 1), prev = () => go(Deck.cur - 1);

  addEventListener('keydown', (e) => {
    const t = e.target;
    const inInput = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
    const k = e.key;
    if (k === 'PageDown') { e.preventDefault(); next(); return; }
    if (k === 'PageUp') { e.preventDefault(); prev(); return; }
    if (inInput && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown')) return;
    if (k === 'ArrowRight' || k === 'ArrowDown' || (k === ' ' && t.tagName !== 'BUTTON')) { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); prev(); }
    else if (k === 'n' || k === 'N') toggleNotes();
    else if (k === 'f' || k === 'F') toggleFs();
    else if (k === '?') document.getElementById('help').classList.toggle('show');
    else if (k === 'Escape') { document.getElementById('help').classList.remove('show'); document.getElementById('notes').classList.remove('show'); }
    else if (/^[0-9]$/.test(k)) go(k === '0' ? 9 : +k - 1);
    else if (k === 'Home') go(0); else if (k === 'End') go(N - 1);
  });

  // Barmoq bilan surish (faqat bo'sh joyda — slayder/kanvasda emas)
  let tx = null, ty = null;
  addEventListener('touchstart', (e) => {
    document.body.classList.add('touch');
    const t = e.target;
    if (t.closest('input,canvas,button,.ballzone')) { tx = null; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  addEventListener('touchend', (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
    tx = null;
  });

  document.getElementById('prevBtn').onclick = prev;
  document.getElementById('nextBtn').onclick = next;
  document.getElementById('notesBtn').onclick = toggleNotes;
  document.getElementById('fsBtn').onclick = toggleFs;
  document.getElementById('helpBtn').onclick = () => document.getElementById('help').classList.toggle('show');
  document.getElementById('playBtn').onclick = () => window.open('play.html', '_blank');

  function toggleFs() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  /* ---------- Skript paneli ---------- */
  function toggleNotes() { document.getElementById('notes').classList.toggle('show'); renderNotes(); }
  function renderNotes() {
    const box = document.getElementById('notes');
    if (!box.classList.contains('show')) return;
    const sc = (window.SCRIPTS || [])[Deck.cur];
    if (!sc) { box.innerHTML = ''; return; }
    const nextName = TEAM[sc.presenter + 1] || '';
    box.innerHTML = `<button class="close" onclick="this.parentNode.classList.remove('show')">×</button>
      <h4>${sc.slide}-slayd · 🎤 ${esc(TEAM[sc.presenter] || '')} · ⏱ ${sc.time}</h4>
      <h3>${esc(sc.title)}</h3>` +
      sc.say.map(p => {
        const txt = esc(p).replace(/\{next\}/g, `<b>${esc(nextName)}</b>`);
        return p.startsWith('▶') ? `<p class="act">${txt}</p>` : `<p>${txt}</p>`;
      }).join('');
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  Deck.esc = esc;

  /* ---------- Jamoa va QR ---------- */
  const tl = document.getElementById('teamList');
  if (tl) tl.innerHTML = TEAM.map(n => `<span>${esc(n)}</span>`).join('');

  function makeQR() {
    const url = Deck.playUrl();
    document.querySelectorAll('.qr-url').forEach(e => e.textContent = url);
    const local = location.protocol === 'file:' && !CONFIG.PLAY_URL;
    ['qr1', 'qr10'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = '';
      if (local) {
        el.innerHTML = `<div style="font-size:14px;color:#456;padding:20px;line-height:1.4">QR-kod sayt internetga joylangandan keyin shu yerda paydo bo'ladi.<br><br>(config.js → PLAY_URL)</div>`;
        return;
      }
      if (window.QRCode) new QRCode(el, { text: url, width: 480, height: 480, colorDark: '#0b1a12', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
      else el.innerHTML = `<div style="font-size:15px;color:#456;padding:16px;word-break:break-all">${esc(url)}</div>`;
    });
  }

  /* ---------- Kanvas yordamchilari ---------- */
  const H = {
    ctx(cnv) {
      const dpr = Math.min(2.5, (window.devicePixelRatio || 1) * 1.5);
      if (!cnv._w) { cnv._w = cnv.width; cnv._h = cnv.height; cnv.style.width = cnv._w + 'px'; cnv.style.height = cnv._h + 'px'; }
      if (cnv.width !== Math.round(cnv._w * dpr)) { cnv.width = Math.round(cnv._w * dpr); cnv.height = Math.round(cnv._h * dpr); }
      const c = cnv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, cnv._w, cnv._h);
      c.W = cnv._w; c.H = cnv._h;
      return c;
    },
    plot(c, box, xd, yd) {
      return {
        box, xd, yd,
        sx: v => box.x + (v - xd[0]) / (xd[1] - xd[0]) * box.w,
        sy: v => box.y + box.h - (v - yd[0]) / (yd[1] - yd[0]) * box.h,
        ix: px => xd[0] + (px - box.x) / box.w * (xd[1] - xd[0])
      };
    },
    axes(c, P, o = {}) {
      const { box } = P;
      c.save();
      c.strokeStyle = '#1e3b2e'; c.lineWidth = 1; c.font = '13px Inter, sans-serif'; c.fillStyle = '#7f9a8c';
      (o.yticks || []).forEach(v => { const y = P.sy(v); c.beginPath(); c.moveTo(box.x, y); c.lineTo(box.x + box.w, y); c.stroke(); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(o.fy ? o.fy(v) : v, box.x - 8, y); });
      (o.xticks || []).forEach(v => { const x = P.sx(v); c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(o.fx ? o.fx(v) : v, x, box.y + box.h + 8); });
      c.strokeStyle = '#3a5e4c'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(box.x, box.y); c.lineTo(box.x, box.y + box.h); c.lineTo(box.x + box.w, box.y + box.h); c.stroke();
      c.fillStyle = '#a9c2b5'; c.font = '600 14px Inter, sans-serif';
      if (o.xl) { c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillText(o.xl, box.x + box.w, box.y + box.h + 34); }
      if (o.yl) { c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText(o.yl, box.x - 40, box.y - 10); }
      c.restore();
    },
    dots(c, P, pts, color, r = 5, alpha = 1) {
      c.save(); c.globalAlpha = alpha; c.fillStyle = color; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1;
      pts.forEach(p => { c.beginPath(); c.arc(P.sx(p.x), P.sy(p.y), r, 0, Math.PI * 2); c.fill(); c.stroke(); });
      c.restore();
    },
    curve(c, P, f, color, w = 3, alpha = 1, steps = 300, x0, x1) {
      x0 = x0 ?? P.xd[0]; x1 = x1 ?? P.xd[1];
      c.save(); c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round';
      c.beginPath();
      for (let i = 0; i <= steps; i++) { const x = x0 + (x1 - x0) * i / steps; const y = f(x); const px = P.sx(x), py = P.sy(y); i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke(); c.restore();
    },
    ease: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    money: v => '$' + Math.round(v) + 'k'
  };
  window.H = H;

  /* ---------- Boshlash ---------- */
  window.addEventListener('load', () => {
    makeQR();
    const n = parseInt((location.hash || '#1').slice(1), 10);
    go(isNaN(n) ? 0 : n - 1, true);
  });
  addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (!isNaN(n)) go(n - 1, true); });
})();
