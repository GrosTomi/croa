/* ============ Croâ Défense : données du jeu ============ */
"use strict";
/* Outils de test (débloquer tout, bac à sable) : à passer à false avant une sortie sur les stores */
const DEV_TOOLS = true;

/* ---- Grenouilles ----
   tg : cibles  g = sol, a = volants, u = sous terre
   lv : 2 améliorations classiques ; A / B : 2 voies de 2 améliorations
   Coût en rosée d'une amélioration = cost × UPC[étape] */
const UPC = { c1: .6, c2: .9, t1: 1.3, t2: 2.2 };
const GAL_UP = { c1: 15, c2: 30, t1: 50, t2: 90 };     // galets pour débloquer une amélioration
const FROGS = {
  leo: { n: "Léo", role: "Le héros", d: "Toi ! Gratuit, un seul par niveau. Gagne de l'expérience en mangeant des insectes et peut sauter d'un nénuphar à l'autre.",
    col: "#86D03C", dark: "#4E8A1E", belly: "#FFF1C2", cost: 0, gal: 0, tg: "ga", atk: "tongue", size: 1.16, hero: 1,
    dmg: 9, rate: .7, range: 2.3, lv: [] },
  rainette: { n: "Rainette", role: "La polyvalente", d: "Langue rapide, petits dégâts, pas chère. Faible contre les blindés.",
    col: "#5BD46A", dark: "#2E9E45", belly: "#DDF8C0", cost: 100, gal: 0, tg: "ga", atk: "tongue",
    dmg: 6, rate: .6, range: 2.2,
    lv: [{ dmg: 9, range: 2.4, d: "Dégâts +50 %, portée +" }, { dmg: 12, rate: .5, d: "Dégâts et vitesse +" }],
    A: { n: "Langue éclair", t: [{ rate: .32, d: "Tire presque deux fois plus vite" }, { rate: .26, multi: 2, d: "Touche 2 insectes à la fois" }] },
    B: { n: "Yeux rouges", t: [{ range: 3.2, detect: 1, d: "Plus de portée, repère les camouflés pour toutes les grenouilles" }, { range: 3.8, dmg: 24, detect: 1, d: "Portée et dégâts énormes" }] } },
  ouaouaron: { n: "Ouaouaron", role: "Le glouton", d: "Avale un insecte d'un coup puis digère. Fort contre les gros, faible contre les nuées et les volants.",
    col: "#8A9A3A", dark: "#5E6B22", belly: "#E8E5B0", cost: 250, gal: 120, tg: "g", atk: "swallow",
    dmg: 70, rate: 3, range: 1.8, size: 1.15,
    lv: [{ dmg: 105, d: "Dégâts +50 %" }, { dmg: 140, rate: 2.6, d: "Dégâts +, digère plus vite" }],
    A: { n: "Estomac sans fond", t: [{ rate: 1.6, d: "Digère presque deux fois plus vite" }, { rate: 1.4, multi: 2, d: "Avale 2 insectes à la fois" }] },
    B: { n: "Langue harpon", t: [{ range: 3.5, pull: 1, d: "Très longue portée, ramène l'insecte en arrière" }, { range: 4.5, pull: 2, dmg: 190, d: "Portée immense, ramène encore plus loin" }] } },
  dendrobate: { n: "Dendrobate", role: "L'empoisonneuse", d: "Poison en zone qui fait mal dans le temps et traverse les blindages. Crache toujours au même endroit du chemin (touche-la pour le choisir).",
    col: "#2F8CFF", dark: "#1A55B8", belly: "#FFD23F", cost: 200, gal: 0, tg: "ga", atk: "spit",
    dmg: 2, poison: 6, rate: 1.4, range: 2.4, splash: 1.15,
    lv: [{ poison: 9, d: "Poison +50 %" }, { poison: 13, splash: 1.4, d: "Poison et zone +" }],
    A: { n: "Flaque toxique", t: [{ puddle: 9, d: "Laisse une flaque de poison sur le chemin" }, { puddle: 18, poison: 16, d: "Flaque deux fois plus toxique" }] },
    B: { n: "Venin contagieux", t: [{ spread: 2, d: "Le poison saute sur 2 voisins quand un insecte meurt" }, { spread: 4, poison: 19, d: "Saute sur 4 voisins, poison +" }] } },
  verre: { n: "Grenouille de verre", role: "Le soutien", d: "Presque pas de dégâts, mais sa bave ralentit les insectes. Crache toujours au même endroit du chemin (touche-la pour le choisir).",
    col: "#9BEFD8", dark: "#3FB59A", belly: "#F2FFFB", cost: 150, gal: 0, tg: "ga", atk: "goo",
    dmg: 1, slow: .4, rate: 1, range: 2.2, splash: .8,
    lv: [{ slow: .5, d: "Ralentit plus" }, { slow: .55, splash: 1.05, d: "Ralentit plus, zone +" }],
    A: { n: "Bave glacée", t: [{ freeze: .8, every: 3, d: "Un tir sur 3 bloque les insectes" }, { freeze: 1.4, every: 2, d: "Un tir sur 2 bloque plus longtemps" }] },
    B: { n: "Bave acide", t: [{ vuln: .25, armorRed: 3, d: "Les insectes touchés prennent +25 % de dégâts, blindage −3" }, { vuln: .5, armorRed: 99, d: "+50 % de dégâts, plus aucun blindage" }] } },
  buffle: { n: "Crapaud-buffle", role: "Le cogneur", d: "Saute et écrase tout autour de lui. Fort dans les virages, ne touche pas les volants.",
    col: "#C98A4B", dark: "#8A5626", belly: "#F6E1C2", cost: 300, gal: 150, tg: "g", atk: "slam",
    dmg: 26, rate: 2.2, range: 1.3, size: 1.2,
    lv: [{ dmg: 38, d: "Dégâts +50 %" }, { dmg: 52, range: 1.5, d: "Dégâts et zone +" }],
    A: { n: "Onde de choc", t: [{ stun: .6, d: "Le saut étourdit les insectes" }, { stun: 1.2, dmg: 70, d: "Étourdit plus longtemps, dégâts +" }] },
    B: { n: "Bond géant", t: [{ leap: 4, d: "Saute sur une zone éloignée que tu choisis" }, { leap: 5.5, dmg: 95, d: "Saute plus loin et frappe plus fort" }] } },
  volante: { n: "Grenouille volante", role: "L'anti-volants", d: "Plane et gobe plusieurs volants d'affilée. Ne touche que les volants.",
    col: "#FF8A3D", dark: "#C4561A", belly: "#FFE3C4", cost: 225, gal: 100, tg: "a", atk: "chain",
    dmg: 14, rate: .7, range: 3, chain: 3,
    lv: [{ dmg: 20, d: "Dégâts +40 %" }, { dmg: 28, chain: 4, d: "Dégâts +, une proie de plus" }],
    A: { n: "Escadrille", t: [{ gliders: 2, gdmg: 7, d: "2 petites grenouilles planeuses patrouillent" }, { gliders: 4, gdmg: 11, d: "4 planeuses plus fortes" }] },
    B: { n: "Gobe-ciel", t: [{ bossMul: 2.5, d: "Dégâts ×2,5 sur les chefs volants" }, { bossMul: 5, dmg: 46, d: "Dégâts ×5 sur les chefs, dégâts +" }] } },
  tresor: { n: "Rainette-trésor", role: "L'économe", d: "N'attaque pas. Produit de la rosée à chaque vague.",
    col: "#FFD84D", dark: "#C9A11A", belly: "#FFF6CF", cost: 180, gal: 90, tg: "", atk: "none",
    income: 25, range: 2,
    lv: [{ income: 40, d: "Rosée par vague +" }, { income: 60, d: "Rosée par vague ++" }],
    A: { n: "Rosée abondante", t: [{ income: 85, d: "Encore plus de rosée par vague" }, { income: 125, d: "Une vraie fontaine de rosée" }] },
    B: { n: "Porte-bonheur", t: [{ luck: .5, d: "Les insectes mangés près d'elle donnent +50 % de rosée" }, { luck: 1, range: 2.6, d: "+100 % de rosée, zone +" }] } },
  pelobate: { n: "Pélobate", role: "Le fouisseur", d: "Attaque depuis sous la terre : seul à toucher les insectes qui creusent. Touche aussi le sol.",
    col: "#B58AD8", dark: "#7A4FA3", belly: "#EEDDF8", cost: 275, gal: 200, tg: "gu", atk: "dig",
    dmg: 18, rate: 1, range: 2,
    lv: [{ dmg: 26, d: "Dégâts +40 %" }, { dmg: 36, range: 2.3, d: "Dégâts et portée +" }],
    A: { n: "Séisme", t: [{ splash: .8, d: "Chaque coup touche une petite zone" }, { splash: 1.2, stun: .4, d: "Zone plus grande, étourdit" }] },
    B: { n: "Terrier piégé", t: [{ surface: 3, d: "Fait remonter les insectes souterrains touchés" }, { surface: 4, underMul: 2, d: "Dégâts ×2 sous terre" }] } }
};
const FROG_ORDER = ["rainette", "verre", "dendrobate", "volante", "tresor", "ouaouaron", "buffle", "pelobate"];

