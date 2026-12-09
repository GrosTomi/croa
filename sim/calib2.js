// Calibrage par profils de joueurs (node sim/calib2.js 0,1,2 → affiche { niveau: multiplicateur de vie }).
//  niveaux 1-3 : un débutant (faible) doit gagner 2 fois sur 3
//  niveaux 4-10 : un joueur moyen gagne toujours, un débutant gagne en mode détendu (vie ×0,6) 2 fois sur 3
//  à partir du niveau 11 : un joueur moyen gagne du 1er coup environ 2 fois sur 3, un joueur fort gagne toujours
const { play } = require("./bot.js"); const { LEVELS } = require("./load.js");
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function wins(i, prof, m, n){ let w = 0; for (let k = 0; k < n; k++){ seed = 5000 + i * 37 + k * 7919; if (play(LEVELS[i], m, false, prof, rnd).state === "won") w++; } return w; }
function maxM(ok){ let lo = .2, hi = 3; for (let it = 0; it < 7; it++){ const m = Math.sqrt(lo * hi); if (ok(m)) lo = m; else hi = m; } return lo; }
const which = process.argv[2].split(",").map(Number), out = {};
for (const i of which){ const L = LEVELS[i]; let m;
  if (i < 3) m = maxM(m => wins(i, "faible", m, 3) >= 2);
  else if (i < 10) m = Math.min(maxM(m => wins(i, "moyen", m, 3) === 3), maxM(m => wins(i, "faible", m * .6, 3) >= 2));
  else { m = maxM(m => wins(i, "moyen", m, 6) >= 4); for (let g = 0; g < 6 && wins(i, "fort", m, 3) < 3; g++) m *= .9; }
  out[i] = +(L.hp * m).toFixed(3); console.error(i + 1, L.n, "×" + m.toFixed(2), "→", out[i]); }
console.log(JSON.stringify(out));
