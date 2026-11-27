/* Random Forest Regressor — brauzer uchun noldan yozilgan kichik kutubxona.
   CART (variance reduction) + bootstrap + tasodifiy belgilar. */
(function (global) {
  'use strict';

  // Seed bilan ishlaydigan tasodifiy sonlar generatori (mulberry32)
  function makeRng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mean(arr, idx) {
    let s = 0;
    for (let i = 0; i < idx.length; i++) s += arr[idx[i]];
    return idx.length ? s / idx.length : 0;
  }

  function sampleFeatures(nF, k, rng) {
    const all = [];
    for (let i = 0; i < nF; i++) all.push(i);
    if (k >= nF) return all;
    for (let i = nF - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = all[i]; all[i] = all[j]; all[j] = t;
    }
    return all.slice(0, k);
  }

  class DecisionTreeRegressor {
    constructor(opts = {}) {
      this.maxDepth = opts.maxDepth ?? Infinity;
      this.minSamplesLeaf = Math.max(1, opts.minSamplesLeaf ?? 1);
      this.minSamplesSplit = Math.max(2, opts.minSamplesSplit ?? 2);
      this.maxFeatures = opts.maxFeatures ?? null; // son (nechta belgi)
      this.rng = opts.rng || Math.random;
      this.root = null;
      this.importances = null;
    }

    fit(X, y, idx) {
      this.X = X; this.y = y;
      this.nF = X[0].length;
      this.importances = new Array(this.nF).fill(0);
      if (!idx) { idx = []; for (let i = 0; i < y.length; i++) idx.push(i); }
      this.root = this._build(idx, 0);
      this.X = null; this.y = null;
      return this;
    }

    _build(idx, depth) {
      const y = this.y, n = idx.length;
      const value = mean(y, idx);
      const node = { value, n, depth };
      if (depth >= this.maxDepth || n < this.minSamplesSplit || n < 2 * this.minSamplesLeaf) return node;

      let sse = 0;
      for (let i = 0; i < n; i++) { const d = y[idx[i]] - value; sse += d * d; }
      if (sse <= 1e-12) return node;

      const k = this.maxFeatures ? Math.min(this.nF, this.maxFeatures) : this.nF;
      const feats = sampleFeatures(this.nF, k, this.rng);
      let best = null;
      const X = this.X;
      const L = this.minSamplesLeaf;

      for (const f of feats) {
        const sorted = idx.slice().sort((a, b) => X[a][f] - X[b][f]);
        let sumL = 0, sqL = 0;
        let sumT = 0, sqT = 0;
        for (let i = 0; i < n; i++) { const v = y[sorted[i]]; sumT += v; sqT += v * v; }
        for (let i = 0; i < n - 1; i++) {
          const v = y[sorted[i]];
          sumL += v; sqL += v * v;
          const nl = i + 1, nr = n - nl;
          if (nl < L || nr < L) continue;
          const xa = X[sorted[i]][f], xb = X[sorted[i + 1]][f];
          if (xa === xb) continue;
          const sumR = sumT - sumL, sqR = sqT - sqL;
          const cost = (sqL - sumL * sumL / nl) + (sqR - sumR * sumR / nr);
          if (!best || cost < best.cost) {
            best = { cost, f, thr: (xa + xb) / 2, pos: i + 1, sorted };
          }
        }
      }
      if (!best || best.cost >= sse - 1e-12) return node;

      this.importances[best.f] += sse - best.cost;
      const leftIdx = best.sorted.slice(0, best.pos);
      const rightIdx = best.sorted.slice(best.pos);
      node.feature = best.f;
      node.threshold = best.thr;
      node.gain = sse - best.cost;
      node.left = this._build(leftIdx, depth + 1);
      node.right = this._build(rightIdx, depth + 1);
      return node;
    }

    predictOne(x) {
      let node = this.root;
      while (node.left) node = x[node.feature] <= node.threshold ? node.left : node.right;
      return node.value;
    }

    predict(X) { return X.map(x => this.predictOne(x)); }
  }

  class RandomForestRegressor {
    constructor(opts = {}) {
      this.nEstimators = opts.nEstimators ?? 100;
      this.maxDepth = opts.maxDepth ?? Infinity;
      this.minSamplesLeaf = opts.minSamplesLeaf ?? 1;
      this.maxFeatures = opts.maxFeatures ?? null; // son yoki 0..1 ulush
      this.bootstrap = opts.bootstrap ?? true;
      this.seed = opts.seed ?? 42;
      this.trees = [];
      this.oobMasks = [];
    }

    fit(X, y) {
      const rng = makeRng(this.seed);
      const n = y.length, nF = X[0].length;
      let mf = this.maxFeatures;
      if (mf != null && mf > 0 && mf <= 1 && !Number.isInteger(mf)) mf = Math.max(1, Math.round(mf * nF));
      this.trees = []; this.oobMasks = []; this.samples = [];
      for (let t = 0; t < this.nEstimators; t++) {
        const idx = [];
        const inBag = new Uint8Array(n);
        if (this.bootstrap) {
          for (let i = 0; i < n; i++) { const j = Math.floor(rng() * n); idx.push(j); inBag[j] = 1; }
        } else {
          for (let i = 0; i < n; i++) { idx.push(i); inBag[i] = 1; }
        }
        const tree = new DecisionTreeRegressor({
          maxDepth: this.maxDepth, minSamplesLeaf: this.minSamplesLeaf,
          maxFeatures: mf, rng
        }).fit(X, y, idx);
        this.trees.push(tree);
        this.oobMasks.push(inBag);
        this.samples.push(idx);
      }
      // Belgilar muhimligi (normallashtirilgan)
      const imp = new Array(nF).fill(0);
      for (const tr of this.trees) {
        const s = tr.importances.reduce((a, b) => a + b, 0) || 1;
        tr.importances.forEach((v, i) => { imp[i] += v / s; });
      }
      const tot = imp.reduce((a, b) => a + b, 0) || 1;
      this.featureImportances = imp.map(v => v / tot);

      // OOB baho
      const sum = new Float64Array(n), cnt = new Uint32Array(n);
      this.trees.forEach((tr, t) => {
        const m = this.oobMasks[t];
        for (let i = 0; i < n; i++) if (!m[i]) { sum[i] += tr.predictOne(X[i]); cnt[i]++; }
      });
      const yt = [], yp = [];
      for (let i = 0; i < n; i++) if (cnt[i]) { yt.push(y[i]); yp.push(sum[i] / cnt[i]); }
      this.oobScore = yt.length > 2 ? r2(yt, yp) : null;
      return this;
    }

    predictOne(x, nTrees) {
      const k = Math.min(nTrees ?? this.trees.length, this.trees.length);
      let s = 0;
      for (let t = 0; t < k; t++) s += this.trees[t].predictOne(x);
      return s / k;
    }

    predict(X, nTrees) { return X.map(x => this.predictOne(x, nTrees)); }
  }

  function r2(yt, yp) {
    const m = yt.reduce((a, b) => a + b, 0) / yt.length;
    let ssr = 0, sst = 0;
    for (let i = 0; i < yt.length; i++) { ssr += (yt[i] - yp[i]) ** 2; sst += (yt[i] - m) ** 2; }
    return 1 - ssr / (sst || 1);
  }
  function mae(yt, yp) { let s = 0; for (let i = 0; i < yt.length; i++) s += Math.abs(yt[i] - yp[i]); return s / yt.length; }
  function rmse(yt, yp) { let s = 0; for (let i = 0; i < yt.length; i++) s += (yt[i] - yp[i]) ** 2; return Math.sqrt(s / yt.length); }

  // Gauss shovqini
  function gauss(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng(); while (v === 0) v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // 1 o'lchovli ma'lumot: uy maydoni (m²) -> narx (ming $)
  function makeAreaData(n, seed, noise = 1) {
    const rng = makeRng(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const x = 25 + rng() * 135;
      const base = 18 + 0.62 * x + 14 * Math.sin(x / 14) + (x > 100 ? 18 : 0);
      pts.push({ x, y: Math.max(8, base + gauss(rng) * 9 * noise) });
    }
    return pts.sort((a, b) => a.x - b.x);
  }

  const HOUSE_FEATURES = ['Maydon (m²)', 'Xonalar', 'Markazgacha (km)', 'Bino yoshi (yil)', 'Metro yaqin'];

  // Ko'p belgili uy ma'lumoti
  function makeHouseData(n, seed) {
    const rng = makeRng(seed);
    const X = [], y = [];
    for (let i = 0; i < n; i++) {
      const rooms = 1 + Math.floor(rng() * 5);
      const area = Math.round(22 + rooms * 18 + rng() * 30);
      const dist = Math.round((1 + rng() * 19) * 10) / 10;
      const age = Math.floor(rng() * 45);
      const metro = rng() < 0.4 ? 1 : 0;
      const perM2 = 1.45 * Math.exp(-dist / 16) + 0.25;           // ming $ / m²
      let p = area * perM2 * (1 - age * 0.007) * (metro ? 1.12 : 1) + rooms * 2.5;
      if (age < 3) p *= 1.08;                                       // yangi bino bonusi
      p *= 1 + gauss(rng) * 0.07;
      X.push([area, rooms, dist, age, metro]);
      y.push(Math.round(p * 10) / 10);
    }
    return { X, y, features: HOUSE_FEATURES };
  }

  global.RF = {
    makeRng, gauss, DecisionTreeRegressor, RandomForestRegressor,
    r2, mae, rmse, makeAreaData, makeHouseData, HOUSE_FEATURES
  };
})(window);
