# Consignes pour Claude : création de Skills Join Médicis

Ce dépôt publie les Skills open-source de Join Médicis (joinmedicis.com), un
site pour les marketeurs francophones. Le propriétaire est Aleksander Siebert.
Ces consignes s'appliquent **chaque fois qu'on te demande de créer, refaire
ou améliorer des Skills**.

## L'objectif

Des Skills **S-tier** qui font gagner du temps, de l'argent et de l'énergie
sur de vraies tâches marketing. **La profondeur passe avant la couverture.**
Mieux vaut 6 Skills excellents que 20 Skills moyens. La barre est celle des
meilleurs Skills Claude, toutes langues confondues. Le français et le marché
français sont le terrain, pas le seul critère.

## Le processus (à suivre dans l'ordre, sans sauter d'étape)

1. **Collecte complète.** Clone chaque dépôt de référence en entier
   (`git clone --depth 1`, ça fonctionne) : ceux fournis par l'utilisateur, et
   d'autres dépôts bien notés trouvés sur GitHub pour comparer. Inventaire de
   **chaque fichier** : SKILL.md, references, assets, modèles, exemples,
   scripts, agents, hooks, extensions, tests, docs, CHANGELOG, issues.
   **Ne jamais travailler depuis les seuls README** (erreur de la v1 des
   packs SEO et GEO, octobre 2026 : 17 SKILL.md lus sur 446 fichiers).
2. **Dissection fichier par fichier.** Pour chaque Skill de chaque dépôt :
   - comment il se déclenche ;
   - ses étapes ;
   - ses grilles, exemples et cas limites ;
   - ce que font réellement ses scripts (les lire et les exécuter) ;
   - ce qui marche, ce qui est fragile, ce qui manque.

   Le CHANGELOG et les issues montrent les bugs et les cas limites réels.
