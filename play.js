/* Auditoriya uchun: Bellashuv, Tajriba (sandbox), Viktorina */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const money = v => '$' + Math.round(v) + 'k';

  /* ---------- Tablar ---------- */
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + b.dataset.v));
    if (b.dataset.v === 'sand') Sand.resize();
    scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =================== BELLASHUV =================== */
  const tr = RF.makeHouseData(400, 7);
  const forest = new RF.RandomForestRegressor({ nEstimators: 100, maxFeatures: 2, seed: 1 }).fit(tr.X, tr.y);
  const tree = new RF.DecisionTreeRegressor({ rng: RF.makeRng(3) }).fit(tr.X, tr.y);
  // Har bir telefon o'z uylarini oladi
  const pool = RF.makeHouseData(200, 1000 + Math.floor(Math.random() * 1e6));
  const ROUNDS = 5;
  let round = 0, picks = [], tot = { you: [], tree: [], forest: [] }, pts = { you: 0, tree: 0, forest: 0 };

  // Belgilar bo'yicha standart og'ish (o'xshash uylarni topish uchun)
  const sd = [0, 1, 2, 3, 4].map(f => { const v = tr.X.map(x => x[f]); const m = v.reduce((a, b) => a + b) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) || 1; });

  function houseHTML(x) {
    return `
      <div class="feat"><small>📐 Maydon</small><b>${x[0]} m²</b></div>
      <div class="feat"><small>🚪 Xonalar</small><b>${x[1]} ta</b></div>
      <div class="feat"><small>📍 Markazgacha</small><b>${x[2]} km</b></div>
      <div class="feat"><small>🏚️ Bino yoshi</small><b>${x[3]} yil</b></div>
      <div class="feat wide"><small>🚇 Metro yaqinmi?</small><b>${x[4] ? 'Ha ✅' : "Yo'q ❌"}</b></div>`;
  }
  function hints(x) {
    const d = tr.X.map((h, i) => ({ i, d: h.reduce((a, v, f) => a + ((v - x[f]) / sd[f]) ** 2, 0) })).sort((a, b) => a.d - b.d).slice(0, 10);
    const pick = d.sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => tr.X[a.i][0] - tr.X[b.i][0]);
    return `<tr><th>m²</th><th>xona</th><th>km</th><th>yosh</th><th>metro</th><th>narx</th></tr>` +
      pick.map(p => { const h = tr.X[p.i]; return `<tr><td>${h[0]}</td><td>${h[1]}</td><td>${h[2]}</td><td>${h[3]}</td><td>${h[4] ? '✅' : '—'}</td><td>${money(tr.y[p.i])}</td></tr>`; }).join('');
  }
  function score(err, truth) { return Math.max(0, Math.round(100 - 250 * Math.abs(err) / truth)); }

  function startGame() {
    round = 0; tot = { you: [], tree: [], forest: [] }; pts = { you: 0, tree: 0, forest: 0 };
    const idx = [...pool.y.keys()].sort(() => Math.random() - 0.5).slice(0, ROUNDS);
    picks = idx.map(i => ({ x: pool.X[i], y: pool.y[i] }));
    $('gStart').style.display = 'none'; $('gEnd').style.display = 'none'; $('gPlay').style.display = 'block';
    showRound();
  }
  function setGuess(v) { v = Math.max(15, Math.min(300, Math.round(v))); $('gRange').value = v; $('gVal').textContent = money(v); }
  function showRound() {
    const h = picks[round];
    $('gRound').textContent = `${round + 1}-raund / ${ROUNDS}`;
    $('gDots').innerHTML = Array.from({ length: ROUNDS }, (_, i) => `<i class="${i < round ? 'done' : i === round ? 'cur' : ''}"></i>`).join('');
    $('gHouse').innerHTML = houseHTML(h.x);
    $('gHint').innerHTML = hints(h.x);
    setGuess(90);
    $('gGuessBox').style.display = 'block'; $('gResult').style.display = 'none';
    $('gSubmit').disabled = false;
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  function submit() {
    const h = picks[round];
    const g = { you: +$('gRange').value, tree: tree.predictOne(h.x), forest: forest.predictOne(h.x) };
    const per = forest.trees.map(t => t.predictOne(h.x));
    const hi = Math.max(h.y, g.you, g.tree, g.forest) * 1.08, lo = Math.min(h.y, g.you, g.tree, g.forest) * 0.55;
    const W = v => (v - lo) / (hi - lo) * 100;
    const rows = [['you', '🧑 Siz', 'var(--blue)'], ['tree', '🌳 1 daraxt', 'var(--amber)'], ['forest', "🌲 O'rmon", 'var(--green)']];
    const s = {};
    rows.forEach(([k]) => { const e = g[k] - h.y; s[k] = score(e, h.y); tot[k].push(Math.abs(e) / h.y); pts[k] += s[k]; });
    $('gBars').innerHTML = `<div class="rline"><span class="lab">🎯 Haqiqiy</span><div class="bar"><div style="background:#fff;opacity:.85" data-w="${W(h.y)}"></div></div><span class="num">${money(h.y)}</span></div>` +
      rows.map(([k, lab, col]) => `<div class="rline"><span class="lab">${lab}<span class="err">xato ${Math.round(Math.abs(g[k] - h.y) / h.y * 100)}% · +${s[k]}</span></span>
        <div class="bar"><span class="truth" style="left:${W(h.y)}%"></span><div style="background:${col}" data-w="${W(g[k])}"></div></div><span class="num" style="color:${col}">${money(g[k])}</span></div>`).join('');
    const best = rows.map(r => r[0]).reduce((a, b) => Math.abs(g[a] - h.y) <= Math.abs(g[b] - h.y) ? a : b);
    $('gVerdict').innerHTML = best === 'you' ? '🎉 Bu raundda SIZ yutdingiz!' : best === 'forest' ? "🌲 Bu raundda O'RMON yutdi" : '🌳 Bu safar bitta daraxt omadli chiqdi';
    $('gVerdict').className = 'verdict pop';
    // daraxtlar chizig'i
    const mn = Math.min(...per, h.y) * 0.9, mxs = Math.max(...per, h.y) * 1.1, pos = v => (v - mn) / (mxs - mn) * 100;
    $('gStrip').innerHTML = per.map((v, i) => `<i style="left:${pos(v)}%;top:${30 + (i % 5) * 10}%"></i>`).join('') +
      `<span class="avg" style="left:${pos(g.forest)}%"></span><span class="tru" style="left:${pos(h.y)}%"></span>`;
    $('gGuessBox').style.display = 'none'; $('gResult').style.display = 'block';
    $('gNext').textContent = round + 1 >= ROUNDS ? '🏁 Natijalarni ko\'rish' : 'Keyingi raund ▶';
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('#gBars [data-w]').forEach(d => d.style.width = Math.min(100, d.dataset.w) + '%')));
    $('gResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function next() {
    round++;
    if (round < ROUNDS) return showRound();
    $('gPlay').style.display = 'none';
    const avg = k => Math.round(tot[k].reduce((a, b) => a + b, 0) / tot[k].length * 100);
    const order = ['you', 'tree', 'forest'].sort((a, b) => pts[b] - pts[a]);
    const w = order[0];
    const msg = {
      you: ['🏆', "Tabriklaymiz! Siz o'rmonni yengdingiz!", "Siz ham aslida \"o'rmon\"dek ishladingiz: o'xshash uylarga qarab o'rtacha narxni chiqardingiz. Random Forest ham aynan shunday qiladi — faqat 100 marta va avtomatik."],
      forest: ['🌲', "O'rmon yutdi!", "100 ta daraxtning o'rtachasi bitta daraxtdan ham, odamdan ham barqarorroq. Olomon donoligi ishlayapti!"],
      tree: ['🌳', 'Bitta daraxt yutdi — bu kamdan-kam bo\'ladi!', "Bu omad. Ko'p o'yinda o'rtacha o'rmon bitta daraxtdan aniqroq chiqadi. Yana o'ynab tekshirib ko'ring!"]
    }[w];
    $('gEnd').innerHTML = `
      <div class="winner pop">${msg[0]}</div>
      <h2 style="text-align:center">${msg[1]}</h2>
      <div class="score">
        <div><small>🧑 Siz</small><b style="color:var(--blue)">${pts.you}</b><small>o'rtacha xato ${avg('you')}%</small></div>
        <div><small>🌳 1 daraxt</small><b style="color:var(--amber)">${pts.tree}</b><small>o'rtacha xato ${avg('tree')}%</small></div>
        <div><small>🌲 O'rmon</small><b style="color:var(--green)">${pts.forest}</b><small>o'rtacha xato ${avg('forest')}%</small></div>
      </div>
      <p class="muted" style="line-height:1.55;font-size:14.5px">${msg[2]}</p>
      <div class="row"><button class="btn primary" id="gAgain">🔁 Yana o'ynash</button><button class="btn" id="gToQuiz">❓ Viktorina</button></div>`;
    $('gEnd').style.display = 'block';
    $('gAgain').onclick = startGame;
    $('gToQuiz').onclick = () => document.querySelector('.tabs [data-v=quiz]').click();
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('gGo').onclick = startGame;
  $('gRange').oninput = () => setGuess(+$('gRange').value);
  $('gMinus').onclick = () => setGuess(+$('gRange').value - 5);
  $('gPlus').onclick = () => setGuess(+$('gRange').value + 5);
  $('gSubmit').onclick = () => { $('gSubmit').disabled = true; submit(); };
  $('gNext').onclick = next;

  /* =================== TAJRIBA =================== */
  const Sand = (function () {
    const cnv = $('sand');
    let pts = [], hist = [], W = 0, Hh = 0;
    const XD = [0, 10], YD = [0, 10];
    function randomData() {
      const r = RF.makeRng(Math.floor(Math.random() * 1e9));
      const ph = r() * 6, amp = 1.5 + r() * 2;
      pts = Array.from({ length: 28 }, () => { const x = 0.4 + r() * 7.6; return { x, y: Math.max(0.3, Math.min(9.7, 5 + amp * Math.sin(x * 0.9 + ph) + RF.gauss(r) * 0.8)) }; });
      hist = [];
    }
    function resize() {
      W = Math.max(240, cnv.parentElement.clientWidth - 34); // kartaning ichki kengligi
      Hh = Math.round(W * 0.72);
      const dpr = window.devicePixelRatio || 1;
      cnv.width = W * dpr; cnv.height = Hh * dpr; cnv.style.height = Hh + 'px';
      draw();
    }
    const sx = v => 10 + (v - XD[0]) / (XD[1] - XD[0]) * (W - 20);
    const sy = v => Hh - 10 - (v - YD[0]) / (YD[1] - YD[0]) * (Hh - 20);
    function draw() {
      if (!W) return;
      const c = cnv.getContext('2d'), dpr = window.devicePixelRatio || 1;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
      c.strokeStyle = '#163126'; c.lineWidth = 1;
      for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(sx(i), 0); c.lineTo(sx(i), Hh); c.stroke(); c.beginPath(); c.moveTo(0, sy(i)); c.lineTo(W, sy(i)); c.stroke(); }
      const n = +$('sN').value, d = +$('sD').value;
      $('sNo').textContent = n; $('sDo').textContent = d > 10 ? '∞' : d;
      if (pts.length >= 2) {
        const f = new RF.RandomForestRegressor({ nEstimators: n, maxDepth: d > 10 ? Infinity : d, seed: 5, bootstrap: n > 1 }).fit(pts.map(p => [p.x]), pts.map(p => p.y));
        const STEPS = 240, xs = Array.from({ length: STEPS + 1 }, (_, i) => XD[0] + (XD[1] - XD[0]) * i / STEPS);
        if ($('sShow').checked && n > 1) {
          c.save(); c.strokeStyle = '#3ddc84'; c.globalAlpha = Math.max(0.1, 0.6 / Math.sqrt(n)); c.lineWidth = 1.5;
          f.trees.forEach(t => { c.beginPath(); xs.forEach((x, i) => { const p = [sx(x), sy(t.predictOne([x]))]; i ? c.lineTo(...p) : c.moveTo(...p); }); c.stroke(); });
          c.restore();
        }
        c.save(); c.strokeStyle = n > 1 ? '#ffffff' : '#ffb547'; c.lineWidth = 3.5; c.beginPath();
        xs.forEach((x, i) => { const p = [sx(x), sy(f.predictOne([x]))]; i ? c.lineTo(...p) : c.moveTo(...p); }); c.stroke(); c.restore();
      }
      pts.forEach(p => { c.fillStyle = '#5aa9ff'; c.strokeStyle = '#08120e'; c.lineWidth = 2; c.beginPath(); c.arc(sx(p.x), sy(p.y), 6, 0, 7); c.fill(); c.stroke(); });
      if (!pts.length) { c.fillStyle = '#92ac9f'; c.font = '600 15px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('👆 Nuqta qo\'shish uchun bosing', W / 2, Hh / 2); }
    }
    cnv.addEventListener('pointerdown', e => {
      const r = cnv.getBoundingClientRect();
      const px = (e.clientX - r.left) * (W / r.width), py = (e.clientY - r.top) * (Hh / r.height);
      const x = XD[0] + (px - 10) / (W - 20) * (XD[1] - XD[0]), y = YD[0] + (Hh - 10 - py) / (Hh - 20) * (YD[1] - YD[0]);
      pts.push({ x: Math.max(0, Math.min(10, x)), y: Math.max(0, Math.min(10, y)) }); hist.push(1); draw();
    });
    ['sN', 'sD', 'sShow'].forEach(id => $(id).addEventListener('input', draw));
    $('sRand').onclick = () => { randomData(); draw(); };
    $('sClear').onclick = () => { pts = []; draw(); };
    $('sUndo').onclick = () => { pts.pop(); draw(); };
    addEventListener('resize', () => { if ($('v-sand').classList.contains('on')) resize(); });
    randomData();
    return { resize };
  })();

  /* =================== VIKTORINA =================== */
  const Q = [
    { q: 'Random Forest Regressor yakuniy bashoratni qanday hisoblaydi?', o: ["Daraxtlar bashoratlarining o'rtachasini oladi", "Ko'pchilik ovozi bilan", 'Eng yaxshi bitta daraxtni tanlaydi', 'Eng katta bashoratni oladi'],
      e: "Regressiyada har bir daraxt son beradi, o'rmon esa ularning o'rtachasini oladi. Ko'pchilik ovozi klassifikatsiyada ishlatiladi." },
    { q: 'Decision Tree bargidagi bashorat (regressiyada) nima?', o: ["Bargga tushgan namunalarning o'rtacha qiymati", "Eng ko'p uchragan qiymat", 'Tasodifiy son', 'Eng katta qiymat'],
      e: "Daraxt ma'lumotni guruhlarga bo'ladi, har bir guruhga (bargga) uning o'rtacha qiymatini beradi." },
    { q: 'Juda chuqur bitta daraxtning asosiy muammosi nima?', o: ["Overfitting — ma'lumotni yodlab oladi", 'Underfitting — juda sodda', 'Son bashorat qila olmaydi', "Faqat 2 ta belgi bilan ishlaydi"],
      e: "Chuqur daraxt o'rgangan ma'lumotda xatoni 0 ga tushiradi, lekin yangi ma'lumotda yomon ishlaydi va beqaror bo'ladi." },
    { q: 'Bootstrap nima?', o: ["Ma'lumotdan qaytarib solib tasodifiy tanlash", "Ma'lumotni normallashtirish", "Daraxtni kesib qisqartirish", "Belgilarni o'chirib tashlash"],
      e: "Har bir daraxt uchun ma'lumot qaytarib solib tanlanadi: ba'zi namunalar bir necha marta tushadi, ba'zilari umuman tushmaydi." },
    { q: 'Out-of-Bag (OOB) namunalar nima uchun foydali?', o: ['Modelni alohida test to\'plamisiz baholash mumkin', 'Ular modelni tezlashtiradi', 'Ular daraxtlar sonini belgilaydi', 'Ular hech narsa uchun kerak emas'],
      e: "OOB namunalarni o'sha daraxt ko'rmagan, shuning uchun ular \"tekin test to'plami\" vazifasini bajaradi (oob_score_)." },
    { q: 'max_features parametri nimani boshqaradi?', o: ["Har bo'linishda ko'riladigan belgilar sonini", 'Daraxtlar sonini', "Daraxt chuqurligini", "Bargdagi minimal namunalar sonini"],
      e: "Har bo'linishda faqat tasodifiy bir nechta belgi ko'riladi — bu daraxtlarni bir-biridan farqli qiladi." },
    { q: "Daraxtlar sonini 100 dan 1000 ga oshirsak, odatda nima bo'ladi?", o: ["Natija biroz yaxshilanadi yoki o'zgarmaydi, lekin sekinlashadi", 'Kuchli overfitting boshlanadi', 'Aniqlik keskin tushadi', "Model ishlamay qoladi"],
      e: "Daraxtlar sonini oshirish overfittingga olib kelmaydi: xato barqarorlashadi, faqat hisoblash vaqti oshadi." },
    { q: "O'qitish ma'lumotida eng katta uy 160 m². Model 400 m² li uy narxini qanday bashorat qiladi?", o: ['Taxminan eng katta uylar narxiga yaqin qiymat', "Chiziqni davom ettirib, juda katta narx", 'Xato beradi', 'Manfiy son qaytaradi'],
      e: "Daraxtlar faqat ko'rgan oraliqdagi o'rtachalarni qaytaradi — Random Forest ekstrapolyatsiya qila olmaydi." }
  ];
  let qi = 0, qs = 0, order = [];
  function quizStart() { qi = 0; qs = 0; order = Q.map(q => ({ ...q, opts: q.o.map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - 0.5) })); quizShow(); }
  function quizShow() {
    const box = $('quiz');
    if (qi >= order.length) {
      const pct = qs / order.length;
      box.innerHTML = `<div class="winner pop">${pct === 1 ? '🏆' : pct >= .7 ? '🌲' : pct >= .4 ? '🌳' : '🌱'}</div>
        <h2 style="text-align:center">${qs} / ${order.length} to'g'ri</h2>
        <p class="muted" style="text-align:center">${pct === 1 ? "Mukammal! Siz Random Forest ustasisiz!" : pct >= .7 ? "Zo'r natija! Mavzuni yaxshi tushundingiz." : "Yomon emas! Slaydlarni yana bir ko'rib chiqing."}</p>
        <button class="btn primary block" id="qAgain">🔁 Qaytadan</button>`;
      $('qAgain').onclick = quizStart; return;
    }
    const q = order[qi];
    box.innerHTML = `<div class="progress"><div style="width:${qi / order.length * 100}%"></div></div>
      <div class="muted" style="font-size:13px">Savol ${qi + 1} / ${order.length} · To'g'ri: ${qs}</div>
      <div class="q">${q.q}</div>` + q.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.t}</button>`).join('') + `<div id="qEx"></div>`;
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (box.dataset.locked === '1') return; box.dataset.locked = '1';
      const o = q.opts[+b.dataset.i];
      if (o.ok) qs++;
      box.querySelectorAll('.opt').forEach((x, i) => { if (q.opts[i].ok) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
      $('qEx').innerHTML = `<div class="explain">${o.ok ? '✅ To\'g\'ri! ' : '❌ Noto\'g\'ri. '}${q.e}</div><button class="btn primary block" id="qNext">${qi + 1 >= order.length ? 'Natija' : 'Keyingi savol'} ▶</button>`;
      $('qNext').onclick = () => { box.dataset.locked = '0'; qi++; quizShow(); };
    });
  }
  quizStart();
})();
