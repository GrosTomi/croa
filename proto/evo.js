/* ============ Planche de proposition : apparence des grenouilles selon leurs améliorations ============ */
"use strict";
const { sball, sell, circ, ell, light, dark, hash } = RND, TAU = Math.PI * 2;
const tri = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const line = (c, pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const bolt = (c, x, y, s, col) => tri(c, [[x, y - s], [x + s * .5, y - s * .1], [x + s * .1, y - s * .05], [x + s * .35, y + s], [x - s * .45, y - s * .05], [x - s * .05, y - s * .12]], col);
const leaf = (c, x, y, l, w, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -w, l, 0); c.quadraticCurveTo(l * .5, w, 0, 0); c.fill(); c.strokeStyle = dark(col, .25); c.lineWidth = Math.max(.6, w * .15); c.beginPath(); c.moveTo(0, 0); c.lineTo(l * .9, 0); c.stroke(); c.restore(); };
const drop = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r * 1.1, y - r * .2, x, y + r); c.quadraticCurveTo(x - r * 1.1, y - r * .2, x, y - r * 1.6); c.fill(); circ(c, x - r * .3, y - r * .2, r * .25, "rgba(255,255,255,.7)"); };
const glow = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const star = (c, x, y, r, col) => { c.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); };
const ring = (c, x, y, rx, ry, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke(); };
const collar = (c, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-s * .24, s * .06); c.quadraticCurveTo(0, s * .17, s * .24, s * .06); c.lineTo(s * .22, s * .12); c.quadraticCurveTo(0, s * .23, -s * .22, s * .12); c.closePath(); c.fill(); };
const band = (c, s, col, y = -.13) => { c.fillStyle = col; c.beginPath(); c.moveTo(-s * .35, s * (y - .03)); c.quadraticCurveTo(0, s * (y - .08), s * .35, s * (y - .03)); c.lineTo(s * .34, s * (y + .03)); c.quadraticCurveTo(0, s * (y - .01), -s * .34, s * (y + .03)); c.closePath(); c.fill(); };

/* Pour chaque grenouille : couleurs par voie, et accessoires derrière (back) / devant (front) selon le stade.
   st = { lvl: 0-2, p: null | "A" | "B", tier: 1-2 } */
