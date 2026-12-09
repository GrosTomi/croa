/* ============ Croâ Défense : sauvegarde, galets, défis, succès ============ */
"use strict";
const SAVE_KEY = "croa-defense-v1";
const META = (() => {
  const blank = () => ({ v: 1, gal: 0, frogs: { rainette: 1, verre: 1, dendrobate: 1, volante: 1 }, ups: { "rainette.c1": 1, "rainette.c2": 1 },   // la Rainette arrive avec ses 2 améliorations classiques bonus: { tad: 0, dew: 0, speed: 0, loot: 0 },
    hats: { none: 1 }, skins: { base: 1 }, equip: {}, stars: {}, best: {}, done: {}, lch: {},
    stats: { kills: 0, flyKills: 0, armorKills: 0, bossKills: 0, wins: 0, waves: 0, endlessWaves: 0, built: 0, upgrades: 0, starsWon: 0, dewTotal: 0, perfects: 0, bestWave: 0, maxTier: 0, playTime: 0, hardWins: 0, dailyPlays: 0, bestStreak: 0, eventsSeen: 0 },
    ach: {}, daily: null, weekly: null, profile: { name: "Léo", av: "rainette" }, set: { sound: true, music: true, vib: true, lang: typeof LANG !== "undefined" ? LANG : "fr", speed: 1, lite: false },
    story: {}, tut: 0, speed3: false, introSeen: 0, album: {}, hardDone: {}, chest: { last: null, streak: 0 }, dailyBest: {}, tal: {}, heat: {}, modes: {}, loss: {}, relaxed: {}, seasonBest: {}, seasonChecked: {}, eventBest: {}, outfit: "scarf" });
  let D = blank();
  function load(){ try{ const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); if (s && s.v === 1){ const b = blank(); D = { ...b, ...s, stats: { ...b.stats, ...s.stats }, bonus: { ...b.bonus, ...s.bonus }, set: { ...b.set, ...s.set }, profile: { ...b.profile, ...s.profile } }; } }catch(e){} refreshPeriods(); return D; }
  let saving = true;
  function save(){ if (!saving) return; try{ localStorage.setItem(SAVE_KEY, JSON.stringify(D)); }catch(e){} }
  function reset(){ saving = false; try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
  const data = () => D;
  // code de sauvegarde : la partie compressée, à copier sur un autre téléphone
  const b64u = bytes => { let s = ""; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64u = s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), ch => ch.charCodeAt(0)); };
  const pipe = async (bytes, Stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Stream("deflate-raw"))).arrayBuffer());
  async function exportCode(){ save(); const raw = new TextEncoder().encode(JSON.stringify(D));
    if (typeof CompressionStream !== "undefined"){ try{ return "CROA1-" + b64u(await pipe(raw, CompressionStream)); }catch(e){} } return "CROA0-" + b64u(raw); }
  async function importCode(code){
    const m = String(code).replace(/\s+/g, "").match(/^CROA([01])-([A-Za-z0-9_-]+)$/); if (!m) throw new Error("format");
    let bytes = unb64u(m[2]); if (m[1] === "1") bytes = await pipe(bytes, DecompressionStream);
    const s = JSON.parse(new TextDecoder().decode(bytes)); if (!s || s.v !== 1 || typeof s.gal !== "number" || !s.frogs) throw new Error("contenu");
    localStorage.setItem(SAVE_KEY, JSON.stringify(s)); saving = false; return s; }

  /* ---- progression ---- */
  const levelOpen = i => i === 0 || !!D.done[i - 1];
  const worldOpen = w => w === 0 || !!D.done[w * 10 - 1];
  const totalStars = () => Object.values(D.stars).reduce((a, b) => a + b, 0);
  const STARTERS = ["rainette", "verre", "dendrobate", "volante"];   // disponibles dès le niveau 1
  const owned = t => !!D.frogs[t] || STARTERS.includes(t);
  const upOwned = (t, step) => !!D.ups[t + "." + step];
  function buyFrog(t){ const c = FROGS[t].gal; if (owned(t) || D.gal < c) return false; D.gal -= c; D.frogs[t] = 1; save(); return true; }
  function upCost(t, step){ return GAL_UP[step[0] === "c" ? step : step[1] === "1" ? "t1" : "t2"]; }
  function upPrereq(t, step){ if (step === "c1") return owned(t); if (step === "c2") return upOwned(t, "c1"); if (step[1] === "1") return upOwned(t, "c2"); return upOwned(t, step[0] + "1"); }
  function buyUp(t, step){ const c = upCost(t, step); if (upOwned(t, step) || !upPrereq(t, step) || D.gal < c) return false; D.gal -= c; D.ups[t + "." + step] = 1; save(); return true; }
  function buyBonus(k){ const B = BONUSES[k], lv = D.bonus[k]; if (lv >= B.max || D.gal < B.cost[lv]) return false; D.gal -= B.cost[lv]; D.bonus[k]++; save(); return true; }
  function buyHat(id){ const h = HATS.find(x => x.id === id); if (D.hats[id] || D.gal < h.cost) return false; D.gal -= h.cost; D.hats[id] = 1; save(); return true; }
  function buySkin(id){ const h = SKINS.find(x => x.id === id); if (D.skins[id] || D.gal < h.cost) return false; D.gal -= h.cost; D.skins[id] = 1; save(); return true; }
  function equip(t, k, v){ D.equip[t] = { ...(D.equip[t] || {}), [k]: v }; save(); }
  const look = t => D.equip[t] || {};

  /* ---- talents ---- */
  const talentPoints = () => Math.floor(totalStars() / 3);
  const talentSpent = () => Object.values(D.tal).reduce((a, b) => a + b, 0);
  function buyTalent(id){ if ((D.tal[id] || 0) >= TALENT_MAX || talentSpent() >= talentPoints()) return false; D.tal[id] = (D.tal[id] || 0) + 1; save(); return true; }
  function resetTalents(){ D.tal = {}; save(); }

  /* ---- Défi du marais ---- */
  const heatOf = mods => mods.reduce((a, id) => a + (MODS.find(m => m.id === id) || { heat: 0 }).heat, 0);
  function chalOpts(mods){ const o = {}, has = id => mods.includes(id);
    if (has("fast")) o.spMul = 1.25; if (has("tough")) o.hpMul = 1.5; if (has("armor")) o.armorAdd = 2; if (has("poor")){ o.dewMul = .6; o.lootMul = .75; }
    if (has("fragile")) o.tad = 10; if (has("fog")) o.rangeMul = .85; if (has("noPath")) o.noPath = true; if (has("noRain")) o.ban = ["rainette"];
    if (has("noPow")) o.noPow = true; if (has("noHero")) o.noHero = true; return o; }
  function trackHero(S){ const h = S.hero; if (!h) return; D.stats.heroMax = Math.max(D.stats.heroMax || 0, h.hl); D.stats.heroKills = (D.stats.heroKills || 0) + h.kills; }
  function finishChal(i, S, won, mods){
    trackHero(S);
    const heat = heatOf(mods), prev = D.heat[i] || 0, r = { stars: won ? ENG.starsOf(S) : 0, gal: 0, lines: [], album: addAlbum(S.stats.byType), heat, record: false };
    const st = S.stats; addStats({ kills: st.kills, flyKills: st.fly, armorKills: st.armor, bossKills: st.boss, built: st.built, upgrades: st.upgrades, dewTotal: st.dewGot, waves: Math.min(S.cleared, S.waves) });
    if (won){ D.stats.wins++; D.stats.chalWins = (D.stats.chalWins || 0) + 1; r.gal += 5; r.lines.push(["Victoire", 5]);
      if (heat > prev){ const g = 10 * (heat - prev); r.gal += g; r.lines.push([`Nouveau record de défi : ${heat} 🔥`, g]); D.heat[i] = heat; r.record = true; }
      D.stats.maxHeat = Math.max(D.stats.maxHeat || 0, heat); }
    D.gal += r.gal; save(); return r;
  }

  /* ---- fin de niveau ----  retourne le détail des galets gagnés */
  function finishLevel(i, S, won, hard){
    const L = LEVELS[i], r = { stars: 0, newStars: 0, first: false, gal: 0, lines: [], challenge: false, album: addAlbum(S.stats.byType) };
    D.stats.eventsSeen += S.stats.events || 0;
    const st = S.stats; addStats({ kills: st.kills, flyKills: st.fly, armorKills: st.armor, bossKills: st.boss, built: st.built, upgrades: st.upgrades, dewTotal: st.dewGot, waves: Math.min(S.cleared, L.waves), endlessWaves: Math.max(0, S.cleared - L.waves) });
    D.stats.maxTier = Math.max(D.stats.maxTier, st.maxTier >= 2 ? 1 : 0);
    if (!hard && !S.opt.relaxed) D.loss[i] = won ? 0 : (D.loss[i] || 0) + 1;
    if (won && S.opt.relaxed) D.relaxed[i] = 1;
    trackHero(S);
    if (won && hard){ r.stars = ENG.starsOf(S); D.stats.wins++; if (!D.hardDone[i]){ D.hardDone[i] = 1; D.stats.hardWins++; r.gal += 40; r.lines.push(["Victoire en difficile", 40]); r.hardFirst = true; } else { r.gal += 8; r.lines.push(["Victoire en difficile", 8]); } }
    else if (won){
      const stars = ENG.starsOf(S); r.stars = stars; const prev = D.stars[i] || 0;
      if (stars > prev){ r.newStars = stars - prev; D.stars[i] = stars; r.gal += 15 * r.newStars; r.lines.push([`${r.newStars} nouvelle${r.newStars > 1 ? "s" : ""} étoile${r.newStars > 1 ? "s" : ""}`, 15 * r.newStars]); D.stats.starsWon += r.newStars; }
      if (!D.done[i]){ D.done[i] = 1; r.first = true; const b = L.boss ? 80 : 30; r.gal += b; r.lines.push(["Premier passage", b]); }
      else { r.gal += 5; r.lines.push(["Victoire", 5]); }
      D.stats.wins++; if (stars === 3) D.stats.perfects++;
      if (!D.lch[i] && checkChallenge(L.ch, S)){ D.lch[i] = 1; r.challenge = true; r.gal += 25; r.lines.push(["Défi du niveau réussi", 25]); }
    }
    if (S.endless && S.cleared > L.waves){ const n = S.cleared - L.waves, g = n * (L.boss ? 2 : 1); r.gal += g; r.lines.push([`Mode sans fin : ${n} vague${n > 1 ? "s" : ""}`, g]);
      D.best[i] = Math.max(D.best[i] || 0, S.cleared); D.stats.bestWave = Math.max(D.stats.bestWave, S.cleared); }
    D.gal += r.gal; save(); return r;
  }
  /* album : insectes mangés pour la première fois */
  function addAlbum(by){ const fresh = []; for (const t in by || {}){ if (!D.album[t]) fresh.push(t); D.album[t] = (D.album[t] || 0) + by[t]; } D.stats.albumCount = Object.keys(D.album).length; save(); return fresh; }
  /* coffre quotidien */
  function chestState(){ const today = dayKey(), y = new Date(); y.setDate(y.getDate() - 1); const yk = dayKey(y), c = D.chest;
    const avail = c.last !== today, streak = avail ? (c.last === yk ? c.streak % 7 + 1 : 1) : c.streak; return { avail, day: streak, streak: c.streak }; }
  function claimChest(){ const st = chestState(); if (!st.avail) return 0; const g = CHEST[st.day - 1]; D.chest = { last: dayKey(), streak: st.day }; D.gal += g;
    D.stats.bestStreak = Math.max(D.stats.bestStreak, st.day); save(); return g; }
  /* niveau du jour */
  function dailyInfo(){ const key = dayKey(); let s = 0; for (const ch of "jour" + key) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const rnd = ENG.seeded(s || 11);
    const maxOpen = Math.max(0, ...Object.keys(D.done).map(Number)) + 1, base = Math.floor(rnd() * Math.min(40, Math.max(3, maxOpen))), rule = DAILY_RULES[Math.floor(rnd() * DAILY_RULES.length)];
    return { key, base, rule, best: D.dailyBest[key] || 0, played: D.dailyBest[key] != null }; }
  function seasonInfo(){ const key = weekKey(); let s = 0; for (const ch of "saison" + key) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const rnd = ENG.seeded(s || 13);
    return { key, board: "S" + key, kind: "season", base: Math.floor(rnd() * 20), rule: SEASON_RULE, best: D.seasonBest[key] || 0, played: D.seasonBest[key] != null }; }
  function eventInfo(d = new Date()){ const wd = d.getDay(), active = wd === 5 || wd === 6 || wd === 0 || (DEV_TOOLS && !!D.devEvent), key = weekKey(d); let s = 0; for (const ch of "luciole" + key) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const rnd = ENG.seeded(s || 17);
    const days = (5 - wd + 7) % 7; return { key, board: "E" + key, kind: "event", active, inDays: days, base: 2 + Math.floor(rnd() * 25), rule: EVENT_RULE, best: D.eventBest[key] || 0, played: D.eventBest[key] != null }; }
  function dailyLevel(info){
    const B = LEVELS[info.base], L = { ...B, n: info.kind === "season" ? "Saison" : info.kind === "event" ? "Nuit des lucioles" : "Niveau du jour", waves: 9999, scale: 1, changes: B.changes0 || B.changes, seed: B.seed + 7777, ch: null, boss: null, events: true, daily: 1 };
    const flyers = ["mouche", "moustique", "papillon", "soldat"], armored = ["scarabee", "porteuse", "coccinelle"];
    if (info.rule.k === "flyers") L.pool = flyers.map((t, i) => ({ t, from: i * 3 + 1, w: 4 - i }));
    if (info.rule.k === "armored") L.pool = [{ t: "scarabee", from: 1, w: 6 }, { t: "fourmi", from: 1, w: 3 }, { t: "coccinelle", from: 4, w: 2 }, { t: "porteuse", from: 6, w: 2 }];
    if (info.rule.k === "fast") L.spMul = 1.3;
    L.hp = Math.min(B.hp, 1) * .9; L.miniEvery = 10;
    const o = { ...engineOpts() };
    if (info.rule.k === "oneType") o.oneType = true; if (info.rule.k === "noUp") o.noUp = true; if (info.rule.k === "poor"){ o.lootMul = .5; o.dewMul = 2; }
    if (info.rule.k === "fog") o.rangeMul = .75;
    if (info.rule.k === "lucioles"){ L.permEvt = "fireflies"; L.events = false; L.dark = Math.min(L.dark || 1, .85); } if (info.rule.k === "fragile") o.tad = 10;
    return { L, opts: o };
  }
  function modeFinish(info, S){   // saison et événement
    const score = S.cleared, isS = info.kind === "season", best = isS ? D.seasonBest : D.eventBest, prev = best[info.key], first = prev == null, r = { score, gal: 0, lines: [], record: score > (prev || 0), album: addAlbum(S.stats.byType) };
    trackHero(S); addStats({ kills: S.stats.kills, flyKills: S.stats.fly, armorKills: S.stats.armor, bossKills: S.stats.boss, built: S.stats.built, upgrades: S.stats.upgrades, dewTotal: S.stats.dewGot, waves: score });
    if (first){ r.gal += 15; r.lines.push([isS ? "Première partie de la saison" : "Première nuit des lucioles", 15]); }
    const gain = Math.max(0, Math.floor(score / 3) - Math.floor((prev || 0) / 3)); if (gain){ r.gal += gain; r.lines.push([`Record : vague ${score}`, gain]); }
    if (!isS && score >= 20 && !(D.stats.eventTop >= 1)){ D.stats.eventTop = 1; r.gal += 50; r.lines.push(["Vague 20 : Lanterne des lucioles débloquée !", 50]); r.outfit = "lantern"; }
    best[info.key] = Math.max(prev || 0, score); D.gal += r.gal; save(); return r;
  }
  // récompense du top 10 de la saison précédente
  async function checkSeason(){ const d = new Date(); d.setDate(d.getDate() - 7); const pk = weekKey(d);
    if (D.seasonBest[pk] == null || D.seasonChecked[pk] || D.stats.seasonTop >= 1) return false;
    const r = await LB.top("S" + pk); if (r.err) return false; D.seasonChecked[pk] = 1;
    const won = r.me && r.me.rank && r.me.rank <= 10; if (won) D.stats.seasonTop = 1; save(); return won; }
  const outfitOk = o => !o.stat || (D.stats[o.stat] || 0) >= o.goal;
  function dailyFinish(info, S){
    trackHero(S);
    const score = S.cleared, prev = D.dailyBest[info.key], first = prev == null, r = { score, gal: 0, lines: [], record: score > (prev || 0), album: addAlbum(S.stats.byType) };
    addStats({ kills: S.stats.kills, flyKills: S.stats.fly, armorKills: S.stats.armor, bossKills: S.stats.boss, built: S.stats.built, upgrades: S.stats.upgrades, dewTotal: S.stats.dewGot, waves: score, dailyPlays: first ? 1 : 0 });
    if (first){ r.gal += 20; r.lines.push(["Premier essai du jour", 20]); }
    const gain = Math.max(0, Math.floor(score / 2) - Math.floor((prev || 0) / 2)); if (gain){ r.gal += gain; r.lines.push([`Record du jour : vague ${score}`, gain]); }
    D.dailyBest[info.key] = Math.max(prev || 0, score); D.gal += r.gal; save(); return r;
  }
  function checkChallenge(ch, S){
    if (!ch) return false; const st = S.stats, nTypes = Object.keys(st.types).length;
    switch (ch.k){
      case "noRainette": return st.rainette === 0;
      case "maxFrogs": return st.maxFrogs <= ch.n;
      case "noSell": return st.sold === 0;
      case "types": return nTypes <= ch.n;
      case "perfect": return S.tad >= S.maxTad;
      case "noUpgrade": return st.pathUps === 0;
      case "rush": return st.early >= 10;
      case "cheap": return st.spent <= ch.n;
    } return false;
  }
  const challengeText = ch => ch ? LEVEL_CHALLENGES[ch.k].d.replace("{n}", ch.n) : "";
  function addStats(o){ for (const k in o) D.stats[k] = (D.stats[k] || 0) + o[k]; D.stats.stars = totalStars(); save(); }

  /* ---- défis quotidiens / hebdomadaires ---- */
  function dayKey(d = new Date()){ return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function weekKey(d = new Date()){ const t = new Date(d); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return dayKey(t); }
  function pickN(pool, n, seedStr){ let s = 0; for (const ch of seedStr) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const rnd = ENG.seeded(s || 7), arr = pool.slice(), out = [];
    while (out.length < n && arr.length) out.push(arr.splice(Math.floor(rnd() * arr.length), 1)[0]); return out; }
  function refreshPeriods(){
    const dk = dayKey(), wk = weekKey();
    if (!D.daily || D.daily.key !== dk) D.daily = { key: dk, ids: pickN(DAILY_POOL, 3, "d" + dk).map(x => x.id), base: { ...D.stats }, got: {} };
    if (!D.weekly || D.weekly.key !== wk) D.weekly = { key: wk, ids: pickN(WEEKLY_POOL, 3, "w" + wk).map(x => x.id), base: { ...D.stats }, got: {} };
  }
  function periodList(kind){ refreshPeriods(); const P = kind === "daily" ? D.daily : D.weekly, pool = kind === "daily" ? DAILY_POOL : WEEKLY_POOL;
    return P.ids.map(id => { const q = pool.find(x => x.id === id); const v = Math.max(0, (D.stats[q.stat] || 0) - (P.base[q.stat] || 0)); return { ...q, text: q.d.replace("{n}", q.n.toLocaleString({ en: "en-GB", es: "es-ES" }[typeof LANG !== "undefined" && LANG] || "fr-FR")), v: Math.min(v, q.n), done: v >= q.n, got: !!P.got[id] }; }); }
  function claimPeriod(kind, id){ const P = kind === "daily" ? D.daily : D.weekly, it = periodList(kind).find(x => x.id === id); if (!it || !it.done || it.got) return 0; P.got[id] = 1; D.gal += it.gal; save(); return it.gal; }
  function achList(){ D.stats.stars = totalStars(); D.stats.frogsOwned = FROG_ORDER.filter(owned).length; for (let w = 0; w < 4; w++) D.stats["world" + w] = D.done[w * 10 + 9] ? 1 : 0; D.stats.albumCount = Object.keys(D.album).length;
    return ACH.map(a => ({ ...a, v: Math.min(a.goal, D.stats[a.stat] || 0), done: (D.stats[a.stat] || 0) >= a.goal, got: !!D.ach[a.id] })); }
  function claimAch(id){ const a = achList().find(x => x.id === id); if (!a || !a.done || a.got) return 0; D.ach[id] = 1; D.gal += a.gal; save(); return a.gal; }
  const pendingRewards = () => achList().filter(a => a.done && !a.got).length + (chestState().avail ? 0 : 0) + periodList("daily").filter(a => a.done && !a.got).length + periodList("weekly").filter(a => a.done && !a.got).length;

  /* ---- options pour le moteur ---- */
  // héros à partir du niveau 2, pouvoirs à partir du niveau 3
  const engineOpts = (i = 99) => ({ bonus: { ...D.bonus }, unlocked: (t, step) => upOwned(t, step), tal: { ...D.tal }, hero: i >= 1, powers: i >= 2, modes: D.modes });

  return { load, save, reset, data, exportCode, importCode, levelOpen, worldOpen, totalStars, owned, upOwned, buyFrog, upCost, upPrereq, buyUp, buyBonus, buyHat, buySkin, equip, look,
    finishLevel, challengeText, seasonInfo, eventInfo, modeFinish, checkSeason, outfitOk, talentPoints, talentSpent, buyTalent, resetTalents, heatOf, chalOpts, finishChal, addAlbum, chestState, claimChest, dailyInfo, dailyLevel, dailyFinish, periodList, claimPeriod, achList, claimAch, pendingRewards, engineOpts, addStats };
})();
