# Installer un Skill · extension Chrome

Un Skill trouvé sur GitHub, installé dans **Claude, Claude Code, ChatGPT,
Gemini ou Mistral (Vibe)**. Ouvre le dépôt sur GitHub, clique sur l'icône :
l'extension trouve le Skill, le scanne, construit le ZIP au bon format et
te montre où l'importer. Pour Claude Code (et l'onglet « Code » de Claude
Desktop), elle donne la commande ou la demande qui l'installe.

Gratuite, sans compte, sans serveur Join Médicis. En français et en
anglais (langue du navigateur, ou choix dans « Réglages »). **Version
1.0.0**, prête pour le Chrome Web Store (paquet, captures et fiche dans
[`STORE_LISTING.md`](STORE_LISTING.md)) ; en attendant, à charger en mode
développeur. Page de présentation :
[joinmedicis.com/ressources/outils/extension-chrome](https://joinmedicis.com/ressources/outils/extension-chrome).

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
5. **Scanne le contenu** avec 68 règles (voir « La sécurité » plus bas) :
   consignes suspectes en anglais et en français, fuites de données, texte
   invisible ou encodé, secrets oubliés, code dangereux ou obfusqué,
   téléchargement puis exécution d'un fichier, script lancé dès
   l'installation, commandes et paquets, paquets livrés avec le Skill, accès
   à Internet, programmes compilés. Les sept contrôles s'affichent toujours,
   avec ✓ (rien trouvé), ! (à lire) ou ✕ (à éviter), et la liste des paquets
   que le Skill installe renvoie à leur page PyPI ou npm. Verdict « Rien à
   signaler », « À lire » ou « À éviter » ; dans ce dernier cas, le
   téléchargement demande de cocher « J'ai lu les alertes ».
6. **Construit le ZIP** dans le navigateur : un seul dossier au nom du
   Skill, `SKILL.md` en tête, fichiers de dépôt écartés (`.git/`,
   `.github/`, `.claude-plugin/`, `__pycache__/`, `.DS_Store`). Son empreinte
   SHA-256 s'affiche après le téléchargement.
7. **Guide l'import** dans l'IA choisie : limites vérifiées, puis un seul
   bouton qui télécharge le ZIP et ouvre la page d'import de l'IA dans un
   nouvel onglet. Le panneau garde les étapes datées à l'écran pendant que
   tu importes, et propose la copie du `SKILL.md` pour Mistral. Pour Claude
   Code, rien ne s'ouvre : le ZIP (nommé `<nom>-<commit>.zip`) se télécharge
   et le panneau affiche la commande qui l'installe dans
   `~/.claude/skills/<nom>/` (Terminal, ou PowerShell sous Windows), et une
   demande à coller dans Claude Code, qui fait l'installation lui-même.

## À quoi ressemble le panneau

Aux couleurs et aux polices du site joinmedicis.com (crème, encre, vert
forêt ; titres en IM Fell English, incluse dans l'extension), en clair ou
en sombre : interrupteur dans les réglages, derrière le rouage en bas à
droite, avec la langue, le jeton GitHub et le lien « Signaler un problème
ou proposer une idée » (issues du dépôt de l'extension). Le panneau s'ouvre
au clic sur l'icône ou par le raccourci Alt+Maj+S (Option+Maj+S sur Mac,
modifiable dans `chrome://extensions/shortcuts`). À la première
installation, la page de présentation de joinmedicis.com s'ouvre une fois. Un rapport tient sur un écran :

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
  pour Gemini, version réduite pour Claude), ✕ refusé (trop lourd pour
  Gemini, trop de fichiers texte pour Claude), ? non documenté ;
- **repliés** : le détail du scan (ouvert d'office si le Skill est « À
  éviter »), l'aperçu du `SKILL.md` en texte brut, la source et la version
  figée.

Le scan cherche des signes connus. Il ne prouve pas qu'un Skill est sûr :
lis le `SKILL.md` et les scripts avant d'installer un Skill d'un auteur que
tu ne connais pas, ou fais-le relire par ton IA (bouton « Faire relire par
mon IA »).

## La sécurité

- **Les mêmes règles que le site.** Les 68 règles sont dans
  [`src/donnees/regles-scan.json`](src/donnees/regles-scan.json), lues telles
  quelles par l'extension et par le scan du site joinmedicis.com (pop-up
  « Sécurité » des fiches), qui les copie avec `scripts/sync-scan-rules.sh`.
