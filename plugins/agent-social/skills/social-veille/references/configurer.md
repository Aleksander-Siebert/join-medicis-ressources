# Configurer la veille

Un fichier, `veille.json`, relu à chaque veille. Modèle : `modeles/veille.json`.
Exemple rempli : `exemples/join-medicis/veille.json`.

## Où il vit

| Usage | Emplacement |
|---|---|
| Agent social (dépôt privé, Claude Code ou claude.ai/code) | `veille/veille.json` et `veille/idees.json` dans le dépôt |
| `/social-veille` seul dans Claude Code | `~/.claude/social/` |
| Projet claude.ai | fichiers du Projet ; le fichier mis à jour est donné en fin de séance, à redéposer |

Le fichier dit de quoi parle la personne et où elle s'informe : il ne va
jamais dans un dépôt public.

## Les champs

| Champ | Rôle | Défaut |
|---|---|---|
| `personne` | pour qui la veille travaille, en une ligne | à compléter |
| `langue` | langue des posts ; un élément dans une autre langue perd 15% de pertinence (sauf source primaire) | `fr` |
| `fenetre_jours` | période lue | 7 |
| `piliers` | thèmes et leurs expressions | à compléter |
| `exclure.mots`, `exclure.domaines` | ce qui ne remonte jamais | vides |
| `sources` | flux RSS : `nom`, `url`, `theme`, `primaire` (annonce officielle), `langue` (si le titre est trop court pour la reconnaître), `actif` | 13 flux testés |
| `hacker_news` | recherche Hacker News sur les expressions | `true` |
| `references_engagement` | recalibrage de l'engagement par plateforme (`references/classement.md`) | vide |
| `seuils` | `pertinence` (0,5), `solide_pertinence` (0,7), `poids` | voir classement |

## Les piliers : la partie qui décide de tout

Un pilier est un thème dont la personne parle ; ses **expressions** sont les
mots que les médias écrivent quand ils en parlent. Le script compare chaque
titre et chaque résumé à ces expressions.

**Bonnes expressions**

- 1 à 4 mots, au vocabulaire des sources : « facture électronique »,
  « algorithme LinkedIn », « AI Overviews », « personal branding ».
- Un nom propre précis vaut une expression : « Search Console »,
  « Mistral », « TikTok Shop ».
- Si des sources sont anglaises, l'expression anglaise en plus :
  « IA générative marketing » et « generative AI marketing ».
- 3 à 8 expressions par pilier. Au-delà, le pilier devient un fourre-tout.

**Mauvaises expressions, et pourquoi**

| Expression | Problème | À la place |
|---|---|---|
| « marketing », « IA », « digital » | un mot seul et large fait remonter la moitié des articles | « IA générative marketing », « agent IA » |
| « X » (le réseau) | une lettre seule ne se compare pas | « Twitter », « réseau X », « Grok » |
| « la transformation des usages » | aucun média n'écrit ça | les mots concrets du sujet |
| « de la », « pour les » | mots vides, le script les refuse | |

**Comment le script compte** : tous les mots de l'expression dans le titre
= 1 ; dans le titre et le résumé = 0,8 ; un mot seul dans le titre = 0,7,
dans le résumé seulement = 0,45 ; au moins 2 mots sur 3 = 0,5. Pluriels,
accents et familles de mots sont rapprochés (« créateurs » et « créateur »,
« algorithme » et « algorithmes » ont la même racine ; « créatrice » non). Le seuil est 0,5 : un mot seul cité au détour d'un
résumé ne suffit pas.

## Les sources

1. Pars de la liste de `modeles/veille.json`. Chaque flux a été ouvert le
   2 décembre 2026 ; la liste complète, avec les flux refusés, est dans
   `commun/preuves.md`.
2. Demande à la personne ce qu'elle lit vraiment : médias, newsletters,
   blogs d'outils, comptes. Pour un média, cherche l'adresse de son flux
   (souvent `/feed/`, `/rss`, `/feed.xml`), puis teste.
3. Marque `"primaire": true` une source officielle (blog d'une plateforme,
   d'un éditeur, d'une administration) : une annonce officielle est un sujet
   solide même seule.
4. Une newsletter sans flux, un compte X, un créateur LinkedIn : ils passent
   par les éléments collés ou la recherche web (`references/sources.md`).

Test :

```
python3 scripts/collecter.py veille.json --verifier
```

Chaque source affiche son état (`ok`, `vide`, `refusé`, `introuvable`,
`délai dépassé`, `format inconnu`). Une source en échec reste dans le
fichier si la personne y tient : elle passera par la recherche web.

## Exclusions

- Mots : un concurrent dont la personne ne parle jamais, un sujet hors ligne
  éditoriale (pour Join Médicis, un sujet de cybersécurité qui parle aux DSI
  et pas aux marketeurs).
- Domaines : un site qui republie sans valeur, un média que la personne ne
  veut pas citer.

## Après la première semaine

Regarde le rapport avec la personne : trop de bruit, des expressions trop
larges ; rien de solide, des expressions trop étroites ou des sources
trop peu nombreuses. On ajuste le fichier, jamais les seuils du script,
sauf si la même erreur revient trois semaines de suite.
