// Bot d'équilibrage : joue un niveau comme un joueur moyen, sans pause, en lançant chaque vague quand la précédente est finie.
const C = require("./load.js");
const { ENG, LEVELS, FROGS, BUGS } = C;

function avail(i){ // grenouilles qu'un joueur a raisonnablement débloquées en arrivant au niveau i
  const a = ["rainette", "verre", "dendrobate", "volante"];   // les 4 grenouilles de départ
  if (i >= 8) a.push("tresor"); if (i >= 10) a.push("ouaouaron"); if (i >= 14) a.push("buffle"); if (i >= 29) a.push("pelobate");
  return a;
}
function opts(i){ const w = Math.floor(i / 10), lv = Math.min(5, Math.floor(i / 6));
  return { bonus: { tad: lv, dew: lv, speed: Math.min(5, Math.floor(i / 8)), loot: Math.min(5, Math.floor(i / 8)) },
    hero: i >= 1, powers: i >= 2 && !process.env.NOPOW, unlocked: (t, step) => i === 0 ? t === "rainette" && step[0] === "c" : step[0] === "c" || (step[1] === "1" ? i >= 2 : i >= 7) }; }

// profils de joueurs : fort (joue presque parfaitement), moyen, faible (débutant)
const PROF = {
  fort:   { pick: 1,   counters: 1,   paths: 1,   powers: 1,   idle: 0,   target: .45, early: 0 },
  moyen:  { pick: .35, counters: .5,  paths: .5,  powers: .5,  idle: .25, target: .35, early: 0 },
  faible: { pick: 0,   counters: 0,   paths: 0,   powers: 0,   idle: .35, target: .28, early: 0 } };
