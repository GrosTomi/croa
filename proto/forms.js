/* ============ Planche 2 : formes radicalement différentes selon la voie ============ */
"use strict";
const { sball, sell, circ, ell, light, dark, hash } = RND, TAU = Math.PI * 2;
const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const ln = (c, pts, col, w, cap = "round") => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const glow = (c, x, y, r, rgb, a) => { if (r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const ring = (c, x, y, rx, ry, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); c.stroke(); };
const star = (c, x, y, r, col) => { c.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); };
const leaf = (c, x, y, l, w, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -w, l, 0); c.quadraticCurveTo(l * .5, w, 0, 0); c.fill(); c.restore(); };
const drop = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r * 1.1, y - r * .2, x, y + r); c.quadraticCurveTo(x - r * 1.1, y - r * .2, x, y - r * 1.6); c.fill(); };
const zig = (c, x1, y1, x2, y2, n, amp, col, w, seed) => { const pts = []; for (let i = 0; i <= n; i++){ const k = i / n, o = i && i < n ? (hash(i, seed) - .5) * amp : 0; pts.push([x1 + (x2 - x1) * k - (y2 - y1) / Math.hypot(x2 - x1, y2 - y1 || 1) * o, y1 + (y2 - y1) * k + (x2 - x1) / Math.hypot(x2 - x1, y2 - y1 || 1) * o]); } ln(c, pts, col, w); };
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const mix = (a, b, k) => { const P = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = P(a), B = P(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

/* grenouille assise (moteur du jeu) avec couleurs remplacées */
function sit(c, t, x, y, s, col, o = {}){ const F = FROGS[t], keep = [F.col, F.dark, F.belly]; if (col){ F.col = col[0]; F.dark = col[1]; F.belly = col[2]; } RND.frog(c, t, x, y, s, { lvl: null, face: 1, ...o }); [F.col, F.dark, F.belly] = keep; }
/* grenouille debout, dessinée à part : silhouette complètement différente */
function stand(c, x, y, s, o){
  const col = o.col, dk = o.dk, belly = o.belly, tm = o.time || 0;
  c.save(); c.translate(x, y); if (o.lean) c.rotate(o.lean);
  ell(c, 0, s * .5, s * .32, s * .07, "rgba(0,0,0,.18)");
  for (const k of [-1, 1]){ const sp = o.legSpread || .14, lift = k > 0 ? (o.stepR || 0) : (o.stepL || 0);
    ln(c, [[k * s * .1, s * .2], [k * s * (sp + .06), s * (.36 - lift)], [k * s * sp, s * (.48 - lift)]], dk, s * .12); sell(c, k * s * (sp + .05), s * (.49 - lift), s * .09, s * .035, dark(dk, .1), 0, false); }
  const bg = c.createRadialGradient(-s * .1, -s * .05, s * .03, 0, s * .08, s * .36); bg.addColorStop(0, light(col, .35)); bg.addColorStop(1, dark(col, .2));
  c.fillStyle = bg; c.beginPath(); c.ellipse(0, s * .08, s * (o.bw || .26), s * (o.bh || .3), 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(43,33,64,.3)"; c.lineWidth = Math.max(1, s * .02); c.stroke();
  c.fillStyle = belly; c.beginPath(); c.ellipse(0, s * .12, s * (o.bw || .26) * .62, s * (o.bh || .3) * .7, 0, 0, TAU); c.fill();
  if (o.suit) o.suit(c, s);
  for (const k of [-1, 1]){ const a = k > 0 ? (o.armR ?? .6) : (o.armL ?? .6), sx = k * s * .22, sy = -s * .05, ex = sx + k * Math.cos(a) * s * .26, ey = sy + Math.sin(a) * s * .26;
    ln(c, [[sx, sy], [ex, ey]], dk, s * .09); circ(c, ex, ey, s * .055, light(dk, .15)); }
  // tête
  const hy = -s * .27; c.fillStyle = col; c.beginPath(); c.ellipse(0, hy, s * .3, s * .17, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(43,33,64,.3)"; c.stroke();
  if (o.head) o.head(c, s, hy);
  if (!o.noEyes) for (const k of [-1, 1]){ const ex = k * s * .15, ey = hy - s * .13; sball(c, ex, ey, s * .1, col); circ(c, ex, ey - s * .005, s * .075, "#fff"); circ(c, ex + s * .02, ey + s * .005, s * .045, o.iris || "#2B2140"); circ(c, ex + s * .035, ey - s * .015, s * .015, "#fff"); }
  if (o.brows) for (const k of [-1, 1]) ln(c, [[k * s * .23, hy - s * .25], [k * s * .07, hy - s * .2]], "#2B2140", s * .035);
  ln(c, [[-s * .1, hy + s * .05], [0, hy + s * .085], [s * .1, hy + s * .05]], "#2B2140", s * .022);
  if (o.top) o.top(c, s, hy);
  c.restore();
}
function mkBug(t){ return { B: BUGS[t], t, dx: -1, dy: 0, ph: 1.3, hp: 1, max: 1, armor: 0, poison: null, slow: 0, frz: 0, stun: 0, fly: !!BUGS[t].fly, camo: false, under: false }; }
/* insecte de démonstration qui arrive par la droite ; retourne sa position */
function dummy(c, p, type, y, hitAt, opts = {}){
  if (typeof NOBUG !== "undefined" && NOBUG) return { x: 240, y, dead: false };
  const e = mkBug(type), x = 240 - ease(p / hitAt) * (opts.dist || 75), dead = p > hitAt + .08;
  if (opts.frozen && p > hitAt){ e.frz = 1; }
  if (dead && !opts.keep){ const k = seg(p, hitAt + .08, hitAt + .35); for (let i = 0; i < 6; i++){ c.globalAlpha = 1 - k; star(c, x + Math.cos(i) * k * 30, y - 10 + Math.sin(i) * k * 30 - k * 10, 5, "#FFE14D"); } c.globalAlpha = 1; return { x, y, dead }; }
  c.save(); if (opts.pull && p > hitAt) c.translate(-ease(seg(p, hitAt, hitAt + .2)) * opts.pull, 0); RND.bug(c, e, x, y, 70, p * 9); c.restore(); return { x, y, dead };
}

const FORMS = {
  rainette: {
    A: { n: "L'Éclair", size: "Fine et élancée", tenue: "Combinaison jaune et noire à éclairs, lunettes de vitesse", anim: "Tient debout, trépigne, laisse des images fantômes derrière elle", atk: "Langue-éclair en zigzag ultra rapide qui touche 2 insectes",
      draw(c, tier, p, t){ const s = tier > 1 ? 118 : 100, x = 95, y = 150, jit = Math.sin(t * 40) * 1.5;
        for (let i = 3; i >= 1; i--){ c.globalAlpha = .12 * (4 - i); stand(c, x - i * 9, y, s, { col: "#FFE14D", dk: "#C99A12", belly: "#FFF6C8", time: t, armL: 2.6, armR: .2, noEyes: true }); } c.globalAlpha = 1;
        stand(c, x + jit, y, s, { col: "#FFD23F", dk: "#2B2140", belly: "#FFF3B0", time: t, lean: .12, armL: 2.5, armR: -.2, stepR: Math.abs(Math.sin(t * 20)) * .06, stepL: Math.abs(Math.cos(t * 20)) * .06, brows: true,
          suit: (c, s) => { poly(c, [[-s * .05, -s * .2], [s * .08, -s * .02], [-s * .02, 0], [s * .1, s * .3], [-s * .1, s * .05], [s * .0, s * .03]], "#2B2140"); },
          head: (c, s, hy) => { c.fillStyle = "#2B2140"; c.fillRect(-s * .3, hy - s * .19, s * .6, s * .05); },
          top: (c, s, hy) => { for (const k of [-1, 1]){ circ(c, k * s * .15, hy - s * .13, s * .11, "rgba(60,200,255,.35)"); ring(c, k * s * .15, hy - s * .13, s * .11, s * .11, "#2B2140", s * .025); } if (tier > 1) for (let i = 0; i < 4; i++) poly(c, [[-s * .12 + i * s * .08, hy - s * .2], [-s * .06 + i * s * .08, hy - s * .38 - (i % 2) * s * .06], [-s * .02 + i * s * .08, hy - s * .2]], "#FFE14D"); } });
        if (tier > 1) glow(c, x, y, 90, "255,230,80", .25 + .1 * Math.sin(t * 10));
        const b1 = dummy(c, p, "fourmi", 175, .5), b2 = tier > 1 ? dummy(c, (p + .05) % 1, "mouche", 120, .5) : null;
        if (p > .42 && p < .52){ zig(c, x + 25, y - 25, b1.x, b1.y, 6, 18, "#FFE14D", 4, Math.floor(t * 30)); zig(c, x + 25, y - 25, b1.x, b1.y, 6, 10, "#fff", 1.5, Math.floor(t * 30) + 3); if (b2) zig(c, x + 25, y - 25, b2.x, b2.y, 6, 18, "#FFE14D", 4, Math.floor(t * 30) + 7); } } },
    B: { n: "Le Tireur", size: "Basse et large, tapie", tenue: "Cape de camouflage en feuilles qui couvre tout le corps, gros œil-viseur rouge", anim: "Immobile, respire lentement, le laser rouge balaie le chemin", atk: "Coup de langue unique de très loin, énormes dégâts, marque les camouflés",
      draw(c, tier, p, t){ const s = tier > 1 ? 120 : 104, x = 80, y = 168;
        sit(c, "rainette", x, y, s, ["#2F7A3A", "#1E4A26", "#C8E0B8"]);
        for (let i = 0; i < (tier > 1 ? 22 : 12); i++){ const a = Math.PI * (1.02 + i / (tier > 1 ? 22 : 12) * .96), r = s * (.36 + hash(i, 2) * .05); leaf(c, x + Math.cos(a) * r * .9, y + s * .1 + Math.sin(a) * r * .75 + Math.sin(t * 1.5 + i) * 1.2, s * .3, s * .09, a + Math.PI * .5 + (hash(i, 3) - .5), ["#3E8A3A", "#5FAE4A", "#2F6E30"][i % 3]); }
        circ(c, x + s * .16, y - s * .23, s * .13, "#1E1A2E"); circ(c, x + s * .16, y - s * .23, s * .1, "#FF2E4D"); circ(c, x + s * .16, y - s * .23, s * .04, "#14101F"); circ(c, x + s * .19, y - s * .26, s * .025, "#fff");
        ln(c, [[x + s * .29, y - s * .23], [x + s * .45, y - s * .23]], "#1E1A2E", s * .07, "butt");
        const b = dummy(c, p, "phasme", 172, .62, { dist: 40 }); const sweep = p < .6 ? Math.sin(t * 2) * 25 : 0;
        if (p < .62 && !(typeof NOBUG !== "undefined" && NOBUG)){ c.globalAlpha = .6; ln(c, [[x + s * .45, y - s * .23], [b.x, b.y + sweep * .3]], "#FF2E4D", 1.5); c.globalAlpha = 1; circ(c, b.x, b.y + sweep * .3, 3, "#FF2E4D"); }
        if (p > .6 && p < .7){ ln(c, [[x + s * .45, y - s * .23], [b.x, b.y]], "#FF6F95", 7); circ(c, b.x, b.y, 10, "#FF8FB0"); } } }
  },
  verre: {
    A: { n: "Reine des glaces", size: "Grande, cristalline", tenue: "Corps en cristal translucide à facettes, couronne de glace, cape de neige", anim: "Flotte au-dessus du sol, flocons en orbite, reflets qui scintillent", atk: "Rayon de givre qui enferme l'insecte dans un bloc de glace",
      draw(c, tier, p, t){ const s = tier > 1 ? 120 : 104, x = 92, y = 150 + Math.sin(t * 2) * 5;
        glow(c, x, y + 30, 70, "190,230,255", .5); c.globalAlpha = .9;
        poly(c, [[x - s * .42, y + s * .35], [x - s * .2, y - s * .1], [x + s * .2, y - s * .1], [x + s * .42, y + s * .35]], "rgba(230,246,255,.9)"); c.globalAlpha = 1;
        sit(c, "verre", x, y, s, ["#BFE6FF", "#5E9FD0", "#F2FAFF"]);
        c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.2; for (let i = 0; i < 6; i++){ c.beginPath(); c.moveTo(x - s * .25 + i * s * .1, y - s * .05); c.lineTo(x - s * .2 + i * s * .08, y + s * .2); c.stroke(); }
        const n = tier > 1 ? 7 : 5; for (let i = 0; i < n; i++){ const h = (i === (n >> 1) ? .3 : .18 + (i % 2) * .06); poly(c, [[x - s * .22 + i * s * .44 / (n - 1) - s * .04, y - s * .32], [x - s * .22 + i * s * .44 / (n - 1), y - s * (.32 + h)], [x - s * .22 + i * s * .44 / (n - 1) + s * .04, y - s * .32]], i % 2 ? "#E8F6FF" : "#A8D8F5"); }
        for (let i = 0; i < (tier > 1 ? 6 : 3); i++){ const a = t * 1.3 + i * TAU / 6, fx = x + Math.cos(a) * s * .55, fy = y - s * .05 + Math.sin(a) * s * .3; for (let k = 0; k < 3; k++) ln(c, [[fx - Math.cos(k) * 5, fy - Math.sin(k) * 5], [fx + Math.cos(k) * 5, fy + Math.sin(k) * 5]], "#fff", 1.5); }
        const b = dummy(c, p, "scarabee", 175, .5, { keep: true, frozen: true });
        if (p > .42 && p < .55){ c.globalAlpha = .8; ln(c, [[x + s * .2, y - s * .05], [b.x, b.y]], "#BFE6FF", 9); ln(c, [[x + s * .2, y - s * .05], [b.x, b.y]], "#fff", 3); c.globalAlpha = 1; }
        if (p > .5){ c.globalAlpha = .65; poly(c, [[b.x - 22, b.y + 14], [b.x - 18, b.y - 20], [b.x + 4, b.y - 26], [b.x + 22, b.y - 12], [b.x + 20, b.y + 16]], "#BFE6FF"); c.globalAlpha = 1; ln(c, [[b.x - 10, b.y - 16], [b.x + 4, b.y - 4]], "#fff", 2); } } },
    B: { n: "La Chimiste", size: "Ronde et molle, gélatineuse", tenue: "Corps de gelée verte, lunettes de labo, sac à dos à fioles bouillonnantes", anim: "Tremblote comme une gelée, bulles qui montent dans les fioles", atk: "Lance une fiole d'acide qui éclabousse et fait fondre le blindage",
      draw(c, tier, p, t){ const s = tier > 1 ? 122 : 106, x = 88, y = 165, wob = Math.sin(t * 6) * .05;
        for (let i = 0; i < (tier > 1 ? 3 : 2); i++){ const fx = x - s * .3 + i * s * .12, fy = y - s * .25; c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(fx - 6, fy - 20, 12, 26); c.fillStyle = "#C6F23A"; c.fillRect(fx - 5, fy - 8 + Math.sin(t * 3 + i) * 2, 10, 13); circ(c, fx, fy - 12 - ((t * 20 + i * 7) % 10), 2, "#E8FF8A"); c.fillStyle = "#8A5A2B"; c.fillRect(fx - 4, fy - 24, 8, 5); }
        c.save(); c.translate(x, y); c.scale(1 + wob, 1 - wob); sit(c, "verre", 0, 0, s, ["#B8E04A", "#6E9A1A", "#EAFFB0"]); c.restore();
        for (const k of [-1, 1]){ circ(c, x + k * s * .17, y - s * .23, s * .12, "rgba(255,255,255,.25)"); ring(c, x + k * s * .17, y - s * .23, s * .12, s * .12, "#3B3B4A", 3); } ln(c, [[x - s * .29, y - s * .23], [x - s * .4, y - s * .2]], "#3B3B4A", 3);
        for (let i = 0; i < 3; i++) drop(c, x - s * .2 + i * s * .2, y + s * .3 + ((t + i * .4) % 1) * 8, 4, "#C6F23A");
        const b = dummy(c, p, "scarabee", 175, .62, { keep: p < .8 }); const k = seg(p, .3, .62);
        if (p > .3 && p < .62){ const fx = x + s * .2 + (b.x - x - s * .2) * k, fy = y - s * .3 - Math.sin(k * Math.PI) * 70 + (b.y - y + s * .3) * k; c.save(); c.translate(fx, fy); c.rotate(k * 10); c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(-5, -10, 10, 18); c.fillStyle = "#C6F23A"; c.fillRect(-4, -3, 8, 10); c.restore(); }
        if (p > .62 && p < .95){ const q = seg(p, .62, .95); for (let i = 0; i < 8; i++) circ(c, b.x + Math.cos(i) * q * 35, b.y - 5 + Math.sin(i) * q * 18 + q * q * 20, 5 * (1 - q), "#C6F23A"); c.globalAlpha = 1 - q; c.fillStyle = "#fff"; c.font = "bold 14px Fredoka"; c.fillText("−🛡", b.x - 10, b.y - 30); c.globalAlpha = 1; } } }
  },
  dendrobate: {
    A: { n: "Le Marais toxique", size: "À moitié immergée dans une grande mare violette", tenue: "Capuche de vase, la mare toxique fait partie d'elle", anim: "Flotte et dérive dans sa mare qui bouillonne", atk: "Crache des bombes de vase en cloche qui laissent des flaques",
      draw(c, tier, p, t){ const s = tier > 1 ? 118 : 104, x = 88, y = 162 + Math.sin(t * 1.8) * 3, pr = tier > 1 ? 80 : 62;
        glow(c, x, 190, pr + 25, "150,80,240", .35); c.fillStyle = "#6E3FC0"; c.beginPath(); c.ellipse(x, 190, pr, pr * .3, 0, 0, TAU); c.fill(); c.fillStyle = "#8E5FE0"; c.beginPath(); c.ellipse(x, 188, pr * .9, pr * .24, 0, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.rect(0, 0, 260, 188); c.clip(); sit(c, "dendrobate", x, y, s, ["#7A3FD6", "#3A1A6E", "#C9A8FF"]); c.restore();
        c.fillStyle = "#4A2A8A"; c.beginPath(); c.arc(x, y - s * .22, s * .3, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(x + s * .32, y - s * .1); c.quadraticCurveTo(x, y - s * .2, x - s * .32, y - s * .1); c.closePath(); c.fill();
        for (let i = 0; i < 6; i++){ const q = (t * .8 + i / 6) % 1; c.globalAlpha = 1 - q; circ(c, x + (hash(i, 2) - .5) * pr * 1.6, 188 - q * 14, 3 + q * 4, "#C9A8FF"); c.globalAlpha = 1; }
        const b = dummy(c, p, "fourmi", 178, .62); const k = seg(p, .3, .62);
        if (p > .3 && p < .62){ const bx = x + 20 + (b.x - x - 20) * k, by = y - 30 - Math.sin(k * Math.PI) * 80 + (b.y - y + 30) * k; circ(c, bx, by, 9, "#8E5FE0"); circ(c, bx - 3, by - 3, 3, "#E8D0FF"); }
        if (p > .62){ const q = seg(p, .62, .8); c.fillStyle = "rgba(142,95,224,.6)"; c.beginPath(); c.ellipse(b.x, 186, 30 * q, 9 * q, 0, 0, TAU); c.fill(); } } },
    B: { n: "Le Champignon", size: "Petit corps, chapeau de champignon géant", tenue: "Énorme chapeau de champignon rose à pois, pores qui fument", anim: "Le chapeau gonfle et souffle des nuages de spores", atk: "Explosion de spores qui saute d'insecte en insecte",
      draw(c, tier, p, t){ const s = tier > 1 ? 112 : 100, x = 92, y = 170, puff = 1 + Math.max(0, Math.sin(t * 2.5)) * .06;
        sit(c, "dendrobate", x, y, s, ["#FF6FC2", "#9A1A6E", "#FFE1F2"]);
        const cw = s * (tier > 1 ? .62 : .48) * puff; c.fillStyle = "#FFF0F8"; c.fillRect(x - s * .08, y - s * .42, s * .16, s * .14);
        c.fillStyle = "#E83FAE"; c.beginPath(); c.ellipse(x, y - s * .42, cw, cw * .62, 0, Math.PI, 0); c.fill(); c.fillStyle = "#C42F8E"; c.fillRect(x - cw, y - s * .43, cw * 2, s * .05);
        for (let i = 0; i < 7; i++){ const a = Math.PI * (1.12 + i * .12); circ(c, x + Math.cos(a) * cw * .7, y - s * .42 + Math.sin(a) * cw * .45, s * (.035 + (i % 3) * .012), "#FFF"); }
        for (let i = 0; i < 10; i++){ const q = (t * .5 + i / 10) % 1; c.globalAlpha = (1 - q) * .8; circ(c, x + (hash(i, 7) - .5) * cw * 2, y - s * .5 - q * 50, 2 + q * 5, "#FFB3E0"); c.globalAlpha = 1; }
        const b1 = dummy(c, p, "fourmi", 178, .5), b2 = dummy(c, Math.max(0, p - .03), "fourmi", 150, .53), b3 = tier > 1 ? dummy(c, Math.max(0, p - .06), "mouche", 120, .56) : null;
        if (p > .42 && p < .7){ const q = seg(p, .42, .5); c.globalAlpha = .8; circ(c, b1.x, b1.y, 22 * q, "rgba(255,111,194,.55)"); if (p > .5) ln(c, [[b1.x, b1.y], [b2.x, b2.y]], "#FF6FC2", 3); if (b3 && p > .53) ln(c, [[b2.x, b2.y], [b3.x, b3.y]], "#FF6FC2", 3); c.globalAlpha = 1; } } }
  },
  volante: {
    A: { n: "Le Commandant", size: "Debout, taille normale, entouré de son escadrille", tenue: "Blouson d'aviateur, casque de pilote, écharpe, galons dorés", anim: "Fait le salut militaire, l'escadrille tourne autour en formation", atk: "Les planeuses piquent en formation sur les volants",
      draw(c, tier, p, t){ const s = tier > 1 ? 112 : 100, x = 90, y = 152, sal = Math.sin(t * 1.5) > .3;
        stand(c, x, y, s, { col: "#FF9A3D", dk: "#C4561A", belly: "#FFE3C4", time: t, armR: sal ? -2.2 : .7, armL: .9, brows: true,
          suit: (c, s) => { c.fillStyle = "#6B4A2A"; c.beginPath(); c.ellipse(0, s * .1, s * .27, s * .3, 0, 0, TAU); c.fill(); c.fillStyle = "#D9C2A0"; c.fillRect(-s * .04, -s * .2, s * .08, s * .5); for (const k of [-1, 1]){ c.fillStyle = "#FFD23F"; c.fillRect(k * s * .2 - s * .04, -s * .14, s * .08, s * .03); } },
          top: (c, s, hy) => { c.fillStyle = "#5A3A1E"; c.beginPath(); c.ellipse(0, hy - s * .08, s * .3, s * .17, 0, Math.PI, 0); c.fill(); for (const k of [-1, 1]){ circ(c, k * s * .13, hy - s * .2, s * .06, "#8A5A2B"); circ(c, k * s * .13, hy - s * .2, s * .045, "rgba(160,220,255,.9)"); }
            ln(c, [[s * .2, hy + s * .1], [s * .45, hy + s * .2 + Math.sin(t * 8) * s * .04]], "#fff", s * .06); } });
        const n = tier > 1 ? 4 : 2, dive = p > .35 && p < .6; for (let i = 0; i < n; i++){ const a = t * 2 + i * TAU / n; let gx = x + Math.cos(a) * 60, gy = 110 + Math.sin(a) * 25;
          if (dive && i === 0){ const q = seg(p, .35, .55); gx = gx + (205 - gx) * q; gy = gy + (115 - gy) * q; } RND.frog(c, "volante", gx, gy, 34, { time: t, face: 1 }); }
        dummy(c, p, "mouche", 115, .55, { dist: 40 }); if (tier > 1){ ln(c, [[x - 40, 100], [x - 40, 60]], "#5A3A1E", 2); poly(c, [[x - 40, 60], [x - 18, 66], [x - 40, 72]], "#FFD84D"); } } },
    B: { n: "Le Faucon", size: "Très grande envergure, vole en permanence", tenue: "Ailes de plumes rouges et dorées, masque de rapace, crête", anim: "Plane haut au-dessus de sa case, battements d'ailes lents", atk: "Piqué foudroyant sur les chefs volants (énormes dégâts)",
      draw(c, tier, p, t){ const s = tier > 1 ? 104 : 94, dv = seg(p, .4, .52) - seg(p, .6, .8), x = 90 + dv * 90, y = 112 - Math.sin(t * 2) * 4 + dv * 0;
        ell(c, 90, 200, 36, 8, "rgba(0,0,0,.15)"); const flap = Math.sin(t * 4) * .25, span = tier > 1 ? 1.25 : 1;
        for (const k of [-1, 1]) for (let i = 0; i < 7; i++){ c.save(); c.translate(x, y); c.scale(k, 1); leaf(c, s * .1, -s * .05, s * (.55 - i * .04) * span, s * .1, -1.1 + i * .3 + flap, i % 2 ? "#FFB347" : "#E8453D"); c.restore(); }
        sit(c, "volante", x, y, s * .8, ["#E8453D", "#8A1E1A", "#FFD9C8"]);
        poly(c, [[x - s * .26, y - s * .24], [x, y - s * .2], [x + s * .26, y - s * .24], [x + s * .2, y - s * .12], [x - s * .2, y - s * .12]], "rgba(43,33,64,.75)");
        for (let i = 0; i < 5; i++) poly(c, [[x - s * .08 + i * s * .04, y - s * .26], [x - s * .14 + i * s * .04, y - s * (.4 + (i % 2) * .05)], [x - s * .04 + i * s * .04, y - s * .26]], i % 2 ? "#FFD84D" : "#E8453D");
        poly(c, [[x - 6, y - s * .1], [x + 6, y - s * .1], [x, y - s * .02]], "#FFC21A");
        const b = dummy(c, p, "frelon", 120, .52, { dist: 12 }); if (p > .5 && p < .56){ circ(c, b.x, b.y, 26, "rgba(255,200,80,.6)"); } } }
  },
  tresor: {
    A: { n: "La Fontaine", size: "Assise dans une grande vasque", tenue: "Coquillage-vasque, couronne de nénuphar, jets d'eau sur la tête", anim: "L'eau jaillit en arc continu, gouttes qui retombent", atk: "Pluie de rosée : chaque vague, des gouttes s'envolent vers ton compteur",
      draw(c, tier, p, t){ const s = tier > 1 ? 112 : 100, x = 110, y = 160;
        c.fillStyle = "#F2D9C8"; c.beginPath(); c.ellipse(x, 192, s * .55, s * .16, 0, 0, Math.PI); c.fill(); c.fillStyle = "#E8C3A8"; for (let i = -3; i <= 3; i++){ c.beginPath(); c.ellipse(x + i * s * .14, 192, s * .08, s * .15, 0, 0, Math.PI); c.fill(); }
        c.fillStyle = "#7FD3F0"; c.beginPath(); c.ellipse(x, 190, s * .52, s * .1, 0, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.rect(0, 0, 260, 190); c.clip(); sit(c, "tresor", x, y, s, ["#FFE36B", "#C99A12", "#E8F8FF"]); c.restore();
        for (let i = 0; i < 5; i++) leaf(c, x - s * .16 + i * s * .08, y - s * .33, s * .1, s * .04, -1.6 + (i - 2) * .3, "#4FA85A");
        const jets = tier > 1 ? 5 : 3; for (let j = 0; j < jets; j++) for (let i = 0; i < 9; i++){ const q = ((t * .8 + i / 9) % 1), a = (j - (jets - 1) / 2) * .5; drop(c, x + Math.sin(a) * q * 80, y - s * .4 - Math.sin(q * Math.PI) * 50 + q * 50, 3.5, `rgba(111,211,255,${1 - q * .5})`); }
        if (!(typeof NOBUG !== "undefined" && NOBUG)) for (let i = 0; i < 4; i++){ const q = (p * 1.5 + i * .25) % 1; c.globalAlpha = 1 - q; drop(c, 200 + i * 10, 150 - q * 100, 6, "#6FD3FF"); c.fillStyle = "#2B6F9E"; c.font = "bold 13px Fredoka"; c.fillText("+5", 210 + i * 10, 150 - q * 100); c.globalAlpha = 1; } } },
    B: { n: "Le Roi chanceux", size: "Gros et rond, plus grand que les autres", tenue: "Couronne d'or, cape rouge en hermine, sceptre trèfle à 4 feuilles", anim: "Se dandine fièrement, paillettes dorées autour", atk: "Les insectes mangés autour de lui explosent en pièces d'or",
      draw(c, tier, p, t){ const s = tier > 1 ? 130 : 112, x = 90, y = 160, sw = Math.sin(t * 2) * .05;
        c.save(); c.translate(x, y); c.rotate(sw); c.fillStyle = "#C42F52"; c.beginPath(); c.moveTo(-s * .3, -s * .1); c.quadraticCurveTo(-s * .5, s * .2, -s * .45, s * .34); c.lineTo(s * .45, s * .34); c.quadraticCurveTo(s * .5, s * .2, s * .3, -s * .1); c.closePath(); c.fill();
        c.fillStyle = "#FFF"; c.fillRect(-s * .46, s * .3, s * .92, s * .06); for (let i = 0; i < 8; i++) circ(c, -s * .4 + i * s * .115, s * .33, 2, "#2B2140");
        sit(c, "tresor", 0, 0, s, ["#FFD23F", "#C99A12", "#FFF6CF"]);
        poly(c, [[-s * .2, -s * .32], [-s * .2, -s * .46], [-s * .1, -s * .38], [0, -s * .5], [s * .1, -s * .38], [s * .2, -s * .46], [s * .2, -s * .32]], "#FFC21A"); circ(c, 0, -s * .4, s * .03, "#E8413C");
        ln(c, [[s * .28, s * .2], [s * .38, -s * .25]], "#C99A12", s * .03); for (let i = 0; i < 4; i++){ const a = i * Math.PI / 2 + .78; circ(c, s * .38 + Math.cos(a) * s * .04, -s * .3 + Math.sin(a) * s * .04, s * .04, "#3FAE4A"); } c.restore();
        for (let i = 0; i < 8; i++){ const a = t + i * .8; c.globalAlpha = .5 + .5 * Math.sin(t * 4 + i); star(c, x + Math.cos(a) * 75, y - 10 + Math.sin(a) * 45, 4, "#FFF27A"); c.globalAlpha = 1; }
        const b = dummy(c, p, "fourmi", 178, .5); if (p > .55){ const q = seg(p, .55, .9); for (let i = 0; i < (tier > 1 ? 8 : 5); i++){ c.globalAlpha = 1 - q; circ(c, b.x + Math.cos(i * .8) * q * 40, b.y - Math.sin(i * .8) * q * 50 + q * q * 30, 6, "#FFD23F"); circ(c, b.x + Math.cos(i * .8) * q * 40, b.y - Math.sin(i * .8) * q * 50 + q * q * 30, 3.5, "#FFE77A"); c.globalAlpha = 1; } } } }
  },
  ouaouaron: {
    A: { n: "Le Gouffre", size: "Énorme, la plus grosse grenouille du jeu", tenue: "Toque et tablier de chef, serviette autour du cou", anim: "Ventre qui ballotte, mâche en permanence", atk: "Aspire 2 insectes d'un coup dans un tourbillon",
      draw(c, tier, p, t){ const s = tier > 1 ? 150 : 128, x = 92, y = 158, jig = Math.sin(t * 5) * .03;
        c.save(); c.translate(x, y); c.scale(1.12 + jig, 1 - jig); sit(c, "ouaouaron", 0, 0, s, ["#9AAE44", "#66722A", "#F6F2C8"], { anim: p > .45 && p < .65 ? .3 : 0 }); c.restore();
        c.fillStyle = "#FFF"; c.beginPath(); c.moveTo(x - s * .16, y + s * .04); c.lineTo(x + s * .16, y + s * .04); c.lineTo(x + s * .12, y + s * .28); c.quadraticCurveTo(x, y + s * .33, x - s * .12, y + s * .28); c.closePath(); c.fill();
        c.fillStyle = "#FFF"; c.fillRect(x - s * .13, y - s * .44, s * .26, s * .1); [-1, 0, 1].forEach(k => circ(c, x + k * s * .1, y - s * .5, s * .09, "#FFF")); c.strokeStyle = "#DDD"; c.strokeRect(x - s * .13, y - s * .36, s * .26, s * .02);
        const b1 = dummy(c, p, "scarabee", 178, .5, { keep: true, pull: 0 }), b2 = tier > 1 ? dummy(c, p, "fourmi", 150, .5, { keep: true }) : null;
        if (p > .4 && p < .62){ for (let i = 0; i < 4; i++){ c.globalAlpha = .5; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x + 45, y, 20 + i * 12 + (t * 60 % 12), -.6, .6); c.stroke(); c.globalAlpha = 1; } } } },
    B: { n: "Le Capitaine", size: "Debout, trapu", tenue: "Tricorne de pirate, bandeau sur l'œil, manteau bleu à boutons dorés", anim: "Tangue comme sur un bateau", atk: "Langue-harpon qui va très loin et ramène l'insecte en arrière",
      draw(c, tier, p, t){ const s = tier > 1 ? 120 : 106, x = 82, y = 150, sw = Math.sin(t * 1.6) * .08;
        stand(c, x, y, s, { col: "#6E9A6A", dk: "#2E5A3E", belly: "#E2EEDA", time: t, lean: sw, armL: 1.2, armR: .1, bw: .3, bh: .3,
          suit: (c, s) => { c.fillStyle = "#1E3A6E"; c.beginPath(); c.moveTo(-s * .3, -s * .1); c.lineTo(s * .3, -s * .1); c.lineTo(s * .34, s * .38); c.lineTo(-s * .34, s * .38); c.closePath(); c.fill(); c.fillStyle = "#E2EEDA"; poly(c, [[-s * .08, -s * .1], [s * .08, -s * .1], [0, s * .3]], "#E2EEDA"); for (let i = 0; i < 3; i++){ circ(c, -s * .14, s * (.02 + i * .1), s * .025, "#FFD23F"); circ(c, s * .14, s * (.02 + i * .1), s * .025, "#FFD23F"); } },
          top: (c, s, hy) => { poly(c, [[-s * .38, hy - s * .18], [0, hy - s * .42], [s * .38, hy - s * .18], [0, hy - s * .24]], "#1E1A2E"); star(c, 0, hy - s * .3, s * .05, "#FFF"); ln(c, [[-s * .3, hy - s * .2], [s * .05, hy - s * .05]], "#1E1A2E", s * .02); circ(c, -s * .15, hy - s * .13, s * .09, "#1E1A2E"); } });
        const b = dummy(c, p, "scarabee", 160, .45, { keep: p < .8, pull: 60, dist: 30 }); const q = p > .38 && p < .7 ? Math.min(1, seg(p, .38, .45)) * (1 - seg(p, .55, .7)) : 0;
        if (q > 0){ const tx = x + 30 + (b.x - x - 30) * q - (p > .45 ? ease(seg(p, .45, .65)) * 60 * 0 : 0); ln(c, [[x + 30, y - 20], [tx, b.y]], "#FF6F95", 6); poly(c, [[tx, b.y - 8], [tx + 14, b.y], [tx, b.y + 8]], "#9AA2AC"); } } }
  },
  buffle: {
    A: { n: "Le Sumo", size: "Énorme, debout, très large", tenue: "Mawashi (ceinture de sumo), chignon, peinture de guerre", anim: "Lève une patte puis l'autre (shiko) avant de frapper", atk: "Écrase le sol : grosse onde de choc qui étourdit tout autour",
      draw(c, tier, p, t){ const s = tier > 1 ? 136 : 118, x = 95, y = 150, lift = Math.max(0, Math.sin(p * TAU * 2)) * .12, stomp = p > .45 && p < .7;
        stand(c, x, y, s, { col: "#C98A4B", dk: "#8A5626", belly: "#F6E1C2", time: t, bw: .36, bh: .32, legSpread: .22, stepL: p < .45 ? lift : 0, stepR: p > .2 && p < .45 ? lift : 0, armL: .4, armR: .4, brows: true,
          suit: (c, s) => { c.fillStyle = "#2B2B55"; c.fillRect(-s * .36, s * .2, s * .72, s * .1); c.fillRect(-s * .06, s * .2, s * .12, s * .2); },
          top: (c, s, hy) => { circ(c, 0, hy - s * .2, s * .07, "#2B2140"); c.fillStyle = "#2B2140"; c.fillRect(-s * .03, hy - s * .3, s * .06, s * .12); for (const k of [-1, 1]) ln(c, [[k * s * .2, hy + s * .02], [k * s * .26, hy + s * .06]], "#E8413C", s * .02); } });
        if (stomp){ const q = seg(p, .45, .7); for (let i = 0; i < (tier > 1 ? 3 : 2); i++) ring(c, x, 200, (40 + i * 25) * (.4 + q), (10 + i * 6) * (.4 + q), `rgba(232,195,138,${1 - q})`, 4); }
        const b = dummy(c, p, "fourmi", 190, .45, { keep: true }); if (p > .5){ for (let i = 0; i < 3; i++){ const a = t * 5 + i * 2.1; star(c, b.x + Math.cos(a) * 12, b.y - 22 + Math.sin(a) * 4, 4, "#FFD84D"); } } } },
    B: { n: "Le Super-crapaud", size: "Musclé, toujours en l'air", tenue: "Cape de héros, masque, emblème étoile sur le torse", anim: "Flotte en pose de super-héros, cape qui claque au vent", atk: "Bond géant jusqu'à la zone choisie, atterrissage qui fait un cratère",
      draw(c, tier, p, t){ const s = tier > 1 ? 120 : 106, j = seg(p, .3, .55), land = p > .55 && p < .8, x = 80 + ease(j) * 110 - ease(seg(p, .8, 1)) * 110, y = 140 - Math.sin(j * Math.PI) * 60 + (p < .3 ? Math.sin(t * 2) * 4 : 0) - (p > .8 ? Math.sin(seg(p, .8, 1) * Math.PI) * 50 : 0);
        ell(c, x, 205, 30, 7, "rgba(0,0,0,.15)");
        c.fillStyle = "#C42F52"; c.beginPath(); c.moveTo(x - 20, y - 30); c.quadraticCurveTo(x - 55 - Math.sin(t * 9) * 6, y + 10, x - 50, y + 50); c.lineTo(x - 10, y + 40); c.closePath(); c.fill();
        stand(c, x, y, s, { col: "#D99A4B", dk: "#9A5E26", belly: "#FFE9CC", time: t, armL: -2.4, armR: .3, legSpread: .1, brows: true,
          suit: (c, s) => { star(c, 0, s * .05, s * .1, "#FFD23F"); },
          head: (c, s, hy) => {}, top: (c, s, hy) => { c.fillStyle = "#1E2A6E"; c.fillRect(-s * .27, hy - s * .17, s * .54, s * .08); } });
        if (land){ const q = seg(p, .55, .8); c.fillStyle = `rgba(110,80,50,${.6 * (1 - q)})`; c.beginPath(); c.ellipse(190, 205, 45 * (.5 + q), 10, 0, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) circ(c, 190 + Math.cos(i) * q * 50, 200 - Math.sin(i * .5 + .3) * q * 30, 4 * (1 - q), "#8A6236"); }
        dummy(c, p, "scarabee", 195, .55, { dist: 20 }); } }
  },
  pelobate: {
    A: { n: "Le Golem", size: "Massif, deux fois plus large", tenue: "Armure de pierre, cristaux violets qui poussent sur le dos, yeux qui brillent", anim: "Lourd et lent, des cailloux tombent de lui", atk: "Coup de poing de pierre qui fissure le sol en zone",
      draw(c, tier, p, t){ const s = tier > 1 ? 132 : 116, x = 92, y = 160, hit = p > .45 && p < .7;
        sit(c, "pelobate", x, y, s, ["#8A7A9A", "#4A3E5A", "#C8C0D2"]);
        for (let i = 0; i < 7; i++) sell(c, x + (hash(i, 3) - .5) * s * .6, y - s * .1 + hash(i, 4) * s * .25, s * (.07 + hash(i, 5) * .05), s * .05, ["#7A6E8A", "#9A8EAA", "#6A5E7A"][i % 3], hash(i, 6), false);
        for (let i = 0; i < (tier > 1 ? 5 : 3); i++) poly(c, [[x - s * .25 + i * s * .12, y - s * .2], [x - s * .2 + i * s * .12, y - s * (.5 + (i % 2) * .12)], [x - s * .15 + i * s * .12, y - s * .2]], i % 2 ? "#C59BFF" : "#A8E6FF");
        for (const k of [-1, 1]){ glow(c, x + k * s * .165, y - s * .21, 14, "255,220,120", .7); }
        const fx = hit ? x + s * .45 : x + s * .25, fy = hit ? y + s * .2 : y + s * .1; sell(c, fx, fy, s * .14, s * .12, "#6A5E7A", 0, false); sell(c, fx - s * .03, fy - s * .03, s * .06, s * .04, "#9A8EAA", 0, false);
        if (hit){ const q = seg(p, .45, .7); for (let i = 0; i < 5; i++) ln(c, [[fx, fy + 15], [fx + Math.cos(i * .7 - 1.4) * 50 * q, fy + 15 + Math.abs(Math.sin(i * .7 - 1.4)) * 8 * q]], "#2B2140", 2); }
        if (p > .7 && p < .95) for (let i = 0; i < 3; i++) circ(c, x - 20 + i * 20, y + 25 + ((t * 40 + i * 10) % 20), 3, "#7A6E8A");
        dummy(c, p, "fourmi", 185, .5); } },
    B: { n: "La Foreuse", size: "Normale, mais à moitié sous terre", tenue: "Casque de mineur avec lampe, foreuse à la place du museau", anim: "La foreuse tourne, des mottes de terre volent", atk: "Plonge sous terre et ressort sous l'insecte",
      draw(c, tier, p, t){ const s = tier > 1 ? 120 : 106, under = p > .3 && p < .6, x = under ? 90 + seg(p, .3, .6) * 100 : (p >= .6 && p < .8 ? 190 : 90), y = 168 + (under ? 50 : p >= .6 && p < .8 ? (1 - seg(p, .6, .66)) * 50 : 0);
        c.fillStyle = "#8A6236"; c.beginPath(); c.ellipse(90, 200, 55, 12, 0, 0, TAU); c.fill(); if (under){ c.fillStyle = "#6B4A2A"; c.beginPath(); c.ellipse(x, 198, 22, 7, 0, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) circ(c, x + (hash(i, Math.floor(t * 10)) - .5) * 30, 190 - hash(i, 2) * 10, 3, "#8A6236"); }
        if (!under){ c.save(); c.beginPath(); c.rect(0, 0, 260, 200); c.clip(); sit(c, "pelobate", x, y, s, ["#B58AD8", "#7A4FA3", "#EEDDF8"]);
          const dx = x + s * .02, dy = y - s * .02; c.fillStyle = "#6B7380"; c.fillRect(dx - s * .1, dy - s * .1, s * .1, s * .2); c.fillStyle = "#B8C0CC"; c.beginPath(); c.moveTo(dx, dy - s * .1); c.lineTo(dx + s * .42, dy); c.lineTo(dx, dy + s * .1); c.closePath(); c.fill(); for (let i = 0; i < 5; i++){ const k = ((t * 6 + i / 5) % 1); ln(c, [[dx + k * s * .42, dy - s * .1 * (1 - k)], [dx + k * s * .42 - s * .04, dy + s * .1 * (1 - k)]], "#5A6270", 2); }
          for (let i = 0; i < 4; i++){ const q = (t * 2 + i / 4) % 1; circ(c, dx + s * .3 + q * 30, dy - 10 - Math.sin(q * Math.PI) * 25, 3.5 * (1 - q), "#8A6236"); }
          c.fillStyle = "#F2C230"; c.beginPath(); c.arc(x, y - s * .31, s * .2, Math.PI, 0); c.fill(); c.fillRect(x - s * .23, y - s * .32, s * .46, s * .035); circ(c, x, y - s * .38, s * .05, "#FFF6B0"); glow(c, x + 30, y - s * .38, 50, "255,246,176", .45); c.restore(); }
        dummy(c, p, "courtiliere", 185, .62); } }
  }
};
