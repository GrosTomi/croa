/* ============ Croâ Défense : écran de niveau ============ */
"use strict";
const GAME = (() => {
  const $ = id => document.getElementById(id);
  const cv = $("cv"), c = cv.getContext("2d");
  let lastDraw = 0; const UI_Z = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gz")) || 1;
  let S = null, LV = null, idx = 0, R = null, bgc = null, running = false, paused = false, speed = 1, raf = 0, lastT = 0, acc = 0;
  let leakBy = {}, plan = [], lastBuild = null, autoT = 0, sel = null, leapPick = false, drag = null, fx = [], shake = 0, nestFlash = 0, time = 0, endlessSnap = null, adDew = false, tutStep = -1, tutCell = null, hudCache = {};
  let mode = "normal", startOpts = {}, daily = null, slow = 0, flash = 0, pvWave = -1, chal = null;
  let powPick = false, heroPick = false, undoF = null, undoT = 0, handMode = null, handT0 = 0;
  const MODES = { first: "Premier", last: "Dernier", strong: "Plus fort", near: "Plus proche", air: "Volants d'abord" };
  const heroName = () => META.data().profile.name || "Léo";
  const formOf = f => f && !f.hero && f.path && f.tier ? f.t + f.path : "";
  const formName = (t, k) => EVOLVE.forms.list[t] && EVOLVE.forms.list[t][k] ? EVOLVE.forms.list[t][k].n : "";
  const frogImg = (f, px) => f.hero ? RND.frogIcon("leo", px, { outfit: META.data().outfit }) : f.path && f.tier ? EVOLVE.forms.icon(f.t, f.path, f.tier, px) : RND.frogIcon(f.t, px, META.look(f.t));
  /* une grenouille sur la carte : forme de sa voie, sinon accessoires des améliorations classiques */
  function drawFrog(f, x, y, s){
    if (f.hero){ RND.frog(c, "leo", x, y, s, { time, ph: f.id, anim: f.anim, face: f.face, lvl: null, outfit: META.data().outfit }); return; }
    if (f.path && f.tier && EVOLVE.forms.draw(c, f.t, f.path, f.tier, x, y, s, time + f.id * .7, f.face, f.anim)) return;
    if (f.lvl) EVOLVE.classic(c, f.t, { lvl: f.lvl, p: null, tier: 0 }, x, y, s, time + f.id * .7, { ph: f.id, anim: f.anim, face: f.face, ...META.look(f.t) });
    else RND.frog(c, f.t, x, y, s, { time, ph: f.id, anim: f.anim, face: f.face, lvl: null, ...META.look(f.t) });
  }
  const isBig = t => BUGS[t].boss || BUGS[t].mini;
  const fmt = n => Math.floor(n).toLocaleString({ en: "en-GB", es: "es-ES" }[typeof LANG !== "undefined" && LANG] || "fr-FR");

  /* ---------- mise en page ---------- */
  // petits téléphones : bas d'écran compact pour laisser plus de place au terrain
  const isCompact = () => innerHeight < 760 && innerWidth < 600;
  let Z = { k: 1, x: 0, y: 0 }, R0 = null;   // zoom à deux doigts (k = grossissement, x/y = décalage)
  function layout(){
    $("game").classList.toggle("compact", isCompact());
    const W = innerWidth, H = innerHeight, dpr = Math.min(META.data().set.lite ? 1.25 : 2.5, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
    const top = ($("hud").getBoundingClientRect().height || 64) + 6, bot = ($("bottom").getBoundingClientRect().height || 150) + 6;
    const cs = Math.min(W / 9.5, (H - top - bot) / 12.6), ox = (W - cs * 9) / 2, oy = top + (H - top - bot - cs * 12) / 2;
    R0 = { W, H, dpr, cs, ox, oy, top, bot }; applyZoom();
  }
  function applyZoom(regen = true){
    const b = R0, k = Z.k, cs = b.cs * k, gw = cs * 9, gh = cs * 12;
    // le terrain zoomé reste dans la zone de jeu
    const minX = Math.min(b.ox, b.W - gw - b.ox), maxX = Math.max(b.ox, b.W - gw - b.ox), minY = Math.min(b.oy, b.H - b.bot - gh), maxY = Math.max(b.oy, b.top);
    const ox = Math.max(minX, Math.min(maxX, b.ox - (gw - b.cs * 9) / 2 + Z.x)), oy = Math.max(minY, Math.min(maxY, b.oy - (gh - b.cs * 12) / 2 + Z.y));
    Z.x = ox - (b.ox - (gw - b.cs * 9) / 2); Z.y = oy - (b.oy - (gh - b.cs * 12) / 2);
    R = { W: b.W, H: b.H, dpr: b.dpr, cs, ox, oy };
    if (S && regen) bgc = RND.background(S, LV, WORLDS[LV.w].theme, R);
  }
  const px = x => R.ox + (x + .5) * R.cs, py = y => R.oy + (y + .5) * R.cs;
  const cellAt = (cx, cy) => ({ x: Math.floor((cx - R.ox) / R.cs), y: Math.floor((cy - R.oy) / R.cs) });

  /* ---------- démarrage ---------- */
  function start(i, opts = {}){
    idx = i; startOpts = opts; adDew = !!opts.adDew; daily = opts.daily || null; chal = opts.chal || null; mode = opts.sandbox ? "sandbox" : daily ? (daily.kind || "daily") : chal ? "chal" : opts.hard ? "hard" : opts.relaxed ? "relaxed" : "normal";
    if (daily){ const dl = META.dailyLevel(daily); LV = dl.L; S = ENG.create(LV, dl.opts); }
    else if (mode === "sandbox"){ LV = { ...LEVELS[i], waves: 9999, ch: null }; S = ENG.create(LV, { ...META.engineOpts(i), hero: true, powers: true, unlocked: () => true, tad: 99 }); S.dew = 999999; }
    else { LV = LEVELS[i]; S = ENG.create(LV, { ...META.engineOpts(i), ...(chal ? META.chalOpts(chal) : {}), hard: mode === "hard", ...(mode === "relaxed" ? { hpMul: .6, relaxed: true } : {}) }); }
    powPick = heroPick = false; hideUndo(); setHand(null); Z = { k: 1, x: 0, y: 0 };
    savedAt = -1; if (!opts.resume) clearResume();
    if (adDew) S.dew += 100; leakBy = {}; autoT = 0; plan = (opts.plan || []).map(p => ({ ...p })); tutStep = -1; tutCell = null; slow = 0; flash = 0; pvWave = -1;
    const Dset = META.data().set; sel = null; leapPick = false; drag = null; fx = []; paused = false; speed = Math.min(Dset.speed || 1, META.data().speed3 ? 3 : 2); endlessSnap = null; hudCache = {};
    document.body.classList.add("ingame"); $("game").classList.add("on");
    buildBar(); layout(); closeMenu(); updateHud(true);
    SND.music(LV.w); running = true; lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    const D = META.data(), st = mode === "normal" || mode === "relaxed" ? LEVEL_STORY[i] : null;
    const intros = () => {   // présentation du héros puis des pouvoirs, une seule fois
      if (S.heroOn && !D.story.hero_intro){ D.story.hero_intro = 1; META.save(); UI.say(STORY.hero_intro, () => { setHand("hero"); intros(); }); return; }
      if (S.powOn && !D.story.pow_intro){ D.story.pow_intro = 1; META.save(); UI.say(STORY.pow_intro, () => { if (!handMode) setHand("powers"); }); return; } };
    const afterStory = () => { if ((mode === "normal" || mode === "relaxed") && i === 0 && !D.tut) tutorial(0);
      if (mode === "hard") banner("Mode difficile : insectes +60 % de vie", "boss"); if (daily) banner(daily.kind ? daily.rule.n : `Niveau du jour · ${daily.rule.n}`, ""); if (mode === "relaxed") banner("Mode détendu : insectes −40 % de vie, 2 étoiles au plus", "");
      if (chal) banner(`Défi du marais · ${META.heatOf(chal)} 🔥`, "boss"); if (plan.length) banner("Touche une grenouille transparente pour la reposer", "");
      if (mode === "sandbox"){ banner("Bac à sable : rosée illimitée, tout est débloqué", ""); return; } intros(); };
    if (opts.resume){ applyResume(opts.resume); intros(); return; }
    if (mode !== "sandbox" && st && st.before && !D.story[st.before]){ D.story[st.before] = 1; META.save(); UI.say(STORY[st.before], afterStory); } else afterStory();
  }
  /* ---------- reprise d'une partie interrompue (appel, app fermée…) ----------
     L'état est enregistré au début de chaque vague (aucun insecte sur le terrain) */
  const RES_KEY = "croa-reprise-v1", RES_SKIP = new Set(["L", "opt", "paths", "air", "ev", "bugs", "shots", "queue", "puddles", "grid", "frogs", "hero", "closed", "heron"]);
  let savedAt = -1;
  const canResume = () => mode === "normal" || mode === "hard" || mode === "relaxed" || mode === "chal";
  function saveResume(){ if (!S || !canResume()) return;
    try{ const st = {}; for (const k in S) if (!RES_SKIP.has(k)) st[k] = S[k];
      st.closed = [...S.closed]; st.grid = S.grid.map(r => r.map(c => ({ ...c, frog: null })));
      if (st.warn) st.warn = { ...st.warn, moved: undefined };
      const frogs = S.frogs.map(f => { const o = {}; for (const k in f){ const v = f[k]; if (v && typeof v === "object" && (v.B || v.segs || v.pts && v.len != null || k === "tg" || k === "target")) continue; o[k] = v; } return o; });
      const { plan, resume, ...opts } = startOpts || {};
      localStorage.setItem(RES_KEY, JSON.stringify({ v: 1, idx, opts, mode, at: Date.now(), S: st, frogs, name: LV.n })); savedAt = S.wave; }catch(e){} }
  function clearResume(){ savedAt = -1; try{ localStorage.removeItem(RES_KEY); }catch(e){} }
  function pendingResume(){ try{ const r = JSON.parse(localStorage.getItem(RES_KEY) || "null"); if (!r || r.v !== 1 || Date.now() - r.at > 7 * 864e5 || !LEVELS[r.idx]) return null; return r; }catch(e){ return null; } }
  function applyResume(r){
    const st = r.S; for (const k in st) if (k !== "grid" && k !== "closed") S[k] = st[k];
    S.closed = new Set(st.closed); S.grid = st.grid; S.frogs = r.frogs; S.hero = null;
    for (const f of S.frogs){ S.grid[f.y][f.x].frog = f; if (f.hero) S.hero = f; f.born = null; f.hop = null; }
    S.bugs = []; S.shots = []; S.queue = []; S.puddles = []; S.ev = []; S.state = "play"; savedAt = S.wave;
    bgc = RND.background(S, LV, WORLDS[LV.w].theme, R); hudCache = {}; buildBar(); updateHud(true);
    banner(`Partie reprise · vague ${S.wave + 1} prête`, ""); }
  function resume(){ const r = pendingResume(); if (!r) return false; start(r.idx, { ...r.opts, resume: r }); return true; }

  function quit(){ running = false; cancelAnimationFrame(raf); document.body.classList.remove("ingame"); $("game").classList.remove("on"); closeMenu(); hideUndo(); setHand(null); powPick = heroPick = false; tutStep = -1;
    const tk = $("talk"); if (tk.classList.contains("on")){ tk.classList.remove("on"); tk.onclick = null; } S = null; }

  /* ---------- barre des grenouilles ---------- */
  function buildBar(){
    const bar = $("bar"); bar.innerHTML = "";
    if (S.heroOn){ const b = document.createElement("div"); b.className = "fcard hero"; b.dataset.t = "leo";
      b.innerHTML = `<img src="${RND.frogIcon("leo", 96, { outfit: META.data().outfit })}" alt=""><span class="pr" id="heroLbl">Gratuit</span><i class="xp"><b id="heroXp"></b></i>`;
      b.addEventListener("pointerdown", e => { e.preventDefault(); if (S && S.hero){ openMenu(S.hero); SND.play("click"); } else startDrag("leo", e); }); bar.appendChild(b); }
    FROG_ORDER.filter(t => (mode === "sandbox" || META.owned(t)) && !(S.opt.ban || []).includes(t)).forEach(t => {
      const F = FROGS[t], b = document.createElement("div"); b.className = "fcard"; b.dataset.t = t;
      b.innerHTML = `<img src="${RND.frogIcon(t, 96, { skin: META.look(t).skin, hat: META.look(t).hat })}" alt=""><span class="pr">${ICON.dew}<em>${F.cost}</em></span>`;
      b.addEventListener("pointerdown", e => { e.preventDefault(); startDrag(t, e); });
      bar.appendChild(b);
    });
    // toutes les cartes visibles sans défiler : une ligne si elles tiennent, sinon deux
    const cw = isCompact() ? 48 : 58, n = bar.children.length, perRow = Math.max(1, Math.floor((innerWidth / UI_Z() - 16 + 6) / (cw + 6))), cols = n <= perRow ? n : Math.ceil(n / 2);
    bar.style.setProperty("--cols", cols); bar.classList.toggle("two", n > cols);
    // pouvoirs
    const pw = $("powers"); pw.innerHTML = "";
    if (S.powOn) POWER_ORDER.forEach(k => { const P = POWERS[k], b = document.createElement("button"); b.className = "pw"; b.dataset.k = k; b.setAttribute("aria-label", P.n);
      b.innerHTML = `<span>${P.ic}</span><i class="cd"></i><i class="cdt"></i>`; b.onclick = () => usePower(k); pw.appendChild(b); });
  }
  function usePower(k){
    if (!S || S.state !== "play") return; const P = POWERS[k];
    if (S.pow[k] > 0){ UI.toast(`${P.n} : encore ${Math.ceil(S.pow[k])} s`); return; }
    if (handMode === "powers") setHand(null);
    if (k === "crapo"){ powPick = !powPick; heroPick = false; closeMenu(); if (powPick) UI.toast("Touche la carte là où Grand-Crapo doit frapper"); return; }
    if (k === "free" && S.freeNext){ UI.toast("Ta prochaine grenouille est déjà gratuite"); return; }
    if (ENG.power(S, k)){ UI.toast(`${P.ic} ${P.n} !`); } }
  function startDrag(t, e){
    if (!S || S.state !== "play") return; closeMenu();
    if (FROGS[t].hero && S.hero) return;
    if (!FROGS[t].hero && S.opt.oneType && S.oneType && S.oneType !== t){ UI.toast(`Règle du jour : seulement des ${FROGS[S.oneType].n}`); SND.play("click"); return; }
    if (S.dew < ENG.costOf(S, t)){ UI.toast(`Pas assez de rosée (${ENG.costOf(S, t)})`); SND.play("click"); return; }
    powPick = heroPick = false; hideUndo();
    drag = { t, x: e.clientX, y: e.clientY, cell: null };
    const g = $("ghost"); g.innerHTML = `<img src="${RND.frogIcon(t, 128, { skin: META.look(t).skin, hat: META.look(t).hat })}" alt="">`; g.classList.add("on"); moveDrag(e);
  }
  function moveDrag(e){ if (!drag) return; drag.x = e.clientX; drag.y = e.clientY; const g = $("ghost"); g.style.transform = `translate(${e.clientX - 40}px, ${e.clientY - 70}px)`;
    const cl = cellAt(e.clientX, e.clientY - R.cs * .6); drag.cell = ENG.canPlace(S, cl.x, cl.y) ? cl : null; }
  function endDrag(){ if (!drag) return; const d = drag; drag = null; $("ghost").classList.remove("on");
    if (d.cell){ const f = ENG.place(S, d.t, d.cell.x, d.cell.y); if (f){ SND.play("place"); vib(15); if (tutStep === 0) tutorial(1);
        if (f.hero){ if (handMode === "hero") setHand(null); UI.toast(`${heroName()} entre en jeu !`); } else showUndo(f); } } }
  addEventListener("pointermove", e => { if (drag) moveDrag(e); });
  addEventListener("pointerup", () => endDrag()); addEventListener("pointercancel", () => { drag = null; $("ghost").classList.remove("on"); });

  /* ---------- zoom à deux doigts ---------- */
  const touches = new Map(); let pinch = null, regenT = 0;
  const pinchInfo = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  cv.addEventListener("pointerdown", e => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2 && S){ const p = pinchInfo(); pinch = { d: p.d, x: p.x, y: p.y, k: Z.k, zx: Z.x, zy: Z.y }; closeMenu(); } }, true);
  addEventListener("pointermove", e => { if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinch || touches.size < 2 || !R0) return; const p = pinchInfo(), k = Math.max(1, Math.min(2.5, pinch.k * p.d / Math.max(20, pinch.d)));
    // garde le point entre les deux doigts sous les doigts
    const fx0 = (pinch.x - (R0.ox - (R0.cs * 9 * pinch.k - R0.cs * 9) / 2 + pinch.zx)) / (R0.cs * pinch.k), fy0 = (pinch.y - (R0.oy - (R0.cs * 12 * pinch.k - R0.cs * 12) / 2 + pinch.zy)) / (R0.cs * pinch.k);
    Z.k = k; Z.x = p.x - fx0 * R0.cs * k - (R0.ox - (R0.cs * 9 * k - R0.cs * 9) / 2); Z.y = p.y - fy0 * R0.cs * k - (R0.oy - (R0.cs * 12 * k - R0.cs * 12) / 2);
    if (Z.k < 1.04){ Z = { k: 1, x: 0, y: 0 }; }
    const now = performance.now(); applyZoom(now - regenT > 90); if (now - regenT > 90) regenT = now; });
  const endTouch = e => { touches.delete(e.pointerId); if (pinch && touches.size < 2){ pinch = null; applyZoom(true); } };
  addEventListener("pointerup", endTouch); addEventListener("pointercancel", endTouch);

  /* ---------- toucher la carte ---------- */
  cv.addEventListener("pointerdown", e => {
    if (!S || drag || touches.size > 1) return; const cl = cellAt(e.clientX, e.clientY);
    if (powPick){ const lx = (e.clientX - R.ox) / R.cs - .5, ly = (e.clientY - R.oy) / R.cs - .5; powPick = false;
      if (lx < -1 || ly < -1 || lx > 9 || ly > 12){ UI.toast("Vise sur la carte"); return; } if (ENG.power(S, "crapo", lx, ly)) UI.toast("👅 Langue de Grand-Crapo !"); return; }
    if (heroPick){ heroPick = false; if (ENG.moveHero(S, cl.x, cl.y)){ SND.play("place"); vib(15); } else UI.toast("Choisis un nénuphar libre"); return; }
    if (leapPick && sel && spitter(sel)){ const lx = (e.clientX - R.ox) / R.cs - .5, ly = (e.clientY - R.oy) / R.cs - .5;
      if (ENG.setSpot(S, sel, lx, ly)){ UI.toast("Endroit choisi"); SND.play("click"); } else UI.toast("Trop loin : choisis dans son cercle de portée");
      leapPick = false; openMenu(sel); return; }
    if (leapPick && sel){ const st = ENG.stats(S, sel), lx = (e.clientX - R.ox) / R.cs - .5, ly = (e.clientY - R.oy) / R.cs - .5;
      if (Math.hypot(lx - sel.x, ly - sel.y) <= st.leap){ sel.leap = [lx, ly]; UI.toast("Zone de saut choisie"); } else UI.toast("Trop loin pour sauter");
      leapPick = false; openMenu(sel); return; }
    const f = S.frogs.find(o => o.x === cl.x && o.y === cl.y);
    if (f){ openMenu(f); SND.play("click"); return; }
    const g = plan.find(p => p.x === cl.x && p.y === cl.y);
    if (g && ENG.canPlace(S, g.x, g.y)){ const cost = ENG.costOf(S, g.t);
      if (S.dew < cost){ UI.toast(`Pas assez de rosée : il en faut ${cost}`); SND.play("click"); closeMenu(); return; }
      const nf = ENG.place(S, g.t, g.x, g.y); if (nf){ plan.splice(plan.indexOf(g), 1); if (g.spot) nf.spot = g.spot; if (g.mode) nf.mode = g.mode; SND.play("place"); vib(15); nf.born = time;
        if (g.lvl > 0 || g.path) UI.toast(`Elle avait ${g.lvl + g.tier} amélioration${g.lvl + g.tier > 1 ? "s" : ""} : touche-la pour l'améliorer`); return; } }
    closeMenu();
  });

  /* ---------- menu d'une grenouille ---------- */
  const spitter = f => FROGS[f.t].atk === "spit" || FROGS[f.t].atk === "goo";
  function modeChips(f, st){ const F = FROGS[f.t]; if (F.atk === "none" || (F.atk === "slam" && !st.leap)) return "";
    if (spitter(f)) return `<div class="modes"><small>Crache sur :</small><button class="md${f.spot ? "" : " on"}" id="fmAuto">Zone auto</button><button class="md${f.spot ? " on" : ""}" id="fmSpot">Choisir l'endroit</button></div>`;
    const ks = Object.keys(MODES).filter(k => k !== "air" || (st.tg.includes("a") && st.tg.includes("g")));
    return `<div class="modes"><small>Cible :</small>${ks.map(k => `<button class="md${f.mode === k ? " on" : ""}" data-m="${k}">${MODES[k]}</button>`).join("")}</div>`; }
  function infoLine(f, st){ if (FROGS[f.t].atk === "none") return `<div class="finfo">Rapporte <b>${fmt(st.income || 0)}</b> rosée par vague${st.luck ? ` · +${Math.round(st.luck * 100)} % de rosée autour d'elle` : ""}</div>`;
    return `<div class="finfo">≈ <b>${fmt(ENG.dps(S, f))}</b> dégâts/s · <b>${fmt(f.kills)}</b> mangé${f.kills > 1 ? "s" : ""} · <b>${fmt(f.dmg)}</b> dégâts au total</div>`; }
  function bindModes(m, f){
    if (spitter(f)){ $("fmAuto").onclick = () => { f.spot = null; SND.play("click"); openMenu(f); }; $("fmSpot").onclick = () => { leapPick = true; m.classList.remove("on"); UI.toast("Touche l'endroit du chemin où elle doit cracher"); }; return; }
    m.querySelectorAll(".md").forEach(b => b.onclick = () => { f.mode = b.dataset.m; META.data().modes[f.t] = f.mode; META.save(); SND.play("click"); openMenu(f); }); }
  function heroMenu(f){
    const m = $("fmenu"), st = ENG.stats(S, f), need = HERO.need(f.hl), pct = f.hl >= HERO.max ? 100 : Math.round(f.xp / need * 100);
    m.innerHTML = `<div class="fmh"><img src="${RND.frogIcon("leo", 64, { outfit: META.data().outfit })}" alt=""><div><b>${heroName()}</b><small>Héros · niveau ${f.hl}${f.hl >= HERO.max ? " (max)" : ""}</small></div><button class="x" id="fmX">✕</button></div>
      <div class="xpbar"><i style="width:${pct}%"></i></div><small id="fmXp">${f.hl >= HERO.max ? "Niveau maximum atteint" : `${Math.floor(f.xp)} / ${need} expérience · chaque insecte mangé en rapporte`}</small>
      <div class="perks">${Object.entries(HERO.perks).map(([l, d]) => `<span class="${f.hl >= +l ? "" : "no"}">${f.hl >= +l ? "✓" : "🔒"} Niveau ${l} : ${d}</span>`).join("")}</div>
      ${modeChips(f, st)}${infoLine(f, st)}${synInfo(f)}
      <div class="frow"><button class="sm" id="fmHop">${f.mv > 0 ? `Sauter (${Math.ceil(f.mv)} s)` : "Sauter ailleurs"}</button></div>`;
    m.classList.add("on"); placeMenu(); bindModes(m, f); $("fmX").onclick = closeMenu;
    $("fmHop").onclick = () => { if (f.mv > 0){ UI.toast(`Encore ${Math.ceil(f.mv)} s avant de sauter`); return; } heroPick = true; powPick = false; m.classList.remove("on"); UI.toast("Touche un nénuphar libre"); };
  }
  function openMenu(f){
    if (sel !== f) hudCache._sig = null; sel = f; hideUndo(); if (f.hero){ heroMenu(f); return; } const F = FROGS[f.t], m = $("fmenu"), D = META.data();
    const upBtn = (which) => { const u = ENG.nextUp(S, f, which); if (!u) return "";
      const locked = mode !== "sandbox" && !META.upOwned(f.t, u.step), banned = S.opt.noPath && which !== "c", poor = S.dew < u.cost || S.opt.noUp || banned, label = which === "c" ? `Amélioration ${f.lvl + 1}` : `${F[which].n} ${f.tier + 1}/2`;
      const prev = which !== "c" ? `<img class="fprev" src="${EVOLVE.forms.icon(f.t, which, f.tier + 1, 96)}" alt="">` : "", fn = which !== "c" && !f.path ? `<small class="becomes">Devient ${formName(f.t, which)}</small>` : "";
      return `<button class="up ${which}${locked || poor ? " off" : ""}${prev ? " wprev" : ""}" data-w="${which}">${prev}<b>${label}</b>${fn}<small>${u.d}</small><span class="cost">${S.opt.noUp ? "Interdit aujourd'hui" : banned ? "Interdit (défi)" : locked ? "🔒 Boutique" : ICON.dew + fmt(u.cost)}</span></button>`; };
    let ups = "";
    if (f.lvl < 2) ups = upBtn("c");
    else if (!f.path) ups = `<div class="choose">Choisis une voie :</div>` + upBtn("A") + upBtn("B");
    else ups = f.tier < 2 ? upBtn(f.path) : `<div class="max">★ Niveau maximum ★</div>`;
    const st = ENG.stats(S, f);
    m.innerHTML = `<div class="fmh"><img src="${frogImg(f, 64)}" alt=""><div><b>${f.path && f.tier ? formName(f.t, f.path) : F.n}</b><small>${f.path ? F.n + " · " + F[f.path].n + " · " : ""}niveau ${f.lvl + f.tier + 1}</small></div><button class="x" id="fmX">✕</button></div>
      ${ups}
      ${modeChips(f, st)}${infoLine(f, st)}
      ${synInfo(f)}
      <div class="frow">${st.leap ? `<button class="sm" id="fmLeap">Choisir la zone</button>` : ""}<button class="sm sell" id="fmSell">Vendre ${ICON.dew}${fmt(Math.round(f.spent * ENG.sellRate(S)))}</button></div>`;
    m.classList.add("on"); placeMenu();
    m.querySelectorAll(".up").forEach(b => b.onclick = () => { const w = b.dataset.w, u = ENG.nextUp(S, f, w);
      if (S.opt.noUp){ UI.toast("Règle du jour : aucune amélioration"); return; }
      if (S.opt.noPath && w !== "c"){ UI.toast("Défi : pas de voie A/B"); return; }
      if (mode !== "sandbox" && !META.upOwned(f.t, u.step)){ UI.toast("Débloque cette amélioration dans la boutique avec des galets"); return; }
      if (S.dew < u.cost){ UI.toast("Pas assez de rosée"); return; }
      if (ENG.upgrade(S, f, w)){ SND.play("upgrade"); if (tutStep === 3) tutorial(4); openMenu(f); } });
    $("fmX").onclick = closeMenu; bindModes(m, f);
    if ($("fmLeap")) $("fmLeap").onclick = () => { leapPick = true; m.classList.remove("on"); UI.toast("Touche la zone où il doit sauter"); };
    $("fmSell").onclick = () => { ENG.sell(S, f); SND.play("coin"); closeMenu(); };
  }
  function synInfo(f){ const st = ENG.stats(S, f), got = [...new Set(st.syn)].map(t => SYN[t].d.split(" : ")[0]);
    if (!SYN[f.t]) return "";
    return `<div class="syn"><b>Synergie</b> · ${SYN[f.t].d}${got.length ? `<br><b>Reçoit</b> · ${got.join(", ")}` : "<br>Pose des grenouilles juste à côté pour profiter des synergies."}</div>`; }
  function placeMenu(){ if (!sel) return; const m = $("fmenu"), h = m.offsetHeight, w = m.offsetWidth, y = py(sel.y), x = px(sel.x);
    let top = y - R.cs * .8 - h; if (top < 70) top = y + R.cs * .8; top = Math.min(top, innerHeight - h - 160);
    m.style.top = Math.max(60, top) + "px"; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + "px"; }
  function closeMenu(){ sel = null; leapPick = false; $("fmenu").classList.remove("on"); }
  /* ---------- annuler la dernière pose (3 s) ---------- */
  function showUndo(f){ undoF = f; undoT = 3; const b = $("undo"); b.classList.add("on"); placeUndo(); }
  function placeUndo(){ if (!undoF) return; const b = $("undo"); b.style.left = Math.max(8, Math.min(innerWidth - b.offsetWidth - 8, px(undoF.x) - b.offsetWidth / 2)) + "px"; b.style.top = Math.max(60, py(undoF.y) - R.cs * 1.25 - 20) + "px"; }
  function hideUndo(){ undoF = null; $("undo").classList.remove("on"); }
  $("undo").onclick = () => { if (undoF && S && ENG.unplace(S, undoF)){ SND.play("undo"); UI.toast("Pose annulée, rosée rendue"); } hideUndo(); };
  /* ---------- main du tutoriel ---------- */
  function setHand(m){ handMode = m; handT0 = time; if (!m) $("tutHand").classList.remove("on"); }
  function rectC(el){ const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function bestCell(){ let best = null; for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++){ if (!ENG.canPlace(S, x, y)) continue; let sc = 0; S.paths.forEach(p => { for (let d = 0; d < p.len; d += .5){ const q = ENG.posAt(p, d); if (Math.hypot(q.x - x, q.y - y) <= 2.2) sc++; } }); if (!best || sc > best.sc) best = { x, y, sc }; } return best; }
  function updHand(){
    if (handMode === "hero" && S && S.hero) setHand(null);
    const el = $("tutHand"); if (!handMode || UI.busy() || !S){ el.classList.remove("on"); return; }
    let from = null, to = null; const k = ((time - handT0) % 1.8) / 1.8;
    if (handMode === "place" || handMode === "hero"){ const card = document.querySelector(`.fcard[data-t="${handMode === "hero" ? "leo" : "rainette"}"]`), cell = handMode === "place" ? tutCell : (hudCache._hc || (hudCache._hc = bestCell()));
      if (!card || !cell){ el.classList.remove("on"); return; } from = rectC(card); to = { x: px(cell.x), y: py(cell.y) }; }
    else if (handMode === "launch") from = to = rectC($("bLaunch"));
    else if (handMode === "powers"){ const p = $("powers"); if (!p.children.length || time - handT0 > 6){ setHand(null); return; } from = to = rectC(p); }
    else if (handMode === "upgrade"){ const btn = $("fmenu").classList.contains("on") && $("fmenu").querySelector(".up.c:not(.off)");
      if (btn) from = to = rectC(btn); else { const f = S.frogs.find(o => { const u = ENG.nextUp(S, o, "c"); return u && S.dew >= u.cost; }); if (!f){ el.classList.remove("on"); return; } from = to = { x: px(f.x), y: py(f.y) }; } }
    if (!from) return;
    const m = from === to ? 0 : Math.min(1, Math.max(0, (k - .15) / .6)), e = m * m * (3 - 2 * m), x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e + (from === to ? Math.sin(time * 7) * 6 : 0);
    el.style.opacity = from === to ? 1 : k > .85 ? (1 - k) / .15 : 1; el.style.transform = `translate(${x - 14}px, ${y - 4}px) scale(${from !== to && k < .15 ? .9 : 1})`; el.classList.add("on");
  }

  /* ---------- boutons ---------- */
  $("bLaunch").onclick = () => { if (!S) return; if (ENG.launch(S)){ SND.play("wave"); if (handMode === "launch") setHand(null); if (tutStep === 1) tutorial(2); announce(); } };
  $("bSpeed").onclick = () => { const D = META.data(), max = D.speed3 ? 3 : 2; speed = speed >= max ? 1 : speed + 1; D.set.speed = speed; META.save(); updateHud(true); SND.play("click"); };
  $("bPause").onclick = () => pauseMenu();
  function pauseMenu(){
    if (!S) return; paused = true; const D = META.data();
    UI.modal(`<h2>Pause</h2><p class="sub">${LV.n}${S.endless ? " · mode sans fin" : ""}</p>
      <div class="col"><button class="big" id="pResume">Reprendre</button><button id="pRestart">Recommencer</button><button id="pHelp">Comment jouer</button>${mode === "sandbox" ? `<button id="pClear">Vider le terrain (rendre toutes les grenouilles)</button><button id="pKill">Supprimer les insectes</button>` : ""}<button id="pQuit">${mode === "sandbox" ? "Quitter le bac à sable" : daily ? "Terminer et enregistrer mon score" : S.endless ? "Terminer le mode sans fin" : "Quitter le niveau"}</button></div>
      <div class="toggles"><label><input type="checkbox" id="pSnd" ${D.set.sound ? "checked" : ""}> Sons</label><label><input type="checkbox" id="pMus" ${D.set.music ? "checked" : ""}> Musique</label><label><input type="checkbox" id="pAuto" ${D.set.autoWave ? "checked" : ""}> Vague auto</label></div>`);
    $("pAuto").onchange = e => { D.set.autoWave = e.target.checked; META.save(); };
    $("pResume").onclick = () => { UI.closeModal(); paused = false; };
    $("pRestart").onclick = () => { UI.closeModal(); start(idx, startOpts); };
    $("pHelp").onclick = () => UI.help(() => pauseMenu());
    if ($("pClear")) $("pClear").onclick = () => { S.frogs.slice().forEach(f => { S.grid[f.y][f.x].frog = null; }); S.frogs.length = 0; S.hero = null; hudCache._hl = null; closeMenu(); buildBar(); UI.closeModal(); paused = false; UI.toast("Terrain vidé"); };
    if ($("pKill")) $("pKill").onclick = () => { S.bugs.forEach(e => { e.dead = true; }); S.queue.length = 0; for (const n in S.waveInfo) S.waveInfo[n].left = 0; UI.closeModal(); paused = false; UI.toast("Insectes supprimés"); };
    $("pQuit").onclick = () => { UI.closeModal(); clearResume(); if (mode === "sandbox"){ quit(); UI.show("map"); return; } if (!daily && !S.endless) sendStats(false); if (daily) dailyEnd(); else if (S.endless) endEndless(); else if (chal){ albumToast(META.finishChal(idx, S, false, chal).album); quit(); UI.show("map"); } else { albumToast(META.finishLevel(idx, S, false, mode === "hard").album); quit(); UI.show("map"); } };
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
      tutCell = best; UI.say(STORY.tut_place); setHand("place"); }
    if (step === 1){ tutCell = null; UI.say(STORY.tut_launch); setHand("launch"); }
    if (step === 2){ /* attend la première rosée */ }
    if (step === 3){ UI.say(STORY.tut_upgrade); setHand("upgrade"); }
    if (step === 4) setHand(null);
    if (step === 4){ /* attend la vague 5 */ }
    if (step === 5){ UI.say(STORY.tut_early); setHand("launch"); }
    if (step === 6){ UI.say(STORY.tut_mini); D.tut = 1; META.save(); tutStep = 7; }
  }
  function tutTick(){
    if (tutStep === 2 && S.stats.kills > 0){ tutStep = 2.5; UI.say(STORY.tut_dew); }
    if (tutStep === 2.5 && S.wave >= 3 && S.frogs.some(f => { const u = ENG.nextUp(S, f, "c"); return u && S.dew >= u.cost; })) tutorial(3);
    if (tutStep === 4 && S.wave >= 5) tutorial(5);
  }

  /* ---------- fin de niveau ---------- */
  function onWin(){
    SND.play("win"); sendStats(true); if (chal){ const r = META.finishChal(idx, S, true, chal); albumToast(r.album); endScreen(true, r); return; }
    const r = META.finishLevel(idx, S, true, mode === "hard"); albumToast(r.album); endlessSnap = { ...S.stats, types: { ...S.stats.types }, byType: { ...S.stats.byType } };
    const st = mode === "normal" ? LEVEL_STORY[idx] : null, D = META.data();
    const show = () => endScreen(true, r);
    if (st && st.after && !D.story[st.after]){ D.story[st.after] = 1; META.save(); UI.say(STORY[st.after], show); } else show();
  }
  // conseil de Papi Crapo après une défaite : d'après les insectes qui sont passés
  function advice(){
    const own = t => S.frogs.some(f => f.t === t), has = t => META.owned(t), top = Object.entries(leakBy).sort((a, b) => b[1] - a[1])[0], B = top ? BUGS[top[0]] : null, out = [];
    if (B){ const n = B.n;
      if (B.boss) out.push(`${n} est passé. Les chefs ont énormément de vie : l'Ouaouaron les avale par gros morceaux${S.powOn ? ", et garde ma Langue pour la fin" : ""}.`);
      else if (B.fly) out.push(own("volante") ? `Les insectes volants (comme la ${n.toLowerCase()}) passent encore. Ajoute une 2ᵉ Grenouille volante ou améliore-la.` : has("volante") ? `Les insectes volants (comme la ${n.toLowerCase()}) sont passés. La Grenouille volante est faite pour eux !` : `Les insectes volants (comme la ${n.toLowerCase()}) sont passés. Débloque la Grenouille volante dans la Boutique : elle est faite pour eux.`);
      else if (B.camo) out.push(`Les ${n.toLowerCase()}s camouflés sont invisibles pour tes grenouilles. Une Rainette en voie « Yeux rouges » les repère pour tout le monde.`);
      else if (B.dig) out.push(has("pelobate") ? `Les ${n.toLowerCase()}s creusent sous terre : seul le Pélobate les attrape là-dessous.` : `Les ${n.toLowerCase()}s creusent sous terre. Il te faudra le Pélobate, à débloquer dans la Boutique.`);
      else if (B.armor) out.push(`Les insectes blindés (comme le ${n.toLowerCase()}) encaissent les petits coups de langue. Le poison du Dendrobate traverse les blindages, et l'Ouaouaron les avale d'un coup.`);
      else if (B.heal) out.push(`Les ${n.toLowerCase()}s soignent leurs voisins. Règle une grenouille sur « plus fort » pour les manger en premier.`);
      else if (B.sp >= 1.3) out.push(`Les ${n.toLowerCase()}s sont rapides. La bave de la Grenouille de verre les ralentit, place-la au début du chemin.`);
      else out.push(`Les ${n.toLowerCase()}s sont passés en nombre. Place tes grenouilles là où le chemin tourne : elles mangent plus longtemps.`); }
    if (S.dew >= 120) out.push(`Il te restait ${fmt(S.dew)} rosée à la fin : dépense-la, chaque goutte compte !`);
    else if (!S.stats.upgrades && S.frogs.length) out.push("Pense à améliorer tes grenouilles : touche-en une pendant la partie.");
    else if (S.powOn && !S.stats.powers) out.push("Tu n'as pas utilisé tes pouvoirs ! Ils se rechargent tout seuls, profites-en.");
    return out.slice(0, 2);
  }
  function endScreen(won, r){
    paused = true; const stars = r.stars; clearResume();
    if (!won) lastBuild = S.frogs.filter(f => !f.hero).map(f => ({ t: f.t, x: f.x, y: f.y, lvl: f.lvl, path: f.path, tier: f.tier, spot: f.spot, mode: f.mode }));
    const nextOk = won && !chal && !daily && (mode === "normal" || mode === "relaxed" || mode === "hard") && idx + 1 < LEVELS.length && META.levelOpen(idx + 1);
    const adv = won ? [] : advice();
    const lines = r.lines.map(([t, g]) => `<div class="gl"><span>${t}</span><b>+${g} ${ICON.pebble}</b></div>`).join("") || `<div class="gl"><span>Aucun galet cette fois</span></div>`;
    UI.modal(`<h2>${won ? (mode === "relaxed" ? "Victoire en mode détendu !" : chal ? `Défi réussi ! ${r.heat} 🔥` : mode === "hard" ? "Victoire en difficile ! 👑" : "Victoire !") : "Le nid est envahi…"}</h2>
      ${won ? `<div class="stars">${[1, 2, 3].map(k => `<span class="st${k <= stars ? " on" : ""}" style="animation-delay:${k * .35}s">★</span>`).join("")}</div><p class="sub">${S.tad} têtard${S.tad > 1 ? "s" : ""} sur ${S.maxTad} sauvés</p>`
        : `<p class="sub">Tu as tenu ${S.cleared} vague${S.cleared > 1 ? "s" : ""} sur ${S.waves}.</p>`}
      ${adv.length ? `<div class="advice"><img src="${crapoImg()}" alt=""><div><b>Papi Crapo</b>${adv.map(a => `<p>${a}</p>`).join("")}</div></div>` : ""}
      ${recap()}
      <div class="gains">${lines}<div class="gl tot"><span>Total</span><b>+${r.gal} ${ICON.pebble}</b></div></div>
      ${r.gal ? `<button class="ad" id="eAd">▶ Regarder une pub (test) : galets ×2</button>` : ""}
      <div class="col">${nextOk ? `<button class="big" id="eNext">Niveau suivant ›</button>` : ""}${won && !chal ? `<button${nextOk ? "" : ` class="big"`} id="eEndless">Continuer en mode sans fin</button>` : ""}
      ${!won && lastBuild && lastBuild.length ? `<button class="big" id="ePlan">Rejouer avec ma disposition</button><button id="eRetry">Recommencer à zéro</button>` : !won ? `<button class="big" id="eRetry">Réessayer</button>` : ""}
      ${won ? `<button id="eRetry">Rejouer</button>` : ""}${!won && mode === "normal" && (META.data().loss[idx] || 0) >= 2 ? `<button id="eRelax">Réessayer en mode détendu (insectes −40 % de vie, 2 étoiles max)</button>` : ""}<button id="eMap">Carte</button></div>`);
    if ($("eRelax")) $("eRelax").onclick = () => { UI.closeModal(); start(idx, { ...startOpts, relaxed: true }); };
    if (won) setTimeout(() => { for (let k = 1; k <= stars; k++) setTimeout(() => SND.play("star"), k * 350); }, 50);
    if ($("eAd")) $("eAd").onclick = () => { UI.fakeAd(() => { META.data().gal += r.gal; META.save(); UI.toast(`+${r.gal} galets en plus !`); $("eAd").remove(); UI.refreshTop(); }); };
    if ($("eEndless")) $("eEndless").onclick = () => { UI.closeModal(); ENG.startEndless(S); paused = false; banner("Mode sans fin ! Tiens le plus longtemps possible", ""); updateHud(true); };
    $("eRetry").onclick = () => { UI.closeModal(); start(idx, { ...startOpts, plan: null }); };
    if ($("ePlan")) $("ePlan").onclick = () => { UI.closeModal(); start(idx, { ...startOpts, plan: lastBuild }); };
    if ($("eNext")) $("eNext").onclick = () => { UI.closeModal(); start(idx + 1, mode === "hard" ? { hard: true } : {}); };
    $("eMap").onclick = () => { UI.closeModal(); quit(); UI.show("map"); };
    UI.refreshTop();
  }
  let crapoSrc = null; const crapoImg = () => crapoSrc || (crapoSrc = RND.portraitIcon("crapo", 120));
  /* les 3 grenouilles qui ont fait le plus de dégâts */
  function recap(){ const top = S.frogs.filter(f => f.dmg > 0).sort((a, b) => b.dmg - a.dmg).slice(0, 3); if (!top.length) return "";
    return `<p class="sub" style="margin-bottom:0">Tes meilleures grenouilles</p><div class="recap">${top.map((f, k) => `<div class="${k ? "" : "mvp"}"><img src="${frogImg(f, 92)}" alt=""><b>${k ? "" : "★ "}${f.hero ? heroName() : f.path && f.tier ? formName(f.t, f.path) : FROGS[f.t].n}</b>${fmt(f.dmg)} dégâts<br>${fmt(f.kills)} mangés</div>`).join("")}</div>`; }
  function sendStats(won){ if (!S) return; LB.track({ level: daily ? daily.base : idx, mode: S.endless ? "endless" : mode, won: !!won, wave: S.cleared, waves: Math.min(S.waves, 999), tad: S.tad, max_tad: S.maxTad, secs: Math.round(S.t),
      frogs: S.frogs.filter(f => !f.hero).length, hero: S.hero ? S.hero.hl : 0, powers: S.stats.powers || 0, heat: chal ? META.heatOf(chal) : 0 }); }
  const buildOf = () => S.frogs.map(f => [f.t, f.x, f.y, f.hero ? f.hl : f.lvl, f.path ? f.path + f.tier : ""]);
  function endEndless(){
    clearResume();
    sendStats(true); const D = META.data(), L = LV, snap = endlessSnap || S.stats, st = S.stats;
    META.addStats({ kills: st.kills - snap.kills, flyKills: st.fly - snap.fly, armorKills: st.armor - snap.armor, bossKills: st.boss - snap.boss, built: st.built - snap.built, upgrades: st.upgrades - snap.upgrades, dewTotal: st.dewGot - snap.dewGot, waves: 0, endlessWaves: Math.max(0, S.cleared - L.waves) });
    const by = {}; for (const t in st.byType) { const v = st.byType[t] - ((snap.byType || {})[t] || 0); if (v > 0) by[t] = v; } albumToast(META.addAlbum(by));
    const n = Math.max(0, S.cleared - L.waves), g = n * (L.boss ? 2 : 1), rec = Math.max(D.best[idx] || 0, S.cleared), isRec = S.cleared > (D.best[idx] || 0);
    if (isRec) LB.push("L" + (idx + 1), D.profile.name, S.cleared, buildOf());
    D.best[idx] = rec; D.stats.bestWave = Math.max(D.stats.bestWave, S.cleared); D.gal += g; META.save();
    paused = true;
    UI.modal(`<h2>Fin du mode sans fin</h2><p class="sub">Vague ${S.cleared} atteinte${isRec ? " · nouveau record !" : ` · record : ${rec}`}</p>${recap()}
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
    paused = true; sendStats(false); const D = META.data(), kind = daily.kind, r = kind ? META.modeFinish(daily, S) : META.dailyFinish(daily, S), board = daily.board || "D" + daily.key; albumToast(r.album); LB.push(board, D.profile.name, r.score, buildOf());
    if (r.outfit) setTimeout(() => UI.toast("🏮 Nouvelle tenue pour Léo : Lanterne des lucioles !"), 1500);
    const lines = r.lines.map(([t, g]) => `<div class="gl"><span>${t}</span><b>+${g} ${ICON.pebble}</b></div>`).join("") || `<div class="gl"><span>Pas de nouveau record aujourd'hui</span></div>`;
    UI.modal(`<h2>${kind === "season" ? "Saison de la semaine" : kind === "event" ? "Nuit des lucioles" : "Niveau du jour"}</h2><p class="sub">Tu as tenu <b>${r.score}</b> vague${r.score > 1 ? "s" : ""}${r.record ? (kind ? " · nouveau record !" : " · record du jour !") : ""}</p>
      ${recap()}<div class="gains">${lines}</div>${r.gal ? `<button class="ad" id="eAd">▶ Regarder une pub (test) : galets ×2</button>` : ""}
      <button class="lbbtn" id="eLb">🏆 Classement ${kind === "season" ? "de la saison" : kind === "event" ? "de l'événement" : "du jour"}</button>
      <div class="col"><button class="big" id="eRetry">Réessayer</button><button id="eMap">Accueil</button></div>`);
    if ($("eAd")) $("eAd").onclick = () => UI.fakeAd(() => { D.gal += r.gal; META.save(); UI.toast(`+${r.gal} galets en plus !`); $("eAd").remove(); UI.refreshTop(); });
    $("eLb").onclick = () => UI.lbModal(board, kind === "season" ? "Saison de la semaine" : kind === "event" ? "Nuit des lucioles" : "Niveau du jour", "vague", () => { quit(); UI.show("home"); });
    $("eRetry").onclick = () => { UI.closeModal(); start(idx, startOpts); };
    $("eMap").onclick = () => { UI.closeModal(); quit(); UI.show("home"); };
    UI.refreshTop();
  }

  /* ---------- événements du moteur ---------- */
  function handle(ev){
    switch (ev.k){
      case "tongue": fx.push({ k: "tongue", f: ev.f, x: ev.x, y: ev.y, t: 0, d: ev.big ? .25 : .14, big: ev.big }); SND.play(ev.big ? "gulp" : "tongue"); break;
      case "kill": { const n = META.data().set.lite ? (ev.boss ? 8 : 0) : ev.boss ? 24 : 5; for (let i = 0; i < n; i++) fx.push({ k: "part", star: 1, x: ev.x, y: ev.y, vx: (Math.random() - .5) * (ev.boss ? 6 : 3), vy: (Math.random() - .9) * (ev.boss ? 6 : 3), t: 0, d: ev.boss ? 1.2 : .55, col: ev.boss ? "#FFD84D" : ["#9EE6FF", "#FFE14D", "#FFFFFF"][i % 3], r: Math.random() * 6 });
        if (ev.boss){ slow = 1.6; flash = .5; shake = .4; SND.play("bossdown"); setTimeout(() => banner(`${BUGS[ev.t].n} est vaincu !`, ""), 300); }
        else if (ev.mini){ slow = Math.max(slow, .55); shake = Math.max(shake, .2); flash = Math.max(flash, .18); vib(25); }
        if (!META.data().set.lite && fx.filter(f => f.k === "dewfly").length < 12) fx.push({ k: "dewfly", x: ev.x, y: ev.y, t: 0, d: .55 + Math.random() * .15, w: (Math.random() - .5) * 2 });
        if (ev.by && !ev.by.hero){ const b = ev.by; b._cmb = time - (b._ct || -9) < 1.6 ? (b._cmb || 1) + 1 : 1; b._ct = time;
          if (b._cmb >= 3) fx.push({ k: "txt", x: b.x, y: b.y - .55, s: `Miam ×${b._cmb} !`, t: 0, d: .9, col: b._cmb >= 6 ? "#FF8A3D" : "#FFE14D", big: b._cmb >= 6 ? 1 : 0 }); }
        if (fx.filter(f => f.k === "txt").length < 14) fx.push({ k: "txt", x: ev.x, y: ev.y - .3, s: "+" + ev.g, t: 0, d: .8, col: "#BFF3FF" }); SND.play("kill"); break; }
      case "leak": leakBy[ev.t] = (leakBy[ev.t] || 0) + ev.n; nestFlash = .5; shake = .25; vib(40); SND.play("leak"); fx.push({ k: "txt", x: S.nest.x, y: S.nest.y - .6, s: "−" + ev.n + " têtard" + (ev.n > 1 ? "s" : ""), t: 0, d: 1.2, col: "#FF8A8A", big: 1 }); break;
      case "clear": fx.push({ k: "txt", x: 4, y: 5.5, s: `Vague ${ev.n} terminée · +${ev.g}`, t: 0, d: 1.6, col: "#FFFFFF", big: 1 }); SND.play("coin"); break;
      case "early": UI.toast(`Vague lancée en avance : +${ev.n} rosée`); break;
      case "slam": { const fm = formOf(ev.f); fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .35, col: "#E8C38A" });
        if (fm === "buffleA") for (let i = 1; i <= 2; i++) fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r * (1 + i * .35), t: -i * .08, d: .4, col: "#C98A4B" });
        if (fm === "buffleB"){ fx.push({ k: "dirt", x: ev.x, y: ev.y, t: 0, d: .5 }); fx.push({ k: "dirt", x: ev.x + .3, y: ev.y, t: 0, d: .5 }); fx.push({ k: "ring", x: ev.x, y: ev.y, r: .5, t: 0, d: .6, col: "#6B4A2A" }); }
        SND.play("slam"); shake = Math.max(shake, fm ? .15 : .08); break; }
      case "splat": { const fm = formOf(ev.f); fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .3, col: fm === "dendrobateA" ? "#8E5FE0" : fm === "dendrobateB" ? "#FF6FC2" : "#6BE36B" });
        if (fm === "dendrobateB") for (let i = 0; i < 6; i++) fx.push({ k: "part", x: ev.x, y: ev.y, vx: (Math.random() - .5) * 2, vy: -Math.random() * 2, t: 0, d: .7, col: "#FFB3E0" }); SND.play("splat"); break; }
      case "goo": { const fm = formOf(ev.f); fx.push({ k: "ring", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .3, col: fm === "verreA" ? "#E8F6FF" : fm === "verreB" ? "#C6F23A" : "#9EF0FF" });
        if (fm === "verreA") for (let i = 0; i < 5; i++) fx.push({ k: "part", x: ev.x, y: ev.y, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, t: 0, d: .5, col: "#FFFFFF" });
        if (fm === "verreB") for (let i = 0; i < 5; i++) fx.push({ k: "part", x: ev.x, y: ev.y, vx: (Math.random() - .5) * 2.5, vy: -Math.random() * 2, t: 0, d: .5, col: "#C6F23A" }); break; }
      case "chain": fx.push({ k: "chain", f: ev.f, pts: ev.pts, t: 0, d: formOf(ev.f) === "volanteB" ? .3 : .18 }); SND.play("tongue"); break;
      case "dig": { const fm = formOf(ev.f); fx.push({ k: "dirt", x: ev.x, y: ev.y, t: 0, d: .35 }); if (fm === "pelobateA") fx.push({ k: "crack", x: ev.x, y: ev.y, t: 0, d: .5 }); if (fm === "pelobateB") fx.push({ k: "dirt", x: ev.x, y: ev.y - .2, t: 0, d: .5 }); break; }
      case "glide": fx.push({ k: "zap", x: ev.x, y: ev.y, x2: ev.e.x, y2: ev.e.y, t: 0, d: .12 }); break;
      case "spread": fx.push({ k: "zap", x: ev.x, y: ev.y, x2: ev.x2, y2: ev.y2, t: 0, d: .25, col: "#6BE36B" }); break;
      case "morph": for (let i = 0; i < 8; i++) fx.push({ k: "part", x: ev.x, y: ev.y, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, t: 0, d: .6, col: "#FF8FC2" }); break;
      case "event": { const E = EVENTS[ev.e]; banner(`${E.n} · ${E.d}`, ""); SND.play("event"); break; }
      case "heron": fx.push({ k: "heronhit", y: ev.y, t: 0, d: .6 }); SND.play("heron"); shake = .2; break;
      case "web": fx.push({ k: "zap", x: ev.x, y: ev.y, x2: ev.f.x, y2: ev.f.y, t: 0, d: .4, col: "#FFFFFF" }); SND.play("web"); break;
      case "place": ev.f.born = time; hudCache._hc = null; break;
      case "unplace": if (sel === ev.f) closeMenu(); break;
      case "heromove": ev.f.hop = { from: ev.from, t: time }; if (sel === ev.f) closeMenu(); break;
      case "herolvl": { const l = ev.f.hl, pk = HERO.perks[l]; banner(`${heroName()} passe au niveau ${l} !${pk ? " " + pk : ""}`, ""); SND.play("herolvl");
        for (let i = 0; i < 12; i++) fx.push({ k: "part", star: 1, x: ev.f.x, y: ev.f.y, vx: (Math.random() - .5) * 3, vy: -Math.random() * 3, t: 0, d: .8, col: "#FFD84D" }); if (sel === ev.f) hudCache._sig = null; break; }
      case "power": SND.play(ev.p === "rain" ? "rain" : ev.p === "free" ? "free" : "click"); break;
      case "crapo": fx.push({ k: "crapo", x: ev.x, y: ev.y, r: ev.r, t: 0, d: .55 }); shake = .3; vib(30); SND.play("crapo"); break;
      case "terrain": terrainFx(ev); break;
      case "warn": banner(`Dans 2 vagues : ${WARN_MSG[ev.t]}`, ""); SND.play("warn"); break;
      case "wave": pvWave = -1; break;
      case "won": setTimeout(onWin, 500); break;
      case "lost": setTimeout(() => { SND.play("lose"); if (!daily && !S.endless) sendStats(false); if (daily) dailyEnd(); else if (S.endless) endEndless(); else if (chal){ const r = META.finishChal(idx, S, false, chal); albumToast(r.album); endScreen(false, r); } else { const r = META.finishLevel(idx, S, false, mode === "hard"); albumToast(r.album); endScreen(false, r); } }, 500); break;
    }
  }

  const TER_MSG = { open: "Un nouveau passage s'ouvre ! Les insectes arrivent aussi par là", sink: "Des nénuphars coulent ! D'autres remontent à la surface", fall: "Un arbre tombe ! Des cases disparaissent, une case bonus de portée apparaît",
    tide: "La marée monte : insectes au sol ralentis, portée −10 %", cavein: "Éboulement : un tunnel se creuse sous le chemin", collapse: "Le tunnel s'effondre : les insectes repassent en surface" };
  const WARN_MSG = { open: "un passage va s'ouvrir (cases en rouge)", sink: "des nénuphars vont couler (en rouge), d'autres apparaître (en jaune)", fall: "un arbre va tomber (en rouge), case bonus en jaune", tide: "la marée va monter", cavein: "un tunnel va se creuser (cases en rouge)", collapse: "le tunnel va s'effondrer" };
  function terrainFx(ev){ banner(TER_MSG[ev.t], ev.t === "open" ? "boss" : ""); SND.play("terrain"); if (ev.t !== "tide"){ bgc = RND.background(S, LV, WORLDS[LV.w].theme, R); shake = Math.max(shake, .25); hudCache._hc = null; }
    (ev.cells || []).forEach(([x, y]) => { for (let i = 0; i < 8; i++) fx.push({ k: "part", x, y, vx: (Math.random() - .5) * 2.5, vy: -Math.random() * 2.5, t: 0, d: .7, col: ev.t === "sink" ? "#BFF3FF" : "#8A6236" }); });
    (ev.fresh || []).forEach(([x, y]) => fx.push({ k: "ring", x, y, r: .5, t: 0, d: .8, col: "#FFE14D" }));
    (ev.moved || []).forEach(m => { m.f.hop = { from: m.from, t: time }; }); if (sel && !S.frogs.includes(sel)) closeMenu(); }

  /* ---------- boucle ---------- */
  function loop(now){
    raf = requestAnimationFrame(loop); if (!running) return;
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; time += dt;
    const blocked = paused || UI.busy();
    if (blocked && now - lastDraw < 100){ return; } lastDraw = now;
    if (slow > 0) slow -= dt; const tscale = slow > 0 ? .25 : 1;
    if (S && mode === "sandbox"){ S.dew = 999999; S.tad = S.maxTad; }
    if (!blocked && S){ acc += dt * speed * tscale; let n = 0; while (acc >= 1 / 60 && n < 10){ ENG.step(S, 1 / 60); acc -= 1 / 60; n++; } if (n >= 10) acc = 0;
      for (const ev of S.ev) handle(ev); S.ev.length = 0; if (tutStep >= 0) tutTick();
      if (S.state === "play" && S.wave > 0 && S.wave !== savedAt && !S.bugs.length && ENG.canLaunch(S)) saveResume();
      if (META.data().set.autoWave && tutStep < 0 && mode !== "sandbox" && S.wave > 0 && ENG.canLaunch(S) && !S.bugs.length){ autoT += dt * speed; if (autoT > 1.5){ autoT = 0; $("bLaunch").onclick(); } } else autoT = 0;
      META.data().stats.playTime += dt; }
    if (S) SND.setBoss(S.bugs.some(e => e.B.boss));
    draw(blocked ? 0 : dt * speed * tscale); updateHud();
  }
  function draw(dt){
    if (!R || !S) return; const cs = R.cs;
    c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
    let sx = 0, sy = 0; if (shake > 0){ shake -= dt; sx = (Math.random() - .5) * 6; sy = (Math.random() - .5) * 6; }
    c.translate(sx, sy); c.drawImage(bgc, 0, 0, R.W, R.H);
    const lite = META.data().set.lite; if (!lite) RND.ambient(c, WORLDS[LV.w].theme, R, time);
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
    if (S.warn && (S.warn.cells.length || (S.warn.fresh || []).length)){ const a = .45 + .35 * Math.sin(time * 6); c.strokeStyle = `rgba(255,70,90,${a})`; c.lineWidth = 3; c.setLineDash([6, 4]);
      for (const [x, y] of S.warn.cells){ c.fillStyle = `rgba(255,60,80,${a * .35})`; c.beginPath(); c.arc(px(x), py(y), cs * .44, 0, 7); c.fill(); c.lineWidth = 4; c.stroke();
        c.save(); c.setLineDash([]); c.lineWidth = 3; c.beginPath(); c.moveTo(px(x) - cs * .16, py(y) - cs * .16); c.lineTo(px(x) + cs * .16, py(y) + cs * .16); c.moveTo(px(x) + cs * .16, py(y) - cs * .16); c.lineTo(px(x) - cs * .16, py(y) + cs * .16); c.stroke(); c.restore(); }
      c.strokeStyle = `rgba(255,216,77,${a})`; for (const [x, y] of S.warn.fresh || []){ c.fillStyle = `rgba(255,216,77,${a * .3})`; c.beginPath(); c.arc(px(x), py(y), cs * .44, 0, 7); c.fill(); c.stroke();
        c.save(); c.setLineDash([]); c.lineWidth = 3; c.beginPath(); c.moveTo(px(x) - cs * .18, py(y)); c.lineTo(px(x) + cs * .18, py(y)); c.moveTo(px(x), py(y) - cs * .18); c.lineTo(px(x), py(y) + cs * .18); c.stroke(); c.restore(); } c.setLineDash([]);
      c.fillStyle = "rgba(255,255,255,.95)"; c.font = `700 ${cs * .26}px Fredoka, sans-serif`; c.textAlign = "center"; const [wx, wy] = S.warn.cells[0] || S.warn.fresh[0]; c.strokeStyle = "rgba(43,33,64,.8)"; c.lineWidth = 3; const tx = `${S.warn.w - S.wave}`; c.strokeText("⏳" + tx, px(wx), py(wy) - cs * .5); c.fillText("⏳" + tx, px(wx), py(wy) - cs * .5); }
    if (heroPick){ for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (ENG.canPlace(S, x, y)){ c.globalAlpha = .35 + .15 * Math.sin(time * 6); RND.circ(c, px(x), py(y), cs * .4, "#FFD84D"); c.globalAlpha = 1; } }
    if (tutCell && tutStep === 0){ c.strokeStyle = "#FFE14D"; c.lineWidth = 4; c.beginPath(); c.arc(px(tutCell.x), py(tutCell.y), cs * (.45 + .08 * Math.sin(time * 6)), 0, 7); c.stroke(); }
    if (sel){ const st = ENG.stats(S, sel); rangeCircle(px(sel.x), py(sel.y), st.range * cs, false);
      if (spitter(sel)){ const sp = ENG.spotOf(S, sel, st); if (sp){ const col = sel.t === "dendrobate" ? "88,209,106" : "158,240,255"; c.fillStyle = `rgba(${col},.3)`; c.strokeStyle = `rgba(${col},.95)`; c.lineWidth = 3; c.setLineDash([6, 5]);
        c.beginPath(); c.arc(px(sp.x), py(sp.y), (st.splash || .5) * cs, 0, 7); c.fill(); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(px(sel.x), py(sel.y)); c.lineTo(px(sp.x), py(sp.y)); c.globalAlpha = .5; c.stroke(); c.globalAlpha = 1; } }
      if (st.leap){ c.setLineDash([6, 6]); rangeCircle(px(sel.x), py(sel.y), st.leap * cs, false, "rgba(232,195,138,.9)"); c.setLineDash([]); if (sel.leap){ c.strokeStyle = "#E8C38A"; c.lineWidth = 3; c.beginPath(); c.arc(px(sel.leap[0]), py(sel.leap[1]), 1.35 * cs, 0, 7); c.stroke(); } } }
    // disposition de la partie précédente : grenouilles transparentes à reposer
    if (plan.length){ for (const g of plan){ if (!ENG.canPlace(S, g.x, g.y)) continue; const ok = S.dew >= ENG.costOf(S, g.t);
      c.globalAlpha = ok ? .5 + .12 * Math.sin(time * 4) : .28; RND.frog(c, g.t, px(g.x), py(g.y), cs * .85, { ...META.look(g.t) }); c.globalAlpha = 1;
      c.font = `700 ${cs * .22}px Fredoka, sans-serif`; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(43,33,64,.85)"; c.fillStyle = ok ? "#BFF3FF" : "#FFB3B3"; const lb = "💧" + ENG.costOf(S, g.t); c.strokeText(lb, px(g.x), py(g.y) + cs * .48); c.fillText(lb, px(g.x), py(g.y) + cs * .48); } }
    // grenouilles
    const frogs = S.frogs.slice().sort((a, b) => a.y - b.y);
    const synOf = (x, y, ign) => S.frogs.filter(o => o !== ign && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) === 1);
    const synFocus = sel ? { x: sel.x, y: sel.y, f: sel } : drag && drag.cell ? { x: drag.cell.x, y: drag.cell.y } : null;
    if (synFocus){ c.setLineDash([4, 5]); c.strokeStyle = "#FFE14D"; c.lineWidth = 3; for (const o of synOf(synFocus.x, synFocus.y, synFocus.f)){ c.beginPath(); c.moveTo(px(synFocus.x), py(synFocus.y)); c.lineTo(px(o.x), py(o.y)); c.stroke();
        c.fillStyle = "#FFE14D"; c.font = `${cs * .3}px sans-serif`; c.textAlign = "center"; c.fillText("✦", (px(o.x) + px(synFocus.x)) / 2, (py(o.y) + py(synFocus.y)) / 2 + cs * .1); } c.setLineDash([]); }
    for (const f of frogs){ let hy = 0, hs = 1, hx = 0; if (f.born != null){ const k = (time - f.born) / .45; if (k < 1){ hy = -Math.sin(k * Math.PI) * cs * .7; hs = .7 + .3 * k; } else f.born = null; }
      if (f.hop){ const k = (time - f.hop.t) / .5; if (k < 1){ hx = (f.hop.from[0] - f.x) * cs * (1 - k); hy = (f.hop.from[1] - f.y) * cs * (1 - k) - Math.sin(k * Math.PI) * cs * .9; } else f.hop = null; }
      drawFrog(f, px(f.x) + hx, py(f.y) + hy, cs * .9 * hs);
      if (f.hero){ const bx = px(f.x) + hx + cs * .34, by = py(f.y) + hy - cs * .34; RND.circ(c, bx, by, cs * .17, "#FF9A3D"); c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, cs * .17, 0, 7); c.stroke();
        c.fillStyle = "#fff"; c.font = `700 ${cs * .2}px Fredoka, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(f.hl, bx, by + 1); c.textBaseline = "alphabetic";
        if (f.hl < HERO.max){ c.strokeStyle = "rgba(43,33,64,.25)"; c.lineWidth = 3; c.beginPath(); c.arc(px(f.x) + hx, py(f.y) + hy + cs * .43, cs * .22, Math.PI * .15, Math.PI * .85); c.stroke();
          c.strokeStyle = "#FF9A3D"; c.beginPath(); c.arc(px(f.x) + hx, py(f.y) + hy + cs * .43, cs * .22, Math.PI * .85 - Math.PI * .7 * f.xp / HERO.need(f.hl), Math.PI * .85); c.stroke(); } }
      if (f.web > 0){ const x = px(f.x), y = py(f.y); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.5; for (let k = 0; k < 8; k++){ const a = k / 8 * 6.283; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * cs * .5, y + Math.sin(a) * cs * .5); c.stroke(); }
        for (let r = 1; r <= 3; r++){ c.beginPath(); for (let k = 0; k <= 8; k++){ const a = k / 8 * 6.283, rr = cs * .16 * r; k ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.stroke(); } }
      for (const g of f.gl){ RND.frog(c, "volante", px(g.x), py(g.y), cs * .42, { time, face: Math.cos(g.a) > 0 ? -1 : 1 }); } }
    // langues (sous les insectes)
    for (const e of fx) if (e.k === "tongue"){ const fx0 = px(e.f.x), fy0 = py(e.f.y) - cs * .05, k = 1 - Math.abs(e.t / e.d * 2 - 1), tx = fx0 + (px(e.x) - fx0) * k, ty = fy0 + (py(e.y) - fy0) * k, fm = formOf(e.f);
      if (fm === "rainetteA"){ const pts = []; for (let i = 0; i <= 6; i++){ const q = i / 6, o = i && i < 6 ? (RND.hash(i, Math.floor(time * 40)) - .5) * cs * .5 : 0; pts.push([fx0 + (px(e.x) - fx0) * q, fy0 + (py(e.y) - fy0) * q + o]); }
        c.globalAlpha = 1 - e.t / e.d * .6; c.strokeStyle = "#FFE14D"; c.lineWidth = cs * .1; c.lineJoin = "round"; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = cs * .035; c.stroke(); c.globalAlpha = 1; continue; }
      if (fm === "rainetteB"){ c.strokeStyle = "rgba(255,46,77,.9)"; c.lineWidth = cs * .05; c.beginPath(); c.moveTo(fx0, fy0); c.lineTo(px(e.x), py(e.y)); c.stroke(); RND.circ(c, tx, ty, cs * .12, "#FF6F95"); RND.circ(c, px(e.x), py(e.y), cs * .07 * (1 - k * .5), "#FF2E4D"); continue; }
      if (fm === "ouaouaronA"){ for (let i = 0; i < 3; i++){ c.globalAlpha = .6 * k; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(px(e.x), py(e.y), cs * (.2 + i * .15) * (1 - k * .5), time * 8 + i, time * 8 + i + 4); c.stroke(); } c.globalAlpha = 1; }
      if (fm === "ouaouaronB"){ c.strokeStyle = "#FF6F95"; c.lineWidth = cs * .1; c.lineCap = "round"; c.beginPath(); c.moveTo(fx0, fy0); c.lineTo(tx, ty); c.stroke(); const a = Math.atan2(ty - fy0, tx - fx0);
        c.fillStyle = "#9AA2AC"; c.beginPath(); c.moveTo(tx + Math.cos(a) * cs * .2, ty + Math.sin(a) * cs * .2); c.lineTo(tx + Math.cos(a + 2.4) * cs * .14, ty + Math.sin(a + 2.4) * cs * .14); c.lineTo(tx + Math.cos(a - 2.4) * cs * .14, ty + Math.sin(a - 2.4) * cs * .14); c.closePath(); c.fill(); continue; }
      c.strokeStyle = "#FF6F95"; c.lineWidth = e.big ? cs * .14 : cs * .08; c.lineCap = "round"; c.beginPath(); c.moveTo(fx0, fy0); c.lineTo(tx, ty); c.stroke(); RND.circ(c, tx, ty, e.big ? cs * .11 : cs * .07, "#FF8FB0"); }
    // insectes : sol puis volants
    const bugs = S.bugs.slice().sort((a, b) => (a.fly - b.fly) || a.y - b.y);
    for (const e of bugs){ if (e.y < -.6) continue; RND.bug(c, e, px(e.x), py(e.y), cs, time); }
    // tirs
    for (const s of S.shots){ const fm = formOf(s.f), x = px(s.x), y = py(s.y);
      if (fm === "verreB"){ c.save(); c.translate(x, y); c.rotate(time * 12); c.fillStyle = "rgba(255,255,255,.9)"; c.fillRect(-cs * .07, -cs * .12, cs * .14, cs * .22); c.fillStyle = "#C6F23A"; c.fillRect(-cs * .06, -cs * .02, cs * .12, cs * .11); c.restore(); continue; }
      if (fm === "dendrobateB"){ for (let i = 0; i < 4; i++) RND.circ(c, x + Math.cos(time * 9 + i * 1.6) * cs * .08, y + Math.sin(time * 9 + i * 1.6) * cs * .08, cs * .06, "#FF8FD2"); continue; }
      const col = fm === "verreA" ? "#BFE6FF" : fm === "dendrobateA" ? "#8E5FE0" : s.k === "spit" ? "#4FD15F" : "#9EF0FF";
      RND.circ(c, x, y, cs * (fm === "dendrobateA" ? .15 : .1), col); RND.circ(c, x - 2, y - 2, cs * .04, "rgba(255,255,255,.8)"); }
    // météo et héron
    if (S.evt){ const k = S.evt.k, a = Math.min(1, S.evt.t / 2, (S.evt.max - S.evt.t) / 1.5);
      if (k === "rain"){ c.strokeStyle = `rgba(200,230,255,${.5 * a})`; c.lineWidth = 1.5; for (let i = 0; i < 70; i++){ const x = (RND.hash(i, 1) * R.W + time * 40) % R.W, y = (RND.hash(i, 2) * R.H + time * 600) % R.H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 14); c.stroke(); } }
      if (k === "fireflies" && LV.permEvt){ c.fillStyle = "rgba(20,16,50,.32)"; c.fillRect(0, 0, R.W, R.H); }
      if (k === "night"){ c.fillStyle = `rgba(20,16,50,${.35 * a})`; c.fillRect(0, 0, R.W, R.H); }
      if (k === "wind"){ c.strokeStyle = `rgba(255,255,255,${.45 * a})`; c.lineWidth = 2; for (let i = 0; i < 14; i++){ const y = RND.hash(i, 5) * R.H, x = (RND.hash(i, 6) * R.W + time * 400) % (R.W + 120) - 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y - 6, x + 60, y); c.stroke(); } }
      if (k === "fireflies") for (let i = 0; i < 26; i++){ const x = R.ox + (RND.hash(i, 7) * 9 + Math.sin(time + i) * .3) * cs, y = R.oy + (RND.hash(i, 8) * 12 + Math.cos(time * .8 + i) * .3) * cs; c.globalAlpha = a * (.5 + .5 * Math.sin(time * 4 + i)); RND.circ(c, x, y, cs * .08, "#FFF58A"); RND.circ(c, x, y, cs * .03, "#FFFFFF"); c.globalAlpha = 1; } }
    if (S.rainT > 0){ const a = Math.min(1, S.rainT / 1.5, (POWERS.rain.dur - S.rainT) / .5 + .2); c.fillStyle = `rgba(60,90,140,${.18 * a})`; c.fillRect(0, 0, R.W, R.H); c.strokeStyle = `rgba(210,235,255,${.7 * a})`; c.lineWidth = 2;
      for (let i = 0; i < (lite ? 30 : 120); i++){ const x = (RND.hash(i, 3) * R.W + time * 60) % R.W, y = (RND.hash(i, 4) * R.H + time * 900) % R.H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 18); c.stroke(); } }
    if (S.tide > 0){ const a = Math.min(1, S.tide / 3); c.globalAlpha = .22 * a; c.fillStyle = "#3FA3D6"; for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (S.grid[y][x].path) c.fillRect(R.ox + x * cs, R.oy + y * cs + Math.sin(time * 2 + x) * 2, cs, cs); c.globalAlpha = 1; }
    if (powPick){ c.strokeStyle = "rgba(255,111,149,.9)"; c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeRect(R.ox + 2, R.oy + 2, cs * 9 - 4, cs * 12 - 4); c.setLineDash([]); }
    if (S.heron){ const k = 1 - S.heron.t / 2.5, hx = -cs + k * (R.W + 2 * cs), hy = py(S.heron.y) - cs * 1.4; c.globalAlpha = .9; RND.ell(c, hx, hy, cs * .5, cs * .18, "#E8EEF5"); RND.circ(c, hx + cs * .45, hy - cs * .18, cs * .12, "#E8EEF5");
      c.fillStyle = "#F2A33A"; c.beginPath(); c.moveTo(hx + cs * .55, hy - cs * .2); c.lineTo(hx + cs * .9, hy - cs * .15); c.lineTo(hx + cs * .55, hy - cs * .12); c.fill(); RND.ell(c, hx - cs * .1, hy - cs * .1, cs * .45, cs * .12, "#C9D3DE", Math.sin(time * 10) * .4);
      c.globalAlpha = .25 + .15 * Math.sin(time * 10); c.fillStyle = "#FFFFFF"; c.fillRect(R.ox, py(S.heron.y) - cs * .5, cs * 9, cs); c.globalAlpha = 1; }
    // effets
    for (let i = fx.length - 1; i >= 0; i--){ const e = fx[i]; e.t += dt || 0; const k = e.t / e.d; if (k >= 1){ fx.splice(i, 1); continue; }
      if (e.k === "part"){ e.x += e.vx * (dt || 0); e.y += e.vy * (dt || 0); e.vy += 4 * (dt || 0); c.globalAlpha = 1 - k; if (e.star){ c.fillStyle = e.col; c.font = `${cs * .28}px sans-serif`; c.textAlign = "center"; c.fillText("★", px(e.x), py(e.y)); } else RND.circ(c, px(e.x), py(e.y), cs * .05, e.col); c.globalAlpha = 1; }
      else if (e.k === "crapo"){ const tx = px(e.x), ty = py(e.y), bx = R.W / 2, by = R.H + cs, kk = 1 - Math.abs(k * 2 - 1);
        c.strokeStyle = "#FF6F95"; c.lineWidth = cs * .45; c.lineCap = "round"; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + (tx - bx) * .3, ty + (by - ty) * .4, bx + (tx - bx) * kk, by + (ty - by) * kk); c.stroke();
        RND.circ(c, bx + (tx - bx) * kk, by + (ty - by) * kk, cs * .32, "#FF8FB0"); if (k > .4){ c.globalAlpha = 1 - k; c.strokeStyle = "#FF6F95"; c.lineWidth = 5; c.beginPath(); c.arc(tx, ty, e.r * cs * (.5 + k * .6), 0, 7); c.stroke(); c.globalAlpha = 1; } }
      else if (e.k === "dewfly"){ const r = cv.getBoundingClientRect(), hd = $("hDew").getBoundingClientRect(), tx = hd.left + hd.width * .3 - r.left - sx, ty = hd.top + hd.height / 2 - r.top - sy;
        const x0 = px(e.x), y0 = py(e.y), ek = k * k, x = x0 + (tx - x0) * ek + Math.sin(k * Math.PI) * e.w * cs, y = y0 + (ty - y0) * ek - Math.sin(k * Math.PI) * cs * .8;
        c.globalAlpha = .95; c.fillStyle = "#6FD3FF"; c.strokeStyle = "#2B6F9E"; c.lineWidth = 1.5; const s = cs * .11; c.beginPath(); c.moveTo(x, y - s * 1.5); c.quadraticCurveTo(x + s, y, x, y + s * .8); c.quadraticCurveTo(x - s, y, x, y - s * 1.5); c.fill(); c.stroke(); c.globalAlpha = 1;
        if (e.t + (dt || 0) >= e.d){ const el = $("hDew"); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } }
      else if (e.k === "heronhit"){ c.globalAlpha = 1 - k; c.fillStyle = "#FFFFFF"; c.fillRect(R.ox, py(e.y) - cs * .45, cs * 9, cs * .9); c.globalAlpha = 1; }
      else if (e.k === "txt"){ c.globalAlpha = 1 - k * k; c.fillStyle = e.col; c.font = `700 ${e.big ? cs * .4 : cs * .3}px Fredoka, sans-serif`; c.textAlign = "center"; c.strokeStyle = "rgba(43,33,64,.8)"; c.lineWidth = 3; const yy = py(e.y) - k * cs * .6; c.strokeText(e.s, px(e.x), yy); c.fillText(e.s, px(e.x), yy); c.globalAlpha = 1; }
      else if (e.k === "ring"){ c.globalAlpha = 1 - k; c.strokeStyle = e.col; c.lineWidth = 4; c.beginPath(); c.arc(px(e.x), py(e.y), Math.max(1, e.r * cs * (.4 + k * .6)), 0, 7); c.stroke(); c.globalAlpha = 1; }
      else if (e.k === "crack"){ c.globalAlpha = 1 - k; c.strokeStyle = "#2B2140"; c.lineWidth = 2; for (let i = 0; i < 5; i++){ const a = i * 1.25; c.beginPath(); c.moveTo(px(e.x), py(e.y)); c.lineTo(px(e.x) + Math.cos(a) * cs * .5, py(e.y) + Math.sin(a) * cs * .3); c.stroke(); } c.globalAlpha = 1; }
      else if (e.k === "chain"){ const hawk = formOf(e.f) === "volanteB"; c.strokeStyle = hawk ? "#FFC21A" : "#FFB15C"; c.lineWidth = hawk ? 6 : 3; c.beginPath(); c.moveTo(px(e.f.x), py(e.f.y)); e.pts.forEach(p => c.lineTo(px(p[0]), py(p[1]))); c.stroke(); }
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
    set("hDew", mode === "sandbox" ? `${ICON.dew}<b>∞</b>` : `${ICON.dew}<b>${fmt(S.dew)}</b>`);
    set("hWave", daily || mode === "sandbox" ? `${ICON.wave}<b>${S.wave}</b><small>∞</small>` : S.endless ? `${ICON.wave}<b>${S.wave}</b><small>∞</small>` : `${ICON.wave}<b>${S.wave}</b><small>/${S.waves}</small>`);
    set("bSpeed", `×${speed}`);
    const can = ENG.canLaunch(S), bonus = ENG.earlyBonus(S);
    const txt = !can ? (S.wave >= S.waves && !S.endless && !daily ? "Dernière vague !" : "Vague en cours…") : `Lancer la vague ${S.wave + 1}${bonus ? ` <span class="bonus">+${bonus} ${ICON.dew}</span>` : ""}`;
    set("bLaunch", txt);
    if (pvWave !== S.wave){ pvWave = S.wave; const n = S.wave + 1, pv = $("preview");
      if (!daily && !S.endless && n > S.waves){ pv.innerHTML = ""; } else { const w = ENG.buildWave(LV, n), cnt = {}; w.list.forEach(e => cnt[e.t] = (cnt[e.t] || 0) + 1);
        pv.innerHTML = `<span class="lbl">Vague ${n} :</span>` + Object.entries(cnt).sort((a, b) => isBig(b[0]) - isBig(a[0])).slice(0, S.powOn ? 3 : 5).map(([t, k]) => `<span class="pv${isBig(t) ? " boss" : ""}"><img src="${bugIco(t)}" alt="">${isBig(t) ? (BUGS[t].boss ? "CHEF" : "×" + k) : "×" + k}</span>`).join(""); } } $("bLaunch").classList.toggle("off", !can);
    $("bLaunch").classList.toggle("pulse", can && (tutStep === 1));
    document.querySelectorAll(".fcard").forEach(b => { const t = b.dataset.t; if (t === "leo") return; const cost = ENG.costOf(S, t), poor = S.dew < cost || (S.opt.oneType && S.oneType && S.oneType !== t); if (b._poor !== poor){ b._poor = poor; b.classList.toggle("poor", poor); }
      if (b._cost !== cost){ b._cost = cost; b.querySelector("em").textContent = cost || "0"; b.classList.toggle("free", !cost); } b.classList.toggle("pulse", tutStep === 0 && t === "rainette"); });
    if (S.heroOn && $("heroLbl")){ const f = S.hero, lbl = f ? `Niv. ${f.hl}` : "Gratuit"; if (h._hl !== lbl){ h._hl = lbl; $("heroLbl").textContent = lbl; } $("heroXp").style.width = f ? (f.hl >= HERO.max ? 100 : f.xp / HERO.need(f.hl) * 100) + "%" : "0"; }
    if (S.powOn) document.querySelectorAll(".pw").forEach(b => { const k = b.dataset.k, cd = S.pow[k], p = cd > 0 ? cd / ENG.powCd(S, k) : 0, key = Math.ceil(cd) + (powPick && k === "crapo" ? "a" : "") + (k === "free" && S.freeNext ? "f" : "");
      if (b._k !== key){ b._k = key; b.querySelector(".cd").style.setProperty("--p", p); b.querySelector(".cdt").textContent = cd > 0 ? Math.ceil(cd) : ""; b.classList.toggle("ready", !(cd > 0) && !(k === "free" && S.freeNext)); b.classList.toggle("armed", (powPick && k === "crapo") || (k === "free" && S.freeNext)); }
      else if (cd > 0) b.querySelector(".cd").style.setProperty("--p", p); });
    if (undoF){ undoT -= 1 / 60; if (undoT <= 0 || !S.frogs.includes(undoF) || undoF.lvl) hideUndo(); }
    updHand();
    if (sel && $("fmenu").classList.contains("on") && Math.floor(time * 4) !== h._mt){ h._mt = Math.floor(time * 4);   // redessine seulement si un bouton devient payable ou non
      const sig = sel.hero ? `h${sel.hl}.${sel.mv > 0}` : ["c", "A", "B"].map(w => { const u = ENG.nextUp(S, sel, w); return u ? (S.dew >= u.cost ? 1 : 0) : "-"; }).join("") + sel.lvl + sel.tier;
      if (h._sig !== sig){ h._sig = sig; openMenu(sel); }
      else { const m = $("fmenu"), st = ENG.stats(S, sel), fi = m.querySelector(".finfo"); if (fi){ const t = infoLine(sel, st).replace(/^<div class="finfo">|<\/div>$/g, ""); if (fi.innerHTML !== t) fi.innerHTML = t; }   // mise à jour sans tout redessiner
        if (sel.hero){ const need = HERO.need(sel.hl), bar = m.querySelector(".xpbar i"), xt = $("fmXp"), hop = $("fmHop"); if (bar) bar.style.width = (sel.hl >= HERO.max ? 100 : Math.round(sel.xp / need * 100)) + "%";
          if (xt && sel.hl < HERO.max) xt.textContent = `${Math.floor(sel.xp)} / ${need} expérience · chaque insecte mangé en rapporte`; if (hop && sel.mv > 0) hop.textContent = `Sauter (${Math.ceil(sel.mv)} s)`; } } }
  }
  addEventListener("resize", () => { if (S){ buildBar(); layout(); placeMenu(); placeUndo(); hudCache = {}; updateHud(true); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && S && S.state === "play" && !paused && !UI.busy()) pauseMenu(); });

  return { start, quit, resume, pendingResume, clearResume, layout, cellPx: (x, y) => ({ x: px(x), y: py(y), cs: R.cs }), setSpeed: v => { speed = v; }, get S(){ return S; }, get running(){ return running; } };
})();
