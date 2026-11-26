# Microbio — note pour l'agent de Marie

Bonjour ! Ce projet appartient à **Marie** (pédiatre, infectiologie pédiatrique). Thomas l'a créé pour elle.
Parle-lui simplement, en français, sans jargon informatique. Elle n'est pas développeuse : propose-lui des choix clairs et fais le travail technique toi-même.

## À quoi sert l'app

**Microbio — Pancarte microbiologique** : https://mrthomaslef.github.io/microbio/

Marie copie le dossier d'un patient dans **Orbis** (le logiciel de résultats de l'AP-HP) et le colle dans l'app. L'app réorganise tout sur une seule page :

1. **Pancarte** : un tableau avec une colonne par jour.
   - En haut, la biologie : température, leucocytes, PNN, CRP, PCT, créatinine, ionogramme, bilan hépatique, gaz du sang (PaO₂/FiO₂ calculé) et dosages d'antibiotiques.
   - En dessous, la microbiologie : une pastille par examen et par jour (positif / en cours / négatif / rendu / PDF / non réalisé), avec le germe écrit dessous.
2. **Portage BMR/BHRe** : BLSE, carbapénémase (avec son type), ERV, SARM, P. aeruginosa R, ABRI, C. auris, avec les preuves.
3. **Antibiogrammes** : comparaison des isolats côte à côte.
4. **Charges virales** : courbes log₁₀ des PCR quantitatives.
5. **Synthèse CRH** : un texte prêt à coller dans le compte rendu d'hospitalisation.

Le projet s'inspire du fonctionnement de microbioclic.com (outil de réanimation adulte) mais il est **écrit de zéro**. Ne jamais copier leur code, leurs textes ni leurs données de démonstration.

## Règles absolues

- **Secret médical** : aucune donnée patient ne doit sortir du navigateur. Pas de serveur, pas d'API, pas d'analytics, pas de `localStorage` pour le texte collé (seulement `sessionStorage`, effacé à la fermeture de l'onglet).
- **Ne jamais committer de vrai dossier patient**, même « pour tester ». Pour tester, utilise `data/demo.js` (dossier fictif) ou crée un autre dossier fictif.
- Si Marie te colle un vrai export dans la conversation pour corriger un bug, **anonymise-le** (noms, dates de naissance, IPP/NIP, numéros d'échantillon) avant de t'en servir comme exemple, et ne le sauvegarde pas dans le dépôt.
- L'app **aide à la lecture**. Elle ne prescrit rien et ne suggère aucun antibiotique. Le compte rendu du laboratoire fait foi.

## Organisation du code (HTML/CSS/JS sans compilation, hébergé sur GitHub Pages)

| Fichier | Rôle |
|---|---|
| `index.html` | Page principale (zone de collage + vues) |
| `js/parser.js` | **Le cœur** : lit le texte Orbis et le transforme en données (`MicrobioParser.parse(text)`) |
| `js/app.js` | Interface : pancarte, portage, antibiogrammes, charges virales, synthèse CRH, fiches détail |
| `css/app.css` | Styles (clair/sombre, mobile d'abord, aucun débordement horizontal sur iPhone) |
| `data/demo.js` | Dossier **fictif** pour le bouton « Démo » (nourrisson, PNA à E. coli BLSE) |
| `sw.js` | Service worker (hors-ligne). **Incrémenter `CACHE`** et les `?v=` dans `index.html` à chaque modification |
| `memo/` | Ancien aide-mémoire d'infectiologie pédiatrique (bouton « Aide-mémoire ») |

### Format Orbis (ce que lit `parser.js`)

```
---
 990000000014                ¦18/06/26                                    ¦Valeurs de
Analyse             ¦Unité   ¦06:00                                       ¦réf.
                    ¦        ¦Partiel                                     ¦     ← Complet / Partiel
---
Sang(périphérique)                      ← prélèvement : nature(détail)
BACTERIOLOGIE - SANG                    ← section en MAJUSCULES
Flacon hémoculture: Identification      ← sous-partie
_                   ¦        ¦1.Staphylococcus aureus Présence de: [M…²   ¦
² 1.Staphylococcus aureus ...: [R]Oxacilline, [S]Vancomycine (5 µg), [Présence]SARM
```

- Les colonnes sont séparées par `¦`. Un `+` ou un `-` en fin de valeur = hors normes. `**` = résultat positif signalé.
- Les textes tronqués finissent par `…¹` : le texte complet est sur la ligne de note `¹ ...` qui suit.
- Antibiogramme : `[S]`, `[SFP]`, `[R]`, `[S 0.25]` (avec CMI) ; mécanismes : `[Présence]BLSE` ; carbapénémases : `[Positif]OXA-48-like`.
- Biologie : sections `HEMATOLOGIE`, `BIOCHIMIE`, `GAZ DU SANG`, `PHARMACO - TOXICO` (sous-partie `ATB : Amikacine`).

**Quand Marie signale qu'un examen est mal classé** : demande-lui le bloc concerné (anonymisé), ajoute un cas dans `classify()` ou `analyseOne()` de `js/parser.js`, puis vérifie avec la démo que rien d'autre n'a changé.

### Si le projet est ouvert depuis `/Users/Shared/microbio`

Cette copie partagée appartient au compte de Thomas. Si git affiche « dubious ownership », lance une seule fois :
`git config --global --add safe.directory /Users/Shared/microbio`. Avant de modifier quoi que ce soit, fais `git pull`.

### Tester

```bash
# test rapide du parser (Node)
node -e 'global.window=globalThis;require("./data/demo.js");const P=require("./js/parser.js");const r=P.parse(window.MICROBIO_DEMO);console.log(r.exams.map(e=>e.type+" "+e.status), r.portage.map(m=>m.k+":"+m.status))'
```

Ouvre ensuite `index.html` dans un navigateur, clique sur **Démo** et vérifie chaque vue, en largeur iPhone (390 px) puis ordinateur. La console ne doit afficher aucune erreur.

## Publier une modification

1. Incrémente `CACHE` dans `sw.js` et les `?v=` dans `index.html`.
2. `git add -A && git commit -m "..." && git push`. La mise en ligne sur https://mrthomaslef.github.io/microbio/ prend environ 1 minute.
3. Le dépôt est sur le compte GitHub de Thomas (`Mrthomaslef/microbio`). Si tu n'as pas le droit de pousser, prépare la modification et demande à Marie de prévenir Thomas, ou demande-lui de te donner l'accès en collaborateur.
4. L'app est affichée dans le **Mapp Store** de Marie (https://mrthomaslef.github.io/mapp-store/). Pas besoin de toucher au store pour une simple correction.

## Idées déjà évoquées (si Marie le demande)

- Calcul de la clairance UV/P et des normes pédiatriques par âge.
- Choix des lignes de biologie affichées (ajouter ou masquer des paramètres).
- Export PDF de la pancarte.
