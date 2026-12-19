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
- **Politique de confidentialité** : une adresse web est demandée ; un texte
  prêt à publier est en bas de ce fichier.
- **Captures d'écran** : à produire (voir « Visuels »).
- **Paquet** : ZIP du contenu de `extensions/chrome/` sans `tests/`,
  `outils/` ni `package.json` : {{à compléter}} (script de paquet à écrire au
  moment de la publication).

## Fiche

**Nom** : Installer un Skill (Join Médicis)

**Résumé** (champ `description` du manifeste, 132 caractères au plus,
[règle](https://developer.chrome.com/docs/extensions/reference/manifest/description)) :

> Installe un Skill de GitHub dans Claude, ChatGPT, Gemini ou Mistral : scan de sécurité, ZIP prêt à importer, étapes guidées.

**Catégorie** : {{à compléter}}

**Langue** : français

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
> et prépare une relecture par ton IA si tu veux un second avis ;
> • quand un dépôt publie le même Skill pour plusieurs outils, elle prend
> la variante la plus adaptée à ton IA ;
> • elle construit le ZIP au format attendu par Claude, ChatGPT, Gemini ou
> Mistral (Vibe), ouvre la page d'import de ton IA et te guide, étape par
> étape.
>
> Gratuite, sans compte. Elle ne contacte que GitHub, ne lit aucune autre
> page, n'envoie aucune donnée à Join Médicis ni à personne. L'import dans
> ton IA, c'est toi qui le fais.
>
> Le scan cherche des signes connus : il ne prouve pas qu'un Skill est sûr.
> Lis le SKILL.md d'un auteur que tu ne connais pas.
>
> Par Join Médicis, la bibliothèque IA gratuite des marketeurs
> francophones. Code source ouvert (MIT) :
> github.com/Aleksander-Siebert/join-medicis-ressources

**Site** : https://joinmedicis.com

**Assistance** : {{à compléter}} (adresse des issues GitHub du dépôt, ou une
adresse e-mail de Join Médicis)

## Visuels ([règles](https://developer.chrome.com/docs/webstore/images))

Les logos de Claude, ChatGPT, Gemini et Mistral apparaissent dans le
panneau pour désigner chaque IA. Ils ne vont ni dans l'icône de
l'extension ni dans la petite vignette. Avant de publier, relire ce que
les règles du Chrome Web Store disent des marques d'autrui dans les
captures d'écran [à vérifier].

| Visuel | Règle | État |
|---|---|---|
| Icône 128 × 128, PNG, dans le paquet | dessin de 96 × 96 et 16 pixels transparents de chaque côté | fait : `icones/icone-128.png` (produite par `outils/icones.py`) |
| Captures d'écran | obligatoires : au moins 1, jusqu'à 5 ; 1280 × 800 (préférable) ou 640 × 400, coins carrés, sans marge | à produire : liste d'un dépôt, rapport « Rien à signaler », rapport « À éviter », étapes Claude, étapes Gemini |
| Petite vignette 440 × 280 | facultative, mais « les extensions sans petite image sont affichées après celles qui en ont une » | à produire |
| Grande vignette 1400 × 560 | facultative, nécessaire pour être mise en avant | plus tard |

Les captures se font avec `CAPTURES=dossier node tests/navigateur.mjs`
(faux dépôt, aucune donnée réelle) puis mise en page au format 1280 × 800.

## Onglet « Pratiques de confidentialité »

([page d'aide](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy))

**Objectif unique** :

> Installer dans une IA (Claude, ChatGPT, Gemini ou Mistral) un Skill publié
> sur GitHub : l'extension lit le dossier du Skill sur GitHub, le contrôle,
> construit le fichier ZIP à importer et affiche les étapes d'import.

**Justification des permissions** :

| Permission | Justification à coller |
|---|---|
| `sidePanel` | L'interface de l'extension est un panneau latéral, ouvert au clic sur l'icône, qui reste visible pendant la navigation sur GitHub. |
| `storage` | Garde dans le navigateur la dernière IA choisie et, si l'utilisateur en saisit un, son jeton GitHub facultatif. Rien n'est synchronisé ni envoyé ailleurs. |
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
| Informations d'authentification | Jeton GitHub facultatif, saisi par l'utilisateur, gardé dans le navigateur, envoyé seulement à api.github.com pour lever la limite de consultation | à décider [à vérifier] : la cocher est le choix prudent, la FAQ « User Data » dit si une donnée qui ne quitte le navigateur que vers le service auquel elle appartient compte comme « collectée » |
| Historique web | Lit l'adresse de l'onglet GitHub actif, sans la garder ni l'envoyer ailleurs qu'à GitHub (propriétaire et nom du dépôt) | non [à vérifier], même raison |
| Toutes les autres | rien | non |

**Certifications** : cocher celles qui attestent l'« usage limité » des
données (page d'aide). Elles portent sur la vente des données, l'usage sans
rapport avec l'objectif unique et l'évaluation d'un crédit [à vérifier] :
libellés exacts à relire dans le tableau de bord.

## Politique de confidentialité (texte à publier sur joinmedicis.com)

> **Extension « Installer un Skill » : confidentialité**
>
> L'extension ne collecte, ne vend et ne partage aucune donnée personnelle.
> Elle n'a pas de serveur : tout se passe dans ton navigateur.
>
> Ce qu'elle lit : l'adresse de l'onglet actif quand c'est une page
> github.com, pour savoir quel Skill analyser. Elle ne lit aucune autre page.
>
> Ce qu'elle contacte : GitHub seulement (api.github.com et
> raw.githubusercontent.com), pour lire le dépôt ouvert. GitHub reçoit ces
> demandes comme celles de ton navigateur ; sa politique de confidentialité
> s'applique.
>
> Ce qu'elle garde, dans ton navigateur uniquement : la dernière IA choisie
> et, si tu en saisis un, ton jeton GitHub. Tu les effaces en désinstallant
> l'extension, ou en vidant le champ du jeton dans « Réglages ».
>
> Ce qu'elle ne fait pas : pas de compte, pas de mesure d'audience, pas de
> publicité, aucun accès aux sites des IA. L'import du Skill dans ton IA,
> c'est toi qui le fais.
>
> Contact : {{à compléter}}. Dernière mise à jour : {{à compléter}}.
