/* ============ Croâ Défense : sons et musique (synthétisés dans le navigateur) ============ */
"use strict";
const SND = (() => {
  let ac = null, master = null, sfx = null, mus = null, noiseBuf = null;
  const on = { sound: true, music: true };
  function ctx(){
    if (!ac){ try{ ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination);
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(master);
      sfx = ac.createGain(); sfx.gain.value = 1; sfx.connect(comp); mus = ac.createGain(); mus.gain.value = .0; mus.connect(comp);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }catch(e){} }
    if (ac && ac.state === "suspended") ac.resume(); return ac;
  }
  const now = () => ac.currentTime;
  function env(g, t, a, peak, d, end = .0001){ g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); }
  function osc(type, f, t, dur, vol, dest, opt = {}){ const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t + (opt.glide || dur)); if (opt.det) o.detune.value = opt.det;
    env(g, t, opt.a || .005, vol, dur); let n = o; if (opt.lp){ const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = opt.lp; fl.Q.value = opt.q || 1; o.connect(fl); n = fl; } else n = o;
    n.connect(g); g.connect(dest); o.start(t); o.stop(t + (opt.a || .005) + dur + .05); return o; }
  function noise(t, dur, vol, dest, hp = 2000, lp = 12000){ const s = ac.createBufferSource(), g = ac.createGain(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter();
    s.buffer = noiseBuf; f1.type = "highpass"; f1.frequency.value = hp; f2.type = "lowpass"; f2.frequency.value = lp; env(g, t, .002, vol, dur);
    s.connect(f1); f1.connect(f2); f2.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .05); }
  /* « croâ » : dent de scie filtrée, hachée par une modulation rapide */
  function croak(t, pitch = 1, vol = .35){
    for (let k = 0; k < 2; k++){ const t0 = t + k * .16, o = ac.createOscillator(), am = ac.createOscillator(), amg = ac.createGain(), g = ac.createGain(), fl = ac.createBiquadFilter();
      o.type = "sawtooth"; o.frequency.setValueAtTime(170 * pitch * (k ? .9 : 1.05), t0); o.frequency.exponentialRampToValueAtTime(120 * pitch, t0 + .13);
      am.type = "square"; am.frequency.value = 38 * pitch; amg.gain.value = .5; am.connect(amg); amg.connect(g.gain);
      fl.type = "bandpass"; fl.frequency.value = 900 * pitch; fl.Q.value = 2.5; env(g, t0, .01, vol, .12);
      o.connect(fl); fl.connect(g); g.connect(sfx); o.start(t0); am.start(t0); o.stop(t0 + .2); am.stop(t0 + .2); }
  }
  const last = {};
  function play(k){
    if (!on.sound || !ctx()) return; const n = performance.now(); if (n - (last[k] || 0) < 40) return; last[k] = n; const t = now();
    switch (k){
      case "tongue": osc("sine", 380, t, .07, .14, sfx, { to: 900, glide: .05 }); noise(t, .02, .05, sfx, 3000); break;
      case "gulp": osc("sine", 260, t, .2, .3, sfx, { to: 90 }); osc("triangle", 130, t + .05, .15, .12, sfx, { to: 60 }); break;
      case "kill": osc("triangle", 500 + Math.random() * 300, t, .06, .06, sfx, { to: 220 }); noise(t, .04, .04, sfx, 1500, 5000); break;
      case "place": croak(t, 1 + (Math.random() - .5) * .15, .3); osc("sine", 160, t, .1, .2, sfx, { to: 70 }); break;
      case "croak": croak(t, .9 + Math.random() * .3, .3); break;
      case "upgrade": [523, 659, 784, 1047].forEach((f, i) => osc("triangle", f, t + i * .06, .14, .12, sfx)); noise(t + .2, .25, .03, sfx, 6000); break;
      case "wave": osc("sawtooth", 220, t, .35, .07, sfx, { lp: 1200, to: 330 }); osc("sawtooth", 330, t + .15, .4, .07, sfx, { lp: 1400, to: 440 }); break;
      case "leak": osc("square", 160, t, .3, .1, sfx, { to: 80, lp: 800 }); break;
      case "slam": osc("sine", 110, t, .35, .5, sfx, { to: 40 }); noise(t, .2, .12, sfx, 80, 600); break;
      case "splat": noise(t, .12, .1, sfx, 300, 2000); osc("sine", 300, t, .1, .08, sfx, { to: 120 }); break;
      case "web": noise(t, .3, .06, sfx, 4000); osc("sine", 1400, t, .25, .04, sfx, { to: 600 }); break;
      case "heron": osc("sawtooth", 600, t, .4, .08, sfx, { lp: 1800, to: 300 }); osc("sawtooth", 500, t + .25, .35, .06, sfx, { lp: 1500, to: 260 }); break;
      case "event": [392, 523, 659].forEach((f, i) => osc("triangle", f, t + i * .09, .25, .1, sfx)); break;
      case "click": osc("triangle", 900, t, .03, .08, sfx, { to: 600 }); break;
      case "coin": osc("square", 988, t, .07, .06, sfx, { lp: 3000 }); osc("square", 1319, t + .07, .14, .06, sfx, { lp: 3000 }); break;
      case "star": osc("sine", 880 + Math.random() * 200, t, .3, .2, sfx, { to: 1760 }); noise(t, .2, .03, sfx, 7000); break;
      case "boss": [0, .12, .24].forEach((d, i) => osc("sawtooth", [147, 139, 131][i], t + d, .3, .1, sfx, { lp: 900 })); break;
      case "bossdown": [523, 659, 784, 1047, 1319].forEach((f, i) => osc("triangle", f, t + i * .1, .4, .14, sfx)); noise(t, .8, .04, sfx, 5000); break;
      case "win": [523, 659, 784, 1047].forEach((f, i) => { osc("triangle", f, t + i * .13, .35, .18, sfx); osc("sine", f / 2, t + i * .13, .35, .1, sfx); }); setTimeout(() => croak(now(), 1.2, .3), 600); break;
      case "lose": [392, 349, 330, 262].forEach((f, i) => osc("triangle", f, t + i * .2, .4, .16, sfx)); break;
      case "rain": noise(t, 1.6, .09, sfx, 1200, 9000); noise(t + .1, 1.2, .05, sfx, 300, 1500); for (let i = 0; i < 10; i++) osc("sine", 1800 + Math.random() * 1600, t + Math.random() * 1.2, .03, .04, sfx, { to: 900 }); break;
      case "crapo": osc("sawtooth", 90, t, .3, .2, sfx, { to: 60, lp: 600 }); osc("sine", 300, t + .08, .25, .3, sfx, { to: 70 }); noise(t + .1, .15, .08, sfx, 200, 1500); setTimeout(() => croak(now(), .55, .4), 260); break;
      case "free": [784, 1047, 1319, 1568].forEach((f, i) => osc("sine", f, t + i * .05, .2, .1, sfx)); noise(t + .1, .3, .03, sfx, 8000); break;
      case "herolvl": [523, 659, 784].forEach((f, i) => osc("square", f, t + i * .09, .12, .06, sfx, { lp: 3000 })); osc("square", 1047, t + .27, .4, .07, sfx, { lp: 3000 }); osc("triangle", 523, t + .27, .4, .12, sfx); setTimeout(() => croak(now(), 1.15, .3), 300); break;
      case "terrain": osc("sine", 70, t, .8, .35, sfx, { to: 40 }); noise(t, .9, .1, sfx, 60, 500); noise(t + .2, .4, .04, sfx, 2000, 6000); break;
      case "warn": osc("triangle", 660, t, .12, .12, sfx); osc("triangle", 880, t + .15, .18, .12, sfx); break;
      case "undo": osc("triangle", 700, t, .08, .1, sfx, { to: 400 }); osc("triangle", 500, t + .08, .1, .08, sfx, { to: 300 }); break;
      case "chest": [659, 784, 988, 1319].forEach((f, i) => osc("triangle", f, t + i * .07, .2, .14, sfx)); noise(t + .25, .5, .04, sfx, 6000); break;
    }
  }

  /* ---------- musique : boucle à 4 accords, une ambiance par monde, plus nerveuse quand un chef arrive ---------- */
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  const SONGS = [
    { bpm: 96, prog: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], prog2: [[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]], scale: [0, 2, 4, 7, 9], lead: "triangle" },   // marais : do majeur, doux
    { bpm: 104, prog: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]], prog2: [[50, 53, 57], [52, 55, 59], [53, 57, 60], [52, 56, 59]], scale: [0, 3, 5, 7, 10], lead: "square" },   // forêt : la mineur, percussif
    { bpm: 90, prog: [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]], prog2: [[55, 59, 62], [57, 61, 64], [59, 62, 66], [57, 61, 64]], scale: [0, 2, 4, 7, 9], lead: "sine" },      // rizières : ré majeur, calme
    { bpm: 100, prog: [[55, 58, 62], [51, 55, 58], [53, 56, 60], [50, 54, 57]], prog2: [[51, 55, 58], [53, 56, 60], [55, 58, 62], [50, 54, 57]], scale: [0, 3, 5, 6, 10], lead: "triangle" }  // grotte : sol mineur, mystérieux
  ];
  let song = 0, boss = false, playing = false, nextT = 0, step16 = 0, timer = null;
  function schedule(){
    if (!ac || !playing) return;
    const S = SONGS[song], bpm = S.bpm * (boss ? 1.25 : 1), s16 = 60 / bpm / 4;
    while (nextT < now() + .25){
      const t = nextT, bar = Math.floor(step16 / 16) % 4, st = step16 % 16, sec = Math.floor(step16 / 128) % 2, ch = (sec ? S.prog2 : S.prog)[bar].map(m => boss ? m - (bar % 2 ? 1 : 0) : m);
      if (st === 0){ ch.forEach((m, i) => osc("triangle", N(m - 12), t, s16 * 15, .035, mus, { a: .25, det: i * 6, lp: 1400 })); }       // nappe
      if (st % 4 === 0) osc("sine", N(ch[0] - 24 + (st === 8 ? 7 : 0)), t, s16 * 3, .22, mus, { a: .01 });                               // basse
      if (st % 8 === 0) osc("sine", 120, t, .12, .25, mus, { to: 45 });                                                                  // grosse caisse douce
      if (st % 4 === 2 || boss && st % 2 === 1) noise(t, .04, boss ? .05 : .03, mus, 7000);                                              // charleston
      // mélodie : motif pseudo-aléatoire stable dans la gamme
      if (sec && !boss && st % 2 === 0) osc("sine", N(ch[(st / 2) % 3] + 12), t, s16 * 1.2, .025, mus, { lp: 3000 });                          // arpège de la partie B
      const r = Math.sin((step16 % 64 + song * 31 + sec * 97) * 12.9898) * 43758.5453 % 1, play = boss ? st % 2 === 0 : (st % 4 === 0 || (st % 4 === 3 && Math.abs(r) > .5));
      if (play && Math.abs(r) > .25){ const deg = Math.floor(Math.abs(r) * 10) % 5, oct = Math.abs(r) > .7 ? 12 : 0, m = ch[0] + S.scale[deg] + oct;
        osc(S.lead, N(m), t, s16 * (boss ? 1.6 : 2.6), S.lead === "square" ? .03 : .06, mus, { lp: S.lead === "square" ? 2200 : 5000 }); }
      nextT += s16; step16++;
    }
  }
  function music(w){ if (!ctx()) return; song = Math.max(0, Math.min(3, w || 0)); if (!playing){ playing = true; nextT = now() + .1; step16 = 0; timer = setInterval(schedule, 60); } mus.gain.setTargetAtTime(on.music ? .5 : 0, now(), .3); }
  function setBoss(b){ boss = !!b; }
  function set(k, v){ on[k] = v; if (k === "music" && mus) mus.gain.setTargetAtTime(v ? .5 : 0, now(), .2); }
  return { play, music, setBoss, set, ctx };
})();
