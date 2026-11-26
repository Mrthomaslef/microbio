/* Microbio — interface pancarte (100 % locale) */
(() => {
  "use strict";
  const P = window.MicrobioParser;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAY = 864e5;
  const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fD = d => d.toLocaleDateString("fr-FR");
  const fDs = d => d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  const fT = d => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const nf = (v, k) => {
    const a = Math.abs(v);
    const d = a >= 100 ? 0 : a >= 10 ? 1 : 2;
    return Number(v).toLocaleString("fr-FR", { maximumFractionDigits: k === "ph" ? 2 : d });
  };
  const abbr = sp => { const p = String(sp).split(/\s+/); return p.length >= 2 && !/spp?\.?$/.test(p[1]) ? `${p[0][0]}. ${p.slice(1).join(" ")}` : sp; };
  const STATUS_TXT = { pos: "Positif", encours: "En cours", neg: "Négatif", rendu: "Rendu", pdf: "cf. PDF Orbis", annule: "Non réalisé" };
  const RANK = { pos: 6, encours: 5, rendu: 4, pdf: 3, neg: 2, annule: 1 };
  const SYM = { pos: "+", encours: "…", neg: "−", rendu: "i", pdf: "PDF", annule: "✕" };
  const AST_ORDER = c => ({ R: 0, SFP: 1, I: 1, BNR: 2, ZIT: 2, S: 3 }[c] ?? 4);
  const TODAY = dkeyNow();
  function dkeyNow() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  const dcls = d => [(d.getDay() === 0 || d.getDay() === 6) ? "we" : "", dkey(d) === TODAY ? "today" : ""].join(" ").trim();

  let data = null, view = "pancarte", winMode = "stay", from = null, to = null;
  const ui = { atbSel: null, atbDisc: false, crh: { mode: "chrono", atb: true, neg: false, port: true, bio: false } };

  /* ---------- Saisie ---------- */
  const raw = $("#raw");
  let t;
  raw.addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, 250); });
  raw.addEventListener("paste", () => setTimeout(run, 30));
  const demo = () => { raw.value = window.MICROBIO_DEMO; run(); };
  $("#btnDemo").addEventListener("click", demo);
  $("#btnDemo2").addEventListener("click", demo);
  $("#btnEdit").addEventListener("click", () => { const i = $("#input"); i.classList.toggle("open"); if (i.classList.contains("open")) raw.focus(); });
  $("#btnClear").addEventListener("click", () => { raw.value = ""; try { sessionStorage.removeItem("microbio_raw"); } catch {} run(); raw.focus(); });
  try { const s = sessionStorage.getItem("microbio_raw"); if (s) raw.value = s; } catch {}

  function run() {
    const txt = raw.value;
    try { txt ? sessionStorage.setItem("microbio_raw", txt) : sessionStorage.removeItem("microbio_raw"); } catch {}
    data = txt.trim() ? P.parse(txt) : null;
    ui.atbSel = null;
    const ok = !!(data && (data.exams.length || data.bio.length));
    const wasShown = !$("#results").hidden;
    $("#results").hidden = !ok;
    $("#input").classList.toggle("compact", ok);
    $("#input").classList.remove("open");
    $("#btnDemo").hidden = ok; $("#btnClear").hidden = !txt.trim();
    if (!txt.trim()) { $("#summary").innerHTML = ""; return; }
    if (!ok) { $("#summary").innerHTML = `<span class="warn">⚠️ Aucun compte rendu Orbis reconnu.</span> Vérifiez que vous avez bien copié la page des résultats (avec les colonnes « Analyse ¦ Unité ¦ … »).`; return; }
    const dates = allDates();
    if (winMode === "all" || winMode === "stay" || winMode === "custom") winMode = (dates[dates.length - 1] - dates[0]) / DAY <= 90 ? "all" : "stay";
    $("#summary").innerHTML = `✅ <b>${data.exams.length}</b> examens microbio · <b>${data.bio.length}</b> valeurs de biologie · du ${fDs(dates[0])} au ${fD(dates[dates.length - 1])}`;
    setWin(winMode);
    if (!wasShown) requestAnimationFrame(() => $("#input").scrollIntoView({ block: "start", behavior: "smooth" }));
  }
  const allDates = () => [...data.exams.map(e => e.date), ...data.bio.map(b => b.date)].sort((a, b) => a - b);

  /* ---------- Période ---------- */
  function setWin(mode) {
    winMode = mode;
    const ds = allDates(); const last = day0(ds[ds.length - 1]);
    if (mode === "all") from = day0(ds[0]);
    else if (mode === "stay") {
      // séjour estimé : on remonte jusqu'à un trou de plus de 21 jours sans prélèvement
      from = day0(ds[0]);
      for (let i = ds.length - 1; i > 0; i--) if (ds[i] - ds[i - 1] > 21 * DAY) { from = day0(ds[i]); break; }
    } else from = new Date(last - (Number(mode) - 1) * DAY);
    to = last;
    $("#dFrom").value = dkey(from); $("#dTo").value = dkey(to);
    $$("#winSeg button").forEach(b => b.classList.toggle("on", b.dataset.win === mode));
    render();
  }
  $("#winSeg").addEventListener("click", e => { const b = e.target.closest("[data-win]"); if (b) setWin(b.dataset.win); });
  ["dFrom", "dTo"].forEach(id => $("#" + id).addEventListener("change", () => {
    const f = $("#dFrom").value, tt = $("#dTo").value;
    if (f) from = new Date(f + "T00:00"); if (tt) to = new Date(tt + "T00:00");
    winMode = "custom"; $$("#winSeg button").forEach(b => b.classList.remove("on")); render();
  }));
  const inWin = d => d >= from && d < new Date(+to + DAY);
  const W = () => ({ exams: data.exams.filter(e => inWin(e.date)), bio: data.bio.filter(b => inWin(b.date)) });

  $("#views").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; view = b.dataset.v; $$("#views button").forEach(x => x.classList.toggle("on", x === b)); render(); });

  function render() {
    if (!data) return;
    const V = { pancarte, portage, atbg, pcr, crh }[view];
    $(".win").hidden = view === "portage"; $("#winNote").hidden = view !== "portage";
    $("#view").innerHTML = V();
    if (view === "pancarte") alignLastDays();
    if (view === "crh") bindCrh();
    if (view === "atbg") bindAtbg();
  }

  /* Affiche les derniers jours (colonne la plus récente collée à droite) */
  function alignLastDays() {
    const g = $(".grid-wrap"); if (!g) return;
    g.style.removeProperty("--dayw");
    if (g.scrollWidth <= g.clientWidth) return;
    // Quand le tableau déborde : largeur de colonne ajustée pour n'afficher que des jours ENTIERS
    // (jamais un chiffre coupé, ex. « 28 » au lieu de « 128 »), puis on colle le jour le plus récent à droite.
    const minW = matchMedia("(max-width: 640px)").matches ? 70 : 110;
    const avail = g.clientWidth - $(".pc thead th.rowh").offsetWidth;
    const n = Math.max(1, Math.floor(avail / minW));
    g.style.setProperty("--dayw", Math.floor(avail / n) + "px");
    g.scrollLeft = g.scrollWidth - g.clientWidth;
  }

  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (view === "pancarte") alignLastDays(); }, 150); });

  /* ---------- 1. Pancarte ---------- */
  function pancarte() {
    const { exams, bio } = W();
    if (!exams.length && !bio.length) return `<div class="panel empty">Aucun résultat sur cette période.</div>`;
    let days = [];
    for (let d = new Date(from); d <= to; d = new Date(+d + DAY)) days.push(day0(d));
    const used = new Set([...exams.map(e => dkey(e.date)), ...bio.map(b => dkey(b.date))]);
    let compact = false;
    if (days.length > 45) { days = days.filter(d => used.has(dkey(d))); compact = true; }
    const head = `<tr><th class="rowh">${compact ? "Jours avec résultats" : ""}</th>${days.map((d, i) => {
      return `<th class="${dcls(d)}">${fDs(d)}<span class="wd">${d.toLocaleDateString("fr-FR", { weekday: "short" })}${compact ? "" : " · J" + (i + 1)}</span></th>`;
    }).join("")}</tr>`;
    const cols = days.length + 1;
    const grp = (t, big) => `<tr class="grp${big ? " big" : ""}"><td colspan="${cols}"><span class="grp-lbl">${esc(t)}</span></td></tr>`;
    let body = "";
    // Biologie
    const defs = data.BIO.filter(b => bio.some(x => x.k === b.k));
    const atbKeys = [...new Set(bio.filter(b => b.k.startsWith("atb:")).map(b => b.k))];
    if (defs.length || atbKeys.length) {
      body += grp("Biologie", true);
      let g = "";
      for (const def of defs) {
        if (def.g !== g) { g = def.g; body += grp(g); }
        const pts = bio.filter(b => b.k === def.k);
        const unit = pts[0].unit || def.u;
        body += `<tr><td class="rowh">${esc(def.l)}<small>${esc(unit)}${def.agg ? ` · ${def.agg === "max" ? "max du jour" : "min du jour"}` : ""}${def.calc ? " · calculé" : ""}</small></td>`;
        for (const d of days) body += bioCell(pts.filter(p => dkey(p.date) === dkey(d)), def, d);
        body += `</tr>`;
      }
      if (atbKeys.length) body += grp("Dosages d'antibiotiques");
      for (const k of atbKeys) {
        const pts = bio.filter(b => b.k === k);
        body += `<tr><td class="rowh">${esc(pts[0].atb)}<small>${esc(pts[0].unit || "mg/L")}</small></td>`;
        for (const d of days) {
          const ps = pts.filter(p => dkey(p.date) === dkey(d));
          if (!ps.length) { body += `<td class="c empty ${dcls(d)}"></td>`; continue; }
          const p = ps[ps.length - 1];
          body += `<td class="c ${dcls(d)}" data-bio="${dkey(d)}" data-k="${esc(k)}"><span class="val">${nf(p.v)}${ps.length > 1 ? `<span class="n">×${ps.length}</span>` : ""}</span>${p.poso ? `<span class="sub">${esc(p.poso)}</span>` : ""}</td>`;
        }
        body += `</tr>`;
      }
    }
    // Microbiologie
    if (exams.length) {
      body += grp("Microbiologie", true);
      data.FAM.forEach((fam, fi) => {
        const ex = exams.filter(e => e.fam === fi);
        if (!ex.length) return;
        body += grp(fam);
        const types = [...new Set(ex.map(e => e.type))];
        for (const ty of types) {
          const list = ex.filter(e => e.type === ty);
          body += `<tr><td class="rowh">${esc(ty)}<small>${list.length} examen${list.length > 1 ? "s" : ""}</small></td>`;
          for (const d of days) {
            const es = list.filter(e => dkey(e.date) === dkey(d));
            if (!es.length) { body += `<td class="c empty ${dcls(d)}"></td>`; continue; }
            const st = es.reduce((a, e) => RANK[e.status] > RANK[a] ? e.status : a, "annule");
            const npos = es.filter(e => e.status === "pos").length;
            const sym = SYM[st];
            const label = es.length > 1 ? (st === "pos" ? `+ ${npos}/${es.length}` : `${sym} ${es.length}`) : sym;
            const germs = [...new Map(es.flatMap(e => e.isolates.filter(i => !/flore/i.test(i.species)).map(i => {
              const tag = i.carba.length ? i.carba[0] : i.mech.some(m => /BLSE/i.test(m)) ? "BLSE" : /aureus/.test(i.species) && i.mech.some(m => /SARM|PLP2a/i.test(m)) ? "SARM" : "";
              return [abbr(i.species) + tag, `<em>${esc(abbr(i.species))}</em>${tag ? " " + esc(tag) : ""}`];
            }))).values()];
            const posTxt = !germs.length && st === "pos" ? es.flatMap(e => e.results.filter(r => r.pos).map(r => esc(abbrLabel(r.label)))).slice(0, 1) : [];
            body += `<td class="c ${dcls(d)}" data-ex="${esc(es.map(e => e.num + "|" + e.type).join(","))}" aria-label="${esc(ty + " " + fD(d) + " : " + STATUS_TXT[st])}"><span class="dot ${st}">${label}</span>${[...germs, ...posTxt].slice(0, 2).map(g => `<span class="germ">${g}</span>`).join("")}</td>`;
          }
          body += `</tr>`;
        }
      });
    }
    return `<div class="grid-wrap"><table class="pc"><thead>${head}</thead><tbody>${body}</tbody></table></div>
      <div class="legend">
        <span><i class="dot pos">+</i> Positif</span><span><i class="dot encours">…</i> En cours</span><span><i class="dot neg">−</i> Négatif</span>
        <span><i class="dot rendu">i</i> Rendu (à lire)</span><span><i class="dot pdf">PDF</i> Dans le PDF Orbis</span><span><i class="dot annule">✕</i> Non réalisé</span>
        <span><b class="val hi">12</b><b class="val lo">3</b>&nbsp;au-dessus / en dessous des normes du labo</span>
        <span>👆 Touchez une case pour le détail.</span>
      </div>`;
  }
  const abbrLabel = l => l.replace(/Virus respiratoire syncytial/i, "VRS").replace(/^Recherche (de l'|d')?/i, "").slice(0, 16);
  function bioCell(ps, def, d) {
    if (!ps.length) return `<td class="c empty ${dcls(d)}"></td>`;
    let p = ps[ps.length - 1];
    if (def.agg === "max") p = ps.reduce((a, b) => b.v > a.v ? b : a);
    if (def.agg === "min") p = ps.reduce((a, b) => b.v < a.v ? b : a);
    let cls = p.flag === "+" ? "hi" : p.flag === "-" ? "lo" : "";
    if (def.k === "temp" && !p.flag) cls = p.v >= 38 ? "hi" : p.v < 36 ? "lo" : "";
    return `<td class="c ${dcls(d)}" data-bio="${dkey(d)}" data-k="${def.k}"><span class="val ${cls}">${nf(p.v, def.k)}${ps.length > 1 ? `<span class="n">×${ps.length}</span>` : ""}</span></td>`;
  }

  /* ---------- Fiches détail ---------- */
  const sheet = $("#sheet");
  const openSheet = (title, html) => { $("#sheetTitle").textContent = title; $("#sheetBody").innerHTML = html; sheet.hidden = false; document.body.classList.add("locked"); $(".sheet-card").scrollTop = 0; };
  const closeSheet = () => { sheet.hidden = true; document.body.classList.remove("locked"); };
  sheet.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeSheet(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });

  $("#view").addEventListener("click", e => {
    const c = e.target.closest("td[data-ex]");
    if (c) {
      const keys = c.dataset.ex.split(",");
      const exs = data.exams.filter(x => keys.includes(x.num + "|" + x.type));
      openSheet(`${exs[0].type} — ${fD(exs[0].date)}`, exs.map(exHtml).join(""));
      return;
    }
    const b = e.target.closest("td[data-bio]");
    if (b) { openSheet(`Biologie du ${fD(new Date(b.dataset.bio + "T00:00"))}`, bioDay(b.dataset.bio, b.dataset.k)); return; }
    const m = e.target.closest("[data-mk]");
    if (m) {
      const mk = data.portage.find(x => x.k === m.dataset.mk);
      openSheet(`${mk.l} — preuves`, (mk.proofs.length ? mk.proofs.map(p => `<div class="ex"><b>${fD(p.date)}</b> · ${esc(p.type)} · n° ${esc(p.num)}<br><span style="${mk.proofs.indexOf(p) < mk.proofs.length - mk.nNeg ? "color:var(--pos);font-weight:700" : ""}">${esc(p.why)}</span></div>`).join("") : `<p class="note">Jamais recherché dans ce dossier (ND). Ce n'est pas un résultat négatif.</p>`));
    }
  });

  function exHtml(e) {
    const iso = e.isolates.map(i => `<div class="isobox"><span class="sp">${esc(i.species)}</span> ${esc(i.qty)}
      ${i.mech.length || i.carba.length ? `<div class="chips" style="margin-top:4px">${[...i.mech, ...i.carba].map(m => `<span class="chip">${esc(m)}</span>`).join("")}</div>` : ""}
      ${i.ast.length ? `<div class="astgrid">${[...i.ast].sort((a, b) => AST_ORDER(a.cat) - AST_ORDER(b.cat)).map(a => `<span class="${esc(a.cat)}">${esc(a.cat)} · ${esc(a.atb)}${a.cmi ? ` (${esc(a.cmi)})` : ""}</span>`).join("")}</div>` : `<div class="note" style="margin:4px 0 0">Pas d'antibiogramme sur cet isolat.</div>`}</div>`).join("");
    return `<div class="ex"><h3>${fT(e.date)}${e.site ? ` <small>· ${esc(e.site)}</small>` : ""}<span class="status ${e.status}">${SYM[e.status]} ${STATUS_TXT[e.status]}</span></h3>
      <div class="meta">${esc(e.specimen || e.type)} · n° ${esc(e.num)}${e.partial ? " · compte rendu partiel" : ""}</div>
      ${e.results.length ? `<div class="kv">${e.results.map(r => `<div class="k">${esc(r.label)}</div><div class="v ${r.pos ? "p" : ""}">${esc(r.value)}</div>`).join("")}</div>` : ""}
      ${e.pcr.length ? `<div class="kv" style="margin-top:6px">${e.pcr.map(p => `<div class="k">${esc(p.target)}</div><div class="v">${esc(p.raw)} ${esc(p.unit)}</div>`).join("")}</div>` : ""}
      ${e.conclusion ? `<p><b>Conclusion :</b> ${esc(e.conclusion)}</p>` : ""}
      ${iso}
      ${e.notes.length ? `<p class="note" style="margin-top:8px">${e.notes.map(esc).join("<br>")}</p>` : ""}
      <details class="raw"><summary>Texte brut Orbis</summary><pre>${esc(e.raw)}</pre></details></div>`;
  }
  function bioDay(k, key) {
    const pts = data.bio.filter(b => dkey(b.date) === k);
    const d = new Date(k + "T00:00");
    const name = x => x.atb ? "Dosage " + x.atb : (data.BIO.find(b => b.k === x.k) || {}).l || x.k;
    return `<div class="ex"><div class="kv">${pts.map(p => `<div class="k" style="${p.k === key ? "font-weight:700;color:var(--ink)" : ""}">${fT(p.date)} · ${esc(name(p))}</div>
      <div class="v"><span class="val ${p.flag === "+" ? "hi" : p.flag === "-" ? "lo" : ""}">${esc(p.raw)}</span> ${esc(p.unit || "")}${p.ref ? ` <small class="note">(N : ${esc(p.ref)})</small>` : ""}${p.poso ? `<br><small>Posologie : ${esc(p.poso)}</small>` : ""}${p.com ? `<br><small>${esc(p.com)}</small>` : ""}</div>`).join("")}</div></div>`;
  }

  /* ---------- 2. Portage ---------- */
  function portage() {
    return `<div class="panel"><p class="note">Touchez une carte pour voir le prélèvement, le germe et la date qui fondent le statut. Un portage acquis ne se « lève » jamais tout seul. <b>ND</b> = jamais recherché (ce n'est pas un négatif). Calculé sur tout le dossier.</p>
      <div class="cards">${data.portage.map(m => `<button class="mk ${m.status}" data-mk="${m.k}">
        <div class="t">${esc(m.l)}</div>
        <div class="s">${m.status === "pos" ? "Positif" : m.status === "neg" ? "Négatif" : "ND"}</div>
        <div class="d">${m.status === "pos" ? `depuis le ${fD(m.first.date)}${m.types.length ? " · " + esc(m.types.join(", ")) : ""}<br>${esc(m.first.type)}` : m.status === "neg" ? `${m.nNeg} recherche${m.nNeg > 1 ? "s" : ""} négative${m.nNeg > 1 ? "s" : ""}, dernière le ${fD(m.lastNeg.date)}` : "Non recherché"}</div>
      </button>`).join("")}</div></div>`;
  }

  /* ---------- 3. Antibiogrammes ---------- */
  const FAMS = [["Pénicillines", /^(Pénicilline|Amoxicilline|Ampicilline|Oxacilline|Cloxacilline|Ticarcilline|Pipéracilline|Témocilline|Mécillinam)/i],
    ["Céphalosporines", /^(C[ée]f|Ceft|Cépha)/i], ["Carbapénèmes & monobactame", /(p[ée]n[èe]me|Aztréonam)/i],
    ["Aminosides", /(Amikacine|Gentamicine|Tobramycine|Netilmicine)/i], ["Fluoroquinolones", /oxacine$/i],
    ["Glycopeptides & lipopeptides", /(Vancomycine|Teicoplanine|Daptomycine|Dalbavancine)/i],
    ["Macrolides & apparentés", /(Érythromycine|Erythromycine|Clindamycine|Lincomycine|Pristinamycine|Spiramycine|Azithromycine|Clarithromycine)/i],
    ["Antifongiques", /(azole|fungine|Amphotéricine|Flucytosine)/i], ["Autres", /./]];
  const famOf = a => FAMS.findIndex(f => f[1].test(a));
  function isoList() {
    const { exams } = W(); const seen = new Map();
    for (const e of exams) for (const i of e.isolates) {
      if (!i.ast.length) continue;
      const sig = i.species + "|" + dkey(i.date) + "|" + i.ast.map(a => a.atb + a.cat).join(",");
      if (seen.has(sig)) { seen.get(sig).n++; seen.get(sig).types.add(e.type); continue; }
      seen.set(sig, { id: sig, ...i, n: 1, types: new Set([e.type]) });
    }
    return [...seen.values()].sort((a, b) => a.date - b.date);
  }
  function atbg() {
    const L = isoList();
    if (!L.length) return `<div class="panel empty">Aucun antibiogramme sur cette période.</div>`;
    if (!ui.atbSel) ui.atbSel = new Set(L.slice(-8).map(i => i.id));
    const sel = L.filter(i => ui.atbSel.has(i.id));
    const mols = [...new Set(sel.flatMap(i => i.ast.map(a => a.atb)))].sort((a, b) => famOf(a) - famOf(b) || a.localeCompare(b, "fr"));
    let rows = ""; let f = -1;
    for (const m of mols) {
      const cats = sel.map(i => (i.ast.find(a => a.atb === m) || {}).cat);
      const disc = new Set(cats.filter(Boolean)).size > 1;
      if (ui.atbDisc && !disc) continue;
      if (famOf(m) !== f) { f = famOf(m); rows += `<tr class="fam"><td colspan="${sel.length + 1}"><span class="grp-lbl">${FAMS[f][0]}</span></td></tr>`; }
      rows += `<tr class="${disc ? "disc" : ""}"><td>${esc(m)}</td>${cats.map(c => `<td style="text-align:center"><span class="cat ${c || "x"}">${c || "·"}</span></td>`).join("")}</tr>`;
    }
    return `<div class="atbg-layout">
      <div class="panel"><div class="opts" style="margin-bottom:8px"><button class="ghost" data-all="1">Tout cocher</button><button class="ghost" data-all="0">Tout décocher</button></div>
        <div class="isolist">${L.map(i => `<label class="iso"><input type="checkbox" data-iso="${esc(i.id)}" ${ui.atbSel.has(i.id) ? "checked" : ""}>
          <span><span class="sp">${esc(i.species)}</span>${i.mech.length || i.carba.length ? ` <span class="chip">${esc([...i.mech, ...i.carba].join(", "))}</span>` : ""}<br><span class="m">${fD(i.date)} · ${esc([...i.types].join(", "))}${i.n > 1 ? ` · ${i.n} isolats identiques` : ""}</span></span></label>`).join("")}</div></div>
      <div class="panel" style="min-width:0">
        <div class="opts"><label><input type="checkbox" id="atbDisc" ${ui.atbDisc ? "checked" : ""}> Seulement les molécules discordantes</label>
          <span class="note" style="margin:0">« · » = non testée (jamais « résistante »). Liseré orange = discordance entre isolats.</span></div>
        ${sel.length ? `<div class="grid-wrap" style="max-height:70vh"><table class="ab"><thead><tr><th>Molécule</th>${sel.map(i => `<th><span class="sp">${esc(abbr(i.species))}</span>${fDs(i.date)}<br><small>${esc([...i.types][0])}</small></th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="empty">Cochez un ou plusieurs isolats.</div>`}
      </div></div>`;
  }
  function bindAtbg() {
    $$("[data-iso]").forEach(c => c.addEventListener("change", () => { c.checked ? ui.atbSel.add(c.dataset.iso) : ui.atbSel.delete(c.dataset.iso); render(); }));
    $$("[data-all]").forEach(b => b.addEventListener("click", () => { ui.atbSel = b.dataset.all === "1" ? new Set(isoList().map(i => i.id)) : new Set(); render(); }));
    const d = $("#atbDisc"); if (d) d.addEventListener("change", () => { ui.atbDisc = d.checked; render(); });
  }

  /* ---------- 4. Charges virales ---------- */
  function pcr() {
    const series = Object.entries(data.pcr).map(([k, pts]) => [k, pts.filter(p => inWin(p.date)).map(p => {
      const lg = p.log ? p.v : p.v > 0 ? Math.log10(p.v) : 0;
      return { ...p, y: lg };
    })]).filter(([, p]) => p.length);
    if (!series.length) return `<div class="panel empty">Aucune PCR quantitative sur cette période.</div>`;
    const colors = ["var(--pos)", "var(--info)", "var(--brand)", "var(--run)", "var(--ok)", "#c084fc", "#f472b6"];
    const all = series.flatMap(([, p]) => p);
    const t0 = Math.min(...all.map(p => +day0(p.date))), t1 = Math.max(...all.map(p => +day0(p.date))) || t0 + DAY;
    const ymax = Math.ceil(Math.max(4, ...all.map(p => p.y)) + .3), ymin = Math.max(0, Math.floor(Math.min(...all.map(p => p.y)) - .5));
    const Wd = 760, H = 300, l = 44, r = 16, tp = 14, bt = 34;
    const X = d => l + (t1 === t0 ? (Wd - l - r) / 2 : (+day0(d) - t0) / (t1 - t0) * (Wd - l - r));
    const Y = v => tp + (ymax - v) / (ymax - ymin) * (H - tp - bt);
    let g = "";
    for (let v = ymin; v <= ymax; v++) g += `<line x1="${l}" x2="${Wd - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    const ticks = [...new Set(all.map(p => +day0(p.date)))];
    const step = Math.ceil(ticks.length / 8);
    ticks.filter((_, i) => i % step === 0).forEach(tk => g += `<text x="${X(new Date(tk))}" y="${H - 12}" text-anchor="middle">${fDs(new Date(tk))}</text>`);
    series.forEach(([, pts], si) => {
      const c = colors[si % colors.length];
      g += `<polyline fill="none" style="stroke:${c}" stroke-width="2.4" points="${pts.map(p => `${X(p.date)},${Y(p.y)}`).join(" ")}"/>`;
      pts.forEach(p => g += `<circle cx="${X(p.date)}" cy="${Y(p.y)}" r="5.5" style="fill:${p.bound ? "var(--card)" : c};stroke:${c}" stroke-width="2"><title>${fD(p.date)} : ${p.raw} ${p.unit}</title></circle>`);
    });
    return `<div class="panel"><p class="note">Échelle log₁₀. Point creux = sous le seuil de quantification (valeur « &lt; »). Les valeurs exactes sont listées sous le graphique.</p>
      <div style="overflow-x:auto"><svg class="chart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Charges virales">${g}</svg></div>
      <div class="legend">${series.map(([k], si) => `<span><i style="width:14px;height:4px;border-radius:2px;background:${colors[si % colors.length]};display:inline-block"></i>${esc(k)}</span>`).join("")}</div>
      ${series.map(([k, pts]) => `<p style="margin:10px 2px 0;font-size:13.5px"><b>${esc(k)}</b> : ${pts.map(p => `${fDs(p.date)} ${esc(p.raw)}${p.log ? " log" : " " + esc(p.unit)}`).join(" → ")}</p>`).join("")}</div>`;
  }

  /* ---------- 5. Synthèse CRH ---------- */
  function crh() {
    const o = ui.crh;
    return `<div class="panel">
      <div class="opts">
        <label>Présentation <select id="crhMode"><option value="chrono">Chronologique</option><option value="germe">Par germe</option><option value="prelev">Par type de prélèvement</option></select></label>
        <label><input type="checkbox" data-o="atb" ${o.atb ? "checked" : ""}> Antibiogrammes</label>
        <label><input type="checkbox" data-o="neg" ${o.neg ? "checked" : ""}> Détailler les négatifs</label>
        <label><input type="checkbox" data-o="port" ${o.port ? "checked" : ""}> Portage BMR/BHRe</label>
        <label><input type="checkbox" data-o="bio" ${o.bio ? "checked" : ""}> Biologie (CRP, PCT, leucocytes)</label>
      </div>
      <textarea id="crh" spellcheck="false"></textarea>
      <div class="opts" style="margin-top:10px"><button class="primary" id="crhCopy">📋 Copier pour le CRH</button><span id="crhMsg" class="note" style="margin:0"></span></div>
      <p class="note">Texte sans tableau, pour survivre au copier-coller dans le CRH. À relire et vérifier dans Orbis avant de l'utiliser.</p></div>`;
  }
  function bindCrh() {
    $("#crhMode").value = ui.crh.mode;
    $("#crhMode").addEventListener("change", e => { ui.crh.mode = e.target.value; $("#crh").value = crhText(); });
    $$("[data-o]").forEach(c => c.addEventListener("change", () => { ui.crh[c.dataset.o] = c.checked; $("#crh").value = crhText(); }));
    $("#crh").value = crhText();
    $("#crhCopy").addEventListener("click", async () => {
      const ta = $("#crh");
      try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand("copy"); }
      $("#crhMsg").textContent = "Copié ✓"; if (navigator.vibrate) navigator.vibrate(10);
      setTimeout(() => { const m = $("#crhMsg"); if (m) m.textContent = ""; }, 2000);
    });
  }
  const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
  const isoTxt = i => `${i.species}${[...i.mech, ...i.carba].length ? " (" + [...new Set([...i.mech, ...i.carba])].join(", ") + ")" : ""}`;
  const astTxt = i => {
    const R = i.ast.filter(a => a.cat === "R").map(a => lc(a.atb));
    const S = i.ast.filter(a => /^(S|SFP)$/.test(a.cat)).map(a => lc(a.atb) + (a.cat === "SFP" ? " (SFP)" : ""));
    return `      Antibiogramme : ${R.length ? "résistant à " + R.join(", ") : "aucune résistance"}${S.length ? " ; sensible à " + S.join(", ") : ""}.`;
  };
  function exTxt(es) {
    const e = es[0];
    const n = es.length; const npos = es.filter(x => x.status === "pos").length;
    const isos = [...new Map(es.flatMap(x => x.isolates).filter(i => !/flore/i.test(i.species)).map(i => [i.species, i])).values()];
    let res;
    const st = es.reduce((a, x) => RANK[x.status] > RANK[a] ? x.status : a, "annule");
    if (st === "pos") {
      res = isos.length ? (n > 1 ? `${npos}/${n} positifs à ` : "") + isos.map(isoTxt).join(", ") : es.flatMap(x => x.results.filter(r => r.pos).map(r => `${r.label} ${lc(r.value).replace(/\(ve\)/g, "")}`)).join(", ");
      const q = isos.map(i => i.qty).filter(Boolean)[0]; if (q && e.fam === 2) res += ` (${q})`;
    } else if (st === "encours") res = "en cours";
    else if (st === "pdf") res = "résultat dans le PDF Orbis";
    else if (st === "annule") res = "non réalisé" + (e.notes[0] ? ` (${e.notes[0]})` : "");
    else if (st === "rendu") res = e.conclusion || e.results.map(r => `${r.label} : ${r.value}`).join(", ");
    else res = (n > 1 ? `${n} négatifs` : "négatif") + (e.conclusion && !/n[ée]gati/i.test(e.conclusion) ? "" : "");
    const pc = es.flatMap(x => x.pcr.filter(p => p.log)).map(p => `${p.raw} log`); if (pc.length) res += ` — charge virale ${pc.join(", ")}`;
    let s = `${e.type}${e.site && e.fam === 0 ? " " + e.site : ""}${n > 1 ? ` (×${n})` : ""} : ${res}.`;
    if (ui.crh.atb && st === "pos") isos.filter(i => i.ast.length).forEach(i => s += `\n${astTxt(i)}`);
    return s;
  }
  function crhText() {
    const { exams, bio } = W(); const o = ui.crh; const out = [];
    out.push(`Microbiologie du ${fD(from)} au ${fD(to)} :`);
    const negByType = {};
    const keep = e => o.neg || e.status !== "neg";
    if (o.mode === "chrono") {
      const days = [...new Set(exams.map(e => dkey(e.date)))];
      for (const k of days) {
        const es = exams.filter(e => dkey(e.date) === k);
        const groups = [...new Set(es.map(e => e.type + "|" + (e.fam === 0 ? e.site : "")))];
        const lines = [];
        for (const g of groups) {
          const gs = es.filter(e => e.type + "|" + (e.fam === 0 ? e.site : "") === g);
          if (!gs.some(keep)) { gs.forEach(e => (negByType[e.type] = negByType[e.type] || []).push(e.date)); continue; }
          lines.push(exTxt(gs));
        }
        if (lines.length) out.push(`- ${fD(new Date(k + "T00:00"))} : ` + lines.join("\n  "));
      }
    } else if (o.mode === "germe") {
      const sp = {};
      for (const e of exams) for (const i of e.isolates) if (!/flore/i.test(i.species)) (sp[i.species] = sp[i.species] || []).push({ i, e });
      for (const [s, occ] of Object.entries(sp)) {
        const mech = [...new Set(occ.flatMap(x => [...x.i.mech, ...x.i.carba]))];
        out.push(`- ${s}${mech.length ? " (" + mech.join(", ") + ")" : ""} : ${[...new Set(occ.map(x => `${x.e.type} du ${fDs(x.e.date)}`))].join(", ")}.`);
        const withAst = occ.filter(x => x.i.ast.length);
        if (o.atb && withAst.length) {
          const last = withAst[withAst.length - 1].i, first = withAst[0].i;
          out.push(`  Dernier antibiogramme (${fD(last.date)}) :\n${astTxt(last)}`);
          const acq = first !== last ? last.ast.filter(a => a.cat === "R" && (first.ast.find(b => b.atb === a.atb) || {}).cat === "S").map(a => lc(a.atb)) : [];
          if (acq.length) out.push(`  Résistances acquises depuis le ${fD(first.date)} : ${acq.join(", ")}.`);
        }
      }
      const other = exams.filter(e => !e.isolates.length && e.status !== "neg");
      for (const e of other) out.push(`- ${fD(e.date)} : ${exTxt([e])}`);
      exams.filter(e => e.status === "neg").forEach(e => (negByType[e.type] = negByType[e.type] || []).push(e.date));
    } else {
      const types = [...new Set(exams.map(e => e.type))];
      for (const ty of types) {
        const es = exams.filter(e => e.type === ty);
        if (!es.some(keep)) { es.forEach(e => (negByType[ty] = negByType[ty] || []).push(e.date)); continue; }
        out.push(`- ${ty} :`);
        for (const e of es.filter(keep)) out.push(`  ${fD(e.date)} : ${exTxt([e]).replace(/^[^:]+: /, "")}`);
        const nn = es.filter(e => !keep(e)); if (nn.length) out.push(`  Négatifs : ${nn.map(e => fDs(e.date)).join(", ")}.`);
      }
    }
    const negT = Object.entries(negByType);
    if (negT.length) {
      out.push("");
      for (const [ty, ds] of negT) {
        const allNeg = exams.filter(e => e.type === ty).every(e => e.status === "neg");
        out.push(allNeg ? `${ty} : ${ds.length > 1 ? `tous négatifs (n = ${ds.length} : ${[...new Set(ds.map(fDs))].join(", ")})` : `négatif (${fDs(ds[0])})`}.` : `${ty} : négatif le ${[...new Set(ds.map(fDs))].join(", ")}.`);
      }
    }
    if (o.port) {
      const pos = data.portage.filter(m => m.status === "pos"), neg = data.portage.filter(m => m.status === "neg");
      out.push("", "Portage BMR/BHRe : " + (pos.length ? pos.map(m => `${m.l}${m.types.length ? " " + m.types.join(", ") : ""} positif depuis le ${fD(m.first.date)} (${m.first.why.split(" — ")[0]})`).join(" ; ") : "aucun portage identifié") + "." + (neg.length ? ` Recherches négatives : ${neg.map(m => m.l).join(", ")}.` : ""));
    }
    if (o.bio && bio.length) {
      const sum = k => { const p = bio.filter(b => b.k === k); if (!p.length) return null; const mx = p.reduce((a, b) => b.v > a.v ? b : a), la = p[p.length - 1];
        const d = data.BIO.find(b => b.k === k); return `${d.l} max ${nf(mx.v)} ${la.unit || d.u} (${fDs(mx.date)}), dernière ${nf(la.v)} (${fDs(la.date)})`; };
      const s = ["crp", "pct", "leuco"].map(sum).filter(Boolean);
      if (s.length) out.push("", "Biologie : " + s.join(" ; ") + ".");
    }
    return out.join("\n");
  }

  /* ---------- Pull-to-refresh (tactile uniquement) ---------- */
  const ptr = $("#ptr"); let y0 = null, x0 = 0, dy = 0;
  const okStart = el => !el.closest("textarea, .grid-wrap, .sheet, input, select, button, a, label, .isolist, .toolbar, .views");
  const reset = () => { y0 = null; ptr.style.transform = "translate(-50%, -60px)"; ptr.style.opacity = 0; };
  addEventListener("touchstart", e => { if (window.scrollY <= 0 && okStart(e.target)) { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; } }, { passive: true });
  addEventListener("touchmove", e => {
    if (y0 == null) return;
    const t = e.touches[0]; dy = t.clientY - y0;
    if (Math.abs(t.clientX - x0) > Math.abs(dy) || dy < 0) return reset(); // geste horizontal ou vers le haut : on annule
    ptr.style.opacity = 1; ptr.style.transform = `translate(-50%, ${Math.min(dy, 90) - 60}px) rotate(${dy * 3}deg)`;
  }, { passive: true });
  addEventListener("touchend", () => {
    if (y0 == null) return;
    if (dy > 85) { ptr.classList.add("spin"); ptr.style.transform = "translate(-50%, 20px)"; if (navigator.vibrate) navigator.vibrate(12); setTimeout(() => location.reload(), 350); y0 = null; }
    else reset();
  });
  addEventListener("touchcancel", reset);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (raw.value) run();
})();
