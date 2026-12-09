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
    const cs = R.cs, X = x => R.ox + (x + .5) * cs, Y = y => R.oy + (y + .5) * cs, W = R.W, H = R.H;
    /* 1. eau / sol lointain */
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, light(T.bg, .12)); g.addColorStop(.5, T.bg); g.addColorStop(1, dark(T.bg2, .1)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (theme === "marais" || theme === "rizieres"){   // reflets et vaguelettes
      c.strokeStyle = "rgba(255,255,255,.13)"; c.lineWidth = 1.5; for (let i = 0; i < 90; i++){ const x = hash(i, 1, 3) * W, y = hash(i, 2, 3) * H, w = 10 + hash(i, 3) * 26; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke(); }
      for (let i = 0; i < 14; i++){ const x = hash(i, 9) * W, y = hash(i, 8) * H; lotusPad(c, x, y, cs * (.35 + hash(i, 7) * .3), hash(i, 6) * 6, theme === "rizieres" ? "#9CCB5A" : "#4FA85A", hash(i, 5) < .35); } }
    if (theme === "rizieres"){ c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 3; for (let y = 20; y < H; y += 46){ c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 30) c.lineTo(x, y + Math.sin(x * .02 + y) * 6); c.stroke();
        for (let x = 10 + (y % 20); x < W; x += 22){ rice(c, x, y - 8, cs * .7); } } }
    if (theme === "foret"){ for (let i = 0; i < 26; i++){ const x = hash(i, 1, 5) * W, y = hash(i, 2, 5) * H; leafBig(c, x, y, cs * (.5 + hash(i, 3) * .5), hash(i, 4) * 6, i % 2 ? "#2E7A3C" : "#256B33"); } }
    if (theme === "grotte"){ for (let i = 0; i < 70; i++){ const x = hash(i, 1, 6) * W, y = hash(i, 2, 6) * H; c.fillStyle = `rgba(255,255,255,${.02 + hash(i, 3) * .04})`; c.beginPath(); c.ellipse(x, y, 8 + hash(i, 4) * 30, 4 + hash(i, 5) * 10, hash(i, 6), 0, TAU); c.fill(); }
      for (let i = 0; i < 16; i++){ const x = hash(i, 7) * W, y = hash(i, 8) * H; if (Math.abs(x - W / 2) < cs * 4.7 && y > R.oy - cs && y < R.oy + cs * 13) continue; crystalBig(c, x, y, cs * (.4 + hash(i, 9) * .5), i % 3 ? "#7FD8FF" : "#C59BFF"); } }
    /* 2. terre ferme : forme organique faite de cercles */
    const blob = (pad, col) => { c.fillStyle = col; c.beginPath(); for (let y = -1; y <= 12; y++) for (let x = -1; x <= 9; x++){ const edge = x < 0 || x > 8 || y < 0 || y > 11; if (edge && hash(x, y, 4) < .45) continue;
        const r = cs * (edge ? .55 : .8) + pad + hash(x, y, 2) * cs * .12, cx = X(Math.max(-.3, Math.min(8.3, x))) + (hash(x, y, 5) - .5) * cs * .25, cy = Y(Math.max(-.3, Math.min(11.3, y))) + (hash(x, y, 6) - .5) * cs * .25; c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU); } c.fill(); };
    c.save(); c.translate(0, cs * .18); blob(cs * .1, "rgba(0,0,0,.18)"); c.restore();
    blob(cs * .12, theme === "grotte" ? "#3E3858" : theme === "foret" ? "#5A4A2E" : "#B9A06A");     // berge
    blob(0, T.land);
    // texture d'herbe / de sol
    const lg = c.createRadialGradient(W * .3, H * .3, 0, W * .3, H * .3, W); lg.addColorStop(0, "rgba(255,255,255,.12)"); lg.addColorStop(1, "rgba(0,0,0,.08)");
    c.save(); blob(0, "rgba(0,0,0,0)"); c.clip(); c.fillStyle = lg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++){ const x = R.ox + hash(i, 11) * cs * 9, y = R.oy + hash(i, 12) * cs * 12, r = cs * (1 + hash(i, 13) * 1.5); const pg = c.createRadialGradient(x, y, 0, x, y, r); pg.addColorStop(0, i % 2 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)"); pg.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = pg; c.fillRect(x - r, y - r, r * 2, r * 2); }
    if (theme !== "grotte"){ c.lineCap = "round"; for (let i = 0; i < 900; i++){ const x = R.ox - cs * .6 + hash(i, 21) * cs * 10.2, y = R.oy - cs * .6 + hash(i, 22) * cs * 13.2, l = cs * (.06 + hash(i, 23) * .09);
        c.strokeStyle = hash(i, 24) < .5 ? dark(T.land, .14) : light(T.land, .18); c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i, 25) - .5) * l, y - l); c.stroke(); } }
    else for (let i = 0; i < 260; i++){ const x = R.ox - cs * .6 + hash(i, 21) * cs * 10.2, y = R.oy - cs * .6 + hash(i, 22) * cs * 13.2; c.fillStyle = hash(i, 24) < .5 ? "rgba(0,0,0,.15)" : "rgba(255,255,255,.06)"; c.beginPath(); c.ellipse(x, y, cs * .08, cs * .05, hash(i, 25) * 3, 0, TAU); c.fill(); }
    c.restore();
    if (theme === "marais"){   // la mare : l'intérieur du terrain est de l'eau, la terre ne forme que la berge et la digue du chemin
      const pg = c.createLinearGradient(0, R.oy, 0, R.oy + cs * 12); pg.addColorStop(0, "#7FD3C4"); pg.addColorStop(1, "#4FAE9C");
      c.save(); c.translate(0, cs * .05); blob(-cs * .22, "rgba(20,60,50,.25)"); c.restore(); blob(-cs * .26, pg);
      c.save(); blob(-cs * .26, "rgba(0,0,0,0)"); c.clip();
      c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 1.5; for (let i = 0; i < 70; i++){ const x = R.ox + hash(i, 31) * cs * 9, y = R.oy + hash(i, 32) * cs * 12, w = cs * (.2 + hash(i, 33) * .5); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke(); }
      for (let i = 0; i < 18; i++){ const x = R.ox + hash(i, 34) * cs * 9, y = R.oy + hash(i, 35) * cs * 12, r = cs * (.6 + hash(i, 36)); const cg = c.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, "rgba(255,255,255,.07)"); cg.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = cg; c.fillRect(x - r, y - r, r * 2, r * 2); }
      c.restore(); }
    for (let y = -1; y < 13; y++) for (let x = -1; x < 10; x++){ const cell = S.grid[y] && S.grid[y][x]; if (cell && (cell.path || cell.build || cell.block || cell.sunk)) continue; decorAt(c, theme, X(x), Y(y), cs, x, y, cell); }
    /* 3. chemin : bord, terre texturée, cailloux, touffes */
    const stroke = (pts, w, col, dash) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => { const px = X(p[0]), py = p[1] < 0 ? 0 : Y(p[1]); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); c.setLineDash([]); };
    const allPaths = L.paths;
    if (theme === "marais"){ allPaths.forEach(p => { c.save(); c.translate(0, cs * .1); stroke(p, cs * 1.22, "rgba(20,60,50,.3)"); c.restore(); }); allPaths.forEach(p => stroke(p, cs * 1.2, "#9C8A5A")); allPaths.forEach(p => stroke(p, cs * 1.1, T.land)); allPaths.forEach(p => stroke(p, cs * .98, light(T.land, .08))); }
    allPaths.forEach(p => { c.save(); c.translate(0, cs * .05); stroke(p, cs * .92, "rgba(0,0,0,.18)"); c.restore(); });
    allPaths.forEach(p => stroke(p, cs * .86, T.pathEdge));
    allPaths.forEach(p => stroke(p, cs * .72, T.path));
    allPaths.forEach(p => stroke(p, cs * .5, light(T.path, .1)));
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ if (!S.grid[y][x].path) continue;
      for (let k = 0; k < 5; k++){ const px = X(x) + (hash(x, y, 30 + k) - .5) * cs * .6, py = Y(y) + (hash(x, y, 40 + k) - .5) * cs * .6, r = cs * (.03 + hash(x, y, 50 + k) * .04);
        c.fillStyle = dark(T.path, .25); c.beginPath(); c.ellipse(px + 1, py + 1, r, r * .7, 0, 0, TAU); c.fill(); c.fillStyle = light(T.path, .3); c.beginPath(); c.ellipse(px, py, r, r * .7, 0, 0, TAU); c.fill(); }
      if (theme !== "grotte") for (let k = 0; k < 3; k++){ const side = hash(x, y, 60 + k) < .5 ? -1 : 1, horiz = hash(x, y, 63) < .5, px = X(x) + (horiz ? (hash(x, y, 70 + k) - .5) * cs * .8 : side * cs * .4), py = Y(y) + (horiz ? side * cs * .4 : (hash(x, y, 70 + k) - .5) * cs * .8);
        if (S.grid[y][x].tun) continue; tuft(c, px, py, cs * .16, dark(T.land, .1)); } }
    allPaths.forEach(p => stroke(p, cs * .1, "rgba(255,255,255,.14)", [cs * .18, cs * .45]));
    // eau qui ralentit, tunnels
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ const cell = S.grid[y][x];
      if (cell.slow && cell.path){ const mud = theme === "marais" || theme === "foret"; const wg = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), cs * .5); wg.addColorStop(0, mud ? "#8E7650" : "#8FD3F0"); wg.addColorStop(1, mud ? "#6E5A36" : "#4FA3CF");
        c.globalAlpha = .85; c.fillStyle = wg; roundRect(c, X(x) - cs * .44, Y(y) - cs * .44, cs * .88, cs * .88, cs * .32); c.fill(); c.globalAlpha = .55; c.strokeStyle = "#fff"; c.lineWidth = 1.5;
        for (let k = 0; k < 2; k++){ c.beginPath(); c.ellipse(X(x) + (hash(x, y, k) - .5) * cs * .4, Y(y) + (hash(y, x, k) - .5) * cs * .4, cs * .1, cs * .05, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
      if (cell.tun && cell.path){ const tg = c.createLinearGradient(0, Y(y) - cs * .5, 0, Y(y) + cs * .5); tg.addColorStop(0, "#2A2036"); tg.addColorStop(1, "#14101C"); c.fillStyle = tg; roundRect(c, X(x) - cs * .48, Y(y) - cs * .48, cs * .96, cs * .96, cs * .22); c.fill();
        c.strokeStyle = "#5A4E70"; c.lineWidth = 2; c.stroke(); for (let k = 0; k < 4; k++){ c.fillStyle = "rgba(160,140,200,.25)"; c.beginPath(); c.arc(X(x) + (hash(x, y, k) - .5) * cs * .7, Y(y) + (hash(y, x, k) - .5) * cs * .7, cs * .05, 0, TAU); c.fill(); } } }
    if (L.air){ c.globalAlpha = .6; stroke(L.air, 3, "#FFFFFF", [6, 9]); c.globalAlpha = 1; const a = L.air[1]; drawWing(c, X(a[0]) + cs * .35, Y(Math.max(0, a[1] - 1)) + cs * .2, cs * .25); }
    /* 4. cases et obstacles */
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ const cell = S.grid[y][x];
      if (cell.block) blocker(c, theme, X(x), Y(y), cs, x, y); else if (cell.build) spot(c, theme, X(x), Y(y), cs, cell.bonus, x, y); }
    // nénuphars coulés : remous et bulles
    for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ if (!S.grid[y][x].sunk) continue; const wg = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), cs * .48); wg.addColorStop(0, "rgba(40,110,100,.55)"); wg.addColorStop(1, "rgba(40,110,100,0)");
      c.fillStyle = wg; c.beginPath(); c.arc(X(x), Y(y), cs * .48, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1.5;
      for (let k = 1; k <= 2; k++){ c.beginPath(); c.ellipse(X(x), Y(y), cs * .17 * k, cs * .09 * k, 0, 0, TAU); c.stroke(); } for (let k = 0; k < 3; k++) circ(c, X(x) + (hash(x, y, k) - .5) * cs * .5, Y(y) + (hash(y, x, k) - .5) * cs * .4, cs * .035, "rgba(255,255,255,.55)"); }
    // passages encore fermés : envahis par la végétation, barrés par des rondins
    (S.closed ? [...S.closed] : []).forEach(pi => { const p = L.paths[pi]; if (!p) return; c.globalAlpha = .55; stroke(p.slice(0, 3), cs * .9, T.land); c.globalAlpha = 1;
      const a = p[0], b = p[1], dy = Math.sign(b[1] - a[1]), dx = Math.sign(b[0] - a[0]), gx = a[0] + dx * Math.max(0, -a[1]) , gy = Math.max(0, a[1] + dy);
      const bx = X(gx), by = Y(gy); c.save(); c.translate(bx, by); if (dx) c.rotate(Math.PI / 2);
      for (let k = 0; k < 3; k++){ const yy = (k - 1) * cs * .17; sell(c, 0, yy + 2, cs * .48, cs * .09, "rgba(0,0,0,.25)", 0, false); sell(c, 0, yy, cs * .46, cs * .085, k % 2 ? "#8A5A2B" : "#9C6A36"); circ(c, cs * .44, yy, cs * .07, "#C99A62"); circ(c, cs * .44, yy, cs * .035, "#8A5A2B"); }
      c.restore(); });
    const ent = new Set(); allPaths.forEach(p => ent.add(p[0][0])); if (L.air) ent.add(L.air[0][0]);
    ent.forEach(x => entrance(c, theme, X(x), Math.max(R.oy - cs * .2, 6), cs));
    nest(c, X(S.nest.x), Y(S.nest.y), cs);
    /* 5. lumière et vignettage */
    if (theme === "foret"){ c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++){ const x = W * (.1 + i * .27); const rg = c.createLinearGradient(x, 0, x + W * .25, H); rg.addColorStop(0, "rgba(255,250,200,.10)"); rg.addColorStop(1, "rgba(255,250,200,0)"); c.fillStyle = rg; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + W * .08, 0); c.lineTo(x + W * .35, H); c.lineTo(x + W * .2, H); c.fill(); } c.restore(); }
    const vg = c.createRadialGradient(W / 2, H * .48, Math.min(W, H) * .35, W / 2, H * .48, Math.max(W, H) * .75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, theme === "grotte" ? "rgba(5,0,15,.6)" : "rgba(10,30,20,.28)"); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    return cv;
  }
  function lotusPad(c, x, y, r, rot, col, flower){ c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.ellipse(x + 2, y + 3, r, r * .6, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(x - r * .3, y - r * .2, 0, x, y, r); g.addColorStop(0, light(col, .25)); g.addColorStop(1, dark(col, .15)); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, .6); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, rot + .3, rot + TAU - .3); c.closePath(); c.fill();
    c.strokeStyle = dark(col, .2); c.lineWidth = 1; for (let k = 0; k < 7; k++){ const a = rot + .5 + k * .8; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); c.stroke(); } c.restore();
    if (flower){ for (let k = 0; k < 6; k++){ const a = k / 6 * TAU; c.fillStyle = k % 2 ? "#FFC2DA" : "#FF9EC7"; c.beginPath(); c.ellipse(x + Math.cos(a) * r * .22, y - r * .15 + Math.sin(a) * r * .12, r * .2, r * .1, a, 0, TAU); c.fill(); } sball(c, x, y - r * .15, r * .1, "#FFE066", false); } }
  function leafBig(c, x, y, r, rot, col){ c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * .7, 0, 0, r); c.quadraticCurveTo(-r * .7, 0, 0, -r); c.fill(); c.strokeStyle = dark(col, .25); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); c.stroke();
    for (let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(0, k * r * .3); c.lineTo(r * .35, k * r * .3 - r * .2); c.moveTo(0, k * r * .3); c.lineTo(-r * .35, k * r * .3 - r * .2); c.stroke(); } c.restore(); }
  function crystalBig(c, x, y, r, col){ c.save(); c.shadowColor = col; c.shadowBlur = r * .8; for (let k = -1; k <= 1; k++){ const h = r * (1 - Math.abs(k) * .35), xx = x + k * r * .35; c.fillStyle = col; c.globalAlpha = .75; c.beginPath(); c.moveTo(xx, y - h); c.lineTo(xx + r * .18, y - h * .7); c.lineTo(xx + r * .18, y); c.lineTo(xx - r * .18, y); c.lineTo(xx - r * .18, y - h * .7); c.closePath(); c.fill();
      c.globalAlpha = .9; c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.moveTo(xx, y - h); c.lineTo(xx - r * .18, y - h * .7); c.lineTo(xx - r * .05, y); c.lineTo(xx, y); c.closePath(); c.fill(); } c.restore(); }
  function tuft(c, x, y, s, col){ c.strokeStyle = col; c.lineWidth = 1.4; c.lineCap = "round"; for (let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(x + k * s * .15, y + s * .3); c.quadraticCurveTo(x + k * s * .3, y - s * .1, x + k * s * .45, y - s * .5); c.stroke(); } }
  /* ---------- particules d'ambiance (dessinées à chaque image) ---------- */
  function ambient(c, theme, R, t){
    const W = R.W, H = R.H, cs = R.cs;
    if (theme === "marais"){ for (let i = 0; i < 3; i++){ const k = (t * .35 + i / 3) % 1, x = W * hash(i, Math.floor(t * .35 + i / 3), 1), y = H * (hash(i, Math.floor(t * .35 + i / 3), 2) * .9 + .05);
        if (Math.abs(x - W / 2) < cs * 4.8 && y > R.oy && y < R.oy + cs * 12) continue; c.globalAlpha = (1 - k) * .45; c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 4 + k * 22, (4 + k * 22) * .35, 0, 0, TAU); c.stroke(); }
      for (let i = 0; i < 2; i++){ const x = (t * 40 * (i ? 1 : -.8) + i * 300) % (W + 80), xx = i ? x - 40 : W - x + 40, y = H * (.2 + i * .45) + Math.sin(t * 2 + i) * 30;   // libellules
        c.globalAlpha = .85; c.strokeStyle = "#3D7BFF"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xx - 9, y); c.lineTo(xx + 9, y); c.stroke(); c.globalAlpha = .5; c.fillStyle = "#E8F6FF"; const f = Math.abs(Math.sin(t * 30)); c.beginPath(); c.ellipse(xx - 2, y - 5 * f, 7, 2.5, -.3, 0, TAU); c.ellipse(xx - 2, y + 5 * f, 7, 2.5, .3, 0, TAU); c.fill(); } }
    if (theme === "foret") for (let i = 0; i < 8; i++){ const sp = 20 + hash(i, 1) * 25, y = (t * sp + hash(i, 2) * H) % (H + 40) - 20, x = hash(i, 3) * W + Math.sin(t + i) * 30;
      c.globalAlpha = .75; c.save(); c.translate(x, y); c.rotate(t * 1.5 + i); c.fillStyle = i % 3 ? "#E8A53A" : "#7FBF4A"; c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, TAU); c.fill(); c.restore(); }
    if (theme === "rizieres") for (let i = 0; i < 14; i++){ const tw = Math.sin(t * 2.5 + i * 1.7); if (tw < .6) continue; c.globalAlpha = (tw - .6) * 2; c.fillStyle = "#fff"; star4(c, hash(i, 4) * W, hash(i, 5) * H, 5 * tw); }
    if (theme === "grotte") for (let i = 0; i < 18; i++){ const sp = 8 + hash(i, 1) * 12, y = H - ((t * sp + hash(i, 2) * H) % (H + 20)), x = hash(i, 3) * W + Math.sin(t * .8 + i) * 14;
      c.globalAlpha = .55 + .35 * Math.sin(t * 3 + i); const g = c.createRadialGradient(x, y, 0, x, y, 6); g.addColorStop(0, i % 2 ? "#9EF0FF" : "#D9B8FF"); g.addColorStop(1, "rgba(158,240,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  /* ---------- fonds décorés de la carte des mondes ---------- */
  const MAPBG = {};
  function mapBg(theme, W, H){
    const key = theme + W + "x" + H; if (MAPBG[key]) return MAPBG[key];
    const cv = document.createElement("canvas"), k = 2; cv.width = W * k; cv.height = H * k; const c = cv.getContext("2d"); c.scale(k, k); const cs = Math.min(W, H) / 8;
    const T = THEMES[theme], g = c.createLinearGradient(0, 0, 0, H);
    if (theme === "marais"){ g.addColorStop(0, "#9BE6D6"); g.addColorStop(1, "#3E9C8E"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 2; for (let i = 0; i < 60; i++){ const x = hash(i, 1) * W, y = hash(i, 2) * H, w = 14 + hash(i, 3) * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke(); }
      for (let i = 0; i < 16; i++) lotusPad(c, hash(i, 4) * W, hash(i, 5) * H, cs * (.3 + hash(i, 6) * .35), hash(i, 7) * 6, "#4FA85A", hash(i, 8) < .4);
      for (let i = 0; i < 10; i++){ const x = (i % 2 ? W - 10 : 10) + (hash(i, 9) - .5) * 30, y = hash(i, 10) * H; reeds(c, x, y, cs * 1.4); } }
    if (theme === "foret"){ g.addColorStop(0, "#4E9C55"); g.addColorStop(1, "#1E5232"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) leafBig(c, hash(i, 1) * W, hash(i, 2) * H, cs * (.5 + hash(i, 3) * .7), hash(i, 4) * 6, ["#2E7A3C", "#256B33", "#3A8A45"][i % 3]);
      for (let i = 0; i < 8; i++){ const x = hash(i, 5) * W, y = hash(i, 6) * H; mushroom(c, x, y, cs * .35, i % 2 ? "#E8413C" : "#FF9B2F"); }
      c.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++){ const x = W * (i * .3 - .1), rg = c.createLinearGradient(x, 0, x + W * .3, H); rg.addColorStop(0, "rgba(255,250,200,.14)"); rg.addColorStop(1, "rgba(255,250,200,0)"); c.fillStyle = rg; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + W * .1, 0); c.lineTo(x + W * .45, H); c.lineTo(x + W * .25, H); c.fill(); } c.globalCompositeOperation = "source-over"; }
    if (theme === "rizieres"){ g.addColorStop(0, "#D6F2F4"); g.addColorStop(1, "#8FD3D9"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 70){ c.fillStyle = y / 70 % 2 ? "rgba(179,208,102,.55)" : "rgba(143,211,217,.6)"; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x * .03 + y) * 8); c.lineTo(W, y + 60); for (let x = W; x >= 0; x -= 20) c.lineTo(x, y + 60 + Math.sin(x * .03 + y + 1) * 8); c.fill();
        c.strokeStyle = "#8AA84A"; c.lineWidth = 3; c.stroke(); for (let x = 14; x < W; x += 24) rice(c, x + (y % 3) * 4, y + 32, cs * 1.1); } }
    if (theme === "grotte"){ g.addColorStop(0, "#4A4466"); g.addColorStop(1, "#16141F"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 50; i++){ c.fillStyle = `rgba(255,255,255,${.02 + hash(i, 1) * .04})`; c.beginPath(); c.ellipse(hash(i, 2) * W, hash(i, 3) * H, 10 + hash(i, 4) * 40, 5 + hash(i, 5) * 14, hash(i, 6), 0, TAU); c.fill(); }
      for (let i = 0; i < 12; i++){ const x = hash(i, 7) * W; c.fillStyle = "#2E2A44"; c.beginPath(); c.moveTo(x - 14, 0); c.lineTo(x, 40 + hash(i, 8) * 70); c.lineTo(x + 14, 0); c.fill(); }
      for (let i = 0; i < 14; i++) crystalBig(c, hash(i, 9) * W, hash(i, 10) * H, cs * (.3 + hash(i, 11) * .5), i % 3 ? "#7FD8FF" : "#C59BFF"); }
    const vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.3)"); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    return (MAPBG[key] = cv.toDataURL("image/jpeg", .85));
  }
  function roundRect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function decorAt(c, theme, x, y, cs, gx, gy, cell){
    const r = hash(gx, gy, 5);
    if (theme === "marais"){ const inPond = gx >= 0 && gx <= 8 && gy >= 0 && gy <= 11; if (inPond){ if (r < .16) lotusPad(c, x + (hash(gx, gy, 6) - .5) * cs * .4, y, cs * .22, hash(gx, gy, 7) * 6, "#4FA85A", r < .06); else if (r < .26) reeds(c, x, y + cs * .1, cs * .8); } else { if (r < .25) reeds(c, x + (hash(gx, gy, 6) - .5) * cs * .5, y, cs); else if (r < .42) flower(c, x, y, cs, ["#FFFFFF", "#FFE066", "#FF9EC7"][Math.floor(hash(gx, gy, 7) * 3)]); } }
    else if (theme === "foret"){ if (r < .22) fern(c, x, y, cs); else if (r < .32) flower(c, x, y, cs, "#FF6FA3"); }
    else if (theme === "rizieres"){ if (r < .3) rice(c, x, y, cs); }
    else { if (r < .12) crystalBig(c, x, y + cs * .2, cs * (.2 + hash(gx, gy, 8) * .15), hash(gx, gy, 9) < .5 ? "#7FD8FF" : "#C59BFF"); else if (r < .3) pebble(c, x, y, cs); }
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
    const T = THEMES[theme], r = cs * .4, gold = bonus === "dmg";
    if (theme === "marais"){ c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y + r * .15, r * 1.12, r * .7, 0, 0, TAU); c.stroke(); c.fillStyle = "rgba(20,60,50,.2)"; c.beginPath(); c.ellipse(x + 1, y + 3, r, r * .75, 0, 0, TAU); c.fill(); }
    else { c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(x + 1, y + 4, r, r * .72, 0, 0, TAU); c.fill(); }
    if (theme === "marais"){   // nénuphar avec nervures
      const col = gold ? "#F2C94C" : T.pad, g = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r * 1.1); g.addColorStop(0, light(col, .3)); g.addColorStop(1, dark(col, .18));
      const rot = hash(gx, gy, 3) * TAU; c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, rot + .32, rot + TAU - .32); c.closePath(); c.fill(); c.strokeStyle = dark(col, .3); c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = dark(col, .15); c.lineWidth = 1; for (let k = 0; k < 7; k++){ const a = rot + .6 + k * .78; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * .88, y + Math.sin(a) * r * .88); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(x - r * .35, y - r * .35, r * .18, r * .08, -.6, 0, TAU); c.fill();
    } else if (theme === "foret"){   // souche coupée
      const col = gold ? "#F2C94C" : "#C9A26B"; c.fillStyle = dark(col, .35); c.beginPath(); c.ellipse(x, y + r * .15, r * .92, r * .68, 0, 0, TAU); c.fill();
      const g = c.createRadialGradient(x - r * .2, y - r * .2, 0, x, y, r); g.addColorStop(0, light(col, .25)); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * .9, r * .62, 0, 0, TAU); c.fill();
      c.strokeStyle = dark(col, .25); c.lineWidth = 1; for (let k = 1; k <= 3; k++){ c.beginPath(); c.ellipse(x, y, r * .9 * k / 4, r * .62 * k / 4, 0, 0, TAU); c.stroke(); }
      c.fillStyle = "#5FAE55"; c.beginPath(); c.ellipse(x - r * .6, y + r * .4, r * .25, r * .12, .3, 0, TAU); c.fill();
    } else if (theme === "rizieres"){   // butte de terre sèche
      const col = gold ? "#F2C94C" : T.pad, g = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); g.addColorStop(0, light(col, .3)); g.addColorStop(1, dark(col, .12));
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * .95, r * .7, 0, 0, TAU); c.fill(); c.strokeStyle = dark(col, .25); c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = dark(col, .18); c.lineWidth = 1; for (let k = 0; k < 6; k++){ const a = hash(gx, gy, k) * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .15); c.lineTo(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .4); c.stroke(); }
    } else {   // dalle de pierre fissurée
      const col = gold ? "#F2C94C" : T.pad, g = c.createLinearGradient(x, y - r, x, y + r); g.addColorStop(0, light(col, .22)); g.addColorStop(1, dark(col, .15));
      c.fillStyle = g; c.beginPath(); for (let k = 0; k < 7; k++){ const a = k / 7 * TAU + hash(gx, gy, 9), rr = r * (.8 + hash(gx, gy, k) * .18); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * .72; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill(); c.strokeStyle = dark(col, .3); c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = dark(col, .25); c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * .3, y - r * .2); c.lineTo(x, y); c.lineTo(x + r * .2, y + r * .3); c.stroke();
    }
    if (bonus === "range"){ c.save(); c.shadowColor = "#9EF0FF"; c.shadowBlur = 14; mushroom(c, x + r * .5, y - r * .25, cs * .24, theme === "rizieres" ? "#BFE8FF" : "#6EE7FF"); mushroom(c, x + r * .2, y - r * .05, cs * .14, "#B79CFF"); c.restore(); }
    if (gold){ c.fillStyle = "#FFF7C2"; c.font = `bold ${cs * .28}px Fredoka, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("✦", x + r * .45, y - r * .35); }
  }
  function mushroom(c, x, y, s, col){ c.fillStyle = "#F5EFE0"; c.beginPath(); c.moveTo(x - s * .12, y + s * .45); c.lineTo(x - s * .09, y); c.lineTo(x + s * .09, y); c.lineTo(x + s * .12, y + s * .45); c.fill();
    const g = c.createRadialGradient(x - s * .1, y - s * .1, 0, x, y, s * .4); g.addColorStop(0, light(col, .4)); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.arc(x, y + s * .05, s * .38, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(x - s * .14, y - s * .08, s * .06, 0, TAU); c.arc(x + s * .12, y - s * .14, s * .045, 0, TAU); c.fill(); }
  function blocker(c, theme, x, y, cs, gx, gy){
    const sh = () => { c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x + 4, y + cs * .26, cs * .4, cs * .14, 0, 0, TAU); c.fill(); };
    if (theme === "marais"){ sh(); sell(c, x, y + cs * .05, cs * .4, cs * .3, "#9AA2AC"); sell(c, x + cs * .18, y + cs * .12, cs * .2, cs * .15, "#8A929C");
      c.fillStyle = "#5FAE55"; c.beginPath(); c.ellipse(x - cs * .2, y - cs * .12, cs * .14, cs * .06, -.3, 0, TAU); c.fill(); }
    else if (theme === "foret"){ sh(); c.fillStyle = "#6E4A2E"; c.fillRect(x - cs * .08, y, cs * .16, cs * .3); sball(c, x + cs * .05, y - cs * .05, cs * .38, "#286E37"); sball(c, x - cs * .12, y - cs * .2, cs * .26, "#3A8F4A"); sball(c, x + cs * .14, y - cs * .26, cs * .18, "#4FA857");
      for (let k = 0; k < 3; k++) sball(c, x + (hash(gx, gy, k) - .5) * cs * .5, y - cs * .1 + (hash(gy, gx, k) - .5) * cs * .3, cs * .045, "#FF6F95", false); }
    else if (theme === "rizieres"){ sh(); c.strokeStyle = "#8A5A2B"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + cs * .35); c.lineTo(x, y - cs * .2); c.moveTo(x - cs * .32, y - cs * .05); c.lineTo(x + cs * .32, y - cs * .05); c.stroke();
      c.fillStyle = "#4F7FC9"; c.fillRect(x - cs * .14, y - cs * .1, cs * .28, cs * .28); c.fillStyle = "#E8C860"; for (const k of [-1, 1]){ c.beginPath(); c.moveTo(x + k * cs * .32, y - cs * .05); c.lineTo(x + k * cs * .4, y + cs * .05); c.lineTo(x + k * cs * .26, y + cs * .02); c.fill(); }
      sball(c, x, y - cs * .25, cs * .13, "#F2D7A6"); c.fillStyle = "#C9A23A"; c.beginPath(); c.moveTo(x - cs * .24, y - cs * .3); c.lineTo(x + cs * .24, y - cs * .3); c.lineTo(x, y - cs * .52); c.closePath(); c.fill();
      c.fillStyle = "#2B2140"; c.beginPath(); c.arc(x - cs * .045, y - cs * .26, cs * .018, 0, TAU); c.arc(x + cs * .045, y - cs * .26, cs * .018, 0, TAU); c.fill(); }
    else { sh(); const g = c.createLinearGradient(x - cs * .3, 0, x + cs * .3, 0); g.addColorStop(0, "#8C84A8"); g.addColorStop(1, "#4E4766"); c.fillStyle = g; c.beginPath(); c.moveTo(x - cs * .32, y + cs * .3); c.lineTo(x - cs * .06, y - cs * .45); c.lineTo(x + cs * .1, y - cs * .12); c.lineTo(x + cs * .32, y + cs * .3); c.closePath(); c.fill();
      c.strokeStyle = "rgba(43,33,64,.4)"; c.lineWidth = 1.2; c.stroke(); crystalBig(c, x + cs * .2, y + cs * .2, cs * .2, hash(gx, gy) < .5 ? "#7FD8FF" : "#C59BFF"); }
  }
  function entrance(c, theme, x, y, cs){
    c.fillStyle = theme === "grotte" ? "#3E3858" : "#6B4A2A"; c.beginPath(); c.ellipse(x, y + cs * .08, cs * .58, cs * .34, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(x, y, 0, x, y, cs * .45); g.addColorStop(0, "#000"); g.addColorStop(1, theme === "grotte" ? "#1A1528" : "#2B1A0C"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, cs * .46, cs * .24, 0, 0, TAU); c.fill();
    if (theme !== "grotte") for (const k of [-1, 1]) tuft(c, x + k * cs * .5, y + cs * .2, cs * .25, "#3E8C3A");
  }
  function nest(c, x, y, cs){
    c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(x + 3, y + cs * .32, cs * .66, cs * .22, 0, 0, TAU); c.fill();
    sell(c, x, y + cs * .08, cs * .62, cs * .42, "#A8743E");
    c.strokeStyle = "#7A4E26"; c.lineWidth = 2; c.lineCap = "round"; for (let k = 0; k < 16; k++){ const a = k / 16 * TAU, r = cs * (.42 + (k % 3) * .06); c.beginPath(); c.arc(x, y + cs * .08, r, a, a + .9); c.stroke(); }
    c.strokeStyle = "#C9925A"; c.lineWidth = 1.4; for (let k = 0; k < 10; k++){ const a = k / 10 * TAU + .3; c.beginPath(); c.arc(x, y + cs * .1, cs * .5, a, a + .5); c.stroke(); }
    const wg = c.createRadialGradient(x - cs * .1, y - cs * .05, 0, x, y, cs * .42); wg.addColorStop(0, "#9FE3F5"); wg.addColorStop(1, "#3E9CC0"); c.fillStyle = wg; c.beginPath(); c.ellipse(x, y, cs * .42, cs * .24, 0, 0, TAU); c.fill();
    c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(x - cs * .14, y - cs * .07, cs * .1, cs * .035, -.2, 0, TAU); c.fill();
  }
  /* ---------- couleurs et volumes ---------- */
  function rgb(h){ if (h[0] !== "#") return null; const n = parseInt(h.length === 4 ? h.replace(/#(.)(.)(.)/, "$1$1$2$2$3$3") : h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mixc(h, k, to = 255){ const c = rgb(h); if (!c) return h; return `rgb(${c.map(v => Math.round(v + (to - v) * k)).join(",")})`; }
  const light = (h, k) => mixc(h, k, 255), dark = (h, k) => mixc(h, k, 0);
  // boule ombrée : lumière en haut à gauche, bord plus sombre, léger contour
  function sball(c, x, y, r, col, line = true){ if (r <= .1) return; const g = c.createRadialGradient(x - r * .35, y - r * .45, r * .08, x, y, r * 1.05);
    g.addColorStop(0, light(col, .45)); g.addColorStop(.55, col); g.addColorStop(1, dark(col, .28)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    if (line && r > 3){ c.strokeStyle = "rgba(43,33,64,.32)"; c.lineWidth = Math.max(.8, r * .06); c.stroke(); } }
  function sell(c, x, y, rx, ry, col, rot = 0, line = true){ if (rx <= .1 || ry <= .1) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, ry / rx); sball(c, 0, 0, rx, col, false);
    if (line && rx > 3){ c.strokeStyle = "rgba(43,33,64,.32)"; c.lineWidth = Math.max(.8, rx * .06); c.stroke(); } c.restore(); }

  /* ---------- grenouilles ---------- */
  const SKIN_COL = { pink: ["#FF8FC2", "#D9558F"], blue: ["#4FB7FF", "#2378C4"], gold: ["#FFD34D", "#C99A12"] };
  const IRIS = { leo: "#E8A23A", rainette: "#E8402F", ouaouaron: "#D9A62B", dendrobate: "#1E1A2E", verre: "#E8C94A", buffle: "#C98A2B", volante: "#3B8C3B", tresor: "#3D7BFF", pelobate: "#E8B84A" };
  function frog(c, t, x, y, s, o = {}){
    const F = FROGS[t], sz = s * (F.size || 1), tm = o.time || 0, bob = Math.sin(tm * 3 + (o.ph || 0)) * sz * .018, at = o.anim || 0, breath = 1 + Math.sin(tm * 2.2 + (o.ph || 0)) * .015;
    let col = F.col, dk = F.dark, belly = F.belly; if (o.skin && SKIN_COL[o.skin]){ [col, dk] = SKIN_COL[o.skin]; }
    c.save(); c.translate(x, y + bob); if (o.face < 0) c.scale(-1, 1);
    // ombre douce
    const sg = c.createRadialGradient(0, sz * .33, 0, 0, sz * .33, sz * .46); sg.addColorStop(0, "rgba(20,30,15,.32)"); sg.addColorStop(1, "rgba(20,30,15,0)"); c.fillStyle = sg; c.beginPath(); c.ellipse(0, sz * .33, sz * .46, sz * .14, 0, 0, TAU); c.fill();
    if (t === "leo"){ const p = .5 + .5 * Math.sin(tm * 3), ag = c.createRadialGradient(0, sz * .3, 0, 0, sz * .3, sz * .55); ag.addColorStop(0, `rgba(255,214,80,${.45 + .2 * p})`); ag.addColorStop(.6, "rgba(255,214,80,.15)"); ag.addColorStop(1, "rgba(255,214,80,0)");
      c.fillStyle = ag; c.beginPath(); c.ellipse(0, sz * .3, sz * .55, sz * .2, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(255,200,60,${.55 + .3 * p})`; c.lineWidth = Math.max(1.5, sz * .025); c.beginPath(); c.ellipse(0, sz * .32, sz * .44, sz * .14, 0, 0, TAU); c.stroke(); }
    const glass = t === "verre"; if (glass) c.globalAlpha = .86;
    // ailes membraneuses de la grenouille volante
    if (t === "volante") for (const k of [-1, 1]){ c.save(); c.scale(k, 1); const flap = Math.sin(tm * 6 + (o.ph || 0)) * .12;
      c.globalAlpha = .82; c.fillStyle = "#FFC9A0"; c.beginPath(); c.moveTo(sz * .2, -sz * .02); c.quadraticCurveTo(sz * .62, -sz * (.28 + flap), sz * .6, sz * .18); c.quadraticCurveTo(sz * .42, sz * .1, sz * .2, sz * .2); c.closePath(); c.fill();
      c.strokeStyle = "#E8946A"; c.lineWidth = Math.max(.7, sz * .012); for (let v = 0; v < 3; v++){ c.beginPath(); c.moveTo(sz * .22, sz * .05); c.lineTo(sz * (.48 + v * .05), -sz * (.15 - v * .13)); c.stroke(); } c.restore(); }
    c.globalAlpha = glass ? .86 : 1;
    // cuisses et pieds
    for (const k of [-1, 1]){ sell(c, k * sz * .29, sz * .17, sz * .17, sz * .12, dk, k * .3);
      c.fillStyle = dark(dk, .1); for (let toe = -1; toe <= 1; toe++) { c.beginPath(); c.arc(k * sz * (.38 + toe * .055), sz * .3 + Math.abs(toe) * sz * .01, sz * .028, 0, TAU); c.fill(); }
      if (t === "pelobate"){ c.fillStyle = "#3B2A1A"; c.beginPath(); c.ellipse(k * sz * .42, sz * .28, sz * .07, sz * .03, k * .4, 0, TAU); c.fill(); } }
    // corps en forme de poire
    const sq = 1 + at * .5, bw = sz * .37 * sq * breath, bh = sz * .31 / sq;
    const bg = c.createRadialGradient(-bw * .35, -bh * .5, bw * .1, 0, sz * .04, bw * 1.15); bg.addColorStop(0, light(col, .42)); bg.addColorStop(.5, col); bg.addColorStop(1, dark(col, .3));
    c.fillStyle = bg; c.beginPath(); c.moveTo(0, -bh * 1.05 + sz * .04); c.bezierCurveTo(bw * .75, -bh * 1.05 + sz * .04, bw * 1.05, -bh * .1 + sz * .04, bw, bh * .45 + sz * .04);
    c.bezierCurveTo(bw * .9, bh * 1.1 + sz * .04, -bw * .9, bh * 1.1 + sz * .04, -bw, bh * .45 + sz * .04); c.bezierCurveTo(-bw * 1.05, -bh * .1 + sz * .04, -bw * .75, -bh * 1.05 + sz * .04, 0, -bh * 1.05 + sz * .04); c.fill();
    c.strokeStyle = "rgba(43,33,64,.35)"; c.lineWidth = Math.max(1, sz * .022); c.stroke();
    // motifs propres à chaque grenouille
    c.save(); c.clip();
    if (t === "rainette"){ c.strokeStyle = dark(col, .35); c.lineWidth = sz * .025; for (const k of [-1, 1]){ c.beginPath(); c.moveTo(k * sz * .12, -sz * .2); c.quadraticCurveTo(k * sz * .3, -sz * .05, k * sz * .34, sz * .15); c.stroke(); } }
    if (t === "dendrobate"){ [[-.2, -.08, .06], [.17, -.13, .05], [.06, .02, .04], [-.27, .1, .045], [.27, .08, .05], [-.06, -.2, .035]].forEach(([a, b, r]) => { sball(c, a * sz, b * sz, r * sz, "#1E1A2E", false); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(a * sz - r * sz * .3, b * sz - r * sz * .3, r * sz * .3, 0, TAU); c.fill(); }); }
    if (t === "buffle" || t === "ouaouaron"){ [[-.22, -.02], [.2, -.06], [-.06, -.14], [.12, .08], [-.28, .12], [.29, .14], [.05, -.22]].forEach(([a, b], i) => sball(c, a * sz, b * sz, sz * (.03 + (i % 3) * .008), light(col, .15), false)); }
    if (t === "leo"){ c.fillStyle = dark(col, .28); for (const k of [-1, 1]) for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(k * sz * (.2 + i * .06), -sz * (.02 - i * .07)); c.lineTo(k * sz * (.36 + i * .03), -sz * (.06 - i * .07)); c.lineTo(k * sz * (.34 + i * .03), sz * (.0 + i * .07)); c.closePath(); c.fill(); } }
    if (t === "pelobate"){ for (let i = 0; i < 14; i++){ c.fillStyle = "rgba(60,30,90,.35)"; c.beginPath(); c.arc((hash(i, 1) - .5) * sz * .7, (hash(i, 2) - .6) * sz * .5, sz * .018, 0, TAU); c.fill(); } }
    if (t === "tresor"){ const gl = (tm * .6) % 2 - .5; const sh = c.createLinearGradient(sz * (gl - .2), -sz * .3, sz * (gl + .1), sz * .2); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(.5, "rgba(255,255,255,.55)"); sh.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = sh; c.fillRect(-sz, -sz, sz * 2, sz * 2); }
    c.restore();
    // ventre
    const vg = c.createRadialGradient(0, sz * .08, 0, 0, sz * .14, sz * .26); vg.addColorStop(0, light(belly, .5)); vg.addColorStop(1, belly);
    c.fillStyle = vg; c.beginPath(); c.ellipse(0, sz * .14, sz * .22, sz * .15, 0, 0, TAU); c.fill();
    if (glass){ c.globalAlpha = .55; sball(c, -sz * .05, sz * .12, sz * .045, "#C9F2E4", false); sball(c, sz * .05, sz * .15, sz * .04, "#C9F2E4", false); c.globalAlpha = .95; c.fillStyle = "#FF6B8A";
      const hb = 1 + Math.sin(tm * 6) * .12; c.beginPath(); c.arc(-sz * .025 * hb, sz * .08, sz * .032 * hb, 0, TAU); c.arc(sz * .025 * hb, sz * .08, sz * .032 * hb, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-sz * .055 * hb, sz * .09); c.lineTo(0, sz * .14 * hb); c.lineTo(sz * .055 * hb, sz * .09); c.fill(); c.globalAlpha = .86; }
    // bras avec ventouses
    for (const k of [-1, 1]){ sell(c, k * sz * .17, sz * .25, sz * .065, sz * .05, dk, k * .5);
      const pad = t === "rainette" ? "#FF9A3D" : light(dk, .2); for (let toe = -1; toe <= 1; toe++) sball(c, k * sz * (.17 + toe * .045), sz * .295, sz * (t === "rainette" ? .025 : .018), pad, false); }
    c.globalAlpha = 1;
    // tympan
    if (t === "ouaouaron" || t === "buffle") for (const k of [-1, 1]) { c.fillStyle = dark(col, .12); c.beginPath(); c.arc(k * sz * .3, -sz * .1, sz * .055, 0, TAU); c.fill(); c.strokeStyle = dark(col, .3); c.lineWidth = 1; c.stroke(); }
    // yeux
    const ey = -sz * .21, ex = sz * .165, er = sz * .125;
    if (t === "leo"){   // bandeau rouge noué derrière la tête, rubans qui flottent
      const hy = ey + er * .15, wv = Math.sin(tm * 5);
      for (const [a, l] of [[-.1, .2], [.08, .17]]){ c.fillStyle = "#B8293F"; c.beginPath(); c.moveTo(-sz * .33, hy - sz * .02); c.quadraticCurveTo(-sz * (.42 + l * .4), hy + sz * (a + wv * .03), -sz * (.36 + l), hy + sz * (a * 1.6 + .08 + wv * .05)); c.lineTo(-sz * (.3 + l), hy + sz * (a * 1.6 + .14 + wv * .05)); c.quadraticCurveTo(-sz * .38, hy + sz * (a + .06), -sz * .3, hy + sz * .045); c.closePath(); c.fill(); }
      c.fillStyle = "#E8413C"; c.beginPath(); c.moveTo(-sz * .36, hy - sz * .045); c.quadraticCurveTo(0, hy - sz * .1, sz * .36, hy - sz * .045); c.lineTo(sz * .35, hy + sz * .04); c.quadraticCurveTo(0, hy - sz * .01, -sz * .35, hy + sz * .04); c.closePath(); c.fill();
      c.strokeStyle = "rgba(43,33,64,.35)"; c.lineWidth = Math.max(1, sz * .015); c.stroke(); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-sz * .28, hy - sz * .06, sz * .56, sz * .014);
      sball(c, -sz * .34, hy, sz * .05, "#D63A4E", false); }
    for (const k of [-1, 1]){ sball(c, k * ex, ey, er, col); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(k * ex, ey - er * .05, er * .76, 0, TAU); c.fill();
      const iris = t === "rainette" && o.path === "B" ? "#FF2E4D" : IRIS[t] || "#C9A23A", ix = k * ex + er * .12 * (o.face < 0 ? 1 : 1), iy = ey + er * .05;
      const ig = c.createRadialGradient(ix, iy, 0, ix, iy, er * .52); ig.addColorStop(0, light(iris, .35)); ig.addColorStop(1, dark(iris, .15)); c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, er * .52, 0, TAU); c.fill();
      c.fillStyle = "#14101F"; c.beginPath(); t === "pelobate" ? c.ellipse(ix, iy, er * .12, er * .42, 0, 0, TAU) : c.ellipse(ix, iy, er * .36, er * .26, 0, 0, TAU); c.fill();
      c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(ix + er * .2, iy - er * .2, er * .15, 0, TAU); c.fill(); c.beginPath(); c.arc(ix - er * .18, iy + er * .16, er * .07, 0, TAU); c.fill();
      c.strokeStyle = dark(col, .35); c.lineWidth = Math.max(1, sz * .02); c.beginPath(); c.arc(k * ex, ey, er * .9, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    // Léo : sourcils décidés et bandeau rouge de héros noué sur le côté
    if (t === "leo"){ c.strokeStyle = "#2B2140"; c.lineWidth = Math.max(1.5, sz * .045); c.lineCap = "round"; for (const k of [-1, 1]){ c.beginPath(); c.moveTo(k * (ex + er * .9), ey - er * 1.08); c.lineTo(k * (ex - er * .5), ey - er * .78); c.stroke(); } }
    // narines, bouche, joues
    c.fillStyle = dark(col, .45); c.beginPath(); c.arc(-sz * .045, -sz * .085, sz * .012, 0, TAU); c.arc(sz * .045, -sz * .085, sz * .012, 0, TAU); c.fill();
    if (at > .05){ sell(c, 0, sz * .01, sz * .13, sz * .07, "#A82848", 0, false); c.fillStyle = "#FF8FAA"; c.beginPath(); c.ellipse(0, sz * .035, sz * .07, sz * .03, 0, 0, TAU); c.fill(); }
    else { c.strokeStyle = "#2B2140"; c.lineWidth = Math.max(1, sz * .025); c.lineCap = "round"; c.beginPath(); c.moveTo(-sz * .13, -sz * .035); c.quadraticCurveTo(0, sz * .06, sz * .13, -sz * .035); c.stroke(); }
    for (const k of [-1, 1]){ const cg = c.createRadialGradient(k * sz * .23, -sz * .01, 0, k * sz * .23, -sz * .01, sz * .07); cg.addColorStop(0, "rgba(255,110,150,.6)"); cg.addColorStop(1, "rgba(255,110,150,0)"); c.fillStyle = cg; c.beginPath(); c.arc(k * sz * .23, -sz * .01, sz * .07, 0, TAU); c.fill(); }
    // reflet sur le dos
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-sz * .17, -sz * .07, sz * .07, sz * .035, -.5, 0, TAU); c.fill();
    if (t === "tresor"){ const tw = Math.sin(tm * 4 + (o.ph || 0)); if (tw > .3){ c.fillStyle = `rgba(255,255,255,${tw})`; star4(c, sz * .28, -sz * .2, sz * .06 * tw); star4(c, -sz * .3, sz * .05, sz * .04 * tw); } }
    if (t === "leo") leoOutfit(c, o.outfit || "scarf", sz, tm);
    if (t === "leo"){ star5(c, 0, sz * .17, sz * .07, "#FFD23F", "#C99A12"); }
    if (false){ c.fillStyle = "#E8413C"; c.beginPath(); c.moveTo(-sz * .22, sz * .1); c.quadraticCurveTo(0, sz * .2, sz * .22, sz * .1); c.lineTo(sz * .2, sz * .16); c.quadraticCurveTo(0, sz * .26, -sz * .2, sz * .16); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(sz * .14, sz * .17); c.lineTo(sz * (.3 + Math.sin(tm * 6) * .03), sz * .3); c.lineTo(sz * .22, sz * .32); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-sz * .15, sz * .14, sz * .3, sz * .015); }
    if (o.hat && o.hat !== "none") hat(c, o.hat, 0, -sz * .32, sz);
    c.restore();
    // niveau
    if (o.lvl != null && (o.lvl > 0 || o.tier)){ const n = o.lvl + (o.tier || 0); for (let i = 0; i < n; i++){ const px = x - (n - 1) * sz * .075 + i * sz * .15, py = y + sz * .43;
      sball(c, px, py, sz * .058, i >= o.lvl ? (o.path === "A" ? "#FF5C8A" : "#5C8BFF") : "#FFD84D"); } }
  }
  /* tenues de Léo (dessinées par-dessus le corps) */
  function leoOutfit(c, k, sz, tm){
    if (k === "cape"){ c.fillStyle = "#C42F52"; for (const s of [-1, 1]){ c.beginPath(); c.moveTo(s * sz * .2, sz * .08); c.quadraticCurveTo(s * sz * (.48 + Math.sin(tm * 3) * .03), sz * .2, s * sz * .42, sz * .4); c.lineTo(s * sz * .26, sz * .3); c.closePath(); c.fill(); }
    }
    if (k === "helmet"){ c.fillStyle = "#7A4A2A"; c.beginPath(); c.arc(0, -sz * .24, sz * .2, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(-sz * .07, -sz * .33, sz * .06, sz * .025, -.4, 0, TAU); c.fill();
      c.fillStyle = "#3B2A1A"; c.beginPath(); c.moveTo(-sz * .03, -sz * .4); c.quadraticCurveTo(0, -sz * .58, sz * .07, -sz * .55); c.lineTo(sz * .03, -sz * .4); c.closePath(); c.fill(); }
    if (k === "lily"){ c.fillStyle = "#4FA85A"; c.beginPath(); c.ellipse(0, -sz * .34, sz * .2, sz * .06, 0, 0, TAU); c.fill(); c.fillStyle = "#3E8A48"; c.fillRect(-sz * .01, -sz * .4, sz * .02, sz * .06);
      for (let p = 0; p < 6; p++){ const a = p / 6 * TAU; c.fillStyle = p % 2 ? "#FF9FC2" : "#FFC2D8"; c.beginPath(); c.ellipse(Math.cos(a) * sz * .05, -sz * .4 + Math.sin(a) * sz * .025, sz * .045, sz * .025, a, 0, TAU); c.fill(); } circ(c, 0, -sz * .4, sz * .025, "#FFD23F"); }
    if (k === "goggles"){ c.strokeStyle = "#2B6F9E"; c.lineWidth = sz * .03; c.beginPath(); c.moveTo(-sz * .32, -sz * .18); c.lineTo(sz * .32, -sz * .18); c.stroke();
      for (const s of [-1, 1]){ c.fillStyle = "rgba(111,211,255,.45)"; c.strokeStyle = "#2B6F9E"; c.lineWidth = sz * .025; c.beginPath(); c.arc(s * sz * .15, -sz * .2, sz * .1, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(s * sz * .15 - sz * .03, -sz * .23, sz * .025, 0, TAU); c.fill(); } }
    if (k === "laurel"){ for (const s of [-1, 1]) for (let i = 0; i < 5; i++){ const a = Math.PI * (s < 0 ? 1.1 + i * .12 : 1.9 - i * .12); c.fillStyle = i % 2 ? "#5FAE3A" : "#7BC94A"; c.beginPath(); c.ellipse(Math.cos(a) * sz * .24, -sz * .16 + Math.sin(a) * sz * .2, sz * .05, sz * .022, a + Math.PI / 2, 0, TAU); c.fill(); } circ(c, 0, -sz * .4, sz * .03, "#FFD23F"); }
    if (k === "lantern"){ const gx = sz * .36, gy = sz * .12, gl = .6 + .4 * Math.sin(tm * 4); const g = c.createRadialGradient(gx, gy, 0, gx, gy, sz * .3); g.addColorStop(0, `rgba(255,245,140,${.6 * gl})`); g.addColorStop(1, "rgba(255,245,140,0)"); c.fillStyle = g; c.fillRect(gx - sz * .3, gy - sz * .3, sz * .6, sz * .6);
      c.strokeStyle = "#5A4A2E"; c.lineWidth = sz * .015; c.beginPath(); c.moveTo(sz * .26, sz * .02); c.lineTo(gx, gy - sz * .06); c.stroke(); c.fillStyle = "#C99A12"; c.fillRect(gx - sz * .045, gy - sz * .07, sz * .09, sz * .02); c.fillStyle = `rgba(255,236,120,${.8 + .2 * gl})`; c.beginPath(); c.ellipse(gx, gy, sz * .045, sz * .06, 0, 0, TAU); c.fill(); c.fillStyle = "#C99A12"; c.fillRect(gx - sz * .045, gy + sz * .05, sz * .09, sz * .02); }
  }
  function star5(c, x, y, r, col, line){ c.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); if (line){ c.strokeStyle = line; c.lineWidth = Math.max(1, r * .18); c.stroke(); } }
  function star4(c, x, y, r){ c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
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
    if (t === "fourmi" || t === "soldat" && false){ legs(c, s, wob, "#3B1F14"); sball(c, 0, s * .28, s * .17, "#7A2E1C"); sball(c, 0, 0, s * .13, "#8A3520"); sball(c, 0, -s * .26, s * .2, "#9C3B22"); antenna(c, s, "#3B1F14"); }
    else if (t === "scarabee" || t === "grosScarabee" || t === "bousier"){
      const col = t === "bousier" ? "#4A3A7A" : t === "grosScarabee" ? "#7A4A2A" : "#2F7A6A"; legs(c, s, wob, "#1E1A2E");
      sell(c, 0, s * .05, s * .36, s * .42, col); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -s * .2); c.lineTo(0, s * .45); c.stroke();
      sell(c, -s * .12, -s * .05, s * .08, s * .18, "rgba(255,255,255,.3)"); sball(c, 0, s * -.38, s * .17, "#1E1A2E");
      if (t === "grosScarabee"){ c.fillStyle = "#1E1A2E"; c.beginPath(); c.moveTo(-s * .06, -s * .5); c.lineTo(0, -s * .78); c.lineTo(s * .06, -s * .5); c.fill(); }
      if (t === "bousier"){ c.rotate(-ang); sell(c, 0, -s * .55, s * .26, s * .08, "#2B2140"); c.fillStyle = "#2B2140"; c.fillRect(-s * .17, -s * .78, s * .34, s * .24); c.fillStyle = "#FFD23F"; c.fillRect(-s * .17, -s * .62, s * .34, s * .05); sball(c, s * .2, s * .1, s * .07, "#FFD23F"); }
    }
    else if (t === "mouche" || t === "moustique"){
      const mos = t === "moustique"; c.globalAlpha *= .7; const wf = .4 + Math.abs(wob) * .4;
      sell(c, -s * .22, -s * .02, s * .25 * wf + s * .05, s * .14, "#E8F6FF", -.6); sell(c, s * .22, -s * .02, s * .25 * wf + s * .05, s * .14, "#E8F6FF", .6); c.globalAlpha = e.camo && !e.rev ? .28 : 1;
      if (mos){ c.strokeStyle = "#3B3350"; c.lineWidth = 1; for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 3; j++){ c.beginPath(); c.moveTo(0, -s * .05 + j * s * .1); c.lineTo(k * s * .45, s * .1 + j * s * .18); c.stroke(); }
        sell(c, 0, s * .15, s * .07, s * .25, "#5A4E70"); sball(c, 0, -s * .17, s * .1, "#3B3350"); c.strokeStyle = "#3B3350"; c.beginPath(); c.moveTo(0, -s * .25); c.lineTo(0, -s * .45); c.stroke(); }
      else { sell(c, 0, s * .1, s * .17, s * .22, "#4A4A55"); sball(c, 0, -s * .14, s * .14, "#3A3A44"); sball(c, -s * .08, -s * .2, s * .07, "#E8413C"); sball(c, s * .08, -s * .2, s * .07, "#E8413C"); }
    }
    else if (t === "porteuse"){ legs(c, s, wob, "#3B1F14"); sball(c, 0, s * .28, s * .17, "#7A2E1C"); sball(c, 0, 0, s * .13, "#8A3520"); sball(c, 0, -s * .26, s * .2, "#9C3B22"); antenna(c, s, "#3B1F14");
      sell(c, 0, s * .1, s * .2, s * .14, "#F2E3B8"); sball(c, -s * .07, s * .08, s * .05, "#D9C690"); sball(c, s * .07, s * .12, s * .05, "#D9C690"); }
    else if (t === "coccinelle"){ legs(c, s, wob, "#1E1A2E"); sball(c, 0, -s * .3, s * .15, "#1E1A2E"); sell(c, 0, s * .05, s * .34, s * .36, "#E8413C");
      c.strokeStyle = "#1E1A2E"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(0, s * .41); c.stroke(); [[-.16, -.08], [.16, -.08], [-.2, .15], [.2, .15], [-.08, .28], [.08, .28]].forEach(([a, b]) => sball(c, a * s, b * s, s * .055, "#1E1A2E"));
      sell(c, -s * .12, -s * .1, s * .06, s * .1, "rgba(255,255,255,.4)"); sball(c, -s * .06, -s * .36, s * .035, "#fff"); sball(c, s * .06, -s * .36, s * .035, "#fff"); }
    else if (t === "araignee"){ c.strokeStyle = "#2B2140"; c.lineWidth = Math.max(1.2, s * .05); c.lineCap = "round";
      for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 4; j++){ const sw = (j % 2 ? wob : -wob) * s * .05, y0 = -s * .12 + j * s * .1; c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(k * s * .3, y0 - s * .2, k * s * .5, y0 + s * .1 + sw); c.stroke(); }
      sball(c, 0, s * .18, s * .26, "#5A3E8C"); sball(c, 0, -s * .14, s * .15, "#3B2A5C"); c.fillStyle = "#FFD84D"; c.beginPath(); c.moveTo(0, s * .05); c.lineTo(s * .08, s * .18); c.lineTo(0, s * .31); c.lineTo(-s * .08, s * .18); c.closePath(); c.fill();
      [[-.06, -.2], [.06, -.2], [-.1, -.13], [.1, -.13]].forEach(([a, b]) => sball(c, a * s, b * s, s * .03, "#FF5C7A")); }
    else if (t === "chenille"){ for (let k = 3; k >= 0; k--) sball(c, Math.sin(time * 6 + k) * s * .05, s * (.33 - k * .2) * -1 + s * .2, s * .16, k % 2 ? "#7DD35A" : "#5DBB44"); c.rotate(-ang); sball(c, -s * .05, -s * .45, s * .03, INK); sball(c, s * .05, -s * .45, s * .03, INK); }
    else if (t === "papillon"){ const wf = .5 + Math.abs(wob) * .5; sell(c, -s * .25 * wf, -s * .08, s * .26 * wf, s * .22, "#FF8FC2"); sell(c, s * .25 * wf, -s * .08, s * .26 * wf, s * .22, "#FF8FC2"); sell(c, -s * .2 * wf, s * .18, s * .18 * wf, s * .15, "#B79CFF"); sell(c, s * .2 * wf, s * .18, s * .18 * wf, s * .15, "#B79CFF");
      sell(c, 0, s * .05, s * .05, s * .3, INK); }
    else if (t === "phasme" || t === "mante"){ const col = t === "mante" ? "#6DBF4A" : "#8B7A4A"; c.strokeStyle = col; c.lineWidth = s * (t === "mante" ? .12 : .08); c.lineCap = "round";
      c.beginPath(); c.moveTo(0, -s * .5); c.lineTo(0, s * .5); c.stroke(); c.lineWidth = s * .04;
      for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 3; j++){ c.beginPath(); c.moveTo(0, -s * .1 + j * s * .2); c.lineTo(k * s * .38, -s * .2 + j * s * .3 + wob * s * .03); c.stroke(); }
      if (t === "mante"){ c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(-s * .25, -s * .55); c.moveTo(0, -s * .3); c.lineTo(s * .25, -s * .55); c.stroke(); sball(c, 0, -s * .55, s * .12, col); } }
    else if (t === "courtiliere"){ legs(c, s, wob, "#3B2A1A"); sell(c, 0, s * .1, s * .2, s * .35, "#8A6236"); sball(c, 0, -s * .3, s * .17, "#6B4A2A");
      sell(c, -s * .25, -s * .38, s * .12, s * .08, "#5A3A1E"); sell(c, s * .25, -s * .38, s * .12, s * .08, "#5A3A1E"); }
    else { // guêpes, frelons, reine
      const big = t === "frelon" || t === "reine", col = big ? "#E8A317" : "#FFC83D"; c.globalAlpha *= .7; const wf = .4 + Math.abs(wob) * .4;
      sell(c, -s * .3, -s * .1, s * .3 * wf + s * .05, s * .14, "#EAF6FF", -.5); sell(c, s * .3, -s * .1, s * .3 * wf + s * .05, s * .14, "#EAF6FF", .5); c.globalAlpha = e.camo && !e.rev ? .28 : 1;
      sell(c, 0, s * .22, s * .18, s * .3, col); c.fillStyle = INK; for (let k = 0; k < 3; k++) c.fillRect(-s * .17, s * (.08 + k * .13), s * .34, s * .05);
      sball(c, 0, -s * .12, s * .13, INK); sball(c, 0, -s * .3, s * .14, col); sball(c, -s * .07, -s * .34, s * .05, INK); sball(c, s * .07, -s * .34, s * .05, INK);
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
    // barre de vie (toujours visible pour les gros, sinon dès la première blessure) + icônes d'état
    const big = B.boss || B.mini, by = y - s * .6;
    if (e.hp < e.max || big){ const w = big ? Math.max(cs * .95, s * 1.05) : Math.max(cs * .6, s * .85), h = B.boss ? 8 : big ? 6 : 5, f = Math.max(0, e.hp / e.max);
      c.fillStyle = "rgba(255,255,255,.9)"; roundRect(c, x - w / 2 - 1.5, by - h - 1.5, w + 3, h + 3, 3); c.fill();
      c.fillStyle = "rgba(43,33,64,.55)"; roundRect(c, x - w / 2, by - h, w, h, 2); c.fill();
      c.fillStyle = (typeof CB_MODE !== "undefined" && CB_MODE) ? (e.poison ? "#B07CFF" : f > .5 ? "#3D9BFF" : f > .25 ? "#FFB000" : "#FF6A00") : e.poison ? "#58D16A" : f > .5 ? "#6BE36B" : f > .25 ? "#FFC83D" : "#FF5C5C"; if (f > 0){ roundRect(c, x - w / 2, by - h, Math.max(2, w * f), h, 2); c.fill(); }
      if (e.poison){ c.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < 3; k++) c.fillRect(x - w / 2 + ((time * 20 + k * w / 3) % (w * f || 1)), by - h, 2, h); } }
    const icons = []; if (e.poison) icons.push(["#3FBF4F", "☠"]); if (e.slow > 0 || e.frz > 0) icons.push(["#3FA9D6", "❄"]); if (e.vuln) icons.push(["#E8A317", "⚡"]); if (e.armor > 0 && !e.under) icons.push(["#7A7F99", e.armor]);
    if (icons.length){ const r = Math.max(5, cs * .1), y0 = by - (e.hp < e.max || big ? (B.boss ? 8 : big ? 6 : 5) + 3 : 0) - r - 1, x0 = x - (icons.length - 1) * r * 1.1;
      c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 ${r * 1.2}px Fredoka, sans-serif`;
      icons.forEach(([col, ch], k) => { const ix = x0 + k * r * 2.2; circ(c, ix, y0, r + 1.2, "#fff"); circ(c, ix, y0, r, col); c.fillStyle = "#fff"; c.fillText(ch, ix, y0 + .5); }); c.textBaseline = "alphabetic"; }
  }
  function legs(c, s, wob, col){ c.strokeStyle = col; c.lineWidth = Math.max(1, s * .05); c.lineCap = "round"; for (let k = -1; k <= 1; k += 2) for (let j = 0; j < 3; j++){ const sw = (j % 2 ? wob : -wob) * s * .06; c.beginPath(); c.moveTo(0, -s * .12 + j * s * .14); c.lineTo(k * s * .35, -s * .2 + j * s * .2 + sw); c.stroke(); } }
  function antenna(c, s, col){ c.strokeStyle = col; c.lineWidth = Math.max(1, s * .04); c.beginPath(); c.moveTo(-s * .06, -s * .4); c.lineTo(-s * .16, -s * .58); c.moveTo(s * .06, -s * .4); c.lineTo(s * .16, -s * .58); c.stroke(); }

  /* ---------- portraits des personnages ---------- */
  function portrait(c, who, s){
    c.save(); c.clearRect(0, 0, s, s);
    if (who === "leo" || who === "crapo"){
      frog(c, who === "leo" ? "leo" : "ouaouaron", s / 2, s * .62, s * (who === "leo" ? .8 : .95), { hat: "none" });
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

  return { THEMES, background, ambient, mapBg, lotusPad, leafBig, crystalBig, reeds, mushroom, frog, sball, sell, light, dark, bug, frogIcon, bugIcon, portraitIcon, roundRect, circ, ell, hash };
})();
