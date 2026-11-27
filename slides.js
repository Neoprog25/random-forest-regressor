/* Har bir slaydning animatsiyasi va interaktiv qismlari */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const C = { green: '#3ddc84', amber: '#ffb547', blue: '#5aa9ff', red: '#ff6b6b', purple: '#b48cff', text: '#eaf4ee', muted: '#92ac9f', line: '#234536' };
  const LEAF_COLORS = ['#5aa9ff', '#ffb547', '#3ddc84', '#ff6b6b', '#b48cff', '#4dd6d0', '#ff8fd0', '#d4e157'];
  const money = H.money;

  /* ================= 1. Sarlavha — o'sayotgan o'rmon ================= */
  (function forest() {
    const svg = document.querySelector('.forest');
    const rng = RF.makeRng(5);
    let html = '';
    const greens = ['#1e6b45', '#23824f', '#2a9a5d', '#1a5a3a', '#2fb36a'];
    for (let i = 0; i < 34; i++) {
      const x = i * 39 + rng() * 20 - 10;
      const h = 90 + rng() * 120, w = h * (0.45 + rng() * 0.15);
      const col = greens[Math.floor(rng() * greens.length)];
      const base = 230, op = 0.35 + rng() * 0.5;
      html += `<g class="tree-g" style="--td:${(0.2 + rng() * 1.6).toFixed(2)}s" opacity="${op.toFixed(2)}">
        <rect x="${x - 4}" y="${base - 20}" width="8" height="20" fill="#3b2a1a"/>
        <polygon points="${x},${base - h} ${x - w / 2},${base - h * 0.45} ${x + w / 2},${base - h * 0.45}" fill="${col}"/>
        <polygon points="${x},${base - h * 0.75} ${x - w * 0.6},${base - 18} ${x + w * 0.6},${base - 18}" fill="${col}"/>
      </g>`;
    }
    svg.innerHTML = html;
  })();

  /* ================= 2. Regressiya ================= */
  (function s2() {
    const data = RF.makeAreaData(45, 3);
    const cnv = $('c2');
    let st = { p: 0, line: 0, curve: 0 };
    // Chiziqli regressiya
    const n = data.length, mx = data.reduce((a, d) => a + d.x, 0) / n, my = data.reduce((a, d) => a + d.y, 0) / n;
    const b = data.reduce((a, d) => a + (d.x - mx) * (d.y - my), 0) / data.reduce((a, d) => a + (d.x - mx) ** 2, 0);
    const lin = x => my + b * (x - mx);
    const forest = new RF.RandomForestRegressor({ nEstimators: 80, minSamplesLeaf: 3, seed: 3 }).fit(data.map(d => [d.x]), data.map(d => d.y));
    const fcache = {}; const ff = x => { const k = Math.round(x * 2); return fcache[k] ?? (fcache[k] = forest.predictOne([k / 2])); };

    function draw() {
      const c = H.ctx(cnv);
      const P = H.plot(c, { x: 60, y: 34, w: 615, h: 340 }, [20, 165], [0, 170]);
      H.axes(c, P, { xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 40, 80, 120, 160], fy: v => '$' + v + 'k', xl: 'Maydon (m²) →', yl: '↑ Narx' });
      const k = Math.floor(st.p * data.length);
      c.save();
      data.slice(0, k).forEach((d, i) => {
        const age = Math.min(1, (st.p * data.length - i) / 3);
        c.globalAlpha = age; c.fillStyle = C.blue;
        c.beginPath(); c.arc(P.sx(d.x), P.sy(d.y), 6 * (0.5 + 0.5 * age), 0, 7); c.fill();
      });
      c.restore();
      if (st.line > 0) H.curve(c, P, lin, C.amber, 3.5, 1, 100, 20, 20 + 145 * st.line);
      if (st.curve > 0) H.curve(c, P, ff, C.green, 4, 1, 400, 20, 20 + 145 * st.curve);
      if (st.line >= 1) { c.fillStyle = C.amber; c.font = '700 15px Inter'; c.fillText('Chiziqli regressiya', P.sx(118), P.sy(lin(118)) + 40); }
      if (st.curve >= 1) { c.fillStyle = C.green; c.font = '700 15px Inter'; c.fillText('Random Forest', P.sx(28), P.sy(ff(28)) - 34); }
    }
    function anim(key, ms) {
      const t0 = performance.now(), from = st[key];
      Deck.loop(() => { const t = Math.min(1, (performance.now() - t0) / ms); st[key] = from + (1 - from) * H.ease(t); draw(); return t < 1; });
    }
    $('b2show').onclick = () => { st.p = 0; anim('p', 1600); };
    $('b2line').onclick = () => { if (!st.p) st.p = 1; st.line = 0; anim('line', 900); };
    $('b2curve').onclick = () => { if (!st.p) st.p = 1; st.curve = 0; anim('curve', 1400); };
    Deck.on(2, { enter() { st = { p: 0, line: 0, curve: 0 }; draw(); } });
  })();

  /* ================= 3. Decision Tree ================= */
  (function s3() {
    const data = RF.makeAreaData(40, 5);
    const X = data.map(d => [d.x]), Y = data.map(d => d.y);
    const MAXD = 3;
    const trees = []; for (let d = 0; d <= MAXD; d++) trees.push(new RF.DecisionTreeRegressor({ maxDepth: d, minSamplesLeaf: 2 }).fit(X, Y));
    const full = trees[MAXD].root;
    let depth = 0, shown = 0; // shown — animatsiyadagi ko'rinish
    const cnv = $('c3'), svg = $('t3');

    function leafAt(node, x, d) { while (node.left && node.depth < d) node = x <= node.threshold ? node.left : node.right; return node; }
    function leavesOf(d) { const out = []; (function walk(n) { if (!n.left || n.depth >= d) { out.push(n); return; } walk(n.left); walk(n.right); })(full); return out; }
    function splitsOf(d) { const out = []; (function walk(n) { if (!n.left || n.depth >= d) return; out.push(n); walk(n.left); walk(n.right); })(full); return out; }

    function draw(t) {
      const c = H.ctx(cnv);
      const P = H.plot(c, { x: 60, y: 30, w: 545, h: 330 }, [20, 165], [0, 170]);
      H.axes(c, P, { xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 40, 80, 120, 160], fy: v => '$' + v + 'k', xl: 'Maydon (m²) →', yl: '↑ Narx' });
      const leaves = leavesOf(depth);
      const colorOf = n => LEAF_COLORS[leaves.indexOf(n) % LEAF_COLORS.length];
      // split chiziqlari
      splitsOf(depth).forEach(n => {
        const isNew = n.depth === depth - 1;
        c.save(); c.setLineDash([6, 6]); c.strokeStyle = '#8fb3a1'; c.lineWidth = 1.5;
        c.globalAlpha = isNew ? t : 0.8;
        const x = P.sx(n.threshold);
        c.beginPath(); c.moveTo(x, P.box.y); c.lineTo(x, P.box.y + (P.box.h) * (isNew ? t : 1)); c.stroke(); c.restore();
      });
      // nuqtalar
      data.forEach(d => { const lf = leafAt(full, d.x, depth); c.fillStyle = colorOf(lf); c.globalAlpha = 0.9; c.beginPath(); c.arc(P.sx(d.x), P.sy(d.y), 5.5, 0, 7); c.fill(); });
      c.globalAlpha = 1;
      // zinapoya: eski -> yangi
      const prevD = Math.max(0, depth - 1);
      const fOld = x => leafAt(full, x, shown < depth ? prevD : depth).value;
      const fNew = x => leafAt(full, x, depth).value;
      c.save(); c.lineWidth = 4; c.lineJoin = 'miter';
      const steps = 500;
      for (let i = 0; i < steps; i++) {
        const x0 = 20 + 145 * i / steps, x1 = 20 + 145 * (i + 1) / steps;
        const xm = (x0 + x1) / 2;
        const v = fOld(xm) + (fNew(xm) - fOld(xm)) * t;
        c.strokeStyle = colorOf(leafAt(full, xm, depth));
        c.beginPath(); c.moveTo(P.sx(x0), P.sy(v)); c.lineTo(P.sx(x1), P.sy(v)); c.stroke();
      }
      c.restore();
      drawTree(t, colorOf);
      $('d3').textContent = depth;
    }

    function drawTree(t, colorOf) {
      const W = 510, levelY = l => 30 + l * 100;
      let html = '';
      const pos = new Map();
      (function place(n, l, k) { pos.set(n, { x: (k + 0.5) * W / Math.pow(2, l), y: levelY(l) }); if (n.left) { place(n.left, l + 1, 2 * k); place(n.right, l + 1, 2 * k + 1); } })(full, 0, 0);
      // qirralar
      (function edges(n) {
        if (!n.left || n.depth >= depth) return;
        const p = pos.get(n);
        [n.left, n.right].forEach((ch, i) => {
          const q = pos.get(ch);
          const op = n.depth === depth - 1 ? t : 1;
          html += `<line x1="${p.x}" y1="${p.y + 18}" x2="${q.x}" y2="${q.y - 18}" stroke="#3a5e4c" stroke-width="2" opacity="${op}"/>`;
          html += `<text x="${(p.x + q.x) / 2 + (i ? 12 : -12)}" y="${(p.y + q.y) / 2}" fill="${i ? '#ff9b9b' : '#8be3b0'}" font-size="13" font-weight="700" text-anchor="middle" opacity="${op}">${i ? "yo'q" : 'ha'}</text>`;
          edges(ch);
        });
      })(full);
      // tugunlar
      (function nodes(n) {
        const p = pos.get(n);
        const isLeaf = !n.left || n.depth >= depth;
        const op = n.depth === depth && depth > 0 ? t : 1;
        const w = depth >= 3 && isLeaf ? 58 : 118, h = 36;
        if (isLeaf) {
          const col = colorOf(n);
          html += `<g class="tnode" opacity="${op}"><rect x="${p.x - w / 2}" y="${p.y - h / 2}" width="${w}" height="${h}" rx="10" fill="${col}22" stroke="${col}" stroke-width="2"/>
            <text x="${p.x}" y="${p.y + 5}" fill="#fff" font-size="${w < 100 ? 13 : 15}" font-weight="800" text-anchor="middle">${money(n.value)}</text></g>`;
        } else {
          html += `<g class="tnode"><rect x="${p.x - w / 2}" y="${p.y - h / 2}" width="${w}" height="${h}" rx="10" fill="#153024" stroke="#3ddc84" stroke-width="2"/>
            <text x="${p.x}" y="${p.y + 5}" fill="#eaf4ee" font-size="14" font-weight="700" text-anchor="middle">≤ ${Math.round(n.threshold)} m² ?</text></g>`;
          nodes(n.left); nodes(n.right);
        }
      })(full);
      if (depth === 0) html += `<text x="${W / 2}" y="90" fill="#92ac9f" font-size="15" text-anchor="middle">Hali savol yo'q: hamma uyga bitta o'rtacha narx</text>`;
      svg.innerHTML = html;
    }

    function setDepth(d) {
      d = Math.max(0, Math.min(MAXD, d));
      if (d === depth) return;
      const forward = d > depth;
      depth = d; shown = forward ? depth - 1 : depth;
      const t0 = performance.now();
      Deck.loop(() => { const t = Math.min(1, (performance.now() - t0) / 800); draw(forward ? H.ease(t) : 1); if (t >= 1) shown = depth; return t < 1; });
      $('b3next').disabled = depth >= MAXD; $('b3back').disabled = depth <= 0;
    }
    $('b3next').onclick = () => setDepth(depth + 1);
    $('b3back').onclick = () => setDepth(depth - 1);
    Deck.on(3, { enter() { depth = 0; shown = 0; draw(1); $('b3back').disabled = true; $('b3next').disabled = false; } });
  })();

  /* ================= 4. Overfitting ================= */
  (function s4() {
    const cnv = $('c4'), cnvB = $('c4b'), rng = $('r4');
    const test = RF.makeAreaData(60, 11, 1.5);
    let seed = 3, train, curves, tree, ghost = null;
    const MAXD = 14;
    function build() {
      train = RF.makeAreaData(40, seed, 1.5);
      const X = train.map(d => [d.x]), Y = train.map(d => d.y);
      curves = [];
      for (let d = 1; d <= MAXD; d++) {
        const t = new RF.DecisionTreeRegressor({ maxDepth: d }).fit(X, Y);
        curves.push({ d, tr: RF.mae(Y, t.predict(X)), te: RF.mae(test.map(p => p.y), t.predict(test.map(p => [p.x]))), t });
      }
    }
    function draw() {
      const d = +rng.value; $('o4').textContent = d;
      tree = curves[d - 1].t;
      const c = H.ctx(cnv);
      const P = H.plot(c, { x: 60, y: 30, w: 605, h: 320 }, [20, 165], [0, 170]);
      H.axes(c, P, { xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 40, 80, 120, 160], fy: v => '$' + v + 'k', xl: 'Maydon (m²) →', yl: '↑ Narx' });
      H.dots(c, P, test, C.amber, 4.5, 0.75);
      H.dots(c, P, train, C.blue, 5.5, 1);
      if (ghost) H.curve(c, P, x => ghost.predictOne([x]), C.red, 2, 0.45, 600);
      H.curve(c, P, x => tree.predictOne([x]), C.green, 3, 1, 900);
      if (ghost) { c.fillStyle = C.red; c.font = '600 14px Inter'; c.fillText('— oldingi daraxt', P.box.x + 10, P.box.y + 8); }
      const cur = curves[d - 1];
      $('e4tr').textContent = money(cur.tr); $('e4te').textContent = money(cur.te);
      // xato grafigi
      const b = H.ctx(cnvB);
      const maxE = Math.max(...curves.map(q => Math.max(q.tr, q.te))) * 1.1;
      const Q = H.plot(b, { x: 50, y: 24, w: 375, h: 150 }, [1, MAXD], [0, maxE]);
      H.axes(b, Q, { xticks: [1, 4, 7, 10, 14], yticks: [0, Math.round(maxE / 2)], fy: v => '$' + v + 'k', xl: 'max_depth →', yl: '↑ Xato' });
      const line = (key, col) => { b.strokeStyle = col; b.lineWidth = 3; b.beginPath(); curves.forEach((q, i) => { const x = Q.sx(q.d), y = Q.sy(q[key]); i ? b.lineTo(x, y) : b.moveTo(x, y); }); b.stroke(); };
      line('tr', C.blue); line('te', C.amber);
      b.strokeStyle = '#fff'; b.setLineDash([4, 4]); b.beginPath(); b.moveTo(Q.sx(d), Q.box.y); b.lineTo(Q.sx(d), Q.box.y + Q.box.h); b.stroke(); b.setLineDash([]);
      [['tr', C.blue], ['te', C.amber]].forEach(([k, col]) => { b.fillStyle = col; b.beginPath(); b.arc(Q.sx(d), Q.sy(cur[k]), 6, 0, 7); b.fill(); });
      const best = curves.reduce((a, q) => q.te < a.te ? q : a);
      b.fillStyle = C.green; b.font = '600 13px Inter'; b.textAlign = 'center'; b.fillText('eng yaxshi', Q.sx(best.d), Q.sy(best.te) - 12);
    }
    rng.oninput = () => { ghost = null; draw(); };
    $('b4auto').onclick = () => {
      let d = 1; rng.value = 1; ghost = null; draw();
      const tick = () => { d++; if (d > MAXD) return; rng.value = d; draw(); Deck.timeout(tick, 420); };
      Deck.timeout(tick, 420);
    };
    $('b4shuf').onclick = () => { ghost = tree; seed += 17; build(); draw(); };
    Deck.on(4, { enter() { seed = 3; ghost = null; build(); rng.value = 1; draw(); } });
  })();

  /* ================= 5. Olomon donoligi ================= */
  (function s5() {
    const TRUE = 487, cnv = $('c5');
    // Banka
    (function jar() {
      const svg = $('jar'), rng = RF.makeRng(9);
      const cols = ['#ff6b6b', '#ffb547', '#3ddc84', '#5aa9ff', '#b48cff', '#ff8fd0', '#d4e157'];
      let candies = '';
      for (let i = 0; i < 230; i++) {
        const y = 95 + Math.pow(rng(), 0.7) * 170, half = y < 110 ? 70 : 92;
        const x = 165 + (rng() * 2 - 1) * (half - 10);
        candies += `<circle cx="${x.toFixed(1)}" cy="${(365 - y).toFixed(1)}" r="${(5 + rng() * 3).toFixed(1)}" fill="${cols[i % cols.length]}" opacity=".92"/>`;
      }
      svg.innerHTML = `
        <defs><clipPath id="jarclip"><path d="M95 60 h140 v20 q20 12 20 40 v150 q0 22 -22 22 h-136 q-22 0 -22 -22 v-150 q0 -28 20 -40 z"/></clipPath></defs>
        <g clip-path="url(#jarclip)">${candies}</g>
        <path d="M95 60 h140 v20 q20 12 20 40 v150 q0 22 -22 22 h-136 q-22 0 -22 -22 v-150 q0 -28 20 -40 z" fill="rgba(180,230,255,.06)" stroke="#b9d9e8" stroke-width="4"/>
        <rect x="88" y="44" width="154" height="20" rx="6" fill="#5b4632"/>
        <text x="165" y="28" text-anchor="middle" fill="#eaf4ee" font-size="20" font-weight="800">Nechta konfet? 🤔</text>`;
    })();

    let guesses = [], falling = [], revealed = false;
    function draw() {
      const c = H.ctx(cnv);
      const P = H.plot(c, { x: 30, y: 20, w: 740, h: 270 }, [0, 1000], [0, 1]);
      H.axes(c, P, { xticks: [0, 200, 400, 600, 800, 1000], xl: 'Taxmin →' });
      const bins = {};
      const R = 6, GAP = 13;
      const place = g => { const b = Math.round(g / 20); bins[b] = (bins[b] || 0) + 1; return { x: P.sx(b * 20), y: P.box.y + P.box.h - R - 2 - (bins[b] - 1) * GAP }; };
      guesses.forEach((g, i) => {
        const tgt = place(g.v);
        const f = falling[i];
        const y = f < 1 ? P.box.y - 10 + (tgt.y - P.box.y + 10) * H.ease(f) : tgt.y;
        const err = Math.abs(g.v - TRUE) / 400;
        c.fillStyle = `hsl(${140 - Math.min(1, err) * 140}, 70%, 60%)`;
        c.beginPath(); c.arc(tgt.x, y, R, 0, 7); c.fill();
      });
      if (guesses.length) {
        const m = guesses.reduce((a, g) => a + g.v, 0) / guesses.length;
        const x = P.sx(m);
        c.strokeStyle = C.green; c.lineWidth = 4; c.beginPath(); c.moveTo(x, P.box.y); c.lineTo(x, P.box.y + P.box.h); c.stroke();
        c.fillStyle = C.green; c.font = '800 17px Inter'; c.textAlign = 'center'; c.fillText(`O'rtacha: ${Math.round(m)}`, x, P.box.y - 4);
      }
      if (revealed) {
        const x = P.sx(TRUE);
        c.strokeStyle = '#fff'; c.setLineDash([6, 5]); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, P.box.y + 24); c.lineTo(x, P.box.y + P.box.h); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#fff'; c.font = '800 16px Inter'; c.textAlign = 'left'; c.fillText(`Haqiqiy: ${TRUE}`, x + 8, P.box.y + 44);
      }
    }
    function stats() {
      $('n5').textContent = guesses.length;
      if (!guesses.length) { $('e5one').textContent = '—'; $('e5crowd').textContent = '—'; return; }
      const m = guesses.reduce((a, g) => a + g.v, 0) / guesses.length;
      const one = guesses.reduce((a, g) => a + Math.abs(g.v - TRUE), 0) / guesses.length;
      $('e5one').textContent = '±' + Math.round(one);
      $('e5crowd').textContent = revealed ? '±' + Math.round(Math.abs(m - TRUE)) : '?';
    }
    function reset() { guesses = []; falling = []; revealed = false; draw(); stats(); }
    $('b5re').onclick = () => { Deck.stopAll(); reset(); };
    $('b5go').onclick = () => {
      Deck.stopAll(); reset();
      const rng = RF.makeRng(Math.floor(Math.random() * 1e9));
      const total = 120; let added = 0, acc = 0;
      Deck.loop((dt) => {
        acc += dt;
        const interval = added < 10 ? 220 : 45;
        while (acc > interval && added < total) {
          acc -= interval;
          let v = TRUE + RF.gauss(rng) * 170; v = Math.max(30, Math.min(990, v));
          guesses.push({ v }); falling.push(0); added++;
        }
        let moving = false;
        for (let i = 0; i < falling.length; i++) if (falling[i] < 1) { falling[i] = Math.min(1, falling[i] + dt / 450); moving = true; }
        if (added >= total && !moving && !revealed) revealed = true;
        draw(); stats();
        return !(added >= total && !moving);
      });
    };
    Deck.on(5, { enter() { reset(); } });
  })();

  /* ================= 6. Bootstrap ================= */
  (function s6() {
    const zone = $('bz');
    const COLS = ['#5aa9ff', '#ffb547', '#3ddc84', '#ff6b6b', '#b48cff', '#4dd6d0', '#ff8fd0', '#d4e157', '#ffa07a', '#9fd3ff'];
    const BAG = [{ x: 0, y: 150 }, { x: 396, y: 150 }, { x: 792, y: 150 }];
    let orig = [], bags = [], clones = [];
    function setup() {
      zone.querySelectorAll('.ball,.bag').forEach(e => e.remove());
      orig = []; clones = [];
      for (let i = 0; i < 10; i++) {
        const b = document.createElement('div'); b.className = 'ball'; b.textContent = i + 1; b.style.background = COLS[i];
        b.style.left = (250 + i * 62) + 'px'; b.style.top = '0px';
        zone.appendChild(b); orig.push(b);
      }
      bags = BAG.map((p, k) => {
        const el = document.createElement('div'); el.className = 'bag';
        el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
        el.innerHTML = `<h4>🌳 Daraxt ${k + 1} uchun ma'lumot</h4><div class="oob"></div>`;
        zone.appendChild(el); return el;
      });
    }
    function slot(k, j) { return { x: BAG[k].x + 22 + (j % 5) * 66, y: BAG[k].y + 26 + Math.floor(j / 5) * 60 }; }
    function run() {
      Deck.stopAll(); setup();
      const rng = Math.random;
      const picks = BAG.map(() => Array.from({ length: 10 }, () => Math.floor(rng() * 10)));
      let step = 0;
      const total = 30;
      const tick = () => {
        if (step >= total) return;
        const k = Math.floor(step / 10), j = step % 10, idx = picks[k][j];
        const src = orig[idx];
        const cl = document.createElement('div'); cl.className = 'ball'; cl.textContent = idx + 1; cl.style.background = COLS[idx];
        cl.style.left = src.style.left; cl.style.top = src.style.top; cl.style.zIndex = 5;
        zone.appendChild(cl); clones.push(cl);
        if (picks[k].slice(0, j).includes(idx)) cl.classList.add('dup');
        src.style.transform = 'scale(1.25)'; Deck.timeout(() => src.style.transform = '', 200);
        requestAnimationFrame(() => requestAnimationFrame(() => { const s = slot(k, j); cl.style.left = s.x + 'px'; cl.style.top = s.y + 'px'; }));
        if (j === 9) Deck.timeout(() => {
          const seen = new Set(picks[k]);
          const oob = [...Array(10).keys()].filter(i => !seen.has(i)).map(i => i + 1);
          bags[k].querySelector('.oob').innerHTML = `Noyob: <b style="color:var(--green)">${seen.size}/10</b> &nbsp;·&nbsp; OOB (ko'rmagan): <b>${oob.join(', ') || '—'}</b>`;
        }, 500);
        step++;
        Deck.timeout(tick, j === 9 ? 500 : 190);
      };
      tick();
    }
    $('b6go').onclick = run;
    $('b6new').onclick = run;
    Deck.on(6, { enter() { setup(); } });
  })();

  /* ================= 7. Tasodifiy belgilar ================= */
  (function s7() {
    const F = [
      { n: 'Maydon', ic: '📐', q: () => `📐 Maydon ≤ ${[68, 75, 82][Math.floor(Math.random() * 3)]} m²?` },
      { n: 'Xonalar', ic: '🚪', q: () => `🚪 Xonalar ≤ ${[2, 3][Math.floor(Math.random() * 2)]}?` },
      { n: 'Masofa', ic: '📍', q: () => `📍 Markazgacha ≤ ${[5, 7, 9][Math.floor(Math.random() * 3)]} km?` },
      { n: 'Bino yoshi', ic: '🏚️', q: () => `🏚️ Yoshi ≤ ${[15, 20, 25][Math.floor(Math.random() * 3)]} yil?` },
      { n: 'Metro', ic: '🚇', q: () => `🚇 Metro yaqinmi?` }
    ];
    const STRENGTH = [0, 2, 1, 3, 4]; // kuchlilik tartibi (indekslar)
    let mode = 'all';
    $('chips7').innerHTML = F.map(f => `<span class="chip lit">${f.ic} ${f.n}</span>`).join('');
    const cards = $('tcards7');
    function miniTree(seed) {
      const r = RF.makeRng(seed); let s = '';
      (function br(x, y, w, d) {
        if (d > 3 || (d > 1 && r() < 0.3)) { s += `<circle cx="${x}" cy="${y}" r="6" fill="#3ddc84" opacity=".8"/>`; return; }
        const dx = w / 2;
        s += `<line x1="${x}" y1="${y}" x2="${x - dx}" y2="${y + 28}" stroke="#3a5e4c" stroke-width="2"/><line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + 28}" stroke="#3a5e4c" stroke-width="2"/>`;
        s += `<circle cx="${x}" cy="${y}" r="6" fill="#5aa9ff"/>`;
        br(x - dx, y + 28, w / 2, d + 1); br(x + dx, y + 28, w / 2, d + 1);
      })(160, 10, 120, 0);
      return `<svg class="mini" width="320" height="110" viewBox="0 0 320 110">${s}</svg>`;
    }
    function render(final) {
      const same = mode === 'all';
      const out = [0, 1, 2].map(k => {
        let seen;
        if (same) seen = [0, 1, 2, 3, 4];
        else { const a = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5); seen = a.slice(0, 2); }
        const win = STRENGTH.find(i => seen.includes(i));
        return { seen, win };
      });
      if (!same && new Set(out.map(o => o.win)).size < 2) return render(final);
      cards.innerHTML = out.map((o, k) => `
        <div class="tcard" style="border-color:${final ? (same ? 'rgba(255,107,107,.6)' : 'rgba(61,220,132,.6)') : 'var(--line)'}">
          <h4>🌳 Daraxt ${k + 1}</h4>
          <div style="font-size:14px;color:var(--muted);margin-bottom:6px">Ko'rgan belgilari:</div>
          <div class="chips">${F.map((f, i) => `<span class="chip ${final && i === o.win ? 'win' : (o.seen.includes(i) ? 'lit' : '')}" style="font-size:14px;padding:5px 10px">${f.ic} ${f.n}</span>`).join('')}</div>
          <div class="root">${final ? `<div>${F[o.win].q()}</div>` : `<div style="opacity:.4">…</div>`}</div>
          ${final ? miniTree(same ? 77 : Math.floor(Math.random() * 1000)) : ''}
        </div>`).join('');
      const w = $('warn7');
      if (!final) return;
      if (same) { w.className = 'warn bad a'; w.innerHTML = `❌ <b>Hamma belgilar ko'rinsa:</b> har bir daraxt eng kuchli belgidan (maydon) boshlaydi → daraxtlar <b>bir-biriga o'xshaydi</b> va bir xil xato qiladi. O'rtacha olish foyda bermaydi.`; }
      else { w.className = 'warn good a'; w.innerHTML = `✅ <b>Tasodifiy belgilar:</b> daraxtlar turli savollardan boshlaydi → <b>turlicha "fikrlaydi"</b>, xatolari bir-birini yo'qotadi. Regressiya uchun klassik tavsiya: <code>max_features ≈ p/3</code> (sklearn standarti: 1.0 = hammasi).`; }
    }
    function roll() {
      Deck.stopAll();
      $('b7all').classList.toggle('on', mode === 'all'); $('b7rand').classList.toggle('on', mode !== 'all');
      let n = 0;
      const tick = () => { if (n++ < 7) { render(false); Deck.timeout(tick, 90); } else render(true); };
      tick();
    }
    $('b7all').onclick = () => { mode = 'all'; roll(); };
    $('b7rand').onclick = () => { mode = 'rand'; roll(); };
    $('b7re').onclick = roll;
    Deck.on(7, { enter() { mode = 'all'; roll(); } });
  })();

  /* ================= 8. O'rtacha ================= */
  (function s8() {
    const cnv = $('c8'), cnvB = $('c8b'), rng = $('r8');
    const train = RF.makeAreaData(30, 8, 1.6), test = RF.makeAreaData(300, 21, 1.6);
    const X = train.map(d => [d.x]), Y = train.map(d => d.y);
    const forest = new RF.RandomForestRegressor({ nEstimators: 100, seed: 11 }).fit(X, Y);
    const single = new RF.DecisionTreeRegressor({}).fit(X, Y);
    const GX = Array.from({ length: 361 }, (_, i) => 20 + i * 145 / 360);
    const treeY = forest.trees.map(t => GX.map(x => t.predictOne([x])));
    const cum = []; // cum[n][i] = birinchi n ta daraxt yig'indisi
    cum.push(new Float64Array(GX.length));
    treeY.forEach((ty, t) => { const a = new Float64Array(GX.length); for (let i = 0; i < GX.length; i++) a[i] = cum[t][i] + ty[i]; cum.push(a); });
    const tx = test.map(p => [p.x]), tyv = test.map(p => p.y);
    const tp = forest.trees.map(t => t.predict(tx));
    const errs = []; { const s = new Float64Array(test.length); tp.forEach((p, k) => { for (let i = 0; i < s.length; i++) s[i] += p[i]; errs.push(RF.mae(tyv, Array.from(s, v => v / (k + 1)))); }); }
    const singleErr = RF.mae(tyv, single.predict(tx));

    function draw() {
      const n = +rng.value; $('o8').textContent = n;
      const c = H.ctx(cnv);
      const P = H.plot(c, { x: 60, y: 30, w: 645, h: 340 }, [20, 165], [0, 170]);
      H.axes(c, P, { xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 40, 80, 120, 160], fy: v => '$' + v + 'k', xl: 'Maydon (m²) →', yl: '↑ Narx' });
      H.dots(c, P, train, C.blue, 4.5, 0.55);
      const a = Math.max(0.07, 0.7 / Math.sqrt(n));
      c.save(); c.strokeStyle = C.green; c.lineWidth = 1.6; c.globalAlpha = a;
      for (let t = 0; t < n; t++) { c.beginPath(); GX.forEach((x, i) => { const px = P.sx(x), py = P.sy(treeY[t][i]); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); }
      c.restore();
      c.save(); c.strokeStyle = '#fff'; c.lineWidth = 4.5; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
      c.beginPath(); GX.forEach((x, i) => { const px = P.sx(x), py = P.sy(cum[n][i] / n); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); c.restore();
      c.fillStyle = '#fff'; c.font = '800 20px Inter'; c.textAlign = 'right'; c.fillText(`${n} ta daraxt`, P.box.x + P.box.w, P.box.y + 4);
      // xato grafigi
      const b = H.ctx(cnvB);
      const maxE = Math.max(singleErr, errs[0]) * 1.08, minE = Math.min(...errs) * 0.8;
      const Q = H.plot(b, { x: 50, y: 26, w: 355, h: 160 }, [1, 100], [minE, maxE]);
      H.axes(b, Q, { xticks: [1, 25, 50, 75, 100], yticks: [Math.round(minE + 1), Math.round((minE + maxE) / 2), Math.round(maxE - 1)], fy: v => '$' + v + 'k', xl: 'Daraxtlar soni →', yl: '↑ Test xatosi' });
      b.strokeStyle = C.red; b.setLineDash([5, 4]); b.lineWidth = 2; b.beginPath(); b.moveTo(Q.sx(1), Q.sy(singleErr)); b.lineTo(Q.sx(100), Q.sy(singleErr)); b.stroke(); b.setLineDash([]);
      b.fillStyle = C.red; b.font = '600 12px Inter'; b.textAlign = 'right'; b.fillText('bitta daraxt', Q.sx(100), Q.sy(singleErr) - 6);
      b.strokeStyle = C.amber; b.lineWidth = 3; b.beginPath(); for (let i = 0; i < n; i++) { const x = Q.sx(i + 1), y = Q.sy(errs[i]); i ? b.lineTo(x, y) : b.moveTo(x, y); } b.stroke();
      b.fillStyle = C.amber; b.beginPath(); b.arc(Q.sx(n), Q.sy(errs[n - 1]), 6, 0, 7); b.fill();
      b.font = '800 14px Inter'; b.textAlign = n > 70 ? 'right' : 'left'; b.fillText(money(errs[n - 1]), Q.sx(n) + (n > 70 ? -10 : 10), Q.sy(errs[n - 1]) - 8);
    }
    rng.oninput = draw;
    $('b8go').onclick = () => {
      Deck.stopAll();
      let n = +rng.value; if (n >= 100) n = 1;
      const tick = () => { n += n < 10 ? 1 : n < 30 ? 2 : 5; n = Math.min(100, n); rng.value = n; draw(); if (n < 100) Deck.timeout(tick, n < 10 ? 420 : 160); };
      rng.value = n; draw(); Deck.timeout(tick, 420);
    };
    $('b8re').onclick = () => { Deck.stopAll(); rng.value = 1; draw(); };
    Deck.on(8, { enter() { rng.value = 1; draw(); } });
  })();

  /* ================= 9. Parametrlar ================= */
  (function s9() {
    const tr = RF.makeHouseData(300, 7), te = RF.makeHouseData(200, 99);
    const names = ['📐 Maydon', '🚪 Xonalar', '📍 Markazgacha', '🏚️ Bino yoshi', '🚇 Metro'];
    const imp = $('imp9');
    imp.innerHTML = names.map((n, i) => `<div class="imp-row"><span>${n}</span><div class="imp-bar"><div id="ib${i}" style="width:0%"></div></div><span id="iv${i}">0%</span></div>`).join('');
    let timer = null, last = {};
    function vals() {
      return { n: +$('p_n').value, d: +$('p_d').value, l: +$('p_l').value, f: +$('p_f').value };
    }
    function setCode(id, v) { const el = $(id); if (el.textContent !== String(v)) { el.textContent = v; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 500); } }
    function train() {
      const v = vals();
      $('po_n').textContent = v.n; $('po_d').textContent = v.d > 20 ? '∞' : v.d; $('po_l').textContent = v.l; $('po_f').textContent = v.f;
      setCode('cv_n', v.n); setCode('cv_d', v.d > 20 ? 'None' : v.d); setCode('cv_l', v.l); setCode('cv_f', v.f);
      const m = new RF.RandomForestRegressor({ nEstimators: v.n, maxDepth: v.d > 20 ? Infinity : v.d, minSamplesLeaf: v.l, maxFeatures: v.f, seed: 42 }).fit(tr.X, tr.y);
      const p = m.predict(te.X);
      $('s9r2').textContent = RF.r2(te.y, p).toFixed(3);
      $('s9oob').textContent = m.oobScore == null ? '—' : m.oobScore.toFixed(3);
      $('s9mae').textContent = money(RF.mae(te.y, p));
      const mx = Math.max(...m.featureImportances);
      m.featureImportances.forEach((w, i) => { $('ib' + i).style.width = (w / mx * 100) + '%'; $('iv' + i).textContent = Math.round(w * 100) + '%'; });
    }
    ['p_n', 'p_d', 'p_l', 'p_f'].forEach(id => $(id).addEventListener('input', () => {
      const v = vals();
      $('po_n').textContent = v.n; $('po_d').textContent = v.d > 20 ? '∞' : v.d; $('po_l').textContent = v.l; $('po_f').textContent = v.f;
      clearTimeout(timer); timer = setTimeout(train, 90);
    }));
    Deck.on(9, { enter() { setTimeout(train, 300); } });
  })();
})();
