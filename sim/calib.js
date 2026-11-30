const { play } = require("./bot.js"); const { LEVELS } = require("./load.js");
const which = process.argv[2] ? process.argv[2].split(",").map(Number) : LEVELS.map((_, i) => i);
const out = {};
for (const i of which){
  const L = LEVELS[i]; let lo = .1, hi = 4;
  for (let k = 0; k < 9; k++){ const m = (lo + hi) / 2, r = play(L, m); if (r.state === "won" && (r.tad >= r.max * .5 || (L.boss && r.tad >= r.max * .25))) lo = m; else hi = m; }
  const thr = lo * L.hp, hp = +(thr * .8).toFixed(3); out[i] = hp;
  const r = play({ ...L, hp }, 1);
  console.log(String(i + 1).padStart(2), L.n.padEnd(26), "seuil", thr.toFixed(2), "→ hp", hp, "|", r.state, "tad", r.tad + "/" + r.max, "★" + r.stars, Math.round(r.t / 60) + "min");
}
console.log(JSON.stringify(out));
