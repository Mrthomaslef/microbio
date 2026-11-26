/* Microbio — contenu original rédigé à partir de recommandations publiques françaises
   (GPIP/SPILF « Antibiothérapie des infections bactériennes courantes de l'enfant »,
   HAS, CA-SFM/EUCAST, REMIC). Aide-mémoire : vérifier les recommandations en vigueur
   et le RCP avant toute prescription. */
window.MICROBIO_DATA = {
  version: "2026-11-26",

  /* ------------------------------------------------------------------ */
  infections: [
    {
      id: "oma", titre: "Otite moyenne aiguë purulente", systeme: "ORL", emoji: "👂",
      tags: ["otite", "oma", "orl", "tympan", "otalgie"],
      quand: "Antibiothérapie si < 2 ans, ou ≥ 2 ans symptomatique (fièvre élevée, otalgie intense). Surveillance possible ≥ 2 ans peu symptomatique (réévaluation 48–72 h).",
      germes: ["Pneumocoque", "H. influenzae", "M. catarrhalis"],
      premiere: [{ atb: "amoxicilline", dose: "80–90 mg/kg/j en 2 prises", duree: "10 j si < 2 ans · 5 j si ≥ 2 ans" }],
      alternatives: [
        { cas: "Syndrome otite-conjonctivite (H. influenzae)", atb: "amox-clav", dose: "80 mg/kg/j (amox.) en 2–3 prises" },
        { cas: "Allergie pénicilline sans contre-indication aux C3G", atb: "cefpodoxime", dose: "8 mg/kg/j en 2 prises" },
        { cas: "Contre-indication à toutes les bêtalactamines", atb: "cotrimoxazole", dose: "30 mg/kg/j de SMX en 2 prises" }
      ],
      alertes: ["Nourrisson < 3 mois : avis spécialisé.", "Échec à 48–72 h : réévaluer, discuter paracentèse."]
    },
    {
      id: "angine", titre: "Angine / scarlatine à streptocoque A", systeme: "ORL", emoji: "🗣️",
      tags: ["angine", "pharyngite", "scarlatine", "sga", "tdr", "streptocoque"],
      quand: "TDR positif chez l'enfant ≥ 3 ans. Pas de TDR ni d'antibiotique avant 3 ans (angines virales quasi exclusives).",
      germes: ["Streptocoque β-hémolytique du groupe A"],
      premiere: [{ atb: "amoxicilline", dose: "50 mg/kg/j en 2 prises (max 2 g/j)", duree: "6 j" }],
      alternatives: [
        { cas: "Allergie pénicilline sans contre-indication aux C3G", atb: "cefpodoxime", dose: "8 mg/kg/j en 2 prises — 5 j" },
        { cas: "Contre-indication à toutes les bêtalactamines", atb: "azithromycine", dose: "20 mg/kg/j en 1 prise — 3 j" }
      ],
      alertes: ["Recherche de complications : phlegmon péri-amygdalien, abcès rétropharyngé (torticolis, trismus)."]
    },
    {
      id: "sinusite", titre: "Sinusite aiguë maxillaire", systeme: "ORL", emoji: "👃",
      tags: ["sinusite", "rhinorrhée", "orl"],
      quand: "Forme aiguë sévère, ou rhinorrhée purulente persistante > 10 j sans amélioration, ou aggravation secondaire.",
      germes: ["Pneumocoque", "H. influenzae", "M. catarrhalis"],
      premiere: [{ atb: "amoxicilline", dose: "80–90 mg/kg/j en 2 prises", duree: "10 j" }],
      alternatives: [
        { cas: "Échec ou conjonctivite associée", atb: "amox-clav", dose: "80 mg/kg/j (amox.) en 2–3 prises" },
        { cas: "Allergie pénicilline sans CI aux C3G", atb: "cefpodoxime", dose: "8 mg/kg/j en 2 prises" }
      ],
      alertes: ["Ethmoïdite (œdème palpébral fébrile) : urgence, hospitalisation, imagerie."]
    },
    {
      id: "pac", titre: "Pneumonie aiguë communautaire", systeme: "Respiratoire", emoji: "🫁",
      tags: ["pneumonie", "pneumopathie", "pac", "toux", "fièvre", "poumon"],
      quand: "Diagnostic clinique ± radiographique. Avant 3 ans, majorité virale ; le pneumocoque reste la cible principale de l'antibiothérapie probabiliste.",
      germes: ["Pneumocoque", "M. pneumoniae (≥ 3 ans)", "Virus"],
      premiere: [{ atb: "amoxicilline", dose: "80 mg/kg/j en 2 à 3 prises (max 3 g/j)", duree: "5 j" }],
      alternatives: [
        { cas: "Suspicion de bactérie atypique (≥ 3 ans, début progressif)", atb: "clarithromycine", dose: "15 mg/kg/j en 2 prises — ou azithromycine 20 mg/kg/j 3 j" },
        { cas: "Allergie pénicilline sans CI aux C3G", atb: "ceftriaxone", dose: "50 mg/kg/j IV/IM (selon gravité) puis relais oral" }
      ],
      alertes: ["Pas d'amélioration à 48–72 h : réévaluer (épanchement pleural, germe atypique).", "Signes de gravité (SpO₂ < 92 %, détresse, nourrisson < 6 mois) : hospitalisation."]
    },
    {
      id: "coqueluche", titre: "Coqueluche", systeme: "Respiratoire", emoji: "😮‍💨",
      tags: ["coqueluche", "bordetella", "toux quinteuse", "chant du coq"],
      quand: "Toux quinteuse ≥ 7 j, PCR nasopharyngée positive ou contexte épidémique. Traitement aussi des contacts à risque (prophylaxie).",
      germes: ["Bordetella pertussis"],
      premiere: [{ atb: "azithromycine", dose: "20 mg/kg/j en 1 prise (max 500 mg)", duree: "3 j" }],
      alternatives: [{ cas: "Contre-indication aux macrolides (> 2 mois)", atb: "cotrimoxazole", dose: "30 mg/kg/j de SMX en 2 prises — 14 j" }],
      alertes: ["Nourrisson < 3 mois : hospitalisation (apnées, coqueluche maligne).", "Éviction collectivité : 3 j après début de l'azithromycine."]
    },
    {
      id: "pna", titre: "Pyélonéphrite aiguë", systeme: "Urinaire", emoji: "🫘",
      tags: ["pyélonéphrite", "pna", "ecbu", "infection urinaire", "fièvre", "rein"],
      quand: "Fièvre + bandelette (leucocytes/nitrites) puis ECBU par méthode fiable (sondage chez l'enfant non continent).",
      germes: ["E. coli (> 80 %)", "Proteus", "Klebsiella", "Entérocoque (rare)"],
      premiere: [
        { atb: "ceftriaxone", dose: "50 mg/kg/j IV ou IM en 1 injection (max 2 g)", duree: "2–4 j puis relais oral" },
        { atb: "amikacine", dose: "30 mg/kg/j IV en 1 perfusion (alternative, ou si BLSE suspectée)", duree: "2–4 j" }
      ],
      alternatives: [
        { cas: "Relais oral selon antibiogramme", atb: "cefixime", dose: "8 mg/kg/j en 2 prises — ou cotrimoxazole, amoxicilline si S" },
        { cas: "Forme non grave, enfant > 3 mois, antibiogramme connu", atb: "cefixime", dose: "Traitement oral d'emblée possible" }
      ],
      dureeTotale: "7 à 10 j au total",
      alertes: ["< 3 mois, sepsis, uropathie connue : hospitalisation.", "Bilan d'imagerie (échographie) selon âge et récidive."]
    },
    {
      id: "cystite", titre: "Cystite aiguë (fille > 3 ans)", systeme: "Urinaire", emoji: "💧",
      tags: ["cystite", "infection urinaire", "brûlures mictionnelles", "ecbu"],
      quand: "Signes urinaires sans fièvre. ECBU recommandé chez l'enfant (contrairement à la femme adulte).",
      germes: ["E. coli", "Proteus mirabilis"],
      premiere: [{ atb: "cotrimoxazole", dose: "30 mg/kg/j de SMX en 2 prises (selon antibiogramme)", duree: "5 j" }],
      alternatives: [
        { cas: "Selon antibiogramme", atb: "amoxicilline", dose: "50–100 mg/kg/j si souche S" },
        { cas: "Selon antibiogramme", atb: "cefixime", dose: "8 mg/kg/j en 2 prises" }
      ],
      alertes: ["Garçon ou récidive : rechercher une uropathie."]
    },
    {
      id: "meningite", titre: "Méningite bactérienne (suspicion)", systeme: "Neurologie", emoji: "🧠",
      tags: ["méningite", "purpura", "lcr", "ponction lombaire", "méningocoque", "pneumocoque"],
      quand: "URGENCE. Antibiothérapie dans l'heure ; ne pas retarder par l'imagerie. PL si pas de contre-indication.",
      germes: ["Pneumocoque", "Méningocoque", "S. agalactiae / E. coli (< 3 mois)", "H. influenzae b"],
      premiere: [
        { atb: "cefotaxime", dose: "300 mg/kg/j IV en 4 injections", duree: "selon germe" },
        { atb: "ceftriaxone", dose: "100 mg/kg/j IV en 1 ou 2 injections (max 4 g/j)", duree: "selon germe" }
      ],
      alternatives: [
        { cas: "Dexaméthasone (nourrisson > 3 mois, pneumocoque/Hib suspecté)", atb: "dexamethasone", dose: "0,15 mg/kg toutes les 6 h, 4 j — avant ou avec la 1re dose" },
        { cas: "< 3 mois : ajouter selon protocole local", atb: "gentamicine", dose: "Aminoside ± amoxicilline (Listeria)" }
      ],
      dureeTotale: "Méningocoque 4–7 j · Pneumocoque 10 j · SGB 14–21 j",
      alertes: ["Purpura fulminans : ceftriaxone 50–100 mg/kg IV/IM IMMÉDIATE, même au domicile.", "Méningocoque : déclaration obligatoire + prophylaxie des contacts (ARS)."]
    },
    {
      id: "fievre3m", titre: "Fièvre du nourrisson < 3 mois", systeme: "Général", emoji: "🍼",
      tags: ["fièvre", "nourrisson", "nouveau-né", "sepsis", "ibg"],
      quand: "Toute fièvre ≥ 38 °C avant 3 mois : examen, bilan (NFS, CRP, PCT, ECBU, hémoculture ± PL) selon âge et aspect clinique.",
      germes: ["E. coli", "S. agalactiae", "Listeria (rare)", "Entérocoque"],
      premiere: [{ atb: "cefotaxime", dose: "200 mg/kg/j IV en 3–4 injections (300 si méningite)", duree: "selon documentation" }],
      alternatives: [{ cas: "< 1 mois ou sepsis", atb: "gentamicine", dose: "5 mg/kg/j en 1 injection + discuter amoxicilline" }],
      alertes: ["Mauvaise tolérance, < 28 j : hospitalisation systématique."]
    },
    {
      id: "ioa", titre: "Infection ostéo-articulaire", systeme: "Ostéo-articulaire", emoji: "🦴",
      tags: ["arthrite", "ostéomyélite", "ostéoarthrite", "boiterie", "kingella", "staphylocoque"],
      quand: "Boiterie fébrile, refus d'appui, douleur osseuse. Hémocultures + ponction articulaire (flacon d'hémoculture + PCR Kingella).",
      germes: ["S. aureus", "Kingella kingae (6 mois–4 ans)", "SGA", "Pneumocoque"],
      premiere: [
        { atb: "cefazoline", dose: "150 mg/kg/j IV en 3–4 injections (max 6 g/j)", duree: "relais oral précoce (48–72 h si apyrexie)" },
        { atb: "amox-clav", dose: "150 mg/kg/j IV (amox.) en 3–4 injections", duree: "alternative" }
      ],
      alternatives: [
        { cas: "Relais oral", atb: "cefalexine", dose: "150 mg/kg/j en 3–4 prises" },
        { cas: "Relais oral", atb: "amox-clav", dose: "80–100 mg/kg/j (amox.) en 3 prises" },
        { cas: "Sepsis grave / SARM / PVL", atb: "vancomycine", dose: "Avis infectiologue (+ clindamycine anti-toxinique)" }
      ],
      dureeTotale: "Arthrite ≈ 2 semaines · Ostéomyélite ≈ 3 semaines",
      alertes: ["Arthrite septique de hanche : avis orthopédique en urgence (lavage)."]
    },
    {
      id: "impetigo", titre: "Impétigo", systeme: "Peau", emoji: "🩹",
      tags: ["impétigo", "peau", "croûtes", "staphylocoque", "streptocoque"],
      quand: "Localisé (< 2 % de surface, < 6 lésions) : traitement local. Étendu ou ecthyma : antibiothérapie orale.",
      germes: ["S. aureus", "SGA"],
      premiere: [{ atb: "mupirocine", dose: "Pommade 2–3 fois/j (forme localisée)", duree: "5 j" }],
      alternatives: [
        { cas: "Forme étendue", atb: "cefadroxil", dose: "100 mg/kg/j en 2 prises (max 3 g/j) — 7 j" },
        { cas: "Forme étendue", atb: "amox-clav", dose: "80 mg/kg/j (amox.) en 2–3 prises — 7 j" },
        { cas: "Allergie bêtalactamines", atb: "josamycine", dose: "50 mg/kg/j en 2 prises — 7 j" }
      ],
      alertes: ["Lavage eau + savon ; éviction collectivité si lésions non couvertes."]
    },
    {
      id: "dhb", titre: "Dermohypodermite / cellulite", systeme: "Peau", emoji: "🔥",
      tags: ["cellulite", "érysipèle", "dermohypodermite", "peau", "varicelle"],
      quand: "Placard inflammatoire fébrile. Rechercher une porte d'entrée (varicelle, plaie, morsure).",
      germes: ["SGA", "S. aureus"],
      premiere: [{ atb: "amox-clav", dose: "80 mg/kg/j (amox.) en 3 prises (max 3 g/j)", duree: "7 j" }],
      alternatives: [{ cas: "Forme grave / fasciite suspectée", atb: "amox-clav", dose: "IV 150 mg/kg/j + clindamycine — CHIRURGIE" }],
      alertes: ["Douleur disproportionnée, nécrose, choc : fasciite nécrosante = urgence chirurgicale.", "Pas d'AINS dans la varicelle."]
    },
    {
      id: "shigellose", titre: "Diarrhée bactérienne invasive", systeme: "Digestif", emoji: "🦠",
      tags: ["diarrhée", "shigella", "salmonelle", "campylobacter", "coproculture", "dysenterie"],
      quand: "Antibiotique si syndrome dysentérique sévère, terrain à risque ou shigellose documentée. Réhydratation avant tout.",
      germes: ["Shigella", "Salmonella", "Campylobacter"],
      premiere: [{ atb: "azithromycine", dose: "20 mg/kg/j en 1 prise", duree: "3 j" }],
      alternatives: [{ cas: "Forme sévère / bactériémie", atb: "ceftriaxone", dose: "50 mg/kg/j IV en 1 injection — 3–5 j" }],
      alertes: ["Salmonellose mineure non compliquée : pas d'antibiotique (portage prolongé).", "STEC/E. coli entérohémorragique : surveillance SHU, antibiotiques déconseillés."]
    }
  ],

  /* ------------------------------------------------------------------ */
  /* Molécules — posologies pédiatriques usuelles (mg/kg/j), max adulte/j */
  antibiotiques: [
    { id: "amoxicilline", nom: "Amoxicilline", classe: "Pénicilline A", voie: "PO", mgkgj: [50, 80, 90, 100], defaut: 80, prises: 2, maxj: 3000, formes: [{ label: "Susp. 125 mg/5 mL", mgml: 25 }, { label: "Susp. 250 mg/5 mL", mgml: 50 }, { label: "Susp. 500 mg/5 mL", mgml: 100 }], note: "Pipette graduée en kg : dose par prise exprimée « en kg de poids »." },
    { id: "amox-clav", nom: "Amoxicilline + ac. clavulanique", classe: "Pénicilline + inhibiteur", voie: "PO", mgkgj: [80, 100], defaut: 80, prises: 3, maxj: 3000, formes: [{ label: "Susp. enfant 100/12,5 mg/mL", mgml: 100 }], note: "Dose exprimée en amoxicilline. Forme 8:1 en pédiatrie." },
    { id: "cefpodoxime", nom: "Cefpodoxime", classe: "C3G orale", voie: "PO", mgkgj: [8], defaut: 8, prises: 2, maxj: 400, formes: [{ label: "Susp. 40 mg/5 mL", mgml: 8 }] },
    { id: "cefixime", nom: "Céfixime", classe: "C3G orale", voie: "PO", mgkgj: [8], defaut: 8, prises: 2, maxj: 400, formes: [{ label: "Susp. nourrisson 40 mg/5 mL", mgml: 8 }, { label: "Susp. enfant 100 mg/5 mL", mgml: 20 }] },
    { id: "cefalexine", nom: "Céfalexine", classe: "C1G orale", voie: "PO", mgkgj: [100, 150], defaut: 150, prises: 3, maxj: 4000, formes: [{ label: "Susp. 250 mg/5 mL", mgml: 50 }] },
    { id: "cefadroxil", nom: "Céfadroxil", classe: "C1G orale", voie: "PO", mgkgj: [100], defaut: 100, prises: 2, maxj: 3000, formes: [{ label: "Susp. 500 mg/5 mL", mgml: 100 }] },
    { id: "azithromycine", nom: "Azithromycine", classe: "Macrolide", voie: "PO", mgkgj: [20], defaut: 20, prises: 1, maxj: 500, formes: [{ label: "Susp. 40 mg/mL", mgml: 40 }], note: "Traitement court : 3 jours." },
    { id: "clarithromycine", nom: "Clarithromycine", classe: "Macrolide", voie: "PO", mgkgj: [15], defaut: 15, prises: 2, maxj: 1000, formes: [{ label: "Susp. 25 mg/mL", mgml: 25 }, { label: "Susp. 50 mg/mL", mgml: 50 }], note: "Nombreuses interactions (CYP3A4)." },
    { id: "josamycine", nom: "Josamycine", classe: "Macrolide", voie: "PO", mgkgj: [50], defaut: 50, prises: 2, maxj: 2000, formes: [{ label: "Susp. 250 mg/5 mL", mgml: 50 }, { label: "Susp. 500 mg/5 mL", mgml: 100 }] },
    { id: "cotrimoxazole", nom: "Cotrimoxazole (SMX-TMP)", classe: "Sulfamide", voie: "PO", mgkgj: [30], defaut: 30, prises: 2, maxj: 1600, formes: [{ label: "Susp. 200/40 mg par 5 mL", mgml: 40 }], note: "Dose exprimée en sulfaméthoxazole. Contre-indiqué < 1 mois." },
    { id: "metronidazole", nom: "Métronidazole", classe: "Nitro-imidazolé", voie: "PO/IV", mgkgj: [30], defaut: 30, prises: 3, maxj: 1500, formes: [{ label: "Susp. 125 mg/5 mL", mgml: 25 }] },
    { id: "ceftriaxone", nom: "Ceftriaxone", classe: "C3G injectable", voie: "IV/IM", mgkgj: [50, 100], defaut: 50, prises: 1, maxj: 2000, maxjAlt: { seuil: 100, max: 4000 }, formes: [], note: "100 mg/kg/j (max 4 g) en cas de méningite." },
    { id: "cefotaxime", nom: "Céfotaxime", classe: "C3G injectable", voie: "IV", mgkgj: [100, 200, 300], defaut: 200, prises: 4, maxj: 12000, formes: [] },
    { id: "cefazoline", nom: "Céfazoline", classe: "C1G injectable", voie: "IV", mgkgj: [100, 150], defaut: 150, prises: 3, maxj: 6000, formes: [] },
    { id: "amikacine", nom: "Amikacine", classe: "Aminoside", voie: "IV", mgkgj: [20, 30], defaut: 30, prises: 1, maxj: null, formes: [], note: "Dosage du pic/résiduel si > 3 j ou insuffisance rénale." },
    { id: "gentamicine", nom: "Gentamicine", classe: "Aminoside", voie: "IV", mgkgj: [5], defaut: 5, prises: 1, maxj: null, formes: [], note: "Surveillance fonction rénale ; dosages." },
    { id: "vancomycine", nom: "Vancomycine", classe: "Glycopeptide", voie: "IV", mgkgj: [60], defaut: 60, prises: 4, maxj: null, formes: [], note: "Dose de charge 15 mg/kg puis 60 mg/kg/j (continu ou 4 inj.). Adapter aux dosages." },
    { id: "mupirocine", nom: "Mupirocine", classe: "Topique", voie: "Local", mgkgj: [], defaut: null, prises: 3, maxj: null, formes: [], note: "Pommade 2–3 applications/j, 5 j." },
    { id: "dexamethasone", nom: "Dexaméthasone", classe: "Corticoïde (adjuvant)", voie: "IV", mgkgj: [0.6], defaut: 0.6, prises: 4, maxj: 40, formes: [], note: "0,15 mg/kg toutes les 6 h pendant 4 j (méningite)." }
  ],

  /* ------------------------------------------------------------------ */
  bacteries: [
    { id: "sga", nom: "Streptococcus pyogenes (SGA)", gram: "+", forme: "Cocci en chaînettes", tags: ["streptocoque a", "angine", "scarlatine", "erysipele"],
      resNat: ["Aminosides (bas niveau)"], ttt: "Amoxicilline (sensibilité constante aux pénicillines).", points: ["Résistance aux macrolides ≈ 5–10 % : prélever si macrolide.", "Formes invasives (choc toxique, fasciite) : + clindamycine anti-toxinique."] },
    { id: "sgb", nom: "Streptococcus agalactiae (SGB)", gram: "+", forme: "Cocci en chaînettes", tags: ["streptocoque b", "nouveau-né", "néonatal"],
      resNat: ["Aminosides (bas niveau)", "Quinolones (bas niveau)"], ttt: "Amoxicilline (± gentamicine en synergie chez le nouveau-né).", points: ["1re cause d'infection néonatale précoce.", "Dépistage vaginal à 34–38 SA."] },
    { id: "pneumo", nom: "Streptococcus pneumoniae", gram: "+", forme: "Diplocoques lancéolés", tags: ["pneumocoque", "otite", "pneumonie", "méningite", "psdp"],
      resNat: ["Aminosides (bas niveau)"], ttt: "Amoxicilline à forte dose (80–100 mg/kg/j) ; C3G injectable si méningite.", points: ["PSDP : dépistage par oxacilline → CMI amoxicilline/C3G.", "Résistance fréquente aux macrolides (≈ 25 %) et au cotrimoxazole."] },
    { id: "saureus", nom: "Staphylococcus aureus", gram: "+", forme: "Cocci en amas", tags: ["staphylocoque", "sams", "sarm", "pvl", "ostéomyélite"],
      resNat: ["Aucune résistance naturelle notable (sauf aztréonam, colistine)"], ttt: "SAMS : céfazoline IV, céfalexine/amox-clav PO, (cl)oxacilline. SARM : vancomycine, avis.", points: ["Pénicillinase quasi constante → amoxicilline seule inactive.", "Céfoxitine R = SARM = résistance à toutes les bêtalactamines (sauf ceftaroline/ceftobiprole).", "Toxine PVL : formes nécrosantes, ajouter un anti-toxinique (clindamycine, linézolide)."] },
    { id: "efaecalis", nom: "Enterococcus faecalis", gram: "+", forme: "Cocci en chaînettes courtes", tags: ["entérocoque", "infection urinaire", "endocardite"],
      resNat: ["TOUTES les céphalosporines", "Aminosides (bas niveau)", "Clindamycine", "Cotrimoxazole (in vivo)"], ttt: "Amoxicilline (± gentamicine en synergie si endocardite).", points: ["Penser à l'entérocoque si ECBU sous C3G toujours positif.", "E. faecium : souvent R amoxicilline → glycopeptides ; ERV = BHRe."] },
    { id: "listeria", nom: "Listeria monocytogenes", gram: "+", forme: "Bacille", tags: ["listeria", "nouveau-né", "méningite", "grossesse"],
      resNat: ["TOUTES les céphalosporines", "Fosfomycine", "Quinolones (bas niveau)"], ttt: "Amoxicilline + gentamicine.", points: ["Pourquoi l'amoxicilline est ajoutée chez le nouveau-né / immunodéprimé : les C3G sont inactives."] },
    { id: "ecoli", nom: "Escherichia coli", gram: "−", forme: "Bacille (entérobactérie)", tags: ["e. coli", "ecbu", "pyélonéphrite", "blse", "entérobactérie"],
      resNat: ["Aucune (groupe 1 : sauvage S aux bêtalactamines)"], ttt: "Selon antibiogramme ; C3G en probabiliste dans la PNA.", points: ["Résistance acquise fréquente : amoxicilline (~50 %), cotrimoxazole (~20 %).", "BLSE : synergie « bouchon de champagne » C3G / ac. clavulanique.", "E. coli entérohémorragique (STEC) : risque de SHU."] },
    { id: "klebsiella", nom: "Klebsiella pneumoniae", gram: "−", forme: "Bacille (entérobactérie)", tags: ["klebsielle", "blse", "epc", "carbapénèmase"],
      resNat: ["Amoxicilline", "Ticarcilline"], ttt: "Selon antibiogramme.", points: ["Groupe 2 : pénicillinase chromosomique bas niveau.", "Réservoir majeur de BLSE et de carbapénèmases (OXA-48, KPC, NDM)."] },
    { id: "ampc", nom: "Enterobacter cloacae · Klebsiella aerogenes · Citrobacter freundii · Serratia · Morganella", gram: "−", forme: "Bacilles (entérobactéries groupe 3)", tags: ["enterobacter", "citrobacter", "serratia", "morganella", "ampc", "céphalosporinase"],
      resNat: ["Amoxicilline", "Amox-clav", "C1G/C2G (céfalexine, céfazoline)"], ttt: "Éviter les C3G même si S (risque de sélection de mutants hyperproducteurs) ; céfépime, carbapénème ou non-bêtalactamine selon antibiogramme.", points: ["Céphalosporinase AmpC inductible → résistance aux C3G possible en cours de traitement.", "Serratia et Morganella : R colistine naturelle aussi."] },
    { id: "proteus", nom: "Proteus mirabilis", gram: "−", forme: "Bacille (entérobactérie)", tags: ["proteus", "infection urinaire", "lithiase"],
      resNat: ["Colistine", "Tétracyclines / tigécycline", "Nitrofurantoïne"], ttt: "Souvent S amoxicilline ; selon antibiogramme.", points: ["Uréase : lithiases phospho-ammoniaco-magnésiennes (pH urinaire alcalin)."] },
    { id: "pseudo", nom: "Pseudomonas aeruginosa", gram: "−", forme: "Bacille non fermentant", tags: ["pyocyanique", "pseudomonas", "mucoviscidose"],
      resNat: ["Amoxicilline ± clav.", "C1G, C2G, ceftriaxone, céfotaxime", "Ertapénème", "Cotrimoxazole", "Tétracyclines"], ttt: "Pipéracilline-tazobactam, ceftazidime, céfépime, méropénème, ± amikacine ; ciprofloxacine (seule molécule orale).", points: ["Mucoviscidose : colonisation chronique, protocoles spécifiques.", "Otite externe, infection sur matériel, brûlés."] },
    { id: "steno", nom: "Stenotrophomonas maltophilia", gram: "−", forme: "Bacille non fermentant", tags: ["stenotrophomonas"],
      resNat: ["Carbapénèmes", "Aminosides", "Majorité des bêtalactamines"], ttt: "Cotrimoxazole.", points: ["Sélectionné par les carbapénèmes (réanimation, mucoviscidose)."] },
    { id: "hflu", nom: "Haemophilus influenzae", gram: "−", forme: "Coccobacille", tags: ["haemophilus", "otite", "conjonctivite", "épiglottite"],
      resNat: ["Macrolides (bas niveau, activité faible)"], ttt: "Amoxicilline si S ; amox-clav si bêtalactamase (≈ 20 %) ; C3G.", points: ["Syndrome otite-conjonctivite → amox-clav.", "Hib invasif devenu rare grâce à la vaccination."] },
    { id: "mcat", nom: "Moraxella catarrhalis", gram: "−", forme: "Diplocoque", tags: ["moraxella", "otite", "sinusite"],
      resNat: ["Triméthoprime", "Clindamycine"], ttt: "Amox-clav, C3G orale (bêtalactamase > 90 %).", points: ["Rarement en cause d'échec isolé de l'amoxicilline dans l'OMA."] },
    { id: "nmen", nom: "Neisseria meningitidis", gram: "−", forme: "Diplocoque « en grain de café »", tags: ["méningocoque", "purpura", "méningite"],
      resNat: ["Colistine", "Triméthoprime", "Vancomycine"], ttt: "C3G injectable (ceftriaxone, céfotaxime).", points: ["Déclaration obligatoire ; prophylaxie des contacts : rifampicine ou ciprofloxacine (dose unique)."] },
    { id: "kingella", nom: "Kingella kingae", gram: "−", forme: "Coccobacille", tags: ["kingella", "arthrite", "ostéomyélite"],
      resNat: ["Glycopeptides (vancomycine)", "Clindamycine (activité variable)"], ttt: "Bêtalactamines : amoxicilline, céfazoline, amox-clav.", points: ["1re cause d'IOA entre 6 mois et 4 ans.", "Culture difficile : liquide articulaire en flacon d'hémoculture + PCR spécifique."] },
    { id: "salmo", nom: "Salmonella (non typhiques)", gram: "−", forme: "Bacille (entérobactérie)", tags: ["salmonelle", "diarrhée", "typhoïde"],
      resNat: ["C1G/C2G, aminosides (inactifs in vivo)"], ttt: "Pas d'antibiotique si forme simple ; C3G ou azithromycine si forme grave / terrain à risque.", points: ["Ostéomyélite à Salmonella : drépanocytose."] },
    { id: "shigella", nom: "Shigella", gram: "−", forme: "Bacille (entérobactérie)", tags: ["shigella", "dysenterie"],
      resNat: ["Aucune notable"], ttt: "Azithromycine 3 j ; ceftriaxone si forme sévère.", points: ["Très contagieux (faible inoculum) ; déclaration en collectivité."] },
    { id: "campy", nom: "Campylobacter jejuni", gram: "−", forme: "Bacille incurvé", tags: ["campylobacter", "diarrhée"],
      resNat: ["Triméthoprime", "Vancomycine", "Céphalosporines (souvent)"], ttt: "Azithromycine si forme sévère.", points: ["Résistance aux quinolones > 50 % en France.", "Complication rare : syndrome de Guillain-Barré."] },
    { id: "myco", nom: "Mycoplasma pneumoniae", gram: "·", forme: "Sans paroi", tags: ["mycoplasme", "pneumonie atypique"],
      resNat: ["TOUTES les bêtalactamines (pas de paroi)", "Glycopeptides", "Fosfomycine"], ttt: "Macrolide (azithromycine, clarithromycine) ; doxycycline > 8 ans.", points: ["Enfant d'âge scolaire, toux persistante, atteinte extra-pulmonaire (éruption, mucosite)."] },
    { id: "bordetella", nom: "Bordetella pertussis", gram: "−", forme: "Coccobacille", tags: ["coqueluche", "bordetella"],
      resNat: ["Céphalosporines (inactives in vivo)"], ttt: "Azithromycine ; cotrimoxazole si CI.", points: ["Diagnostic : PCR nasopharyngée dans les 3 premières semaines de toux."] }
  ],

  /* ------------------------------------------------------------------ */
  antibiogramme: [
    { titre: "Catégories cliniques (EUCAST/CA-SFM)", contenu: ["S : Sensible à posologie standard.", "SFP : Sensible à Forte Posologie (ex-« I ») → utilisable à dose augmentée ou en site concentré.", "R : Résistant.", "Toujours vérifier la cohérence avec les résistances naturelles."] },
    { titre: "BLSE (entérobactéries)", contenu: ["R amoxicilline, C3G (ceftriaxone, céfotaxime, ceftazidime) et souvent quinolones/cotrimoxazole.", "Synergie « bouchon de champagne » entre C3G et ac. clavulanique.", "Souvent S : carbapénèmes, amikacine, (pipé-tazo, céfoxitine, témocilline selon cas).", "Précautions contact complémentaires (BMR)."] },
    { titre: "AmpC hyperproduite", contenu: ["Entérobactéries groupe 3 (Enterobacter, C. freundii, Serratia…).", "R C3G, S céfépime le plus souvent, pas de synergie avec le clavulanate (sauf cloxacilline).", "Ne pas traiter par C3G une souche groupe 3 même si S (sélection)."] },
    { titre: "Carbapénémase (EPC)", contenu: ["Diminution de sensibilité à l'ertapénème/méropénème → confirmation au laboratoire (OXA-48, KPC, NDM, VIM…).", "BHRe : isolement, signalement EOH, dépistage des contacts.", "Avis infectiologue systématique."] },
    { titre: "SARM", contenu: ["Céfoxitine R (ou PBP2a/mecA +) = résistance à toutes les bêtalactamines (sauf ceftaroline/ceftobiprole).", "Options : vancomycine, linézolide, cotrimoxazole, clindamycine, doxycycline selon antibiogramme.", "Lire la clindamycine : phénotype MLSb inductible (test D) → ne pas utiliser."] },
    { titre: "Pneumocoque de sensibilité diminuée (PSDP)", contenu: ["Dépistage par disque d'oxacilline ; si diminué → CMI amoxicilline, céfotaxime/ceftriaxone.", "La plupart des PSDP restent sensibles à l'amoxicilline à forte dose (hors méningite)."] },
    { titre: "Entérocoque", contenu: ["Résistance naturelle à toutes les céphalosporines.", "Haut niveau de résistance à la gentamicine → perte de la synergie.", "ERV (vanA/vanB) = BHRe."] },
    { titre: "Pièges fréquents", contenu: ["Klebsielle « S amoxicilline » = erreur (résistance naturelle).", "Listeria et entérocoque : ne pas rendre de C3G.", "Pseudomonas : ceftriaxone/céfotaxime/ertapénème inactifs.", "Une souche R à l'amox-clav mais S aux C3G : penser pénicillinase haut niveau ou céphalosporinase bas niveau."] }
  ],

  /* ------------------------------------------------------------------ */
  prelevements: [
    { id: "ecbu", titre: "ECBU", emoji: "🧪", tags: ["ecbu", "urine", "infection urinaire", "sondage", "poche"],
      technique: ["Toilette soigneuse du méat (antiseptique doux, rinçage).", "Enfant continent : milieu de jet.", "Nourrisson / non continent : sondage aller-retour (ou ponction sus-pubienne).", "Poche urinaire : seulement si négatif utile (VPN) ; changer toutes les 30 min, jamais pour poser seule un diagnostic positif."],
      conservation: "≤ 2 h à température ambiante, ou ≤ 24 h à + 4 °C (ou tube avec acide borique).",
      interpretation: ["Leucocyturie significative : ≥ 10⁴/mL (≥ 10/mm³).", "Bactériurie : sondage/PSP ≥ 10³ UFC/mL ; milieu de jet ≥ 10⁴ (E. coli) à ≥ 10⁵ UFC/mL (autres).", "≥ 2 espèces bactériennes : contamination probable, refaire.", "Leucocyturie sans bactérie : antibiotique préalable, BK, lithiase, vulvite."] },
    { id: "bu", titre: "Bandelette urinaire", emoji: "🎨", tags: ["bandelette", "bu", "nitrites", "leucocytes"],
      technique: ["Urine fraîche, lecture au temps indiqué par le fabricant."],
      conservation: "Lecture immédiate.",
      interpretation: ["Leucocytes ET nitrites négatifs : forte VPN (sauf nourrisson < 3 mois).", "Nitrites souvent faux négatifs chez le nourrisson (mictions fréquentes) et pour entérocoque / Pseudomonas / staphylocoque.", "Toute BU positive fébrile → ECBU avant antibiotique."] },
    { id: "hemoc", titre: "Hémocultures", emoji: "🩸", tags: ["hémoculture", "sang", "bactériémie", "sepsis"],
      technique: ["Avant toute antibiothérapie, asepsie rigoureuse (chlorhexidine alcoolique, flacon désinfecté).", "Flacons pédiatriques (aérobie).", "Volume = facteur clé : ≈ 1 mL minimum chez le nouveau-né ; ≈ 1 mL par année d'âge chez l'enfant, sans dépasser la capacité du flacon (souvent 4–5 mL pédiatrique, 10 mL adulte).", "Ne pas « purger » le cathéter avant prélèvement si suspicion d'infection de cathéter (prélèvement couplé central/périphérique)."],
      conservation: "Température ambiante, acheminement < 2 h. Ne jamais réfrigérer.",
      interpretation: ["Positivité habituelle en 12–48 h ; l'incubation dure 5 j.", "Staphylocoque à coagulase négative / corynébactérie sur 1 seul flacon : contamination probable.", "S. aureus ou Candida : toujours significatif."] },
    { id: "lcr", titre: "Liquide céphalorachidien (PL)", emoji: "🧠", tags: ["lcr", "ponction lombaire", "méningite"],
      technique: ["3 à 4 tubes stériles : bactériologie, biochimie, virologie (PCR entérovirus/HSV), ± réserve.", "Hémocultures simultanées et glycémie capillaire (rapport glycorachie/glycémie)."],
      conservation: "Acheminement IMMÉDIAT à température ambiante — jamais au réfrigérateur (méningocoque fragile).",
      interpretation: ["Normal enfant : < 5–10 leucocytes/mm³ (nouveau-né : < 20–30).", "Bactérien : PNN prédominants, protéinorachie > 1 g/L, glycorachie/glycémie < 0,4, lactate > 3,5 mmol/L.", "Viral : lymphocytes, protéines < 1 g/L, glucose normal.", "Score de Méningite Bactérienne (BMS) : aide si examen direct négatif."] },
    { id: "articulaire", titre: "Liquide articulaire / os", emoji: "🦴", tags: ["arthrite", "ponction articulaire", "kingella", "ostéomyélite"],
      technique: ["Tube stérile (examen direct, cytologie, cristaux si grand enfant).", "Ensemencement direct en flacon d'hémoculture (meilleure culture de Kingella).", "PCR Kingella kingae (± ARN 16S) sur le liquide."],
      conservation: "Acheminement rapide à température ambiante.",
      interpretation: ["> 50 000 éléments/mm³ à PNN : arthrite septique probable.", "Kingella : culture souvent négative → PCR."] },
    { id: "gorge", titre: "Gorge — TDR & culture", emoji: "👅", tags: ["tdr", "angine", "streptocoque", "gorge"],
      technique: ["Écouvillonnage appuyé des 2 amygdales et du pharynx postérieur.", "TDR : lecture en 5–10 min."],
      conservation: "Culture : acheminement < 2 h ou milieu de transport.",
      interpretation: ["TDR + → antibiothérapie.", "TDR − : pas de culture de contrôle chez l'enfant sans facteur de risque (RAA)."] },
    { id: "npharynx", titre: "Nasopharyngé (PCR)", emoji: "🧫", tags: ["pcr", "coqueluche", "virus", "covid", "grippe", "vrs", "nasopharynx"],
      technique: ["Écouvillon floqué, enfoncé jusqu'au nasopharynx (distance narine–tragus), rotation 5 s.", "Milieu de transport virologique adapté (PCR multiplex : VRS, grippe, SARS-CoV-2, coqueluche, mycoplasme…)."],
      conservation: "≤ 48 h à + 4 °C.",
      interpretation: ["Coqueluche : PCR fiable dans les 3 premières semaines de toux.", "Une PCR virale positive n'exclut pas une surinfection bactérienne."] },
    { id: "copro", titre: "Coproculture", emoji: "💩", tags: ["coproculture", "selles", "diarrhée", "shigella"],
      technique: ["Selles fraîches en pot stérile (pas d'écouvillon rectal sauf impossibilité).", "Indication : diarrhée glairo-sanglante, fièvre élevée, retour de voyage, TIAC, immunodépression.", "Préciser recherche de STEC si diarrhée sanglante (risque SHU)."],
      conservation: "≤ 2 h à température ambiante, ou ≤ 12 h à + 4 °C.",
      interpretation: ["PCR multiplex digestive : détecte aussi des portages asymptomatiques.", "Recherche de toxines C. difficile : inutile < 2 ans (portage fréquent)."] },
    { id: "peau", titre: "Peau, pus, plaies", emoji: "🩹", tags: ["pus", "abcès", "plaie", "peau"],
      technique: ["Ponction à l'aiguille de pus collecté (mieux que l'écouvillon de surface).", "Préciser au labo si recherche de PVL ou contexte de morsure."],
      conservation: "≤ 2 h à température ambiante.",
      interpretation: ["Écouvillon de plaie superficielle : colonisation fréquente, interpréter avec la clinique."] }
  ],

  sources: [
    "GPIP / SPILF — Antibiothérapie des infections bactériennes courantes de l'enfant (mises à jour 2021–2024)",
    "HAS — Choix et durées d'antibiothérapie (fiches mémo 2021)",
    "CA-SFM / EUCAST — Comité de l'antibiogramme (version annuelle)",
    "REMIC — Référentiel en microbiologie médicale (SFM)",
    "Groupe de Pathologie Infectieuse Pédiatrique — infovac / gpip.sfpediatrie.com"
  ]
};
