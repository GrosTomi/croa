// Bot d'équilibrage : joue un niveau comme un joueur moyen, sans pause, en lançant chaque vague quand la précédente est finie.
const C = require("./load.js");
const { ENG, LEVELS, FROGS, BUGS } = C;

function avail(i){ // grenouilles qu'un joueur a raisonnablement débloquées en arrivant au niveau i
  const a = ["rainette"];
  if (i >= 1) a.push("verre"); if (i >= 3) a.push("dendrobate"); if (i >= 5) a.push("volante");
  if (i >= 8) a.push("tresor"); if (i >= 10) a.push("ouaouaron"); if (i >= 14) a.push("buffle"); if (i >= 29) a.push("pelobate");
  return a;
}
function opts(i){ const w = Math.floor(i / 10), lv = Math.min(5, Math.floor(i / 6));
  return { bonus: { tad: lv, dew: lv, speed: Math.min(5, Math.floor(i / 8)), loot: Math.min(5, Math.floor(i / 8)) },
    unlocked: (t, step) => step[0] === "c" || (step[1] === "1" ? i >= 2 : i >= 7) }; }

function play(L, mul = 1, verbose = false){
  const i = L.i, A = avail(i), Lm = { ...L, hp: L.hp * mul }, S = ENG.create(Lm, opts(i));
  const samples = []; S.paths.forEach(p => { for (let d = .5; d < p.len; d += .5){ const q = ENG.posAt(p, d); if (q.y >= 0) samples.push({ x: q.x, y: q.y, d, w: 1 + d / p.len, tun: S.grid[Math.round(q.y)] && S.grid[Math.round(q.y)][Math.round(q.x)] && S.grid[Math.round(q.y)][Math.round(q.x)].tun }); } });
  if (S.air) for (let d = .5; d < S.air.len; d += .5){ const q = ENG.posAt(S.air, d); if (q.y >= 0) samples.push({ x: q.x, y: q.y, air: 1, w: 1 }); }
  const pool = L.pool, flyShare = pool.filter(p => BUGS[p.t].fly || BUGS[p.t].morph).reduce((a, p) => a + p.w, 0) / pool.reduce((a, p) => a + p.w, 0);
  const camo = pool.some(p => BUGS[p.t].camo) || L.minis.includes("mante"), digs = L.tun.length || pool.some(p => BUGS[p.t].dig);
  const cells = []; for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (S.grid[y][x].build) cells.push([x, y]);
  function score(t, x, y){ const F = FROGS[t], r = F.range * (S.grid[y][x].bonus === "range" ? 1.2 : L.dark); let s = 0;
    for (const q of samples){ if (Math.hypot(q.x - x, q.y - y) > r) continue; if (q.air && !F.tg.includes("a")) continue; if (q.tun && t !== "pelobate") continue;
      s += t === "dendrobate" ? 2 - q.w + .5 : q.w; } return s + (S.grid[y][x].bonus ? 2 : 0); }
  function want(){
    const have = t => S.frogs.filter(f => f.t === t).length, n = S.frogs.length;
    if (camo && A.includes("rainette") && !S.frogs.some(f => f.t === "rainette" && f.path === "B") && n >= 2) return "rainetteB";
    if (digs && n >= 2 && A.includes("pelobate") && have("pelobate") < 1 + Math.floor(n / 6)) return "pelobate";
    const flyBoss = L.boss && BUGS[L.boss].fly;
    if ((flyShare > .3 || flyBoss) && n >= 3 && A.includes("volante") && have("volante") < 1 + Math.floor(n / (flyBoss ? 3 : 5))) return "volante";
    if (A.includes("tresor") && have("tresor") < 1 && S.wave < 8 && n >= 3) return "tresor";
    const cyc = ["rainette", "dendrobate", "rainette", "verre", "buffle", "ouaouaron", "dendrobate", "rainette", "volante", "buffle"].filter(t => A.includes(t) && (t !== "volante" || flyShare > .1));
    return cyc[n % cyc.length];
  }
  function spend(){
    for (let guard = 0; guard < 60; guard++){
      const target = 3 + Math.floor(S.wave * .45);
      let w = want(), forceB = false; if (w === "rainetteB"){ const r = S.frogs.find(f => f.t === "rainette"); if (r){ if (r.lvl < 2){ if (!ENG.upgrade(S, r, "c")) return; continue; } if (!ENG.upgrade(S, r, "B")) return; continue; } w = "rainette"; }
      if (S.frogs.length < target){
        const F = FROGS[w]; if (S.dew < F.cost) return;
        let best = null; for (const [x, y] of cells){ if (!ENG.canPlace(S, x, y)) continue; const sc = score(w, x, y); if (!best || sc > best.sc) best = { x, y, sc }; }
        if (!best){ if (!upgradeOne()) return; continue; }
        ENG.place(S, w, best.x, best.y); continue;
      }
      if (!upgradeOne()) return;
    }
  }
  function upgradeOne(){
    let best = null;
    for (const f of S.frogs){ const pth = f.path || (f.t === "rainette" && camo ? "B" : f.t === "buffle" ? "A" : f.t === "tresor" ? "A" : f.t === "verre" ? "B" : f.t === "volante" && L.boss && BUGS[L.boss].fly ? "B" : "A");
      for (const w of ["c", pth]){ const u = ENG.nextUp(S, f, w); if (u && S.opt.unlocked(f.t, u.step) && (!best || u.cost < best.u.cost)) best = { f, w, u }; } }
    if (!best || S.dew < best.u.cost) return false; return ENG.upgrade(S, best.f, best.w);
  }
  let lastWaveT = 0;
  while (S.state === "play" && S.t < 7200){
    if (ENG.canLaunch(S) && S.bugs.length === 0 && S.queue.length === 0){ spend(); ENG.launch(S); }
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
