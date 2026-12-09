/* ============ Croâ Défense : moteur (sans dessin, utilisable aussi pour les tests) ============ */
"use strict";
const ENG = (() => {
  const COLS = 9, ROWS = 12;
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const key = (x, y) => x + "," + y;

  /* ---- chemins ---- */
  function mkPath(pts){
    const segs = []; let len = 0;
    for (let i = 0; i < pts.length - 1; i++){ const a = pts[i], b = pts[i + 1], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); segs.push({ a, b, l, d0: len }); len += l; }
    return { pts, segs, len };
  }
  function posAt(p, d){
    if (d <= 0){ const s = p.segs[0]; return { x: s.a[0], y: s.a[1], dx: Math.sign(s.b[0] - s.a[0]), dy: Math.sign(s.b[1] - s.a[1]) }; }
    for (const s of p.segs){ if (d <= s.d0 + s.l){ const f = (d - s.d0) / (s.l || 1), dx = Math.sign(s.b[0] - s.a[0]), dy = Math.sign(s.b[1] - s.a[1]); return { x: s.a[0] + (s.b[0] - s.a[0]) * f, y: s.a[1] + (s.b[1] - s.a[1]) * f, dx, dy }; } }
    const s = p.segs[p.segs.length - 1]; return { x: s.b[0], y: s.b[1], dx: 0, dy: 1 };
  }
  function pathCells(pts){ const out = []; for (let i = 0; i < pts.length - 1; i++){ const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.abs(x1 - x0) + Math.abs(y1 - y0);
      for (let k = 0; k <= n; k++){ const x = x0 + Math.sign(x1 - x0) * k, y = y0 + Math.sign(y1 - y0) * k; if (y >= 0 && y < ROWS && x >= 0 && x < COLS) out.push([x, y]); } } return out; }

  /* ---- vagues ---- */
  // vague « virtuelle » : sur un niveau court, la vague n correspond à la vague n × scale de la version longue
  const vwave = (L, n) => { const sc = L.scale || 1; if (n <= 0) return 0; return n <= L.waves ? Math.max(1, Math.round(n * sc)) : Math.round(L.waves * sc) + (n - L.waves); };
  function waveHp(L, n){ const m = vwave(L, n) - 1; return L.hp * (1 + .085 * m + .0028 * m * m) * (n > L.waves ? 1 + .02 * (n - L.waves) : 1); }
  function buildWave(L, n){
    const real = n; n = vwave(L, real); const prevV = vwave(L, real - 1);
    const rnd = seeded(L.seed * 131 + n * 7919), out = [], np = L.paths.length;
    const pool = L.pool.filter(p => p.from <= n); const tw = pool.reduce((a, p) => a + p.w, 0);
    const pick = () => { let r = rnd() * tw; for (const p of pool){ if ((r -= p.w) <= 0) return p.t; } return pool[0].t; };
    const final = real === L.waves, every = L.miniEvery || 10;
    let count = Math.round((6 + n * .85) * L.dens * (final && !L.boss ? 1.8 : 1));
    const groups = n < 3 ? 1 : n < 10 ? 2 : 3; let t = 0;
    for (let g = 0; g < groups; g++){
      const tp = pick(), B = BUGS[tp], c = Math.max(2, Math.round(count / groups * (B.hp > 45 ? .55 : B.sp > 1.3 ? 1.1 : 1)));
      const iv = (B.sp > 1.3 ? .38 : B.hp > 45 ? .95 : .53) / Math.sqrt(L.dens);   // insectes plus rapprochés : vagues plus courtes
      for (let i = 0; i < c; i++){ out.push({ at: t, t: tp, p: L.split ? Math.floor(rnd() * np) : (g + n) % np }); t += iv; }
      t += 1.2;
    }
    const mid = t * .55;
    if (Math.floor(n / every) > Math.floor(prevV / every) && !final){ const mi = L.minis[(Math.floor(n / every) - 1) % L.minis.length]; out.push({ at: mid, t: mi, p: n % np });
      if (real > L.waves && (real - L.waves) % 15 === 0 && L.boss) out.push({ at: mid + 3, t: L.boss, p: 0 }); }
    if (final){ if (L.boss) out.push({ at: mid, t: L.boss, p: 0 }); else if (L.finalMinis) L.finalMinis.forEach((t, k) => out.push({ at: mid + k * 4, t, p: k % np })); else out.push({ at: mid, t: L.minis[L.minis.length - 1], p: 0 }, { at: mid + 4, t: L.minis[0], p: np - 1 }); }
    out.sort((a, b) => a.at - b.at);
    return { list: out, hp: waveHp(L, real), sp: 1 + Math.min(.25, n * .004) };
  }

  /* ---- état d'un niveau ---- */
  function create(L, opt = {}){
    if (opt.hard) L = { ...L, hp: L.hp * 1.6 };
    if (opt.hpMul) L = { ...L, hp: L.hp * opt.hpMul };
    const bonus = opt.bonus || {}, tal = opt.tal || {}, tad0 = opt.tad || 30 + 2 * (bonus.tad || 0), S = {
      L, opt, t: 0, cols: COLS, rows: ROWS, paths: L.paths.map(mkPath), air: L.air ? mkPath(L.air) : null,
      grid: [], frogs: [], bugs: [], shots: [], puddles: [], ev: [], uid: 1,
      dew: Math.round((250 + 30 * (bonus.dew || 0) + 15 * (tal.dew || 0)) * (opt.dewMul || 1)), tal,
      pow: { rain: 0, crapo: 0, free: 0 }, powOn: !!opt.powers && !opt.noPow, rainT: 0, freeNext: false, hero: null, heroOn: !!opt.hero && !opt.noHero,
      closed: new Set((L.changes || []).filter(c => c.k === "open").map(c => c.p)), tide: 0, cave: [], plans: {}, warn: null, tad: tad0, maxTad: tad0, evt: null, heron: null, oneType: null,
      wave: 0, waves: L.waves, queue: [], waveInfo: {}, cleared: 0, state: "play", endless: false, best: 0,
      stats: { powers: 0, kills: 0, fly: 0, armor: 0, boss: 0, leaks: 0, built: 0, sold: 0, upgrades: 0, pathUps: 0, maxTier: 0, early: 0, spent: 0, maxFrogs: 0, types: {}, dewGot: 0, rainette: 0, byType: {}, events: 0 }
    };
    for (let y = 0; y < ROWS; y++){ S.grid[y] = []; for (let x = 0; x < COLS; x++) S.grid[y][x] = { path: 0, block: 0, build: 0, bonus: null, slow: 0, tun: 0, frog: null }; }
    const pc = []; L.paths.forEach(p => pathCells(p).forEach(c => pc.push(c)));
    pc.forEach(([x, y]) => S.grid[y][x].path = 1);
    L.block.forEach(([x, y]) => { if (S.grid[y] && S.grid[y][x] && !S.grid[y][x].path) S.grid[y][x].block = 1; });
    L.slow.forEach(([x, y]) => { if (S.grid[y] && S.grid[y][x]) S.grid[y][x].slow = 1; });
    L.tun.forEach(([x, y]) => { if (S.grid[y] && S.grid[y][x]) S.grid[y][x].tun = 1; });
    L.bonus.forEach(([x, y, k]) => { if (S.grid[y] && S.grid[y][x] && !S.grid[y][x].path) S.grid[y][x].bonus = k; });
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++){ const c = S.grid[y][x]; if (c.path || c.block) continue;
      if (pc.some(([px, py]) => Math.max(Math.abs(px - x), Math.abs(py - y)) <= L.reach)) c.build = 1; }
    const last = L.paths[0][L.paths[0].length - 1]; S.nest = { x: last[0], y: last[1] };
    if (L.permEvt) S.evt = { k: L.permEvt, t: 1e9, max: 1e9 };
    return S;
  }

  /* ---- grenouilles ---- */
  function stats(S, f){
    const F = FROGS[f.t], st = { ...F };
    for (let i = 0; i < f.lvl; i++) Object.assign(st, F.lv[i]);
    if (f.path) for (let i = 0; i < f.tier; i++) Object.assign(st, F[f.path].t[i]);
    const b = S.opt.bonus || {}, cell = S.grid[f.y][f.x], tl = S.tal || {}, tr = tl[f.t] || 0;
    if (f.hero){ const h = f.hl - 1; st.dmg *= 1 + .22 * h; st.rate /= 1 + .05 * h; st.range += .07 * h; st.multi = f.hl >= 10 ? 3 : f.hl >= 4 ? 2 : 1; }
    // talents
    if (tr){ if (f.t === "rainette") st.rate /= 1 + .05 * tr; if (f.t === "verre" && st.slow) st.slow = Math.min(.85, st.slow * (1 + .06 * tr));
      if (f.t === "dendrobate"){ st.poison *= 1 + .07 * tr; if (st.puddle) st.puddle *= 1 + .07 * tr; } if (f.t === "volante") st.range *= 1 + .05 * tr;
      if (f.t === "tresor"){ if (st.income) st.income = Math.round(st.income * (1 + .1 * tr)); if (st.luck) st.luck *= 1 + .1 * tr; }
      if (["ouaouaron", "buffle", "pelobate"].includes(f.t)) st.dmg *= 1 + .07 * tr; }
    // synergies des voisines directes
    let dm = 0, rm = 0, gm = 0, pm = 0; st.boss = f.hero && f.hl >= 7 ? .5 : 0; st.syn = [];
    for (const o of S.frogs){ if (o === f || Math.max(Math.abs(o.x - f.x), Math.abs(o.y - f.y)) !== 1) continue; const A = SYN[o.t]; if (!A) continue; st.syn.push(o.t);
      dm += A.dmg || 0; rm += A.rate || 0; gm += A.range || 0; pm += A.poison || 0; st.boss += A.boss || 0; if (A.under && st.tg.includes("g") && !st.tg.includes("u")) st.tg += "u"; if (A.loot) st.lootSyn = Math.max(st.lootSyn || 0, A.loot); }
    if (st.rate) st.rate /= (1 + .04 * (b.speed || 0)) * (1 + rm);
    if (st.dmg) st.dmg *= 1 + dm; if (st.gdmg) st.gdmg *= 1 + dm; if (st.poison) st.poison *= 1 + pm; if (st.puddle) st.puddle *= 1 + pm;
    st.range *= (cell.bonus === "range" ? 1.2 : S.L.dark * (S.evt && S.evt.k === "night" ? .85 : 1)) * (1 + gm) * (S.opt.rangeMul || 1) * (S.tide > 0 ? .9 : 1);
    if (cell.bonus === "dmg"){ st.dmg = (st.dmg || 0) * 1.25; if (st.poison) st.poison *= 1.25; if (st.puddle) st.puddle *= 1.25; if (st.gdmg) st.gdmg *= 1.25; }
    return st;
  }
  const canPlace = (S, x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && S.grid[y][x].build && !S.grid[y][x].frog;
  const costOf = (S, t) => FROGS[t].hero ? 0 : S.freeNext ? 0 : FROGS[t].cost;
  function place(S, t, x, y){
    const F = FROGS[t], hero = !!F.hero, cost = costOf(S, t); if (!canPlace(S, x, y) || S.dew < cost || S.state !== "play") return null;
    if (hero && (!S.heroOn || S.hero)) return null;
    if (S.opt.ban && S.opt.ban.includes(t)) return null;
    if (!hero){ if (S.opt.oneType && S.oneType && S.oneType !== t) return null; if (S.opt.oneType) S.oneType = t; }
    const md = (S.opt.modes && S.opt.modes[t]) || (t === "ouaouaron" ? "strong" : "first");
    const f = { id: S.uid++, t, x, y, lvl: 0, path: null, tier: 0, cd: .3, mode: md, spent: cost, shots: 0, leap: null, gl: [], anim: 0, face: 1, dmg: 0, kills: 0, at: S.t };
    if (!hero && S.freeNext){ S.freeNext = false; f.free = true; }
    if (hero){ f.hero = true; f.hl = 1; f.xp = 0; f.mv = 0; S.hero = f; }
    S.dew -= cost; S.stats.spent += cost; S.grid[y][x].frog = f; S.frogs.push(f);
    if (!hero){ S.stats.built++; S.stats.types[t] = 1; if (t === "rainette") S.stats.rainette++; }
    S.stats.maxFrogs = Math.max(S.stats.maxFrogs, S.frogs.filter(o => !o.hero).length); S.ev.push({ k: "place", f }); return f;
  }
  /* annuler une pose récente : remboursement complet */
  function unplace(S, f){
    if (!f || f.hero || f.lvl || f.path || S.frogs.indexOf(f) < 0) return false;
    S.dew += f.spent; S.stats.spent -= f.spent; if (f.free) S.freeNext = true;
    S.grid[f.y][f.x].frog = null; S.frogs.splice(S.frogs.indexOf(f), 1); S.stats.built--; if (f.t === "rainette") S.stats.rainette--;
    if (!S.frogs.some(o => o.t === f.t)) delete S.stats.types[f.t]; S.ev.push({ k: "unplace", f }); return true;
  }
  /* Léo saute vers une autre case libre */
  function moveHero(S, x, y){
    const f = S.hero; if (!f || f.mv > 0 || !canPlace(S, x, y) || S.state !== "play") return false;
    const from = [f.x, f.y]; S.grid[f.y][f.x].frog = null; f.x = x; f.y = y; S.grid[y][x].frog = f; f.mv = HERO.moveCd; f.cd = Math.max(f.cd, .6); f.leap = null;
    S.ev.push({ k: "heromove", f, from }); return true;
  }
  function heroXp(S, n){ const f = S.hero; if (!f || f.hl >= HERO.max) return; f.xp += n * (1 + .2 * ((S.tal || {}).hero || 0));
    while (f.hl < HERO.max && f.xp >= HERO.need(f.hl)){ f.xp -= HERO.need(f.hl); f.hl++; S.ev.push({ k: "herolvl", f }); } if (f.hl >= HERO.max) f.xp = 0; }
  /* prochaine amélioration possible : {step, cost, path, d} ; which = "c" | "A" | "B" */
  function nextUp(S, f, which){
    const F = FROGS[f.t];
    if (f.hero) return null;
    if (which === "c"){ if (f.lvl >= 2) return null; const step = f.lvl === 0 ? "c1" : "c2"; return { step, cost: Math.round(F.cost * UPC[step]), d: F.lv[f.lvl].d }; }
    if (f.lvl < 2 || (f.path && f.path !== which) || f.tier >= 2) return null;
    const step = which + (f.tier + 1); return { step, cost: Math.round(F.cost * UPC[f.tier ? "t2" : "t1"]), d: F[which].t[f.tier].d, name: F[which].n };
  }
  function upgrade(S, f, which){
    const u = nextUp(S, f, which); if (!u || S.dew < u.cost || S.opt.noUp || (S.opt.noPath && which !== "c")) return false;
    if (S.opt.unlocked && !S.opt.unlocked(f.t, u.step)) return false;
    S.dew -= u.cost; f.spent += u.cost; S.stats.spent += u.cost; S.stats.upgrades++;
    if (which === "c") f.lvl++; else { f.path = which; f.tier++; S.stats.pathUps++; S.stats.maxTier = Math.max(S.stats.maxTier, f.tier); }
    f.gl = []; S.ev.push({ k: "upgrade", f }); return true;
  }
  const sellRate = S => .7 + .05 * ((S.tal || {}).sell || 0);
  function sell(S, f){
    if (f.hero) return 0;
    const back = Math.round(f.spent * sellRate(S)); S.dew += back; S.grid[f.y][f.x].frog = null; S.frogs.splice(S.frogs.indexOf(f), 1); S.stats.sold++;
    S.ev.push({ k: "sell", f, back }); return back;
  }

  /* ---- pouvoirs actifs ---- */
  const powCd = (S, k) => POWERS[k].cd * (1 - .08 * ((S.tal || {}).pow || 0));
  function power(S, k, x, y){
    if (!S.powOn || S.state !== "play" || S.pow[k] > 0) return false;
    if (k === "rain"){ S.rainT = POWERS.rain.dur; }
    if (k === "crapo"){ const R = 1.4; let n = 0;
      for (const e of S.bugs){ if (e.dead || e.under || Math.hypot(e.x - x, e.y - y) > R || (e.d < .2 && e.y < 0)) continue; n++;
        hurt(S, e, e.B.boss ? e.max * .06 : e.B.mini ? e.max * .12 : e.max * .75 + 20, true); }
      S.ev.push({ k: "crapo", x, y, r: R, n }); }
    if (k === "free"){ if (S.freeNext) return false; S.freeNext = true; }
    S.pow[k] = powCd(S, k); S.stats.powers++; S.ev.push({ k: "power", p: k }); return true;
  }

  /* ---- terrain qui change ---- */
  function nearestFree(S, x, y, avoid){ let best = null;
    for (let yy = 0; yy < ROWS; yy++) for (let xx = 0; xx < COLS; xx++){ if (!canPlace(S, xx, yy) || avoid.some(([a, b]) => a === xx && b === yy)) continue; const d = Math.hypot(xx - x, yy - y); if (!best || d < best.d) best = { x: xx, y: yy, d }; }
    return best; }
  function removeCells(S, cells, kind){ const moved = [];
    for (const [x, y] of cells){ const c = S.grid[y][x], f = c.frog;
      if (f){ const to = nearestFree(S, x, y, cells); c.frog = null;
        if (to){ f.x = to.x; f.y = to.y; S.grid[to.y][to.x].frog = f; f.leap = null; moved.push({ f, from: [x, y] }); }
        else { S.dew += f.spent; S.frogs.splice(S.frogs.indexOf(f), 1); if (f.hero) S.hero = null; } }
      c.build = 0; c.bonus = null; if (kind === "sink") c.sunk = 1; else c.block = 1; }
    return moved; }
  // choix (déterministe) des cases touchées par un changement de terrain à la vague n
  function planOf(S, ch, n){
    const rnd = seeded(S.L.seed * 29 + n * 13 + 5), pick = (arr, k) => { const a = arr.slice(), out = []; while (out.length < k && a.length) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };
    const all = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) all.push([x, y]);
    const nearPath = (x, y, r) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (S.grid[yy] && S.grid[yy][xx] && S.grid[yy][xx].path) return true; return false; };
    if (ch.k === "open") return { cells: pathCells(S.L.paths[ch.p]).slice(0, 4) };
    if (ch.k === "tide") return { cells: [] };
    if (ch.k === "sink" || ch.k === "fall"){
      const gone = pick(all.filter(([x, y]) => S.grid[y][x].build && !S.grid[y][x].bonus), ch.n);
      const fresh = pick(all.filter(([x, y]) => { const c = S.grid[y][x]; return !c.build && !c.path && !c.block && !c.sunk && nearPath(x, y, ch.k === "fall" ? 1 : 2); }), ch.k === "fall" ? 1 : ch.n);
      return { cells: gone, fresh }; }
    if (ch.k === "cavein"){
      if (n === ch.w){ const P = S.paths[0], cand = []; for (let d = 2; d < P.len - 3; d += 1){ const q = posAt(P, d), x = Math.round(q.x), y = Math.round(q.y); if (y < 1) continue; const c = S.grid[y][x]; if (!c.tun && !c.slow && !cand.some(([a, b]) => a === x && b === y)) cand.push([x, y]); }
        const st = Math.floor(rnd() * Math.max(1, cand.length - 3)); return { cells: cand.slice(st, st + 3) }; }
      return { cells: S.cave.slice() }; }
    return { cells: [] };
  }
  const nextTrigger = (ch, n) => { if (ch.k === "tide"){ if (n < ch.w) return ch.w; return n + (ch.every - (n - ch.w) % ch.every || ch.every); }
    return [ch.w, ch.k === "cavein" ? ch.w2 : null].filter(w => w != null && w > n).sort((a, b) => a - b)[0]; };
  function terrain(S, ch, n){
    const key = (S.L.changes || []).indexOf(ch) + "@" + n, plan = S.plans[key] || planOf(S, ch, n); delete S.plans[key];
    if (S.warn && S.warn.w === n) S.warn = null;
    if (ch.k === "open"){ S.closed.delete(ch.p); S.ev.push({ k: "terrain", t: "open", cells: [] }); return; }
    if (ch.k === "tide"){ S.tide = ch.dur; S.ev.push({ k: "terrain", t: "tide", cells: [] }); return; }
    if (ch.k === "sink" || ch.k === "fall"){
      const gone = plan.cells.filter(([x, y]) => S.grid[y][x].build), moved = removeCells(S, gone, ch.k), fresh = plan.fresh.filter(([x, y]) => { const c = S.grid[y][x]; return !c.build && !c.path && !c.block && !c.sunk; });
      fresh.forEach(([x, y]) => { S.grid[y][x].build = 1; if (ch.k === "fall") S.grid[y][x].bonus = "range"; });
      S.ev.push({ k: "terrain", t: ch.k, cells: gone, fresh, moved }); return; }
    if (ch.k === "cavein"){
      if (n === ch.w){ plan.cells.forEach(([x, y]) => S.grid[y][x].tun = 1); S.cave = plan.cells; S.ev.push({ k: "terrain", t: "cavein", cells: plan.cells }); }
      else { S.cave.forEach(([x, y]) => S.grid[y][x].tun = 0); const cells = S.cave; S.cave = []; S.ev.push({ k: "terrain", t: "collapse", cells }); }
    }
  }
  // annonce 2 vagues avant un changement de terrain
  function warnTerrain(S, n){
    for (const ch of S.L.changes || []){ const tw = nextTrigger(ch, n); if (tw !== n + 2) continue;
      const k = ch.k === "cavein" && tw === ch.w2 ? "collapse" : ch.k, key = S.L.changes.indexOf(ch) + "@" + tw, plan = S.plans[key] = planOf(S, ch, tw);
      S.warn = { k, w: tw, cells: plan.cells, fresh: plan.fresh || [] }; S.ev.push({ k: "warn", t: k, w: tw }); }
  }

  /* ---- vagues ---- */
  const waveDone = (S, n) => { const w = S.waveInfo[n]; return !w || (w.left === 0 && w.alive === 0); };
  function earlyBonus(S){
    if (S.wave === 0 || S.wave >= S.waves && !S.endless) return 0;
    const w = S.waveInfo[S.wave]; if (!w || (w.left === 0 && w.alive === 0)) return 0;
    return Math.round((8 + 1.5 * S.wave) * Math.min(1, (w.left + w.alive) / w.total));
  }
  const canLaunch = S => S.state === "play" && (S.endless || S.wave < S.waves) && (!S.waveInfo[S.wave] || S.waveInfo[S.wave].left === 0);
  function launch(S){
    if (!canLaunch(S)) return false;
    const bonus = earlyBonus(S); if (bonus){ S.dew += bonus; S.stats.early++; S.ev.push({ k: "early", n: bonus }); }
    const n = ++S.wave, w = buildWave(S.L, n);
    S.waveInfo[n] = { total: w.list.length, left: w.list.length, alive: 0, hp: w.hp, sp: w.sp, cleared: false };
    w.list.forEach(e => S.queue.push({ at: S.t + e.at, t: e.t, p: e.p, w: n }));
    if (S.L.events !== false && n >= 5 && n % 6 === 5){ const rnd = seeded(S.L.seed * 17 + n * 101), keys = Object.keys(EVENTS), k = keys[Math.floor(rnd() * keys.length)];
      S.evt = { k, t: EVENTS[k].t, max: EVENTS[k].t }; S.stats.events++;
      if (k === "heron"){ const rows = []; for (let y = 1; y < ROWS - 1; y++) if (S.grid[y].some(c => c.path)) rows.push(y); S.heron = { y: rows[Math.floor(rnd() * rows.length)], t: 2.5 }; }
      S.ev.push({ k: "event", e: k }); }
    for (const ch of S.L.changes || []){
      if (ch.k === "tide"){ if (n >= ch.w && (n - ch.w) % ch.every === 0) terrain(S, ch, n); }
      else if (n === ch.w || (ch.k === "cavein" && n === ch.w2)) terrain(S, ch, n); }
    warnTerrain(S, n);
    S.queue.sort((a, b) => a.at - b.at); S.ev.push({ k: "wave", n });
    return true;
  }
  function spawn(S, t, p, n, d = 0, hpOverride, forcePath){
    if (S.closed.size && S.closed.has(Math.min(p, S.paths.length - 1))) p = 0;
    const B = BUGS[t], wi = S.waveInfo[n] || S.waveInfo[S.wave], fly = !!B.fly, path = forcePath || (fly && S.air && !B.boss) ? (forcePath || S.air) : S.paths[Math.min(p, S.paths.length - 1)];   // les chefs prennent le long chemin
    const wm = wi ? wi.hp : 1, hp = hpOverride || B.hp * (B.boss ? 1 + (wm - 1) * .3 : B.mini ? (1 + (wm - 1) * .55) * (S.L.miniMul || 1) : wm);
    const e = { id: S.uid++, t, B, hp, max: hp, sp: B.sp * (wi ? wi.sp : 1) * (S.L.spMul || 1) * (S.opt.spMul || 1), armor: (B.armor || 0) + (S.opt.armorAdd || 0), fly, camo: !!B.camo, path, d, x: 0, y: 0, w: n,
      slow: 0, slowT: 0, frz: 0, stun: 0, poison: null, vuln: null, rev: 0, under: false, surfT: 0, dig: 0, sumT: 0, sum: 0, dead: false, ph: Math.random() * 9 };
    const p0 = posAt(path, d); e.x = p0.x; e.y = p0.y; e.dx = p0.dx; e.dy = p0.dy;
    S.bugs.push(e); if (wi) wi.alive++; return e;
  }

  /* ---- dégâts ---- */
  function hurt(S, e, amt, pierce, f){
    if (e.dead) return;
    const ar = Math.max(0, e.armor - (e.vuln ? e.vuln.ar : 0));
    let a = pierce ? amt : Math.max(amt * .2, amt - ar);
    if (e.vuln) a *= 1 + e.vuln.m;
    if (f) f.dmg += Math.min(a, Math.max(0, e.hp));
    e.hp -= a; e.hit = .12;
    if (e.hp <= 0) kill(S, e, f);
  }
  function kill(S, e, by){
    e.dead = true; const b = S.opt.bonus || {}; let luck = 0;
    if (by){ const st = stats(S, by); if (st.lootSyn) luck += st.lootSyn; by.kills++; if (by.hero) heroXp(S, e.B.boss ? 30 : e.B.mini ? 12 : 1); }
    if (S.evt && S.evt.k === "fireflies") luck += .5;
    for (const f of S.frogs) if (f.t === "tresor"){ const st = stats(S, f); if (st.luck && Math.hypot(f.x - e.x, f.y - e.y) <= st.range) luck = Math.max(luck, st.luck); }
    const g = Math.round(e.B.dew * (1 + .06 * (b.loot || 0)) * (1 + luck) * (S.opt.lootMul || 1)); S.dew += g; S.stats.dewGot += g; S.stats.byType[e.t] = (S.stats.byType[e.t] || 0) + 1;
    if (e.B.split){ const wi = S.waveInfo[e.w], hp = BUGS.fourmi.hp * (1 + ((wi ? wi.hp : 1) - 1) * .6); for (let i = 0; i < e.B.split; i++) spawn(S, "fourmi", 0, e.w, Math.max(0, e.d - i * .25), hp, e.path); }
    S.stats.kills++; if (e.fly) S.stats.fly++; if (e.B.armor) S.stats.armor++; if (e.B.boss || e.B.mini) S.stats.boss++;
    S.ev.push({ k: "kill", x: e.x, y: e.y, t: e.t, g, boss: !!e.B.boss, mini: !!e.B.mini, by: by || null });
    if (e.poison && e.poison.spread){ const near = S.bugs.filter(o => !o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 1.4).sort((a, c) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(c.x - e.x, c.y - e.y)).slice(0, e.poison.spread);
      near.forEach(o => { o.poison = { dps: e.poison.dps * .85, t: 4, spread: e.poison.spread, f: e.poison.f }; S.ev.push({ k: "spread", x: e.x, y: e.y, x2: o.x, y2: o.y }); }); }
  }
  const visible = e => !e.camo || e.rev > 0;
  function canHit(tg, e){ if (e.dead) return false; if (e.under) return tg.includes("u"); if (e.fly) return tg.includes("a"); return tg.includes("g"); }
  function targets(S, f, st, range = st.range, cx = f.x, cy = f.y){
    const out = []; for (const e of S.bugs){ if (!canHit(st.tg, e) || !visible(e)) continue; if (e.d < .2 && e.y < 0) continue; if (Math.hypot(e.x - cx, e.y - cy) <= range + .05) out.push(e); } return out;
  }
  function sortMode(list, mode, f){
    const rem = e => e.path.len - e.d;
    if (mode === "last") list.sort((a, b) => rem(b) - rem(a));
    else if (mode === "strong") list.sort((a, b) => b.hp - a.hp);
    else if (mode === "near" && f) list.sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y));
    else if (mode === "air") list.sort((a, b) => (b.fly - a.fly) || rem(a) - rem(b));
    else list.sort((a, b) => rem(a) - rem(b));
    return list;
  }

  /* ---- zone de crachat : choisie par le joueur, sinon le point du chemin le plus rentable devant la grenouille ---- */
  function spotOf(S, f, st){
    if (f.spot && Math.hypot(f.spot[0] - f.x, f.spot[1] - f.y) <= st.range + .05) return { x: f.spot[0], y: f.spot[1] };
    const key = st.range.toFixed(2) + "|" + S.closed.size + "|" + (st.splash || .5);
    if (f.autoKey === key) return f.autoSpot;
    const pts = []; S.paths.forEach((p, i) => { if (S.closed.has(i)) return; for (let d = 0; d <= p.len; d += .25){ const q = posAt(p, d); if (q.y >= 0) pts.push(q); } });
    const r = st.splash || .5; let best = null;
    for (const q of pts){ const dist = Math.hypot(q.x - f.x, q.y - f.y); if (dist > st.range * .9) continue;
      const cov = pts.reduce((a, o) => a + (Math.hypot(o.x - q.x, o.y - q.y) <= r ? 1 : 0), 0), sc = cov - dist * .6; if (!best || sc > best.sc) best = { x: q.x, y: q.y, sc }; }
    f.autoKey = key; f.autoSpot = best ? { x: best.x, y: best.y } : null; return f.autoSpot;
  }
  function setSpot(S, f, x, y){ const st = stats(S, f); if (Math.hypot(x - f.x, y - f.y) > st.range) return false;
    let best = null; S.paths.forEach((p, i) => { if (S.closed.has(i)) return; for (let d = 0; d <= p.len; d += .1){ const q = posAt(p, d), dd = Math.hypot(q.x - x, q.y - y); if (!best || dd < best.dd) best = { x: q.x, y: q.y, dd }; } });
    f.spot = best && best.dd < .7 && Math.hypot(best.x - f.x, best.y - f.y) <= st.range ? [best.x, best.y] : [x, y]; return true; }

  /* ---- attaques ---- */
  function act(S, f, dt){
    const st = stats(S, f); f.anim = Math.max(0, f.anim - dt);
    if (st.gliders){ while (f.gl.length < st.gliders) f.gl.push({ a: f.gl.length / st.gliders * 6.283, cd: 0, x: f.x, y: f.y }); f.gl.length = st.gliders;
      for (const g of f.gl){ g.a += dt * 1.6; g.x = f.x + Math.cos(g.a) * 1.25; g.y = f.y + Math.sin(g.a) * 1.25; g.cd -= dt;
        if (g.cd <= 0){ const T = sortMode(targets(S, f, { tg: "a" }, 1.1, g.x, g.y), "first")[0]; if (T){ hurt(S, T, st.gdmg, false, f); g.cd = .8; S.ev.push({ k: "glide", x: g.x, y: g.y, e: T }); } } } }
    if (st.atk === "none") return;
    if (f.web > 0){ f.web -= dt; return; }
    f.cd -= dt; if (f.cd > 0) return;
    const fire = () => { f.cd = st.rate; f.anim = .25; };
    if (st.atk === "tongue" || st.atk === "swallow"){
      const list = sortMode(targets(S, f, st), f.mode, f); if (!list.length) return;
      fire(); list.slice(0, st.multi || 1).forEach(T => {
        hurt(S, T, st.dmg * (T.B.boss || T.B.mini ? 1 + st.boss : 1), st.atk === "swallow", f);
        if (st.pull && !T.dead && !T.B.boss){ T.d = Math.max(0, T.d - st.pull * (T.B.mini ? .5 : 1)); }
        f.face = T.x >= f.x ? 1 : -1; S.ev.push({ k: "tongue", f, x: T.x, y: T.y, big: st.atk === "swallow" }); });
      return;
    }
    if (st.atk === "spit" || st.atk === "goo"){   // crache toujours au même endroit du chemin, devant elle
      const sp = spotOf(S, f, st); if (!sp) return;
      const R = (st.splash || .5) + .35; if (!S.bugs.some(e => canHit(st.tg, e) && visible(e) && Math.hypot(e.x - sp.x, e.y - sp.y) <= R && !(e.d < .2 && e.y < 0))) return;
      fire(); f.face = sp.x >= f.x ? 1 : -1; f.shots++;
      S.shots.push({ k: st.atk, x: f.x, y: f.y, e: null, tx: sp.x, ty: sp.y, st, f, shot: f.shots, sp: st.atk === "spit" ? 10 : 11 });
      return;
    }
    if (st.atk === "slam"){
      let cx = f.x, cy = f.y, rad = st.range;
      if (st.leap){ rad = 1.35;
        if (f.leap && Math.hypot(f.leap[0] - f.x, f.leap[1] - f.y) <= st.leap){ cx = f.leap[0]; cy = f.leap[1]; }
        else { const T = sortMode(targets(S, f, st, st.leap), f.mode, f)[0]; if (!T) return; cx = T.x; cy = T.y; } }
      const hit = S.bugs.filter(e => !e.dead && !e.fly && !e.under && Math.hypot(e.x - cx, e.y - cy) <= rad + .05);
      if (!hit.some(visible)) return;
      fire(); hit.forEach(e => { hurt(S, e, st.dmg * (e.B.boss || e.B.mini ? 1 + st.boss : 1), false, f); if (st.stun && !e.B.boss) e.stun = Math.max(e.stun, st.stun * (e.B.mini ? .5 : 1)); });
      S.ev.push({ k: "slam", f, x: cx, y: cy, r: rad }); return;
    }
    if (st.atk === "chain"){
      const first = sortMode(targets(S, f, st), f.mode, f)[0]; if (!first) return;
      fire(); const hit = [first]; let cur = first;
      while (hit.length < st.chain){ const nx = S.bugs.filter(e => e.fly && !e.dead && visible(e) && !hit.includes(e) && Math.hypot(e.x - cur.x, e.y - cur.y) < 1.5).sort((a, b) => Math.hypot(a.x - cur.x, a.y - cur.y) - Math.hypot(b.x - cur.x, b.y - cur.y))[0]; if (!nx) break; hit.push(nx); cur = nx; }
      S.ev.push({ k: "chain", f, pts: hit.map(e => [e.x, e.y]) });
      hit.forEach(e => hurt(S, e, st.dmg * ((e.B.boss || e.B.mini) ? (st.bossMul || 1) + st.boss : 1), false, f)); return;
    }
    if (st.atk === "dig"){
      const T = sortMode(targets(S, f, st), f.mode, f)[0]; if (!T) return;
      fire(); const hit = st.splash ? S.bugs.filter(e => !e.dead && !e.fly && Math.hypot(e.x - T.x, e.y - T.y) <= st.splash) : [T];
      hit.forEach(e => { hurt(S, e, st.dmg * (e.under && st.underMul ? st.underMul : 1) * (e.B.boss || e.B.mini ? 1 + st.boss : 1), false, f); if (st.stun && !e.B.boss) e.stun = Math.max(e.stun, st.stun); if (st.surface && e.under) e.surfT = st.surface; });
      S.ev.push({ k: "dig", f, x: T.x, y: T.y }); return;
    }
  }
  function impact(S, s){
    const st = s.st, R = st.splash || .5;
    const hit = S.bugs.filter(e => !e.dead && canHit(st.tg, e) && Math.hypot(e.x - s.tx, e.y - s.ty) <= R);
    if (s.k === "spit"){
      hit.forEach(e => { hurt(S, e, st.dmg, true, s.f); const p = e.poison; if (!p || p.dps <= st.poison) e.poison = { dps: st.poison, t: 4, spread: st.spread || 0, f: s.f }; else p.t = 4; });
      if (st.puddle){ // flaque posée sur le chemin le plus proche
        let best = null; for (const p of S.paths){ for (let d = 0; d <= p.len; d += .25){ const q = posAt(p, d), dd = Math.hypot(q.x - s.tx, q.y - s.ty); if (!best || dd < best.dd) best = { x: q.x, y: q.y, dd }; } }
        if (best && best.dd < 1) S.puddles.push({ f: s.f, x: best.x, y: best.y, r: .8, dps: st.puddle, t: st.puddle > 12 ? 6 : 4.5, max: st.puddle > 12 ? 6 : 4.5 });
      }
    } else {
      const frz = st.every && s.shot % st.every === 0;
      hit.forEach(e => { hurt(S, e, st.dmg, false, s.f);
        if (!e.B.noslow){ e.slow = Math.max(e.slow * (e.slowT > 0 ? 1 : 0), st.slow); e.slowT = 2; }
        if (frz) e.frz = Math.max(e.frz, st.freeze * (e.B.boss ? .3 : e.B.mini ? .5 : 1));
        if (st.vuln) e.vuln = { m: st.vuln, ar: st.armorRed, t: 3 }; });
    }
    S.ev.push({ k: s.k === "spit" ? "splat" : "goo", x: s.tx, y: s.ty, r: R, f: s.f });
  }

  /* ---- pas de simulation ---- */
  function step(S, dt){
    if (S.state !== "play") return;
    S.t += dt;
    if (S.evt && (S.evt.t -= dt) <= 0) S.evt = null;
    for (const k in S.pow) if (S.pow[k] > 0) S.pow[k] = Math.max(0, S.pow[k] - dt);
    if (S.rainT > 0) S.rainT = Math.max(0, S.rainT - dt); if (S.tide > 0) S.tide = Math.max(0, S.tide - dt);
    if (S.hero && S.hero.mv > 0) S.hero.mv = Math.max(0, S.hero.mv - dt);
    if (S.heron && (S.heron.t -= dt) <= 0){ const hy = S.heron.y; S.ev.push({ k: "heron", y: hy }); for (const e of S.bugs) if (!e.dead && !e.fly && !e.under && !e.B.boss && !e.B.mini && Math.abs(e.y - hy) < .6) kill(S, e); S.heron = null; }
    while (S.queue.length && S.queue[0].at <= S.t){ const q = S.queue.shift(); S.waveInfo[q.w].left--; spawn(S, q.t, q.p, q.w); }
    // camouflage : repéré par les Rainettes « Yeux rouges »
    const det = S.frogs.filter(f => f.t === "rainette" && f.path === "B").map(f => ({ f, r: stats(S, f).range }));
    for (const e of S.bugs){
      if (e.dead) continue;
      e.hit = Math.max(0, (e.hit || 0) - dt);
      if (e.camo){ e.rev = Math.max(0, e.rev - dt); for (const d of det) if (Math.hypot(d.f.x - e.x, d.f.y - e.y) <= d.r) e.rev = 2.5; }   // reste repéré 2,5 s
      // effets
      if (e.poison){ e.poison.t -= dt; hurt(S, e, e.poison.dps * dt, true, S.frogs.includes(e.poison.f) ? e.poison.f : null); if (e.poison && e.poison.t <= 0) e.poison = null; if (e.dead) continue; }
      if (e.vuln && (e.vuln.t -= dt) <= 0) e.vuln = null;
      if (e.slowT > 0 && (e.slowT -= dt) <= 0) e.slow = 0;
      e.frz = Math.max(0, e.frz - dt); e.stun = Math.max(0, e.stun - dt); e.surfT = Math.max(0, e.surfT - dt);
      // souterrain : tunnels pour le sol, et les courtilières creusent régulièrement
      const cx = Math.round(e.x), cy = Math.round(e.y), cell = S.grid[cy] && S.grid[cy][cx];
      if (e.B.dig){ e.dig = (e.dig + dt) % 5; }
      e.under = !e.fly && e.surfT <= 0 && ((cell && cell.tun) || (e.B.dig && e.dig > 3));
      // déplacement
      let v = e.sp; if (e.frz > 0 || e.stun > 0) v = 0; else { if (e.slow) v *= 1 - e.slow; if (cell && cell.slow && !e.fly) v *= S.L.slowF;
        if (S.evt){ if (S.evt.k === "rain" && !e.fly) v *= .75; if (S.evt.k === "wind" && e.fly) v *= .6; }
        if (!e.fly && !e.under){ if (S.rainT > 0) v *= e.B.boss ? .7 : .4; if (S.tide > 0) v *= .75; } }
      if (e.B.heal) for (const o of S.bugs) if (o !== e && !o.dead && !o.B.boss && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) < 1.3){ o.hp = Math.min(o.max, o.hp + o.max * e.B.heal * dt); o.healT = .3; }
      if (e.B.web && e.y >= 0){ e.webT = (e.webT || 0) + dt; if (e.webT > 6){ const fr = S.frogs.filter(f => !(f.web > 0) && Math.hypot(f.x - e.x, f.y - e.y) <= 2).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
          if (fr){ e.webT = 0; fr.web = 2.5; S.ev.push({ k: "web", f: fr, x: e.x, y: e.y }); } } }
      e.d += v * dt; const p = posAt(e.path, e.d); e.x = p.x; e.y = p.y; if (p.dx || p.dy){ e.dx = p.dx; e.dy = p.dy; }
      for (const pd of S.puddles) if (!e.fly && !e.under && Math.hypot(pd.x - e.x, pd.y - e.y) <= pd.r) hurt(S, e, pd.dps * dt, true, S.frogs.includes(pd.f) ? pd.f : null);
      if (e.dead) continue;
      // chenille → papillon
      if (e.B.morph && e.d >= e.path.len * .5){ const r = e.hp / e.max, nb = BUGS[e.B.morph]; e.t = e.B.morph; e.B = nb; e.fly = true; const wi = S.waveInfo[e.w]; e.max = nb.hp * (wi ? wi.hp : 1); e.hp = e.max * r; e.sp = nb.sp * (wi ? wi.sp : 1); S.ev.push({ k: "morph", x: e.x, y: e.y }); }
      // chefs qui appellent des renforts
      if (e.B.summon === "fourmi"){ const th = [.66, .33]; while (e.sum < 2 && e.hp / e.max < th[e.sum]){ e.sum++; for (let i = 0; i < 6; i++) spawn(S, "fourmi", 0, e.w, Math.max(0, e.d - .3 - i * .35), BUGS.fourmi.hp * (1 + ((S.waveInfo[e.w] || {}).hp - 1) * .4 || 1), e.path); S.ev.push({ k: "summon", x: e.x, y: e.y }); } }
      if (e.B.summon === "soldat"){ e.sumT += dt; if (e.sumT > 7){ e.sumT = 0; for (let i = 0; i < 2; i++) spawn(S, "soldat", 0, e.w, Math.max(0, e.d - .4 - i * .4), BUGS.soldat.hp * (1 + ((S.waveInfo[e.w] || {}).hp - 1) * .4 || 1), e.path); S.ev.push({ k: "summon", x: e.x, y: e.y }); } }
      // arrivée au nid
      if (e.d >= e.path.len){ e.dead = true; e.leak = true; S.tad = Math.max(0, S.tad - e.B.eat); S.stats.leaks += e.B.eat; S.ev.push({ k: "leak", n: e.B.eat, t: e.t }); }
    }
    for (const f of S.frogs) act(S, f, dt);
    for (let i = S.shots.length - 1; i >= 0; i--){ const s = S.shots[i];
      if (s.e && !s.e.dead){ s.tx = s.e.x; s.ty = s.e.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), v = s.sp * dt;
      if (d <= v){ impact(S, s); S.shots.splice(i, 1); } else { s.x += dx / d * v; s.y += dy / d * v; } }
    for (let i = S.puddles.length - 1; i >= 0; i--) if ((S.puddles[i].t -= dt) <= 0) S.puddles.splice(i, 1);
    // nettoyage + fin de vague
    for (let i = S.bugs.length - 1; i >= 0; i--){ const e = S.bugs[i]; if (e.dead){ const wi = S.waveInfo[e.w]; if (wi) wi.alive--; S.bugs.splice(i, 1); } }
    for (let n = S.cleared + 1; n <= S.wave; n++){
      const wi = S.waveInfo[n]; if (wi.cleared || wi.left || wi.alive) break;
      wi.cleared = true; S.cleared = n; const b = Math.round(20 + 2 * n); let inc = 0; heroXp(S, 3);
      for (const f of S.frogs) if (f.t === "tresor") inc += stats(S, f).income;
      S.dew += b + inc; S.stats.dewGot += b + inc; S.ev.push({ k: "clear", n, g: b + inc });
      if (S.endless) S.best = Math.max(S.best, n);
    }
    if (S.tad <= 0){ S.state = "lost"; S.ev.push({ k: "lost" }); }
    else if (!S.endless && S.cleared >= S.waves){ S.state = "won"; S.ev.push({ k: "won" }); }
  }
  /* dégâts par seconde estimés (sur une cible) */
  function dps(S, f){ const st = stats(S, f); let v = 0;
    switch (st.atk){ case "tongue": case "swallow": v = st.dmg * (st.multi || 1) / st.rate; break; case "spit": v = st.dmg / st.rate + (st.poison || 0) * (1 + (st.puddle ? .5 : 0)); break;
      case "goo": case "slam": case "dig": v = st.dmg / st.rate; break; case "chain": v = st.dmg * (st.chain || 1) / st.rate; break; }
    if (st.gliders) v += st.gdmg * st.gliders / .8; return Math.round(v); }
  function startEndless(S){ S.endless = true; S.state = "play"; S.best = S.cleared; }
  function starsOf(S){ const r = S.tad / S.maxTad, st = S.tad <= 0 ? 0 : r >= 1 ? 3 : r >= .5 ? 2 : 1; return S.opt.relaxed ? Math.min(2, st) : st; }

  return { COLS, ROWS, create, stats, kill, step, place, unplace, spotOf, setSpot, moveHero, power, powCd, dps, costOf, sellRate, canPlace, nextUp, upgrade, sell, launch, canLaunch, earlyBonus, posAt, buildWave, starsOf, startEndless, pathCells, mkPath, seeded };
})();
if (typeof module !== "undefined") module.exports = ENG;
