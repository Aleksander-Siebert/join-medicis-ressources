# Parcours complet : la veille de Join Médicis, semaine du 25 novembre au 2 décembre 2026

Exemple réel : la veille a tourné le 2 décembre 2026 depuis une session
cloud, sur de vrais médias. Les articles, dates et liens sont réels ; les
idées sont des propositions pour Join Médicis, et ce que Claude ne sait pas
d'Aleksander reste `{{à compléter}}`. Fichiers de ce dossier :

| Fichier | Rôle |
|---|---|
| `veille.json` | la configuration : 4 piliers proposés pour l'exemple, 13 flux, Hacker News |
| `collecte-2026-12-02.json` | la sortie de `collecter.py` (éléments de la période, résumés coupés à 300 caractères) |
| `veille-2026-12-02.md` | le rapport de `veille.py` |
| `idees.json` | la file d'idées après le « oui » |

## 1. Collecte

```
python3 scripts/collecter.py veille.json --sortie collecte-2026-12-02.json
```

```
380 éléments dans la période (1590 hors période écartés), 14/14 sources répondent → collecte-2026-12-02.json
```

Une minute. Les 1 590 éléments hors période viennent surtout du flux
d'OpenAI, qui renvoie tout son historique. Pour cet exemple, l'étape de
recherche web (posts LinkedIn et X, fils Reddit) n'a pas été faite et rien
n'a été collé : le rapport ne montre que les flux et Hacker News. Dans une
vraie semaine, c'est là qu'entrent les posts marquants vus par Aleksander.

## 2. Classement

```
python3 scripts/veille.py collecte-2026-12-02.json --config veille.json --sortie veille-2026-12-02.md
```

Résumé (texte complet : `veille-2026-12-02.md`) : 1 970 éléments lus,
185 hors sujet, 12 doublons, 183 retenus en 165 sujets ; **4 solides**,
**44 pistes à une source**. Les fils de Hacker News, très commentés mais
anglophones et peu liés au marketing, finissent en signaux faibles.

## 3. Jugement

**Regroupement.** Le sujet solide n°1 (clics des AI Overviews dans la
Search Console, Abondance et Blog du Modérateur) et le n°2 (le billet de
Google Search Central) sont la même histoire, en deux langues : le script
ne peut pas les relier, le jugement le fait. L'histoire a un ordre qui
compte : le 30 novembre, le Blog du Modérateur relaie une rumeur de Search
Engine Roundtable fondée sur une source anonyme ; le 1er décembre, Google
annonce quatre nouveautés de la Search Console sur son blog officiel, et
Abondance écrit que les rapports d'IA générative affichent depuis ce jour
les clics et le CTR moyen. **L'idée cite l'annonce de Google, pas la
rumeur.**

**Vérification** (pages ouvertes le 2 décembre 2026) :

| Source | Date | Ce qu'elle dit |
|---|---|---|
| Google Search Central | 1er décembre 2026 | quatre mises à jour de la Search Console sur l'IA générative ; les requêtes IA, souvent uniques, ne sont pas montrées une par une, pour la confidentialité |
| Abondance | 1er décembre 2026 | clics et CTR moyen dans les rapports d'IA générative depuis le 1er décembre |
| Blog du Modérateur, AI Act | 1er décembre 2026 | article 50 : depuis le 2 août 2026, les fournisseurs d'IA générative doivent rendre leurs productions identifiables ; les outils lancés avant cette date perdent leur délai ; filigrane ou métadonnées |
| Abondance, agents IA | 1er décembre 2026 | un agent de navigateur lit une page par captures d'écran, code HTML et arbre d'accessibilité |
| Blog du Modérateur, artefacts | 26 novembre 2026 | annonce d'Anthropic du 24 novembre : un artefact de Claude peut devenir une application Mac ou Windows, en bêta dans l'application de bureau |
| Maddyness | 1er décembre 2026 | tribune : les créateurs de contenu lanceront les prochaines grandes entreprises ; cite une enquête Gartner sans lien |

Le chiffre Gartner de la tribune n'entre dans aucune idée : il renvoie à une
source qu'il faudrait d'abord trouver.

**Les 4 signaux, sujet par sujet**

