/* ============ Croâ Défense : langues (français d'origine, anglais, espagnol) ============
   Le jeu est écrit en français. En anglais ou en espagnol, chaque texte affiché (HTML, textContent,
   placeholder, title, aria-label, et le texte dessiné sur le canevas) passe par un dictionnaire
   français → langue (js/i18n-data.js). {#} = un morceau variable (nombre, nom…). */
"use strict";
const LANGS = { fr: "Français", en: "English", es: "Español" };
const LANG = (() => { try{ const s = JSON.parse(localStorage.getItem("croa-defense-v1") || "null"); if (s && s.set && s.set.lang) return s.set.lang; }catch(e){}
  const n = (navigator.language || "fr").slice(0, 2); return n === "en" || n === "es" ? n : "fr"; })();
const TR = (()=>{
  const D = I18N_DATA[LANG]; if(!D) return null;
  const esc = p => p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const norm = t => t.replace(/\s+/g," ").trim();
  const exact=new Map(), pats=[], chunk=new Map(), pre=[];
  for(const fr in D){ const tr=D[fr]; if(!tr) continue;
    if(fr.includes("{#}")){
      const parts=fr.split("{#}"), tparts=tr.split("{#}");
      pats.push({re:new RegExp("^"+parts.map(p=>esc(norm(p)===""?p:p)).join("([\\s\\S]*?)")+"$"), tr, fixed:parts.join("").length, first:norm(parts[0])});
      if(parts.length===tparts.length && !/\{\d+\}/.test(tr)) parts.forEach((p,i)=>{ const k=norm(p); if(k.length>=4 && /\p{L}/u.test(k)) chunk.set(k, norm(tparts[i])); });
    } else { const k=norm(fr); exact.set(k, tr); if(k.length>=4) pre.push(k); }
  }
  pats.sort((a,b)=>b.fixed-a.fixed); pre.sort((a,b)=>b.length-a.length);
  let cache=new Map();
  const wrap=(s,r)=>{ const a=s.match(/^\s*/)[0], b=s.match(/\s*$/)[0]; return a+r+b; };
  function t1(s, depth){
    const k=norm(s); if(!k || !/\p{L}/u.test(k)) return s;
    let r=cache.get(k);
    if(r==null){
      r=exact.get(k);
      if(r==null) for(const p of pats){ if(p.first && !k.startsWith(p.first)) continue; const m=k.match(p.re); if(m){ let i=0; const caps=m.slice(1).map(c=>c==="x"?"s":c).map(c=>depth<2?t1(c,depth+1):c); r=p.tr.replace(/\{(#|\d+)\}/g,(_,x)=> x==="#" ? (caps[i++]??"") : (caps[+x-1]??"")); break; } }
      if(r==null) r=chunk.get(k);
      if(r==null && depth<3 && k.includes(" · ")){ const ps=k.split(" · "); const tp=ps.map(p=>t1(p,depth+1)); if(tp.some((x,i)=>x!==ps[i])) r=tp.join(" · "); }
      if(r==null && depth<3){ const m=k.match(/^((?:§[a-z_]+§|[^\p{L}«“"(])*)([\s\S]*?\p{L}[\s\S]*?)((?:[^\p{L}»”")]|§[a-z_]+§)*)$/u);
        if(m && (m[1]||m[3])){ const rest=k.slice(m[1].length).trim(), c0=m[1]&&rest!==k?t1(rest,depth+1):rest;
          if(c0!==rest) r=k.slice(0,k.length-k.slice(m[1].length).length)+c0;
          else { const c=t1(m[2],depth+1); if(c!==m[2]) r=m[1]+c+m[3]; } } }
      if(r==null && depth<2) for(const P of pre){ if(k.length>P.length && k.startsWith(P) && /[\s:,.!?(]/.test(k[P.length]+P.slice(-1))){ const rest=k.slice(P.length), tr2=t1(rest.trim(),depth+1); if(/\p{L}/u.test(rest) && tr2===rest.trim()) continue; r=exact.get(P)+(/^\s/.test(rest)?" ":"")+tr2; break; } }
      if(r==null) r=k; else if(depth===0) r=r.replace(/\s+([:!?;])(?=\s|$)/g,"$1");
      if(cache.size>6000) cache=new Map();
      cache.set(k,r);
    }
    return wrap(s,r);
  }
  const dec = t => t.replace(/&(amp|lt|gt|quot|#39|#039|apos);/g,(m,e)=>({amp:"&",lt:"<",gt:">",quot:'"',"#39":"'","#039":"'",apos:"'"}[e]));
  const enc = (t,attr) => t.replace(attr?/[&<>"']/g:/[&<>]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const tE = (raw,attr) => { if(!/&(amp|lt|gt|quot|#39|#039|apos);/.test(raw)) return t1(raw,0); const d=dec(raw), r=t1(d,0); return r===d ? raw : enc(r,attr); };
  const html = h => h.replace(/(^|>)([^<]+)(?=<|$)/g,(m,a,txt)=>a+tE(txt,false)).replace(/\b(placeholder|title|aria-label)="([^"]*)"/g,(m,a,v)=>a+'="'+tE(v,true)+'"');
  return {t:s=>t1(String(s),0), html};
})();
const tl = s => TR ? TR.t(s) : s;
if (TR){
  document.documentElement.lang = LANG;
  const tc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
  Object.defineProperty(Node.prototype, "textContent", { configurable: true, get(){ return tc.get.call(this); }, set(v){ tc.set.call(this, (typeof v === "string" && !(this instanceof SVGElement) && this.nodeName !== "STYLE" && this.nodeName !== "SCRIPT" && this.nodeName !== "TEXTAREA") ? TR.t(v) : v); } });
  const nv = Object.getOwnPropertyDescriptor(Node.prototype, "nodeValue");
  Object.defineProperty(Node.prototype, "nodeValue", { configurable: true, get(){ return nv.get.call(this); }, set(v){ nv.set.call(this, typeof v === "string" ? TR.t(v) : v); } });
  const ih = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", { configurable: true, get(){ return ih.get.call(this); }, set(v){ ih.set.call(this, (typeof v === "string" && !(this instanceof SVGElement)) ? TR.html(v) : v); } });
  for (const [P, a] of [[HTMLInputElement.prototype, "placeholder"], [HTMLTextAreaElement.prototype, "placeholder"]]){ const d = Object.getOwnPropertyDescriptor(P, a); if (d && d.set) Object.defineProperty(P, a, { configurable: true, get(){ return d.get.call(this); }, set(v){ d.set.call(this, typeof v === "string" ? TR.t(v) : v); } }); }
  const sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function(n, v){ return sa.call(this, n, (typeof v === "string" && (n === "placeholder" || n === "title" || n === "aria-label")) ? TR.t(v) : v); };
  const iah = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function(p, h){ return iah.call(this, p, typeof h === "string" ? TR.html(h) : h); };
  // texte dessiné sur le canevas (bulles de dégâts, bannières dessinées, étiquettes…)
  const CP = CanvasRenderingContext2D.prototype;
  for (const f of ["fillText", "strokeText", "measureText"]){ const o = CP[f]; CP[f] = function(t, ...r){ return o.call(this, typeof t === "string" ? TR.t(t) : t, ...r); }; }
  // la page de départ (déjà dans le HTML)
  const walk = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const ns = []; let n; while ((n = w.nextNode())) ns.push(n);
    ns.forEach(n => { if (!n.parentElement || n.parentElement.closest("script,style")) return; const v = nv.get.call(n), t = TR.t(v); if (t !== v) nv.set.call(n, t); });
    root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(e => { for (const a of ["placeholder", "title", "aria-label"]){ const v = e.getAttribute(a); if (v) sa.call(e, a, TR.t(v)); } }); };
  walk(document.body); document.title = TR.t(document.title);
}
