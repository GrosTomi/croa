/* ============ Croâ Défense : écran de niveau ============ */
"use strict";
const GAME = (() => {
  const $ = id => document.getElementById(id);
  const cv = $("cv"), c = cv.getContext("2d");
  let S = null, LV = null, idx = 0, R = null, bgc = null, running = false, paused = false, speed = 1, raf = 0, lastT = 0, acc = 0;
  let sel = null, leapPick = false, drag = null, fx = [], shake = 0, nestFlash = 0, time = 0, endlessSnap = null, adDew = false, tutStep = -1, tutCell = null, hudCache = {};
  let mode = "normal", startOpts = {}, daily = null, slow = 0, flash = 0, pvWave = -1;
  const isBig = t => BUGS[t].boss || BUGS[t].mini;
  const fmt = n => Math.floor(n).toLocaleString("fr-FR");

  /* ---------- mise en page ---------- */
  function layout(){
    const W = innerWidth, H = innerHeight, dpr = Math.min(2.5, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    const top = ($("hud").offsetHeight || 64) + 6, bot = ($("bottom").offsetHeight || 150) + 6;
    const cs = Math.min(W / 9.5, (H - top - bot) / 12.6), ox = (W - cs * 9) / 2, oy = top + (H - top - bot - cs * 12) / 2;
    R = { W, H, dpr, cs, ox, oy };
    if (S) bgc = RND.background(S, LV, WORLDS[LV.w].theme, R);
  }
  const px = x => R.ox + (x + .5) * R.cs, py = y => R.oy + (y + .5) * R.cs;
  const cellAt = (cx, cy) => ({ x: Math.floor((cx - R.ox) / R.cs), y: Math.floor((cy - R.oy) / R.cs) });

  /* ---------- démarrage ---------- */
  function start(i, opts = {}){
    idx = i; startOpts = opts; adDew = !!opts.adDew; daily = opts.daily || null; mode = daily ? "daily" : opts.hard ? "hard" : "normal";
    if (daily){ const dl = META.dailyLevel(daily); LV = dl.L; S = ENG.create(LV, dl.opts); }
    else { LV = LEVELS[i]; S = ENG.create(LV, { ...META.engineOpts(), hard: mode === "hard" }); }
    if (adDew) S.dew += 100; tutStep = -1; tutCell = null; slow = 0; flash = 0; pvWave = -1;
    const Dset = META.data().set; sel = null; leapPick = false; drag = null; fx = []; paused = false; speed = Math.min(Dset.speed || 1, META.data().speed3 ? 3 : 2); endlessSnap = null; hudCache = {};
    document.body.classList.add("ingame"); $("game").classList.add("on");
    buildBar(); layout(); closeMenu(); updateHud(true);
    SND.music(LV.w); running = true; lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    const D = META.data(), st = mode === "normal" ? LEVEL_STORY[i] : null;
    const afterStory = () => { if (mode === "normal" && i === 0 && !D.tut) tutorial(0);
      if (mode === "hard") banner("Mode difficile : insectes +60 % de vie", "boss"); if (daily) banner(`Niveau du jour · ${daily.rule.n}`, ""); };
    if (st && st.before && !D.story[st.before]){ D.story[st.before] = 1; META.save(); UI.say(STORY[st.before], afterStory); } else afterStory();
  }
  function quit(){ running = false; cancelAnimationFrame(raf); document.body.classList.remove("ingame"); $("game").classList.remove("on"); closeMenu(); S = null; }

  /* ---------- barre des grenouilles ---------- */
  function buildBar(){
    const bar = $("bar"); bar.innerHTML = "";
    FROG_ORDER.filter(t => META.owned(t)).forEach(t => {
      const F = FROGS[t], b = document.createElement("div"); b.className = "fcard"; b.dataset.t = t;
      b.innerHTML = `<img src="${RND.frogIcon(t, 96, { skin: META.look(t).skin, hat: META.look(t).hat })}" alt=""><span class="pr">${ICON.dew}${F.cost}</span>`;
      b.addEventListener("pointerdown", e => { e.preventDefault(); startDrag(t, e); });
      bar.appendChild(b);
    });
  }
  function startDrag(t, e){
    if (!S || S.state !== "play") return; closeMenu();
    if (S.opt.oneType && S.oneType && S.oneType !== t){ UI.toast(`Règle du jour : seulement des ${FROGS[S.oneType].n}`); SND.play("click"); return; }
    if (S.dew < FROGS[t].cost){ UI.toast(`Pas assez de rosée (${FROGS[t].cost})`); SND.play("click"); return; }
    drag = { t, x: e.clientX, y: e.clientY, cell: null };
    const g = $("ghost"); g.innerHTML = `<img src="${RND.frogIcon(t, 128, { skin: META.look(t).skin, hat: META.look(t).hat })}" alt="">`; g.classList.add("on"); moveDrag(e);
  }
  function moveDrag(e){ if (!drag) return; drag.x = e.clientX; drag.y = e.clientY; const g = $("ghost"); g.style.transform = `translate(${e.clientX - 40}px, ${e.clientY - 70}px)`;
    const cl = cellAt(e.clientX, e.clientY - R.cs * .6); drag.cell = ENG.canPlace(S, cl.x, cl.y) ? cl : null; }
  function endDrag(){ if (!drag) return; const d = drag; drag = null; $("ghost").classList.remove("on");
    if (d.cell){ const f = ENG.place(S, d.t, d.cell.x, d.cell.y); if (f){ SND.play("place"); vib(15); if (tutStep === 0) tutorial(1); } } }
  addEventListener("pointermove", e => { if (drag) moveDrag(e); });
  addEventListener("pointerup", () => endDrag()); addEventListener("pointercancel", () => { drag = null; $("ghost").classList.remove("on"); });

  /* ---------- toucher la carte ---------- */
  cv.addEventListener("pointerdown", e => {
    if (!S || drag) return; const cl = cellAt(e.clientX, e.clientY);
    if (leapPick && sel){ const st = ENG.stats(S, sel), lx = (e.clientX - R.ox) / R.cs - .5, ly = (e.clientY - R.oy) / R.cs - .5;
      if (Math.hypot(lx - sel.x, ly - sel.y) <= st.leap){ sel.leap = [lx, ly]; UI.toast("Zone de saut choisie"); } else UI.toast("Trop loin pour sauter");
      leapPick = false; openMenu(sel); return; }
    const f = S.frogs.find(o => o.x === cl.x && o.y === cl.y);
    if (f){ openMenu(f); SND.play("click"); } else closeMenu();
  });

  /* ---------- menu d'une grenouille ---------- */
  function openMenu(f){
    if (sel !== f) hudCache._sig = null; sel = f; const F = FROGS[f.t], m = $("fmenu"), D = META.data();
    const upBtn = (which) => { const u = ENG.nextUp(S, f, which); if (!u) return "";
      const locked = !META.upOwned(f.t, u.step), poor = S.dew < u.cost || S.opt.noUp, label = which === "c" ? `Amélioration ${f.lvl + 1}` : `${F[which].n} ${f.tier + 1}/2`;
      return `<button class="up ${which}${locked || poor ? " off" : ""}" data-w="${which}"><b>${label}</b><small>${u.d}</small><span class="cost">${S.opt.noUp ? "Interdit aujourd'hui" : locked ? "🔒 Boutique" : ICON.dew + fmt(u.cost)}</span></button>`; };
    let ups = "";
    if (f.lvl < 2) ups = upBtn("c");
    else if (!f.path) ups = `<div class="choose">Choisis une voie :</div>` + upBtn("A") + upBtn("B");
    else ups = f.tier < 2 ? upBtn(f.path) : `<div class="max">★ Niveau maximum ★</div>`;
    const modes = { first: "Premier", last: "Dernier", strong: "Plus fort" };
    const st = ENG.stats(S, f);
    m.innerHTML = `<div class="fmh"><img src="${RND.frogIcon(f.t, 64, META.look(f.t))}" alt=""><div><b>${F.n}</b><small>${f.path ? F[f.path].n + " · " : ""}niveau ${f.lvl + f.tier + 1}</small></div><button class="x" id="fmX">✕</button></div>
      ${ups}
      ${synInfo(f)}
      <div class="frow">${F.atk !== "none" && F.atk !== "slam" ? `<button class="sm" id="fmMode">Cible : ${modes[f.mode]}</button>` : ""}${st.leap ? `<button class="sm" id="fmLeap">Choisir la zone</button>` : ""}<button class="sm sell" id="fmSell">Vendre ${ICON.dew}${fmt(Math.round(f.spent * .7))}</button></div>`;
    m.classList.add("on"); placeMenu();
    m.querySelectorAll(".up").forEach(b => b.onclick = () => { const w = b.dataset.w, u = ENG.nextUp(S, f, w);
      if (S.opt.noUp){ UI.toast("Règle du jour : aucune amélioration"); return; }
      if (!META.upOwned(f.t, u.step)){ UI.toast("Débloque cette amélioration dans la boutique avec des galets"); return; }
      if (S.dew < u.cost){ UI.toast("Pas assez de rosée"); return; }
      if (ENG.upgrade(S, f, w)){ SND.play("upgrade"); if (tutStep === 3) tutorial(4); openMenu(f); } });
    $("fmX").onclick = closeMenu;
    if ($("fmMode")) $("fmMode").onclick = () => { const k = Object.keys(modes); f.mode = k[(k.indexOf(f.mode) + 1) % 3]; openMenu(f); };
    if ($("fmLeap")) $("fmLeap").onclick = () => { leapPick = true; m.classList.remove("on"); UI.toast("Touche la zone où il doit sauter"); };
    $("fmSell").onclick = () => { ENG.sell(S, f); SND.play("coin"); closeMenu(); };
  }
  function synInfo(f){ const st = ENG.stats(S, f), got = [...new Set(st.syn)].map(t => SYN[t].d.split(" : ")[0]);
    return `<div class="syn"><b>Synergie</b> · ${SYN[f.t].d}${got.length ? `<br><b>Reçoit</b> · ${got.join(", ")}` : "<br>Pose des grenouilles juste à côté pour profiter des synergies."}</div>`; }
  function placeMenu(){ if (!sel) return; const m = $("fmenu"), h = m.offsetHeight, w = m.offsetWidth, y = py(sel.y), x = px(sel.x);
    let top = y - R.cs * .8 - h; if (top < 70) top = y + R.cs * .8; top = Math.min(top, innerHeight - h - 160);
    m.style.top = Math.max(60, top) + "px"; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + "px"; }
  function closeMenu(){ sel = null; leapPick = false; $("fmenu").classList.remove("on"); }

  /* ---------- boutons ---------- */
  $("bLaunch").onclick = () => { if (!S) return; if (ENG.launch(S)){ SND.play("wave"); if (tutStep === 1) tutorial(2); announce(); } };
  $("bSpeed").onclick = () => { const D = META.data(), max = D.speed3 ? 3 : 2; speed = speed >= max ? 1 : speed + 1; D.set.speed = speed; META.save(); updateHud(true); SND.play("click"); };
  $("bPause").onclick = () => pauseMenu();
  function pauseMenu(){
    if (!S) return; paused = true; const D = META.data();
    UI.modal(`<h2>Pause</h2><p class="sub">${LV.n}${S.endless ? " · mode sans fin" : ""}</p>
      <div class="col"><button class="big" id="pResume">Reprendre</button><button id="pRestart">Recommencer</button><button id="pQuit">${daily ? "Terminer et enregistrer mon score" : S.endless ? "Terminer le mode sans fin" : "Quitter le niveau"}</button></div>
      <div class="toggles"><label><input type="checkbox" id="pSnd" ${D.set.sound ? "checked" : ""}> Sons</label><label><input type="checkbox" id="pMus" ${D.set.music ? "checked" : ""}> Musique</label></div>`);
    $("pResume").onclick = () => { UI.closeModal(); paused = false; };
    $("pRestart").onclick = () => { UI.closeModal(); start(idx, startOpts); };
    $("pQuit").onclick = () => { UI.closeModal(); if (daily) dailyEnd(); else if (S.endless) endEndless(); else { albumToast(META.finishLevel(idx, S, false, mode === "hard").album); quit(); UI.show("map"); } };
    $("pSnd").onchange = e => { D.set.sound = e.target.checked; SND.set("sound", D.set.sound); META.save(); };
    $("pMus").onchange = e => { D.set.music = e.target.checked; SND.set("music", D.set.music); META.save(); };
  }
  function announce(){
    const n = S.wave, w = ENG.buildWave(LV, n), big = w.list.find(e => BUGS[e.t].boss) || w.list.find(e => BUGS[e.t].mini);
    banner(big ? `Vague ${n} · ${BUGS[big.t].boss ? "CHEF" : "Mini-chef"} : ${BUGS[big.t].n} !` : `Vague ${n}`, big ? "boss" : "");
    if (big && BUGS[big.t].boss){ const tl = BOSS_TAUNTS[big.t]; if (tl) setTimeout(() => banner(`${BUGS[big.t].n} : « ${tl[n % tl.length]} »`, "boss"), 2600); }
    if (big && idx === 0 && tutStep >= 0 && tutStep < 6 && BUGS[big.t].mini){ tutorial(6); }
  }
  let bannerT = 0;
  function banner(txt, cls){ const b = $("banner"); b.textContent = txt; b.className = "on " + (cls || ""); clearTimeout(bannerT); bannerT = setTimeout(() => b.className = "", 2400); }
  const vib = ms => { if (META.data().set.vib && navigator.vibrate) try{ navigator.vibrate(ms); }catch(e){} };

  /* ---------- tutoriel (niveau 1) ---------- */
  function tutorial(step){
    tutStep = step; const D = META.data();
    if (step === 0){ // meilleure case pour la première Rainette
      let best = null; for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ if (!ENG.canPlace(S, x, y)) continue; let sc = 0; S.paths.forEach(p => { for (let d = 0; d < p.len; d += .5){ const q = ENG.posAt(p, d); if (Math.hypot(q.x - x, q.y - y) <= 2.2) sc++; } }); if (!best || sc > best.sc) best = { x, y, sc }; }
      tutCell = best; UI.say(STORY.tut_place); }
    if (step === 1){ tutCell = null; UI.say(STORY.tut_launch); }
    if (step === 2){ /* attend la première rosée */ }
    if (step === 3) UI.say(STORY.tut_upgrade);
    if (step === 4){ /* attend la vague 5 */ }
    if (step === 5){ UI.say(STORY.tut_early); }
    if (step === 6){ UI.say(STORY.tut_mini); D.tut = 1; META.save(); tutStep = 7; }
  }
  function tutTick(){
    if (tutStep === 2 && S.stats.kills > 0){ tutStep = 2.5; UI.say(STORY.tut_dew); }
    if (tutStep === 2.5 && S.wave >= 3 && S.frogs.some(f => { const u = ENG.nextUp(S, f, "c"); return u && S.dew >= u.cost; })) tutorial(3);
    if (tutStep === 4 && S.wave >= 5) tutorial(5);
  }

  /* ---------- fin de niveau ---------- */
  function onWin(){
    SND.play("win"); const r = META.finishLevel(idx, S, true, mode === "hard"); albumToast(r.album); endlessSnap = { ...S.stats, types: { ...S.stats.types }, byType: { ...S.stats.byType } };
    const st = mode === "normal" ? LEVEL_STORY[idx] : null, D = META.data();
    const show = () => endScreen(true, r);
    if (st && st.after && !D.story[st.after]){ D.story[st.after] = 1; META.save(); UI.say(STORY[st.after], show); } else show();
  }
  function endScreen(won, r){
    paused = true; const stars = r.stars;
    const lines = r.lines.map(([t, g]) => `<div class="gl"><span>${t}</span><b>+${g} ${ICON.pebble}</b></div>`).join("") || `<div class="gl"><span>Aucun galet cette fois</span></div>`;
    UI.modal(`<h2>${won ? (mode === "hard" ? "Victoire en difficile ! 👑" : "Victoire !") : "Le nid est envahi…"}</h2>
      ${won ? `<div class="stars">${[1, 2, 3].map(k => `<span class="st${k <= stars ? " on" : ""}" style="animation-delay:${k * .35}s">★</span>`).join("")}</div><p class="sub">${S.tad} têtard${S.tad > 1 ? "s" : ""} sur ${S.maxTad} sauvés</p>`
        : `<p class="sub">Tu as tenu ${S.cleared} vague${S.cleared > 1 ? "s" : ""} sur ${S.waves}.</p>`}
      <div class="gains">${lines}<div class="gl tot"><span>Total</span><b>+${r.gal} ${ICON.pebble}</b></div></div>
      ${r.gal ? `<button class="ad" id="eAd">▶ Regarder une pub (test) : galets ×2</button>` : ""}
      <div class="col">${won ? `<button class="big" id="eEndless">Continuer en mode sans fin</button>` : `<button class="big" id="eRetry">Réessayer</button>`}
      ${won ? `<button id="eRetry">Rejouer</button>` : ""}<button id="eMap">Carte</button></div>`);
    if (won) setTimeout(() => { for (let k = 1; k <= stars; k++) setTimeout(() => SND.play("star"), k * 350); }, 50);
    if ($("eAd")) $("eAd").onclick = () => { UI.fakeAd(() => { META.data().gal += r.gal; META.save(); UI.toast(`+${r.gal} galets en plus !`); $("eAd").remove(); UI.refreshTop(); }); };
    if ($("eEndless")) $("eEndless").onclick = () => { UI.closeModal(); ENG.startEndless(S); paused = false; banner("Mode sans fin ! Tiens le plus longtemps possible", ""); updateHud(true); };
    $("eRetry").onclick = () => { UI.closeModal(); start(idx, startOpts); };
    $("eMap").onclick = () => { UI.closeModal(); quit(); UI.show("map"); };
    UI.refreshTop();
  }
  function endEndless(){
    const D = META.data(), L = LV, snap = endlessSnap || S.stats, st = S.stats;
    META.addStats({ kills: st.kills - snap.kills, flyKills: st.fly - snap.fly, armorKills: st.armor - snap.armor, bossKills: st.boss - snap.boss, built: st.built - snap.built, upgrades: st.upgrades - snap.upgrades, dewTotal: st.dewGot - snap.dewGot, waves: 0, endlessWaves: Math.max(0, S.cleared - L.waves) });
    const by = {}; for (const t in st.byType) { const v = st.byType[t] - ((snap.byType || {})[t] || 0); if (v > 0) by[t] = v; } albumToast(META.addAlbum(by));
    const n = Math.max(0, S.cleared - L.waves), g = n * (L.boss ? 2 : 1), rec = Math.max(D.best[idx] || 0, S.cleared), isRec = S.cleared > (D.best[idx] || 0);
    if (isRec) LB.push("L" + (idx + 1), D.profile.name, S.cleared);
    D.best[idx] = rec; D.stats.bestWave = Math.max(D.stats.bestWave, S.cleared); D.gal += g; META.save();
    paused = true;
    UI.modal(`<h2>Fin du mode sans fin</h2><p class="sub">Vague ${S.cleared} atteinte${isRec ? " · nouveau record !" : ` · record : ${rec}`}</p>
      <div class="gains"><div class="gl"><span>${n} vague${n > 1 ? "s" : ""} en plus</span><b>+${g} ${ICON.pebble}</b></div></div>
      ${g ? `<button class="ad" id="eAd">▶ Regarder une pub (test) : galets ×2</button>` : ""}
      <button class="lbbtn" id="eLb">🏆 Classement du mode sans fin</button>
      <div class="col"><button class="big" id="eRetry">Rejouer le niveau</button><button id="eMap">Carte</button></div>`);
    $("eLb").onclick = () => UI.lbModal("L" + (idx + 1), `${L.n} · sans fin`, "vague", () => { quit(); UI.show("map"); });
    if ($("eAd")) $("eAd").onclick = () => UI.fakeAd(() => { D.gal += g; META.save(); UI.toast(`+${g} galets en plus !`); $("eAd").remove(); UI.refreshTop(); });
    $("eRetry").onclick = () => { UI.closeModal(); start(idx, startOpts); };
    $("eMap").onclick = () => { UI.closeModal(); quit(); UI.show("map"); };
    UI.refreshTop();
  }

  function albumToast(list){ if (list && list.length) setTimeout(() => UI.toast(`📖 Nouveau dans l'album : ${list.map(t => BUGS[t].n).join(", ")}`), 900); }
  function dailyEnd(){
    paused = true; const D = META.data(), r = META.dailyFinish(daily, S); albumToast(r.album); LB.push("D" + daily.key, D.profile.name, r.score);
    const lines = r.lines.map(([t, g]) => `<div class="gl"><span>${t}</span><b>+${g} ${ICON.pebble}</b></div>`).join("") || `<div class="gl"><span>Pas de nouveau record aujourd'hui</span></div>`;
    UI.modal(`<h2>Niveau du jour</h2><p class="sub">Tu as tenu <b>${r.score}</b> vague${r.score > 1 ? "s" : ""}${r.record ? " · record du jour !" : ""}</p>
      <div class="gains">${lines}</div>${r.gal ? `<button class="ad" id="eAd">▶ Regarder une pub (test) : galets ×2</button>` : ""}
      <button class="lbbtn" id="eLb">🏆 Classement du jour</button>
      <div class="col"><button class="big" id="eRetry">Réessayer</button><button id="eMap">Accueil</button></div>`);
    if ($("eAd")) $("eAd").onclick = () => UI.fakeAd(() => { D.gal += r.gal; META.save(); UI.toast(`+${r.gal} galets en plus !`); $("eAd").remove(); UI.refreshTop(); });
    $("eLb").onclick = () => UI.lbModal("D" + daily.key, "Niveau du jour", "vague", () => { quit(); UI.show("home"); });
    $("eRetry").onclick = () => { UI.closeModal(); start(idx, startOpts); };
    $("eMap").onclick = () => { UI.closeModal(); quit(); UI.show("home"); };
    UI.refreshTop();
  }

  /* ---------- événements du moteur ---------- */
  function handle(ev){
    switch (ev.k){
      case "tongue": fx.push({ k: "tongue", f: ev.f, x: ev.x, y: ev.y, t: 0, d: ev.big ? .25 : .14, big: ev.big }); SND.play(ev.big ? "gulp" : "tongue"); break;
      case "kill": { const n = ev.boss ? 24 : 5; for (let i = 0; i < n; i++) fx.push({ k: "part", star: 1, x: ev.x, y: ev.y, vx: (Math.random() - .5) * (ev.boss ? 6 : 3), vy: (Math.random() - .9) * (ev.boss ? 6 : 3), t: 0, d: ev.boss ? 1.2 : .55, col: ev.boss ? "#FFD84D" : ["#9EE6FF", "#FFE14D", "#FFFFFF"][i % 3], r: Math.random() * 6 });
        if (ev.boss){ slow = 1.6; flash = .5; shake = .4; SND.play("bossdown"); setTimeout(() => banner(`${BUGS[ev.t].n} est vaincu !`, ""), 300); }
        if (fx.filter(f => f.k === "txt").length < 14) fx.push({ k: "txt", x: ev.x, y: ev.y - .3, s: "+" + ev.g, t: 0, d: .8, col: "#BFF3FF" }); SND.play("kill"); break; }
      case "leak": nestFlash = .5; shake = .25; vib(40); SND.play("leak"); fx.push({ k: "txt", x: S.nest.x, y: S.nest.y - .6, s: "−" + ev.n + " têtard" + (ev.n > 1 ? "s" : ""), t: 0, d: 1.2, col: "#FF8A8A", big: 1 }); break;
      case "clear": fx.push({ k: "txt", x: 4, y: 5.5, s: `Vague ${ev.n} terminée · +${ev.g}`, t: 0, d: 1.6, col: "#FFFFFF", big: 1 }); SND.play("coin"); break;
      case "early": UI.toast(`Vague lancée en avance : +${ev.n} rosée`); break;
      case "slam": fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .35, col: "#E8C38A" }); SND.play("slam"); shake = Math.max(shake, .08); break;
      case "splat": fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .3, col: "#6BE36B" }); SND.play("splat"); break;
      case "goo": fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .3, col: "#9EF0FF" }); break;
      case "chain": fx.push({ k: "chain", f: ev.f, pts: ev.pts, t: 0, d: .18 }); SND.play("tongue"); break;
      case "dig": fx.push({ k: "dirt", x: ev.x, y: ev.y, t: 0, d: .35 }); break;
      case "glide": fx.push({ k: "zap", x: ev.x, y: ev.y, x2: ev.e.x, y2: ev.e.y, t: 0, d: .12 }); break;
      case "spread": fx.push({ k: "zap", x: ev.x, y: ev.y, x2: ev.x2, y2: ev.y2, t: 0, d: .25, col: "#6BE36B" }); break;
      case "morph": for (let i = 0; i < 8; i++) fx.push({ k: "part", x: ev.x, y: ev.y, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, t: 0, d: .6, col: "#FF8FC2" }); break;
      case "event": { const E = EVENTS[ev.e]; banner(`${E.n} · ${E.d}`, ""); SND.play("event"); break; }
      case "heron": fx.push({ k: "heronhit", y: ev.y, t: 0, d: .6 }); SND.play("heron"); shake = .2; break;
      case "web": fx.push({ k: "zap", x: ev.x, y: ev.y, x2: ev.f.x, y2: ev.f.y, t: 0, d: .4, col: "#FFFFFF" }); SND.play("web"); break;
      case "place": ev.f.born = time; break;
      case "wave": pvWave = -1; break;
      case "won": setTimeout(onWin, 500); break;
      case "lost": setTimeout(() => { SND.play("lose"); if (daily) dailyEnd(); else if (S.endless) endEndless(); else { const r = META.finishLevel(idx, S, false, mode === "hard"); albumToast(r.album); endScreen(false, r); } }, 500); break;
    }
  }

  /* ---------- boucle ---------- */
  function loop(now){
    raf = requestAnimationFrame(loop); if (!running) return;
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; time += dt;
    const blocked = paused || UI.busy();
    if (slow > 0) slow -= dt; const tscale = slow > 0 ? .25 : 1;
    if (!blocked && S){ acc += dt * speed * tscale; let n = 0; while (acc >= 1 / 60 && n < 10){ ENG.step(S, 1 / 60); acc -= 1 / 60; n++; } if (n >= 10) acc = 0;
      for (const ev of S.ev) handle(ev); S.ev.length = 0; if (tutStep >= 0) tutTick();
      META.data().stats.playTime += dt; }
    if (S) SND.setBoss(S.bugs.some(e => e.B.boss));
    draw(blocked ? 0 : dt * speed * tscale); updateHud();
  }
  function draw(dt){
    if (!R || !S) return; const cs = R.cs;
    c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    let sx = 0, sy = 0; if (shake > 0){ shake -= dt; sx = (Math.random() - .5) * 6; sy = (Math.random() - .5) * 6; }
    c.translate(sx, sy); c.drawImage(bgc, 0, 0, R.W, R.H);
    RND.ambient(c, WORLDS[LV.w].theme, R, time);
    // nid : têtards
    const nx = px(S.nest.x), ny = py(S.nest.y), show = Math.min(12, Math.ceil(S.tad / S.maxTad * 12));
    for (let i = 0; i < show; i++){ const a = time * 1.5 + i * 2.1, r = cs * (.12 + (i % 3) * .07); RND.ell(c, nx + Math.cos(a) * r * 1.4, ny + Math.sin(a) * r * .6, cs * .045, cs * .035, "#2B2140"); }
    if (nestFlash > 0){ nestFlash -= dt; c.globalAlpha = nestFlash; RND.circ(c, nx, ny, cs * .7, "#FF4D4D"); c.globalAlpha = 1; }
    // flaques
    for (const p of S.puddles){ c.globalAlpha = .45 * Math.min(1, p.t / 1); RND.ell(c, px(p.x), py(p.y), p.r * cs, p.r * cs * .7, "#58D16A"); c.globalAlpha = 1; }
    // cases valides pendant le glisser
    if (drag){ for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (ENG.canPlace(S, x, y)){ c.globalAlpha = .35 + .15 * Math.sin(time * 6); RND.circ(c, px(x), py(y), cs * .4, "#FFFFFF"); c.globalAlpha = 1; }
      if (drag.cell){ const F = FROGS[drag.t], r = F.range * (S.grid[drag.cell.y][drag.cell.x].bonus === "range" ? 1.2 : LV.dark); rangeCircle(px(drag.cell.x), py(drag.cell.y), r * cs, true);
        RND.frog(c, drag.t, px(drag.cell.x), py(drag.cell.y), cs * .9, { time, ...META.look(drag.t) }); } }
    if (tutCell && tutStep === 0){ c.strokeStyle = "#FFE14D"; c.lineWidth = 4; c.beginPath(); c.arc(px(tutCell.x), py(tutCell.y), cs * (.45 + .08 * Math.sin(time * 6)), 0, 7); c.stroke(); }
    if (sel){ const st = ENG.stats(S, sel); rangeCircle(px(sel.x), py(sel.y), st.range * cs, false);
      if (st.leap){ c.setLineDash([6, 6]); rangeCircle(px(sel.x), py(sel.y), st.leap * cs, false, "rgba(232,195,138,.9)"); c.setLineDash([]); if (sel.leap){ c.strokeStyle = "#E8C38A"; c.lineWidth = 3; c.beginPath(); c.arc(px(sel.leap[0]), py(sel.leap[1]), 1.35 * cs, 0, 7); c.stroke(); } } }
    // grenouilles
    const frogs = S.frogs.slice().sort((a, b) => a.y - b.y);
    const synOf = (x, y, ign) => S.frogs.filter(o => o !== ign && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) === 1);
    const synFocus = sel ? { x: sel.x, y: sel.y, f: sel } : drag && drag.cell ? { x: drag.cell.x, y: drag.cell.y } : null;
    if (synFocus){ c.setLineDash([4, 5]); c.strokeStyle = "#FFE14D"; c.lineWidth = 3; for (const o of synOf(synFocus.x, synFocus.y, synFocus.f)){ c.beginPath(); c.moveTo(px(synFocus.x), py(synFocus.y)); c.lineTo(px(o.x), py(o.y)); c.stroke();
        c.fillStyle = "#FFE14D"; c.font = `${cs * .3}px sans-serif`; c.textAlign = "center"; c.fillText("✦", (px(o.x) + px(synFocus.x)) / 2, (py(o.y) + py(synFocus.y)) / 2 + cs * .1); } c.setLineDash([]); }
    for (const f of frogs){ let hy = 0, hs = 1; if (f.born != null){ const k = (time - f.born) / .45; if (k < 1){ hy = -Math.sin(k * Math.PI) * cs * .7; hs = .7 + .3 * k; } else f.born = null; }
      RND.frog(c, f.t, px(f.x), py(f.y) + hy, cs * .9 * hs, { time, ph: f.id, anim: f.anim, face: f.face, lvl: f.lvl, tier: f.tier, path: f.path, ...META.look(f.t) });
      if (f.web > 0){ const x = px(f.x), y = py(f.y); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.5; for (let k = 0; k < 8; k++){ const a = k / 8 * 6.283; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * cs * .5, y + Math.sin(a) * cs * .5); c.stroke(); }
        for (let r = 1; r <= 3; r++){ c.beginPath(); for (let k = 0; k <= 8; k++){ const a = k / 8 * 6.283, rr = cs * .16 * r; k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.stroke(); } }
      for (const g of f.gl){ RND.frog(c, "volante", px(g.x), py(g.y), cs * .42, { time, face: Math.cos(g.a) > 0 ? -1 : 1 }); } }
    // langues (sous les insectes)
    for (const e of fx) if (e.k === "tongue"){ const fx0 = px(e.f.x), fy0 = py(e.f.y) - cs * .05, k = 1 - Math.abs(e.t / e.d * 2 - 1), tx = fx0 + (px(e.x) - fx0) * k, ty = fy0 + (py(e.y) - fy0) * k;
      c.strokeStyle = "#FF6F95"; c.lineWidth = e.big ? cs * .14 : cs * .08; c.lineCap = "round"; c.beginPath(); c.moveTo(fx0, fy0); c.lineTo(tx, ty); c.stroke(); RND.circ(c, tx, ty, e.big ? cs * .11 : cs * .07, "#FF8FB0"); }
    // insectes : sol puis volants
    const bugs = S.bugs.slice().sort((a, b) => (a.fly - b.fly) || a.y - b.y);
    for (const e of bugs){ if (e.y < -.6) continue; RND.bug(c, e, px(e.x), py(e.y), cs, time); }
    // tirs
    for (const s of S.shots){ RND.circ(c, px(s.x), py(s.y), cs * .1, s.k === "spit" ? "#4FD15F" : "#9EF0FF"); RND.circ(c, px(s.x) - 2, py(s.y) - 2, cs * .04, "rgba(255,255,255,.8)"); }
    // météo et héron
    if (S.evt){ const k = S.evt.k, a = Math.min(1, S.evt.t / 2, (S.evt.max - S.evt.t) / 1.5);
      if (k === "rain"){ c.strokeStyle = `rgba(200,230,255,${.5 * a})`; c.lineWidth = 1.5; for (let i = 0; i < 70; i++){ const x = (RND.hash(i, 1) * R.W + time * 40) % R.W, y = (RND.hash(i, 2) * R.H + time * 600) % R.H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 14); c.stroke(); } }
      if (k === "night"){ c.fillStyle = `rgba(20,16,50,${.35 * a})`; c.fillRect(0, 0, R.W, R.H); }
      if (k === "wind"){ c.strokeStyle = `rgba(255,255,255,${.45 * a})`; c.lineWidth = 2; for (let i = 0; i < 14; i++){ const y = RND.hash(i, 5) * R.H, x = (RND.hash(i, 6) * R.W + time * 400) % (R.W + 120) - 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y - 6, x + 60, y); c.stroke(); } }
      if (k === "fireflies") for (let i = 0; i < 26; i++){ const x = R.ox + (RND.hash(i, 7) * 9 + Math.sin(time + i) * .3) * cs, y = R.oy + (RND.hash(i, 8) * 12 + Math.cos(time * .8 + i) * .3) * cs; c.globalAlpha = a * (.5 + .5 * Math.sin(time * 4 + i)); RND.circ(c, x, y, cs * .08, "#FFF58A"); RND.circ(c, x, y, cs * .03, "#FFFFFF"); c.globalAlpha = 1; } }
    if (S.heron){ const k = 1 - S.heron.t / 2.5, hx = -cs + k * (R.W + 2 * cs), hy = py(S.heron.y) - cs * 1.4; c.globalAlpha = .9; RND.ell(c, hx, hy, cs * .5, cs * .18, "#E8EEF5"); RND.circ(c, hx + cs * .45, hy - cs * .18, cs * .12, "#E8EEF5");
      c.fillStyle = "#F2A33A"; c.beginPath(); c.moveTo(hx + cs * .55, hy - cs * .2); c.lineTo(hx + cs * .9, hy - cs * .15); c.lineTo(hx + cs * .55, hy - cs * .12); c.fill(); RND.ell(c, hx - cs * .1, hy - cs * .1, cs * .45, cs * .12, "#C9D3DE", Math.sin(time * 10) * .4);
      c.globalAlpha = .25 + .15 * Math.sin(time * 10); c.fillStyle = "#FFFFFF"; c.fillRect(R.ox, py(S.heron.y) - cs * .5, cs * 9, cs); c.globalAlpha = 1; }
    // effets
    for (let i = fx.length - 1; i >= 0; i--){ const e = fx[i]; e.t += dt || 0; const k = e.t / e.d; if (k >= 1){ fx.splice(i, 1); continue; }
      if (e.k === "part"){ e.x += e.vx * (dt || 0); e.y += e.vy * (dt || 0); e.vy += 4 * (dt || 0); c.globalAlpha = 1 - k; if (e.star){ c.fillStyle = e.col; c.font = `${cs * .28}px sans-serif`; c.textAlign = "center"; c.fillText("★", px(e.x), py(e.y)); } else RND.circ(c, px(e.x), py(e.y), cs * .05, e.col); c.globalAlpha = 1; }
      else if (e.k === "heronhit"){ c.globalAlpha = 1 - k; c.fillStyle = "#FFFFFF"; c.fillRect(R.ox, py(e.y) - cs * .45, cs * 9, cs * .9); c.globalAlpha = 1; }
      else if (e.k === "txt"){ c.globalAlpha = 1 - k * k; c.fillStyle = e.col; c.font = `700 ${e.big ? cs * .4 : cs * .3}px Fredoka, sans-serif`; c.textAlign = "center"; c.strokeStyle = "rgba(43,33,64,.8)"; c.lineWidth = 3; const yy = py(e.y) - k * cs * .6; c.strokeText(e.s, px(e.x), yy); c.fillText(e.s, px(e.x), yy); c.globalAlpha = 1; }
      else if (e.k === "ring"){ c.globalAlpha = 1 - k; c.strokeStyle = e.col; c.lineWidth = 4; c.beginPath(); c.arc(px(e.x), py(e.y), Math.max(1, e.r * cs * (.4 + k * .6)), 0, 7); c.stroke(); c.globalAlpha = 1; }
      else if (e.k === "chain"){ c.strokeStyle = "#FFB15C"; c.lineWidth = 3; c.beginPath(); c.moveTo(px(e.f.x), py(e.f.y)); e.pts.forEach(p => c.lineTo(px(p[0]), py(p[1]))); c.stroke(); }
      else if (e.k === "zap"){ c.globalAlpha = 1 - k; c.strokeStyle = e.col || "#FFB15C"; c.lineWidth = 2; c.beginPath(); c.moveTo(px(e.x), py(e.y)); c.lineTo(px(e.x2), py(e.y2)); c.stroke(); c.globalAlpha = 1; }
      else if (e.k === "dirt"){ for (let j = 0; j < 5; j++){ c.globalAlpha = 1 - k; RND.circ(c, px(e.x) + Math.cos(j * 1.3) * cs * .3 * k, py(e.y) - Math.sin(j * 1.3) * cs * .3 * k, cs * .06, "#8A6236"); } c.globalAlpha = 1; } }
    if (flash > 0){ flash -= dt || .016; c.globalAlpha = Math.max(0, flash); c.fillStyle = "#FFFFFF"; c.fillRect(-10, -10, R.W + 20, R.H + 20); c.globalAlpha = 1; }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  const ICO_CACHE = {}; const bugIco = t => ICO_CACHE[t] || (ICO_CACHE[t] = RND.bugIcon(t, 48));
  function rangeCircle(x, y, r, ok, col){ c.fillStyle = ok ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.1)"; c.strokeStyle = col || "rgba(255,255,255,.75)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }

  /* ---------- HUD ---------- */
  function updateHud(force){
    if (!S) return; const h = hudCache, set = (id, v) => { if (force || h[id] !== v){ h[id] = v; $(id).innerHTML = v; } };
    set("hTad", `${ICON.tad}<b>${S.tad}</b><small>/${S.maxTad}</small>`);
    set("hDew", `${ICON.dew}<b>${fmt(S.dew)}</b>`);
    set("hWave", daily ? `${ICON.wave}<b>${S.wave}</b><small>∞</small>` : S.endless ? `${ICON.wave}<b>${S.wave}</b><small>∞</small>` : `${ICON.wave}<b>${S.wave}</b><small>/${S.waves}</small>`);
    set("bSpeed", `×${speed}`);
    const can = ENG.canLaunch(S), bonus = ENG.earlyBonus(S);
    const txt = !can ? (S.wave >= S.waves && !S.endless && !daily ? "Dernière vague !" : "Vague en cours…") : `Lancer la vague ${S.wave + 1}${bonus ? ` <span class="bonus">+${bonus} ${ICON.dew}</span>` : ""}`;
    set("bLaunch", txt);
    if (pvWave !== S.wave){ pvWave = S.wave; const n = S.wave + 1, pv = $("preview");
      if (!daily && !S.endless && n > S.waves){ pv.innerHTML = ""; } else { const w = ENG.buildWave(LV, n), cnt = {}; w.list.forEach(e => cnt[e.t] = (cnt[e.t] || 0) + 1);
        pv.innerHTML = `<span class="lbl">Vague ${n} :</span>` + Object.entries(cnt).sort((a, b) => isBig(b[0]) - isBig(a[0])).slice(0, 5).map(([t, k]) => `<span class="pv${isBig(t) ? " boss" : ""}"><img src="${bugIco(t)}" alt="">${isBig(t) ? (BUGS[t].boss ? "CHEF" : "×" + k) : "×" + k}</span>`).join(""); } } $("bLaunch").classList.toggle("off", !can);
    $("bLaunch").classList.toggle("pulse", can && (tutStep === 1));
    document.querySelectorAll(".fcard").forEach(b => { const poor = S.dew < FROGS[b.dataset.t].cost || (S.opt.oneType && S.oneType && S.oneType !== b.dataset.t); if (b._poor !== poor){ b._poor = poor; b.classList.toggle("poor", poor); } b.classList.toggle("pulse", tutStep === 0 && b.dataset.t === "rainette"); });
    if (sel && $("fmenu").classList.contains("on") && Math.floor(time * 4) !== h._mt){ h._mt = Math.floor(time * 4);   // redessine seulement si un bouton devient payable ou non
      const sig = ["c", "A", "B"].map(w => { const u = ENG.nextUp(S, sel, w); return u ? (S.dew >= u.cost ? 1 : 0) : "-"; }).join("") + sel.lvl + sel.tier;
      if (h._sig !== sig){ h._sig = sig; openMenu(sel); } }
  }
  addEventListener("resize", () => { if (S){ layout(); placeMenu(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && S && S.state === "play" && !paused && !UI.busy()) pauseMenu(); });

  return { start, quit, layout, cellPx: (x, y) => ({ x: px(x), y: py(y), cs: R.cs }), setSpeed: v => { speed = v; }, get S(){ return S; }, get running(){ return running; } };
})();
