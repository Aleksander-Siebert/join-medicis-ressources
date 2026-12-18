# Installer un Skill · extension Chrome

Un Skill trouvé sur GitHub, installé dans **Claude, ChatGPT, Gemini ou
Mistral (Vibe)** sans ligne de commande. Ouvre le dépôt sur GitHub, clique
sur l'icône : l'extension trouve le Skill, le scanne, construit le ZIP au
bon format et te montre où l'importer.

Gratuite, sans compte, sans serveur Join Médicis. **Prototype 0.2.0, en
test** : à charger en mode développeur, pas encore sur le Chrome Web Store.

## Ce qu'elle fait

1. **Trouve les Skills** d'une page GitHub (dépôt, dossier ou fichier) : tout
   dossier qui contient un `SKILL.md`, à n'importe quelle profondeur, y
   compris la structure `plugins/<pack>/skills/<nom>/` des plugins Claude
   Code. Un dépôt à plusieurs Skills donne une liste avec leurs descriptions ;
   un dépôt qui n'en a qu'un ouvre directement son rapport.
   Un Skill publié en plusieurs variantes, une par outil (`.claude/`,
   `.agents/`, `.gemini/`, `.vibe/`…), tient sur une seule ligne : la
   variante de l'outil le plus proche de ton IA est prise d'office (Claude
   Code pour Claude, le format commun `.agents/` pour ChatGPT, Gemini CLI
   pour Gemini, Mistral Vibe pour Mistral), et la fiche permet d'en choisir
   une autre. Les copies de test (`tests/`, `fixtures/`…) sont écartées.
2. **Fige la version** : la branche réelle du dépôt (pas toujours `main`,
   y compris une branche dont le nom contient `/`), le commit exact et sa
   date. Tous les fichiers sont lus à ce commit.
3. **Affiche la fiche** : source, licence du dépôt, nombre de fichiers et de
   scripts, outils pré-autorisés (`allowed-tools`).