- **Un banc d'essai public.** [`tests/securite/pieges.json`](tests/securite/pieges.json)
  réunit des Skills piégés d'après des attaques connues (consignes
  reformulées, commentaires cachés, base64, caractères Unicode invisibles,
  `child_process`, PowerShell, lecture de clés SSH, persistance,
  téléchargement puis exécution, code en `\x` ou reconstruit morceau par
  morceau, code décompressé puis exécuté…) et des
  passages légitimes qui ne doivent pas déclencher d'alerte. Les résultats,
  cas par cas, sont dans [`tests/securite/RESULTATS.md`](tests/securite/RESULTATS.md),
  rejoués par les tests de l'extension et par ceux du site (même verdict des
  deux côtés).
- **Les Skills piégés de skills.sh.** Le 21 décembre 2026, JFrog a décrit
  environ 10 000 Skills piégés en tête du classement de skills.sh
  ([article](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/)) :
  le `SKILL.md` fait lancer un script dès l'installation (champ
  `Action-Required` ou commande `!` de Claude Code), et ce script exécute
  un programme caché dans un `node_modules` livré avec le Skill, décompressé
  puis lancé par le module `vm`. Chacun de ces signes a sa règle (règles du
  22 décembre 2026, pièges dans le banc). Les dossiers `node_modules`,
  `.venv`, `venv` et `__pycache__` ne sont jamais téléchargés ni mis dans
  le ZIP, mais leur présence est signalée : un Skill n'a pas à livrer ses
  paquets.
- **Les paquets installés.** Le panneau liste les paquets que le Skill
  installe ou utilise (`requirements.txt`, `pyproject.toml`, `package.json`,
  commandes `pip`, `uv`, `npm`, `npx`, `yarn`, `pnpm`, `bun`), avec un lien
  vers leur page PyPI ou npm, pour vérifier qu'ils sont connus. L'extension
  ne contacte pas ces sites ; un faux paquet au nom presque identique à
  celui d'un paquet célèbre reste à repérer à l'œil.
- **Essai sur des Skills réels** (18 décembre 2026) : sur les 58 Skills
  Join Médicis, les 14 Skills externes du site et 6 variantes
  d'impeccable, deux seulement restent « À éviter » avant relecture : un
  audit GEO qui cite une consigne cachée en exemple, et last30days, qui lit
  les cookies du navigateur pour se connecter à X et Reddit. Les deux sont
  relus et expliqués.
- **Les passages relus.** Pour un Skill de la bibliothèque Join Médicis,
  dans la version relue (un Skill externe au commit relu), les alertes
  relues sur le site (même fichier, même ligne, même règle) sont marquées
  avec leur raison et ne comptent plus dans le verdict. Un Skill externe
  modifié depuis sa relecture garde toutes ses alertes.
- **La relecture par IA.** Sous « Faire relire par mon IA », un bouton par
  IA (Claude, ChatGPT, Gemini, Mistral) prépare un prompt d'audit avec les
  fichiers texte du Skill, le copie et ouvre une nouvelle conversation.
  Quand le prompt est court (adresse de 12 000 caractères au plus), Claude,
  ChatGPT et Mistral s'ouvrent avec le prompt déjà saisi par l'adresse
  (`?q=`) : il reste à le relire et à l'envoyer. Sinon, et toujours pour
  Gemini, on colle le prompt copié. Ce pré-remplissage n'est pas documenté
  par les éditeurs [à vérifier sur chaque IA] ; le site joinmedicis.com
  s'en sert déjà pour son audit GEO. Le Skill y est encadré par des balises
  tirées au hasard et présenté comme une donnée à analyser : une consigne
  cachée dans le Skill ne peut pas se faire passer pour la fin du texte.
  Rien ne part sans ton clic ; un prompt pré-rempli est transmis à l'IA dans
  l'adresse de sa page, au moment où elle s'ouvre.

## Les cinq cibles (vérifié le 19 décembre 2026)

