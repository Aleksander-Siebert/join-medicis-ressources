# Le classement : formules, seuils, limites

Tout ce qui suit est fait par `scripts/veille.py`. Les constantes sont en
tête du fichier, avec leur raison. Inspiré du classement de last30days
(Matt Van Horn, MIT : engagement en logarithme par plateforme, dédoublonnage
en deux temps, plafond par source, seuil de confiance), réécrit pour le
français et pour des sources sans engagement.

## 1. Fenêtre

Gardé : un élément daté entre le début et la fin de la fenêtre (un jour de
marge après la fin pour les fuseaux). Écarté et compté :

- **sans date**, s'il vient d'un flux (un guide permanent n'est pas une
  actualité) ; un élément collé sans date est gardé, l'utilisateur l'a
  choisi cette semaine ;
- **hors fenêtre** (un flux qui renvoie tout son historique, comme celui
  d'OpenAI, perd ainsi l'essentiel de ses éléments).

## 2. Exclusions

Mots (forme repliée, sans accents, mot entier) et domaines de
`veille.json`.

## 3. Pertinence (0 à 1)

Pour chaque expression de chaque pilier, sur les termes racinisés
(`commun/texte_fr.py` : minuscules, sans accents, pluriels et suffixes
courants retirés, mots vides français et anglais retirés, élision « l' »
retirée, sigles « IA », « UX », « RH » gardés) :

| Cas | Score |
|---|---|
| tous les termes de l'expression dans le titre | 1,0 |
| tous dans titre + résumé | 0,8 |
| expression d'un seul terme, dans le titre | 0,7 |
| au moins 2 termes sur 3 (expression de 2 termes ou plus) | 0,5 |
| expression d'un seul terme, dans le résumé seulement | 0,45 |
| sinon | 0 |

La pertinence d'un élément est son meilleur score ; son pilier, celui de
l'expression gagnante. Un élément dans une autre langue que `langue`
(détectée par les mots outils ; titre trop court : langue déclarée de la
source, anglais pour Hacker News) est multiplié par 0,85, sauf source
primaire. **Seuil : 0,5.** Un texte qui ne partage avec une expression que
« de, les, pour » obtient 0 (testé).

## 4. Doublons

1. Même adresse une fois normalisée : sans `www.`, `m.`, `amp`, paramètres de
   suivi (`utm_*`, `fbclid`, `gclid`, `xtor`…), ancre ni barre finale. Le
   doublon ajoute sa source à l'original.
2. Même domaine et titres presque identiques (similarité ≥ 0,7).

## 5. Sujets

Regroupement glouton : les éléments, du plus pertinent au moins pertinent,
rejoignent le premier sujet dont un membre leur ressemble assez
(similarité ≥ 0,34). Similarité = le maximum de :

- cosinus TF-IDF des termes du titre et des 25 premiers mots du résumé (un
  terme rare de la semaine pèse plus qu'un terme partout présent) ;
- Jaccard des termes du titre.

Pour regrouper, les termes sont comparés sur leurs 7 premières lettres
(« cryptanalysis » et « cryptanalytic »).

**Limite assumée.** Le seuil de 0,34 a été choisi sur une semaine réelle
(1 980 éléments, 14 sources, 2 décembre 2026) et sur les flux de test. À
0,30, des histoires différentes commencent à se coller en chaîne. Le script
regroupe donc **la même histoire écrite avec les mêmes mots**, pas **le même
thème** : dans l'exemple de Join Médicis, le billet de Google en anglais sur
la Search Console et les deux articles français qui le relaient restent
séparés. Le regroupement par thème est un jugement, fait par l'IA
(`references/jugement.md`).

## 6. Score d'un sujet (0 à 100)

| Composante | Calcul | Poids |
|---|---|---|
| Pertinence P | meilleure pertinence des éléments | 45% |
| Couverture C | sources distinctes n : (n − 1) / 3, plafonné à 1 | 20% |
| Engagement E | meilleur engagement connu (voir 7), ou **inconnu** | 20% |
| Fraîcheur F | 1 − âge du plus récent / fenêtre | 15% |

Un engagement inconnu (article de flux) est **retiré du calcul**, et les
autres poids sont rapportés à 100 : un article n'est pas puni de ne pas
avoir de compteur. Une source compte 3 éléments au plus dans un sujet.

## 7. Engagement (0 à 1)

Moyenne pondérée de log(1 + compteur), divisée par la référence de la
plateforme (la valeur qui vaut 1) :

| Plateforme | Poids | Référence |
|---|---|---|
| Hacker News | points 0,55, commentaires 0,45 | 6,2 (≈ 500) |
| Reddit | points ou j'aime 0,5, commentaires 0,35, partages 0,15 | 7,6 (≈ 2 000) |
| LinkedIn | j'aime 0,55, commentaires 0,30, partages ou republications 0,15 | 7,6 (≈ 2 000) |
| X | j'aime 0,55, republications 0,25, commentaires 0,15, citations et signets 0,05 | 9,2 (≈ 10 000) |
| YouTube | vues 0,45, j'aime 0,32, commentaires 0,23 | 11,5 |

Ces références viennent de last30days (`lib/signals.py`) et visent des
audiences anglophones. Pour un compte francophone plus petit, recalibre
dans `veille.json` : `"references_engagement": {"linkedin": 6.2}` (≈ 500).
Ne change une référence qu'après trois semaines où elle classe mal.

Les poids ne sont **pas** ceux des algorithmes des plateformes : ils mesurent
l'attention qu'un sujet a reçue, pas ce qu'un post obtiendra.

## 8. Confiance

| Niveau | Condition |
|---|---|
| **solide** | P ≥ 0,7 et (2 sources ou plus, ou E ≥ 0,5, ou source primaire) |
| **piste** | P ≥ 0,7, une seule source, pas d'engagement net |
| **faible** | P < 0,7 |

Ordre du rapport : solides, puis pistes, puis faibles, chacun par score ;
les sujets déjà publiés ou programmés passent en fin, dans « Déjà
traités ». Aucun sujet solide : « Rien de solide cette semaine ».

## 9. Déjà vu

Un sujet est rapproché d'une idée de la file si une de ses adresses est une
preuve de l'idée, ou si les titres se ressemblent (≥ 0,5). Idée publiée ou
programmée : le sujet est « déjà traité ».

## Sans script

Sans exécution de code, applique la même méthode à la main sur 20 à 40
éléments : écarte le hors période et le sans date, note la pertinence avec
le tableau du 3, regroupe les titres qui racontent la même histoire, compte
les sources, note l'engagement visible. Dis que le classement est
**estimé**, et ne donne pas de score à l'unité près.
