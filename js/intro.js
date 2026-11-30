/* ============ Croâ Défense : cinématique d'introduction (version fluide), jouée au premier « Jouer » ============ */
"use strict";
const INTRO = (() => {
  const cv = document.getElementById("introCv"), MAIN = cv.getContext("2d"); let c = MAIN; const OFF = document.createElement("canvas"), OC = OFF.getContext("2d"); let MODE = "smooth", onDone = null;
  let W = 0, H = 0, dpr = 1, t0 = 0, playing = false, done = false, lastBeat = {};
  const TOTAL = 61;
  function resize(){ dpr = Math.min(2.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; OFF.width = cv.width; OFF.height = cv.height; }
  addEventListener("resize", resize); resize();
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const H_ = RND.hash;

  /* ---------- décors ---------- */
  function sky(dawn, threat){
    const g = c.createLinearGradient(0, 0, 0, H * .5);
    const top = threat ? mixRGB([127, 211, 240], [70, 52, 100], threat) : mixRGB([40, 40, 90], [127, 211, 240], dawn), bot = threat ? mixRGB([217, 245, 239], [200, 120, 110], threat) : mixRGB([255, 170, 120], [217, 245, 239], dawn);
    g.addColorStop(0, rgbs(top)); g.addColorStop(1, rgbs(bot)); c.fillStyle = g; c.fillRect(0, 0, W, H * .5);
    const sy = lerp(H * .5, H * .14, dawn), sg = c.createRadialGradient(W * .72, sy, 0, W * .72, sy, W * .5);
    sg.addColorStop(0, `rgba(255,240,190,${.95 - threat * .5})`); sg.addColorStop(.12, `rgba(255,220,150,${.6 - threat * .3})`); sg.addColorStop(1, "rgba(255,220,150,0)"); c.fillStyle = sg; c.fillRect(0, 0, W, H * .5);
    for (let i = 0; i < 4; i++){ const x = (H_(i, 1) * W + T * 6 * (i + 1)) % (W + 160) - 80, y = H * (.06 + H_(i, 2) * .2), s = 22 + H_(i, 3) * 20; c.fillStyle = `rgba(255,255,255,${.75 - threat * .35})`;
      [[0, 0, 1], [s * .9, s * .2, .8], [-s * .9, s * .25, .75], [s * .3, -s * .4, .8]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(x + dx, y + dy, s * k, 0, 7); c.fill(); }); }
  }
  function shore(hz, threat){
    c.fillStyle = threat ? "#4E7A58" : "#6FB87A"; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += 18) c.lineTo(x, hz - 18 - Math.sin(x * .05) * 8 - H_(x, 7) * 10); c.lineTo(W, hz); c.fill();
    for (let i = 0; i < 14; i++){ const x = H_(i, 4) * W, s = 16 + H_(i, 5) * 22; c.fillStyle = threat ? "#3E6A48" : i % 2 ? "#4F9C5E" : "#5FAE6A"; c.beginPath(); c.arc(x, hz - 22 - s * .5, s, 0, 7); c.fill(); }
  }
  function water(hz, threat){
    const g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, threat ? "#6FA89C" : "#8EDFD0"); g.addColorStop(1, threat ? "#2E6A60" : "#3A9282"); c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
    c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 2; for (let i = 0; i < 40; i++){ const x = (H_(i, 8) * W + Math.sin(T + i) * 6), y = hz + 10 + H_(i, 9) * (H - hz), w = 12 + H_(i, 10) * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke(); }
  }
  function reeds(alpha = 1){ c.globalAlpha = alpha; for (let k = 0; k < 8; k++){ const side = k < 4, x = side ? W * (.02 + k * .045) : W * (.82 + (k - 4) * .045), sw = Math.sin(T * 1.1 + k) * 4, top = H - 140 - (k % 3) * 30;
      c.strokeStyle = "#2F7A3A"; c.lineWidth = 3.5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x + sw, H - 70, x + sw * 2, top); c.stroke(); RND.ell(c, x + sw * 2, top, 4.5, 13, "#8A5A2B"); } c.globalAlpha = 1; }
  function vignette(a = .35){ const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const mixRGB = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgbs = a => `rgb(${a.map(Math.round).join(",")})`;
  function tadpole(x, y, s, ang, tail = 1){ c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = "#3B2F5C"; c.beginPath(); c.moveTo(-s * .4, 0); c.quadraticCurveTo(-s * (.8 + .5 * tail), Math.sin(T * 14 + x) * s * .35 * tail, -s * (1.1 * tail + .4), 0); c.quadraticCurveTo(-s * (.8 + .5 * tail), -Math.sin(T * 14 + x) * s * .2 * tail, -s * .4, 0); c.fill();
    RND.sball(c, 0, 0, s * .5, "#4A3A70", false); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * .2, -s * .15, s * .14, 0, 7); c.fill(); c.fillStyle = "#14101F"; c.beginPath(); c.arc(s * .24, -s * .14, s * .07, 0, 7); c.fill(); c.restore(); }
  function nest(x, y, s){ RND.sell(c, x, y + s * .1, s * .9, s * .6, "#A8743E"); c.strokeStyle = "#7A4E26"; c.lineWidth = 3; c.lineCap = "round";
    for (let k = 0; k < 16; k++){ const a = k / 16 * 6.283, r = s * (.62 + (k % 3) * .08); c.beginPath(); c.arc(x, y + s * .1, r, a, a + .9); c.stroke(); }
    const wg = c.createRadialGradient(x - s * .15, y - s * .05, 0, x, y, s * .62); wg.addColorStop(0, "#9FE3F5"); wg.addColorStop(1, "#3E9CC0"); c.fillStyle = wg; c.beginPath(); c.ellipse(x, y, s * .62, s * .36, 0, 0, 7); c.fill(); }
  function sparkle(x, y, r, a){ c.fillStyle = `rgba(255,250,200,${a})`; for (let k = 0; k < 8; k++){ const ang = k / 8 * 6.283 + T, d = r * (1 + (k % 2) * .5); c.beginPath(); c.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d, 3 + (k % 2) * 2, 0, 7); c.fill(); } }
  function bubble(x, y, text, who, a = 1, right = false){
    const fs = Math.min(19, W * .048), pad = 14, maxW = W * .62; c.font = `600 ${fs}px Fredoka, sans-serif`; const words = text.split(" "), lines = []; let cur = "";
    for (const w of words){ const tt = cur ? cur + " " + w : w; if (c.measureText(tt).width > maxW && cur){ lines.push(cur); cur = w; } else cur = tt; } if (cur) lines.push(cur);
    const bw = Math.max(...lines.map(l => c.measureText(l).width)) + pad * 2, bh = lines.length * fs * 1.3 + pad * 2 + fs, bx = clamp(x - (right ? bw : 0), 10, W - bw - 10), by = y - bh;
    c.globalAlpha = a; c.fillStyle = "rgba(43,33,64,.2)"; RND.roundRect(c, bx, by + 5, bw, bh, 20); c.fill(); c.fillStyle = "#fff"; RND.roundRect(c, bx, by, bw, bh, 20); c.fill();
    c.beginPath(); c.moveTo(clamp(x, bx + 20, bx + bw - 20) - 10, by + bh - 1); c.lineTo(clamp(x, bx + 20, bx + bw - 20) + (right ? 14 : -14), by + bh + 16); c.lineTo(clamp(x, bx + 20, bx + bw - 20) + 10, by + bh - 1); c.fill();
    c.fillStyle = CHARS[who].c; c.font = `700 ${fs * .85}px Fredoka, sans-serif`; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(CHARS[who].n, bx + pad, by + pad * .7);
    c.fillStyle = "#2B2140"; c.font = `600 ${fs}px Fredoka, sans-serif`; lines.forEach((l, i) => c.fillText(l, bx + pad, by + pad * .7 + fs * 1.1 + i * fs * 1.3)); c.globalAlpha = 1; }
  function caption(text, a){ if (a <= 0) return; const fs = Math.min(21, W * .052), maxW = W - 60; c.font = `700 ${fs}px Fredoka, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    const lines = []; let cur = ""; for (const w of text.split(" ")){ const tt = cur ? cur + " " + w : w; if (c.measureText(tt).width > maxW && cur){ lines.push(cur); cur = w; } else cur = tt; } if (cur) lines.push(cur);
    const lh = fs * 1.3, bw = Math.max(...lines.map(l => c.measureText(l).width)) + 36, bh = lines.length * lh + fs * .9, by = H * .84 - bh / 2;
    c.globalAlpha = a; c.fillStyle = "rgba(43,33,64,.6)"; RND.roundRect(c, (W - bw) / 2, by, bw, bh, 18); c.fill();
    c.fillStyle = "#fff"; lines.forEach((l, i) => c.fillText(l, W / 2, by + fs * .45 + lh * (i + .5))); c.globalAlpha = 1; }
  function beat(key, fn){ if (!lastBeat[key]){ lastBeat[key] = 1; try{ fn(); }catch(e){} } }

  /* ---------- sons des personnages ---------- */
  let AC = null; const ac = () => { if (!AC){ try{ AC = SND.ctx(); }catch(e){} } return AC; };
  function blip(type, f, f2, t, d, vol, mod){ const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    if (mod){ const m = a.createOscillator(), mg = a.createGain(); m.type = "square"; m.frequency.value = mod; mg.gain.value = vol * .6; m.connect(mg); mg.connect(g.gain); m.start(t); m.stop(t + d + .02); }
    const fl = a.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f * 4; fl.Q.value = 1.2; o.connect(fl); fl.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .05); }
  function boom(){ const a = ac(); if (!a) return; const t = a.currentTime; blip("sine", 90, 30, t, 1.2, .9); blip("sawtooth", 60, 25, t, .8, .3); }
  const P = () => MODE === "silly" ? 1.6 : 1;   // les voix aiguës et pressées dans la version ridicule
  const VOICE = {
    leo:     (t, i) => blip("sawtooth", (260 + (i % 3) * 30) * P(), 180 * P(), t, .16, .22, 34),
    crapo:   (t, i) => blip("sawtooth", (120 + (i % 2) * 12) * P(), 80 * P(), t, .34, .3, 22),
    bulle:   (t, i) => { blip("sine", (500 + (i % 4) * 90) * P(), 900 * P(), t, .09, .25); blip("sine", 700 * P(), 1300 * P(), t + .07, .06, .15); },
    bousier: (t, i) => blip("sawtooth", (95 + (i % 3) * 10) * (MODE === "silly" ? .7 : 1), 85, t, .28, .25, 60)
  };
  const speaking = {};
  function talk(who, text, a, b){ const A = ac(), words = text.split(" ").length, n = Math.max(2, Math.ceil(words / 3.2)), span = (b - a) * .72; speaking[who] = { a, b: a + span + .25, n, span };
    if (!A || !VOICE[who]) return; const t = A.currentTime + .05; for (let i = 0; i < n; i++) VOICE[who](t + i * span / n, i); }
  // bouche ouverte au rythme des croassements
  function mouth(who){ const s = speaking[who]; if (!s || T < s.a || T > s.b) return 0; const k = (T - s.a) / (s.span / s.n); return (k % 1) < .45 ? .28 : 0; }
  function chime(){ const a = ac(); if (!a) return; const t = a.currentTime; [1047, 1319, 1568].forEach((f, i) => blip("sine", f, f, t + i * .06, .5, .06)); }

  /* ---------- répliques, cartons, caméra ---------- */
  let punch = 0, punchT = -9;
  const fadeIn = (a, b) => clamp(Math.min((T - a) / (MODE === "smooth" ? .35 : .08), (b - T) / .3), 0, 1);
  function line(id, a, b, who, text, x, y, right){ if (T < a || T > b) return; beat("L" + id, () => { talk(who, text, a, b); if (MODE === "silly"){ punchT = T; } }); bubble(x, y, text, who, fadeIn(a, b), right); }
  function carton(id, a, b, text, silly){ if (T < a || T > b) return; beat("C" + id, chime); caption(MODE === "silly" && silly ? silly : text, fadeIn(a, b)); }
  function tag(id, a, b, text){ if (MODE !== "silly" || T < a || T > b) return; const fs = Math.min(18, W * .045); c.save(); c.font = `italic 700 ${fs}px Fredoka`; c.textAlign = "center"; c.globalAlpha = fadeIn(a, b);
    c.fillStyle = "rgba(0,0,0,.6)"; const w = c.measureText(text).width + 20; RND.roundRect(c, W / 2 - w / 2, H * .12, w, fs * 1.8, 8); c.fill(); c.fillStyle = "#FFE14D"; c.fillText(text, W / 2, H * .12 + fs * 1.2); c.restore(); }
  function pad(x, y, r, rot, flower){ RND.lotusPad(c, x, y, r, rot, "#55B55A", flower); }
  // grenouille vivante : respiration, clignement, bouche synchronisée, sauts élastiques
  const FROG_COL = { rainette: "#5BD46A", ouaouaron: "#8A9A3A" };
  function frogA(t, who, x, y, size, o = {}){
    let sx = 1, sy = 1; if (o.hop != null && o.hop > 0 && o.hop < 1){ const st = Math.sin(o.hop * Math.PI); sx = 1 - st * .12; sy = 1 + st * .18; }
    if (o.land != null && o.land > 0 && o.land < 1){ const sq = Math.sin(o.land * Math.PI) * .18; sx = 1 + sq; sy = 1 - sq; }
    const an = Math.max(o.anim || 0, MODE === "smooth" || MODE === "silly" ? mouth(who) : 0);
    c.save(); c.translate(x, y + size * .3); c.scale(sx, sy); c.translate(-x, -(y + size * .3));
    RND.frog(c, t, x, y, size, { time: T, face: o.face || 1, anim: an, ph: who === "leo" ? 1 : 3 });
    const F = FROGS[t], sz = size * (F.size || 1), blink = ((T * .7 + (who === "leo" ? 0 : 1.7)) % 3.4) < .13;
    if (blink && MODE === "smooth"){ c.fillStyle = FROG_COL[t] || F.col; for (const k of [-1, 1]){ c.beginPath(); c.arc(x + k * sz * .165 * (o.face || 1), y - sz * .21, sz * .128, 0, 7); c.fill(); c.strokeStyle = "rgba(43,33,64,.5)"; c.lineWidth = Math.max(1, sz * .02); c.beginPath(); c.moveTo(x + k * sz * .165 - sz * .09, y - sz * .2); c.lineTo(x + k * sz * .165 + sz * .09, y - sz * .2); c.stroke(); } }
    if (MODE === "silly" && o.extraEyes){ for (let i = 0; i < 4; i++){ const ex = x + (i - 1.5) * sz * .12, ey = y - sz * .38 - Math.abs(i - 1.5) * sz * .03; RND.circ(c, ex, ey, sz * .07, "#fff"); RND.circ(c, ex + sz * .015, ey, sz * .035, "#14101F"); } }
    c.restore(); }
  function drawBulle(x, y, s){ const op = mouth("bulle"); c.save(); c.translate(x, y); RND.sell(c, 0, 0, s * .55, s * .48, "#6FA8DC"); c.fillStyle = "#6FA8DC"; c.beginPath(); c.moveTo(s * .5, 0); c.quadraticCurveTo(s * .9 + Math.sin(T * 10) * s * .1, -s * .2, s * 1.05, s * .1); c.quadraticCurveTo(s * .85, 0, s * .5, s * .15); c.fill();
    const blink = MODE === "smooth" && ((T * .8 + .6) % 2.9) < .12;
    for (const k of [-1, 1]){ if (blink){ c.strokeStyle = "#2B2140"; c.lineWidth = 2; c.beginPath(); c.moveTo(k * s * .17 - s * .2, -s * .12); c.lineTo(k * s * .17, -s * .12); c.stroke(); continue; }
      c.fillStyle = "#fff"; c.beginPath(); c.arc(k * s * .17 - s * .1, -s * .12, s * .13, 0, 7); c.fill(); c.fillStyle = "#14101F"; c.beginPath(); c.arc(k * s * .17 - s * .13, -s * .11, s * .065, 0, 7); c.fill(); }
    if (op){ c.fillStyle = "#2B2140"; c.beginPath(); c.ellipse(-s * .1, s * .1, s * .09, s * .07, 0, 0, 7); c.fill(); } else { c.strokeStyle = "#2B2140"; c.lineWidth = 2; c.beginPath(); c.arc(-s * .1, s * .08, s * .12, .2, Math.PI - .2); c.stroke(); }
    c.restore(); }
  function dragonfly(x, y){ const f = Math.abs(Math.sin(T * 30)); c.strokeStyle = "#3D7BFF"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.stroke(); c.globalAlpha = .55; c.fillStyle = "#EAF6FF"; c.beginPath(); c.ellipse(x - 2, y - 6 * f, 8, 3, -.3, 0, 7); c.ellipse(x - 2, y + 6 * f, 8, 3, .3, 0, 7); c.fill(); c.globalAlpha = 1; }
  // caméra : dérive douce (fluide) ou zooms brusques (ridicule)
  function camera(cx, cy, z){ c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy); }

  /* ---------- les 7 plans ---------- */
  let T = 0;
  function plan1(s){ const hz = H * .42, cam = ease(seg(T, 2, 7.2)) * H * .12;
    c.save(); c.translate(0, -cam * .3); sky(ease(seg(T, 0, 5)), 0); c.restore(); c.save(); c.translate(0, -cam * .6); shore(hz, 0); c.restore(); c.save(); c.translate(0, -cam); water(hz, 0);
    for (let i = 0; i < 5; i++) pad(H_(i, 11) * W, hz + 40 + H_(i, 12) * (H - hz) * .5, W * (.05 + H_(i, 13) * .05), H_(i, 14) * 6, i % 2 === 0);
    nest(W * .5, H * .78 + cam * .2, s * (.18 + ease(seg(T, 3, 7.2)) * .14)); c.restore();
    dragonfly((T * 50) % (W + 60) - 30, H * .5 + Math.sin(T * 2) * 16);
    reeds(); c.fillStyle = `rgba(20,10,40,${.75 * (1 - ease(seg(T, 0, 2.4)))})`; c.fillRect(0, 0, W, H); vignette(.3);
    beat("music", () => SND.music(0));
    carton(1, .6, 3.8, "Au cœur du Marais, il y a un nid.", "AU CŒUR DU MARAIS… 🌅✨ (version 4K ultra réaliste)");
    carton(2, 3.9, 7, "Et dans ce nid, trente têtards qui rêvent du jour où ils auront des pattes.", "Trente têtards. Ou vingt-neuf. Ou trente-quatre. On n'a pas compté.");
    tag("m1", 1, 4, "[musique épique intensifies]"); }
  function plan2(s){ const k = T - 7.2, nx = W / 2, ny = H * .5, ns = s * .55, z = MODE === "smooth" ? 1.12 - ease(seg(k, 0, 7.8)) * .1 : 1;
    c.save(); camera(nx, ny, z); water(0, 0); nest(nx, ny, ns);
    const count = MODE === "silly" ? 9 : 5;
    for (let i = 0; i < count; i++){ const a = T * (1 + i * .15) + i * 1.3, r = ns * (.2 + (i % 3) * .1); tadpole(nx + Math.cos(a) * r * 1.4, ny + Math.sin(a) * r * .55, ns * .08 * (MODE === "silly" && i === 7 ? 2.2 : 1), a + Math.PI / 2); }
    const m = seg(k, 1.8, 3.6), lx = nx, ly = ny - ns * .12 - m * ns * .22;
    if (m < 1){ tadpole(lx + Math.sin(T * 9) * 5 * (m > 0 ? 1 : .3), ly, ns * (.12 + m * .05), -Math.PI / 2 + Math.sin(T * 2) * .2, 1 - m);
      const legs = MODE === "silly" ? 3 : 2; for (let L = 0; L < legs; L++) if (m > .2 + L * .3) for (const kk of [-1, 1]) RND.sell(c, lx + kk * ns * (.07 - L * .01), ly + ns * (.1 - L * .06), ns * .05 * m, ns * .03 * m, "#2E9E45"); }
    else { const pop = seg(k, 3.6, 4.3), wrong = MODE === "silly" && k > 4.6 && k < 5.1;
      frogA(wrong ? "ouaouaron" : "rainette", "leo", lx, ly - Math.sin(clamp(pop, 0, 1) * Math.PI) * ns * .1, ns * .42 * (MODE === "smooth" ? .55 + .45 * ease(pop) : 1), { land: seg(k, 4.1, 4.5), extraEyes: k > 5.6 && k < 6.2 }); }
    if (k > 3.4 && k < 4.8) sparkle(lx, ly, ns * .2 * (1 + (k - 3.4)), 1 - (k - 3.4) / 1.4);
    if (MODE === "silly" && k > 3.5 && k < 6) for (let i = 0; i < 30; i++){ c.globalAlpha = .8; c.fillStyle = ["#FFE14D", "#FF8FB0", "#6FD3FF"][i % 3]; c.font = `${ns * .08}px sans-serif`; c.fillText("✨", lx + Math.cos(i + T * 3) * ns * .5 * (1 + i % 3), ly + Math.sin(i * 2 + T * 2) * ns * .35); } c.globalAlpha = 1;
    beat("pop", () => { if (k > 3.6){ const a = ac(); if (a) blip("sine", 600, 1400, a.currentTime, .3, .15); if (MODE === "silly") boom(); } }); if (k < 3.6) delete lastBeat.pop;
    c.restore(); vignette(.3);
    carton(3, 7.6, 10.6, "Ce matin-là, l'un d'eux n'a plus eu besoin de rêver.", "CE MATIN-LÀ… TOUT A CHANGÉ. (pour toujours) (pour de vrai)");
    tag("t2", 10.2, 11.2, "[transformation 100 % réaliste]");
    line(1, 11.6, 14.8, "leo", "Euh… Bulle ? Pourquoi je vois mes pieds ?", lx, ly - ns * .26); }
  function plan3(s){ const k = T - 15, hz = H * .38, drift = MODE === "smooth" ? Math.sin(k * .3) * 10 : 0;
    c.save(); c.translate(drift * .3, 0); sky(1, 0); c.restore(); c.save(); c.translate(drift * .6, 0); shore(hz, 0); c.restore(); water(hz, 0);
    const p1 = [W * .3, H * .66], p2 = [W * .55, H * .58]; pad(p1[0], p1[1] + s * .05, s * .17, 1, false); pad(p2[0], p2[1] + s * .05, s * .15, 3, true);
    const hop = seg(k, 4.3, 5), hx = lerp(p1[0], p2[0], ease(hop)), hy = lerp(p1[1], p2[1], hop) - Math.sin(hop * Math.PI) * s * (MODE === "silly" ? .45 : .15);
    const clumsy = hop >= 1 ? Math.sin(clamp((k - 5) * 10, 0, Math.PI)) * (MODE === "silly" ? 6.28 : .22) : 0;
    c.save(); c.translate(hx, hy); c.rotate(clumsy); frogA("rainette", "leo", 0, 0, s * .27, { hop, land: seg(k, 5, 5.35) }); c.restore();
    if (hop > 0) beat("hop", () => { const a = ac(); if (a) VOICE.leo(a.currentTime, 0); });
    const bx = lerp(W + 60, W * .78, ease(seg(k, .2, 1.2))), by = H * .72 + Math.sin(T * 5) * 8; drawBulle(bx, by, s * .15);
    line(2, 15.8, 18.9, "bulle", "Parce que tu en as, Léo ! Deux ! Non, quatre ! Tu es une vraie grenouille !", bx, by - s * .12, true);
    line(3, 19.1, 21.8, "leo", "Une vraie grenouille… Je vais pouvoir sauter ! Attraper des mouches !", hx, hy - s * .18);
    tag("t3", 20, 21.5, "[Léo a appris à voler. Ou pas.]");
    reeds(); vignette(.25); }
  function plan4(s){ const k = T - 22, th = ease(seg(k, 0, 2.2)), hz = H * .45;
    sky(1, th * .85); shore(hz, th); water(hz, th);
    beat("drums", () => SND.setBoss(true)); if (k > .2) beat("d1", () => SND.play("boss")); if (k > 3) beat("d2", () => SND.play("boss")); if (k > 6) beat("d3", () => { SND.play("boss"); if (MODE === "silly") boom(); });
    const march = seg(k, .5, 9), lead = W * (1.1 - march * .75), bsz = MODE === "silly" ? s * (.25 + ease(seg(k, 4, 8.5)) * 1.1) : s * .2;
    for (let i = 0; i < 27; i++){ const row = i % 3, x = lead + s * .1 + (i / 3 | 0) * s * .1 - row * s * .04, y = hz + s * .07 + row * s * .07 + Math.abs(Math.sin(T * 7 + i)) * -3, sz = s * (.16 + row * .03);
      const fly = i % 7 === 3, t = fly ? "mouche" : ["fourmi", "fourmi", "scarabee", "fourmi", "porteuse"][i % 5];
      RND.bug(c, { B: BUGS[t], t, dx: -1, dy: 0, ph: i, hp: 1, max: 1, fly, rev: 1 }, x, fly ? y - s * .1 - Math.sin(T * 4 + i) * 8 : y, sz, T); }
    const bj = mouth("bousier") ? 1.06 : 1; RND.bug(c, { B: BUGS.bousier, t: "bousier", dx: -1, dy: 0, ph: 0, hp: 1, max: 1, rev: 1 }, lead - s * .06, hz + s * .1 - (bsz - s * .2) * .3, bsz * bj, T);
    c.fillStyle = `rgba(30,10,40,${th * .22})`; c.fillRect(0, 0, W, H);
    const lx = W * .22, ly = H * .72; pad(lx, ly + s * .05, s * .16, 2, false); frogA("rainette", "leo", lx, ly, s * .25); drawBulle(W * .44, H * .8 + Math.sin(T * 5) * 4, s * .12);
    line(4, 23.5, 26.8, "bulle", "Euh… Léo ? Les mouches, elles arrivent un peu toutes seules, là.", W * .44, H * .8 - s * .1);
    line(5, 27, 30.6, "bousier", "En avant, marche ! Ce marais est à nous !", lead - s * .06, hz - s * .02 - (bsz - s * .2) * .6, true);
    tag("t4", 25.5, 27, "[le Général a grandi de 400 %]");
    reeds(); vignette(.4 + th * .2); }
  function plan5(s){ const k = T - 31, hz = H * .38, zoom = MODE === "smooth" ? 1 + ease(seg(k, 1, 6.5)) * .07 - ease(seg(k, 6.5, 8)) * .07 : 1;
    beat("calm", () => SND.setBoss(false));
    c.save(); camera(W * .32, H * .62, zoom); sky(1, .4); shore(hz, .35); water(hz, .35);
    for (let i = 0; i < 9; i++){ const x = W * (.62 + i * .05) - k * 4; RND.bug(c, { B: BUGS.fourmi, t: "fourmi", dx: -1, dy: 0, ph: i, hp: 1, max: 1, rev: 1 }, x, hz + 8, s * .09, T); }
    pad(W * .32, H * .65, s * .22, 2, true); frogA("ouaouaron", "crapo", W * .32, H * .62, s * .34); c.restore();
    const hop = seg(k, .2, .9), lx = lerp(W + 40, W * .72, ease(hop)), ly = H * .7 - Math.sin(hop * Math.PI) * s * .12;
    pad(W * .72, H * .74, s * .16, 4, false); frogA("rainette", "leo", lx, ly, s * .26, { face: -1, hop, land: seg(k, .9, 1.25) });
    if (MODE === "silly" && k > 4 && k < 6){ c.fillStyle = "rgba(255,255,255,.85)"; c.font = `${s * .06}px sans-serif`; for (let i = 0; i < 3; i++) c.fillText("💧", W * .28 + i * 12, H * .55 + ((T * 80 + i * 30) % 60)); }
    line(6, 32, 37.6, "crapo", "Ils marchent droit sur le nid. Il y a longtemps, je les aurais arrêtés… mais mes vieilles pattes sont fatiguées.", W * .32, H * .62 - s * .22);
    line(7, 37.8, 39.6, "leo", "Alors je le ferai, Papi.", W * .72, H * .7 - s * .16, true);
    line(8, 39.8, 41.9, "crapo", "Tu as des pattes depuis cinq minutes, petit.", W * .32, H * .62 - s * .22);
    line(9, 42, 44, "leo", "Ça me laisse toute la journée pour apprendre.", W * .72, H * .7 - s * .16, true);
    tag("t5", 33.5, 36, "[violons tristes] [encore plus de violons]");
    reeds(); vignette(.32); }
  function plan6(s){ const k = T - 44, hz = H * .4, slow = MODE === "silly" && k > 2.4 && k < 3.4;
    sky(1, .1); shore(hz, .1); water(hz, .1);
    const fx = W * .5, fy = H * .68; pad(fx, fy + s * .05, s * .2, 1, false); pad(W * .16, H * .78, s * .17, 3, true); frogA("ouaouaron", "crapo", W * .16, H * .75, s * .24);
    const shot = seg(k, 2.5, MODE === "silly" ? 3.2 : 2.75), back = seg(k, MODE === "silly" ? 3.2 : 2.75, MODE === "silly" ? 3.5 : 3), fly = { x: lerp(-30, W * .78, seg(k, 0, 2.6)), y: H * .45 + Math.sin(T * 9) * 16 };
    frogA("rainette", "leo", fx, fy, s * .3, { anim: shot > 0 && back < 1 ? .3 : 0 });
    if (k > 1.4 && k < 2.5){ c.strokeStyle = "#2B2140"; c.lineWidth = 3; for (const kk of [-1, 1]){ c.beginPath(); c.moveTo(fx + kk * s * .05 - s * .03, fy - s * .075); c.lineTo(fx + kk * s * .05 + s * .03, fy - s * .065); c.stroke(); } }
    if (back < 1){ const tx = shot < 1 ? lerp(fx, fly.x, ease(shot)) : lerp(fly.x, fx, ease(back)), ty = shot < 1 ? lerp(fy - s * .02, fly.y, ease(shot)) : lerp(fly.y, fy - s * .02, ease(back));
      if (shot > 0){ c.strokeStyle = "#FF6F95"; c.lineWidth = s * .03; c.lineCap = "round"; c.beginPath(); c.moveTo(fx, fy - s * .02); c.lineTo(tx, ty); c.stroke(); RND.circ(c, tx, ty, s * .025, "#FF8FB0"); }
      RND.bug(c, { B: BUGS.mouche, t: "mouche", dx: 1, dy: 0, ph: 1, hp: 1, max: 1, fly: true, rev: 1 }, shot < 1 ? fly.x : tx, shot < 1 ? fly.y : ty, s * .1 * (MODE === "silly" ? 1.6 : 1), T); }
    if (k < 2.5) beat("buzz", () => { const a = ac(); if (a) blip("sawtooth", 220, 240, a.currentTime, 2.4, .04, 90); });
    if (k > 2.5) beat("tongue", () => SND.play("tongue")); if (k > 3) beat("gulp", () => { SND.play("gulp"); if (MODE === "silly") boom(); });
    if (MODE === "silly" && k > 3.3 && k < 5){ const a = seg(k, 3.3, 3.6); c.save(); c.textAlign = "center"; c.globalAlpha = 1 - seg(k, 4.4, 5); c.font = `700 ${s * .09 * a}px Fredoka`; c.fillStyle = "#FFE14D"; c.strokeStyle = "#C42F52"; c.lineWidth = 6;
      c.strokeText("+9999 XP", W / 2, H * .38); c.fillText("+9999 XP", W / 2, H * .38); c.font = `700 ${s * .06 * a}px Fredoka`; c.fillStyle = "#FF8FB0"; c.strokeText("COMBO ×47 !!!", W / 2, H * .45); c.fillText("COMBO ×47 !!!", W / 2, H * .45); c.restore(); }
    const bx = W * .84, by = H * .8 + Math.sin(T * (k > 4 ? 12 : 5)) * (k > 4 ? 10 : 4); drawBulle(bx, by, s * .13);
    line(10, 48.2, 50.3, "bulle", "… Il l'a eue. Il l'a EUE !", bx, by - s * .1, true);
    line(11, 50.4, 52, "crapo", "Bien. On commence la leçon.", W * .16, H * .75 - s * .16);
    tag("t6", 46.3, 47.5, "[ralenti dramatique]");
    reeds(); vignette(.28);
    if (slow){ c.fillStyle = "rgba(255,255,255,.08)"; c.fillRect(0, 0, W, H); } }
  function plan7(s){ const k = T - 52, hz = H * .44; sky(1, .25); shore(hz, .2); water(hz, .2);
    for (let i = 0; i < 12; i++){ const x = W * (.58 + i * .042) - k * 6, y = hz + 10 + (i % 2) * 8; RND.bug(c, { B: BUGS[i % 4 ? "fourmi" : "scarabee"], t: i % 4 ? "fourmi" : "scarabee", dx: -1, dy: 0, ph: i, hp: 1, max: 1, rev: 1 }, x, y, s * .1, T); }
    pad(W * .25, H * .74, s * .17, 2, true); frogA("ouaouaron", "crapo", W * .25, H * .71, s * .25);
    pad(W * .5, H * .7, s * .17, 1, false); frogA("rainette", "leo", W * .5, H * .67, s * .28); drawBulle(W * .72, H * .76 + Math.sin(T * 5) * 4, s * .12);
    const ti = ease(seg(k, .6, MODE === "smooth" ? 1.6 : 1.1)), sc = MODE === "smooth" ? .9 + .1 * ti : 1 + Math.sin(seg(k, .6, 1.4) * Math.PI) * .3, rot = MODE === "silly" ? Math.sin(T * 3) * .08 : 0;
    if (ti > 0){ c.save(); c.translate(W / 2, H * .22); c.rotate(rot); c.scale(sc, sc); c.globalAlpha = MODE === "smooth" ? ti : 1; c.textAlign = "center"; c.textBaseline = "middle"; const fs = Math.min(84, W * .2);
      c.font = `700 ${fs}px Fredoka, sans-serif`;
      if (MODE === "silly"){ const g = c.createLinearGradient(-fs * 2, 0, fs * 2, 0); ["#FF3B6B", "#FFB13B", "#FFF23B", "#3BFF7A", "#3BC8FF", "#B73BFF"].forEach((col, i) => g.addColorStop(((i / 5) + T * .3) % 1, col)); c.fillStyle = "#000"; c.fillText("Croâ", 3, -fs * .45 + 6); c.fillText("Défense", 3, fs * .5 + 6); c.fillStyle = g; c.fillText("Croâ", 0, -fs * .45); c.fillText("Défense", 0, fs * .5);
        c.font = `700 ${fs * .32}px Fredoka`; c.fillStyle = "#fff"; c.fillText("🔥 LE FILM 🔥 💯🐸💯", 0, fs * 1.25); }
      else { c.fillStyle = "#2E8A5C"; c.fillText("Croâ", 0, -fs * .45 + 5); c.fillStyle = "#fff"; c.fillText("Croâ", 0, -fs * .45); c.fillStyle = "#C99A12"; c.fillText("Défense", 0, fs * .5 + 5); c.fillStyle = "#FFD84D"; c.fillText("Défense", 0, fs * .5); }
      c.restore(); beat("title", () => { SND.play("win"); if (MODE === "silly") boom(); }); }
    if (k > .7 && k < 2.4){ const n = MODE === "silly" ? 60 : 14; for (let i = 0; i < n; i++){ const a = i / n * 6.283, d = (k - .7) * W * .45; c.globalAlpha = (1 - (k - .7) / 1.7) * (MODE === "smooth" ? .7 : 1); c.fillStyle = ["#6FD3FF", "#FFE14D", "#FF8FB0"][i % 3]; c.font = `${s * .045}px sans-serif`; c.fillText(MODE === "silly" ? ["★", "🔥", "💯", "🐸"][i % 4] : "★", W / 2 + Math.cos(a) * d, H * .22 + Math.sin(a) * d * .6); } c.globalAlpha = 1; }
    carton(4, 54, 57.5, "Protège le nid. Protège le marais.", "PROTÈGE LE NID. PROTÈGE LE MARAIS. PROTÈGE-TOI AUSSI. BOIS DE L'EAU.");
    line(12, 57.6, 59.6, "bulle", "Allez, on y va !", W * .72, H * .76 - s * .1, true);
    reeds(); vignette(.25);
    if (k > 6){ const el = document.getElementById("introCta"); el.style.opacity = seg(k, 6, 6.5); el.style.pointerEvents = "auto"; } }

  /* ---------- effets de la version ridicule ---------- */
  function sillyFX(s){
    // filigrane
    c.save(); c.globalAlpha = .55; c.font = `700 ${Math.min(13, W * .033)}px Fredoka`; c.textAlign = "right"; c.fillStyle = "#fff"; c.fillText("✨ Généré par IA (probablement) ✨", W - 10, H - 12); c.restore();
    // reflets d'objectif
    const fx = W * .75 + Math.sin(T * .5) * 40, fy = H * .14; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++){ const k = i / 4, x = lerp(fx, W - fx, k), y = lerp(fy, H - fy, k), r = 20 + i * 12;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, ["rgba(255,200,120,.35)", "rgba(120,200,255,.25)", "rgba(255,120,200,.25)"][i % 3]); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore();
    // bugs d'image
    const gl = (T % 3.7) < .18 || (T > 4.6 + 7.2 && T < 5.1 + 7.2);
    if (gl){ const img = cv; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "lighter"; c.globalAlpha = .35; c.drawImage(img, 8 * dpr, 0); c.drawImage(img, -8 * dpr, 0);
      for (let i = 0; i < 4; i++){ const y = H_(i, Math.floor(T * 20)) * cv.height, h = 20 * dpr; c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(img, 0, y, cv.width, h, (H_(i, 3) - .5) * 60 * dpr, y, cv.width, h); } c.restore(); }
  }

  /* ---------- boucle : fondus enchaînés (fluide) ou coupes sèches (ridicule) ---------- */
  const PLANS = [[0, 7.2, plan1], [7.2, 15, plan2], [15, 22, plan3], [22, 31, plan4], [31, 44, plan5], [44, 52, plan6], [52, 99, plan7]];
  function drawPlan(fn, s){ c.save(); fn(s); c.restore(); }
  function frame(now){
    if (!playing) return; T = (now - t0) / 1000; const s = Math.min(W, H);
    c = MAIN; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    // caméra ridicule : coups de zoom à chaque réplique
    let z = 1, sx = 0, sy = 0; if (MODE === "silly"){ const p = T - punchT; if (p >= 0 && p < .45){ z = 1 + .22 * (1 - p / .45); sx = (Math.random() - .5) * 14; sy = (Math.random() - .5) * 14; } }
    c.save(); c.translate(sx, sy); camera(W / 2, H / 2, z);
    const i = PLANS.findIndex(p => T < p[1]), cur = PLANS[i];
    drawPlan(cur[2], s);
    if (MODE === "smooth" && i < PLANS.length - 1){ const b = cur[1], d = T - (b - .7); if (d > 0){   // fondu enchaîné vers le plan suivant
        c = OC; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); drawPlan(PLANS[i + 1][2], s); c = MAIN; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ease(d / .7); c.drawImage(OFF, 0, 0); c.restore(); } }
    c.restore();
    if (MODE === "smooth"){ const bar = H * .055 * ease(seg(T, .3, 2)) * (1 - ease(seg(T, 52.5, 54))); c.fillStyle = "#000"; c.fillRect(0, 0, W, bar); c.fillRect(0, H - bar, W, bar); }   // bandes cinéma
    else { sillyFX(s); if (PLANS.some(p => Math.abs(T - p[0]) < .06 && p[0] > 0)){ c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); } }
    if (T < TOTAL + 30) requestAnimationFrame(frame);
  }

  /* ---------- lancement, passer, fin ---------- */
  const $i = id => document.getElementById(id);
  function play(cb){ onDone = cb; MODE = "smooth"; resize(); $i("intro").classList.add("on"); lastBeat = {}; done = false; playing = true; for (const k in speaking) delete speaking[k];
    t0 = performance.now(); requestAnimationFrame(frame); $i("introCta").style.opacity = 0; $i("introCta").style.pointerEvents = "none"; }
  function end(){ if (done) return; done = true; playing = false; SND.setBoss(false); $i("intro").classList.remove("on"); if (onDone) onDone(); }
  $i("introSkip").onclick = end; $i("introCta").onclick = end;
  return { play, end, get playing(){ return playing; } };
})();