/* ---- Insectes ---- */
const BUGS = {
  fourmi:      { n: "Fourmi", hp: 14, sp: 1.05, eat: 1, dew: 3, sz: .26, d: "Faible, en grand nombre." },
  mouche:      { n: "Mouche", hp: 10, sp: 1.7, fly: 1, eat: 1, dew: 4, sz: .26, d: "Rapide et volante." },
  scarabee:    { n: "Scarabée", hp: 60, sp: .55, armor: 4, eat: 2, dew: 9, sz: .34, d: "Blindé et lent." },
  moustique:   { n: "Moustique", hp: 16, sp: 1.35, fly: 1, noslow: 1, eat: 1, dew: 5, sz: .25, d: "Volant, la bave ne le ralentit pas." },
  chenille:    { n: "Chenille", hp: 40, sp: .6, eat: 1, dew: 6, sz: .32, morph: "papillon", d: "Devient papillon à mi-chemin." },
  papillon:    { n: "Papillon", hp: 28, sp: 1.2, fly: 1, eat: 1, dew: 5, sz: .32, d: "Volant." },
  phasme:      { n: "Phasme", hp: 34, sp: .9, camo: 1, eat: 1, dew: 8, sz: .36, d: "Camouflé : il faut le repérer." },
  courtiliere: { n: "Courtilière", hp: 48, sp: .85, dig: 1, eat: 2, dew: 9, sz: .32, d: "Creuse sous terre de temps en temps." },
  coccinelle:  { n: "Coccinelle", hp: 45, sp: .7, eat: 1, dew: 8, sz: .3, heal: .05, d: "Soigne les insectes autour d'elle." },
  porteuse:    { n: "Fourmi porteuse", hp: 40, sp: .8, eat: 1, dew: 6, sz: .32, split: 3, d: "Se divise en 3 fourmis quand elle est mangée." },
  araignee:    { n: "Araignée", hp: 70, sp: .6, eat: 2, dew: 10, sz: .36, web: 1, d: "Tisse une toile qui bloque une grenouille." },
  soldat:      { n: "Guêpe soldat", hp: 80, sp: 1.1, fly: 1, eat: 1, dew: 5, sz: .28, d: "Envoyée par la Reine." },
  grosScarabee:{ n: "Scarabée rhinocéros", hp: 500, sp: .45, armor: 3, eat: 5, dew: 60, sz: .5, mini: 1, d: "Mini-chef blindé." },
  guepe:       { n: "Guêpe", hp: 480, sp: .8, fly: 1, eat: 5, dew: 60, sz: .44, mini: 1, d: "Mini-chef volant." },
  mante:       { n: "Mante religieuse", hp: 560, sp: .7, camo: 1, eat: 5, dew: 70, sz: .5, mini: 1, d: "Mini-chef camouflé." },
  bousier:     { n: "Général Bousier", hp: 3000, sp: .36, armor: 8, eat: 10, dew: 220, sz: .7, boss: 1, summon: "fourmi", d: "Chef vantard et blindé." },
  frelon:      { n: "Grand Frelon", hp: 2800, sp: .55, fly: 1, eat: 10, dew: 220, sz: .64, boss: 1, d: "Éclaireur de la Reine." },
  reine:       { n: "Reine Frelon", hp: 6500, sp: .32, fly: 1, eat: 20, dew: 500, sz: .85, boss: 1, summon: "soldat", d: "La vraie cheffe de l'invasion." }
};