3. **Matrice de capacités par Skill.** Chaque fonction trouvée devient une
   ligne avec :
   - la source précise (dépôt, fichier) ;
   - le verdict : reprendre, améliorer, ou écarter avec la raison ;
   - ce que nous ajoutons (expertise de l'utilisateur, marché français, RGPD).
4. **Comparaison** avec les Skills Join Médicis existants : ce qui leur manque,
   honnêtement.
5. **Point de validation avec l'utilisateur, avant d'écrire.** Présente les
   matrices et la liste des Skills prévus, avec ce que chacun fera. Attends
   sa validation.
6. **Rédaction en profondeur, Skill par Skill.** Commence par un Skill modèle
   que l'utilisateur relit, puis applique ce gabarit aux autres. Chaque Skill
   est livré complet : SKILL.md, references, modèles, exemples, scripts et
   tests.
7. **Validation :**
   - tests automatiques des scripts ;
   - comparaison **à l'aveugle** avec la référence sur des tâches réelles,
     fournies de préférence par l'utilisateur ;
   - chaque ligne de la matrice est soit faite, soit écartée avec une raison ;
   - les faits sont revérifiés aux sources primaires, avec leur date ;
   - les résultats sont publiés, défaites comprises (`evals/RESULTATS.md`).
8. **Publication :** ce dépôt, les fiches du site `join-medicis`, les ZIP
   claude.ai, puis une PR sur chaque dépôt.

Donne des points d'avancement courts. Prends le temps nécessaire : plusieurs
sessions par pack, c'est normal.

## La grille S-tier (chaque Skill doit la passer)

- **Déclenchement** : la description dit précisément quand l'utiliser et quand
  ne pas l'utiliser (1 024 caractères au plus).
- **Profondeur** : grilles de contrôle complètes, cas limites et exemples
  réels d'entrée et de sortie. Les détails vont dans `references/`, lus à la
  demande, pour que le SKILL.md reste lisible.
- **Mesure** : un script testé pour tout ce qui se mesure (Python sans
  dépendance si possible), séparé de ce qui relève du jugement.
- **Données** : pour chaque connecteur (Search Console, GA4, Semrush, Ahrefs,
  HubSpot…), quoi récupérer et comment, avec un mode gratuit par défaut.
- **Erreurs et limites** : que faire si le site est inaccessible, bloqué, trop
  gros, ou si une donnée manque.
- **Sources** : primaires et datées. Une affirmation non vérifiée porte
  **[à vérifier]**.
- **Sortie** : format normé, comparable dans le temps.
- **Preuves** : tests et éval comparative.

## Règles de l'utilisateur (permanentes)

- **Zéro invention** : aucun chiffre, prix, délai, condition, source ou
  réponse d'IA inventé. Ce qui manque devient `{{à compléter}}`.
- **Rien n'est publié** ni modifié à la place de l'utilisateur.
- **Typographie française** :
  - pourcentage collé au nombre (« 15% ») ;
  - tiret cadratin supprimé, ou remplacé **uniquement par une virgule**,
    jamais par un point-virgule ;
  - espaces avant `: ; ! ?` et guillemets « ».
- **Ton** : style affirmatif, pas de remplissage, pas de tics d'IA.
- **Sortie par défaut** : texte simple dans la conversation, sans créer de
  document, pour économiser les tokens. Markdown si nécessaire.
- **Nommage** : préfixe par pack (`/linkedin-*`, `/seo-*`, `/geo-*`).
- **Exemples** : Join Médicis partout (décision du 30 novembre 2026), jamais
  un vrai client. Ce qui est vrai de Join Médicis est sourcé ; une idée ou une
  offre testée est marquée « hypothèse de démonstration », jamais présentée
  comme annoncée. Les packs déjà publiés gardent Assurly jusqu'à leur
  prochaine version.
- **Crédits** : une liste sobre dans CREDITS.md. Mentions de licence MIT dans
  LICENSE. Un dépôt sans licence n'est pas copié : on s'en inspire et on
  réécrit.

## Mécanique du dépôt

- Un dossier par pack, rangé dans **`plugins/<pack>/`** (structure des
  plugins Claude Code, reconnue par `gh skill` de GitHub CLI :
  `plugins/*/skills/*/SKILL.md`) :
  - `skills/<nom>/SKILL.md` et ses fichiers ;
  - `.claude-plugin/plugin.json` ;
  - `claude-ai/SKILL.md` (routeur) et `claude-ai/build.sh` ;
  - `templates/` ;
  - `evals/` ;
  - `README.md`, `CREDITS.md`, `LICENSE` ;
  - `plugins/<pack>/agents/` est réservé aux sous-agents Claude Code du pack
    (Claude Code charge ce dossier comme sous-agents : n'y mets jamais
    d'agent Dust, Grok ou autre).
- **Deux rayons** (décision du 3 décembre 2026) : les packs de Skills dans
  `plugins/`, les agents IA dans **`agents/<agent>/<plateforme>/`** (ex.
  `agents/agent-seo/claude/`, `agents/agent-seo/dust/`,
  `agents/grok/agent-google-ads/`). Chaque agent a son README (ce qu'il fait,
  installation, limites, sources) et figure dans `agents/README.md` et le
  tableau des agents du README racine.
- **Les outils pour le navigateur** (18 décembre 2026) dans
  **`extensions/<navigateur>/`** : `extensions/chrome/`, l'extension
  « Installer un Skill » (JavaScript sans dépendance, tests
  `node --test tests/*.test.mjs` dans la CI, essai Chromium
  `node tests/navigateur.mjs`). Elle ne contacte que GitHub ; toute
  permission ajoutée se justifie dans son README et `STORE_LISTING.md`, et
  `tests/manifest.test.mjs` doit suivre. Les étapes d'import des IA sont
  datées dans `src/donnees/ia.js` : les revérifier aux pages d'aide quand
  le guide du site change. Le badge « Relu par Join Médicis » lit
  `src/donnees/relus.js` : relancer `node outils/maj-relus.mjs <site>`
  après l'ajout d'une fiche ou un changement de commit (il copie aussi les
  passages relus du site). Les règles du scan (`src/donnees/regles-scan.json`)
  et leur banc d'essai (`tests/securite/pieges.json`) sont la version de
  référence, partagée avec le scan du site : après un changement, relancer
  `node outils/banc-securite.mjs`, puis côté site
  `scripts/sync-scan-rules.sh ../join-medicis-ressources` et
  `python3 scripts/scan-skills.py`. Elle est en français et en anglais
  (19 décembre 2026) : tout texte ajouté va dans `src/donnees/textes.js`
  (mêmes clés dans les deux langues, `tests/textes.test.mjs`), toute étape
  d'IA dans `ia.js` en `fr` et `en`, toute règle du scan dans `REGLES_EN`.
  Avant une publication sur le Chrome Web Store : version dans
  `manifest.json`, `node outils/paquet.mjs` (paquet dans `dist/`), et
  `node outils/visuels.mjs` si le panneau a changé. Elle pourra partir dans
  un dépôt à part.
- **Catalogue** : `CATALOGUE.md` est écrit par `outils/catalogue.py` (packs,
  Skills, agents). Relance-le après chaque ajout, renommage ou suppression ;
  `outils/test_catalogue.py` vérifie qu'il est à jour, que les noms de Skills
  sont uniques et que les liens marchent.
- **Contributions ouvertes** : `CONTRIBUTING.md`, formulaires d'issue
  (`.github/ISSUE_TEMPLATE/`), modèle de PR, et `.github/workflows/tests.yml`
  qui lance `evals/tout_tester.py` de chaque pack et les tests du catalogue
  sur chaque PR. Une PR externe se relit comme un Skill : sources datées,
  zéro invention, typographie ; l'utilisateur fusionne.
- Un nom de Skill est **unique dans tout le dépôt** : `gh skill install`
  le cherche par son nom.
- Ne pas renommer `plugins/` (en `skills/` par exemple) : testé le 29 octobre
  2026, `gh skill` 2.90 ne trouve plus aucun Skill dans
  `skills/<pack>/skills/<nom>/`. Les futurs plugins vont dans
  `plugins/<nom>/`, à côté des packs, avec un nom qui ne reprend pas celui
  d'un pack.
- Marketplace racine : `.claude-plugin/marketplace.json` (nom `join-medicis`) ;
  chaque `source` pointe vers `./plugins/<pack>`.
- `recherche/`, `outils/` et `docs/` restent à la racine. Les tests d'un pack
  trouvent la racine du dépôt en cherchant `.claude-plugin/marketplace.json`.
- claude.ai refuse plusieurs SKILL.md et le manifeste de plugin :
  `claude-ai/build.sh` construit un ZIP avec un seul SKILL.md, et les modules
  sont rangés dans `modules/<nom>/`.
- Site (`Aleksander-Siebert/join-medicis`, branche `master`) :
  - un fichier par pack dans `src/lib/` (`linkedin-pack.ts`, `seo-pack.ts`,
    `geo-pack.ts`, outil commun `skill-pack.ts`) ;
  - `scripts/sync-skill-packs.sh ../join-medicis-ressources` copie les
    fichiers (lus dans `plugins/<pack>/`) et construit les ZIP ;
  - vérifier avec `npx tsc --noEmit` et `npm run build` (`next lint` est
    cassé depuis Next 16).
- Avant de publier : frontmatter valide, bundle claude.ai construit, tous les
  tests au vert.

## Demandes en attente (à intégrer au prochain chantier de chaque pack)

- **Ordre des chantiers** (16 octobre 2026) :
  1. **GEO v2**, processus complet, avec validation avant d'écrire.
  2. **Skill vidéo** (priorité 2, fort potentiel de buzz) : un « Taste Skill
     de la vidéo » pour marketeurs, dans l'esprit de brag
     (latent-spaces/brag, MIT) et de Taste Skill :
     - bibliothèque de styles étudiés sur de vraies vidéos, décrits avec nos
       mots et des paramètres mesurables (rythme, durée du texte, typo,
       animation, palette, tempo), tirage de 3 styles ;
     - usages marketing : annonce de fonctionnalité, vidéo de post LinkedIn,
       variantes d'annonce, teaser d'événement, carrousel en vidéo,
       sous-titres français ;
     - formats par plateforme (LinkedIn, Reels, TikTok, Shorts), à vérifier
       aux sources officielles ;
     - inspecteur de la vidéo rendue (durée, résolution, images par seconde,
       temps de lecture du texte, zones de sécurité, écrans noirs, volume) et
       boucle de relecture sur des images extraites ;
     - musique, polices et images à licence claire pour l'usage commercial
       (la musique fournie par brag a une licence non vérifiée : ne pas la
       redistribuer) ;
     - mode « storyboard seul » pour les IA sans exécution de commandes.

     Sources à collecter : brag et brag-slim, Skills Hyperframes (Apache
     2.0), méthode Taste Skill, Skills Remotion (pas de licence détectée :
     inspiration seulement), corpus de vidéos choisi avec l'utilisateur.
     Commencer par un prototype : 3 styles, l'inspecteur, 5 vidéos Assurly,
     éval à l'aveugle contre brag-slim.
  3. **ChatGPT Ads** : attendre les documents de l'utilisateur (modèle Excel
     aux bonnes colonnes, consignes OpenAI à réécrire en .md, rédaction des
     context hints). L'onboarding OpenAI est confidentiel : reformuler, ne
     jamais recopier ni prompts ni chiffres d'études de cas.
  4. **LinkedIn Ads, puis TikTok Ads** : Skills Join Médicis rédigés par
     rétro-ingénierie (claude-ads, MIT, ua-skills, aides officielles, MCP
     officiel TikTok). ChatGPT Ads, LinkedIn Ads et TikTok Ads sont des
     Skills **séparés**, chacun avec son dossier, sa fiche et son ZIP : pas
     un pack commun.
  5. **Articles de blog « Guide : installer et utiliser un Skill sur X »**
     (Claude, ChatGPT, Gemini, Mistral) : étapes vérifiées aux pages d'aide
     officielles, captures du compte de l'utilisateur, date de vérification.
- **Compatibilité multi-IA** (plus tard) :
  - retirer de nos SKILL.md ce qui ne parle qu'à Claude ;
  - un ZIP par IA ;
  - tester chaque pack sur les quatre IA avant de changer sa pastille.

  Une variante pour ChatGPT, Gemini ou Mistral d'un Skill externe est notre
  adaptation, créditée, sous la licence de l'auteur.
- **État des imports** (12 novembre 2026, captures du compte de
  l'utilisateur et pages d'aide officielles) :
  - Claude : Personnalisation → Skills → « + Ajouter », import du ZIP ; appel
    d'un Skill par `/`.
  - ChatGPT : Plugins → Skills → « Ajouter », import d'un fichier ou d'un
    dossier. Skills affichés sur Free, Go, Plus et Pro (page de tarifs
    d'OpenAI) ; l'utilisateur y a accès avec Plus. Scripts exécutés.
  - Gemini : Personnaliser → Compétences → Créer → Importer (SKILL.md,
    dossier ou ZIP ; 100 Mo ; comptes personnels de 18 ans et plus). Scripts
    exécutés sans accès à Internet. Gems en lecture seule le 17 novembre
    2026, supprimés le 17 décembre 2026.
  - Mistral : l'assistant s'appelle Vibe (ex-Le Chat) depuis mai 2026.
    chat.mistral.ai/skills (Work → Contexte → Skills) propose un bouton
    « Importer ». Exécution de scripts non documentée.
  - GPT personnalisés retirés par OpenAI le 11 décembre 2026 : ne plus les
    proposer comme solution de repli.
  - Guide public : joinmedicis.com/blog/collections/skills-mcp/installer-skill-ia.
