/* ============ Croâ Défense : les 40 niveaux ============ */
// Grille de 9 colonnes (0-8) × 12 lignes (0-11). Les insectes entrent en haut (ligne -1) et suivent le chemin
// jusqu'au nid (dernier point). Chemins en segments droits.
"use strict";
const P = s => s.trim().split(/\s+/).map(p => p.split(",").map(Number));
const R = (x0, y0, x1, y1) => { const o = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.push([x, y]); return o; };
const C = s => P(s);
// pool : "type:vague d'apparition:poids"
const POOL = s => s.trim().split(/\s+/).map(p => { const [t, f, w] = p.split(":"); return { t, from: +f, w: +w }; });

const LEVELS = [
/* ================= MONDE 1 : LE MARAIS ================= */
{ n: "Le village", d: "Le chemin serpente jusqu'au nid. Papi Crapo t'apprend les bases.",
  paths: [P("4,-1 4,2 1,2 1,6 7,6 7,9 4,9 4,11")], block: C("8,0 0,10 8,11"),
  pool: POOL("fourmi:1:6 mouche:4:3 scarabee:8:2"), minis: ["grosScarabee", "guepe"], hp: .75, ch: { k: "noSell" }, tut: 1 },
{ n: "Les roseaux", d: "Un long zigzag entre les roseaux.",
  paths: [P("1,-1 1,3 7,3 7,6 1,6 1,9 7,9 7,11")], block: C("8,4 0,7 8,10"),
  pool: POOL("fourmi:1:6 mouche:3:4 scarabee:6:3"), minis: ["grosScarabee", "guepe"], hp: .8, ch: { k: "maxFrogs", n: 10 } },
{ n: "Deux ruisseaux", d: "Deux entrées qui se rejoignent au milieu.",
  paths: [P("1,-1 1,5 4,5 4,11"), P("7,-1 7,5 4,5 4,11")], block: C("0,9 8,9 2,10 6,10"),
  pool: POOL("fourmi:1:6 mouche:2:4 scarabee:5:3"), minis: ["grosScarabee", "guepe"], hp: .85, ch: { k: "types", n: 2 } },
{ n: "La spirale", d: "Le nid est au cœur d'une spirale : certaines cases touchent plusieurs passages.",
  paths: [P("0,-1 0,9 8,9 8,2 3,2 3,6 5,6")],
  pool: POOL("fourmi:1:6 mouche:3:3 scarabee:5:3"), minis: ["grosScarabee", "guepe"], hp: .95, dens: 1.1, ch: { k: "perfect" } },
{ n: "Le pont de bois", d: "Le chemin passe deux fois au même endroit grâce à un pont.",
  paths: [P("2,-1 2,8 6,8 6,3 0,3 0,11 3,11")], block: C("8,0 8,11 5,11"),
  pool: POOL("fourmi:1:5 mouche:2:4 scarabee:4:3"), minis: ["grosScarabee", "guepe"], hp: 1.0, ch: { k: "noRainette" } },
{ n: "La vase collante", d: "La vase ralentit les insectes qui marchent : profites-en pour les grouper.",
  paths: [P("7,-1 7,2 2,2 2,5 6,5 6,8 1,8 1,11 4,11")], slow: R(2, 5, 6, 5).concat(R(1, 8, 6, 8)), slowF: .55,
  pool: POOL("fourmi:1:5 mouche:2:4 scarabee:3:4"), minis: ["grosScarabee", "guepe"], hp: 1.05, ch: { k: "maxFrogs", n: 9 } },
{ n: "Le grand canal", d: "Une ligne droite : on peut poser jusqu'à 2 cases du chemin. Les nénuphars dorés donnent +25 % de dégâts.",
  paths: [P("4,-1 4,11")], reach: 2, bonus: [[2, 2, "dmg"], [6, 5, "dmg"], [2, 8, "dmg"], [6, 10, "dmg"]], block: C("3,0 5,0"),
  pool: POOL("fourmi:1:7 mouche:2:4 scarabee:4:3"), minis: ["grosScarabee", "guepe"], hp: .85, dens: 1.35, ch: { k: "types", n: 3 } },
{ n: "Le carrefour", d: "Le chemin se sépare en deux : les insectes choisissent un côté au hasard.",
  paths: [P("4,-1 4,2 1,2 1,9 4,9 4,11"), P("4,-1 4,2 7,2 7,9 4,9 4,11")], split: 1,
  pool: POOL("fourmi:1:6 mouche:2:4 scarabee:4:3"), minis: ["grosScarabee", "guepe"], hp: 1.1, ch: { k: "noSell" } },
{ n: "Brume du soir", d: "La brume réduit la portée de toutes les grenouilles de 15 %.",
  paths: [P("8,-1 8,2 1,2 1,4 7,4 7,7 1,7 1,10 5,10 5,11")], dark: .85,
  pool: POOL("fourmi:1:4 mouche:1:5 scarabee:3:4"), minis: ["grosScarabee", "guepe"], hp: 1.15, ch: { k: "perfect" } },
{ n: "Le Général Bousier", d: "Niveau de chef, deux entrées. Le Général Bousier attend à la fin.",
  paths: [P("1,-1 1,7 4,7 4,11"), P("7,-1 7,3 4,3 4,11")], block: C("0,11 8,11 8,8"),
  pool: POOL("fourmi:1:6 mouche:2:4 scarabee:3:4"), minis: ["grosScarabee", "guepe"], boss: "bousier", waves: 50, hp: 1.0, ch: { k: "maxFrogs", n: 14 } },

/* ================= MONDE 2 : LA FORÊT TROPICALE ================= */
{ n: "Lisière", d: "Les volants coupent tout droit par la canopée (trait pointillé) au lieu de suivre le chemin.",
  paths: [P("0,-1 0,3 8,3 8,6 0,6 0,9 8,9 8,11")], air: P("4,-1 4,10 8,10 8,11"),
  pool: POOL("fourmi:1:5 mouche:1:4 moustique:3:3 scarabee:4:3"), minis: ["guepe", "grosScarabee"], hp: 1.15, ch: { k: "types", n: 3 } },
{ n: "Arbres géants", d: "De grands arbres prennent la place. Le nid est caché au milieu.",
  paths: [P("4,-1 4,1 1,1 1,10 7,10 7,4 4,4 4,7")], air: P("8,-1 8,7 4,7"), block: C("3,2 5,2 0,5 2,7 6,7 8,9 3,11 5,11"),
  pool: POOL("fourmi:1:5 mouche:1:4 moustique:2:4 scarabee:4:3"), minis: ["guepe", "grosScarabee"], hp: 1.2, ch: { k: "maxFrogs", n: 10 } },
{ n: "Les phasmes", d: "Attention : des phasmes camouflés arrivent. Une Rainette « Yeux rouges » les repère.",
  paths: [P("2,-1 2,4 6,4 6,8 2,8 2,11")], block: C("0,0 8,11"),
  pool: POOL("fourmi:1:5 mouche:1:4 phasme:5:3 scarabee:4:3"), minis: ["mante", "guepe"], hp: 1.2, ch: { k: "noSell" }, warn: "camo" },
{ n: "La rivière", d: "Deux entrées. La rivière ralentit les insectes qui marchent.",
  paths: [P("0,-1 0,5 4,5 4,11"), P("8,-1 8,8 4,8")], slow: R(1, 5, 4, 5).concat(R(5, 8, 7, 8)), slowF: .6,
  pool: POOL("fourmi:1:5 mouche:1:4 moustique:2:3 scarabee:3:4 phasme:8:2"), minis: ["guepe", "mante"], hp: 1.25, ch: { k: "perfect" } },
{ n: "Canopée", d: "Surtout des volants, qui filent par un raccourci très court.",
  paths: [P("1,-1 1,2 7,2 7,5 1,5 1,8 7,8 7,11")], air: P("7,-1 7,11"),
  pool: POOL("fourmi:1:3 mouche:1:6 moustique:1:5 scarabee:5:2"), minis: ["guepe", "guepe"], hp: 1.2, ch: { k: "noRainette" } },
{ n: "Le vieux tronc", d: "Trois ponts : le chemin se croise lui-même.",
  paths: [P("1,-1 1,9 7,9 7,2 0,2 0,5 8,5 8,11")],
  pool: POOL("fourmi:1:5 mouche:1:4 moustique:3:3 scarabee:3:4 phasme:6:2"), minis: ["mante", "grosScarabee"], hp: 1.3, ch: { k: "maxFrogs", n: 11 } },
{ n: "Nid de guêpes", d: "Des guêpes très souvent !",
  paths: [P("4,-1 4,3 0,3 0,8 8,8 8,11")], air: P("4,-1 4,11 8,11"), miniEvery: 5,
  pool: POOL("fourmi:1:5 mouche:1:5 moustique:2:4 scarabee:4:3"), minis: ["guepe"], hp: 1.25, ch: { k: "types", n: 4 } },
{ n: "Le cœur de la forêt", d: "Une spirale serrée autour du nid, et les volants plongent droit dessus.",
  paths: [P("8,-1 8,10 0,10 0,2 5,2 5,7 3,7 3,5")], air: P("3,-1 3,5"),
  pool: POOL("fourmi:1:5 mouche:1:4 moustique:2:3 scarabee:3:4 phasme:5:2"), minis: ["mante", "guepe"], hp: 1.35, ch: { k: "perfect" } },
{ n: "Trois sentiers", d: "Trois chemins se partagent les insectes.",
  paths: [P("4,-1 4,1 0,1 0,9 4,9 4,11"), P("4,-1 4,9 4,11"), P("4,-1 4,1 8,1 8,9 4,9 4,11")], split: 1, block: C("2,5 6,5"),
  pool: POOL("fourmi:1:5 mouche:1:4 moustique:2:3 scarabee:3:4 phasme:5:2"), minis: ["guepe", "mante"], hp: 1.35, ch: { k: "noSell" } },
{ n: "Le Grand Frelon", d: "Niveau de chef. L'éclaireur de la Reine fonce par la canopée.",
  paths: [P("0,-1 0,4 8,4 8,7 2,7 2,11")], air: P("6,-1 6,11 2,11"), block: C("4,1 4,10"),
  pool: POOL("fourmi:1:5 mouche:1:5 moustique:2:4 scarabee:3:4 phasme:6:2"), minis: ["guepe", "mante", "grosScarabee"], boss: "frelon", waves: 50, hp: 1.25, ch: { k: "maxFrogs", n: 15 } },

/* ================= MONDE 3 : LES RIZIÈRES ================= */
{ n: "Les terrasses", d: "Un très long chemin en terrasses. Les nuées arrivent nombreuses.",
  paths: [P("0,-1 0,1 8,1 8,4 0,4 0,7 8,7 8,10 4,10 4,11")],
  pool: POOL("fourmi:1:8 mouche:1:3 chenille:3:4 scarabee:4:3"), minis: ["grosScarabee", "guepe"], hp: 1.25, dens: 1.5, ch: { k: "types", n: 3 } },
{ n: "Rizière inondée", d: "L'eau ralentit tout le bas du chemin.",
  paths: [P("4,-1 4,3 1,3 1,7 7,7 7,11")], slow: R(1, 7, 7, 7).concat(R(7, 8, 7, 11)), slowF: .5,
  pool: POOL("fourmi:1:7 chenille:2:4 mouche:2:3 scarabee:4:3"), minis: ["grosScarabee", "guepe"], hp: 1.35, dens: 1.4, ch: { k: "maxFrogs", n: 10 } },
{ n: "Les chenilles", d: "Les chenilles deviennent papillons à mi-chemin : prévois des défenses anti-volants plus bas.",
  paths: [P("1,-1 1,5 7,5 7,1 4,1 4,9 1,9 1,11")],
  pool: POOL("fourmi:1:4 chenille:1:7 scarabee:4:3"), minis: ["mante", "guepe"], hp: 1.4, dens: 1.2, ch: { k: "perfect" } },
{ n: "Le moulin à eau", d: "Deux entrées. Les galets-lune donnent +20 % de portée.",
  paths: [P("0,-1 0,6 4,6 4,11"), P("8,-1 8,3 4,3 4,6")], bonus: [[2, 5, "range"], [6, 4, "range"], [5, 8, "range"]],
  pool: POOL("fourmi:1:6 chenille:2:4 mouche:2:3 moustique:4:3 scarabee:4:3"), minis: ["grosScarabee", "guepe"], hp: 1.45, dens: 1.3, ch: { k: "noRainette" } },
{ n: "La nuée", d: "Des centaines de fourmis. Les grenouilles qui frappent en zone sont tes amies.",
  paths: [P("2,-1 2,6 6,6 6,11")], reach: 2,
  pool: POOL("fourmi:1:12 chenille:3:2 scarabee:6:2"), minis: ["grosScarabee"], hp: 1.1, dens: 2.4, ch: { k: "types", n: 3 } },
{ n: "Les épouvantails", d: "Des épouvantails occupent des cases, mais ceux en or donnent +25 % de dégâts.",
  paths: [P("4,-1 4,2 8,2 8,6 0,6 0,10 6,10 6,11")], block: C("2,1 6,1 2,3 6,3 3,5 5,5 3,7 5,7"), bonus: [[1, 5, "dmg"], [7, 7, "dmg"], [4, 9, "dmg"]],
  pool: POOL("fourmi:1:6 chenille:1:4 mouche:2:3 moustique:3:3 scarabee:3:3 phasme:8:2"), minis: ["mante", "grosScarabee"], hp: 1.5, dens: 1.3, ch: { k: "maxFrogs", n: 11 } },
{ n: "Le canal en croix", d: "Deux chemins qui se croisent en plein milieu.",
  paths: [P("0,-1 0,5 8,5 8,11 5,11"), P("4,-1 4,11 5,11")],
  pool: POOL("fourmi:1:6 chenille:2:4 mouche:2:3 moustique:3:3 scarabee:3:4"), minis: ["guepe", "grosScarabee"], hp: 1.55, dens: 1.3, ch: { k: "noSell" } },
{ n: "Les digues", d: "Une digue en ligne : on pose jusqu'à 2 cases du chemin, mais l'eau en prend beaucoup.",
  paths: [P("1,-1 1,5 7,5 7,11")], reach: 2, block: C("4,0 5,0 6,0 7,0 8,0 6,1 7,1 8,1 0,8 1,8 2,8 0,9 1,9 2,9 0,10 1,10 2,10 0,11 1,11 2,11"),
  pool: POOL("fourmi:1:6 chenille:1:4 mouche:2:3 moustique:3:3 scarabee:3:4 phasme:6:2"), minis: ["mante", "guepe"], hp: 1.55, dens: 1.35, ch: { k: "perfect" } },
{ n: "Grande récolte", d: "Trois chemins, trois fois plus d'insectes à surveiller.",
  paths: [P("0,-1 0,10 4,10 4,11"), P("4,-1 4,11"), P("8,-1 8,10 4,10 4,11")], split: 1,
  pool: POOL("fourmi:1:7 chenille:1:4 mouche:2:3 moustique:3:3 scarabee:3:4 phasme:6:2"), minis: ["grosScarabee", "guepe", "mante"], hp: 1.55, dens: 1.4, ch: { k: "types", n: 4 } },
{ n: "Le retour du Général", d: "Niveau de chef. Le Général Bousier revient, plus en colère que jamais.",
  paths: [P("0,-1 0,3 8,3 8,7 2,7 2,11 4,11")],
  pool: POOL("fourmi:1:7 chenille:1:4 mouche:2:3 moustique:3:3 scarabee:3:4 phasme:5:2"), minis: ["grosScarabee", "guepe", "mante"], boss: "bousier", waves: 50, hp: 1.45, dens: 1.05, ch: { k: "maxFrogs", n: 16 } },

/* ================= MONDE 4 : LA GROTTE ================= */
{ n: "L'entrée de la grotte", d: "Dans les tunnels (zones sombres), les insectes qui marchent passent sous terre : seul le Pélobate les touche.",
  paths: [P("4,-1 4,3 1,3 1,8 7,8 7,11")], tun: R(1, 4, 1, 7), dark: .85, bonus: [[0, 2, "range"], [8, 7, "range"]],
  pool: POOL("fourmi:1:5 mouche:1:3 scarabee:2:4 courtiliere:3:3"), minis: ["grosScarabee", "guepe"], hp: 1.45, ch: { k: "types", n: 4 } },
{ n: "Champignons lumineux", d: "Il fait sombre (−15 % de portée), sauf sur les champignons lumineux (+20 %).",
  paths: [P("0,-1 0,2 8,2 8,6 0,6 0,10 8,10 8,11")], dark: .85, tun: R(3, 6, 5, 6), bonus: [[2, 1, "range"], [6, 3, "range"], [2, 7, "range"], [6, 9, "range"], [4, 5, "range"]],
  pool: POOL("fourmi:1:5 mouche:1:3 moustique:2:3 scarabee:2:4 courtiliere:3:3"), minis: ["mante", "grosScarabee"], hp: 1.55, ch: { k: "noRainette" } },
{ n: "Les galeries", d: "De longs tunnels. Les courtilières creusent même en dehors.",
  paths: [P("1,-1 1,9 7,9 7,1 4,1 4,6")], tun: R(1, 2, 1, 7).concat(R(7, 3, 7, 7)), dark: .85, bonus: [[3, 3, "range"], [5, 4, "range"]],
  pool: POOL("fourmi:1:4 scarabee:1:4 courtiliere:1:5 mouche:2:3 phasme:6:2"), minis: ["grosScarabee", "mante"], hp: 1.6, ch: { k: "perfect" } },
{ n: "Lac souterrain", d: "Un lac qui ralentit, puis un tunnel.",
  paths: [P("8,-1 8,3 0,3 0,7 8,7 8,11 4,11")], slow: R(0, 3, 7, 3), slowF: .55, tun: R(1, 7, 7, 7), dark: .85, bonus: [[4, 5, "range"], [2, 9, "range"]],
  pool: POOL("fourmi:1:5 mouche:1:3 moustique:2:3 scarabee:2:4 courtiliere:2:4 phasme:6:2"), minis: ["guepe", "grosScarabee"], hp: 1.65, ch: { k: "maxFrogs", n: 12 } },
{ n: "Stalactites", d: "Les stalactites bloquent beaucoup de cases.",
  paths: [P("2,-1 2,3 6,3 6,7 2,7 2,11")], dark: .85, tun: R(3, 7, 5, 7), block: C("1,1 3,1 5,2 7,2 7,4 5,5 1,5 3,6 7,8 5,9 3,9 1,10"), bonus: [[1, 3, "range"], [7, 6, "range"]],
  pool: POOL("fourmi:1:5 mouche:1:3 scarabee:2:4 courtiliere:2:4 phasme:5:2 moustique:3:3"), minis: ["mante", "guepe"], hp: 1.7, ch: { k: "types", n: 4 } },
{ n: "Le labyrinthe", d: "Un chemin très tordu, avec des tunnels un peu partout.",
  paths: [P("0,-1 0,1 3,1 3,4 0,4 0,7 3,7 3,10 6,10 6,7 8,7 8,4 6,4 6,1 8,1 8,11")], tun: C("1,4 2,4 4,10 5,10 7,1"), dark: .85, bonus: [[4, 5, "range"], [4, 2, "range"]],
  pool: POOL("fourmi:1:5 mouche:1:3 moustique:2:3 scarabee:2:4 courtiliere:2:4 phasme:5:2"), minis: ["grosScarabee", "mante"], hp: 1.75, ch: { k: "noSell" } },
{ n: "Le pont de pierre", d: "Le chemin se croise sur un pont de pierre, et passe sous terre juste après.",
  paths: [P("6,-1 6,8 2,8 2,3 8,3 8,11 5,11")], tun: R(3, 8, 5, 8), dark: .85, bonus: [[4, 5, "range"], [7, 6, "range"]],
  pool: POOL("fourmi:1:5 mouche:1:3 moustique:2:3 scarabee:2:4 courtiliere:2:4 phasme:5:2"), minis: ["guepe", "grosScarabee"], hp: 1.8, ch: { k: "perfect" } },
{ n: "La salle des alvéoles", d: "Des guêpes soldats sortent des alvéoles.",
  paths: [P("4,-1 4,2 0,2 0,6 8,6 8,10 4,10 4,11")], tun: R(1, 6, 3, 6), dark: .85, bonus: [[2, 4, "range"], [6, 8, "range"]],
  pool: POOL("fourmi:1:4 soldat:1:5 scarabee:2:4 courtiliere:3:3 moustique:3:3"), minis: ["guepe", "mante"], hp: 1.8, ch: { k: "maxFrogs", n: 12 } },
{ n: "Les gardes de la Reine", d: "Des mini-chefs très souvent.",
  paths: [P("0,-1 0,4 4,4 4,8 8,8 8,11"), P("8,-1 8,4 4,4")], tun: R(4, 5, 4, 7), dark: .85, miniEvery: 5, bonus: [[2, 6, "range"], [6, 2, "range"]],
  pool: POOL("fourmi:1:4 soldat:1:4 scarabee:2:4 courtiliere:2:4 phasme:4:2 moustique:3:3"), minis: ["grosScarabee", "guepe", "mante"], hp: 1.75, ch: { k: "types", n: 5 } },
{ n: "La Reine Frelon", d: "Le combat final dans la ruche géante. La Reine envoie ses soldats.",
  paths: [P("4,-1 4,1 0,1 0,5 8,5 8,9 2,9 2,11 4,11")], air: P("8,-1 8,4 4,4 4,11"), tun: R(1, 5, 3, 5), dark: .85, bonus: [[2, 3, "range"], [6, 7, "range"], [6, 2, "dmg"]],
  pool: POOL("fourmi:1:5 soldat:1:4 scarabee:2:4 courtiliere:2:4 phasme:4:2 moustique:3:3 chenille:5:2"), minis: ["grosScarabee", "guepe", "mante"], boss: "reine", waves: 50, hp: 1.6, ch: { k: "maxFrogs", n: 18 } }
];
// un chemin secondaire qui rejoint le chemin principal continue avec lui jusqu'au nid
function joinPaths(L){
  const main = L.paths[0], end = main[main.length - 1];
  const onSeg = (p, a, b) => (a[0] === b[0] && p[0] === a[0] && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1])) || (a[1] === b[1] && p[1] === a[1] && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]));
  const finish = pts => { const last = pts[pts.length - 1]; if (last[0] === end[0] && last[1] === end[1]) return pts;
    for (let i = 0; i < main.length - 1; i++) if (onSeg(last, main[i], main[i + 1])) return pts.concat(main.slice(i + 1));
    return pts; };
  L.paths = L.paths.map((p, k) => k ? finish(p) : p); if (L.air) L.air = finish(L.air);
}
LEVELS.forEach(joinPaths);
// nouveaux insectes ajoutés au fil des mondes
LEVELS.forEach((L, i) => {
  const add = (t, f, w) => { if (!L.pool.some(p => p.t === t)) L.pool.push({ t, from: f, w }); };
  if (i >= 5 && i <= 9) add("porteuse", 8, 2);
  if (i >= 11 && i <= 19) add("araignee", 6, 2);
  if (i >= 21 && i <= 29){ add("coccinelle", 5, 2); add("porteuse", 10, 2); }
  if (i >= 30){ add("araignee", 5, 2); add("coccinelle", 6, 2); add("porteuse", 8, 2); }
  if (L.boss) L.dens = (L.dens || 1) * .72;   // niveaux de chef : vagues plus courtes pour tenir en 20-25 minutes
  if (i === 0) L.events = false;   // pas de météo pendant le tutoriel
  // mini-chefs du premier monde adoucis : au début on n'a souvent que des Rainettes
  if (i < 10) L.miniMul = .4 + i * .065;
  if (i === 0) L.finalMinis = ["grosScarabee"];
});
// terrain qui change pendant le niveau
LEVELS.forEach((L, i) => {
  const ch = L.changes = [];
  if ([7, 13, 18, 23, 26, 28, 38].includes(i)) ch.push({ k: "open", w: 12, p: L.paths.length - 1 });
  if ([3, 4, 5, 6, 8].includes(i)) ch.push({ k: "sink", w: 12, n: 2 });
  if (i === 9) ch.push({ k: "sink", w: 20, n: 2 }, { k: "sink", w: 35, n: 2 });
  if ([10, 11, 12, 14, 15, 16, 17].includes(i)) ch.push({ k: "fall", w: 13, n: 2 });
  if (i === 19) ch.push({ k: "fall", w: 20, n: 2 }, { k: "fall", w: 35, n: 2 });
  if ([20, 21, 22, 24, 25, 27].includes(i)) ch.push({ k: "tide", w: 7, every: 6, dur: 30 });
  if (i === 29) ch.push({ k: "tide", w: 10, every: 8, dur: 30 });
  if (i >= 30 && i <= 37) ch.push({ k: "cavein", w: 9, w2: 18 });
  if (i === 39) ch.push({ k: "cavein", w: 15, w2: 35 });
});
// niveaux courts pour le téléphone : chaque vague « vaut » plusieurs vagues de la version longue (L.scale),
// le niveau garde la même progression (nouveaux insectes, mini-chefs, chef final) en moins de temps
const SHORT_WAVES = [10, 10, 12, 12, 13, 13, 14, 14, 15, 20,   12, 13, 13, 14, 14, 15, 15, 16, 16, 22,
                     14, 14, 15, 15, 16, 16, 16, 17, 17, 24,   15, 15, 16, 16, 17, 17, 18, 18, 18, 25];
LEVELS.forEach((L, i) => { const long = L.waves || 25, w = SHORT_WAVES[i]; L.longWaves = long; L.waves = w; L.scale = long / w;
  L.changes0 = L.changes.map(c => ({ ...c }));
  L.changes = L.changes.map(c => { const o = { ...c }; for (const k of ["w", "w2"]) if (o[k]) o[k] = Math.max(3, Math.round(o[k] / L.scale)); if (o.every) o.every = Math.max(2, Math.round(o.every / L.scale)); return o; }); });
LEVELS.forEach((L, i) => { L.i = i; L.w = Math.floor(i / 10); L.k = i % 10; L.waves = L.waves || 25; L.dens = L.dens || 1; L.reach = L.reach || 1;
  L.block = L.block || []; L.bonus = L.bonus || []; L.slow = L.slow || []; L.tun = L.tun || []; L.slowF = L.slowF || .6; L.dark = L.dark || 1; L.seed = 1000 + i * 37; });