/* ---- Bonus permanents (galets) ---- */
const BONUSES = {
  tad:   { n: "Têtards en plus", d: "+2 têtards dans le nid", max: 5, cost: [40, 80, 120, 170, 230] },
  dew:   { n: "Rosée du matin", d: "+30 rosée au départ", max: 5, cost: [30, 60, 100, 150, 210] },
  speed: { n: "Langues musclées", d: "Grenouilles 4 % plus rapides", max: 5, cost: [50, 100, 160, 230, 320] },
  loot:  { n: "Gourmandise", d: "+6 % de rosée par insecte", max: 5, cost: [40, 80, 130, 190, 260] }
};

/* ---- Apparences ---- */
const HATS = [
  { id: "none", n: "Sans chapeau", cost: 0 }, { id: "straw", n: "Chapeau de paille", cost: 25 }, { id: "bow", n: "Nœud rose", cost: 25 },
  { id: "cap", n: "Casquette", cost: 35 }, { id: "flower", n: "Fleur", cost: 35 }, { id: "crown", n: "Couronne", cost: 80 }, { id: "mush", n: "Champignon", cost: 50 }
];
const SKINS = [ { id: "base", n: "Couleur d'origine", cost: 0 }, { id: "pink", n: "Rose bonbon", cost: 30, hue: 110 }, { id: "blue", n: "Bleu lagon", cost: 30, hue: -80 }, { id: "gold", n: "Or", cost: 90, gold: 1 } ];