4. **Contrôle le format** selon la spécification Agent Skills : nom (corrigé
   s'il ne suit pas la règle, dossier du ZIP renommé), description présente
   et de 1 024 caractères au plus, un seul `SKILL.md` par Skill, liens
   symboliques écartés, fichiers cités mais absents. Le sommaire d'un pack
   (`claude-ai/SKILL.md` des packs Join Médicis) est reconnu et refusé seul.
5. **Scanne le contenu** : texte invisible, consignes suspectes (en anglais
   et en français), secrets oubliés, code dangereux, scripts qui accèdent à
   Internet, fichiers binaires, adresses web citées. Verdict « Rien à
   signaler », « À lire » ou « À éviter » ; dans ce dernier cas, le
   téléchargement demande de cocher « J'ai lu les alertes ».
6. **Construit le ZIP** dans le navigateur : un seul dossier au nom du
   Skill, `SKILL.md` en tête, fichiers de dépôt écartés (`.git/`,
   `.github/`, `.claude-plugin/`, `__pycache__/`, `.DS_Store`). Son empreinte
   SHA-256 s'affiche après le téléchargement.
7. **Guide l'import** dans l'IA choisie : limites vérifiées, puis un seul
   bouton qui télécharge le ZIP et ouvre la page d'import de l'IA dans un
   nouvel onglet. Le panneau garde les étapes datées à l'écran pendant que
   tu importes, et propose la copie du `SKILL.md` pour Mistral.

## À quoi ressemble le panneau

Aux couleurs et aux polices du site joinmedicis.com (crème, encre, vert
forêt ; titres en IM Fell English, incluse dans l'extension), en clair et
en sombre selon le réglage du système. Un rapport tient sur un écran :

- **la carte du Skill** : nom, verdict du scan en pastille, description,
  licence, nombre de fichiers et de scripts, étoiles du dépôt et date de
  la dernière modification (lues dans les requêtes GitHub déjà faites),
  variante choisie ;
- **le badge « Relu par Join Médicis »** (ou « Skill Join Médicis ») pour les
  Skills de la bibliothèque, avec le lien vers leur fiche ; si le Skill a
  changé depuis la relecture, le commit relu est indiqué. La liste vient du
  code du site (`outils/maj-relus.mjs`) ;
- **les quatre IA en tuiles**, avec leur logo et leur compatibilité :
  ✓ rien à signaler, ! à vérifier (ex. scripts qui ont besoin d'Internet
  pour Gemini), ✕ refusé (trop de fichiers ou trop lourd), ? non documenté ;
- **repliés** : le détail du scan (ouvert d'office si le Skill est « À
  éviter »), l'aperçu du `SKILL.md` en texte brut, la source et la version
  figée.

Le scan cherche des signes connus. Il ne prouve pas qu'un Skill est sûr :
lis le `SKILL.md` et les scripts avant d'installer un Skill d'un auteur que
tu ne connais pas.

## Les quatre IA (vérifié le 18 décembre 2026)

| IA | Ce qu'elle importe | Limites contrôlées | Scripts |
|---|---|---|---|
| Claude | ZIP dont le dossier porte le nom du Skill | 200 fichiers au plus (observation Join Médicis, la page d'aide ne donne pas de chiffre) | exécutés, si l'exécution de code est activée |
| ChatGPT | ZIP ou dossier | aucune publiée | exécutés ; scan d'OpenAI à l'import |
| Gemini | `SKILL.md`, dossier ou ZIP, sur le web | 100 Mo | exécutés sans accès à Internet : l'extension signale les scripts qui en ont besoin |
| Mistral (Vibe) | ZIP par « Importer » ; sinon `SKILL.md` collé dans « Nouveau skill » | aucune publiée | exécution non documentée |

Pages ouvertes après le téléchargement : `claude.ai/plugins/new/upload`
(relevée par Join Médicis le 18 décembre 2026), `chatgpt.com/skills`,
`gemini.google.com/customize/skills` et `chat.mistral.ai/skills` (liens
« Télécharger et importer » du site joinmedicis.com, 20 novembre 2026).

Sources : pages d'aide officielles lues le 18 décembre 2026 et guides
Join Médicis faits sur captures d'écran (12 et 20 novembre 2026). Chaque
source est liée dans le panneau, sous les étapes, et listée dans
[`src/donnees/ia.js`](src/donnees/ia.js). L'aide ChatGPT réserve les Skills
à certaines offres professionnelles ; Join Médicis les utilise avec l'offre
Plus (constaté le 18 décembre 2026).

Les interfaces changent vite (le chemin d'import de Claude a changé en
novembre 2026). Si une étape ne correspond plus, le lien « guide complet »
du panneau mène au guide tenu à jour sur joinmedicis.com.

## L'installer (mode développeur)

1. Télécharge ce dépôt (bouton « Code », puis « Download ZIP ») et
   décompresse-le, ou clone-le.
2. Dans Chrome, ouvre `chrome://extensions` et active le « Mode
   développeur » (en haut à droite).
3. Clique « Charger l'extension non empaquetée » et choisis le dossier
   `extensions/chrome`.
4. Épingle l'icône « Installer un Skill » dans la barre d'outils.
5. Sur une page GitHub, clique l'icône : le panneau latéral s'ouvre.

Chrome 116 ou plus récent.

## Ce qu'elle voit, ce qu'elle envoie

| Permission | Pourquoi |
|---|---|
| `sidePanel` | afficher le panneau latéral |
| `storage` | garder dans ce navigateur la dernière IA choisie et le jeton GitHub facultatif |
| `https://github.com/*` | lire l'adresse de l'onglet GitHub ouvert, et seulement celle-là |
| `https://api.github.com/*` | branche par défaut, commit, licence et liste des fichiers du dépôt |
| `https://raw.githubusercontent.com/*` | télécharger les fichiers du Skill au commit figé |

- Aucun accès aux pages des IA ni aux autres sites : l'extension ne lit
  pas l'adresse d'un onglet hors de GitHub.
- Aucun script injecté dans les pages, aucun code téléchargé.
- Aucune donnée envoyée à Join Médicis ni à un tiers : pas de compte, pas de
  mesure d'audience. Seul GitHub est contacté.
- L'import dans l'IA, c'est toi qui le fais : l'extension ne se connecte à
  aucun compte.

**Le jeton GitHub (facultatif).** Sans compte, l'API de GitHub accepte 60
requêtes par heure et par adresse IP ; avec un jeton, 5 000 par heure
(documentation GitHub, lue le 18 décembre 2026). Chaque dépôt ouvert coûte
trois requêtes à l'API (une de plus par essai quand le nom de la branche
contient `/`) ; les fichiers eux-mêmes passent par
`raw.githubusercontent.com`. Si la limite est atteinte, crée un jeton
« fine-grained » sans aucune permission (« Tokens always include read-only
access to all public repositories on GitHub », dit GitHub) et colle-le dans
« Réglages ». Il reste dans ce navigateur et n'est envoyé qu'à
`api.github.com`.

Sources : [limites de l'API REST](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api),
[jetons d'accès personnels](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens),
lues le 18 décembre 2026.

## Limites

- Pensée pour les dépôts **publics**.
- Un très gros dépôt peut dépasser ce que GitHub renvoie en une fois : ouvre
  alors directement le dossier du Skill.
- Un Skill de plus de 600 fichiers ou 150 Mo est refusé : c'est presque
  toujours un dépôt entier, pas un Skill.
- Les liens symboliques ne sont pas suivis (ils sont signalés).
- Pas de version Firefox ni Safari : le panneau latéral utilise une API
  propre à Chrome.

## Essais

```
cd extensions/chrome
npm test                    # 40 tests (bibliothèques et manifeste), Node 22, sans dépendance
node tests/navigateur.mjs   # 20 étapes dans Chromium (Playwright requis)
```

`tests/navigateur.mjs` charge l'extension dans Chromium, sert de faux
dépôts GitHub et bloque tout autre appel (proxy fermé), puis parcourt tout
le chemin : page hors GitHub, liste, rapport, téléchargement, ouverture du
ZIP par Python et de la page d'import de l'IA, Skill piégé, très gros
dépôt, limite de l'API, variantes par outil, onglets réels (le panneau suit
GitHub et garde le rapport sur l'onglet de l'IA), logos et police chargés,
badge « Skill Join Médicis », mode sombre, largeur du panneau.
`CAPTURES=dossier` enregistre les captures d'écran.

Essai sur données réelles (18 décembre 2026), sur ce dépôt : 58 Skills
trouvés sur 1 969 entrées ; le ZIP de `seo-write` contient ses 17 fichiers
et rien d'autre ; les deux lignes de `linkedin-human` relevées par le scan
(caractères invisibles dans les scripts qui les retirent) sont celles que
le scan du site joinmedicis.com relève aussi. Sur `pbakaus/impeccable`
(commit e27f603) : 26 `SKILL.md`, une seule ligne de 22 variantes, 4 copies
de test écartées ; chaque IA reçoit sa variante (62 à 68 fichiers), verdict
« À lire » pour des scripts qui accèdent à Internet, signalés pour Gemini.

## Comment elle est rangée

```
extensions/chrome/
├── manifest.json
├── src/
│   ├── arriere-plan.js      ouvre le panneau au clic sur l'icône
│   ├── panneau.html/.css/.js
│   ├── donnees/ia.js        étapes, limites et sources des 4 IA, datées
│   ├── donnees/relus.js     Skills relus par Join Médicis (produit par outils/maj-relus.mjs)
│   ├── logos/               logos des IA (Lobe Icons, MIT)
│   ├── polices/             IM Fell English (OFL), police des titres
│   └── lib/
│       ├── github.js        adresse, branche, commit, arbre, fichiers bruts
│       ├── decouvrir.js     trouve les SKILL.md, repère les sommaires de pack
│       ├── versions.js      regroupe les variantes d'un Skill, choisit celle de l'IA
│       ├── frontmatter.js   lit l'en-tête YAML d'un SKILL.md
│       ├── valider.js       règles Agent Skills et limites de chaque IA
│       ├── scanner.js       scan de sécurité
│       ├── zip.js           ZIP déterministe, CRC-32, SHA-256
│       ├── paquet.js        télécharge, contrôle, scanne, construit le ZIP
│       ├── relus.js         reconnaît un Skill relu par Join Médicis
│       └── texte.js         accord en nombre
├── icones/                  produites par outils/icones.py
├── outils/                  icones.py, maj-relus.mjs
└── tests/
```

## À venir

- Publication sur le Chrome Web Store : la fiche est prête dans
  [`STORE_LISTING.md`](STORE_LISTING.md).
- Gemini dans Chrome (`chrome://skills`) comme cinquième cible
  [à vérifier].
- Un dépôt open source à part si l'outil trouve son public.

Crédits : [CREDITS.md](CREDITS.md). Licence : [MIT](LICENSE).