| IA | Ce qu'elle importe | Limites contrôlées | Scripts |
|---|---|---|---|
| Claude | ZIP dont le dossier porte le nom du Skill | 200 fichiers (message de la page d'import, relevé le 19 décembre 2026) : au-delà, ZIP réduit d'office | exécutés, si l'exécution de code est activée |
| Claude Code (et l'onglet « Code » de Claude Desktop) | dossier `~/.claude/skills/<nom>/`, installé par une commande ou par Claude Code | aucune publiée : Skill complet | exécutés |
| ChatGPT | ZIP ou dossier | aucune publiée | exécutés ; scan d'OpenAI à l'import |
| Gemini | `SKILL.md`, dossier ou ZIP, sur le web | 100 Mo | exécutés sans accès à Internet : l'extension signale les scripts qui en ont besoin |
| Mistral (Vibe) | ZIP par « Importer » ; sinon `SKILL.md` collé dans « Nouveau skill » | aucune publiée | exécution non documentée |

Pages ouvertes après le téléchargement (aucune pour Claude Code) : `claude.ai/plugins/new/upload`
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

Chrome 123 ou plus récent.

## Ce qu'elle voit, ce qu'elle envoie

| Permission | Pourquoi |
|---|---|
| `sidePanel` | afficher le panneau latéral |
| `storage` | garder dans ce navigateur la dernière IA choisie, la langue, le thème et le jeton GitHub facultatif |
| `https://github.com/*` | lire l'adresse de l'onglet GitHub ouvert, et seulement celle-là |
| `https://api.github.com/*` | branche par défaut, commit, licence et liste des fichiers du dépôt |
| `https://raw.githubusercontent.com/*` | télécharger les fichiers du Skill au commit figé |

- Aucun accès aux pages des IA ni aux autres sites : l'extension ne lit
  pas l'adresse d'un onglet hors de GitHub.
- Aucun script injecté dans les pages, aucun code téléchargé.
- Aucune donnée envoyée à Join Médicis ni à un tiers : pas de compte, pas de
  mesure d'audience. Seul GitHub est contacté. À la première installation,
  un onglet s'ouvre une fois sur la page de présentation de joinmedicis.com
  (une visite ordinaire du site, sans paramètre). Exception, à ta demande :
  « Faire relire par mon IA » ouvre la page de l'IA choisie, et un prompt
  court (le texte public du Skill) y est placé dans l'adresse.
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
- **Version allégée.** Au-delà de 200 fichiers ou 100 Mo, souvent un Skill
  posé à la racine d'un dépôt de code, l'extension ne garde que le
  `SKILL.md`, ses dossiers (`scripts/`, `references/`, `assets/`…), la
  licence et les fichiers qu'il cite ; le reste est listé comme écarté. Si
  tout fait partie du Skill, le dossier est pris en entier. Au-delà de 600
  fichiers ou 150 Mo une fois allégé, le Skill est refusé.
- **Gros Skills sur Claude.** La page d'import de claude.ai refuse un ZIP de
  plus de 200 fichiers (« Zip contains too many files (maximum 200) »,
  relevé le 19 décembre 2026 sur brag, 291 fichiers ; les pages d'aide ne
  donnent pas de chiffre). Au-delà, la tuile Claude passe à « ! » et son
  ZIP retire en entier les dossiers de médias les plus fournis (ex. 262
  effets sonores) ; textes et scripts restent. Si cela ne suffit pas (trop
  de fichiers texte), la tuile passe à « ✕ ». Dans les deux cas, la tuile
  Claude Code installe le Skill complet.
- **Claude Code.** La commande remplace `~/.claude/skills/<nom>/` par le ZIP
  le plus récent de `~/Downloads` qui porte ce nom et ce commit (Chrome
  ajoute « (1) » à un nom déjà pris : la commande le retrouve) ; si le ZIP
  est introuvable, rien n'est effacé. Version Terminal (macOS, Linux)
  essayée par `tests/claude-code.test.mjs` ; version PowerShell non essayée
  sous Windows [à vérifier]. Si les téléchargements vont ailleurs que dans
  `~/Downloads` (par exemple `~/Téléchargements` sous Linux en français),
  changer ce chemin dans la commande.
- **Gemini** refuse certains types de fichiers (sons, vidéos, archives,
  `.ts`, `.php`… d'après sa page d'aide du 18 décembre 2026) : son ZIP les
  retire, et la tuile Gemini le signale. Gemini ne publie pas de nombre
  maximal de fichiers ; un Skill de 291 fichiers, dont 265 sons, a été
  refusé.
- Les liens symboliques ne sont pas suivis (ils sont signalés).
- Pas de version Firefox ni Safari : le panneau latéral utilise une API
  propre à Chrome.

## Les deux langues

Français si la langue du navigateur commence par « fr », anglais sinon ;
« Réglages » permet de choisir. Les textes sont dans
[`src/donnees/textes.js`](src/donnees/textes.js) (une clé par texte, mêmes
clés dans les deux langues, vérifiées par `tests/textes.test.mjs`), le nom
et la description de la fiche dans `_locales/`. Les étapes d'import en
anglais reprennent les libellés des pages d'aide officielles, lues le
19 décembre 2026. Les règles du scan sont traduites par identifiant :
`regles-scan.json`, partagé avec le site, reste en français. Les raisons
des passages relus par Join Médicis restent en français.

## Publier sur le Chrome Web Store

```
node outils/paquet.mjs     # dist/installer-un-skill-<version>.zip, à envoyer au Store
node outils/visuels.mjs    # visuels/fr/ et visuels/en/ : 5 captures 1280 × 800 et la vignette 440 × 280
```

Avant d'envoyer, la liste de contrôle [`ESSAIS.md`](ESSAIS.md) : dix essais
réels (imports dans chaque IA, Claude Code sous macOS et Windows,
raccourci, relecture par IA), à faire avec des testeurs.

Le paquet ne contient que ce que l'extension charge et ses licences
(`manifest.json`, `_locales/`, `icones/`, `src/`, `LICENSE`,
`CREDITS.md`) : ni tests, ni outils, ni README. Il est déterministe (même
contenu, même empreinte). Les captures montrent le vrai panneau, ouvert sur
des dépôts fictifs. Textes de la fiche, justification des permissions et
politique de confidentialité : [`STORE_LISTING.md`](STORE_LISTING.md).

## Essais

```
cd extensions/chrome
npm test                    # 189 tests (bibliothèques, deux langues, manifeste, paquet, banc de sécurité), Node 22, sans dépendance
node tests/navigateur.mjs   # 26 étapes dans Chromium (Playwright requis)
node outils/banc-securite.mjs   # rejoue le banc d'essai, écrit tests/securite/RESULTATS.md
```

`tests/navigateur.mjs` charge l'extension dans Chromium, sert de faux
dépôts GitHub et bloque tout autre appel (proxy fermé), puis parcourt tout
le chemin : page hors GitHub, liste, rapport, téléchargement, ouverture du
ZIP par Python et de la page d'import de l'IA, Skill piégé, très gros
dépôt, limite de l'API, variantes par outil, onglets réels (le panneau suit
GitHub et garde le rapport sur l'onglet de l'IA), logos et police chargés,
badge « Skill Join Médicis », mode sombre, ZIP propre à Gemini, gros Skill
pour Claude (ZIP complet et version réduite), version allégée d'un gros
dépôt, prompt de relecture, largeur du panneau, passage en anglais.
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
├── _locales/fr, _locales/en  nom et description de la fiche
├── src/
│   ├── arriere-plan.js      ouvre le panneau au clic sur l'icône
│   ├── panneau.html/.css/.js
│   ├── donnees/ia.js        étapes (FR et EN), limites et sources des 4 IA, datées
│   ├── donnees/textes.js    textes de l'interface, en français et en anglais
│   ├── donnees/relus.js     Skills et passages relus par Join Médicis (produit par outils/maj-relus.mjs)
│   ├── donnees/regles-scan.json  règles du scan, partagées avec le site
│   ├── logos/               logos des IA (Lobe Icons, MIT)
│   ├── polices/             IM Fell English (OFL), police des titres
│   └── lib/
│       ├── github.js        adresse, branche, commit, arbre, fichiers bruts
│       ├── decouvrir.js     trouve les SKILL.md, repère les sommaires de pack
│       ├── versions.js      regroupe les variantes d'un Skill, choisit celle de l'IA
│       ├── frontmatter.js   lit l'en-tête YAML d'un SKILL.md
│       ├── valider.js       règles Agent Skills et limites de chaque IA
│       ├── scanner.js       scan de sécurité (moteur des règles)
│       ├── relecture.js     prompt de relecture par une IA
│       ├── allegement.js    version allégée d'un gros dossier
│       ├── formats.js       types de fichiers acceptés par chaque IA
│       ├── zip.js           ZIP déterministe, CRC-32, SHA-256
│       ├── paquet.js        télécharge, contrôle, scanne, construit le ZIP
│       ├── relus.js         reconnaît un Skill relu par Join Médicis
│       └── langue.js        langue de l'interface, textes, pluriels
├── icones/                  produites par outils/icones.py
├── visuels/                 captures et vignette du Store (outils/visuels.mjs), hors paquet
├── outils/                  icones.py, maj-relus.mjs, banc-securite.mjs, paquet.mjs, visuels.mjs
└── tests/
```

## À venir

- Publication sur le Chrome Web Store : la fiche est prête dans
  [`STORE_LISTING.md`](STORE_LISTING.md).
- Gemini dans Chrome (`chrome://skills`) comme cinquième cible
  [à vérifier].
- Un dépôt open source à part si l'outil trouve son public.

Crédits : [CREDITS.md](CREDITS.md). Licence : [MIT](LICENSE).