/* ---- Personnages ---- */
const CHARS = {
  leo:    { n: "Léo", c: "#5BD46A" },
  crapo:  { n: "Papi Crapo", c: "#8A9A3A" },
  bulle:  { n: "Bulle", c: "#6FA8DC" },
  bousier:{ n: "Général Bousier", c: "#5B4A8A" },
  reine:  { n: "Reine Frelon", c: "#E8A317" }
};

/* ---- Mondes ---- */
const WORLDS = [
  { id: 0, n: "Le Marais", sub: "Le village de Léo", theme: "marais", d: "Fourmis, mouches et scarabées attaquent le village." },
  { id: 1, n: "La Forêt tropicale", sub: "Sur la piste des insectes", theme: "foret", d: "Beaucoup de volants et des phasmes camouflés. Les volants coupent par la canopée." },
  { id: 2, n: "Les Rizières", sub: "Les nuées épuisées", theme: "rizieres", d: "Nuées de fourmis, chenilles qui deviennent papillons, eau qui ralentit." },
  { id: 3, n: "La Grotte", sub: "La ruche de la Reine", theme: "grotte", d: "Tunnels où le sol passe sous terre, courtilières, champignons lumineux." }
];

/* ---- Succès ---- */
const ACH = [
  { id: "first", n: "Premier repas", d: "Mange ton premier insecte", stat: "kills", goal: 1, gal: 5 },
  { id: "k500", n: "Bon appétit", d: "Mange 500 insectes", stat: "kills", goal: 500, gal: 20 },
  { id: "k5000", n: "Estomac d'acier", d: "Mange 5 000 insectes", stat: "kills", goal: 5000, gal: 60 },
  { id: "k25000", n: "Terreur des insectes", d: "Mange 25 000 insectes", stat: "kills", goal: 25000, gal: 150 },
  { id: "win1", n: "Le village tient bon", d: "Gagne ton premier niveau", stat: "wins", goal: 1, gal: 10 },
  { id: "win10", n: "Défenseur", d: "Gagne 10 niveaux", stat: "wins", goal: 10, gal: 40 },
  { id: "stars30", n: "Pluie d'étoiles", d: "Gagne 30 étoiles", stat: "stars", goal: 30, gal: 50 },
  { id: "stars120", n: "Ciel parfait", d: "Gagne les 120 étoiles", stat: "stars", goal: 120, gal: 300 },
  { id: "boss1", n: "Bousier en fuite", d: "Termine le Marais", stat: "world0", goal: 1, gal: 40 },
  { id: "boss2", n: "Sur la piste", d: "Termine la Forêt tropicale", stat: "world1", goal: 1, gal: 60 },
  { id: "boss3", n: "La vérité", d: "Termine les Rizières", stat: "world2", goal: 1, gal: 80 },
  { id: "boss4", n: "Reine déchue", d: "Termine la Grotte", stat: "world3", goal: 1, gal: 150 },
  { id: "frogs8", n: "La grande famille", d: "Débloque les 8 grenouilles", stat: "frogsOwned", goal: 8, gal: 80 },
  { id: "path", n: "Spécialiste", d: "Pose une amélioration de voie de niveau 2", stat: "maxTier", goal: 1, gal: 15 },
  { id: "endless30", n: "Sans fin", d: "Atteins la vague 30 en mode sans fin", stat: "bestWave", goal: 30, gal: 25 },
  { id: "endless50", n: "Infatigable", d: "Atteins la vague 50 en mode sans fin", stat: "bestWave", goal: 50, gal: 80 },
  { id: "perfect5", n: "Aucun têtard perdu", d: "Gagne 5 niveaux sans perdre un têtard", stat: "perfects", goal: 5, gal: 40 },
  { id: "builder", n: "Bâtisseur du marais", d: "Pose 300 grenouilles", stat: "built", goal: 300, gal: 30 },
  { id: "rich", n: "Collectionneur", d: "Ramasse 50 000 gouttes de rosée", stat: "dewTotal", goal: 50000, gal: 40 },
  { id: "flyers", n: "Chasseur du ciel", d: "Mange 2 000 volants", stat: "flyKills", goal: 2000, gal: 40 },
  { id: "hard1", n: "Sans peur", d: "Gagne un niveau en difficile", stat: "hardWins", goal: 1, gal: 20 },
  { id: "hard10", n: "Grenouille de fer", d: "Gagne 10 niveaux en difficile", stat: "hardWins", goal: 10, gal: 80 },
  { id: "hard40", n: "Légende du marais", d: "Gagne les 40 niveaux en difficile", stat: "hardWins", goal: 40, gal: 400 },
  { id: "album10", n: "Naturaliste", d: "Remplis 10 pages de l'album", stat: "albumCount", goal: 10, gal: 30 },
  { id: "albumAll", n: "Encyclopédie vivante", d: "Remplis tout l'album des insectes", stat: "albumCount", goal: 18, gal: 120 },
  { id: "daily5", n: "Habitué", d: "Joue 5 niveaux du jour", stat: "dailyPlays", goal: 5, gal: 30 },
  { id: "chest7", n: "Fidèle au marais", d: "Ouvre le coffre 7 jours d'affilée", stat: "bestStreak", goal: 7, gal: 50 },
  { id: "events", n: "Météo capricieuse", d: "Vis 50 événements pendant les niveaux", stat: "eventsSeen", goal: 50, gal: 25 }
];

