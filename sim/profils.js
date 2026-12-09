// Teste les 40 niveaux avec 3 profils de joueurs (fort, moyen, faible).
// Pour chaque niveau : 3 joueurs différents, jusqu'à 4 essais (mode détendu proposé après 2 défaites, comme dans le jeu).
const { play } = require("./bot.js"); const { LEVELS } = require("./load.js");
const prof = process.argv[2] || "moyen", only = process.argv[3] ? process.argv[3].split(",").map(Number) : LEVELS.map((_, i) => i);
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const out = {};
for (const i of only){ const runs = [];
  for (let k = 0; k < 3; k++){ seed = 1000 + i * 31 + k * 7919; let tries = 0, res = null, relaxed = false, time = 0;
    while (tries < 4){ tries++; relaxed = tries > 2; const r = play(LEVELS[i], relaxed ? .6 : 1, false, prof, rnd); time += r.t; if (r.state === "won"){ res = r; break; } res = r; }
    runs.push({ won: res.state === "won", tries, relaxed: relaxed && res.state === "won", stars: res.state === "won" ? (relaxed ? Math.min(2, res.stars) : res.stars) : 0, wave: res.wave, of: LEVELS[i].waves, t: res.t, total: time, tad: res.tad, max: res.max }); }
  out[i] = runs; }
console.log(JSON.stringify(out));