const EVO = {
  rainette: {
    pal: { A: ["#B5E63A", "#6E9E1A", "#F6FFC8"], B: ["#2FA35A", "#16603A", "#D8F2C4"] },
    back(c, s, st, t){
      if (st.p === "A"){ for (let i = 0; i < 3 + st.tier * 2; i++){ const y = -s * .2 + i * s * .1, l = s * (.25 + (i % 2) * .15); line(c, [[-s * .45 - l, y], [-s * .45, y]], `rgba(255,236,80,${.5 + .3 * Math.sin(t * 9 + i)})`, Math.max(1.5, s * .025)); }
        if (st.tier >= 2) glow(c, 0, 0, s * .7, "255,236,80", .45 + .15 * Math.sin(t * 8)); }
      if (st.p === "B" && st.tier >= 2) for (let i = 0; i < 9; i++){ const a = Math.PI * (.95 + i * .14); leaf(c, Math.cos(a) * s * .3, s * .05 + Math.sin(a) * s * .25, s * .26, s * .08, a + Math.PI, i % 2 ? "#3E8A3A" : "#5FAE4A"); }
    },
    front(c, s, st, t){
      if (st.lvl >= 1) collar(c, s, "#4FA85A"); if (st.lvl >= 1) leaf(c, s * .02, s * .15, s * .12, s * .045, .3, "#7BD35A");
      if (st.lvl >= 2) leaf(c, -s * .02, -s * .31, s * .16, s * .06, -2.3, "#5FAE4A");
      if (st.p === "A"){ bolt(c, -s * .25, s * .0, s * .06, "#FFE14D"); bolt(c, s * .25, s * .0, s * .06, "#FFE14D");
        if (st.tier >= 2){ for (let i = 0; i < 5; i++) tri(c, [[-s * .14 + i * s * .07, -s * .31], [-s * .1 + i * s * .07, -s * (.45 + (i % 2) * .08)], [-s * .07 + i * s * .07, -s * .31]], i % 2 ? "#FFE14D" : "#FFC21A");
          for (let i = 0; i < 4; i++){ const a = t * 4 + i * 1.6; bolt(c, Math.cos(a) * s * .52, Math.sin(a) * s * .35, s * .05, "#FFF27A"); } } }
      if (st.p === "B"){ c.strokeStyle = "#2B2140"; c.lineWidth = s * .025; c.beginPath(); c.arc(s * .165, -s * .21, s * .13, 0, TAU); c.stroke(); line(c, [[s * .29, -s * .21], [s * .38, -s * .26]], "#2B2140", s * .025);
        circ(c, s * .165, -s * .21, s * .13, "rgba(255,40,70,.18)"); if (st.tier >= 1){ leaf(c, -s * .25, -s * .02, s * .12, s * .05, 2.6, "#3E8A3A"); leaf(c, s * .2, s * .05, s * .1, s * .04, .5, "#3E8A3A"); }
        if (st.tier >= 2){ line(c, [[-s * .2, -s * .3], [-s * .26, -s * .55]], "#2B2140", s * .02); circ(c, -s * .26, -s * .56, s * .03, "#FF2E4D"); line(c, [[s * .3, -s * .21], [s * .9, -s * .1]], `rgba(255,40,70,${.4 + .3 * Math.sin(t * 6)})`, s * .015); circ(c, s * .9, -s * .1, s * .025, "#FF2E4D"); } }
    } },
  verre: {
    pal: { A: ["#BFE6FF", "#5E9FD0", "#F2FAFF"], B: ["#D5F25A", "#86A82A", "#F8FFD6"] },
    back(c, s, st, t){
      if (st.p === "A" && st.tier >= 2){ glow(c, 0, 0, s * .7, "190,230,255", .55); for (let i = 0; i < 6; i++){ const a = t * 1.2 + i * 1.05, x = Math.cos(a) * s * .5, y = Math.sin(a) * s * .3; c.strokeStyle = "#E8F6FF"; c.lineWidth = s * .015; for (let k = 0; k < 3; k++){ const b = k * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(b) * s * .04, y - Math.sin(b) * s * .04); c.lineTo(x + Math.cos(b) * s * .04, y + Math.sin(b) * s * .04); c.stroke(); } } }
      if (st.p === "B"){ c.fillStyle = "rgba(190,230,60,.5)"; c.beginPath(); c.ellipse(0, s * .33, s * (.3 + st.tier * .1), s * (.08 + st.tier * .02), 0, 0, TAU); c.fill(); for (let i = 0; i < st.tier * 3; i++){ const k = (t * .5 + i * .37) % 1; circ(c, (hash(i, 3) - .5) * s * .6, s * .3 - k * s * .2, s * .025 * (1 - k), `rgba(200,240,80,${1 - k})`); }
        if (st.tier >= 2) for (let i = 0; i < 3; i++){ const k = (t * .3 + i / 3) % 1; c.globalAlpha = (1 - k) * .5; circ(c, (i - 1) * s * .25, -s * .35 - k * s * .4, s * (.08 + k * .08), "#B8E04A"); c.globalAlpha = 1; } }
    },
    front(c, s, st, t){
      if (st.lvl >= 1) circ(c, s * .1, -s * .36 + Math.sin(t * 2) * s * .02, s * .05, "rgba(200,245,235,.75)");
      if (st.lvl >= 2){ circ(c, -s * .12, -s * .4 + Math.sin(t * 2 + 1) * s * .02, s * .035, "rgba(200,245,235,.75)"); drop(c, s * .25, s * .1, s * .035, "rgba(150,230,210,.9)"); }
      if (st.p === "A"){ for (let i = 0; i < 2 + st.tier; i++) tri(c, [[-s * .12 + i * s * .08, -s * .02], [-s * .09 + i * s * .08, -s * .14], [-s * .06 + i * s * .08, -s * .02]], "rgba(230,248,255,.9)");
        if (st.tier >= 2){ for (let i = 0; i < 5; i++) tri(c, [[-s * .2 + i * s * .1, -s * .33], [-s * .15 + i * s * .1, -s * (.48 + (i === 2 ? .08 : 0))], [-s * .1 + i * s * .1, -s * .33]], i === 2 ? "#E8F6FF" : "#BFE6FF"); c.fillStyle = "#9FD4F5"; c.fillRect(-s * .22, -s * .35, s * .44, s * .04); } }
      if (st.p === "B"){ drop(c, s * .12, s * .04 + ((t * .8) % 1) * s * .15, s * .03, "#C6F23A"); if (st.tier >= 2){ drop(c, -s * .14, s * .06 + ((t * .8 + .5) % 1) * s * .15, s * .03, "#C6F23A");
        sell(c, 0, -s * .36, s * .2, s * .07, "#B8E04A", 0, false); for (let i = 0; i < 4; i++) drop(c, -s * .15 + i * s * .1, -s * .3 + ((t + i * .3) % 1) * s * .06, s * .022, "#B8E04A"); } }
    } },
  dendrobate: {
    pal: { c: ["#3D9BFF", "#1A55B8", "#FFE14D"], A: ["#8E4FE0", "#3E1A80", "#E8D0FF"], B: ["#FF4FB8", "#9A1A6E", "#FFE1F2"] },
    back(c, s, st, t){
      if (st.p === "A"){ const r = s * (.35 + st.tier * .12); c.fillStyle = "rgba(140,80,220,.55)"; c.beginPath(); c.ellipse(0, s * .32, r, r * .3, 0, 0, TAU); c.fill(); for (let i = 0; i < st.tier * 3; i++){ const k = (t * .7 + i * .29) % 1; circ(c, (hash(i, 5) - .5) * r * 1.6, s * .32 - k * s * .05, s * .02 + k * s * .02, `rgba(200,150,255,${1 - k})`); }
        if (st.tier >= 2) glow(c, 0, s * .2, s * .6, "150,80,240", .35); }
      if (st.p === "B"){ for (let i = 0; i < 3 + st.tier * 3; i++){ const a = t * .8 + i * 1.3, k = (t * .4 + i * .17) % 1, x = Math.cos(a) * s * (.3 + k * .3), y = -s * .1 + Math.sin(a) * s * .25 - k * s * .2; c.globalAlpha = 1 - k; circ(c, x, y, s * .03, "#FF8FD2"); circ(c, x, y, s * .012, "#FFF"); c.globalAlpha = 1; } }
    },
    front(c, s, st, t){
      if (st.lvl >= 2){ line(c, [[-s * .12, s * .05], [0, s * .1], [s * .12, s * .05]], "#2B2140", s * .012); sell(c, 0, s * .15, s * .035, s * .05, "#6BE36B", 0, false); c.fillStyle = "#2B2140"; c.fillRect(-s * .02, s * .09, s * .04, s * .015); }
      if (st.p === "A"){ for (let i = 0; i < st.tier * 2; i++) drop(c, (i % 2 ? 1 : -1) * s * .19, s * .33 + ((t * .9 + i * .3) % 1) * s * .06, s * .025, "#B07BFF");
        if (st.tier >= 2){ sell(c, 0, -s * .34, s * .14, s * .06, "#6E3FC0", 0, false); circ(c, -s * .05, -s * .36, s * .03, "#B07BFF"); circ(c, s * .06, -s * .35, s * .02, "#B07BFF"); line(c, [[-s * .05, -s * .4], [-s * .05, -s * .48]], "#B07BFF", s * .02); } }
      if (st.p === "B"){ const mush = (x, y, r) => { c.fillStyle = "#FFF0F8"; c.fillRect(x - r * .25, y, r * .5, r * .7); c.fillStyle = "#E83FAE"; c.beginPath(); c.arc(x, y + r * .05, r, Math.PI, 0); c.fill(); circ(c, x - r * .35, y - r * .35, r * .18, "#FFF"); circ(c, x + r * .3, y - r * .2, r * .14, "#FFF"); };
        mush(s * .12, -s * .36, s * .07); if (st.tier >= 2){ mush(-s * .14, -s * .34, s * .06); mush(s * .3, -s * .05, s * .05); mush(-s * .3, 0, s * .045); } }
    } },
  volante: {
    pal: { A: ["#FF9A3D", "#C4561A", "#FFE3C4"], B: ["#E8453D", "#8A1E1A", "#FFD9C8"] },
    back(c, s, st, t){
      if (st.p === "B"){ for (const k of [-1, 1]) for (let i = 0; i < 3 + st.tier; i++){ const a = -.9 + i * .28; c.save(); c.scale(k, 1); leaf(c, s * .28, -s * .02, s * (.38 + st.tier * .08 - i * .03), s * .07, a + Math.sin(t * 6) * .08, i % 2 ? "#FFB347" : "#FF7A3D"); c.restore(); } }
    },
    front(c, s, st, t){
      if (st.lvl >= 1){ c.strokeStyle = "#5A3A1E"; c.lineWidth = s * .025; c.beginPath(); c.moveTo(-s * .3, -s * .31); c.lineTo(s * .3, -s * .31); c.stroke(); for (const k of [-1, 1]){ circ(c, k * s * .1, -s * .32, s * .06, "#8A5A2B"); circ(c, k * s * .1, -s * .32, s * .045, "rgba(160,220,255,.8)"); } }
      if (st.lvl >= 2){ line(c, [[-s * .22, s * .08], [s * .22, s * .08]], "#FFF", s * .04); tri(c, [[s * .18, s * .09], [s * .42, s * .2 + Math.sin(t * 7) * s * .03], [s * .3, s * .1]], "#FFF"); }
      if (st.p === "A"){ sell(c, 0, -s * .33, s * .18, s * .08, "#6B4A2A", 0, false); c.fillStyle = "#4A3220"; c.fillRect(-s * .2, -s * .3, s * .4, s * .03);
        const n = st.tier * 2; for (let i = 0; i < n; i++){ const a = t * 1.5 + i * TAU / n, x = Math.cos(a) * s * .55, y = -s * .05 + Math.sin(a) * s * .32; RND.frog(c, "volante", x, y, s * .28, { time: t, face: Math.cos(a) > 0 ? -1 : 1 }); }
        if (st.tier >= 2){ line(c, [[-s * .32, -s * .3], [-s * .32, -s * .6]], "#5A3A1E", s * .015); tri(c, [[-s * .32, -s * .6], [-s * .15, -s * .55], [-s * .32, -s * .5]], "#FFD84D"); } }
      if (st.p === "B"){ for (let i = 0; i < 3 + st.tier; i++) tri(c, [[-s * .06 + i * s * .03, -s * .3], [-s * .02 + i * s * .03 - s * .08, -s * (.42 + i * .03)], [s * .0 + i * s * .03, -s * .3]], i % 2 ? "#FFD84D" : "#E8453D");
        if (st.tier >= 2){ ring(c, 0, s * .14, s * .08, s * .08, "#FFF", s * .015); ring(c, 0, s * .14, s * .04, s * .04, "#FFF", s * .015); circ(c, 0, s * .14, s * .012, "#FFF"); } }
    } },
  tresor: {
    pal: { A: ["#FFE36B", "#C99A12", "#E8F8FF"], B: ["#C9E04A", "#7A8A1A", "#FFF6CF"] },
    back(c, s, st, t){
      if (st.p === "A") for (let i = 0; i < st.tier * 4; i++){ const a = t * 1.3 + i * TAU / (st.tier * 4); drop(c, Math.cos(a) * s * .5, -s * .05 + Math.sin(a) * s * .32, s * .03, "#6FD3FF"); }
      if (st.p === "B" && st.tier >= 2) glow(c, 0, 0, s * .75, "255,230,100", .4);
    },
    front(c, s, st, t){
      if (st.lvl >= 1){ line(c, [[-s * .1, s * .05], [0, s * .1], [s * .1, s * .05]], "#C99A12", s * .015); circ(c, 0, s * .13, s * .045, "#FFD23F"); circ(c, 0, s * .13, s * .03, "#FFE77A"); }
      if (st.lvl >= 2){ sell(c, s * .3, s * .22, s * .08, s * .07, "#B5835A", 0, false); line(c, [[s * .26, s * .16], [s * .34, s * .16]], "#7A4A2A", s * .015); drop(c, s * .3, s * .22, s * .025, "#6FD3FF"); }
      if (st.p === "A"){ for (let i = 0; i < 2 + st.tier * 2; i++){ const k = (t * 1.2 + i / (2 + st.tier * 2)) % 1, side = i % 2 ? 1 : -1; drop(c, side * s * k * .3, -s * .35 - Math.sin(k * Math.PI) * s * .25 + k * s * .2, s * .025, "#6FD3FF"); }
        if (st.tier >= 2){ c.fillStyle = "#FFC2D8"; c.beginPath(); c.moveTo(-s * .12, -s * .3); c.quadraticCurveTo(0, -s * .5, s * .12, -s * .3); c.closePath(); c.fill(); for (let i = -2; i <= 2; i++) line(c, [[0, -s * .31], [i * s * .05, -s * .42]], "#E890B0", s * .01); } }
      if (st.p === "B"){ const clover = (x, y, r) => { for (let i = 0; i < 4; i++){ const a = i * Math.PI / 2 + .78; circ(c, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .5, "#3FAE4A"); } line(c, [[x, y], [x + r * .3, y + r]], "#2E7A3A", r * .15); };
        clover(s * .08, -s * .37, s * .08); if (st.tier >= 2){ c.strokeStyle = "#9AA2AC"; c.lineWidth = s * .04; c.beginPath(); c.arc(-s * .3, s * .2, s * .07, Math.PI * .1, Math.PI * .9, true); c.stroke();
          for (let i = 0; i < 5; i++){ const a = t * 2 + i * 1.25; star(c, Math.cos(a) * s * .48, -s * .05 + Math.sin(a) * s * .3, s * .03, "#FFF27A"); } } }
    } },
  ouaouaron: {
    pal: { A: ["#A0AE44", "#66722A", "#F2EEC0"], B: ["#5E8A6A", "#2E5A3E", "#E2EEDA"] },
    back(c, s, st, t){ if (st.p === "B" && st.tier >= 2){ line(c, [[-s * .2, s * .1], [-s * .55, -s * .45]], "#8A5A2B", s * .03); tri(c, [[-s * .55, -s * .45], [-s * .5, -s * .58], [-s * .62, -s * .5]], "#9AA2AC"); } },
    front(c, s, st, t){
      const bib = (col) => { c.fillStyle = col; c.beginPath(); c.moveTo(-s * .14, s * .04); c.lineTo(s * .14, s * .04); c.lineTo(s * .1, s * .24); c.quadraticCurveTo(0, s * .3, -s * .1, s * .24); c.closePath(); c.fill(); };
      if (st.lvl >= 1) bib("#FFFFFF"); if (st.lvl >= 2){ c.fillStyle = "#E8413C"; for (let i = 0; i < 3; i++) c.fillRect(-s * .12, s * (.08 + i * .06), s * .24, s * .025); }
      if (st.p === "A"){ sell(c, 0, s * .2, s * (.22 + st.tier * .05), s * (.13 + st.tier * .03), "#F2EEC0", 0, false); circ(c, 0, s * .22, s * .015, "#B5A46A");
        if (st.tier >= 2){ c.fillStyle = "#FFF"; c.fillRect(-s * .12, -s * .38, s * .24, s * .1); [-1, 0, 1].forEach(k => circ(c, k * s * .09, -s * .45, s * .085, "#FFF")); c.strokeStyle = "#DDD"; c.lineWidth = 1; c.strokeRect(-s * .12, -s * .31, s * .24, s * .03); } }
      if (st.p === "B"){ line(c, [[0, s * .0], [s * .25, s * .05], [s * .42, s * .02]], "#FF6F95", s * .05); tri(c, [[s * .42, -s * .04], [s * .52, s * .02], [s * .42, s * .08]], "#9AA2AC");
        if (st.tier >= 1){ c.fillStyle = "#FFF"; c.beginPath(); c.ellipse(0, -s * .33, s * .17, s * .06, 0, 0, TAU); c.fill(); c.fillStyle = "#2B4A8A"; c.fillRect(-s * .17, -s * .34, s * .34, s * .025); }
        if (st.tier >= 2){ c.fillStyle = "#1E2A4A"; c.beginPath(); c.ellipse(0, -s * .34, s * .19, s * .07, 0, Math.PI, 0); c.fill(); c.fillRect(-s * .2, -s * .35, s * .4, s * .04); circ(c, 0, -s * .38, s * .025, "#FFD23F"); } }
    } },
  buffle: {
    pal: { A: ["#B07A44", "#6E4A22", "#F2DCC0"], B: ["#D99A4B", "#9A5E26", "#FFE9CC"] },
    back(c, s, st, t){
      if (st.p === "A"){ for (let i = 0; i < st.tier; i++){ const k = ((t * .8 + i * .5) % 1); ring(c, 0, s * .32, s * (.3 + k * .4), s * (.08 + k * .12), `rgba(232,195,138,${1 - k})`, s * .025); }
        line(c, [[-s * .4, s * .34], [-s * .3, s * .3], [-s * .35, s * .38]], "#5A3A1E", s * .015); line(c, [[s * .4, s * .34], [s * .28, s * .31], [s * .33, s * .4]], "#5A3A1E", s * .015); }
      if (st.p === "B" && st.tier >= 2){ c.fillStyle = "#C42F52"; c.beginPath(); c.moveTo(-s * .25, -s * .05); c.quadraticCurveTo(-s * .55, s * .2, -s * (.5 + Math.sin(t * 4) * .03), s * .38); c.lineTo(s * .5, s * .38); c.quadraticCurveTo(s * .55, s * .2, s * .25, -s * .05); c.closePath(); c.fill(); }
    },
    front(c, s, st, t){
      if (st.lvl >= 1) for (const k of [-1, 1]) sell(c, k * s * .17, s * .22, s * .05, s * .03, "#E8413C", 0, false);
      if (st.lvl >= 2) band(c, s, "#FFFFFF", -.14);
      if (st.p === "A"){ c.fillStyle = "#3B3B6E"; c.fillRect(-s * .3, s * .17, s * .6, s * .07); c.fillStyle = "#2B2B55"; c.fillRect(-s * .05, s * .17, s * .1, s * .14);
        if (st.tier >= 2) for (const k of [-1, 1]){ sell(c, k * s * .3, -s * .05, s * .09, s * .07, "#8A929C", k * .4); sell(c, k * s * .26, -s * .13, s * .06, s * .05, "#9AA2AC", k * .4); } }
      if (st.p === "B"){ for (const k of [-1, 1]){ c.strokeStyle = "#9AA2AC"; c.lineWidth = s * .02; c.beginPath(); for (let i = 0; i <= 8; i++){ const x = k * s * (.33 + (i % 2) * .05), y = s * (.3 + i * .025); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
        if (st.tier >= 2){ star(c, 0, s * .14, s * .07, "#FFD23F"); band(c, s, "#C42F52", -.14); } }
    } },
  pelobate: {
    pal: { A: ["#9A86C8", "#5E4A8A", "#E6DDF8"], B: ["#C08AD8", "#7A3FA3", "#F2E2FA"] },
    back(c, s, st, t){
      if (st.p === "A"){ for (let i = 0; i < 4 + st.tier * 2; i++) sell(c, (hash(i, 9) - .5) * s * .9, s * .32 + hash(i, 8) * s * .05, s * (.04 + hash(i, 7) * .04), s * .03, "#8A7A6A", 0, false);
        if (st.tier >= 2) for (let i = 0; i < 4; i++) tri(c, [[-s * .25 + i * s * .15, -s * .1], [-s * .2 + i * s * .15, -s * (.45 + (i % 2) * .1)], [-s * .15 + i * s * .15, -s * .1]], i % 2 ? "#A8E6FF" : "#C59BFF"); }
      if (st.p === "B"){ c.fillStyle = "#8A6236"; c.beginPath(); c.ellipse(s * .05, s * .33, s * (.38 + st.tier * .08), s * .1, 0, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) circ(c, (hash(i, 4) - .5) * s * .8, s * .3 + hash(i, 5) * s * .04, s * .03, "#6B4A2A"); }
    },
    front(c, s, st, t){
      if (st.lvl >= 1) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) tri(c, [[k * s * (.13 + i * .04), s * .28], [k * s * (.15 + i * .04), s * .36], [k * s * (.17 + i * .04), s * .28]], "#3B2A1A");
      if (st.lvl >= 2){ line(c, [[s * .3, s * .25], [s * .42, -s * .1]], "#8A5A2B", s * .025); c.strokeStyle = "#9AA2AC"; c.lineWidth = s * .03; c.beginPath(); c.arc(s * .42, -s * .03, s * .09, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      if (st.p === "A") for (const k of [-1, 1]){ sell(c, k * s * .2, s * .25, s * (.07 + st.tier * .02), s * (.06 + st.tier * .015), "#8A7A6A", 0, false); line(c, [[k * s * .18, s * .22], [k * s * .23, s * .27]], "#5A4E40", s * .01); }
      if (st.p === "B"){ c.fillStyle = "#F2C230"; c.beginPath(); c.arc(0, -s * .31, s * .19, Math.PI, 0); c.fill(); c.fillRect(-s * .22, -s * .32, s * .44, s * .035); circ(c, 0, -s * .38, s * .045, "#FFF6B0"); glow(c, 0, -s * .38, s * .2, "255,246,176", .5);
        if (st.tier >= 2) for (const k of [-1, 1]){ tri(c, [[k * s * .16, s * .2], [k * s * .3, s * .26], [k * s * .16, s * .3]], "#9AA2AC"); line(c, [[k * s * .18, s * .22], [k * s * .27, s * .26]], "#6B7380", s * .01); } }
    } }
};

function drawEvo(c, t, st, x, y, s, time){
  const F = FROGS[t], E = EVO[t], keep = [F.col, F.dark, F.belly];
  const pal = st.p ? E.pal[st.p] : st.lvl && E.pal.c ? E.pal.c : null; if (pal && (st.p ? true : st.lvl >= 1)){ const k = st.p ? Math.min(1, .55 + .45 * (st.tier - 1)) : .6; F.col = mix(keep[0], pal[0], k); F.dark = mix(keep[1], pal[1], k); F.belly = mix(keep[2], pal[2], k); }
  const sc = 1 + .05 * st.lvl + .07 * (st.tier || 0), sz = s * sc * (F.size || 1), bob = Math.sin(time * 3) * sz * .018;
  c.save(); c.translate(x, y + bob); E.back(c, sz, st, time); c.restore();
  RND.frog(c, t, x, y, s * sc, { time, face: 1, lvl: null, path: st.p, tier: st.tier });
  c.save(); c.translate(x, y + bob); E.front(c, sz, st, time); c.restore();
  [F.col, F.dark, F.belly] = keep;
}
function mix(a, b, k){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); }

const STAGES = [{ lvl: 0, p: null, tier: 0, h: "De base" }, { lvl: 1, p: null, tier: 0, h: "Amélioration 1" }, { lvl: 2, p: null, tier: 0, h: "Amélioration 2" },
  { lvl: 2, p: "A", tier: 1, h: "A · 1" }, { lvl: 2, p: "A", tier: 2, h: "A · 2" }, { lvl: 2, p: "B", tier: 1, h: "B · 1" }, { lvl: 2, p: "B", tier: 2, h: "B · 2" }];
const IDEAS = {
  rainette: ["Col et feuille", "Feuille sur la tête", "Éclairs jaunes sur les joues, traînées de vitesse", "Crête électrique, éclairs qui tournent, halo", "Monocle-viseur rouge, taches de camouflage", "Cape de feuilles, antenne, rayon laser"],
  verre: ["Une bulle flotte au-dessus", "Deux bulles, goutte de bave", "Bleu glacier, cristaux sur le dos", "Couronne de glace, flocons, aura givrée", "Vert acide, bave qui coule", "Flaque acide, bulles, vapeurs, bonnet de bave"],
  dendrobate: ["Couleurs plus vives", "Fiole de venin en collier", "Violet nuit, flaque toxique sous elle", "Flaque qui bouillonne, gouttes, bulles sur la tête", "Rose fluo, spores qui flottent", "Champignons sur le dos, nuage de spores"],
  volante: ["Lunettes d'aviateur", "Écharpe blanche au vent", "Bonnet de pilote, 2 planeuses", "4 planeuses en escadrille, fanion de chef", "Rouge faucon, grandes ailes de plumes", "Crête de faucon, viseur sur le ventre"],
  tresor: ["Pièce d'or en pendentif", "Bourse de rosée", "Gouttes qui jaillissent et tournent autour", "Coquillage-fontaine sur la tête, pluie de gouttes", "Trèfle à 4 feuilles", "Fer à cheval, étoiles porte-bonheur, halo doré"],
  ouaouaron: ["Bavoir", "Bavoir rayé", "Gros ventre rond", "Énorme ventre et toque de chef", "Langue-harpon, bonnet de marin", "Casquette de capitaine, harpon dans le dos"],
  buffle: ["Bracelets rouges", "Bandeau blanc", "Ceinture de sumo, ondes au sol", "Plaques de pierre, onde de choc", "Ressorts sous les pattes", "Cape de super-héros, étoile, bandeau rouge"],
  pelobate: ["Griffes noires", "Pioche", "Poings de pierre, gravats", "Gros poings, cristaux sur le dos", "Casque de mineur avec lampe, tas de terre", "Lampe + griffes de foreuse"]
};