/* ---- Défis quotidiens et hebdomadaires (tirés au sort selon la date) ---- */
const CHEST = [10, 15, 20, 25, 30, 40, 70];   // galets du coffre, jour 1 à 7 d'affilée
const DAILY_POOL = [
  { id: "d_kill", d: "Mange {n} insectes", stat: "kills", n: 400, gal: 15 },
  { id: "d_fly", d: "Mange {n} volants", stat: "flyKills", n: 120, gal: 15 },
  { id: "d_win", d: "Gagne {n} niveaux", stat: "wins", n: 2, gal: 20 },
  { id: "d_build", d: "Pose {n} grenouilles", stat: "built", n: 25, gal: 15 },
  { id: "d_up", d: "Améliore {n} fois des grenouilles", stat: "upgrades", n: 15, gal: 15 },
  { id: "d_waves", d: "Tiens {n} vagues", stat: "waves", n: 40, gal: 15 },
  { id: "d_stars", d: "Gagne {n} étoiles", stat: "starsWon", n: 4, gal: 20 },
  { id: "d_armor", d: "Mange {n} scarabées", stat: "armorKills", n: 40, gal: 15 }
];
const WEEKLY_POOL = [
  { id: "w_kill", d: "Mange {n} insectes", stat: "kills", n: 4000, gal: 60 },
  { id: "w_win", d: "Gagne {n} niveaux", stat: "wins", n: 10, gal: 70 },
  { id: "w_endless", d: "Tiens {n} vagues en mode sans fin", stat: "endlessWaves", n: 40, gal: 60 },
  { id: "w_boss", d: "Mange {n} chefs ou mini-chefs", stat: "bossKills", n: 15, gal: 60 },
  { id: "w_stars", d: "Gagne {n} étoiles", stat: "starsWon", n: 15, gal: 70 },
  { id: "w_up", d: "Améliore {n} fois des grenouilles", stat: "upgrades", n: 120, gal: 60 }
];

