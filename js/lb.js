/* ============ Croâ Défense : classement en ligne (Supabase, même projet que Lame) ============ */
// Il faut d'abord créer la table avec supabase-croa.sql (Supabase > SQL Editor). Sans elle, le jeu marche hors ligne
// et le classement affiche simplement qu'il n'est pas disponible.
"use strict";
const LB = (() => {
  const SB_URL = "https://jvpeyliecpwjfztqmcdc.supabase.co", SB_KEY = "sb_publishable_jaOyDDFMO85kBoGgjD6F6Q_pyhXD-PQ", AUTH = "croa-lb-auth";
  const on = () => !!(SB_URL && SB_KEY) && typeof fetch === "function" && navigator.onLine !== false;
  const BAD = ["merde","pute","putain","connard","connasse","salop","salaud","encul","batard","bâtard","nique","niqu","fdp","ntm","bite","couille","chatte","nazi","hitler","negr","nègre","bougnoul","youpin","pédé","pedo","pédo","tapette","gouine","trisom","mongol","débile","abruti","enfoiré","enfoire","branle","suce","sucer","zizi","cul","fuck","shit","bitch","cunt","dick","cock","pussy","nigg","nigga","fag","whore","slut","porn","sex","rape","kkk","isis","daesh","jihad","terror","suicide","admin","moderat","staff","anthropic","apple","support"];
  const BAD_SHORT = ["pd","tg","fdp","ntm","cul","kkk","sex","ass","viol"];
  function nameErr(n){
    if (n.length < 3) return "3 caractères minimum."; if (n.length > 16) return "16 caractères maximum.";
    if (!/^[\p{L}\p{N} _\-]+$/u.test(n)) return "Lettres, chiffres, espaces, - et _ uniquement.";
    const strip = t => t.normalize("NFD").replace(/[̀-ͯ]/g, ""), flat = strip(n.toLowerCase()).replace(/[^a-z0-9]/g, "").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s");
    const words = strip(n.toLowerCase()).split(/[^a-z0-9]+/);
    if (BAD_SHORT.some(b => words.includes(b)) || BAD.some(b => !BAD_SHORT.includes(b) && flat.includes(strip(b)))) return "Ce nom n'est pas autorisé.";
    return "";
  }
  const authGet = () => { try{ return JSON.parse(localStorage.getItem(AUTH) || "null"); }catch(e){ return null; } };
  const authSet = a => { try{ localStorage.setItem(AUTH, JSON.stringify(a)); }catch(e){} };
  async function token(){
    let a = authGet(); if (a && a.at && a.exp > Date.now() / 1000 + 60) return a;
    const refresh = a && a.rt, url = refresh ? "/auth/v1/token?grant_type=refresh_token" : "/auth/v1/signup";
    let r = await fetch(SB_URL + url, { method: "POST", headers: { apikey: SB_KEY, "Content-Type": "application/json" }, body: JSON.stringify(refresh ? { refresh_token: a.rt } : {}) });
    if (!r.ok && refresh) r = await fetch(SB_URL + "/auth/v1/signup", { method: "POST", headers: { apikey: SB_KEY, "Content-Type": "application/json" }, body: "{}" });
    if (!r.ok) throw new Error("auth " + r.status);
    const j = await r.json(); a = { at: j.access_token, rt: j.refresh_token, exp: Math.floor(Date.now() / 1000) + (j.expires_in || 3600), uid: j.user && j.user.id }; authSet(a); return a;
  }
  async function req(path, opt = {}, auth = true){
    const h = { apikey: SB_KEY, "Content-Type": "application/json", ...(opt.headers || {}) };
    if (auth){ const a = await token(); h.Authorization = "Bearer " + a.at; }
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    try{ return await fetch(SB_URL + path, { ...opt, headers: h, signal: ctl.signal }); } finally { clearTimeout(tm); }
  }
  /* envoie un score (le serveur garde le meilleur) */
  async function push(board, name, score, build){
    if (!on() || nameErr(name) || !score) return false;
    try{ const a = await token(); const r = await req("/rest/v1/croa_scores?on_conflict=id,board", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ id: a.uid, board, name, score: Math.floor(score), updated_at: new Date().toISOString(), ...(build ? { build } : {}) }) });
      if (!r.ok && build) return push(board, name, score);   // colonne « build » pas encore créée : on envoie sans
      return r.ok; }catch(e){ return false; }
  }
  /* statistiques anonymes de fin de partie (pour repérer les niveaux trop durs) */
  async function track(o){
    if (!on()) return false;
    try{ const r = await req("/rest/v1/croa_events", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ ...o, v: 2 }) }); return r.ok; }catch(e){ return false; }
  }
  /* les 20 meilleurs + ma place */
  async function top(board){
    if (!on()) return { err: "Pas de connexion." };
    try{ let r = await req(`/rest/v1/croa_scores?select=id,name,score,build&board=eq.${encodeURIComponent(board)}&order=score.desc,updated_at.asc&limit=20`, {}, false);
      if (!r.ok) r = await req(`/rest/v1/croa_scores?select=id,name,score&board=eq.${encodeURIComponent(board)}&order=score.desc,updated_at.asc&limit=20`, {}, false);
      if (!r.ok) return { err: "Classement pas encore disponible." };
      const rows = await r.json(), a = authGet(); let me = null;
      if (a && a.uid){ const i = rows.findIndex(x => x.id === a.uid); if (i >= 0) me = { rank: i + 1, score: rows[i].score };
        else { const m = await req(`/rest/v1/croa_scores?select=score&board=eq.${encodeURIComponent(board)}&id=eq.${a.uid}`, {}, false); const mj = m.ok ? await m.json() : [];
          if (mj[0]){ const c = await req(`/rest/v1/croa_scores?select=id&board=eq.${encodeURIComponent(board)}&score=gt.${mj[0].score}`, { headers: { Prefer: "count=exact", Range: "0-0" } }, false);
            const cr = c.headers.get("content-range"); me = { rank: cr ? +cr.split("/")[1] + 1 : null, score: mj[0].score }; } } }
      return { rows, me, uid: a && a.uid };
    }catch(e){ return { err: "Impossible de joindre le classement." }; }
  }
  return { on, nameErr, push, top, track };
})();