function play(L, mul = 1, verbose = false, prof = "fort", rnd = Math.random){
  const P = PROF[prof];
  const i = L.i, A = avail(i), Lm = { ...L, hp: L.hp * mul }, S = ENG.create(Lm, opts(i));
  const samples = []; S.paths.forEach(p => { for (let d = .5; d < p.len; d += .5){ const q = ENG.posAt(p, d); if (q.y >= 0) samples.push({ x: q.x, y: q.y, d, w: 1 + d / p.len, tun: S.grid[Math.round(q.y)] && S.grid[Math.round(q.y)][Math.round(q.x)] && S.grid[Math.round(q.y)][Math.round(q.x)].tun }); } });
  if (S.air) for (let d = .5; d < S.air.len; d += .5){ const q = ENG.posAt(S.air, d); if (q.y >= 0) samples.push({ x: q.x, y: q.y, air: 1, w: 1 }); }
  const pool = L.pool, flyShare = pool.filter(p => BUGS[p.t].fly || BUGS[p.t].morph).reduce((a, p) => a + p.w, 0) / pool.reduce((a, p) => a + p.w, 0);
  const camo = pool.some(p => BUGS[p.t].camo) || L.minis.includes("mante"), digs = L.tun.length || pool.some(p => BUGS[p.t].dig);
  const cells = []; for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (S.grid[y][x].build) cells.push([x, y]);
  function score(t, x, y){ const F = FROGS[t], r = F.range * (S.grid[y][x].bonus === "range" ? 1.2 : L.dark); let s = 0;
    for (const q of samples){ if (Math.hypot(q.x - x, q.y - y) > r) continue; if (q.air && !F.tg.includes("a")) continue; if (q.tun && t !== "pelobate") continue;
      s += t === "dendrobate" ? 2 - q.w + .5 : q.w; } return s + (S.grid[y][x].bonus ? 2 : 0); }
  const knows = { camo: rnd() < P.counters, dig: rnd() < P.counters, fly: rnd() < P.counters + .3 };
  function want(){
    const have = t => S.frogs.filter(f => f.t === t).length, n = S.frogs.length;
    if (!P.counters){ if (i === 0) return "rainette"; const cyc = A.filter(t => t !== "tresor" && t !== "pelobate"); return cyc[n % cyc.length]; }
    if (camo && knows.camo && A.includes("rainette") && !S.frogs.some(f => f.t === "rainette" && f.path === "B") && n >= 2) return "rainetteB";
    if (digs && knows.dig && n >= 2 && A.includes("pelobate") && have("pelobate") < 1 + Math.floor(n / 6)) return "pelobate";
    const flyBoss = L.boss && BUGS[L.boss].fly;
    if ((flyShare > .3 || flyBoss) && knows.fly && n >= 3 && A.includes("volante") && have("volante") < 1 + Math.floor(n / (flyBoss ? 3 : 5))) return "volante";
    if (A.includes("tresor") && have("tresor") < 1 && S.wave < 8 && n >= 3) return "tresor";
    const cyc = ["rainette", "dendrobate", "rainette", "verre", "buffle", "ouaouaron", "dendrobate", "rainette", "volante", "buffle"].filter(t => A.includes(t) && (t !== "volante" || flyShare > .1));
    return cyc[n % cyc.length];
  }
  function spend(){
    if (S.heroOn && !S.hero){ let best = null; for (const [x, y] of cells){ if (!ENG.canPlace(S, x, y)) continue; const sc = score("rainette", x, y); if (!best || sc > best.sc) best = { x, y, sc }; } if (best) ENG.place(S, "leo", best.x, best.y); }
    if (S.powOn && P.powers && !S.pow.free && !S.freeNext && S.wave > 0) ENG.power(S, "free");
    const keep = S.dew * P.idle;
    for (let guard = 0; guard < 60; guard++){
      if (S.dew - keep < 25) return;
      const target = 3 + Math.floor(S.wave * (L.scale || 1) * P.target);
      let w = want(), forceB = false; if (w === "rainetteB"){ const r = S.frogs.find(f => f.t === "rainette"); if (r){ if (r.lvl < 2){ if (!ENG.upgrade(S, r, "c")) return; continue; } if (!ENG.upgrade(S, r, "B")) return; continue; } w = "rainette"; }
      if (S.frogs.length < target){
        const F = FROGS[w]; if (S.dew < F.cost) return;
        const cand = []; for (const [x, y] of cells){ if (!ENG.canPlace(S, x, y)) continue; const sc = score(w, x, y); if (sc > 0) cand.push({ x, y, sc }); }
        cand.sort((a, b) => b.sc - a.sc); let best = null;
        if (cand.length){ if (rnd() < P.pick) best = cand[0]; else { const top = Math.max(1, Math.round(cand.length * (P.pick ? .3 : 1))); best = cand[Math.floor(rnd() * top)]; } }
        if (!best){ if (!upgradeOne()) return; continue; }
        ENG.place(S, w, best.x, best.y); continue;
      }
      if (!upgradeOne()) return;
    }
  }
  function upgradeOne(){
    let best = null;
    for (const f of S.frogs){ const pth = f.path || (f.t === "rainette" && camo ? "B" : f.t === "buffle" ? "A" : f.t === "tresor" ? "A" : f.t === "verre" ? "B" : f.t === "volante" && L.boss && BUGS[L.boss].fly ? "B" : "A");
      for (const w of ["c", pth]){ if (w !== "c" && rnd() >= P.paths) continue; const u = ENG.nextUp(S, f, w); if (u && S.opt.unlocked(f.t, u.step) && (!best || u.cost < best.u.cost)) best = { f, w, u }; } }
    if (!best || S.dew < best.u.cost) return false; return ENG.upgrade(S, best.f, best.w);
  }
  let lastWaveT = 0;
  while (S.state === "play" && S.t < 7200){
    if (ENG.canLaunch(S) && S.bugs.length === 0 && S.queue.length === 0){ spend(); ENG.launch(S); }
    if (S.powOn && P.powers && rnd() < (P.powers === 1 ? 1 : P.powers * .2) && (S.t * 2 | 0) !== (S.t * 2 - .05 | 0)){ const live = S.bugs.filter(e => e.y >= 0 && !e.dead), big = live.some(e => e.B.boss || e.B.mini);
      if (!S.pow.rain && (live.length >= 10 || big)) ENG.power(S, "rain");
      if (!S.pow.crapo && live.length){ let best = null; for (const e of live){ const n = live.filter(o => Math.hypot(o.x - e.x, o.y - e.y) <= 1.4).length + (e.B.boss || e.B.mini ? 4 : 0); if (!best || n > best.n) best = { e, n }; } if (best.n >= 5) ENG.power(S, "crapo", best.e.x, best.e.y); } }
    ENG.step(S, 1 / 20); if (verbose) for (const ev of S.ev) if (ev.k === "leak") (play.leaks[ev.t + "@" + S.wave] = (play.leaks[ev.t + "@" + S.wave] || 0) + ev.n); S.ev.length = 0;
    if (S.wave % 5 === 0 && S.bugs.length) {}
  }
  return { state: S.state, wave: S.wave, tad: S.tad, max: S.maxTad, t: Math.round(S.t), frogs: S.frogs.length, stars: ENG.starsOf(S) };
}
play.leaks = {};
module.exports = { play };
if (require.main === module){
  const which = process.argv[2] ? process.argv[2].split(",").map(Number) : LEVELS.map((_, i) => i);
  for (const i of which){ const r = play(LEVELS[i]); console.log(String(i + 1).padStart(2), LEVELS[i].n.padEnd(26), r.state, "w" + r.wave, "tad", r.tad + "/" + r.max, "★" + r.stars, Math.round(r.t / 60) + "min", "frogs", r.frogs); }
}