/* ---- Défis de niveau ---- */
const LEVEL_CHALLENGES = {
  noRainette: { d: "Gagne sans poser de Rainette" },
  maxFrogs:   { d: "Gagne avec au plus {n} grenouilles en même temps" },
  noSell:     { d: "Gagne sans vendre de grenouille" },
  types:      { d: "Gagne avec au plus {n} sortes de grenouilles" },
  perfect:    { d: "Gagne sans perdre un seul têtard" },
  noUpgrade:  { d: "Gagne sans aucune amélioration de voie" },
  rush:       { d: "Gagne en lançant 10 vagues en avance" },
  cheap:      { d: "Gagne sans dépenser plus de {n} rosée" }
};

/* ---- Synergies : chaque grenouille aide ses voisines directes (les 8 cases autour) ---- */
const SYN = {
  rainette:   { rate: .08, d: "Chorale : les voisines tirent 8 % plus vite" },
  verre:      { dmg: .10, d: "Bave collante : les voisines font +10 % de dégâts" },
  dendrobate: { poison: .15, d: "Venin partagé : le poison des voisines +15 %" },
  volante:    { range: .10, d: "Guet : les voisines voient 10 % plus loin" },
  tresor:     { loot: .15, d: "Porte-bonheur : les insectes mangés par les voisines donnent +15 % de rosée" },
  ouaouaron:  { boss: .15, d: "Gros appétit : les voisines font +15 % de dégâts aux chefs" },
  buffle:     { dmg: .05, rate: .05, d: "Encouragement : les voisines +5 % de dégâts et de vitesse" },
  leo:        { dmg: .10, d: "Courage : les voisines de Léo font +10 % de dégâts" },
  pelobate:   { under: 1, d: "Galeries : les voisines qui visent le sol touchent aussi sous terre" }
};

/* ---- Événements pendant un niveau ---- */
const EVENTS = {
  rain:      { n: "Averse", d: "Les insectes qui marchent sont ralentis", t: 20 },
  night:     { n: "Nuit tombante", d: "Les grenouilles voient moins loin", t: 20 },
  heron:     { n: "Un héron passe !", d: "Il mange une ligne d'insectes", t: 3 },
  wind:      { n: "Coup de vent", d: "Les volants sont ralentis", t: 18 },
  fireflies: { n: "Lucioles", d: "+50 % de rosée par insecte", t: 20 }
};

