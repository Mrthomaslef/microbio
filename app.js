/* Microbio — application (vanilla JS, 100 % hors-ligne) */
(() => {
  "use strict";
  const D = window.MICROBIO_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const view = $("#view");
  const q = $("#q");
  const ATB = Object.fromEntries(D.antibiotiques.map(a => [a.id, a]));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const fmt = (n, d = 0) => Number(n).toLocaleString("fr-FR", { maximumFractionDigits: d });
  const atbName = id => (ATB[id] ? ATB[id].nom : id);
  let infFilter = "Tous";

  /* ---------- Routage par hash : #tab/id?params ---------- */
  function parse() {
    const h = decodeURIComponent(location.hash.slice(1) || "infections");
    const [path, qs] = h.split("?");
    const [tab, id] = path.split("/");
    return { tab, id, params: new URLSearchParams(qs || "") };
  }
  const go = h => { location.hash = h; };

  function render() {
    const { tab, id, params } = parse();
    document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    if (q.value.trim() && tab !== "search") q.value = "";
    const R = { infections: id ? infection : infections, bacteries: id ? bacterie : bacteries,
      antibiogramme, prelevements: id ? prelevement : prelevements, calcul, search };
    view.innerHTML = (R[tab] || infections)(id, params) + footer();
    bind(tab, params);
    window.scrollTo(0, 0);
  }

  const footer = () => `<p class="disclaimer">Aide-mémoire rédigé à partir de recommandations publiques
    (GPIP/SPILF, HAS, CA-SFM/EUCAST, REMIC). Ne remplace pas le jugement clinique ni les protocoles locaux —
    vérifier les recommandations en vigueur et le RCP. Mise à jour du contenu : ${esc(D.version)}.</p>`;

  /* ---------- Infections ---------- */
  function infections() {
    const systemes = ["Tous", ...new Set(D.infections.map(i => i.systeme))];
    const list = D.infections.filter(i => infFilter === "Tous" || i.systeme === infFilter);
    return `<h2>Antibiothérapie probabiliste de l'enfant</h2>
      <div class="chips">${systemes.map(s => `<button class="chip ${s === infFilter ? "on" : ""}" data-sys="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <div class="grid">${list.map(i => card(`infections/${i.id}`, i.emoji, i.titre,
        `${i.systeme} · ${i.premiere.map(p => atbName(p.atb)).join(" / ")}`)).join("")}</div>`;
  }
  const card = (href, emo, t, s) => `<button class="card" data-go="${esc(href)}"><span class="emo">${emo}</span>
    <span><span class="t">${esc(t)}</span><br><span class="s">${esc(s)}</span></span><span class="chev">›</span></button>`;

  const rx = (p, alt) => `<div class="rx ${alt ? "alt" : ""}">
      ${alt && p.cas ? `<div class="cas">${esc(p.cas)}</div>` : ""}
      <div class="drug">${esc(atbName(p.atb))}</div>
      <div class="dur">${esc(p.dose)}${p.duree ? ` · <strong>${esc(p.duree)}</strong>` : ""}</div>
      ${ATB[p.atb] && ATB[p.atb].mgkgj.length ? `<button class="calc" data-go="calcul?atb=${p.atb}&dose=${doseFrom(p.dose, ATB[p.atb])}">⚖️ Calculer pour un poids</button>` : ""}
    </div>`;
  function doseFrom(txt, a) {
    const m = String(txt).match(/(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*mg\/kg\/j/);
    if (!m) return a.defaut;
    return Number((m[2] || m[1]).replace(",", "."));
  }

  function infection(id) {
    const i = D.infections.find(x => x.id === id);
    if (!i) return notFound();
    return `<div class="detail"><button class="back" data-go="infections">‹ Infections</button>
      <h1>${i.emoji} ${esc(i.titre)}</h1><p class="lead">${esc(i.systeme)}</p>
      <div class="card">
        <div class="sec" style="margin-top:0"><h3>Quand traiter</h3><p style="margin:0">${esc(i.quand)}</p></div>
        <div class="sec"><h3>Germes ciblés</h3><div class="chips">${i.germes.map(g => `<span class="chip" style="cursor:default">${esc(g)}</span>`).join("")}</div></div>
        <div class="sec"><h3>1re intention</h3>${i.premiere.map(p => rx(p)).join("")}</div>
        ${i.dureeTotale ? `<div class="alert info"><strong>Durée totale :</strong> ${esc(i.dureeTotale)}</div>` : ""}
        ${i.alternatives.length ? `<div class="sec"><h3>Alternatives & situations particulières</h3>${i.alternatives.map(p => rx(p, true)).join("")}</div>` : ""}
        <div class="sec"><h3>Points d'alerte</h3>${i.alertes.map(a => `<div class="alert ${/urgence|URGENCE|immédiat|IMMÉDIATE|chirurg/i.test(a) ? "danger" : "warn"}">⚠️ ${esc(a)}</div>`).join("")}</div>
      </div></div>`;
  }

  /* ---------- Bactéries ---------- */
  const gram = g => g === "+" ? `<span class="gram pos">Gram +</span>` : g === "−" ? `<span class="gram neg">Gram −</span>` : `<span class="gram nd">Sans paroi</span>`;
  let gramFilter = "Tous";
  function bacteries() {
    const list = D.bacteries.filter(b => gramFilter === "Tous" || (gramFilter === "Gram +" ? b.gram === "+" : gramFilter === "Gram −" ? b.gram === "−" : b.gram === "·"));
    return `<h2>Fiches bactéries</h2>
      <div class="chips">${["Tous", "Gram +", "Gram −", "Autres"].map(s => `<button class="chip ${s === gramFilter ? "on" : ""}" data-gram="${s}">${s}</button>`).join("")}</div>
      <div class="grid">${list.map(b => `<button class="card" data-go="bacteries/${b.id}">
        <span style="min-width:0"><span class="t"><em>${esc(b.nom)}</em></span><br><span class="s">${gram(b.gram)}${esc(b.forme)}</span></span><span class="chev">›</span></button>`).join("")}</div>`;
  }
  function bacterie(id) {
    const b = D.bacteries.find(x => x.id === id);
    if (!b) return notFound();
    return `<div class="detail"><button class="back" data-go="bacteries">‹ Bactéries</button>
      <h1><em>${esc(b.nom)}</em></h1><p class="lead">${gram(b.gram)}${esc(b.forme)}</p>
      <div class="card">
        <div class="sec" style="margin-top:0"><h3>Résistances naturelles</h3><div class="res">${b.resNat.map(r => `<span>${esc(r)}</span>`).join("")}</div></div>
        <div class="sec"><h3>Traitement de référence</h3><div class="rx">${esc(b.ttt)}</div></div>
        <div class="sec"><h3>À retenir</h3><ul class="clean">${b.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
      </div></div>`;
  }

  /* ---------- Antibiogramme ---------- */
  function antibiogramme() {
    return `<h2>Lire un antibiogramme</h2><div class="grid">${D.antibiogramme.map(s => `<div class="card">
      <div class="t" style="margin-bottom:6px">${esc(s.titre)}</div><ul class="clean">${s.contenu.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>`).join("")}</div>
      <h2>Résistances naturelles — tableau rapide</h2>
      <div class="grid">${D.bacteries.map(b => `<button class="card" data-go="bacteries/${b.id}" style="display:block">
        <div class="t" style="margin-bottom:6px"><em>${esc(b.nom)}</em></div><div class="res">${b.resNat.map(r => `<span>${esc(r)}</span>`).join("")}</div></button>`).join("")}</div>`;
  }

  /* ---------- Prélèvements ---------- */
  function prelevements() {
    return `<h2>Prélèvements : technique, conservation, interprétation</h2>
      <div class="grid">${D.prelevements.map(p => card(`prelevements/${p.id}`, p.emoji, p.titre, p.conservation)).join("")}</div>`;
  }
  function prelevement(id) {
    const p = D.prelevements.find(x => x.id === id);
    if (!p) return notFound();
    return `<div class="detail"><button class="back" data-go="prelevements">‹ Prélèvements</button>
      <h1>${p.emoji} ${esc(p.titre)}</h1>
      <div class="card">
        <div class="sec" style="margin-top:0"><h3>Technique</h3><ul class="clean">${p.technique.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
        <div class="sec"><h3>Conservation & acheminement</h3><div class="alert warn">🕒 ${esc(p.conservation)}</div></div>
        <div class="sec"><h3>Interprétation</h3><ul class="clean">${p.interpretation.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
      </div></div>`;
  }

  /* ---------- Calculateur ---------- */
  const store = { get: k => { try { return localStorage.getItem("microbio_" + k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem("microbio_" + k, v); } catch {} } };

  function calcul(_, params) {
    const atbId = params.get("atb") || store.get("atb") || "amoxicilline";
    const opts = D.antibiotiques.filter(a => a.mgkgj.length);
    return `<h2>Calculateur de doses pédiatriques</h2>
      <div class="card form">
        <div class="row2">
          <div class="field"><label for="poids">Poids (kg)</label><input id="poids" type="number" inputmode="decimal" min="0.5" max="150" step="0.1" placeholder="ex. 14" value="${esc(store.get("poids") || "")}"></div>
          <div class="field"><label for="prises">Prises / jour</label><input id="prises" type="number" inputmode="numeric" min="1" max="6" step="1"></div>
        </div>
        <div class="field"><label for="atb">Molécule</label><select id="atb">${opts.map(a => `<option value="${a.id}" ${a.id === atbId ? "selected" : ""}>${esc(a.nom)} — ${esc(a.voie)}</option>`).join("")}</select></div>
        <div class="row2">
          <div class="field"><label for="mgkg">Posologie (mg/kg/j)</label><input id="mgkg" type="number" inputmode="decimal" min="0" step="0.1"></div>
          <div class="field"><label for="forme">Forme</label><select id="forme"></select></div>
        </div>
        <div class="chips" id="presets"></div>
      </div>
      <div id="res" style="margin-top:12px"></div>
      <h2>Débit de filtration glomérulaire (Schwartz 2009)</h2>
      <div class="card form">
        <div class="row2">
          <div class="field"><label for="taille">Taille (cm)</label><input id="taille" type="number" inputmode="decimal" min="30" max="210" placeholder="ex. 95"></div>
          <div class="field"><label for="creat">Créatinine (µmol/L)</label><input id="creat" type="number" inputmode="decimal" min="5" max="2000" placeholder="ex. 30"></div>
        </div>
        <div id="dfg" class="s" style="color:var(--muted)">DFG = 36,5 × taille (cm) / créatinine (µmol/L) — valable de 1 à 17 ans.</div>
      </div>`;
  }

  function bindCalc(params) {
    const el = id => $("#" + id);
    const setAtb = (keepDose) => {
      const a = ATB[el("atb").value];
      store.set("atb", a.id);
      if (!keepDose) el("mgkg").value = a.defaut;
      el("prises").value = a.prises;
      el("forme").innerHTML = `<option value="">— (mg seulement)</option>` + a.formes.map((f, i) => `<option value="${i}">${esc(f.label)}</option>`).join("");
      if (a.formes.length) el("forme").value = "0";
      el("presets").innerHTML = a.mgkgj.map(v => `<button class="chip" data-mg="${v}">${fmt(v, 2)} mg/kg/j</button>`).join("");
      compute();
    };
    function compute() {
      const a = ATB[el("atb").value];
      const p = parseFloat(String(el("poids").value).replace(",", "."));
      const mg = parseFloat(String(el("mgkg").value).replace(",", "."));
      const n = Math.max(1, parseInt(el("prises").value, 10) || a.prises);
      document.querySelectorAll("#presets .chip").forEach(c => c.classList.toggle("on", Number(c.dataset.mg) === mg));
      if (p > 0) store.set("poids", el("poids").value);
      if (!(p > 0) || !(mg > 0)) { el("res").innerHTML = `<div class="result empty">Saisir le poids pour obtenir la dose.</div>`; return; }
      let max = a.maxj;
      if (a.maxjAlt && mg >= a.maxjAlt.seuil) max = a.maxjAlt.max;
      const brut = p * mg;
      const jour = max ? Math.min(brut, max) : brut;
      const prise = jour / n;
      const f = a.formes[parseInt(el("forme").value, 10)];
      const ml = f ? prise / f.mgml : null;
      const d = v => (v < 10 ? fmt(v, 2) : fmt(v, v < 100 ? 1 : 0));
      el("res").innerHTML = `<div class="result">
        <div class="line">${esc(a.nom)} · ${fmt(mg, 2)} mg/kg/j · ${fmt(p, 1)} kg</div>
        <div class="big">${d(prise)} mg × ${n}/j</div>
        ${ml != null ? `<div class="line"><strong>${fmt(ml, ml < 5 ? 2 : 1)} mL par prise</strong> (${esc(f.label)})</div>` : ""}
        <div class="line">Dose journalière : ${d(jour)} mg/j</div>
        ${max && brut > max ? `<div class="capped">⚠️ Plafonnée à la dose maximale : ${fmt(max)} mg/j (calcul brut ${fmt(brut)} mg/j)</div>` : ""}
        ${a.note ? `<div class="line" style="margin-top:6px">ℹ️ ${esc(a.note)}</div>` : ""}
      </div>`;
    }
    el("atb").addEventListener("change", () => setAtb(false));
    ["poids", "mgkg", "prises", "forme"].forEach(id => el(id).addEventListener("input", compute));
    el("presets").addEventListener("click", e => { const c = e.target.closest("[data-mg]"); if (c) { el("mgkg").value = c.dataset.mg; compute(); } });
    setAtb(false);
    if (params.get("dose")) { el("mgkg").value = params.get("dose"); compute(); }
    const dfg = () => {
      const t = parseFloat(el("taille").value), c = parseFloat(el("creat").value);
      el("dfg").innerHTML = t > 0 && c > 0
        ? `<strong style="color:var(--ink);font-size:18px">DFG ≈ ${fmt(36.5 * t / c)} mL/min/1,73 m²</strong>${36.5 * t / c < 60 ? `<div class="alert warn" style="margin-top:8px">DFG &lt; 60 : adapter la posologie des antibiotiques à élimination rénale (aminosides, glycopeptides, bêtalactamines à forte dose, cotrimoxazole) — avis pharmacien / RCP.</div>` : ""}`
        : "DFG = 36,5 × taille (cm) / créatinine (µmol/L) — valable de 1 à 17 ans.";
    };
    el("taille").addEventListener("input", dfg); el("creat").addEventListener("input", dfg);
  }

  /* ---------- Recherche globale ---------- */
  function search(_, params) {
    const term = params.get("q") || "";
    const t = norm(term).trim();
    if (!t) return `<div class="empty-state">Tapez un mot-clé.</div>`;
    const words = t.split(/\s+/);
    const hit = (...fields) => { const h = norm(fields.flat(3).join(" ")); return words.every(w => h.includes(w)); };
    const inf = D.infections.filter(i => hit(i.titre, i.tags, i.germes, i.systeme, i.premiere.map(p => atbName(p.atb)), i.alternatives.map(p => [atbName(p.atb), p.cas])));
    const bac = D.bacteries.filter(b => hit(b.nom, b.tags, b.resNat, b.ttt, b.points));
    const pre = D.prelevements.filter(p => hit(p.titre, p.tags, p.technique, p.interpretation));
    const atb = D.antibiotiques.filter(a => a.mgkgj.length && hit(a.nom, a.classe));
    const abg = D.antibiogramme.filter(s => hit(s.titre, s.contenu));
    const total = inf.length + bac.length + pre.length + atb.length + abg.length;
    if (!total) return `<div class="empty-state">Aucun résultat pour « ${esc(term)} ».</div>`;
    const block = (title, items) => items.length ? `<h2>${title}</h2><div class="grid">${items.join("")}</div>` : "";
    return block("Infections", inf.map(i => card(`infections/${i.id}`, i.emoji, i.titre, i.systeme)))
      + block("Bactéries", bac.map(b => card(`bacteries/${b.id}`, "🦠", b.nom, b.forme)))
      + block("Antibiotiques — calculer une dose", atb.map(a => card(`calcul?atb=${a.id}`, "💊", a.nom, `${a.classe} · ${a.voie}`)))
      + block("Prélèvements", pre.map(p => card(`prelevements/${p.id}`, p.emoji, p.titre, p.conservation)))
      + block("Antibiogramme", abg.map(s => card("antibiogramme", "🧫", s.titre, s.contenu[0])));
  }

  const notFound = () => `<div class="empty-state">Fiche introuvable. <button class="back" data-go="infections">Retour</button></div>`;

  /* ---------- Événements ---------- */
  function bind(tab, params) {
    if (tab === "calcul") bindCalc(params);
  }
  view.addEventListener("click", e => {
    const g = e.target.closest("[data-go]"); if (g) { go(g.dataset.go); return; }
    const s = e.target.closest("[data-sys]"); if (s) { infFilter = s.dataset.sys; render(); return; }
    const gr = e.target.closest("[data-gram]"); if (gr) { gramFilter = gr.dataset.gram; render(); }
  });
  document.querySelector(".tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    q.value = ""; go(b.dataset.tab);
  });
  let st;
  q.addEventListener("input", () => {
    clearTimeout(st);
    st = setTimeout(() => {
      const v = q.value.trim();
      if (!v) { history.replaceState(null, "", "#infections"); render(); return; }
      history.replaceState(null, "", "#search?q=" + encodeURIComponent(v));
      const { params } = parse();
      view.innerHTML = search(null, params) + footer();
      document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
    }, 120);
  });
  window.addEventListener("hashchange", render);
  render();

  /* ---------- Pull-to-refresh (tactile + souris) ---------- */
  const ptr = $("#ptr"); let y0 = null, dy = 0;
  const start = y => { if (window.scrollY <= 0) { y0 = y; dy = 0; } };
  const move = y => { if (y0 == null) return; dy = Math.max(0, y - y0); ptr.style.transform = `translate(-50%, ${Math.min(dy, 90) - 50}px) rotate(${dy * 3}deg)`; };
  const end = () => {
    if (y0 == null) return; y0 = null;
    if (dy > 75) { ptr.classList.add("spin"); ptr.style.transform = "translate(-50%, 20px)"; if (navigator.vibrate) navigator.vibrate(12); setTimeout(() => location.reload(), 350); }
    else ptr.style.transform = "translate(-50%, -50px)";
  };
  addEventListener("touchstart", e => start(e.touches[0].clientY), { passive: true });
  addEventListener("touchmove", e => move(e.touches[0].clientY), { passive: true });
  addEventListener("touchend", end);
  addEventListener("mousedown", e => { if (!e.target.closest("input,select,button,a")) start(e.clientY); });
  addEventListener("mousemove", e => { if (e.buttons === 1) move(e.clientY); });
  addEventListener("mouseup", end);

  /* ---------- Service worker (hors-ligne) ---------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
