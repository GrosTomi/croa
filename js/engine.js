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
  function waveHp(L, n){ const m = n - 1; return L.hp * (1 + .085 * m + .0028 * m * m) * (n > L.waves ? 1 + .02 * (n - L.waves) : 1); }
  function buildWave(L, n){
    const rnd = seeded(L.seed * 131 + n * 7919), out = [], np = L.paths.length;
    const pool = L.pool.filter(p => p.from <= n); const tw = pool.reduce((a, p) => a + p.w, 0);
    const pick = () => { let r = rnd() * tw; for (const p of pool){ if ((r -= p.w) <= 0) return p.t; } return pool[0].t; };
    const final = n === L.waves, every = L.miniEvery || 10;
    let count = Math.round((6 + n * .85) * L.dens * (final && !L.boss ? 1.8 : 1));
    const groups = n < 3 ? 1 : n < 10 ? 2 : 3; let t = 0;
    for (let g = 0; g < groups; g++){
      const tp = pick(), B = BUGS[tp], c = Math.max(2, Math.round(count / groups * (B.hp > 45 ? .55 : B.sp > 1.3 ? 1.1 : 1)));
      const iv = (B.sp > 1.3 ? .5 : B.hp > 45 ? 1.25 : .7) / Math.sqrt(L.dens);
      for (let i = 0; i < c; i++){ out.push({ at: t, t: tp, p: L.split ? Math.floor(rnd() * np) : (g + n) % np }); t += iv; }
      t += 1.6;
    }
    const mid = t * .55;
    if (n % every === 0 && !final){ const mi = L.minis[(Math.floor(n / every) - 1) % L.minis.length]; out.push({ at: mid, t: mi, p: n % np });
      if (n > L.waves && n % 25 === 0 && L.boss) out.push({ at: mid + 3, t: L.boss, p: 0 }); }
    if (final){ if (L.boss) out.push({ at: mid, t: L.boss, p: 0 }); else if (L.finalMinis) L.finalMinis.forEach((t, k) => out.push({ at: mid + k * 4, t, p: k % np })); else out.push({ at: mid, t: L.minis[L.minis.length - 1], p: 0 }, { at: mid + 4, t: L.minis[0], p: np - 1 }); }
    out.sort((a, b) => a.at - b.at);
    return { list: out, hp: waveHp(L, n), sp: 1 + Math.min(.25, n * .004) };
  }

  /* ---- état d'un niveau ---- */
  function create(L, opt = {}){
    if (opt.hard) L = { ...L, hp: L.hp * 1.6 };
    const bonus = opt.bonus || {}, tad0 = opt.tad || 30 + 2 * (bonus.tad || 0), S = {
      L, opt, t: 0, cols: COLS, rows: ROWS, paths: L.paths.map(mkPath), air: L.air ? mkPath(L.air) : null,
      grid: [], frogs: [], bugs: [], shots: [], puddles: [], ev: [], uid: 1,
      dew: Math.round((250 + 30 * (bonus.dew || 0)) * (opt.dewMul || 1)), tad: tad0, maxTad: tad0, evt: null, heron: null, oneType: null,
      wave: 0, waves: L.waves, queue: [], waveInfo: {}, cleared: 0, state: "play", endless: false, best: 0,
      stats: { kills: 0, fly: 0, armor: 0, boss: 0, leaks: 0, built: 0, sold: 0, upgrades: 0, pathUps: 0, maxTier: 0, early: 0, spent: 0, maxFrogs: 0, types: {}, dewGot: 0, rainette: 0, byType: {}, events: 0 }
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
    return S;
  }

  /* ---- grenouilles ---- */
  function stats(S, f){
    const F = FROGS[f.t], st = { ...F };
    for (let i = 0; i < f.lvl; i++) Object.assign(st, F.lv[i]);
    if (f.path) for (let i = 0; i < f.tier; i++) Object.assign(st, F[f.path].t[i]);
    const b = S.opt.bonus || {}, cell = S.grid[f.y][f.x];
    // synergies des voisines directes
    let dm = 0, rm = 0, gm = 0, pm = 0; st.boss = 0; st.syn = [];
    for (const o of S.frogs){ if (o === f || Math.max(Math.abs(o.x - f.x), Math.abs(o.y - f.y)) !== 1) continue; const A = SYN[o.t]; if (!A) continue; st.syn.push(o.t);
      dm += A.dmg || 0; rm += A.rate || 0; gm += A.range || 0; pm += A.poison || 0; st.boss += A.boss || 0; if (A.under && st.tg.includes("g") && !st.tg.includes("u")) st.tg += "u"; if (A.loot) st.lootSyn = Math.max(st.lootSyn || 0, A.loot); }
    if (st.rate) st.rate /= (1 + .04 * (b.speed || 0)) * (1 + rm);
    if (st.dmg) st.dmg *= 1 + dm; if (st.gdmg) st.gdmg *= 1 + dm; if (st.poison) st.poison *= 1 + pm; if (st.puddle) st.puddle *= 1 + pm;
    st.range *= (cell.bonus === "range" ? 1.2 : S.L.dark * (S.evt && S.evt.k === "night" ? .85 : 1)) * (1 + gm) * (S.opt.rangeMul || 1);
    if (cell.bonus === "dmg"){ st.dmg = (st.dmg || 0) * 1.25; if (st.poison) st.poison *= 1.25; if (st.puddle) st.puddle *= 1.25; if (st.gdmg) st.gdmg *= 1.25; }
    return st;
  }
  const canPlace = (S, x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && S.grid[y][x].build && !S.grid[y][x].frog;
  function place(S, t, x, y){
    const F = FROGS[t]; if (!canPlace(S, x, y) || S.dew < F.cost || S.state !== "play") return null;
    if (S.opt.oneType && S.oneType && S.oneType !== t) return null; if (S.opt.oneType) S.oneType = t;
    const f = { id: S.uid++, t, x, y, lvl: 0, path: null, tier: 0, cd: .3, mode: t === "ouaouaron" ? "strong" : "first", spent: F.cost, shots: 0, leap: null, gl: [], anim: 0, face: 1 };
    S.dew -= F.cost; S.stats.spent += F.cost; S.grid[y][x].frog = f; S.frogs.push(f); S.stats.built++; S.stats.types[t] = 1; if (t === "rainette") S.stats.rainette++;
    S.stats.maxFrogs = Math.max(S.stats.maxFrogs, S.frogs.length); S.ev.push({ k: "place", f }); return f;
  }
  /* prochaine amélioration possible : {step, cost, path, d} ; which = "c" | "A" | "B" */
  function nextUp(S, f, which){
    const F = FROGS[f.t];
    if (which === "c"){ if (f.lvl >= 2) return null; const step = f.lvl === 0 ? "c1" : "c2"; return { step, cost: Math.round(F.cost * UPC[step]), d: F.lv[f.lvl].d }; }
    if (f.lvl < 2 || (f.path && f.path !== which) || f.tier >= 2) return null;
    const step = which + (f.tier + 1); return { step, cost: Math.round(F.cost * UPC[f.tier ? "t2" : "t1"]), d: F[which].t[f.tier].d, name: F[which].n };
  }
  function upgrade(S, f, which){
    const u = nextUp(S, f, which); if (!u || S.dew < u.cost || S.opt.noUp) return false;
    if (S.opt.unlocked && !S.opt.unlocked(f.t, u.step)) return false;
    S.dew -= u.cost; f.spent += u.cost; S.stats.spent += u.cost; S.stats.upgrades++;
    if (which === "c") f.lvl++; else { f.path = which; f.tier++; S.stats.pathUps++; S.stats.maxTier = Math.max(S.stats.maxTier, f.tier); }
    f.gl = []; S.ev.push({ k: "upgrade", f }); return true;
  }
  function sell(S, f){
    const back = Math.round(f.spent * .7); S.dew += back; S.grid[f.y][f.x].frog = null; S.frogs.splice(S.frogs.indexOf(f), 1); S.stats.sold++;
    S.ev.push({ k: "sell", f, back }); return back;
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
    S.queue.sort((a, b) => a.at - b.at); S.ev.push({ k: "wave", n });
    return true;
  }
  function spawn(S, t, p, n, d = 0, hpOverride, forcePath){
    const B = BUGS[t], wi = S.waveInfo[n] || S.waveInfo[S.wave], fly = !!B.fly, path = forcePath || (fly && S.air && !B.boss) ? (forcePath || S.air) : S.paths[Math.min(p, S.paths.length - 1)];   // les chefs prennent le long chemin
    const wm = wi ? wi.hp : 1, hp = hpOverride || B.hp * (B.boss ? 1 + (wm - 1) * .3 : B.mini ? (1 + (wm - 1) * .55) * (S.L.miniMul || 1) : wm);
    const e = { id: S.uid++, t, B, hp, max: hp, sp: B.sp * (wi ? wi.sp : 1) * (S.L.spMul || 1), armor: B.armor || 0, fly, camo: !!B.camo, path, d, x: 0, y: 0, w: n,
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
    e.hp -= a; e.hit = .12;
    if (e.hp <= 0) kill(S, e, f);
  }
  function kill(S, e, by){
    e.dead = true; const b = S.opt.bonus || {}; let luck = 0;
    if (by){ const st = stats(S, by); if (st.lootSyn) luck += st.lootSyn; }
    if (S.evt && S.evt.k === "fireflies") luck += .5;
    for (const f of S.frogs) if (f.t === "tresor"){ const st = stats(S, f); if (st.luck && Math.hypot(f.x - e.x, f.y - e.y) <= st.range) luck = Math.max(luck, st.luck); }
    const g = Math.round(e.B.dew * (1 + .06 * (b.loot || 0)) * (1 + luck) * (S.opt.lootMul || 1)); S.dew += g; S.stats.dewGot += g; S.stats.byType[e.t] = (S.stats.byType[e.t] || 0) + 1;
    if (e.B.split){ const wi = S.waveInfo[e.w], hp = BUGS.fourmi.hp * (1 + ((wi ? wi.hp : 1) - 1) * .6); for (let i = 0; i < e.B.split; i++) spawn(S, "fourmi", 0, e.w, Math.max(0, e.d - i * .25), hp, e.path); }
    S.stats.kills++; if (e.fly) S.stats.fly++; if (e.B.armor) S.stats.armor++; if (e.B.boss || e.B.mini) S.stats.boss++;
    S.ev.push({ k: "kill", x: e.x, y: e.y, t: e.t, g, boss: !!e.B.boss });
    if (e.poison && e.poison.spread){ const near = S.bugs.filter(o => !o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 1.4).sort((a, c) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(c.x - e.x, c.y - e.y)).slice(0, e.poison.spread);
      near.forEach(o => { o.poison = { dps: e.poison.dps * .85, t: 4, spread: e.poison.spread }; S.ev.push({ k: "spread", x: e.x, y: e.y, x2: o.x, y2: o.y }); }); }
  }
  const visible = e => !e.camo || e.rev > 0;
  function canHit(tg, e){ if (e.dead) return false; if (e.under) return tg.includes("u"); if (e.fly) return tg.includes("a"); return tg.includes("g"); }
  function targets(S, f, st, range = st.range, cx = f.x, cy = f.y){
    const out = []; for (const e of S.bugs){ if (!canHit(st.tg, e) || !visible(e)) continue; if (e.d < .2 && e.y < 0) continue; if (Math.hypot(e.x - cx, e.y - cy) <= range + .05) out.push(e); } return out;
  }
  function sortMode(list, mode){
    const rem = e => e.path.len - e.d;
    if (mode === "last") list.sort((a, b) => rem(b) - rem(a)); else if (mode === "strong") list.sort((a, b) => b.hp - a.hp); else list.sort((a, b) => rem(a) - rem(b));
    return list;
  }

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
      const list = sortMode(targets(S, f, st), f.mode); if (!list.length) return;
      fire(); list.slice(0, st.multi || 1).forEach(T => {
        hurt(S, T, st.dmg * (T.B.boss || T.B.mini ? 1 + st.boss : 1), st.atk === "swallow", f);
        if (st.pull && !T.dead && !T.B.boss){ T.d = Math.max(0, T.d - st.pull * (T.B.mini ? .5 : 1)); }
        f.face = T.x >= f.x ? 1 : -1; S.ev.push({ k: "tongue", f, x: T.x, y: T.y, big: st.atk === "swallow" }); });
      return;
    }
    if (st.atk === "spit" || st.atk === "goo"){
      const T = sortMode(targets(S, f, st), f.mode)[0]; if (!T) return;
      fire(); f.face = T.x >= f.x ? 1 : -1; f.shots++;
      S.shots.push({ k: st.atk, x: f.x, y: f.y, e: T, tx: T.x, ty: T.y, st, f, shot: f.shots, sp: st.atk === "spit" ? 6 : 8 });
      return;
    }
    if (st.atk === "slam"){
      let cx = f.x, cy = f.y, rad = st.range;
      if (st.leap){ rad = 1.35;
        if (f.leap && Math.hypot(f.leap[0] - f.x, f.leap[1] - f.y) <= st.leap){ cx = f.leap[0]; cy = f.leap[1]; }
        else { const T = sortMode(targets(S, f, st, st.leap), "first")[0]; if (!T) return; cx = T.x; cy = T.y; } }
      const hit = S.bugs.filter(e => !e.dead && !e.fly && !e.under && Math.hypot(e.x - cx, e.y - cy) <= rad + .05);
      if (!hit.some(visible)) return;
      fire(); hit.forEach(e => { hurt(S, e, st.dmg * (e.B.boss || e.B.mini ? 1 + st.boss : 1), false, f); if (st.stun && !e.B.boss) e.stun = Math.max(e.stun, st.stun * (e.B.mini ? .5 : 1)); });
      S.ev.push({ k: "slam", f, x: cx, y: cy, r: rad }); return;
    }
    if (st.atk === "chain"){
      const first = sortMode(targets(S, f, st), f.mode)[0]; if (!first) return;
      fire(); const hit = [first]; let cur = first;
      while (hit.length < st.chain){ const nx = S.bugs.filter(e => e.fly && !e.dead && visible(e) && !hit.includes(e) && Math.hypot(e.x - cur.x, e.y - cur.y) < 1.5).sort((a, b) => Math.hypot(a.x - cur.x, a.y - cur.y) - Math.hypot(b.x - cur.x, b.y - cur.y))[0]; if (!nx) break; hit.push(nx); cur = nx; }
      S.ev.push({ k: "chain", f, pts: hit.map(e => [e.x, e.y]) });
      hit.forEach(e => hurt(S, e, st.dmg * ((e.B.boss || e.B.mini) ? (st.bossMul || 1) + st.boss : 1), false, f)); return;
    }
    if (st.atk === "dig"){
      const T = sortMode(targets(S, f, st), f.mode)[0]; if (!T) return;
      fire(); const hit = st.splash ? S.bugs.filter(e => !e.dead && !e.fly && Math.hypot(e.x - T.x, e.y - T.y) <= st.splash) : [T];
      hit.forEach(e => { hurt(S, e, st.dmg * (e.under && st.underMul ? st.underMul : 1) * (e.B.boss || e.B.mini ? 1 + st.boss : 1), false, f); if (st.stun && !e.B.boss) e.stun = Math.max(e.stun, st.stun); if (st.surface && e.under) e.surfT = st.surface; });
      S.ev.push({ k: "dig", f, x: T.x, y: T.y }); return;
    }
  }
  function impact(S, s){
    const st = s.st, R = st.splash || .5;
    const hit = S.bugs.filter(e => !e.dead && canHit(st.tg, e) && Math.hypot(e.x - s.tx, e.y - s.ty) <= R);
    if (s.k === "spit"){
      hit.forEach(e => { hurt(S, e, st.dmg, true, s.f); const p = e.poison; if (!p || p.dps <= st.poison) e.poison = { dps: st.poison, t: 4, spread: st.spread || 0 }; else p.t = 4; });
      if (st.puddle){ // flaque posée sur le chemin le plus proche
        let best = null; for (const p of S.paths){ for (let d = 0; d <= p.len; d += .25){ const q = posAt(p, d), dd = Math.hypot(q.x - s.tx, q.y - s.ty); if (!best || dd < best.dd) best = { x: q.x, y: q.y, dd }; } }
        if (best && best.dd < 1) S.puddles.push({ x: best.x, y: best.y, r: .8, dps: st.puddle, t: st.puddle > 12 ? 6 : 4.5, max: st.puddle > 12 ? 6 : 4.5 });
      }
    } else {
      const frz = st.every && s.shot % st.every === 0;
      hit.forEach(e => { hurt(S, e, st.dmg, false, s.f);
        if (!e.B.noslow){ e.slow = Math.max(e.slow * (e.slowT > 0 ? 1 : 0), st.slow); e.slowT = 2; }
        if (frz) e.frz = Math.max(e.frz, st.freeze * (e.B.boss ? .3 : e.B.mini ? .5 : 1));
        if (st.vuln) e.vuln = { m: st.vuln, ar: st.armorRed, t: 3 }; });
    }
    S.ev.push({ k: s.k === "spit" ? "splat" : "goo", x: s.tx, y: s.ty, r: R });
  }

  /* ---- pas de simulation ---- */
  function step(S, dt){
    if (S.state !== "play") return;
    S.t += dt;
    if (S.evt && (S.evt.t -= dt) <= 0) S.evt = null;
    if (S.heron && (S.heron.t -= dt) <= 0){ const hy = S.heron.y; S.ev.push({ k: "heron", y: hy }); for (const e of S.bugs) if (!e.dead && !e.fly && !e.under && !e.B.boss && !e.B.mini && Math.abs(e.y - hy) < .6) kill(S, e); S.heron = null; }
    while (S.queue.length && S.queue[0].at <= S.t){ const q = S.queue.shift(); S.waveInfo[q.w].left--; spawn(S, q.t, q.p, q.w); }
    // camouflage : repéré par les Rainettes « Yeux rouges »
    const det = S.frogs.filter(f => f.t === "rainette" && f.path === "B").map(f => ({ f, r: stats(S, f).range }));
    for (const e of S.bugs){
      if (e.dead) continue;
      e.hit = Math.max(0, (e.hit || 0) - dt);
      if (e.camo){ e.rev = Math.max(0, e.rev - dt); for (const d of det) if (Math.hypot(d.f.x - e.x, d.f.y - e.y) <= d.r) e.rev = 2.5; }   // reste repéré 2,5 s
      // effets
      if (e.poison){ e.poison.t -= dt; hurt(S, e, e.poison.dps * dt, true); if (e.poison && e.poison.t <= 0) e.poison = null; if (e.dead) continue; }
      if (e.vuln && (e.vuln.t -= dt) <= 0) e.vuln = null;
      if (e.slowT > 0 && (e.slowT -= dt) <= 0) e.slow = 0;
      e.frz = Math.max(0, e.frz - dt); e.stun = Math.max(0, e.stun - dt); e.surfT = Math.max(0, e.surfT - dt);
      // souterrain : tunnels pour le sol, et les courtilières creusent régulièrement
      const cx = Math.round(e.x), cy = Math.round(e.y), cell = S.grid[cy] && S.grid[cy][cx];
      if (e.B.dig){ e.dig = (e.dig + dt) % 5; }
      e.under = !e.fly && e.surfT <= 0 && ((cell && cell.tun) || (e.B.dig && e.dig > 3));
      // déplacement
      let v = e.sp; if (e.frz > 0 || e.stun > 0) v = 0; else { if (e.slow) v *= 1 - e.slow; if (cell && cell.slow && !e.fly) v *= S.L.slowF;
        if (S.evt){ if (S.evt.k === "rain" && !e.fly) v *= .75; if (S.evt.k === "wind" && e.fly) v *= .6; } }
      if (e.B.heal) for (const o of S.bugs) if (o !== e && !o.dead && !o.B.boss && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) < 1.3){ o.hp = Math.min(o.max, o.hp + o.max * e.B.heal * dt); o.healT = .3; }
      if (e.B.web && e.y >= 0){ e.webT = (e.webT || 0) + dt; if (e.webT > 6){ const fr = S.frogs.filter(f => !(f.web > 0) && Math.hypot(f.x - e.x, f.y - e.y) <= 2).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
          if (fr){ e.webT = 0; fr.web = 2.5; S.ev.push({ k: "web", f: fr, x: e.x, y: e.y }); } } }
      e.d += v * dt; const p = posAt(e.path, e.d); e.x = p.x; e.y = p.y; if (p.dx || p.dy){ e.dx = p.dx; e.dy = p.dy; }
      for (const pd of S.puddles) if (!e.fly && !e.under && Math.hypot(pd.x - e.x, pd.y - e.y) <= pd.r) hurt(S, e, pd.dps * dt, true);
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
      if (!s.e.dead){ s.tx = s.e.x; s.ty = s.e.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), v = s.sp * dt;
      if (d <= v){ impact(S, s); S.shots.splice(i, 1); } else { s.x += dx / d * v; s.y += dy / d * v; } }
    for (let i = S.puddles.length - 1; i >= 0; i--) if ((S.puddles[i].t -= dt) <= 0) S.puddles.splice(i, 1);
    // nettoyage + fin de vague
    for (let i = S.bugs.length - 1; i >= 0; i--){ const e = S.bugs[i]; if (e.dead){ const wi = S.waveInfo[e.w]; if (wi) wi.alive--; S.bugs.splice(i, 1); } }
    for (let n = S.cleared + 1; n <= S.wave; n++){
      const wi = S.waveInfo[n]; if (wi.cleared || wi.left || wi.alive) break;
      wi.cleared = true; S.cleared = n; const b = Math.round(20 + 2 * n); let inc = 0;
      for (const f of S.frogs) if (f.t === "tresor") inc += stats(S, f).income;
      S.dew += b + inc; S.stats.dewGot += b + inc; S.ev.push({ k: "clear", n, g: b + inc });
      if (S.endless) S.best = Math.max(S.best, n);
    }
    if (S.tad <= 0){ S.state = "lost"; S.ev.push({ k: "lost" }); }
    else if (!S.endless && S.cleared >= S.waves){ S.state = "won"; S.ev.push({ k: "won" }); }
  }
  function startEndless(S){ S.endless = true; S.state = "play"; S.best = S.cleared; }
  function starsOf(S){ const r = S.tad / S.maxTad; return S.tad <= 0 ? 0 : r >= 1 ? 3 : r >= .5 ? 2 : 1; }

  return { COLS, ROWS, create, stats, kill, step, place, canPlace, nextUp, upgrade, sell, launch, canLaunch, earlyBonus, posAt, buildWave, starsOf, startEndless, pathCells, mkPath, seeded };
})();
if (typeof module !== "undefined") module.exports = ENG;