/* ---- Album des insectes ---- */
const ALBUM = {
  fourmi: "Elle peut porter 50 fois son poids, mais pas une seule grenouille.",
  mouche: "Bzzz. C'est tout ce qu'elle a à dire.",
  scarabee: "Sa carapace brille tellement qu'il se recoiffe dedans.",
  moustique: "Il pique, il chante faux, et il en est fier.",
  chenille: "Elle mange une feuille, puis une autre, puis devient papillon. Belle carrière.",
  papillon: "Il a passé deux semaines dans un cocon pour finir dans une bouche de grenouille.",
  phasme: "Personne ne l'a jamais vu. Même pas sa maman.",
  courtiliere: "Mi-grillon, mi-taupe, cent pour cent pénible.",
  coccinelle: "Elle soigne tout le monde avec ses sept petits points magiques.",
  porteuse: "Elle transporte trois fourmis en secret. Personne ne sait comment.",
  araignee: "Huit pattes, huit yeux, et une toile pour chaque grenouille.",
  soldat: "Elle a juré fidélité à la Reine. Elle le regrette un peu.",
  grosScarabee: "Sa corne lui sert surtout à ouvrir les pots de confiture.",
  guepe: "Elle déteste les pique-niques réussis.",
  mante: "Elle prie pour qu'on ne la remarque pas. Ça marche souvent.",
  bousier: "Général autoproclamé. Médaille achetée au marché.",
  frelon: "L'éclaireur de la Reine. Rapide, bruyant, très sûr de lui.",
  reine: "Elle voulait tous les marais. Elle a eu une grenouille très en colère."
};

/* ---- Règles du niveau du jour ---- */
const DAILY_RULES = [
  { k: "flyers", n: "Que des volants", d: "Seuls des insectes volants arrivent." },
  { k: "oneType", n: "Une seule sorte", d: "Tu ne peux poser qu'une seule sorte de grenouille (celle que tu poses en premier)." },
  { k: "poor", n: "Rosée rare", d: "Les insectes donnent moitié moins de rosée, mais tu commences avec le double." },
  { k: "fast", n: "Insectes pressés", d: "Tous les insectes vont 30 % plus vite." },
  { k: "fog", n: "Brouillard", d: "Toutes les grenouilles voient 25 % moins loin." },
  { k: "fragile", n: "Nid fragile", d: "Seulement 10 têtards dans le nid." },
  { k: "noUp", n: "Sans amélioration", d: "Aucune amélioration possible pendant le niveau." },
  { k: "armored", n: "Carapaces", d: "Surtout des insectes blindés." }
];

/* ---- Héros : Léo ---- niveau 1 à 10, expérience gagnée pendant le niveau */
const HERO = { max: 10, need: l => 6 + 7 * l, moveCd: 6,
  perks: { 4: "Touche 2 insectes à la fois", 7: "+50 % de dégâts aux chefs", 10: "Touche 3 insectes à la fois" } };

/* ---- Pouvoirs actifs ---- */
const POWERS = {
  rain:  { n: "Grosse averse", ic: "🌧️", cd: 50, dur: 6, d: "Ralentit fortement tous les insectes au sol pendant 6 s" },
  crapo: { n: "Langue de Grand-Crapo", ic: "👅", cd: 40, d: "Touche une zone : gros dégâts à tous les insectes dedans" },
  free:  { n: "Nénuphar express", ic: "🪷", cd: 75, d: "La prochaine grenouille posée est gratuite" }
};
const POWER_ORDER = ["rain", "crapo", "free"];

/* ---- Terrain qui change pendant le niveau ---- */
const TERRAIN = {
  open:   { n: "Nouveau passage", d: "Un passage s'ouvre en cours de niveau" },
  sink:   { n: "Nénuphars qui coulent", d: "Des nénuphars coulent, d'autres apparaissent" },
  fall:   { n: "Arbre qui tombe", d: "Un arbre tombe : des cases disparaissent, une case bonus apparaît" },
  tide:   { n: "Marée", d: "Régulièrement, la marée ralentit les insectes au sol mais réduit la portée" },
  cavein: { n: "Éboulements", d: "Des éboulements créent et bouchent des tunnels" }
};

