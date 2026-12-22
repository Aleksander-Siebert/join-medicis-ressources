# Fiche Chrome Web Store (brouillon à relire)

Textes prêts à coller dans le tableau de bord du Chrome Web Store. Rien
n'est publié sans toi. Règles relevées aux pages officielles de
developer.chrome.com le 18 décembre 2026 (aucune ne porte de date de mise à
jour).

## Avant de publier

- **Compte développeur** : inscription et « frais d'inscription uniques »
  ([register](https://developer.chrome.com/docs/webstore/register)) ; le
  montant n'est pas écrit dans le texte de la page : {{à compléter}}.
  L'adresse e-mail du compte ne pourra plus être changée : choisis celle de
  Join Médicis, pas une adresse personnelle.
- **Paquet** : `node outils/paquet.mjs` construit
  `dist/installer-un-skill-1.0.0.zip` (`manifest.json`, `_locales/`,
  `icones/`, `src/`, `LICENSE`, `CREDITS.md`). C'est ce ZIP qu'on envoie,
  pas le dépôt.
- **Dépôt dédié** : le code part dans un dépôt à lui, `skill-to-ai`
  (décision du 21 décembre 2026), avant la publication, pour que d'autres
  puissent contribuer. La fiche et le site pointent dessus.
- **Politique de confidentialité** : sur le site (PR du site), à l'adresse
  https://joinmedicis.com/ressources/outils/extension-chrome/confidentialite,
  en français et en anglais, datée du 19 décembre 2026, avec l'adresse de
  contact publique du site (celle de sa propre politique de
  confidentialité). Elle doit être en ligne avant l'envoi au Store.
- **Captures et vignettes** : faites, dans `visuels/fr/` et `visuels/en/`
  (voir « Visuels »).
- **À essayer à la main avant d'envoyer** : la liste de contrôle
  [`ESSAIS.md`](ESSAIS.md) (dix essais, environ quinze minutes), à faire
  avec tes testeurs. Déjà constaté le 19 décembre 2026 : claude.ai refuse un
  ZIP de 291 fichiers (« maximum 200 »).

## Distribution (décisions du 21 décembre 2026)

- **Visibilité** : publique.
- **Pays** : tous.
- **Catégorie** : Outils de développement (« Developer Tools » dans
  l'interface anglaise) [à vérifier : libellé exact dans le tableau de
  bord].
- **Microsoft Edge** : plus tard, après vérification de ses règles et de sa
  prise en charge du panneau latéral.

## Langues

Le nom et le résumé viennent de `_locales/fr` et `_locales/en` ; Chrome
prend l'anglais (`default_locale`) pour les autres langues. La description
longue et les captures se saisissent par langue dans le tableau de bord
[à vérifier : libellés exacts de l'onglet de la fiche].

## Fiche en français

**Nom** : Installer un Skill (Join Médicis)

**Résumé** (champ `description` du manifeste, 132 caractères au plus,
[règle](https://developer.chrome.com/docs/extensions/reference/manifest/description)) :

> Installe un Skill de GitHub dans Claude, ChatGPT, Gemini ou Mistral : scan de sécurité, ZIP prêt à importer, étapes guidées.

**Catégorie** : Outils de développement

**Description** :

> Tu as trouvé un Skill sur GitHub et tu veux l'utiliser dans ton IA, sans
> ligne de commande ? Ouvre le dépôt, clique sur l'icône.
>
> Ce que fait l'extension :
> • elle trouve les Skills de la page GitHub (un dossier qui contient un
> fichier SKILL.md), même dans un dépôt qui en compte des dizaines ;
> • elle fige la version : branche, commit exact et date ;
> • elle affiche la licence, le nombre de fichiers et de scripts ;
> • elle contrôle le format (nom, description, un seul SKILL.md) et corrige
> le nom si besoin ;
> • elle scanne le contenu : consignes suspectes, fuites de données, texte
> invisible ou encodé, secrets oubliés, code dangereux, accès à Internet,
> paquets cachés dans le Skill, et prépare une relecture par ton IA si tu veux un second avis ;
> • quand un dépôt publie le même Skill pour plusieurs outils, elle prend
> la variante la plus adaptée à ton IA ;
> • elle construit le ZIP au format attendu par Claude, ChatGPT, Gemini ou
> Mistral (Vibe), avec une version réduite pour les très gros Skills,
> ouvre la page d'import de ton IA et te guide, étape par étape ;
> • pour Claude Code (et l'onglet « Code » de Claude Desktop), elle donne
> la commande qui installe le Skill complet, ou une demande à coller dans
> Claude Code.
>
> Gratuite, sans compte, en français et en anglais. Elle ne contacte que
> GitHub, ne lit aucune autre page, n'envoie aucune donnée à Join Médicis
> ni à personne. L'import dans ton IA, c'est toi qui le fais.
>
> Le scan cherche des signes connus : il ne prouve pas qu'un Skill est sûr.
> Lis le SKILL.md d'un auteur que tu ne connais pas.
>
> Par Join Médicis, la bibliothèque IA gratuite des marketeurs
> francophones. Code source ouvert (MIT) :
> github.com/Aleksander-Siebert/join-medicis-ressources

**Site** : https://joinmedicis.com/ressources/outils/extension-chrome

**Assistance** : joinmedicis@gmail.com (adresse de contact publique du
site, déjà dans la politique de confidentialité). Signalements et
contributions : les issues du dépôt `skill-to-ai` (lien « Signaler un
problème » dans les réglages de l'extension).

## Fiche en anglais

**Name**: Install a Skill (Join Médicis)

**Summary** (`_locales/en`, 111 characters):

> Install a GitHub Skill in Claude, ChatGPT, Gemini or Mistral: security scan, ready-to-import ZIP, guided steps.

**Description**:

> Found a Skill on GitHub and want to use it in your AI, without the command
> line? Open the repository and click the icon.
>
> What the extension does:
> • it finds the Skills on the GitHub page (a folder that contains a
> SKILL.md file), even in a repository with dozens of them;
> • it pins the version: branch, exact commit and date;
> • it shows the license and the number of files and scripts;
> • it checks the format (name, description, a single SKILL.md) and fixes
> the name when needed;
> • it scans the content: suspicious instructions, data leaks, invisible or
> encoded text, leftover secrets, dangerous code, Internet access, packages
> hidden in the Skill, and prepares a review prompt for your AI if you want a second opinion;
> • when a repository publishes the same Skill for several tools, it picks
> the variant that best fits your AI;
> • it builds the ZIP in the format Claude, ChatGPT, Gemini or Mistral
> (Vibe) expects, with a reduced version for very large Skills, opens your
> AI's import page and guides you step by step;
> • for Claude Code (and the “Code” tab of Claude Desktop), it gives the
> command that installs the full Skill, or a request to paste into Claude
> Code.
>
> Free, no account, in English and French. It only talks to GitHub, reads
> no other page and sends no data to Join Médicis or anyone else. You do
> the import into your AI yourself.
>
> The scan looks for known warning signs: it does not prove a Skill is
> safe. Read the SKILL.md of an author you don't know.
>
> By Join Médicis, the free AI library for French-speaking marketers. Open
> source (MIT): github.com/Aleksander-Siebert/join-medicis-ressources

**Website**: https://joinmedicis.com/ressources/outils/extension-chrome

## Visuels ([règles](https://developer.chrome.com/docs/webstore/images))

Les logos de Claude, Claude Code, ChatGPT, Gemini et Mistral apparaissent
dans le panneau pour désigner chaque IA ; ils restent dans les captures
(décision du 21 décembre 2026), qui montrent le vrai panneau. Ils ne vont ni
dans l'icône de l'extension ni dans les vignettes, où les IA sont nommées en
texte.

| Visuel | Règle | État |
|---|---|---|
| Icône 128 × 128, PNG, dans le paquet | dessin de 96 × 96 et 16 pixels transparents de chaque côté | fait : `icones/icone-128.png` (produite par `outils/icones.py`) |
| Captures d'écran | obligatoires : au moins 1, jusqu'à 5 ; 1280 × 800 (préférable) ou 640 × 400, coins carrés, sans marge | faites : `visuels/fr/capture-1.png` à `capture-5.png`, et `visuels/en/` (liste d'un dépôt, Skill vérifié, Skill piégé, étapes Claude, ZIP pour Gemini en mode sombre) |
| Petite vignette 440 × 280 | facultative, mais « les extensions sans petite image sont affichées après celles qui en ont une » | faite : `visuels/fr/vignette-440x280.png` et `visuels/en/` (icône, nom, accroche, sans logo d'IA) |
| Grande vignette 1400 × 560 | facultative, nécessaire pour être mise en avant | faite : `visuels/fr/grande-vignette-1400x560.png` et `visuels/en/` (nom, accroche, IA nommées en texte, panneau) |

`node outils/visuels.mjs` refait tout : le vrai panneau, chargé dans
Chromium, ouvert sur des dépôts fictifs (`exemple/skills-marketing`,
`example/marketing-skills`), sans aucune donnée réelle, puis mis en page
aux couleurs de Join Médicis. Les étoiles et les dates affichées sont
celles de ces dépôts fictifs.

## Onglet « Pratiques de confidentialité »

([page d'aide](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy))

**Objectif unique** :

> Installer dans une IA (Claude, Claude Code, ChatGPT, Gemini ou Mistral) un
> Skill publié sur GitHub : l'extension lit le dossier du Skill sur GitHub,
> le contrôle, construit le fichier ZIP à importer et affiche les étapes
> d'import.

**Justification des permissions** :

| Permission | Justification à coller |
|---|---|
| `sidePanel` | L'interface de l'extension est un panneau latéral, ouvert au clic sur l'icône, qui reste visible pendant la navigation sur GitHub. |
| `storage` | Garde dans le navigateur la dernière IA choisie, la langue, le thème (clair ou sombre) et, si l'utilisateur en saisit un, son jeton GitHub facultatif. Rien n'est synchronisé ni envoyé ailleurs. |
| `https://github.com/*` | Lire l'adresse de l'onglet GitHub actif pour savoir quel dépôt ou dossier analyser. Aucune autre adresse n'est lue, aucun script n'est injecté. |
| `https://api.github.com/*` | Lire la branche par défaut, le commit, la licence et la liste des fichiers du dépôt ouvert. |
| `https://raw.githubusercontent.com/*` | Télécharger les fichiers du Skill, au commit figé, pour les contrôler et construire le ZIP. |

**Code distant** : « Non, je n'utilise pas de code distant ». Tout le code
JavaScript est dans le paquet. Les fichiers téléchargés depuis GitHub sont
traités comme des données : affichés en texte, scannés, rangés dans le ZIP,
jamais exécutés. Un test (`tests/manifest.test.mjs`) vérifie l'absence
d'`eval`, de `new Function`, d'`innerHTML` et de script distant.

**Données** :

| Catégorie | Ce que fait l'extension | Case à cocher |
|---|---|---|
| Informations d'authentification | Jeton GitHub facultatif, saisi par l'utilisateur, gardé dans le navigateur, envoyé seulement à api.github.com pour lever la limite de consultation | **cocher** (décision du 21 décembre 2026, choix prudent) |
| Historique web | Lit l'adresse de l'onglet GitHub actif, sans la garder ni l'envoyer ailleurs qu'à GitHub (propriétaire et nom du dépôt) | non [à vérifier], même raison |
| Contenu du site web | « Faire relire par mon IA », au clic : ouvre la page de l'IA choisie ; un prompt court (texte public du Skill et consignes de relecture) est placé dans l'adresse de cette page, donc transmis à l'IA à son ouverture | **cocher** (décision du 21 décembre 2026) |
| Toutes les autres | rien | non |

**Certifications** : cocher celles qui attestent l'« usage limité » des
données (page d'aide). Elles portent sur la vente des données, l'usage sans
rapport avec l'objectif unique et l'évaluation d'un crédit [à vérifier] :
libellés exacts à relire dans le tableau de bord.

## Politique de confidentialité

Sur joinmedicis.com, en français et en anglais, par la PR du site
(`src/app/ressources/outils/extension-chrome/confidentialite/page.tsx`).
Adresse à coller dans le tableau de bord :
https://joinmedicis.com/ressources/outils/extension-chrome/confidentialite.
Elle dit ce que l'extension lit (l'adresse de l'onglet GitHub), contacte
(GitHub seulement, et la page d'import de l'IA ouverte en onglet), garde
dans le navigateur (dernière IA, langue, thème, jeton facultatif) et ne fait pas.
À mettre à jour avec toute permission ou donnée ajoutée.