| Sujet | Attention | Débat | Nouveauté | Conséquence pour les marketeurs | Join Médicis a-t-il quelque chose à ajouter ? | Décision |
|---|---|---|---|---|---|---|
| Clics IA dans la Search Console | oui (3 sources dont Google) | non | oui | oui | oui : le pack GEO, et les chiffres de joinmedicis.com `{{à compléter}}` | **gardé** |
| AI Act, marquage des contenus IA | une source | oui (qui doit signaler quoi ?) | oui | oui | oui : la question que se posent les utilisateurs des Skills | **gardé**, à vérifier au texte |
| Agents IA et sites, selon Google | une source | non | oui | oui | oui : ce qu'un audit GEO en tire | **gardé** |
| Artefacts de Claude en applications | oui (2 sources) | non | oui | oui | oui : un outil construit sans coder `{{à compléter}}` | **gardé** |
| Tribune « créateurs de contenu » | une source | oui | non | indirecte | oui : une position courte | **gardé**, pour X |
| OpenAI et AWS à re:Invent | une source primaire | non | oui | non | rien à ajouter | écarté |
| Agents IA et cybersécurité (JDN, 3 articles) | oui | non | oui | non (public DSI) | rien à ajouter | écarté |
| Statistiques d'exploration de la Search Console | une source | non | non (guide) | oui | non cette semaine | écarté : guide, à garder pour une semaine creuse |

## 4. Idées proposées

```
Veille du 25/11 au 02/12 : 14 sources sur 14, 1 970 éléments, 4 sujets solides, 44 pistes.

| # | Idée | Angle | Plateforme | Format | Pilier | Preuve |
|---|---|---|---|---|---|---|
| 1 | Search Console affiche les clics des AI Overviews et de l'AI Mode | Ce qu'on regardera dans ces rapports, et ce qu'ils ne montreront pas | les deux | post + fil | SEO et GEO | developers.google.com, 01/12 |
| 2 | AI Act : le marquage des contenus IA depuis le 2 décembre | Qui doit marquer quoi, et la question qui reste pour un marketeur | LinkedIn | carrousel | Règles du numérique | blogdumoderateur.com, 01/12 |
| 3 | Agents IA : comment Google conseille de préparer son site | Les trois façons dont un agent lit une page, et ce qu'un audit GEO doit en tirer | LinkedIn | carrousel | SEO et GEO | abondance.com, 01/12 |
| 4 | Les artefacts de Claude deviennent des applications | Ce que ça change pour un marketeur qui fabrique ses outils sans coder | les deux | post + tweet | IA et marketing | blogdumoderateur.com, 26/11 |
| 5 | Les créateurs de contenu, futurs fondateurs | La confiance ne se délègue pas à un agent | X | tweet | Réseaux sociaux | maddyness.com, 01/12 |

Écartés : OpenAI et AWS (rien à ajouter), agents IA et cybersécurité (public DSI), statistiques d'exploration (guide, semaine creuse).
Non lus : aucun parmi les sujets gardés.
À compléter : idée 1, les premiers chiffres de clics IA de joinmedicis.com ; idée 4, l'outil construit.
À vérifier : idée 2, les obligations de ceux qui publient (article 50, texte officiel), avant d'écrire.

Je les ajoute à la file d'idées ?
```

Pour un rythme de 3 posts LinkedIn et 7 posts X : les idées 1 et 4 donnent
chacune un post LinkedIn et un ou deux posts X, les idées 2 et 3 deux
carrousels, l'idée 5 un tweet. Le reste de la semaine X vient de la réserve
d'expérience.

## 5. File d'idées, après le « oui »

```
python3 scripts/idees.py ajouter idees.json --titre "Search Console affiche les clics des AI Overviews et de l'AI Mode" --angle "Ce qu'on regardera dans ces rapports, et ce qu'ils ne montreront pas" --pilier "SEO et GEO" --plateforme les-deux --format "post + fil" --preuve https://developers.google.com/search/blog/2026/12/search-generative-ai-insights --preuve https://www.abondance.com/20261201-3125053-annonce-clics-ctr-ai-discover-search-console.html
```

```
I001 ajoutée : « Search Console affiche les clics des AI Overviews et de l'AI Mode » (les-deux, post + fil).
```

Et ainsi de suite jusqu'à I005 (`idees.json`). La semaine suivante, si la
Search Console revient dans l'actualité, `ajouter` répondra « Déjà dans la
file : I001 … vue 2 fois », et `veille.py --idees idees.json` l'affichera
dans la colonne « Déjà vu ».