/* ---- Mode « Défi du marais » : modificateurs cumulables ---- */
const MODS = [
  { id: "fast",   n: "Insectes rapides", d: "+25 % de vitesse", heat: 2 },
  { id: "tough",  n: "Insectes coriaces", d: "+50 % de vie", heat: 3 },
  { id: "armor",  n: "Carapaces", d: "+2 de blindage pour tous", heat: 2 },
  { id: "poor",   n: "Rosée rare", d: "Départ −40 %, butin −25 %", heat: 2 },
  { id: "fragile",n: "Nid fragile", d: "Seulement 10 têtards", heat: 3 },
  { id: "fog",    n: "Brouillard", d: "Portée −15 %", heat: 2 },
  { id: "noPath", n: "Sans voies", d: "Pas d'améliorations de voie A/B", heat: 3 },
  { id: "noRain", n: "Sans Rainette", d: "La Rainette est interdite", heat: 1 },
  { id: "noPow",  n: "Sans pouvoirs", d: "Pas de pouvoirs actifs", heat: 1 },
  { id: "noHero", n: "Sans Léo", d: "Le héros reste au village", heat: 1 }
];

/* ---- Talents : 1 point toutes les 3 étoiles, 3 rangs par talent ---- */
const TALENTS = [
  { id: "rainette", n: "Langue vive", d: "Rainette : attaque +5 % plus vite", ic: "rainette" },
  { id: "verre", n: "Bave épaisse", d: "Grenouille de verre : ralentit +6 %", ic: "verre" },
  { id: "dendrobate", n: "Venin concentré", d: "Dendrobate : poison +7 %", ic: "dendrobate" },
  { id: "volante", n: "Ailes légères", d: "Grenouille volante : portée +5 %", ic: "volante" },
  { id: "tresor", n: "Flair du trésor", d: "Grenouille trésor : revenu et chance +10 %", ic: "tresor" },
  { id: "ouaouaron", n: "Gros appétit", d: "Ouaouaron : dégâts +7 %", ic: "ouaouaron" },
  { id: "buffle", n: "Coup de reins", d: "Crapaud-buffle : dégâts +7 %", ic: "buffle" },
  { id: "pelobate", n: "Griffes de fouisseur", d: "Pélobate : dégâts +7 %", ic: "pelobate" },
  { id: "dew", n: "Rosée du matin", d: "+15 rosée au départ", ic: "💧" },
  { id: "hero", n: "Entraînement", d: "Léo gagne +20 % d'expérience", ic: "leo" },
  { id: "pow", n: "Esprit du marais", d: "Pouvoirs : recharge −8 %", ic: "✨" },
  { id: "sell", n: "Bon commerce", d: "Revente +5 % (70 % → 85 %)", ic: "🪙" }
];
const TALENT_MAX = 3;

/* ---- Tenues de Léo : débloquées par des exploits ---- */
const LEO_OUTFITS = [
  { id: "scarf", n: "Bandeau de héros", d: "La tenue de départ" },
  { id: "cape", n: "Cape de héros", d: "Fais monter Léo au niveau 10 dans une partie", stat: "heroMax", goal: 10 },
  { id: "helmet", n: "Casque de scarabée", d: "Léo mange 1 000 insectes en tout", stat: "heroKills", goal: 1000 },
  { id: "goggles", n: "Lunettes de plongée", d: "Gagne 10 niveaux en mode difficile", stat: "hardWins", goal: 10 },
  { id: "lily", n: "Couronne de nénuphar", d: "Gagne un Défi du marais à 10 🔥 ou plus", stat: "maxHeat", goal: 10 },
  { id: "laurel", n: "Lauriers de saison", d: "Finis dans le top 10 d'une saison (classement de la semaine)", stat: "seasonTop", goal: 1 },
  { id: "lantern", n: "Lanterne des lucioles", d: "Atteins la vague 20 pendant un week-end « Nuit des lucioles »", stat: "eventTop", goal: 1 }
];

/* ---- Saison (classement de la semaine) et événement du week-end ---- */
const SEASON_RULE = { k: "season", n: "Saison de la semaine", d: "Le même niveau pour tout le monde pendant 7 jours : tiens le plus de vagues possible." };
const EVENT_RULE = { k: "lucioles", n: "Nuit des lucioles", d: "Il fait nuit, les lucioles sont partout : portée réduite mais insectes plus généreux en rosée." };
