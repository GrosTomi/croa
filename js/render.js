/* ============ Croâ Défense : dessins (grenouilles, insectes, décors) ============ */
"use strict";
const RND = (() => {
  const TAU = Math.PI * 2;
  const hash = (x, y, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); c.fill(); };
  const ell = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); c.fill(); };
  const INK = "#2B2140";

  /* ---------- thèmes ---------- */
  const THEMES = {
    marais:   { bg: "#5DB7A4", bg2: "#4AA593", land: "#92D46C", land2: "#7FC45C", path: "#C9A46E", pathEdge: "#A07D4C", pad: "#55B55A", padEdge: "#3D8F44", water: "#5DB7A4" },
    foret:    { bg: "#2F7A4A", bg2: "#276A3F", land: "#5FAE55", land2: "#4F9C47", path: "#B98B57", pathEdge: "#8A6236", pad: "#7BC86A", padEdge: "#4E9142", water: "#3E9C8E" },
    rizieres: { bg: "#8FD3D9", bg2: "#7CC4CB", land: "#C6E07A", land2: "#B3D066", path: "#D9B77F", pathEdge: "#B08A52", pad: "#E9D79A", padEdge: "#BFA45C", water: "#8FD3D9" },
    grotte:   { bg: "#2B2840", bg2: "#232036", land: "#5A5274", land2: "#4E4766", path: "#8E7A62", pathEdge: "#5F4E3C", pad: "#7B7196", padEdge: "#544B70", water: "#33507A" }
  };

  /* ---------- fond d'un niveau (pré-rendu) ---------- */
  function background(S, L, theme, R){
    const T = THEMES[theme], cv = document.createElement("canvas"); cv.width = Math.round(R.W * R.dpr); cv.height = Math.round(R.H * R.dpr);
    const c = cv.getContext("2d"); c.scale(R.dpr, R.dpr);
    const cs = R.cs, X = x => R.ox + (x + .5) * cs, Y = y => R.oy + (y + .5) * cs;
    // eau / sol tout autour
    const g = c.createLinearGradient(0, 0, 0, R.H); g.addColorStop(0, T.bg); g.addColorStop(1, T.bg2); c.fillStyle = g; c.fillRect(0, 0, R.W, R.H);
    for (let i = 0; i < 70; i++){ const x = hash(i, 1, 3) * R.W, y = hash(i, 2, 3) * R.H; ell(c, x, y, 20 + hash(i, 3) * 30, 6 + hash(i, 4) * 6, theme === "grotte" ? "rgba(255,255,255,.03)" : "rgba(255,255,255,.07)"); }
    // terrain du niveau : bloc arrondi
    const pad = cs * .35; c.fillStyle = T.land; roundRect(c, R.ox - pad, R.oy - pad, cs * 9 + pad * 2, cs * 12 + pad * 2, cs * .6); c.fill();
    c.strokeStyle = "rgba(0,0,0,.08)"; c.lineWidth = 6; c.stroke();
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (hash(x, y, 9) < .5){ c.globalAlpha = .5; ell(c, X(x) + (hash(x, y, 1) - .5) * cs * .6, Y(y) + (hash(x, y, 2) - .5) * cs * .6, cs * .35, cs * .22, T.land2); c.globalAlpha = 1; }
    // touffes d'herbe et petites fleurs
    for (let y = -1; y < 13; y++) for (let x = -1; x < 10; x++){ const cell = S.grid[y] && S.grid[y][x]; if (cell && (cell.path || cell.build)) continue; decorAt(c, theme, X(x), Y(y), cs, x, y, cell); }
    // chemin(s)
    const stroke = (pts, w, col, dash) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => { const px = X(p[0]), py = p[1] < 0 ? 0 : Y(p[1]); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); c.setLineDash([]); };
    const allPaths = L.paths;
    allPaths.forEach(p => stroke(p, cs * .86, T.pathEdge));
    allPaths.forEach(p => stroke(p, cs * .7, T.path));
    allPaths.forEach(p => stroke(p, cs * .14, "rgba(255,255,255,.12)", [cs * .2, cs * .5]));
    // eau qui ralentit, tunnels
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ const cell = S.grid[y][x];
      if (cell.slow && cell.path){ c.globalAlpha = .75; roundRect(c, X(x) - cs * .42, Y(y) - cs * .42, cs * .84, cs * .84, cs * .3); c.fillStyle = theme === "marais" || theme === "foret" ? "#7E6A44" : "#6FB6D8"; c.fill();
        c.globalAlpha = .5; c.strokeStyle = "#fff"; c.lineWidth = 2; for (let k = 0; k < 2; k++){ c.beginPath(); c.arc(X(x) + (k - .5) * cs * .3, Y(y) + (k ? .1 : -.12) * cs, cs * .1, 0, Math.PI); c.stroke(); } c.globalAlpha = 1; }
      if (cell.tun && cell.path){ c.fillStyle = "rgba(20,14,30,.7)"; roundRect(c, X(x) - cs * .47, Y(y) - cs * .47, cs * .94, cs * .94, cs * .2); c.fill();
        c.fillStyle = "rgba(255,255,255,.08)"; for (let k = 0; k < 3; k++) circ(c, X(x) + (hash(x, y, k) - .5) * cs * .6, Y(y) + (hash(y, x, k) - .5) * cs * .6, cs * .06, "rgba(255,255,255,.12)"); } }
    // chemin des volants (canopée)
    if (L.air){ c.globalAlpha = .55; stroke(L.air, 3, "#FFFFFF", [6, 9]); c.globalAlpha = 1;
      const a = L.air[1]; drawWing(c, X(a[0]) + cs * .35, Y(Math.max(0, a[1] - 1)) + cs * .2, cs * .25); }
    // cases constructibles
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ const cell = S.grid[y][x];
      if (cell.block) blocker(c, theme, X(x), Y(y), cs, x, y);
      else if (cell.build) spot(c, theme, X(x), Y(y), cs, cell.bonus, x, y); }
    // entrée(s) et nid
    const ent = new Set(); allPaths.forEach(p => ent.add(p[0][0])); if (L.air) ent.add(L.air[0][0]);
    ent.forEach(x => entrance(c, theme, X(x), Math.max(R.oy - cs * .2, 6), cs));
    nest(c, X(S.nest.x), Y(S.nest.y), cs);
    return cv;
  }
  function roundRect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function decorAt(c, theme, x, y, cs, gx, gy, cell){
    const r = hash(gx, gy, 5);
    if (theme === "marais"){ if (r < .25) reeds(c, x + (hash(gx, gy, 6) - .5) * cs * .5, y, cs); else if (r < .38) flower(c, x, y, cs, ["#FFFFFF", "#FFE066", "#FF9EC7"][Math.floor(hash(gx, gy, 7) * 3)]); }
    else if (theme === "foret"){ if (r < .22) fern(c, x, y, cs); else if (r < .32) flower(c, x, y, cs, "#FF6FA3"); }
    else if (theme === "rizieres"){ if (r < .3) rice(c, x, y, cs); }
    else { if (r < .2) crystal(c, x, y, cs); else if (r < .3) pebble(c, x, y, cs); }
  }
  function reeds(c, x, y, cs){ c.strokeStyle = "#3E8C3A"; c.lineWidth = 2; c.lineCap = "round"; for (let k = -1; k <= 1; k++){ c.beginPath(); c.moveTo(x + k * 4, y + cs * .25); c.quadraticCurveTo(x + k * 6, y - cs * .1, x + k * 3, y - cs * .35); c.stroke(); }
    ell(c, x + 3, y - cs * .3, 2.5, 6, "#8A5A2B"); }
  function flower(c, x, y, cs, col){ for (let p = 0; p < 5; p++) circ(c, x + Math.cos(p * 1.256) * cs * .07, y + Math.sin(p * 1.256) * cs * .07, cs * .055, col); circ(c, x, y, cs * .045, "#F2A33A"); }
  function fern(c, x, y, cs){ c.strokeStyle = "#2E7A3C"; c.lineWidth = 2; for (let k = 0; k < 5; k++){ const a = -Math.PI / 2 + (k - 2) * .45; c.beginPath(); c.moveTo(x, y + cs * .2); c.quadraticCurveTo(x + Math.cos(a) * cs * .2, y + Math.sin(a) * cs * .2, x + Math.cos(a) * cs * .38, y + Math.sin(a) * cs * .32); c.stroke(); } }
  function rice(c, x, y, cs){ c.strokeStyle = "#7FA640"; c.lineWidth = 1.6; for (let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(x + k * 3, y + cs * .2); c.lineTo(x + k * 4, y - cs * .2); c.stroke(); } circ(c, x + 6, y - cs * .2, 2, "#E8C860"); }
  function crystal(c, x, y, cs){ c.fillStyle = "#8FE3FF"; c.globalAlpha = .7; c.beginPath(); c.moveTo(x, y - cs * .3); c.lineTo(x + cs * .1, y); c.lineTo(x, y + cs * .1); c.lineTo(x - cs * .1, y); c.closePath(); c.fill(); c.globalAlpha = 1; }
  function pebble(c, x, y, cs){ ell(c, x, y, cs * .12, cs * .08, "#6E6688"); ell(c, x - 2, y - 2, cs * .05, cs * .03, "#8C84A8"); }
  function drawWing(c, x, y, s){ c.globalAlpha = .7; ell(c, x - s * .4, y, s * .5, s * .28, "#FFFFFF", -.4); ell(c, x + s * .4, y, s * .5, s * .28, "#FFFFFF", .4); c.globalAlpha = 1; }
  function spot(c, theme, x, y, cs, bonus, gx, gy){
    const T = THEMES[theme], r = cs * .4;
    if (theme === "marais" || theme === "rizieres" && false){ // nénuphar
      ell(c, x, y + 2, r, r * .8, "rgba(0,0,0,.12)");
      c.fillStyle = bonus === "dmg" ? "#F2C94C" : T.pad; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, .35 + gx, TAU - .35 + gx); c.closePath(); c.fill();
      c.strokeStyle = bonus === "dmg" ? "#C99A1E" : T.padEdge; c.lineWidth = 1.5; c.stroke();
    } else {
      ell(c, x, y + 3, r * .95, r * .72, "rgba(0,0,0,.14)");
      ell(c, x, y, r * .95, r * .72, bonus === "dmg" ? "#F2C94C" : T.pad); c.strokeStyle = bonus === "dmg" ? "#C99A1E" : T.padEdge; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, r * .95, r * .72, 0, 0, TAU); c.stroke();
    }
    if (bonus === "range"){ c.save(); c.shadowColor = "#9EF0FF"; c.shadowBlur = 12; mushroom(c, x + r * .5, y - r * .2, cs * .2, theme === "rizieres" ? "#BFE8FF" : "#6EE7FF"); c.restore(); }
    if (bonus === "dmg"){ c.fillStyle = "#FFF7C2"; c.font = `bold ${cs * .28}px Fredoka, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("✦", x + r * .45, y - r * .35); }
  }
  function mushroom(c, x, y, s, col){ c.fillStyle = "#F5EFE0"; c.fillRect(x - s * .12, y, s * .24, s * .45); c.fillStyle = col; c.beginPath(); c.arc(x, y + s * .05, s * .38, Math.PI, 0); c.fill(); circ(c, x - s * .12, y - s * .1, s * .06, "#fff"); }
  function blocker(c, theme, x, y, cs, gx, gy){
    if (theme === "marais"){ ell(c, x + 3, y + cs * .2, cs * .38, cs * .14, "rgba(0,0,0,.15)"); ell(c, x, y, cs * .38, cs * .3, "#9AA2AC"); ell(c, x - cs * .1, y - cs * .08, cs * .15, cs * .09, "#C2C8CF"); }
    else if (theme === "foret"){ ell(c, x + 4, y + cs * .25, cs * .4, cs * .15, "rgba(0,0,0,.2)"); c.fillStyle = "#6E4A2E"; c.fillRect(x - cs * .08, y, cs * .16, cs * .3); circ(c, x, y - cs * .1, cs * .4, "#286E37"); circ(c, x - cs * .08, y - cs * .18, cs * .26, "#3A8F4A"); }
    else if (theme === "rizieres"){ // épouvantail
      c.strokeStyle = "#8A5A2B"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + cs * .35); c.lineTo(x, y - cs * .2); c.moveTo(x - cs * .3, y - cs * .05); c.lineTo(x + cs * .3, y - cs * .05); c.stroke();
      circ(c, x, y - cs * .25, cs * .13, "#F2D7A6"); c.fillStyle = "#C9A23A"; c.beginPath(); c.moveTo(x - cs * .22, y - cs * .3); c.lineTo(x + cs * .22, y - cs * .3); c.lineTo(x, y - cs * .48); c.closePath(); c.fill(); }
    else { c.fillStyle = "#6E6688"; c.beginPath(); c.moveTo(x - cs * .3, y + cs * .3); c.lineTo(x - cs * .05, y - cs * .4); c.lineTo(x + cs * .1, y - cs * .1); c.lineTo(x + cs * .3, y + cs * .3); c.closePath(); c.fill(); c.fillStyle = "#8C84A8"; c.beginPath(); c.moveTo(x - cs * .05, y - cs * .4); c.lineTo(x - cs * .12, y + cs * .3); c.lineTo(x - cs * .28, y + cs * .3); c.closePath(); c.fill(); }
  }
  function entrance(c, theme, x, y, cs){ ell(c, x, y + cs * .05, cs * .5, cs * .3, theme === "grotte" ? "#120F1E" : "#3B2A1A"); ell(c, x, y, cs * .42, cs * .22, theme === "grotte" ? "#000" : "#24170C"); }
  function nest(c, x, y, cs){
    ell(c, x + 3, y + cs * .3, cs * .62, cs * .22, "rgba(0,0,0,.18)");
    ell(c, x, y + cs * .08, cs * .6, cs * .4, "#9C6B3A"); c.strokeStyle = "#7A4E26"; c.lineWidth = 2;
    for (let k = 0; k < 9; k++){ const a = k / 9 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * cs * .1, y + cs * .08 + Math.sin(a) * cs * .05, cs * .5, a, a + 1.1); c.stroke(); }
    ell(c, x, y, cs * .42, cs * .24, "#5FB8D6"); ell(c, x - cs * .12, y - cs * .06, cs * .1, cs * .04, "rgba(255,255,255,.6)");
  }

  /* ---------- grenouilles ---------- */
  const SKIN_COL = { pink: ["#FF8FC2", "#D9558F"], blue: ["#4FB7FF", "#2378C4"], gold: ["#FFD34D", "#C99A12"] };
  function frog(c, t, x, y, s, o = {}){
    const F = FROGS[t], sz = s * (F.size || 1), bob = Math.sin((o.time || 0) * 3 + (o.ph || 0)) * sz * .02, at = o.anim || 0;
    let col = F.col, dark = F.dark; if (o.skin && SKIN_COL[o.skin]){ [col, dark] = SKIN_COL[o.skin]; }
    c.save(); c.translate(x, y + bob); if (o.face < 0) c.scale(-1, 1);
    ell(c, 0, sz * .32, sz * .42, sz * .12, "rgba(0,0,0,.2)");
    const glass = t === "verre"; if (glass) c.globalAlpha = .82;
    // pattes arrière
    ell(c, -sz * .3, sz * .2, sz * .17, sz * .11, dark); ell(c, sz * .3, sz * .2, sz * .17, sz * .11, dark);
    if (t === "volante"){ c.globalAlpha = .75; ell(c, -sz * .42, 0, sz * .22, sz * .3, "#FFB98A", -.5); ell(c, sz * .42, 0, sz * .22, sz * .3, "#FFB98A", .5); c.globalAlpha = glass ? .82 : 1; }
    // corps
    const squash = 1 + at * .6;
    ell(c, 0, sz * .05, sz * .36 * squash, sz * .3 / squash, col);
    ell(c, 0, sz * .12, sz * .24, sz * .17, F.belly);
    if (t === "dendrobate"){ [[-.2, -.05], [.18, -.1], [.05, .16], [-.12, .2], [.24, .12]].forEach(([a, b]) => circ(c, a * sz, b * sz, sz * .045, INK)); }
    if (t === "buffle" || t === "ouaouaron"){ [[-.22, 0], [.2, -.04], [-.05, -.1], [.12, .1]].forEach(([a, b]) => circ(c, a * sz, b * sz, sz * .035, dark)); }
    if (t === "tresor"){ circ(c, sz * .2, -sz * .05, sz * .05, "#FFFFFF"); }
    if (glass){ c.globalAlpha = .9; c.fillStyle = "#FF6B8A"; c.beginPath(); c.arc(-sz * .03, sz * .08, sz * .04, 0, TAU); c.arc(sz * .03, sz * .08, sz * .04, 0, TAU); c.fill(); }
    // pattes avant
    ell(c, -sz * .17, sz * .27, sz * .07, sz * .05, dark); ell(c, sz * .17, sz * .27, sz * .07, sz * .05, dark);
    if (t === "pelobate"){ ell(c, -sz * .34, sz * .26, sz * .1, sz * .04, "#3B2A1A"); ell(c, sz * .34, sz * .26, sz * .1, sz * .04, "#3B2A1A"); }
    // yeux
    const ey = -sz * .2, ex = sz * .17, er = sz * .12;
    circ(c, -ex, ey, er, col); circ(c, ex, ey, er, col);
    circ(c, -ex, ey, er * .74, "#FFFFFF"); circ(c, ex, ey, er * .74, "#FFFFFF");
    const pupil = t === "rainette" && o.path === "B" ? "#E8304A" : INK;
    circ(c, -ex + er * .15, ey + er * .05, er * .4, pupil); circ(c, ex + er * .15, ey + er * .05, er * .4, pupil);
    circ(c, -ex + er * .3, ey - er * .15, er * .14, "#fff"); circ(c, ex + er * .3, ey - er * .15, er * .14, "#fff");
    // bouche et joues
    c.globalAlpha = 1;
    if (at > .05){ ell(c, 0, sz * .02, sz * .12, sz * .07, "#B8324E"); ell(c, 0, sz * .04, sz * .06, sz * .03, "#FF7FA0"); }
    else { c.strokeStyle = INK; c.lineWidth = Math.max(1, sz * .025); c.beginPath(); c.arc(0, -sz * .02, sz * .11, .25, Math.PI - .25); c.stroke(); }
    ell(c, -sz * .22, sz * .0, sz * .05, sz * .03, "rgba(255,120,150,.55)"); ell(c, sz * .22, sz * .0, sz * .05, sz * .03, "rgba(255,120,150,.55)");
    if (o.hat && o.hat !== "none") hat(c, o.hat, 0, -sz * .3, sz);
    c.restore();
    // niveau
    if (o.lvl != null && (o.lvl > 0 || o.tier)){ const n = o.lvl + (o.tier || 0); for (let i = 0; i < n; i++){ const px = x - (n - 1) * sz * .07 + i * sz * .14, py = y + sz * .42;
      circ(c, px, py, sz * .055, i >= o.lvl ? (o.path === "A" ? "#FF5C8A" : "#5C8BFF") : "#FFD84D"); c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.arc(px, py, sz * .055, 0, TAU); c.stroke(); } }
  }
  function hat(c, h, x, y, s){
    if (h === "straw"){ ell(c, x, y + s * .05, s * .3, s * .07, "#E8C36A"); ell(c, x, y - s * .02, s * .16, s * .1, "#F2D38A"); c.fillStyle = "#D9534F"; c.fillRect(x - s * .16, y + s * .01, s * .32, s * .03); }
    if (h === "bow"){ c.fillStyle = "#FF6FA3"; c.beginPath(); c.moveTo(x, y + s * .05); c.lineTo(x - s * .16, y - s * .05); c.lineTo(x - s * .16, y + s * .13); c.closePath(); c.moveTo(x, y + s * .05); c.lineTo(x + s * .16, y - s * .05); c.lineTo(x + s * .16, y + s * .13); c.closePath(); c.fill(); circ(c, x, y + s * .05, s * .045, "#FF9EC7"); }
    if (h === "cap"){ c.fillStyle = "#3D7BFF"; c.beginPath(); c.arc(x, y + s * .06, s * .17, Math.PI, 0); c.fill(); ell(c, x + s * .14, y + s * .06, s * .14, s * .04, "#2A5FD0"); }
    if (h === "flower"){ for (let p = 0; p < 5; p++) circ(c, x + s * .1 + Math.cos(p * 1.256) * s * .06, y + Math.sin(p * 1.256) * s * .06, s * .05, "#FFFFFF"); circ(c, x + s * .1, y, s * .04, "#FFC83D"); }
    if (h === "crown"){ c.fillStyle = "#FFD23F"; c.beginPath(); c.moveTo(x - s * .15, y + s * .07); c.lineTo(x - s * .15, y - s * .07); c.lineTo(x - s * .07, y); c.lineTo(x, y - s * .1); c.lineTo(x + s * .07, y); c.lineTo(x + s * .15, y - s * .07); c.lineTo(x + s * .15, y + s * .07); c.closePath(); c.fill(); circ(c, x, y + s * .02, s * .025, "#E8304A"); }
    if (h === "mush"){ c.fillStyle = "#F5EFE0"; c.fillRect(x - s * .04, y, s * .08, s * .08); c.fillStyle = "#E8413C"; c.beginPath(); c.arc(x, y + s * .02, s * .15, Math.PI, 0); c.fill(); circ(c, x - s * .06, y - s * .05, s * .03, "#fff"); circ(c, x + s * .06, y - s * .03, s * .025, "#fff"); }
  }

  /* ---------- insectes ---------- */
  function bug(c, e, x, y, cs, time){
    const B = e.B, s = cs * B.sz * 2, ang = Math.atan2(e.dy == null ? 1 : e.dy, e.dx || 0) + Math.PI / 2, wob = Math.sin(time * 14 + e.ph);
    if (e.under){ ell(c, x, y + s * .1, s * .45, s * .25, "#6B4A2A"); circ(c, x + Math.sin(time * 9 + e.ph) * s * .2, y - s * .05, s * .12, "#8A6236"); return; }
    c.save(); c.translate(x, y);
    if (!e.fly) ell(c, 0, s * .1, s * .42, s * .2, "rgba(0,0,0,.18)"); else ell(c, s * .15, s * .55, s * .3, s * .12, "rgba(0,0,0,.12)");
    if (e.camo && !e.rev) c.globalAlpha = .28;
    if (e.frz > 0){ c.shadowColor = "#BDF2FF"; c.shadowBlur = 10; }
    c.rotate(ang);
    const t = e.t;
    if (t === "fourmi" || t === "soldat" && false){ legs(c, s, wob, "#3B1F14"); circ(c, 0, s * .28, s * .17, "#7A2E1C"); circ(c, 0, 0, s * .13, "#8A3520"); circ(c, 0, -s * .26, s * .2, "#9C3B22"); antenna(c, s, "#3B1F14"); }
    else if (t === "scarabee" || t === "grosScarabee" || t === "bousier"){
      const col = t === "bousier" ? "#4A3A7A" : t === "grosScarabee" ? "#7A4A2A" : "#2F7A6A"; legs(c, s, wob, "#1E1A2E");
      ell(c, 0, s * .05, s * .36, s * .42, col); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -s * .2); c.lineTo(0, s * .45); c.stroke();
      ell(c, -s * .12, -s * .05, s * .08, s * .18, "rgba(255,255,255,.3)"); circ(c, 0, s * -.38, s * .17, "#1E1A2E");
      if (t === "grosScarabee"){ c.fillStyle = "#1E1A2E"; c.beginPath(); c.moveTo(-s * .06, -s * .5); c.lineTo(0, -s * .78); c.lineTo(s * .06, -s * .5); c.fill(); }
      if (t === "bousier"){ c.rotate(-ang); ell(c, 0, -s * .55, s * .26, s * .08, "#2B2140"); c.fillStyle = "#2B2140"; c.fillRect(-s * .17, -s * .78, s * .34, s * .24); c.fillStyle = "#FFD23F"; c.fillRect(-s * .17, -s * .62, s * .34, s * .05); circ(c, s * .2, s * .1, s * .07, "#FFD23F"); }
    }
    else if (t === "mouche" || t === "moustique"){
      const mos = t === "moustique"; c.globalAlpha *= .7; const wf = .4 + Math.abs(wob) * .4;
      ell(c, -s * .22, -s * .02, s * .25 * wf + s * .05, s * .14, "#E8F6FF", -.6); ell(c, s * .22, -s * .02, s * .25 * wf + s * .05, s * .14, "#E8F6FF", .6); c.globalAlpha = e.camo && !e.rev ? .28 : 1;
      if (mos){ c.strokeStyle = "#3B3350"; c.lineWidth = 1; for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 3; j++){ c.beginPath(); c.moveTo(0, -s * .05 + j * s * .1); c.lineTo(k * s * .45, s * .1 + j * s * .18); c.stroke(); }
        ell(c, 0, s * .15, s * .07, s * .25, "#5A4E70"); circ(c, 0, -s * .17, s * .1, "#3B3350"); c.strokeStyle = "#3B3350"; c.beginPath(); c.moveTo(0, -s * .25); c.lineTo(0, -s * .45); c.stroke(); }
      else { ell(c, 0, s * .1, s * .17, s * .22, "#4A4A55"); circ(c, 0, -s * .14, s * .14, "#3A3A44"); circ(c, -s * .08, -s * .2, s * .07, "#E8413C"); circ(c, s * .08, -s * .2, s * .07, "#E8413C"); }
    }
    else if (t === "porteuse"){ legs(c, s, wob, "#3B1F14"); circ(c, 0, s * .28, s * .17, "#7A2E1C"); circ(c, 0, 0, s * .13, "#8A3520"); circ(c, 0, -s * .26, s * .2, "#9C3B22"); antenna(c, s, "#3B1F14");
      ell(c, 0, s * .1, s * .2, s * .14, "#F2E3B8"); circ(c, -s * .07, s * .08, s * .05, "#D9C690"); circ(c, s * .07, s * .12, s * .05, "#D9C690"); }
    else if (t === "coccinelle"){ legs(c, s, wob, "#1E1A2E"); circ(c, 0, -s * .3, s * .15, "#1E1A2E"); ell(c, 0, s * .05, s * .34, s * .36, "#E8413C");
      c.strokeStyle = "#1E1A2E"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(0, s * .41); c.stroke(); [[-.16, -.08], [.16, -.08], [-.2, .15], [.2, .15], [-.08, .28], [.08, .28]].forEach(([a, b]) => circ(c, a * s, b * s, s * .055, "#1E1A2E"));
      ell(c, -s * .12, -s * .1, s * .06, s * .1, "rgba(255,255,255,.4)"); circ(c, -s * .06, -s * .36, s * .035, "#fff"); circ(c, s * .06, -s * .36, s * .035, "#fff"); }
    else if (t === "araignee"){ c.strokeStyle = "#2B2140"; c.lineWidth = Math.max(1.2, s * .05); c.lineCap = "round";
      for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 4; j++){ const sw = (j % 2 ? wob : -wob) * s * .05, y0 = -s * .12 + j * s * .1; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(k * s * .3, y0 - s * .2, k * s * .5, y0 + s * .1 + sw); c.stroke(); }
      circ(c, 0, s * .18, s * .26, "#5A3E8C"); circ(c, 0, -s * .14, s * .15, "#3B2A5C"); c.fillStyle = "#FFD84D"; c.beginPath(); c.moveTo(0, s * .05); c.lineTo(s * .08, s * .18); c.lineTo(0, s * .31); c.lineTo(-s * .08, s * .18); c.closePath(); c.fill();
      [[-.06, -.2], [.06, -.2], [-.1, -.13], [.1, -.13]].forEach(([a, b]) => circ(c, a * s, b * s, s * .03, "#FF5C7A")); }
    else if (t === "chenille"){ for (let k = 3; k >= 0; k--) circ(c, Math.sin(time * 6 + k) * s * .05, s * (.33 - k * .2) * -1 + s * .2, s * .16, k % 2 ? "#7DD35A" : "#5DBB44"); c.rotate(-ang); circ(c, -s * .05, -s * .45, s * .03, INK); circ(c, s * .05, -s * .45, s * .03, INK); }
    else if (t === "papillon"){ const wf = .5 + Math.abs(wob) * .5; ell(c, -s * .25 * wf, -s * .08, s * .26 * wf, s * .22, "#FF8FC2"); ell(c, s * .25 * wf, -s * .08, s * .26 * wf, s * .22, "#FF8FC2"); ell(c, -s * .2 * wf, s * .18, s * .18 * wf, s * .15, "#B79CFF"); ell(c, s * .2 * wf, s * .18, s * .18 * wf, s * .15, "#B79CFF");
      ell(c, 0, s * .05, s * .05, s * .3, INK); }
    else if (t === "phasme" || t === "mante"){ const col = t === "mante" ? "#6DBF4A" : "#8B7A4A"; c.strokeStyle = col; c.lineWidth = s * (t === "mante" ? .12 : .08); c.lineCap = "round";
      c.beginPath(); c.moveTo(0, -s * .5); c.lineTo(0, s * .5); c.stroke(); c.lineWidth = s * .04;
      for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 3; j++){ c.beginPath(); c.moveTo(0, -s * .1 + j * s * .2); c.lineTo(k * s * .38, -s * .2 + j * s * .3 + wob * s * .03); c.stroke(); }
      if (t === "mante"){ c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(-s * .25, -s * .55); c.moveTo(0, -s * .3); c.lineTo(s * .25, -s * .55); c.stroke(); circ(c, 0, -s * .55, s * .12, col); } }
    else if (t === "courtiliere"){ legs(c, s, wob, "#3B2A1A"); ell(c, 0, s * .1, s * .2, s * .35, "#8A6236"); circ(c, 0, -s * .3, s * .17, "#6B4A2A");
      ell(c, -s * .25, -s * .38, s * .12, s * .08, "#5A3A1E"); ell(c, s * .25, -s * .38, s * .12, s * .08, "#5A3A1E"); }
    else { // guêpes, frelons, reine
      const big = t === "frelon" || t === "reine", col = big ? "#E8A317" : "#FFC83D"; c.globalAlpha *= .7; const wf = .4 + Math.abs(wob) * .4;
      ell(c, -s * .3, -s * .1, s * .3 * wf + s * .05, s * .14, "#EAF6FF", -.5); ell(c, s * .3, -s * .1, s * .3 * wf + s * .05, s * .14, "#EAF6FF", .5); c.globalAlpha = e.camo && !e.rev ? .28 : 1;
      ell(c, 0, s * .22, s * .18, s * .3, col); c.fillStyle = INK; for (let k = 0; k < 3; k++) c.fillRect(-s * .17, s * (.08 + k * .13), s * .34, s * .05);
      circ(c, 0, -s * .12, s * .13, INK); circ(c, 0, -s * .3, s * .14, col); circ(c, -s * .07, -s * .34, s * .05, INK); circ(c, s * .07, -s * .34, s * .05, INK);
      if (t === "reine"){ c.rotate(-ang); c.fillStyle = "#FFD23F"; c.beginPath(); c.moveTo(-s * .16, -s * .48); c.lineTo(-s * .16, -s * .62); c.lineTo(-s * .08, -s * .54); c.lineTo(0, -s * .66); c.lineTo(s * .08, -s * .54); c.lineTo(s * .16, -s * .62); c.lineTo(s * .16, -s * .48); c.closePath(); c.fill(); }
    }
    c.restore();
    if (e.hit > 0){ c.globalAlpha = e.hit * 4; circ(c, x, y, s * .3, "rgba(255,255,255,.6)"); c.globalAlpha = 1; }
    // effets d'état
    if (e.poison) for (let k = 0; k < 2; k++) circ(c, x + Math.sin(time * 3 + k * 3 + e.ph) * s * .3, y - s * .3 - ((time * 20 + k * 10) % 12), s * .06, "rgba(80,220,90,.8)");
    if (e.healT > 0){ e.healT -= .016; c.fillStyle = "#7CFF9E"; c.font = `bold ${s * .32}px sans-serif`; c.textAlign = "center"; c.fillText("+", x + s * .3, y - s * .35); }
    if (e.slow > 0) { c.globalAlpha = .35; circ(c, x, y, s * .4, "#7FE7FF"); c.globalAlpha = 1; }
    if (e.stun > 0) for (let k = 0; k < 3; k++){ const a = time * 5 + k * 2.1; c.fillStyle = "#FFD84D"; c.font = `${s * .3}px sans-serif`; c.textAlign = "center"; c.fillText("★", x + Math.cos(a) * s * .3, y - s * .45 + Math.sin(a) * s * .1); }
    if (e.vuln) { c.globalAlpha = .5; c.strokeStyle = "#C6FF4D"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, s * .42, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    // barre de vie
    if (e.hp < e.max){ const w = Math.max(cs * .55, s * .8), h = B.boss ? 6 : 4, f = Math.max(0, e.hp / e.max);
      c.fillStyle = "rgba(0,0,0,.45)"; roundRect(c, x - w / 2, y - s * .6 - h, w, h, 2); c.fill(); c.fillStyle = f > .5 ? "#6BE36B" : f > .25 ? "#FFC83D" : "#FF5C5C"; roundRect(c, x - w / 2, y - s * .6 - h, w * f, h, 2); c.fill(); }
  }
  function legs(c, s, wob, col){ c.strokeStyle = col; c.lineWidth = Math.max(1, s * .05); c.lineCap = "round"; for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 3; j++){ const sw = (j % 2 ? wob : -wob) * s * .06; c.beginPath(); c.moveTo(0, -s * .12 + j * s * .14); c.lineTo(k * s * .35, -s * .2 + j * s * .2 + sw); c.stroke(); } }
  function antenna(c, s, col){ c.strokeStyle = col; c.lineWidth = Math.max(1, s * .04); c.beginPath(); c.moveTo(-s * .06, -s * .4); c.lineTo(-s * .16, -s * .58); c.moveTo(s * .06, -s * .4); c.lineTo(s * .16, -s * .58); c.stroke(); }

  /* ---------- portraits des personnages ---------- */
  function portrait(c, who, s){
    c.save(); c.clearRect(0, 0, s, s);
    if (who === "leo" || who === "crapo"){
      frog(c, who === "leo" ? "rainette" : "ouaouaron", s / 2, s * .62, s * .95, { hat: who === "crapo" ? "none" : "none" });
      if (who === "crapo"){ // sourcils blancs, canne, lunettes
        c.strokeStyle = "#fff"; c.lineWidth = s * .03; c.beginPath(); c.moveTo(s * .3, s * .33); c.lineTo(s * .42, s * .36); c.moveTo(s * .7, s * .33); c.lineTo(s * .58, s * .36); c.stroke();
        c.strokeStyle = "#5A3A1E"; c.lineWidth = s * .03; c.beginPath(); c.arc(s * .34, s * .43, s * .07, 0, TAU); c.moveTo(s * .73, s * .43); c.arc(s * .66, s * .43, s * .07, 0, TAU); c.moveTo(s * .41, s * .43); c.lineTo(s * .59, s * .43); c.stroke();
        ell(c, s * .5, s * .72, s * .12, s * .05, "#F4F0E6"); }
      if (who === "leo"){ c.fillStyle = "#E8413C"; c.fillRect(s * .3, s * .7, s * .4, s * .05); }
    } else if (who === "bulle"){
      ell(c, s * .56, s * .58, s * .3, s * .26, "#6FA8DC"); c.fillStyle = "#6FA8DC"; c.beginPath(); c.moveTo(s * .3, s * .58); c.quadraticCurveTo(s * .1, s * .5, s * .06, s * .7); c.quadraticCurveTo(s * .18, s * .62, s * .3, s * .66); c.fill();
      circ(c, s * .48, s * .5, s * .08, "#fff"); circ(c, s * .66, s * .5, s * .08, "#fff"); circ(c, s * .5, s * .51, s * .04, INK); circ(c, s * .68, s * .51, s * .04, INK);
      c.strokeStyle = INK; c.lineWidth = s * .02; c.beginPath(); c.arc(s * .58, s * .62, s * .07, .2, Math.PI - .2); c.stroke(); ell(c, s * .42, s * .62, s * .04, s * .025, "rgba(255,120,150,.6)"); ell(c, s * .75, s * .62, s * .04, s * .025, "rgba(255,120,150,.6)");
      circ(c, s * .82, s * .3, s * .05, "rgba(255,255,255,.7)"); circ(c, s * .9, s * .2, s * .03, "rgba(255,255,255,.7)");
    } else {
      bug(c, { B: BUGS[who === "bousier" ? "bousier" : "reine"], t: who === "bousier" ? "bousier" : "reine", dx: 0, dy: -1, ph: 0, hp: 1, max: 1, fly: who === "reine" }, s / 2, s * .6, s * 1.05 / BUGS[who === "bousier" ? "bousier" : "reine"].sz / 2, 0);
    }
    c.restore();
  }
  function frogIcon(t, px, o = {}){ const cv = document.createElement("canvas"); cv.width = cv.height = px; const c = cv.getContext("2d"); frog(c, t, px / 2, px * .55, px * .8 / (FROGS[t].size || 1), o); return cv.toDataURL(); }
  function bugIcon(t, px){ const cv = document.createElement("canvas"); cv.width = cv.height = px; const c = cv.getContext("2d"); const B = BUGS[t];
    bug(c, { B, t, dx: 0, dy: -1, ph: 1, hp: 1, max: 1, fly: !!B.fly, rev: 1, camo: false }, px / 2, px * .55, px * .38 / B.sz, .3); return cv.toDataURL(); }
  function portraitIcon(who, px){ const cv = document.createElement("canvas"); cv.width = cv.height = px; portrait(cv.getContext("2d"), who, px); return cv.toDataURL(); }

  return { THEMES, background, frog, bug, frogIcon, bugIcon, portraitIcon, roundRect, circ, ell, hash };
})();
