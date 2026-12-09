/* ============ Croâ Défense : menus et écrans hors niveau ============ */
"use strict";
const ICON = {
  dew: `<svg class="ic" viewBox="0 0 24 24"><path d="M12 2.5C9 7 5.5 10.6 5.5 14.6a6.5 6.5 0 0 0 13 0C18.5 10.6 15 7 12 2.5z" fill="#6FD3FF" stroke="#2B6F9E" stroke-width="1.6"/><ellipse cx="9.6" cy="14" rx="1.6" ry="2.6" fill="#fff" opacity=".8"/></svg>`,
  pebble: `<svg class="ic" viewBox="0 0 24 24"><ellipse cx="12" cy="13.5" rx="9" ry="7" fill="#B9C3E8" stroke="#55608F" stroke-width="1.6"/><ellipse cx="9" cy="11" rx="3" ry="1.8" fill="#fff" opacity=".85"/><path d="M17.5 5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" fill="#FFE14D"/></svg>`,
  tad: `<svg class="ic" viewBox="0 0 24 24"><ellipse cx="14" cy="12" rx="6" ry="5" fill="#3B2F5C"/><path d="M8.5 12C6 10 4 13 2 11.5 3 14 5.5 15 8.6 13.5" fill="#3B2F5C"/><circle cx="16" cy="10.6" r="1.6" fill="#fff"/><circle cx="16.4" cy="10.8" r=".8" fill="#2B2140"/></svg>`,
  star: `<svg class="ic" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="#FFD84D" stroke="#C99A12" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  wave: `<svg class="ic" viewBox="0 0 24 24"><path d="M2 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3M2 9c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" fill="none" stroke="#3E9C8E" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  lock: `<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="#8C84A8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#8C84A8" stroke-width="2.4"/></svg>`
};
const UI = (() => {
  const $ = id => document.getElementById(id);
  let D = null, busyN = 0, mapWorld = 0, shopTab = "frogs", questTab = "daily", lvlAd = false, lvlHard = false, lvlRelax = false;
  const fmt = n => Math.floor(n).toLocaleString({ en: "en-GB", es: "es-ES" }[typeof LANG !== "undefined" && LANG] || "fr-FR");
  const nameOf = s => s.replace(/\{nom\}/g, D.profile.name || "Léo");

  /* ---------- outils ---------- */
  function toast(t){ const el = $("toast"); el.innerHTML = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2200); }
  function modal(html){ $("modalBox").innerHTML = html; $("modal").classList.add("on"); busyN = Math.max(busyN, 1); }
  function closeModal(){ $("modal").classList.remove("on"); busyN = 0; }
  const busy = () => $("modal").classList.contains("on") || $("talk").classList.contains("on");
  function say(lines, done){
    let i = 0; const box = $("talk"), portraits = {};
    const showLine = () => { const [who, txt] = lines[i], C = CHARS[who];
      portraits[who] = portraits[who] || RND.portraitIcon(who, 160);
      box.innerHTML = `<div class="tp" style="--c:${C.c}"><img src="${portraits[who]}" alt=""></div><div class="tb"><b style="color:${C.c}">${who === "leo" ? D.profile.name : C.n}</b><p>${nameOf(txt)}</p><span class="next">${i < lines.length - 1 ? "Suivant ›" : "OK"}</span></div>`;
      box.classList.toggle("right", who === "bousier" || who === "reine"); };
    box.onclick = () => { SND.play("click"); i++; if (i >= lines.length){ box.classList.remove("on"); box.onclick = null; if (done) done(); } else showLine(); };
    showLine(); box.classList.add("on");
  }
  function confirmBox(title, text, ok, cb){ modal(`<h2>${title}</h2><p class="sub">${text}</p><div class="col"><button class="big danger" id="cOk">${ok}</button><button id="cNo">Annuler</button></div>`); $("cOk").onclick = () => { closeModal(); cb(); }; $("cNo").onclick = closeModal; }
  function fakeAd(cb){ modal(`<h2>Publicité (test)</h2><p class="sub">Dans l'application, une vraie pub s'afficherait ici.</p><div class="adbox"><div class="adbar"><i></i></div></div><p class="sub" id="adT">3</p>`);
    let n = 3; const it = setInterval(() => { n--; if ($("adT")) $("adT").textContent = n; if (n <= 0){ clearInterval(it); closeModal(); cb(); } }, 1000); }
  function refreshTop(){ document.querySelectorAll(".galN").forEach(el => el.textContent = fmt(D.gal)); const p = META.pendingRewards(); document.querySelectorAll(".qBadge").forEach(el => { el.textContent = p; el.style.display = p ? "" : "none"; }); const ch = META.chestState().avail; document.querySelectorAll(".cBadge").forEach(el => el.style.display = ch ? "" : "none");
    const ev = META.eventInfo(); document.querySelectorAll(".eBadge").forEach(el => el.style.display = ev.active && !ev.played ? "" : "none"); const he = $("hEvent"); if (he) he.classList.toggle("off", !ev.active); }

  /* ---------- navigation ---------- */
  function show(id){
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === id));
    if (id === "home") renderHome(); if (id === "map") renderMap(); if (id === "shop") renderShop(); if (id === "quests") renderQuests(); if (id === "profile") renderProfile(); if (id === "album") renderAlbum(); if (id === "settings") renderSettings();
    refreshTop(); SND.music(id === "map" ? mapWorld : 0);
    if (id === "home" || id === "map") setTimeout(unlockTalks, 400);
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b){ SND.play("click"); show(b.dataset.go); } });

  /* ---------- accueil : mare animée ---------- */
  let homeRaf = 0, homeBg = null;
  function homeBackground(W, H, dpr){
    const cv = document.createElement("canvas"); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext("2d"); c.scale(dpr, dpr); const hz = H * .4;
    const sky = c.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, "#7FD3F0"); sky.addColorStop(1, "#D9F5EF"); c.fillStyle = sky; c.fillRect(0, 0, W, hz);
    const sun = c.createRadialGradient(W * .78, hz * .3, 0, W * .78, hz * .3, W * .45); sun.addColorStop(0, "rgba(255,246,200,.95)"); sun.addColorStop(.15, "rgba(255,236,160,.6)"); sun.addColorStop(1, "rgba(255,236,160,0)"); c.fillStyle = sun; c.fillRect(0, 0, W, hz);
    for (let i = 0; i < 5; i++){ const x = RND.hash(i, 1) * W, s = 20 + RND.hash(i, 3) * 26; let y = hz * (.15 + RND.hash(i, 2) * .45); if (x < 170 && y < 78 + s * 1.3) y = 78 + s * 1.3; /* pas de nuage derrière les boutons du haut */ c.fillStyle = "rgba(255,255,255,.85)"; [[0, 0, 1], [s * .9, s * .2, .8], [-s * .9, s * .25, .75], [s * .3, -s * .4, .8]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(x + dx, y + dy, s * k, 0, 7); c.fill(); }); }
    // rive lointaine avec arbres
    c.fillStyle = "#6FB87A"; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += 18) c.lineTo(x, hz - 18 - Math.sin(x * .05) * 8 - RND.hash(x, 7) * 10); c.lineTo(W, hz); c.fill();
    for (let i = 0; i < 14; i++){ const x = RND.hash(i, 4) * W, s = 16 + RND.hash(i, 5) * 22; c.fillStyle = i % 2 ? "#4F9C5E" : "#5FAE6A"; c.beginPath(); c.arc(x, hz - 22 - s * .5, s, 0, 7); c.fill(); c.fillStyle = "#4A7A4E"; c.fillRect(x - 2, hz - 22, 4, 14); }
    c.fillStyle = "#58A86A"; c.fillRect(0, hz - 6, W, 8);
    // eau
    const wa = c.createLinearGradient(0, hz, 0, H); wa.addColorStop(0, "#8EDFD0"); wa.addColorStop(.5, "#5DB7A4"); wa.addColorStop(1, "#3A9282"); c.fillStyle = wa; c.fillRect(0, hz, W, H - hz);
    c.globalAlpha = .25; c.fillStyle = "#4F9C5E"; c.save(); c.translate(0, hz * 2); c.scale(1, -.35); c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += 18) c.lineTo(x, hz - 40 - Math.sin(x * .05) * 8); c.lineTo(W, hz); c.fill(); c.restore(); c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 2; for (let i = 0; i < 50; i++){ const x = RND.hash(i, 8) * W, y = hz + 10 + RND.hash(i, 9) * (H - hz), w = 12 + RND.hash(i, 10) * 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke(); }
    for (let i = 0; i < 6; i++) RND.lotusPad(c, RND.hash(i, 11) * W, hz + 20 + RND.hash(i, 12) * (H - hz) * .25, W * (.04 + RND.hash(i, 13) * .04), RND.hash(i, 14) * 6, "#4FA85A", i % 3 === 0);
    return cv;
  }
  // fonctionnalités débloquées au fil de la progression (nombre de niveaux gagnés) : grisées avant, bulle d'explication au déblocage
  const HOME_UNL = { shop: 1, chest: 2, quests: 3, album: 4, profile: 5, daily: 6, season: 10, event: 10 };
  const UNL_ORDER = ["shop", "chest", "quests", "album", "profile", "daily", "season", "event"];
  function homeButtons(){
    const n = Object.keys(D.done).length; D.homeSeen = D.homeSeen || {}; D.unlTalk = D.unlTalk || {};
    const first = !D.homeInit; D.homeInit = 1;   // première fois : sur une ancienne partie, rien n'est « nouveau »
    if (first) for (const k in HOME_UNL) if (n >= HOME_UNL[k]){ D.homeSeen[k] = 1; D.unlTalk[k] = 1; }
    document.querySelectorAll("[data-unl]").forEach(b => { const k = b.dataset.unl, need = HOME_UNL[k], ok = n >= need; b.classList.toggle("locked", !ok);
      let lk = b.querySelector(".lk"); if (!ok){ if (!lk){ lk = document.createElement("span"); lk.className = "lk"; b.appendChild(lk); } lk.textContent = `🔒 ${need} niveau${need > 1 ? "x" : ""} gagné${need > 1 ? "s" : ""}`; } else if (lk) lk.remove();
      let nw = b.querySelector(".nw"); if (ok && !D.homeSeen[k] && b.closest(".hgrid")){ if (!nw){ nw = document.createElement("span"); nw.className = "nw"; nw.textContent = "Nouveau !"; b.appendChild(nw); } } else if (nw) nw.remove();
      if (!b.dataset.unlHook){ b.dataset.unlHook = 1; b.addEventListener("click", e => {
        if (b.classList.contains("locked")){ e.stopImmediatePropagation(); e.preventDefault(); SND.play("click"); const m = HOME_UNL[k] - Object.keys(D.done).length; toast(`Encore ${m} niveau${m > 1 ? "x" : ""} à gagner pour débloquer « ${b.firstChild.textContent.trim()} »`); return; }
        D.homeSeen[k] = 1; META.save(); document.querySelectorAll(`[data-unl="${k}"] .nw`).forEach(x => x.remove()); }, true); } });
    if (first) META.save();
    return UNL_ORDER.filter(k => n >= HOME_UNL[k] && !D.unlTalk[k]);
  }
  // explique les nouveautés débloquées, une bulle après l'autre
  function unlockTalks(){
    const todo = homeButtons(); if (!todo.length || busy()) return;
    const k = todo[0]; D.unlTalk[k] = 1; META.save();
    document.querySelectorAll(`[data-unl="${k}"]`).forEach(b => { b.classList.add("hl"); setTimeout(() => b.classList.remove("hl"), 2600); });
    say(STORY["unl_" + k], () => setTimeout(unlockTalks, 250));
  }
  function renderHome(){
    const cv = $("homeCv"), c = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    const PADS_H = [[.2, .55], [.7, .52], [.46, .62], [.12, .66], [.86, .63], [.36, .5], [.62, .66]];
    const frogs = [{ t: "rainette", p: 0 }, { t: "dendrobate", p: 1 }, { t: "verre", p: 2 }, { t: "tresor", p: 3 }, { t: "volante", p: 4 }].map((f, i) => ({ ...f, ph: i * 1.7, hop: -1 - i * .7, from: f.p }));
    cancelAnimationFrame(homeRaf);
    let lastH = 0; const loop = now => { if (!$("home").classList.contains("on")) return; homeRaf = requestAnimationFrame(loop); if (now - lastH < 32 || busy() && now - lastH < 150) return; lastH = now;
      const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr) || !homeBg){ cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); homeBg = homeBackground(W, H, dpr); }
      const t = now / 1000; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(homeBg, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < 7; i++){ const r = ((t * .3 + i / 7) % 1); c.globalAlpha = (1 - r) * .4; c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(W * RND.hash(i, 1), H * (.5 + RND.hash(i, 2) * .45), 8 + r * 46, (8 + r * 46) * .33, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
      const used = new Set(frogs.map(f => f.p));
      PADS_H.forEach(([x, y], k) => RND.lotusPad(c, x * W, y * H + Math.sin(t + k) * 2, W * .09, k * 1.3, "#55B55A", k === 6));
      for (const f of frogs){ f.hop += 1 / 60;
        if (f.hop > 0 && f.hop < .55){ const k = f.hop / .55, A = PADS_H[f.from], B = PADS_H[f.p], x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k - Math.sin(k * Math.PI) * .07;
          RND.frog(c, f.t, x * W, y * H - W * .02, W * .15, { time: t, ph: f.ph, face: B[0] >= A[0] ? 1 : -1, anim: .15, ...META.look(f.t) }); continue; }
        if (f.hop >= .55){ f.from = f.p; f.hop = -2.5 - Math.random() * 4; }
        if (f.hop < 0 && f.hop > -.02){ const free = PADS_H.map((_, k) => k).filter(k => !frogs.some(o => o.p === k)); if (free.length){ f.from = f.p; f.p = free[Math.floor(Math.random() * free.length)]; f.hop = 0; SND.play("croak"); } }
        const P = PADS_H[f.p]; RND.frog(c, f.t, P[0] * W, P[1] * H - W * .02 + Math.sin(t + f.p) * 2, W * .15, { time: t, ph: f.ph, face: P[0] > .5 ? -1 : 1, ...META.look(f.t) }); }
      for (let k = 0; k < 7; k++){ const side = k < 3, x = side ? W * (.02 + k * .05) : W * (.82 + (k - 3) * .05), sw = Math.sin(t * 1.1 + k) * 4, top = H - 120 - (k % 3) * 26;
        c.strokeStyle = "#2F7A3A"; c.lineWidth = 3.5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x + sw, H - 70, x + sw * 2, top); c.stroke(); RND.ell(c, x + sw * 2, top, 4.5, 13, "#8A5A2B");
        c.strokeStyle = "#3E9C4A"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, H - 20); c.quadraticCurveTo(x - 14 + sw, H - 60, x - 22 + sw, H - 90); c.stroke(); }
      const dx = (t * 55) % (W + 60) - 30, dy = H * .48 + Math.sin(t * 2) * 18, f = Math.abs(Math.sin(t * 30)); c.strokeStyle = "#3D7BFF"; c.lineWidth = 3; c.beginPath(); c.moveTo(dx - 10, dy); c.lineTo(dx + 10, dy); c.stroke();
      c.globalAlpha = .55; c.fillStyle = "#EAF6FF"; c.beginPath(); c.ellipse(dx - 2, dy - 6 * f, 8, 3, -.3, 0, 7); c.ellipse(dx - 2, dy + 6 * f, 8, 3, .3, 0, 7); c.fill(); c.globalAlpha = 1;
    }; homeRaf = requestAnimationFrame(loop);
  }

  /* ---------- carte des mondes ---------- */
  const PADS = [[.2, .93], [.5, .84], [.8, .75], [.5, .66], [.2, .57], [.5, .48], [.8, .39], [.5, .3], [.2, .21], [.52, .08]];
  function renderMap(){
    const pages = $("pages"); pages.innerHTML = "";
    WORLDS.forEach((W, w) => {
      const pg = document.createElement("div"); pg.className = "page th-" + W.theme; const open = META.worldOpen(w);
      const mw = $("pages").clientWidth || innerWidth, mh = $("pages").clientHeight || innerHeight; pg.style.backgroundImage = `url(${RND.mapBg(W.theme, Math.round(mw), Math.round(mh))})`; pg.style.backgroundSize = "cover";
      const st = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((a, k) => a + (D.stars[w * 10 + k] || 0), 0);
      let svg = `<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${PADS.map(p => p[0] * 100 + "," + p[1] * 100).join(" ")}" /></svg>`;
      pg.innerHTML = `<div class="wh"><h2>${W.n}</h2><p>${W.sub} · ${ICON.star}${st}/30</p></div>${svg}`;
      PADS.forEach(([x, y], k) => { const i = w * 10 + k, L = LEVELS[i], ok = open && META.levelOpen(i), s = D.stars[i] || 0;
        const b = document.createElement("button"); b.className = "pad" + (ok ? "" : " locked") + (L.boss ? " boss" : "") + (ok && !D.done[i] ? " next" : ""); b.style.left = (8 + x * 84) + "%"; b.style.top = (9 + y * 78) + "%";
        b.innerHTML = `<span class="num">${ok ? k + 1 : ICON.lock}</span><span class="pst">${[1, 2, 3].map(q => `<i class="${q <= s ? "on" : ""}">★</i>`).join("")}</span>${D.best[i] ? `<span class="rec">∞${D.best[i]}</span>` : ""}${D.hardDone[i] ? `<span class="crown">👑</span>` : ""}${D.heat[i] ? `<span class="heat">${D.heat[i]}🔥</span>` : ""}`;
        b.onclick = () => { SND.play("click"); if (!ok){ toast(open ? "Termine d'abord le niveau précédent" : "Bats le chef du monde précédent"); return; } levelCard(i); };
        pg.appendChild(b); });
      if (!open){ const lk = document.createElement("div"); lk.className = "wlock"; lk.innerHTML = `${ICON.lock}<b>Bats le chef de ${WORLDS[w - 1].n}</b>`; pg.appendChild(lk); }
      pages.appendChild(pg);
    });
    const last = Math.max(0, ...Object.keys(D.done).map(Number).map(i => Math.min(3, Math.floor((i + 1) / 10))));
    if (mapWorld === null) mapWorld = last; goWorld(mapWorld, true);
  }
  function goWorld(w, instant){ mapWorld = Math.max(0, Math.min(3, w)); const p = $("pages"); p.style.transition = instant ? "none" : ""; p.style.transform = `translateX(${-mapWorld * 100}%)`;
    $("mPrev").style.visibility = mapWorld ? "visible" : "hidden"; $("mNext").style.visibility = mapWorld < 3 ? "visible" : "hidden"; document.querySelectorAll("#mDots i").forEach((d, k) => d.classList.toggle("on", k === mapWorld)); SND.music(mapWorld); }
  $("mPrev").onclick = () => goWorld(mapWorld - 1); $("mNext").onclick = () => goWorld(mapWorld + 1);
  (() => { let sx = null; const el = $("pages"); el.addEventListener("pointerdown", e => sx = e.clientX); el.addEventListener("pointerup", e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) goWorld(mapWorld + (dx < 0 ? 1 : -1)); }); })();

  function levelCard(i){
    const L = LEVELS[i], s = D.stars[i] || 0, types = [...new Set(L.pool.map(p => p.t).concat(L.minis, L.boss ? [L.boss] : []))];
    const tags = []; if (types.some(t => BUGS[t].fly || BUGS[t].morph)) tags.push("volants"); if (types.some(t => BUGS[t].armor)) tags.push("blindés"); if (types.some(t => BUGS[t].camo)) tags.push("camouflés"); if (L.tun.length || types.some(t => BUGS[t].dig)) tags.push("souterrains");
    lvlAd = false; if (!D.done[i]) lvlHard = false; const canRelax = (D.loss[i] || 0) >= 2; if (!canRelax) lvlRelax = false; if (lvlHard) lvlRelax = false;
    modal(`<div class="lch"><small>${WORLDS[L.w].n} · niveau ${L.k + 1}${L.boss ? " · chef" : ""}</small><h2>${L.n}</h2><div class="stars sm">${[1, 2, 3].map(k => `<span class="st${k <= s ? " on" : ""}">★</span>`).join("")}</div></div>
      <p class="sub">${L.d}</p>
      ${canRelax ? `<div class="diff"><button id="dR" class="relax${lvlRelax ? " on" : ""}">😌 Mode détendu : insectes −20 % de vie, 2 étoiles max</button></div>` : ""}
      <div class="diff"><button id="dN" class="${lvlHard || lvlRelax ? "" : "on"}">Normal</button><button id="dH" class="hard${lvlHard ? " on" : ""}${D.done[i] ? "" : " off"}">Difficile${D.hardDone[i] ? " 👑" : ""}</button><button id="dC" class="chal${D.done[i] ? "" : " off"}">Défi 🔥${D.heat[i] ? " " + D.heat[i] : ""}</button></div>
      <div class="info"><span>${L.waves} vagues</span>${D.best[i] ? `<span>Record sans fin : vague ${D.best[i]}</span>` : ""}${lvlHard ? `<span>Insectes +60 % de vie</span>` : ""}</div>
      <div class="bugs">${types.map(t => `<div class="bg${BUGS[t].boss ? " boss" : BUGS[t].mini ? " mini" : ""}" title="${BUGS[t].n}"><img src="${RND.bugIcon(t, 72)}" alt=""><small>${BUGS[t].n}</small></div>`).join("")}</div>
      ${tags.length ? `<p class="warn">À prévoir : ${tags.map(tl).join(", ")}</p>` : ""}
      ${(L.changes || []).length ? `<p class="warn">Le terrain change : ${[...new Set(L.changes.map(c => TERRAIN[c.k].d.toLowerCase()))].join(" ; ")}</p>` : ""}
      <div class="chal${D.lch[i] ? " ok" : ""}"><b>${D.lch[i] ? "✓ Défi réussi" : "Défi du niveau · +25 " + ICON.pebble}</b><span>${META.challengeText(L.ch)}</span></div>
      <button class="lbbtn" id="lLb">🏆 Classement du mode sans fin</button>
      ${DEV_TOOLS ? `<button class="lbbtn" id="lSand">🧪 Bac à sable sur ce terrain</button>` : ""}
      <button class="ad" id="lAd">▶ Pub (test) : +100 ${ICON.dew} au départ</button>
      <div class="col"><button class="big" id="lPlay">Jouer</button><button id="lClose">Retour</button></div>`);
    $("lAd").onclick = () => fakeAd(() => { lvlAd = true; levelCard2(i); });
    $("dN").onclick = () => { lvlHard = false; lvlRelax = false; levelCard(i); };
    if ($("dR")) $("dR").onclick = () => { lvlRelax = !lvlRelax; lvlHard = false; levelCard(i); };
    $("dC").onclick = () => { if (!D.done[i]){ toast("Gagne d'abord le niveau en normal"); return; } chalPicker(i); }; $("dH").onclick = () => { if (!D.done[i]){ toast("Gagne d'abord le niveau en normal"); return; } lvlHard = true; lvlRelax = false; levelCard(i); };
    if ($("lSand")) $("lSand").onclick = () => { sandLvl = i; closeModal(); document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(i, { sandbox: true }); };
    $("lLb").onclick = () => lbModal("L" + (i + 1), `${L.n} · sans fin`, "vague", () => levelCard(i));
    $("lPlay").onclick = () => play(i); $("lClose").onclick = closeModal;
  }
  function levelCard2(i){ const h = lvlHard; levelCard(i); lvlHard = h; lvlAd = true; $("lAd").outerHTML = `<p class="warn ok">+100 ${ICON.dew} au départ : activé</p>`; }
  /* ---------- bac à sable (outil de test) ---------- */
  let sandLvl = 0;
  function sandboxPicker(back){
    modal(`<h2>🧪 Bac à sable</h2><p class="sub">Rosée illimitée, toutes les grenouilles et améliorations, têtards infinis. Lance les vagues que tu veux pour tester tes grenouilles. Rien n'est enregistré.</p>
      <label class="tg sel" style="margin:10px 0"><span>Terrain</span><select id="sbLvl">${LEVELS.map((L, i) => `<option value="${i}"${i === sandLvl ? " selected" : ""}>${L.w + 1}-${L.k + 1} · ${L.n}</option>`).join("")}</select></label>
      <div class="col"><button class="big" id="sbPlay">Jouer</button><button id="sbBack">Retour</button></div>`);
    $("sbLvl").onchange = e => sandLvl = +e.target.value;
    $("sbPlay").onclick = () => { closeModal(); document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(sandLvl, { sandbox: true }); };
    $("sbBack").onclick = () => { closeModal(); if (back) back(); };
  }

  /* ---------- Défi du marais : choix des modificateurs ---------- */
  let chalSel = {};
  function chalPicker(i){
    const L = LEVELS[i], sel = chalSel[i] || (chalSel[i] = []), heat = META.heatOf(sel), best = D.heat[i] || 0;
    modal(`<div class="lch"><small>${L.n}</small><h2>Défi du marais</h2></div>
      <p class="sub">Ajoute des difficultés. Plus le défi est chaud, plus tu gagnes de galets en battant ton record (10 galets par 🔥 en plus).</p>
      <div class="heat">${heat} 🔥 <small style="font-size:14px;color:var(--ink2)">· record ${best} 🔥</small></div>
      <div class="mods">${MODS.map(m => `<label><input type="checkbox" data-mod="${m.id}" ${sel.includes(m.id) ? "checked" : ""}><div><b>${m.n}</b><small>${m.d}</small></div><span class="h">+${m.heat}🔥</span></label>`).join("")}</div>
      <div class="col"><button class="big" id="cPlay"${heat ? "" : " disabled"}>${heat ? `Jouer le défi · ${heat} 🔥` : "Choisis au moins un modificateur"}</button><button id="cBack">Retour</button></div>`);
    document.querySelectorAll("[data-mod]").forEach(b => b.onchange = () => { const id = b.dataset.mod; chalSel[i] = b.checked ? [...sel, id] : sel.filter(x => x !== id); chalPicker(i); });
    $("cBack").onclick = () => levelCard(i);
    $("cPlay").onclick = () => { if (!heat) return; closeModal(); document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(i, { chal: sel.slice() }); };
  }
  function play(i){ closeModal(); const ad = lvlAd, hard = lvlHard && !!D.done[i], relaxed = !hard && lvlRelax && (D.loss[i] || 0) >= 2; lvlAd = false; document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(i, { adDew: ad, hard, relaxed }); }

  /* ---------- classement en ligne ---------- */
  async function lbModal(board, title, unit, back){
    modal(`<h2>🏆 Classement</h2><p class="sub">${title}</p><div class="lbl-list" id="lbList"><div><span>Chargement…</span></div></div><div class="col"><button id="lbBack">Retour</button></div>`);
    $("lbBack").onclick = () => { closeModal(); if (back) back(); };
    const r = await LB.top(board), el = $("lbList"); if (!el) return;
    if (r.err){ el.innerHTML = `<div><span>${r.err}</span></div>`; return; }
    if (!r.rows.length){ el.innerHTML = `<div><span>Personne pour l'instant. Sois le premier !</span></div>`; return; }
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    el.innerHTML = r.rows.map((x, k) => `<div class="${x.id === r.uid ? "me" : ""}${x.build ? " gh" : ""}" data-k="${k}"><i>${["🥇", "🥈", "🥉"][k] || k + 1}</i><span>${esc(x.name)}${x.build ? `<span class="ghb">👻 voir</span>` : ""}</span><b>${unit} ${x.score}</b></div>`).join("") +
      (r.me && r.me.rank > 20 ? `<div class="me"><i>${r.me.rank}</i><span>${esc(D.profile.name)} (toi)</span><b>${unit} ${r.me.score}</b></div>` : "");
    el.querySelectorAll(".gh").forEach(row => row.onclick = () => { const x = r.rows[+row.dataset.k]; ghostModal(board, x, esc(x.name), unit, () => lbModal(board, title, unit, back)); });
    if (r.rows.some(x => x.build)) el.insertAdjacentHTML("afterend", `<p class="note">Touche un joueur marqué 👻 pour voir comment il avait placé ses grenouilles.</p>`);
    if (LB.nameErr(D.profile.name)) el.insertAdjacentHTML("afterend", `<p class="warn">Pour apparaître, choisis un nom valide dans ton profil (3 à 16 lettres).</p>`);
  }
  /* fantôme : le placement des grenouilles d'un joueur du classement */
  function ghostImg(board, build){
    let L, opts = {}; if ("DSE".includes(board[0])){ const info = board[0] === "D" ? META.dailyInfo() : board[0] === "S" ? META.seasonInfo() : META.eventInfo(); if ((info.board || "D" + info.key) !== board) return null; const dl = META.dailyLevel(info); L = dl.L; opts = dl.opts; } else L = LEVELS[+board.slice(1) - 1];
    if (!L) return null; const S = ENG.create(L, opts), W = 360, H = 480, cs = Math.min(W / 9.5, H / 12.6), R = { W, H, dpr: 2, cs, ox: (W - cs * 9) / 2, oy: (H - cs * 12) / 2 };
    const bg = RND.background(S, L, WORLDS[L.w].theme, R), cv = document.createElement("canvas"); cv.width = W * 2; cv.height = H * 2; const c = cv.getContext("2d"); c.drawImage(bg, 0, 0); c.scale(2, 2);
    const fr = (build || []).filter(b => Array.isArray(b) && FROGS[b[0]] && b[1] >= 0 && b[1] < 9 && b[2] >= 0 && b[2] < 12).sort((a, b) => a[2] - b[2]);
    for (const [t, x, y, lv, pt] of fr){ const p = /^[AB][12]$/.test(pt || "") ? pt : ""; RND.frog(c, t, R.ox + (x + .5) * cs, R.oy + (y + .5) * cs, cs * .9, { time: 0, lvl: FROGS[t].hero ? null : Math.min(2, lv | 0), tier: p ? +p[1] : 0, path: p ? p[0] : null });
      if (FROGS[t].hero){ RND.circ(c, R.ox + (x + .84) * cs, R.oy + (y + .16) * cs, cs * .17, "#FF9A3D"); c.fillStyle = "#fff"; c.font = `700 ${cs * .2}px Fredoka, sans-serif`; c.textAlign = "center"; c.fillText(Math.min(10, lv | 0), R.ox + (x + .84) * cs, R.oy + (y + .23) * cs); } }
    return { src: cv.toDataURL("image/jpeg", .85), n: fr.length };
  }
  function ghostModal(board, x, name, unit, back){
    const g = ghostImg(board, x.build);
    modal(`<h2>👻 ${name}</h2><p class="sub">${unit} ${x.score} · ${g ? `${g.n} grenouilles à la fin de sa partie` : "placement indisponible"}</p>${g ? `<img class="ghostimg" src="${g.src}" alt="Placement des grenouilles">` : ""}<div class="col"><button id="ghBack">Retour</button></div>`);
    $("ghBack").onclick = back;
  }
  /* ---------- coffre quotidien ---------- */
  function chestModal(){
    const st = META.chestState();
    modal(`<h2>Coffre du jour</h2><div class="chest">🎁</div><p class="sub">${st.avail ? `Jour ${st.day} d'affilée !` : "Reviens demain pour le prochain coffre."}</p>
      <div class="chestrow">${CHEST.map((g, k) => `<div class="${k + 1 < st.day || (!st.avail && k + 1 === st.day) ? "done" : k + 1 === st.day && st.avail ? "today" : ""}">J${k + 1}<b>${g}</b>${ICON.pebble}</div>`).join("")}</div>
      <p class="note">Ouvre-le chaque jour : plus tu reviens d'affilée, plus il est gros. Un jour manqué et on recommence au jour 1.</p>
      <div class="col">${st.avail ? `<button class="big" id="chOpen">Ouvrir (+${CHEST[st.day - 1]} galets)</button>` : ""}<button id="chClose">Fermer</button></div>`);
    if ($("chOpen")) $("chOpen").onclick = () => { const g = META.claimChest(); SND.play("chest"); closeModal(); toast(`+${g} galets !`); refreshTop(); };
    $("chClose").onclick = closeModal;
  }
  /* ---------- niveau du jour ---------- */
  function dailyCard(){
    if (!D.done[0]){ toast("Termine d'abord le premier niveau"); return; }
    const info = META.dailyInfo(), B = LEVELS[info.base];
    modal(`<div class="lch"><small>${new Date().toLocaleDateString({ en: "en-GB", es: "es-ES" }[typeof LANG !== "undefined" && LANG] || "fr-FR", { weekday: "long", day: "numeric", month: "long" })}</small><h2>Niveau du jour</h2></div>
      <p class="sub">Le terrain de <b>${B.n}</b> (${WORLDS[B.w].n}), avec une règle spéciale :</p>
      <div class="chal"><b>${info.rule.n}</b><span>${info.rule.d}</span></div>
      <p class="sub">Les vagues ne s'arrêtent jamais : tiens le plus longtemps possible ! Ton score est la dernière vague tenue.</p>
      <div class="info"><span>${info.played ? `Ton record du jour : vague ${info.best}` : "Pas encore joué aujourd'hui · +20 " + ICON.pebble}</span></div>
      <button class="lbbtn" id="dyLb">🏆 Classement du jour</button>
      <div class="col"><button class="big" id="dyPlay">Jouer</button><button id="dyClose">Retour</button></div>`);
    $("dyLb").onclick = () => lbModal("D" + info.key, "Niveau du jour", "vague", dailyCard);
    $("dyPlay").onclick = () => { closeModal(); document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(info.base, { daily: info }); };
    $("dyClose").onclick = closeModal;
  }
  $("hDaily").onclick = () => { SND.play("click"); dailyCard(); };
  /* ---------- saison de la semaine ---------- */
  function seasonCard(){
    if (!D.done[0]){ toast("Termine d'abord le premier niveau"); return; }
    const info = META.seasonInfo(), B = LEVELS[info.base], end = new Date(); end.setDate(end.getDate() + (7 - ((end.getDay() + 6) % 7))); end.setHours(0, 0, 0, 0); const days = Math.max(1, Math.ceil((end - new Date()) / 864e5));
    modal(`<div class="lch"><small>Fin dans ${days} jour${days > 1 ? "s" : ""}</small><h2>Saison de la semaine 🏆</h2></div>
      <p class="sub">Tout le monde joue <b>${B.n}</b> (${WORLDS[B.w].n}) cette semaine. Les vagues ne s'arrêtent jamais : ton score est la dernière vague tenue.</p>
      <div class="chal"><b>Récompense</b><span>Les 10 premiers à la fin de la semaine gagnent les <b>Lauriers de saison</b>, une tenue exclusive pour Léo.</span></div>
      <div class="info"><span>${info.played ? `Ton record : vague ${info.best}` : "Pas encore joué cette semaine · +15 " + ICON.pebble}</span></div>
      <button class="lbbtn" id="seLb">🏆 Classement de la saison</button>
      <div class="col"><button class="big" id="sePlay">Jouer</button><button id="seClose">Retour</button></div>`);
    $("seLb").onclick = () => lbModal(info.board, "Saison de la semaine", "vague", seasonCard);
    $("sePlay").onclick = () => { closeModal(); document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(info.base, { daily: info }); };
    $("seClose").onclick = closeModal;
  }
  /* ---------- événement du week-end ---------- */
  function eventCard(){
    const info = META.eventInfo(), B = LEVELS[info.base];
    if (!info.active){ modal(`<h2>Nuit des lucioles ✨</h2><p class="sub">Un événement spécial a lieu chaque week-end, du vendredi au dimanche.</p><div class="chal"><b>Prochaine nuit</b><span>Dans ${info.inDays} jour${info.inDays > 1 ? "s" : ""} (vendredi).</span></div>
      <p class="sub">Atteins la vague 20 pendant l'événement pour gagner la <b>Lanterne des lucioles</b> pour Léo et 50 galets.</p><div class="col"><button id="evClose">Retour</button></div>`); $("evClose").onclick = closeModal; return; }
    if (!D.done[0]){ toast("Termine d'abord le premier niveau"); return; }
    modal(`<div class="lch"><small>Ce week-end seulement</small><h2>Nuit des lucioles ✨</h2></div>
      <p class="sub">${EVENT_RULE.d} Terrain : <b>${B.n}</b>.</p>
      <div class="chal"><b>Objectif</b><span>Atteins la vague 20 : Lanterne des lucioles pour Léo et +50 ${ICON.pebble}${D.stats.eventTop ? " (déjà gagnée ✓)" : ""}</span></div>
      <div class="info"><span>${info.played ? `Ton record ce week-end : vague ${info.best}` : "Pas encore joué · +15 " + ICON.pebble}</span></div>
      <button class="lbbtn" id="evLb">🏆 Classement de l'événement</button>
      <div class="col"><button class="big" id="evPlay">Jouer</button><button id="evClose">Retour</button></div>`);
    $("evLb").onclick = () => lbModal(info.board, "Nuit des lucioles", "vague", eventCard);
    $("evPlay").onclick = () => { closeModal(); document.querySelectorAll(".screen").forEach(s => s.classList.remove("on")); GAME.start(info.base, { daily: info }); };
    $("evClose").onclick = closeModal;
  }
  $("hSeason").onclick = () => { SND.play("click"); seasonCard(); };
  $("hEvent").onclick = () => { SND.play("click"); eventCard(); };
  $("hHelp").onclick = () => { SND.play("click"); help(closeModal); };
  /* ---------- comment jouer ---------- */
  function help(back){
    const fi = t => `<img src="${RND.frogIcon(t, 60, t === "leo" ? { outfit: D.outfit } : META.look(t))}" alt="">`, bi = t => `<img src="${RND.bugIcon(t, 44)}" alt="">`;
    const sec = (title, body, ic = "") => `<section><h3>${ic}${title}</h3>${body}</section>`;
    modal(`<h2>Comment jouer</h2><div class="help">
      ${sec("Le but", `<p>Les insectes suivent le chemin jusqu'au nid. Chaque insecte qui arrive mange des <b>têtards</b>. Garde-en le plus possible : tous = 3 étoiles, la moitié = 2 étoiles.</p>`, ICON.tad)}
      ${sec("Poser des grenouilles", `<p>Glisse une grenouille depuis le bas de l'écran jusqu'à une case qui s'allume. Elle coûte de la <b>rosée</b>, que tu gagnes en mangeant des insectes. Tu as 3 secondes pour <b>annuler</b> une pose.</p>`, fi("rainette"))}
      ${sec("Les vagues", `<p>Appuie sur « Lancer la vague » quand tu es prêt. La lancer avant la fin de la précédente rapporte de la rosée en bonus. L'aperçu au-dessus montre les prochains insectes.</p>`, ICON.wave)}
      ${sec("Améliorer", `<p>Touche une grenouille : 2 améliorations classiques, puis tu choisis <b>une voie</b> (A ou B) avec 2 niveaux. Les améliorations se débloquent d'abord dans la boutique avec des <b>galets</b>.</p>`, fi("dendrobate"))}
      ${sec("Ciblage", `<p>Dans le menu d'une grenouille : <b>Premier</b> (le plus avancé), <b>Dernier</b>, <b>Plus fort</b>, <b>Plus proche</b> ou <b>Volants d'abord</b>. Ton choix est retenu pour ce type de grenouille.</p><p>La <b>Dendrobate</b> et la <b>Grenouille de verre</b> crachent toujours <b>au même endroit</b> du chemin : par défaut le meilleur endroit devant elles, ou celui que tu choisis dans leur menu.</p>`)}
      ${sec("Synergies", `<p>Deux grenouilles côte à côte (même en diagonale) s'entraident :</p><div class="ics">${Object.entries(SYN).map(([t, x]) => `<span>${fi(t)}${x.d.split(" : ")[1]}</span>`).join("")}</div>`)}
      ${sec(`Léo, le héros`, `<p>Dès le niveau 2. Gratuit, un seul par niveau. Il gagne de l'expérience en mangeant des insectes et monte jusqu'au niveau 10. Touche-le puis « Sauter ailleurs » pour le déplacer.</p>`, fi("leo"))}
      ${sec("Pouvoirs", `<p>Dès le niveau 3, en bas à droite, ils se rechargent tout seuls :</p><div class="ics">${POWER_ORDER.map(k => `<span>${POWERS[k].ic} <b>${POWERS[k].n}</b> : ${POWERS[k].d.toLowerCase()}</span>`).join("")}</div>`)}
      ${sec("Le terrain change", `<p>Sur beaucoup de niveaux, le terrain évolue en cours de partie. Tu es prévenu <b>2 vagues avant</b> : les cases concernées clignotent en rouge.</p><div class="ics">${Object.values(TERRAIN).map(t => `<span><b>${t.n}</b></span>`).join("")}</div>`)}
      ${sec("Insectes spéciaux", `<div class="ics"><span>${bi("mouche")}<b>Volants</b> : seules certaines grenouilles les touchent</span><span>${bi("scarabee")}<b>Blindés</b> : les petits coups font peu d'effet</span><span>${bi("phasme")}<b>Camouflés</b> : il faut une Rainette « Yeux rouges »</span><span>${bi("courtiliere")}<b>Souterrains</b> : il faut un Pélobate</span><span>${bi("coccinelle")}<b>Soigneurs</b>, ${bi("araignee")}<b>tisseuses</b>, ${bi("porteuse")}<b>porteuses</b>…</span></div>`)}
      ${sec("Météo", `<p>Parfois : averse (insectes au sol ralentis), nuit (portée réduite), vent (volants ralentis), lucioles (plus de rosée), héron (il mange une rangée d'insectes).</p>`)}
      ${sec("Modes de jeu", `<p><b>Difficile</b> (+60 % de vie), <b>Défi du marais</b> (contraintes au choix, plus de galets), <b>sans fin</b> après une victoire, <b>niveau du jour</b>, <b>saison</b> de la semaine, <b>Nuit des lucioles</b> le week-end. Après 2 défaites, un <b>mode détendu</b> est proposé.</p>`)}
      ${sec("Progresser", `<p>Les <b>galets</b> débloquent grenouilles, améliorations et bonus. Toutes les 3 étoiles, un <b>point de talent</b>. Les exploits débloquent des <b>tenues pour Léo</b> (Profil).</p>`, ICON.pebble)}
      </div><div class="col"><button id="hlBack">Retour</button></div>`);
    $("hlBack").onclick = back;
  }
  // premier « Jouer » : la cinématique d'introduction, puis la carte des mondes
  $("hPlay").onclick = () => { SND.play("click"); if (!D.story.prologue && !D.introSeen){ D.story.prologue = 1; META.save(); say(STORY.prologue, () => show("map")); } else show("map"); };
  $("hChest").onclick = () => { SND.play("click"); chestModal(); };
  /* ---------- album ---------- */
  const ALBUM_ORDER = ["fourmi", "mouche", "scarabee", "moustique", "chenille", "papillon", "porteuse", "phasme", "araignee", "coccinelle", "courtiliere", "soldat", "grosScarabee", "guepe", "mante", "bousier", "frelon", "reine"];
  function renderAlbum(){
    const n = ALBUM_ORDER.filter(t => D.album[t]).length;
    $("albumBody").innerHTML = `<p class="note">${n} / ${ALBUM_ORDER.length} insectes découverts. Mange un insecte pour la première fois pour remplir sa page.</p><div class="album">` +
      ALBUM_ORDER.map(t => { const B = BUGS[t], got = D.album[t];
        return `<div class="acard${got ? "" : " lock"}${B.boss ? " boss" : B.mini ? " mini" : ""}"><img src="${RND.bugIcon(t, 96)}" alt=""><b>${got ? B.n : "???"}</b><p>${got ? ALBUM[t] : "Pas encore rencontré."}</p>${got ? `<small>${B.d} · ${got.toLocaleString("fr-FR")} mangé${got > 1 ? "s" : ""}</small>` : ""}</div>`; }).join("") + `</div>`;
  }

  /* ---------- boutique ---------- */
  function renderShop(){
    document.querySelectorAll("#shopTabs button").forEach(b => b.classList.toggle("on", b.dataset.t === shopTab));
    const body = $("shopBody"); let h = "";
    if (shopTab === "frogs"){
      h = FROG_ORDER.map(t => { const F = FROGS[t], own = META.owned(t), tg = [F.tg.includes("g") ? "sol" : "", F.tg.includes("a") ? "volants" : "", F.tg.includes("u") ? "sous terre" : ""].filter(Boolean).join(" · ") || "n'attaque pas";
        return `<div class="card"><img src="${RND.frogIcon(t, 120, META.look(t))}" alt=""><div class="ct"><b>${F.n}</b><small class="role">${F.role} · vise : ${tg}</small><p>${F.d}</p><small>Prix en jeu : ${ICON.dew}${F.cost}</small></div>
          ${own ? `<span class="owned">✓</span>` : `<button class="buy${D.gal < F.gal ? " off" : ""}" data-frog="${t}">${ICON.pebble}${F.gal}</button>`}</div>`; }).join("");
    } else if (shopTab === "ups"){
      h = FROG_ORDER.filter(t => META.owned(t)).map(t => { const F = FROGS[t];
        const cell = (step, title, d) => { const own = META.upOwned(t, step), pre = META.upPrereq(t, step), cost = META.upCost(t, step);
          return `<div class="node${own ? " own" : pre ? "" : " lock"}"><b>${title}</b><small>${d}</small>${own ? `<span class="owned">✓</span>` : `<button class="buy${!pre || D.gal < cost ? " off" : ""}" data-up="${t}.${step}">${pre ? "" : "🔒 "}${ICON.pebble}${cost}</button>`}</div>`; };
        return `<div class="tree"><div class="th"><img src="${RND.frogIcon(t, 64, META.look(t))}" alt=""><b>${F.n}</b></div>
          <div class="row">${cell("c1", "Amélioration 1", F.lv[0].d)}${cell("c2", "Amélioration 2", F.lv[1].d)}</div>
          <div class="paths"><div class="pa"><i class="pA"><img class="fpi" src="${EVOLVE.forms.icon(t, "A", 2, 88)}" alt="">${F.A.n}</i>${cell("A1", "Voie A · 1", F.A.t[0].d)}${cell("A2", "Voie A · 2", F.A.t[1].d)}</div><div class="pa"><i class="pB"><img class="fpi" src="${EVOLVE.forms.icon(t, "B", 2, 88)}" alt="">${F.B.n}</i>${cell("B1", "Voie B · 1", F.B.t[0].d)}${cell("B2", "Voie B · 2", F.B.t[1].d)}</div></div></div>`; }).join("")
        + `<p class="note">Une amélioration débloquée ici se paie ensuite en rosée pendant les niveaux.</p>`;
    } else if (shopTab === "bonus"){
      h = Object.entries(BONUSES).map(([k, B]) => { const lv = D.bonus[k], max = lv >= B.max;
        return `<div class="card"><div class="bicon">${k === "tad" ? ICON.tad : k === "dew" ? ICON.dew : k === "speed" ? "⚡" : "🍽️"}</div><div class="ct"><b>${B.n}</b><p>${B.d}</p><div class="lvbar">${Array.from({ length: B.max }, (_, q) => `<i class="${q < lv ? "on" : ""}"></i>`).join("")}</div></div>
          ${max ? `<span class="owned">MAX</span>` : `<button class="buy${D.gal < B.cost[lv] ? " off" : ""}" data-bonus="${k}">${ICON.pebble}${B.cost[lv]}</button>`}</div>`; }).join("");
    } else if (shopTab === "talents"){
      const pts = META.talentPoints(), sp = META.talentSpent(), left = pts - sp;
      h = `<p class="tpts"><b>${left}</b> point${left > 1 ? "s" : ""} de talent à placer · ${pts} gagné${pts > 1 ? "s" : ""}</p><p class="note">Tu gagnes 1 point toutes les 3 étoiles. Les talents sont permanents et marchent dans tous les niveaux. Tu peux les redistribuer gratuitement.</p><div class="tal">` +
        TALENTS.map(T => { const r = D.tal[T.id] || 0, max = r >= TALENT_MAX, ic = FROGS[T.ic] ? `<img src="${RND.frogIcon(T.ic, 68, FROGS[T.ic].hero ? {} : META.look(T.ic))}" alt="">` : `<span class="em">${T.ic}</span>`;
          return `<div class="tc"><div class="ti">${ic}<b>${T.n}</b></div><small>${T.d} par rang</small><div class="pips">${Array.from({ length: TALENT_MAX }, (_, q) => `<i class="${q < r ? "on" : ""}"></i>`).join("")}</div>${max ? `<small>✓ Maximum</small>` : `<button class="${left > 0 ? "" : "off"}" data-tal="${T.id}">+1 rang</button>`}</div>`; }).join("") +
        `</div><div class="col" style="margin-top:12px"><button id="talReset"${sp ? "" : " disabled"}>Redistribuer mes points</button></div>`;
    } else if (shopTab === "looks"){
      h = `<p class="note">Touche une grenouille pour changer son chapeau et sa couleur.</p><div class="looks">` + FROG_ORDER.filter(t => META.owned(t)).map(t => `<button class="lk${t === renderShop.lt ? " on" : ""}" data-lt="${t}"><img src="${RND.frogIcon(t, 80, META.look(t))}" alt=""></button>`).join("") + `</div>`;
      const t = renderShop.lt || "rainette", lk = META.look(t);
      h += `<div class="preview"><img src="${RND.frogIcon(t, 160, lk)}" alt=""><b>${FROGS[t].n}</b></div><h3>Chapeaux</h3><div class="opts">` + HATS.map(x => { const own = D.hats[x.id], on = (lk.hat || "none") === x.id;
        return `<button class="opt${on ? " on" : ""}" data-hat="${x.id}"><span>${x.n}</span>${own ? (on ? "✓" : "Mettre") : `${ICON.pebble}${x.cost}`}</button>`; }).join("") + `</div><h3>Couleurs</h3><div class="opts">` +
        SKINS.map(x => { const own = D.skins[x.id], on = (lk.skin || "base") === x.id; return `<button class="opt${on ? " on" : ""}" data-skin="${x.id}"><span>${x.n}</span>${own ? (on ? "✓" : "Mettre") : `${ICON.pebble}${x.cost}`}</button>`; }).join("") + `</div>`;
    } else if (shopTab === "packs"){
      h = `<p class="note">Version web de test : aucun paiement réel. Dans l'application, ces boutons ouvriront le vrai achat.</p>` +
        [[500, "Petit sac de galets", "0,99 €"], [1500, "Seau de galets", "2,99 €"], [5000, "Coffre de galets", "7,99 €"]].map(([n, t, p]) => `<div class="card"><div class="bicon">${ICON.pebble}</div><div class="ct"><b>${t}</b><p>${fmt(n)} galets</p></div><button class="buy" data-pack="${n}">${p}<small>(test)</small></button></div>`).join("") +
        `<div class="card"><div class="bicon">⏩</div><div class="ct"><b>Vitesse ×3</b><p>Ajoute la vitesse ×3 en plus du ×2 pendant les niveaux.</p></div>${D.speed3 ? `<span class="owned">✓</span>` : `<button class="buy" data-speed3="1">1,99 €<small>(test)</small></button>`}</div>` +
        `<div class="card"><div class="bicon">▶</div><div class="ct"><b>Galets gratuits</b><p>Regarde une pub pour gagner 20 galets.</p></div><button class="buy" data-adgal="1">Pub (test)</button></div>`;
    }
    body.innerHTML = h;
    body.querySelectorAll("[data-frog]").forEach(b => b.onclick = () => { if (META.buyFrog(b.dataset.frog)){ SND.play("coin"); toast(FROGS[b.dataset.frog].n + " débloquée !"); } else toast("Pas assez de galets"); renderShop(); refreshTop(); });
    body.querySelectorAll("[data-up]").forEach(b => b.onclick = () => { const [t, s] = b.dataset.up.split("."); if (!META.upPrereq(t, s)){ toast("Débloque d'abord l'amélioration précédente"); return; } if (META.buyUp(t, s)){ SND.play("upgrade"); } else toast("Pas assez de galets"); renderShop(); refreshTop(); });
    body.querySelectorAll("[data-bonus]").forEach(b => b.onclick = () => { if (META.buyBonus(b.dataset.bonus)) SND.play("upgrade"); else toast("Pas assez de galets"); renderShop(); refreshTop(); });
    body.querySelectorAll("[data-tal]").forEach(b => b.onclick = () => { if (META.buyTalent(b.dataset.tal)) SND.play("upgrade"); else toast(META.talentPoints() > META.talentSpent() ? "Ce talent est au maximum" : "Plus de points : gagne des étoiles !"); renderShop(); });
    if ($("talReset")) $("talReset").onclick = () => { META.resetTalents(); SND.play("click"); toast("Points rendus"); renderShop(); };
    body.querySelectorAll("[data-lt]").forEach(b => b.onclick = () => { renderShop.lt = b.dataset.lt; renderShop(); });
    body.querySelectorAll("[data-hat]").forEach(b => b.onclick = () => { const id = b.dataset.hat, t = renderShop.lt || "rainette"; if (!D.hats[id] && !META.buyHat(id)){ toast("Pas assez de galets"); return; } META.equip(t, "hat", id); SND.play("click"); renderShop(); refreshTop(); });
    body.querySelectorAll("[data-skin]").forEach(b => b.onclick = () => { const id = b.dataset.skin, t = renderShop.lt || "rainette"; if (!D.skins[id] && !META.buySkin(id)){ toast("Pas assez de galets"); return; } META.equip(t, "skin", id); SND.play("click"); renderShop(); refreshTop(); });
    body.querySelectorAll("[data-pack]").forEach(b => b.onclick = () => { D.gal += +b.dataset.pack; META.save(); SND.play("coin"); toast(`+${fmt(+b.dataset.pack)} galets (test)`); refreshTop(); });
    body.querySelectorAll("[data-speed3]").forEach(b => b.onclick = () => { D.speed3 = true; META.save(); toast("Vitesse ×3 ajoutée (test)"); renderShop(); });
    body.querySelectorAll("[data-adgal]").forEach(b => b.onclick = () => fakeAd(() => { D.gal += 20; META.save(); toast("+20 galets"); refreshTop(); }));
  }
  document.querySelectorAll("#shopTabs button").forEach(b => b.onclick = () => { shopTab = b.dataset.t; SND.play("click"); renderShop(); });

  /* ---------- défis et succès ---------- */
  function renderQuests(){
    document.querySelectorAll("#questTabs button").forEach(b => b.classList.toggle("on", b.dataset.t === questTab));
    const body = $("questBody"); let h = "";
    const row = (it, kind) => `<div class="quest${it.got ? " got" : it.done ? " done" : ""}"><div class="qt"><b>${it.text || it.n}</b>${it.d && kind === "ach" ? `<small>${it.d}</small>` : ""}<div class="qbar"><i style="width:${Math.round(it.v / (it.n || it.goal) * 100)}%"></i></div><small>${fmt(it.v)} / ${fmt(it.n || it.goal)}</small></div>
      ${it.got ? `<span class="owned">✓</span>` : `<button class="buy${it.done ? "" : " off"}" data-claim="${kind}:${it.id}">${ICON.pebble}${it.gal}</button>`}</div>`;
    if (questTab === "daily") h = `<p class="note">Nouveaux défis chaque jour.</p>` + META.periodList("daily").map(it => row(it, "daily")).join("");
    if (questTab === "weekly") h = `<p class="note">Nouveaux défis chaque lundi.</p>` + META.periodList("weekly").map(it => row(it, "weekly")).join("");
    if (questTab === "ach") h = META.achList().map(it => row(it, "ach")).join("");
    if (questTab === "levels") h = `<p class="note">Chaque niveau a son défi (+25 galets la première fois).</p>` + LEVELS.map((L, i) => `<div class="quest${D.lch[i] ? " got" : ""}"><div class="qt"><b>${WORLDS[L.w].n.replace(/^L[ae]s? /, "")} ${L.k + 1} · ${L.n}</b><small>${META.challengeText(L.ch)}</small></div><span class="owned">${D.lch[i] ? "✓" : META.levelOpen(i) && META.worldOpen(L.w) ? "" : ICON.lock}</span></div>`).join("");
    body.innerHTML = h;
    body.querySelectorAll("[data-claim]").forEach(b => b.onclick = () => { const [k, id] = b.dataset.claim.split(":"); const g = k === "ach" ? META.claimAch(id) : META.claimPeriod(k, id); if (g){ SND.play("coin"); toast(`+${g} galets !`); } renderQuests(); refreshTop(); });
  }
  document.querySelectorAll("#questTabs button").forEach(b => b.onclick = () => { questTab = b.dataset.t; SND.play("click"); renderQuests(); });

  /* ---------- profil ---------- */
  function renderProfile(){
    const st = D.stats, mins = Math.round(st.playTime / 60);
    $("profBody").innerHTML = `<div class="prof"><img src="${RND.frogIcon(D.profile.av, 160, META.look(D.profile.av))}" alt=""><input id="pName" maxlength="16" value="${D.profile.name.replace(/"/g, "")}" aria-label="Nom du héros"></div>
      <h3>Avatar</h3><div class="looks">${FROG_ORDER.filter(t => META.owned(t)).map(t => `<button class="lk${t === D.profile.av ? " on" : ""}" data-av="${t}"><img src="${RND.frogIcon(t, 72, META.look(t))}" alt=""></button>`).join("")}</div>
      <h3>Tenues de Léo</h3><div class="outfits">${LEO_OUTFITS.map(o => { const ok = META.outfitOk(o); return `<button class="${D.outfit === o.id ? "on" : ""}${ok ? "" : " lock"}" data-out="${o.id}"><img src="${RND.frogIcon("leo", 96, { outfit: o.id })}" alt="">${ok ? "" : "🔒 "}${o.n}${ok ? "" : `<small>${o.d}</small>`}</button>`; }).join("")}</div>
      <h3>Statistiques</h3><div class="stats">
      ${[["Insectes mangés", st.kills], ["Volants mangés", st.flyKills], ["Chefs et mini-chefs", st.bossKills], ["Étoiles", META.totalStars() + " / 120"], ["Niveaux gagnés", st.wins], ["Meilleure vague sans fin", st.bestWave || "—"], ["Grenouilles posées", st.built], ["Améliorations", st.upgrades], ["Rosée ramassée", st.dewTotal], ["Temps de jeu", mins + " min"]].map(([a, b]) => `<div><small>${a}</small><b>${typeof b === "number" ? fmt(b) : b}</b></div>`).join("")}</div>`;
    $("pName").onchange = e => { D.profile.name = e.target.value.trim().replace(/\s+/g, " ") || "Léo"; META.save(); const er = LB.nameErr(D.profile.name); toast(er ? `Nom enregistré. Pour le classement : ${er}` : "Nom enregistré"); };
    document.querySelectorAll("[data-av]").forEach(b => b.onclick = () => { D.profile.av = b.dataset.av; META.save(); renderProfile(); });
    document.querySelectorAll("[data-out]").forEach(b => b.onclick = () => { const o = LEO_OUTFITS.find(x => x.id === b.dataset.out); if (!META.outfitOk(o)){ toast(`🔒 ${o.d}`); return; } D.outfit = o.id; META.save(); SND.play("click"); renderProfile(); });
  }
  /* ---------- code de sauvegarde ---------- */
  async function saveCodeModal(){
    const code = await META.exportCode();
    modal(`<h2>Code de sauvegarde</h2><p class="sub">Ta partie tient dans ce code. Garde-le (dans tes notes, par message…) pour la récupérer sur un autre téléphone ou après avoir effacé le navigateur.</p>
      <textarea class="savecode" id="scOut" readonly>${code}</textarea><div class="col"><button class="big" id="scCopy">Copier le code</button></div>
      <h3 style="margin-top:16px">Charger une partie</h3><textarea class="savecode" id="scIn" placeholder="Colle ici un code qui commence par CROA"></textarea>
      <div class="col"><button id="scLoad">Charger ce code</button><button id="scClose">Fermer</button></div>`);
    $("scOut").onclick = e => e.target.select();
    $("scCopy").onclick = async () => { try{ await navigator.clipboard.writeText(code); toast("Code copié !"); }catch(e){ $("scOut").select(); document.execCommand && document.execCommand("copy"); toast("Code sélectionné : copie-le"); } };
    $("scClose").onclick = () => { closeModal(); };
    $("scLoad").onclick = () => { const v = $("scIn").value.trim(); if (!v){ toast("Colle d'abord un code"); return; }
      confirmBox("Remplacer ta partie ?", "La partie de ce téléphone sera remplacée par celle du code. Pense à copier ton code actuel avant si tu veux le garder.", "Charger la partie", async () => {
        try{ await META.importCode(v); toast("Partie chargée !"); setTimeout(() => location.reload(), 600); }catch(e){ toast("Ce code n'a pas pu être lu : vérifie qu'il est complet"); } }); };
  }
  /* ---------- paramètres ---------- */
  function renderSettings(){
    $("setBody").innerHTML = `<div class="opts col">
      <label class="tg"><span>Sons</span><input type="checkbox" id="sSnd" ${D.set.sound ? "checked" : ""}><i></i></label>
      <label class="tg"><span>Musique</span><input type="checkbox" id="sMus" ${D.set.music ? "checked" : ""}><i></i></label>
      <label class="tg"><span>Vibrations</span><input type="checkbox" id="sVib" ${D.set.vib ? "checked" : ""}><i></i></label>
      <label class="tg"><span>Vague automatique (la suivante part toute seule)</span><input type="checkbox" id="sAuto" ${D.set.autoWave ? "checked" : ""}><i></i></label>
      <label class="tg"><span>Texte agrandi</span><input type="checkbox" id="sText" ${D.set.text === "big" ? "checked" : ""}><i></i></label>
      <label class="tg"><span>Mode daltonien (couleurs des barres de vie)</span><input type="checkbox" id="sCb" ${D.set.cb ? "checked" : ""}><i></i></label>
      <label class="tg"><span>Graphismes allégés (vieux téléphones)</span><input type="checkbox" id="sLite" ${D.set.lite ? "checked" : ""}><i></i></label>
      <label class="tg sel"><span>Langue</span><select id="sLang">${Object.entries(LANGS).map(([k, n]) => `<option value="${k}"${(D.set.lang || "fr") === k ? " selected" : ""}>${n}</option>`).join("")}</select></label></div>
      <h3>Revoir</h3><div class="col"><button id="sHelp">Comment jouer</button><button id="sIntro">Revoir le prologue</button><button id="sTut">Rejouer le tutoriel au niveau 1</button><button id="sStory">Revoir les dialogues de l'histoire</button></div>
      ${DEV_TOOLS ? `<h3>Outils de test</h3><div class="col"><button id="dvSand">🧪 Bac à sable (rosée illimitée)</button><button id="dvLevels">Débloquer tous les niveaux et mondes</button><button id="dvFrogs">Débloquer toutes les grenouilles et améliorations</button><button id="dvGal">+1 000 galets</button><button id="dvStars">3 étoiles partout (points de talent)</button><button id="dvEvent">${D.devEvent ? "✓ " : ""}Nuit des lucioles disponible même en semaine</button></div>` : ""}
      <h3>Partie</h3><div class="col"><button id="sCode">📋 Code de sauvegarde (changer de téléphone)</button><button class="danger" id="sReset">Recommencer la partie à zéro</button></div><p class="note">Croâ Défense · version web de test</p>`;
    $("sLang").onchange = e => { D.set.lang = e.target.value; META.save(); location.reload(); };
    $("sAuto").onchange = e => { D.set.autoWave = e.target.checked; META.save(); };
    $("sText").onchange = e => { D.set.text = e.target.checked ? "big" : "normal"; META.save(); applyAccess(); };
    $("sCb").onchange = e => { D.set.cb = e.target.checked; META.save(); applyAccess(); };
    $("sSnd").onchange = e => { D.set.sound = e.target.checked; SND.set("sound", D.set.sound); META.save(); };
    $("sMus").onchange = e => { D.set.music = e.target.checked; SND.set("music", D.set.music); META.save(); };
    $("sVib").onchange = e => { D.set.vib = e.target.checked; META.save(); };
    $("sLite").onchange = e => { D.set.lite = e.target.checked; META.save(); toast(D.set.lite ? "Graphismes allégés : moins d'effets, image un peu moins fine" : "Graphismes complets"); };
    $("sIntro").onclick = () => say(STORY.prologue);
    $("sHelp").onclick = () => help(closeModal);
    $("sTut").onclick = () => { D.tut = 0; delete D.story.w0_intro; META.save(); toast("Le tutoriel reviendra au niveau 1"); };
    $("sStory").onclick = () => { D.story = {}; META.save(); toast("Les dialogues réapparaîtront"); };
    if (DEV_TOOLS){
      $("dvSand").onclick = () => sandboxPicker(() => show("settings"));
      $("dvLevels").onclick = () => { for (let i = 0; i < LEVELS.length; i++) D.done[i] = 1; D.tut = 1; META.save(); toast("Les 40 niveaux et les 4 mondes sont débloqués"); };
      $("dvFrogs").onclick = () => { FROG_ORDER.forEach(t => { D.frogs[t] = 1; ["c1", "c2", "A1", "A2", "B1", "B2"].forEach(st => D.ups[t + "." + st] = 1); }); META.save(); toast("Toutes les grenouilles et améliorations débloquées"); };
      $("dvGal").onclick = () => { D.gal += 1000; META.save(); refreshTop(); toast("+1 000 galets"); };
      $("dvStars").onclick = () => { for (let i = 0; i < LEVELS.length; i++){ D.done[i] = 1; D.stars[i] = 3; } META.save(); toast(`3 étoiles partout : ${META.talentPoints()} points de talent`); };
      $("dvEvent").onclick = () => { D.devEvent = !D.devEvent; META.save(); renderSettings(); toast(D.devEvent ? "Nuit des lucioles ouverte tous les jours" : "Nuit des lucioles : week-end seulement"); };
    }
    $("sCode").onclick = () => saveCodeModal();
    $("sReset").onclick = () => confirmBox("Tout recommencer ?", "Galets, étoiles, grenouilles et améliorations seront effacés. Impossible de revenir en arrière.", "Tout effacer", () => { META.reset(); location.reload(); });
  }

  /* ---------- démarrage ---------- */
  // taille de l'interface : plus grande sur tablette, et au choix « texte agrandi » ; mode daltonien
  function applyAccess(){ const tab = Math.min(innerWidth, innerHeight) >= 600, gz = tab ? 1.35 : 1, uz = gz * (D.set.text === "big" ? 1.18 : 1);
    document.documentElement.style.setProperty("--gz", gz); document.documentElement.style.setProperty("--uz", uz); window.CB_MODE = !!D.set.cb; document.body.classList.toggle("cb", !!D.set.cb); }
  addEventListener("resize", () => { if (D) applyAccess(); });
  function init(){
    document.querySelectorAll(".pill").forEach(p => p.innerHTML = `<span class="galN">0</span>${ICON.pebble}`);
    D = META.load(); applyAccess(); SND.set("sound", D.set.sound); SND.set("music", D.set.music); mapWorld = null;
    document.addEventListener("pointerdown", () => SND.ctx(), { once: true });
    show("home");
    const rp = GAME.pendingResume();
    if (rp) setTimeout(() => { if (busy()) return; modal(`<h2>Reprendre la partie ?</h2><p class="sub">Tu jouais <b>${rp.name}</b>${rp.mode === "hard" ? " (difficile)" : ""} : tu reprends au début de la vague ${rp.S.wave + 1}, avec tes grenouilles.</p>
      <div class="col"><button class="big" id="rpGo">Reprendre</button><button id="rpNo">Abandonner cette partie</button></div>`);
      $("rpGo").onclick = () => { closeModal(); cancelAnimationFrame(homeRaf); GAME.resume(); };
      $("rpNo").onclick = () => { closeModal(); GAME.clearResume(); }; }, 500);
    setTimeout(() => META.checkSeason().then(won => { if (won){ toast("🏆 Top 10 de la saison ! Lauriers de saison débloqués pour Léo (Profil)"); } }).catch(() => {}), 1500);
  }
  return { init, show, toast, modal, closeModal, busy, say, fakeAd, refreshTop, confirmBox, lbModal, dailyCard, ghostModal, help };
})();
window.addEventListener("load", () => UI.init());
