/* Microbio — analyse d'un copier-coller de comptes rendus Orbis (AP-HP).
   100 % local : aucune donnée n'est envoyée ni enregistrée.
   Exporte window.MicrobioParser (navigateur) ou module.exports (Node, pour les tests). */
(function (root) {
  "use strict";

  const SUP = { "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4, "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9 };
  const SUP_RE = "[⁰¹²³⁴⁵⁶⁷⁸⁹]+";
  const supToKey = s => s.split("").map(c => SUP[c]).join("");
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  const HEADER_RE = /^\s*(\d{6,})\s*¦\s*(\d{2})\/(\d{2})\/(\d{2,4})\s*¦/;
  const isCaps = s => /^[A-Z0-9ÉÈÀÂÊÎÔÛÇ][A-Z0-9ÉÈÀÂÊÎÔÛÇ '\-/.,:()]+$/.test(s) && /[A-Z]{3}/.test(s);
  const BIO_SECTION = /HEMATO|BIOCHIM|GAZ DU SANG|PHARMACO|HEMOSTASE|COAGULATION|IMMUNO-?CHIMIE|ENZYMO|HORMONO/;

  /* ---------- 1. Découpage en comptes rendus ---------- */
  function splitReports(text) {
    const lines = String(text).replace(/\r/g, "").replace(/ /g, " ").split("\n");
    const reports = [];
    let cur = null;
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(HEADER_RE);
      if (m) {
        let yyyy = m[4].length === 2 ? 2000 + Number(m[4]) : Number(m[4]);
        const time = ((lines[i + 1] || "").match(/¦\s*(\d{1,2})[:hH](\d{2})\s*¦/) || []);
        const status = ((lines[i + 2] || "").match(/¦\s*([A-Za-zÀ-ÿ ]+?)\s*¦/) || [])[1] || "";
        const hh = Number(time[1] || 0), mm = Number(time[2] || 0);
        cur = { num: m[1], date: new Date(yyyy, Number(m[3]) - 1, Number(m[2]), hh, mm),
          hasTime: !!time[1], status: status.trim(), lines: [], raw: [] };
        reports.push(cur);
        i += 2;
        continue;
      }
      if (!cur) continue; // tout ce qui précède le 1er compte rendu (en-tête patient éventuel) est ignoré
      cur.raw.push(lines[i]);
      if (/^-{3,}\s*$/.test(lines[i].trim())) continue;
      cur.lines.push(lines[i]);
    }
    return reports;
  }

  /* ---------- 2. Structure d'un compte rendu ---------- */
  function structure(rep) {
    // a) notes de bas de ligne : « ¹ texte complet »
    const notes = {};
    const body = [];
    for (const l of rep.lines) {
      const m = l.match(new RegExp("^(" + SUP_RE + ")\\s(.*)$"));
      if (m && !l.includes("¦")) notes[supToKey(m[1])] = m[2].trim();
      else body.push(l);
    }
    const expand = s => {
      const m = s.match(new RegExp("…(" + SUP_RE + ")\\s*$"));
      return m && notes[supToKey(m[1])] != null ? notes[supToKey(m[1])] : s.replace(/…$/, "");
    };
    // b) lignes de résultats et titres
    rep.rows = []; rep.texts = []; rep.sections = [];
    let section = "", sub = "", specimen = null;
    for (const raw of body) {
      const l = raw.replace(/\s+$/, "");
      if (!l.trim()) continue;
      if (l.includes("¦")) {
        const c = l.split("¦");
        if (/^\s*Analyse\s*$/.test(c[0]) || (c.length >= 3 && !c[0].trim() && !c[2].trim())) continue;
        let label = expand(c[0].trim());
        const unit = expand((c[1] || "").trim());
        let v = (c[2] || "").replace(/\s+$/, "");
        let flag = "";
        const fm = v.match(/\s(\+\+?|--?|\*\*|H|L)\s*$/);
        if (fm) { flag = fm[1].startsWith("+") || fm[1] === "H" ? "+" : fm[1].startsWith("-") || fm[1] === "L" ? "-" : "*"; v = v.slice(0, fm.index); }
        let value = expand(v.trim());
        const ref = (c[3] || "").trim();
        rep.rows.push({ section, sub, label, unit, value, flag, ref });
        continue;
      }
      const t = l.trim();
      if (!specimen && !isCaps(t) && /\(.*\)\s*$/.test(t) && !rep.rows.length && !section) {
        specimen = t; continue;
      }
      if (isCaps(t) && t.length > 3 && !/^CR - /.test(t)) { section = t; sub = ""; rep.sections.push(t); continue; }
      if (/^(Microbiologie|Biologie)$/i.test(t)) continue;
      // titre de sous-partie (ex. « Flacon hémoculture: Identification ») ou commentaire libre
      if (t.length < 70 && !/[.;]$/.test(t)) sub = t;
      else rep.texts.push({ section, sub, text: t });
    }
    rep.specimen = parseSpecimen(specimen);
    return rep;
  }

  function parseSpecimen(s) {
    if (!s) return { raw: "", nature: "", detail: "" };
    const t = s.replace(/^P[ée]l[èe]vement\s*:\s*|^Prélèvement\s*:\s*/i, "");
    const i = t.indexOf("(");
    const nature = (i > 0 ? t.slice(0, i) : t).replace(/\s*\([A-Z]+\)\s*$/, "").trim();
    let detail = i > 0 ? t.slice(i + 1).replace(/\)\s*$/, "") : "";
    detail = detail.split(",").map(x => x.replace(/"/g, "").trim()).filter(Boolean);
    // « Ecouvillonnage,Ecouvillonnage rectal » → garder le plus précis
    detail = detail.length > 1 ? detail[detail.length - 1] : (detail[0] || "");
    return { raw: s, nature, detail };
  }

  /* ---------- 3. Isolats & antibiogrammes ---------- */
  const ISO_RE = /^(\d{1,2})\.\s*([A-Z][a-z]+(?:\s+(?:spp?\.?|complexe|groupe|[a-z][a-z\-]+)){0,3})\s*(.*)$/;
  const MECH = { blse: /\bBLSE\b|BLSE/i, sarm: /^SARM$|PLP2a|mecA/i, case: /c[ée]phalosporinase/i };
  const CARBA = /^(KPC|OXA-?48(-like)?|VIM|IMP|NDM|OXA-?23|OXA-?24|OXA-?58)$/i;
  const SKIP_ATB = /^(Identification|Antibiogramme|Méthode|Recherche|Test|Galerie|Effectué|MALDI)/i;

  function cleanAtb(n) {
    return n.replace(/\s*\((?:[^)]*(?:µg|mg|UI|µg\/mL|\/)[^)]*)\)\s*/g, " ").replace(/\s+/g, " ").trim();
  }
  function parseIsolate(text) {
    const m = String(text).match(ISO_RE);
    if (!m) return null;
    let species = m[2].replace(/\s+(Présence|Absence|Culture)$/, "").trim();
    let rest = m[3];
    const ci = rest.indexOf(":");
    const qty = (ci >= 0 ? rest.slice(0, ci) : rest.split("[")[0]).replace(/Présence de/i, "").trim();
    const ast = []; const mech = []; let carba = []; let tested = false;
    const re = /\[([^\]]*)\]([^,\[]+)/g; let x;
    while ((x = re.exec(rest))) {
      const cat = x[1].trim(); const name = x[2].trim();
      if (/Antibiogramme/i.test(name)) tested = true;
      const cm = cat.match(/^(S|SFP|I|R|BNR|ZIT|V)(?:\s+([<>≤≥=]?\s*[\d.,]+))?$/);
      if (/^(Présence|Positif|Positive|Détecté)/i.test(cat)) {
        if (CARBA.test(name)) carba.push(name.toUpperCase().replace(/-?LIKE/, "").replace("OXA48", "OXA-48"));
        else if (!/carbap/i.test(name)) mech.push(name.replace(/\s*\+$/, "").trim());
        continue;
      }
      if (/^Négati|^Absence/i.test(cat)) continue;
      if (!cm || SKIP_ATB.test(name)) continue;
      if (cm[1] === "V") continue;
      ast.push({ atb: cleanAtb(name), cat: cm[1], cmi: cm[2] ? cm[2].replace(",", ".") : "" });
    }
    return { n: Number(m[1]), species, qty, ast, mech, carba, tested: tested || ast.length > 0 };
  }

  /* ---------- 4. Biologie (pancarte) ---------- */
  const BIO = [
    { k: "temp", l: "Température", u: "°C", re: /^Température( patient.*)?$/i, agg: "max", g: "Clinique" },
    { k: "leuco", l: "Leucocytes", u: "G/L", re: /^Leucocytes$/i, g: "Hématologie", sec: /HEMATO/ },
    { k: "pnn", l: "PNN", u: "G/L", re: /^(Polynucléaires neutrophiles|Neutrophiles|PNN)(\s*\(.*\))?$/i, g: "Hématologie" },
    { k: "lympho", l: "Lymphocytes", u: "G/L", re: /^Lymphocytes(\s*\(.*\))?$/i, g: "Hématologie", sec: /HEMATO/ },
    { k: "hb", l: "Hémoglobine", u: "g/dL", re: /^Hémoglobine$/i, g: "Hématologie" },
    { k: "plaq", l: "Plaquettes", u: "G/L", re: /^Plaquettes$/i, g: "Hématologie" },
    { k: "crp", l: "CRP", u: "mg/L", re: /^(CRP|Protéine C[ -]réactive)/i, g: "Inflammation" },
    { k: "pct", l: "Procalcitonine", u: "µg/L", re: /^Procalcitonine/i, g: "Inflammation" },
    { k: "creat", l: "Créatinine", u: "µmol/L", re: /^Créatinine$/i, g: "Rein", sec: /BIOCHIM/ },
    { k: "dfg", l: "DFG", u: "mL/min/1,73m²", re: /^(DFG|Débit de filtration|Clairance)/i, g: "Rein" },
    { k: "uree", l: "Urée", u: "mmol/L", re: /^Urée$/i, g: "Rein" },
    { k: "na", l: "Sodium", u: "mmol/L", re: /^Sodium$/i, g: "Ionogramme" },
    { k: "k", l: "Potassium", u: "mmol/L", re: /^Potassium$/i, g: "Ionogramme" },
    { k: "asat", l: "ASAT", u: "UI/L", re: /^ASAT/i, g: "Foie" },
    { k: "alat", l: "ALAT", u: "UI/L", re: /^ALAT/i, g: "Foie" },
    { k: "bili", l: "Bilirubine", u: "µmol/L", re: /^Bilirubine totale/i, g: "Foie" },
    { k: "ph", l: "pH", u: "", re: /^pH$/i, g: "Gaz du sang", agg: "min" },
    { k: "po2", l: "PaO₂", u: "mmHg", re: /^pO2$/i, g: "Gaz du sang", agg: "min" },
    { k: "pf", l: "PaO₂/FiO₂", u: "", g: "Gaz du sang", agg: "min", calc: true },
    { k: "lact", l: "Lactate", u: "mmol/L", re: /^Lactate$/i, g: "Gaz du sang", agg: "max" }
  ];
  const num = v => {
    const m = String(v).replace(",", ".").match(/([<>≤≥]?)\s*(-?\d+(?:\.\d+)?)/);
    return m ? { v: Number(m[2]), bound: m[1] } : null;
  };

  function extractBio(rep, out) {
    let fio2 = null, po2 = null;
    for (const r of rep.rows) {
      if (!BIO_SECTION.test(r.section) && !/^Température/i.test(r.label)) continue;
      if (/URINE|LCR|LIQUIDE/.test(r.section) || /urin/i.test(r.sub)) continue;
      if (/PHARMACO/.test(r.section)) continue;
      if (/^FiO2/i.test(r.label)) { const n = num(r.value); if (n) fio2 = n.v; continue; }
      const def = BIO.find(b => b.re && b.re.test(r.label) && (!b.sec || b.sec.test(r.section)));
      if (!def) continue;
      const n = num(r.value); if (!n) continue;
      if (def.k === "po2") po2 = n.v;
      out.push({ k: def.k, date: rep.date, v: n.v, raw: r.value, flag: r.flag, ref: r.ref, unit: r.unit || def.u, num: rep.num });
    }
    if (fio2 && po2) {
      const f = fio2 > 1 ? fio2 / 100 : fio2;
      out.push({ k: "pf", date: rep.date, v: Math.round(po2 / f), raw: `${po2}/${f}`, flag: po2 / f < 300 ? "-" : "", ref: "> 300", unit: "", num: rep.num, calc: true });
    }
    // Dosages d'antibiotiques
    let atb = null, poso = "";
    for (const r of rep.rows) {
      if (!/PHARMACO/.test(r.section)) continue;
      const m = r.sub.match(/^ATB\s*:\s*(.+)$/i);
      const mol = m ? m[1].trim() : null;
      if (mol !== atb) { atb = mol; poso = ""; }
      if (/^Posologie/i.test(r.label)) { poso = r.value; continue; }
      if (!atb) continue;
      if (norm(r.label).startsWith(norm(atb).slice(0, 6)) || /résiduel|pic|concentration/i.test(r.label)) {
        const n = num(r.value); if (!n) continue;
        const com = (rep.rows.find(x => x.sub === r.sub && /^Commentaire/i.test(x.label)) || {}).value || "";
        out.push({ k: "atb:" + atb, atb, date: rep.date, v: n.v, raw: r.value, flag: r.flag, unit: r.unit, poso, com, num: rep.num });
      }
    }
  }

  /* ---------- 5. Microbiologie ---------- */
  const FAM = ["Hémocultures & cathéters", "Respiratoire", "Urines", "LCR & liquides", "Autres prélèvements", "Dépistages BMR/BHRe", "PCR & charges virales", "Sérologies & antigènes"];

  function classify(rep) {
    const S = rep.sections.join(" | ");
    const sp = rep.specimen; const nat = norm(sp.nature); const det = norm(sp.detail);
    const ctx = (rep.rows.find(r => /^Contexte de pr/i.test(r.label)) || {}).value || "";
    const subs = rep.rows.map(r => r.sub).join(" | ");
    if (/narine|nasal/.test(det) || /SARM: Recherche|Recherche de SARM/i.test(subs)) return { fam: 5, type: "Dépistage SARM nasal" };
    if (/BMR_BHRE|BMR/i.test(ctx) || /BMR:|BHRe/i.test(subs) || /rectal/.test(det)) return { fam: 5, type: "Dépistage BMR/BHRe rectal" };
    if (/MATERIEL/.test(S) || /materiel non biologique|catheter/.test(nat)) return { fam: 0, type: "Culture de cathéter" };
    if (/BACTERIOLOGIE - SANG/.test(S) || (/^sang/.test(nat) && /h[ée]moculture/i.test(subs))) {
      const site = /cath/.test(det) ? "sur cathéter" : /p[ée]riph/.test(det) ? "périphérique" : sp.detail;
      return { fam: 0, type: "Hémoculture", site };
    }
    const culture = /BACTERIO|MYCOLOG|PARASITO/.test(S);
    if (/MOLECULAIRE/.test(S) && !culture) return { fam: 6, type: "PCR " + (sp.nature || "") };
    if (/broncho|respir/.test(nat)) return { fam: 1, type: sp.detail || "Respiratoire" };
    if (/URINE/.test(S) || /urine/.test(nat)) return { fam: 2, type: "ECBU", site: sp.detail };
    if (/LCR|cephalo|liquide c[ée]phalo/.test(nat + det + norm(S))) return { fam: 3, type: "LCR" };
    if (/MYCOLOGIE - SANG/.test(S) && rep.rows.some(r => /Cycle seuil|Ct\)/i.test(r.label))) return { fam: 6, type: "PCR fongique (sérum)" };
    if (/SEROLOGIE|ANTIGEN/.test(S) && !culture || /^serum/.test(nat)) return { fam: 7, type: "Sérologie / antigène" };
    if (/BRONCHO|broncho|respir|nasopharyn/.test(S + " " + nat)) return { fam: 1, type: sp.detail || "Respiratoire" };
    if (/articul|pleural|ascite|peritoneal/.test(det)) return { fam: 3, type: "Liquide " + sp.detail.replace(/^liquide\s*/i, "") };
    if (/per-op/.test(det + nat) || /per-op/.test(norm(sp.raw))) return { fam: 4, type: "Per-opératoire", site: sp.detail };
    if (/SELLES/.test(S) || /^selles/.test(nat)) return { fam: 4, type: "Coproculture" };
    const ext = rep.rows.find(r => /^Examen sous-trait/i.test(r.label));
    if (ext) return { fam: /s[ée]rolog/i.test(ext.value) ? 7 : 4, type: ext.value + " (sous-traité)" };
    return { fam: 4, type: [sp.nature, sp.detail].filter(Boolean).join(" · ") || "Autre examen" };
  }

  const POS_RE = /\b(positi(f|ve)|d[ée]tectable|d[ée]tect[ée]|pr[ée]sence)\b/i;
  const NEG_RE = /\b(n[ée]gati(f|ve)|ind[ée]tectable|non d[ée]tect|absence|st[ée]rile|culture n[ée]gative)/i;

  function analyseMicro(rep) {
    let c = classify(rep);
    if (c.fam === 6 || c.fam === 7) {
      const groups = [];
      for (const r of rep.rows) {
        if (/RENSEIGNEMENTS|RENS\. GENERAUX/.test(r.section) || !r.sub) continue;
        let g = groups.find(x => x.sub === r.sub); if (!g) groups.push(g = { sub: r.sub, rows: [] });
        g.rows.push(r);
      }
      const generic = /^(Recherche|Recherche spécifiques|Examen microscopique|Culture.*)$/i;
      if (groups.length === 1 && !generic.test(groups[0].sub)) c = Object.assign({}, c, { type: groups[0].sub });
      if (groups.some(g => generic.test(g.sub))) groups.length = 0;
      if (groups.length > 1) return groups.map(g => {
        const ex = analyseOne(Object.assign({}, rep, { rows: g.rows, texts: [] }), Object.assign({}, c, { type: g.sub }));
        return ex;
      });
    }
    return [analyseOne(rep, c)];
  }

  function analyseOne(rep, c) {
    const ex = { id: rep.num + "-" + c.type, num: rep.num, date: rep.date, fam: c.fam, type: c.type, site: c.site || "",
      specimen: rep.specimen.raw, status: "neg", isolates: [], results: [], notes: [], pcr: [], bmr: [], raw: rep.raw.join("\n"), partial: /partiel/i.test(rep.status) };
    // Non conformité / non réalisé
    const nc = rep.rows.find(r => /NON CONFORM/.test(r.section) || /non r[ée]alis|non effectu|annul/i.test(r.value));
    if (nc) { ex.status = "annule"; ex.notes.push(nc.value); }
    const relevant = rep.rows.filter(r => !/RENSEIGNEMENTS|RENS\. GENERAUX|ISOLEMENT|ATBG|EXAMENS EXTERNES/.test(r.section) && !/^(Code barre|Volume|Délai|Contexte|Antibiothérapie|Voie|Envoi|Commentaire|Site destinataire|Accusé|Attestation)/i.test(r.label));
    let pos = false, neg = false, any = false, pdf = false;
    for (const r of relevant) {
      if (/^PDF$/i.test(r.value) || /COMPTE-RENDU/.test(r.section)) { pdf = true; continue; }
      if (!r.value) continue;
      any = true;
      const iso = parseIsolate(r.value);
      if (iso && /identification|culture|^_$/i.test(r.sub + " " + r.label)) {
        ex.isolates.push(Object.assign(iso, { date: rep.date, num: rep.num, type: c.type, site: c.site || "" }));
        if (!/flore|commensal/i.test(iso.species)) pos = true;
        continue;
      }
      const lab = r.label === "_" || r.label === "." ? r.sub : r.label;
      // Dépistage BMR : lignes « Bacilles avec BLSE ¦ Positive »
      if (/BMR|BHRe|SARM/i.test(r.sub) && /recherche/i.test(r.sub)) ex.bmr.push({ label: r.label, value: r.value });
      // PCR quantitatives
      if (/MOLECULAIRE/.test(r.section) && /^(Quantification|soit en log|Charge virale)/i.test(r.label)) {
        const n = num(r.value);
        if (n) ex.pcr.push({ target: r.sub, log: /log/i.test(r.label + r.unit), v: n.v, bound: n.bound, raw: r.value, unit: r.unit });
        continue;
      }
      if (/^Résultat$/i.test(r.label) && POS_RE.test(r.value)) pos = true;
      else if (/^(Equivalent Gram|\.)$/.test(r.label) || /Ex\. direct|microscopique/i.test(r.sub)) { ex.results.push({ label: "Examen direct", value: r.value }); continue; }
      else if (/^Numération|^Leucocytes|^Hématies/i.test(r.label) || /Numération/i.test(r.sub)) { ex.results.push({ label: r.label, value: r.value, flag: r.flag }); continue; }
      if (/^Conclusion/i.test(r.label)) ex.conclusion = r.value;
      if (r.flag === "*" || (POS_RE.test(r.value) && !NEG_RE.test(r.value))) {
        if (!/^Résultat$/i.test(r.label)) ex.results.push({ label: lab, value: r.value, pos: true });
        if (!/BMR/.test(r.sub) || /positive/i.test(r.value)) pos = true;
      } else if (NEG_RE.test(r.value)) { neg = true; ex.results.push({ label: lab, value: r.value, neg: true }); }
      else if (!/^Résultat$/i.test(r.label)) ex.results.push({ label: lab, value: r.value });
    }
    for (const t of rep.texts) ex.notes.push(t.text);
    if (ex.status !== "annule") {
      if (pos && c.fam !== 7) ex.status = "pos";
      else if (ex.partial) ex.status = "encours";
      else if (!any && pdf) ex.status = "pdf";
      else if (!any) ex.status = "encours";
      else if (c.fam === 7) ex.status = /infection (aigu|r[ée]cente|active|en cours)|s[ée]roconversion|IgM positi/i.test(ex.conclusion || "") ? "pos" : "rendu";
      else ex.status = "neg";
    }
    if (pdf) ex.pdf = true;
    // libellé des cibles PCR et sérologies : une ligne par cible
    return ex;
  }

  /* ---------- 6. Portage BMR / BHRe ---------- */
  const MARKERS = [
    { k: "blse", l: "BLSE" }, { k: "carba", l: "Carbapénémase" }, { k: "erv", l: "ERV" },
    { k: "sarm", l: "SARM" }, { k: "pyo", l: "P. aeruginosa R" }, { k: "abri", l: "ABRI" }, { k: "cauris", l: "Candida auris" }
  ];
  function portage(exams) {
    const st = Object.fromEntries(MARKERS.map(m => [m.k, { pos: [], neg: [] }]));
    const add = (k, p, ex, why) => st[k][p ? "pos" : "neg"].push({ date: ex.date, type: ex.type, num: ex.num, why });
    for (const ex of exams) {
      for (const b of ex.bmr) {
        const l = norm(b.label); const p = /positi|presence/i.test(norm(b.value)); const n = /negati|absence/.test(norm(b.value));
        if (!p && !n) continue;
        const k = /blse/.test(l) ? "blse" : /carbap/.test(l) ? "carba" : /vanc|erv/.test(l) ? "erv" : /acinetobacter/.test(l) ? "abri" : /sarm|meticil|aureus/.test(l) ? "sarm" : /pseudomonas/.test(l) ? "pyo" : /auris/.test(l) ? "cauris" : null;
        if (k) add(k, p, ex, b.label + " : " + b.value);
      }
      const txt = norm(ex.results.map(r => r.value).join(" ") + " " + (ex.conclusion || ""));
      if (/absence de sarm/.test(txt)) add("sarm", false, ex, "Absence de SARM");
      if (/absence de bacterie multiresistante/.test(txt) && !ex.bmr.length) ["blse", "carba", "erv"].forEach(k => add(k, false, ex, "Absence de BMR"));
      for (const i of ex.isolates) {
        const R = a => i.ast.some(x => new RegExp("^" + a, "i").test(x.atb) && x.cat === "R");
        const why = `${i.species} — ${ex.type}`;
        if (i.mech.some(m => MECH.blse.test(m))) add("blse", true, ex, why + " (BLSE)");
        if (i.carba.length) add("carba", true, ex, why + " (" + i.carba.join(", ") + ")");
        if (/Staphylococcus aureus/.test(i.species) && (i.mech.some(m => MECH.sarm.test(m)) || R("Oxacilline") || R("Céfoxitine"))) add("sarm", true, ex, why);
        if (/Enterococcus/.test(i.species) && R("Vancomycine")) add("erv", true, ex, why);
        if (/Acinetobacter baumannii/.test(i.species) && (R("Imipénème") || R("Méropénème"))) add("abri", true, ex, why);
        if (/Pseudomonas aeruginosa/.test(i.species) && ["Ceftazidime", "Céfépime", "Pipéracilline", "Imipénème", "Méropénème"].filter(R).length >= 2) add("pyo", true, ex, why);
        if (/Candida auris/.test(i.species)) add("cauris", true, ex, why);
      }
    }
    return MARKERS.map(m => {
      const s = st[m.k];
      s.pos.sort((a, b) => a.date - b.date); s.neg.sort((a, b) => a.date - b.date);
      const types = m.k === "carba" ? [...new Set(s.pos.map(p => (p.why.match(/\(([^)]+)\)$/) || [])[1]).filter(Boolean))] : [];
      const status = s.pos.length ? "pos" : s.neg.length ? "neg" : "nd";
      return { ...m, status, first: s.pos[0], lastNeg: s.neg[s.neg.length - 1], nNeg: s.neg.length, types, proofs: [...s.pos, ...s.neg] };
    });
  }

  /* ---------- 7. Point d'entrée ---------- */
  function parse(text) {
    const reports = splitReports(text).map(structure);
    const bio = []; const exams = [];
    for (const rep of reports) {
      extractBio(rep, bio);
      const micro = rep.sections.some(s => !BIO_SECTION.test(s)) && rep.sections.some(s => /BACTERIO|VIROLOG|MYCOLOG|PARASITO|SEROLOG|MICROBIO|COMPTE-RENDU|EXAMENS EXTERNES|ANTIGEN/.test(s));
      if (micro) exams.push(...analyseMicro(rep));
    }
    exams.sort((a, b) => a.date - b.date);
    bio.sort((a, b) => a.date - b.date);
    // PCR : une ligne par cible
    const pcrSeries = {};
    for (const ex of exams) for (const p of ex.pcr) {
      const key = p.target || ex.type;
      (pcrSeries[key] = pcrSeries[key] || []).push({ date: ex.date, ...p, num: ex.num });
    }
    for (const k in pcrSeries) {
      // garder le log si disponible, sinon la valeur brute ; un point par compte rendu
      const byNum = {};
      for (const p of pcrSeries[k]) { if (!byNum[p.num] || p.log) byNum[p.num] = p; }
      pcrSeries[k] = Object.values(byNum).sort((a, b) => a.date - b.date);
    }
    const isolates = exams.flatMap(e => e.isolates);
    return { reports, bio, exams, isolates, portage: portage(exams), pcr: pcrSeries, BIO, FAM };
  }

  const api = { parse, parseIsolate, splitReports };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MicrobioParser = api;
})(typeof window !== "undefined" ? window : globalThis);
