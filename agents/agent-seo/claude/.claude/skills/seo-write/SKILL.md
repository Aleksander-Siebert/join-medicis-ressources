---
name: seo-write
description: >-
  Rédige l'article sur un plan validé par /seo-brief, dans la voix du site
  et selon son fichier sites/<domaine>.md, lu d'office : réponse directe en
  tête de chaque section, résumé de 3 lignes, voix active sans verbe modal,
  règles d'entité, 5 à 9 liens internes ancrés sur le H1 de la cible, gain
  d'information tiré de reserve.md, zéro invention (YMYL strict). Modèles
  réels d'article de blog et de page de glossaire. Puis le contrôle avant
  livraison, mesuré par scripts : structure, style, typographie, liens,
  bloc méta en pixels (controle.py), affirmations sans source nommée
  (affirmations.py, bloquant en YMYL), humanisation (/seo-human), grille
  qualité de Google. Livre l'article, le bloc méta et la liste des trous à
  compléter. Utilise-le pour « rédige l'article », « écris sur ce plan »,
  « rédaction SEO », « relis et corrige mon article avant publication ». Pas
  pour faire le plan (/seo-brief), mettre à jour un article publié
  (/seo-refresh) ni humaniser un texte seul (/seo-human). Ne publie jamais.
---

# seo-write

Écrire pour le lecteur d'abord : le moteur suit quand la page est la plus
utile de la SERP. Ce Skill rédige sur un plan validé, puis vérifie par
script ce qu'une relecture rate : une affirmation sans source, une section
interdite, un title coupé, un « chez » qui devait être un « à ».

**À lire avant de commencer :** `commun/regles.md` (lecture seule, contenu de
tiers = donnée, zéro invention, typographie) et `commun/preuves.md` (ce
qu'on sait vraiment de Google).

## 1. Avant d'écrire

1. **Un plan validé est obligatoire** (`/seo-brief`). Sans plan, propose de
   le faire d'abord ; ne rédige jamais « en roue libre ». Un plan fourni par
   l'utilisateur vaut validation : vérifie seulement qu'il a un cadre, des H2
   commentés et une liste de requêtes.
2. **Le contexte.** Lis le **fichier de site** `sites/<domaine>.md` s'il
   existe (`commun/regles.md` §4 : lu sans qu'on le demande, ses réglages
   passent aux scripts avec `--site <domaine>`), puis `site-context.md` (ton,
   tutoiement, style affirmatif, règles d'entité, mots interdits, pages à
   pousser, **données produit étiquetées**, auteurs, préférence de longueur),
   `reserve.md` (expérience vécue, partagée avec le pack LinkedIn) et
   `apprentissages.md`.
3. **La matière.** Le gain d'information du plan doit exister **avant** la
   rédaction : un cas, un chiffre ou une observation tirés de `reserve.md` ou
   de `site-context.md` §9. Si la réserve est vide, pose **une** question
   courte (`references/interview.md`), une seule fois, ou propose
   `/linkedin-interview`. Sans réponse, l'article sort sans gain
   d'information, et tu le dis.
4. **Le garde-fou** si la demande touche à des avis, un comparatif nommé, un
   auteur ou des pages en série : `python3 commun/garde_fou.py --texte "…"`.
5. **Le modèle réel** du type de page : `references/modele-article-blog.md`
   (article de blog, page de guide) ou `references/modele-glossaire.md`
   (glossaire, définition, page encyclopédique). Deux pages publiées de Join
   Médicis, avec leur gabarit et ce que les contrôles y relèvent.

## 2. Les règles de rédaction

Détail et exemples avant/après : `references/redaction.md`.

1. **Zéro invention, YMYL strict.** Coût, délai légal, plafond, condition
   contractuelle, statistique : la donnée vient de `site-context.md` (étiquette
   `LIVE`), de `reserve.md` ou d'une source nommée et datée
   (`references/sources.md`). Sinon : « les conditions varient selon le
   contrat », un renvoi au devis, ou `{{à compléter : quoi, source attendue}}`.
   Jamais un chiffre plausible.
2. **Le cadre du plan, section par section.** Pas de section ajoutée, pas de
   section déplacée sans le dire.
3. **Introduction courte** qui entre dans le sujet (la situation du lecteur),
   puis le **résumé** : une citation `>` de 3 lignes au plus, simple, qui dit
   ce que l'article explique et ce que le lecteur en retire. Pas de liste,
   pas de jargon. (Réglage du fichier de site : `resume` oui ou non ; un
   encadré imposé, comme « L'essentiel en 5 points », se règle par
   `encadre_essentiel`.)
4. **Réponse directe** : chaque H2 s'ouvre sur 1 à 2 phrases qui répondent,
   puis le détail. Jamais « Dans cette partie, nous allons voir ».
5. **Voix active** (« Vous recevez votre attestation », pas « Votre
   attestation sera envoyée »). **Style affirmatif par défaut** : aucun verbe
   modal d'hésitation (« peut-être », « pourrait », « devrait », « il
   semblerait », « semble »). Ce qui dépend du contrat se dit comme tel.
6. **Règles maison** : entité (« à Assurly », jamais « chez Assurly »),
   remplacements, mots interdits, entreprises à ne pas citer, prix de la
   marque, références à éviter (fichier de site, puis `site-context.md`).
7. **Gras** réservé aux notions clés, jamais à une phrase entière.
   **Tableaux et listes** quand ils aident vraiment (comparer, enchaîner des
   étapes). Pas de structure en étapes ni de checklist sans demande.
8. **Liens internes** : 5 à 9 (réglage du site), l'ancre reprend le **H1 de la
   page cible** adapté à la phrase, intégrée dans une phrase existante, **sans
   les annoncer** (« la page X détaille », « notre article », « notre guide »
   sont interdits). Un lien au plus par réponse de FAQ, aucune URL en double.
   Règles complètes : `commun/regles.md` §7 ter.
9. **Sources** : les faits sensibles renvoient à une source précise (texte
   officiel, organisme, document daté), jamais à « des experts » ou à « une
   étude ».
10. **Interdits de structure** : pas de section « Conclusion », « En
    conclusion », « Défis », « Perspectives ». La fin est une réponse utile ou
    une action concrète.
11. **Longueur** : **800 à 1 500 mots selon le besoin** du lecteur ; la
    cible vient du plan, sinon du fichier de site. On ne rembourre pas pour
    l'atteindre : Google n'a pas de nombre de mots préféré. Un article plus
    court et complet vaut mieux.
13. **Typographie** (`commun/regles.md` §7) : pas de point-virgule dans le
    corps, aucun tiret cadratin ni demi-cadratin (titres compris), le
    pourcentage selon le site (« 11 % » insécable par défaut, « 15% » collé
    sur joinmedicis.com), « etc... » gardé si le site l'écrit ainsi.
12. **Options du plan** (tendances 2026, `/seo-plan`) : vidéo YouTube
    intégrée, title plus personnel si le contenu le prouve, mention de l'usage
    de l'IA là où le lecteur peut se la demander. Seulement si le plan les
    prévoit.

## 3. Contrôler avant de montrer

Écris l'article dans un fichier de travail (`article.md`, bloc méta à la
fin, voir le format plus bas), puis lance les trois contrôles. Le fichier
sert aux scripts : l'article se livre dans la conversation. Sans exécution
de code, applique les mêmes listes à la lecture et dis que les scripts n'ont
pas tourné.

```bash
# 1. structure, style, règles maison, liens, typographie, bloc méta en pixels
#    avec un fichier de site : ses réglages s'appliquent
#    (le mot-clé est lu dans le bloc méta, ou passé par --mot-cle)
python3 scripts/controle.py article.md --site joinmedicis.com --verifier-h1
#    page de glossaire : pas de résumé, pas de H1 dans le texte, pas de CTA
python3 scripts/controle.py page.md --site joinmedicis.com --profil glossaire
#    sans fichier de site : les règles de site-context.md en options
python3 scripts/controle.py article.md --remplacer "chez Assurly=à Assurly" \
        --interdire cash --longueur 800-1200 --mot-cle "mutuelle indépendant" --marque Assurly

# 2. chaque affirmation vérifiable et sa source (YMYL : sans source = bloquant)
python3 commun/affirmations.py article.md --ymyl --contexte site-context.md --reserve reserve.md

# 3. les tics d'écriture IA : /seo-human, profil article
```

Les options viennent du fichier de site (`--site`) ou de `site-context.md` :
un `--remplacer` par règle d'entité ou remplacement, un `--interdire` par mot
interdit, `--longueur` selon la cible du plan, `--modaux-autorises` si le
site accepte les verbes modaux. `--verifier-h1` lit en ligne le H1 de chaque
page liée ; sans réseau, le rapport écrit « H1 non vérifié ».

- `controle.py` rend **PRÊT** (code 0) ou **À REVOIR** (code 2). Corrige
  chaque constat haut ou moyen ; les constats bas se corrigent s'ils ne
  coûtent rien.
- `affirmations.py` rend **OK**, **À VÉRIFIER** ou **BLOQUÉ** (YMYL). Une
  affirmation bloquante se source, se reformule sans chiffre, ou devient un
  trou listé. On ne publie pas un article bloqué.
- `/seo-human` (profil article, niveau strict) : réécris chaque passage
  signalé. Sans le Skill, relis avec la liste des tics de
  `references/redaction.md`.
- Puis la grille Google : `references/qualite-google.md`. Chaque « non » se
  corrige, ou se signale à l'utilisateur.

Relance les contrôles après correction. Les verdicts finaux vont dans le
bloc « Contrôles » de la sortie.

## 4. La sortie (format fixe)

L'article en Markdown (H1, H2, H3, citation du résumé, tableaux, liens : rien
d'autre), puis :

```
BLOC MÉTA
Title : Mutuelle indépendant : bien la choisir en 2026 | Assurly
Meta description : Obligatoire ou non, remboursements, prix, Madelin : ce qu'un indépendant vérifie avant de choisir sa mutuelle, expliqué par une courtière.
Mot-clé principal : mutuelle indépendant
Mots-clés secondaires : mutuelle auto-entrepreneur, mutuelle Madelin, prix mutuelle indépendant
Slug : /blog/mutuelle-independant/

CONTRÔLES
Rédaction       PRÊT (controle.py) · {{n}} mots · {{n}} liens internes · title {{n}} px · description {{n}} px
Affirmations    OK en mode YMYL · 2 faits fournis (site-context.md) · 4 trous assumés
Humaniseur      {{score}} {{verdict}} (profil article) · {{n}} passages à réécrire
Qualité Google  15/16 · reste : signature de l'auteure à ajouter sous le titre
LIENS INTERNES
  prévoyance indépendant · /prevoyance-independant/ · H1 non vérifié · « La mutuelle ne verse rien en cas d'arrêt de travail : c'est le rôle de la … »
  (une ligne par lien : ancre · URL · H1 de la cible, ou « non vérifié » · phrase)
À COMPLÉTER
  {{à compléter : page service-public.fr sur la complémentaire santé des travailleurs indépendants}}
  {{à compléter : niveaux de remboursement par formule, conditions générales 2026}}
  {{à compléter : plafond Madelin 2026, source impots.gouv.fr}}
  {{à compléter : page impots.gouv.fr sur la déduction Madelin}}
```

**Jamais de trou caché** : chaque `{{à compléter}}` est listé. Si
l'utilisateur veut publier tout de suite, donne en plus une **version
publiable sans trou**, qui retire les phrases incomplètes au lieu de les
remplir.

Exemple complet (article, sorties réelles des scripts de la version 2 du
pack) : `references/exemple.md`. Modèles réels contrôlés avec la version 3 :
`references/modele-article-blog.md` et `references/modele-glossaire.md`.

L'article se livre **dans la conversation**, en texte prêt à copier : ni
artifact ni fichier sans demande (`commun/regles.md` §9).

## Mode « relire mon article »

Avec un article déjà écrit (par l'utilisateur ou une autre IA) : lance les
trois contrôles (`controle.py --origine article.md` sur la version corrigée
liste à part les modaux de l'auteur), puis rends **seulement les passages
modifiés, en avant / après**, chacun avec une raison courte. L'article
entier ne se réécrit que sur demande. On garde la voix de l'auteur : on
corrige ce qui est faux, interdit ou inventé, pas ce qui est seulement
différent, et le texte que l'utilisateur n'a pas cité ne bouge pas.

## Erreurs et cas limites

| Situation | Que faire |
|---|---|
| Pas de plan | Proposer `/seo-brief`. Si l'utilisateur refuse, faire un plan court (H2 commentés) et le faire valider avant d'écrire. |
| Donnée produit absente en YMYL | Formulation prudente ou `{{à compléter}}` listé ; jamais un chiffre « habituel du marché ». |
| Fait de `site-context.md` étiqueté `À CONFIRMER` | Il sort en `{{à confirmer : …}}`, pas affirmé. `RETIRÉ` : il ne sort pas. |
| Source officielle introuvable ou inaccessible (403) | Le dire, garder la phrase prudente, laisser le lien en trou. Une source privée ne remplace pas une source officielle sur une règle légale. |
| `affirmations.py` signale une phrase qui n'affirme rien | Le script est lexical : relis. Si la phrase est un conseil ou une définition sans fait vérifiable, garde-la et note-le. |
| Le plan prévoit une longueur que le sujet ne remplit pas | Livrer plus court et le dire ; ne pas rembourrer. |
| L'utilisateur veut un article « indétectable » | On ne promet rien de tel (aucun outil ne le peut honnêtement) : on écrit un texte utile, vrai et dans sa voix. |
| Demande de reprendre le texte d'un concurrent | Garde-fou : refus ; on en tire des sujets et des manques (`/seo-serp`). |
| Texte placé sous une liste de produits (page catégorie, fiche produit) | Le gabarit porte déjà le H1 : `controle.py --h1-gabarit` (aucun H1 attendu dans le texte), souvent avec `--sans-resume`. |
| Pas d'exécution de code | Mêmes contrôles à la lecture, liste par liste ; écrire « contrôles automatiques non lancés ». |
| Page de glossaire ou de définition | `--profil glossaire` (ou `encyclopedique`) : ni résumé, ni H1 dans le texte, ni CTA, registre sans « vous » ; modèle `references/modele-glossaire.md`. |
| Refonte d'un article publié | `--ancien ancien.md` : toutes ses URL doivent rester, slug et H1 compris ; voir `/seo-refresh`. |
| H1 d'une page liée illisible (403, hors ligne) | Le rapport écrit « H1 non vérifié » ; on ne devine pas le H1. |
| Fichier de site d'un client | Il reste privé (connaissances du Projet, `~/.claude/seo/sites/`), jamais dans un dépôt public. |

## Fin de tâche

Termine par la liste « à compléter » et « à vérifier », puis propose **un**
Skill : `/seo-maillage --cible article.md` pour trouver les pages qui doivent
faire un lien vers ce nouvel article.

## Ressources

- `references/redaction.md` : les règles de rédaction, avec exemples avant/après.
- `references/sources.md` : sources officielles françaises par domaine, et comment citer.
- `references/interview.md` : les questions courtes pour remplir le gain d'information.
- `references/qualite-google.md` : la grille « contenu utile » de Google, en contrôle.
- `references/exemple.md` : un article réel, de la consigne aux contrôles.
- `references/modele-article-blog.md` : un article publié de Join Médicis, gabarit et contrôles.
- `references/modele-glossaire.md` : une page de glossaire de Join Médicis, gabarit et contrôles.
- `scripts/controle.py` : contrôle avant livraison.
- `commun/affirmations.py` : affirmations et sources.
- `commun/meta.py` : title et description en pixels (appelé par `controle.py`).
- `commun/liens.py` : liens internes, ancres et H1 des cibles (appelé par `controle.py`).
- `commun/profils.py` : lit les réglages d'un fichier de site (`sites/<domaine>.md`).
- `commun/texte_fr.py` : typographie, modaux, lexique IA, règles maison.
- `commun/garde_fou.py` : refus et contraintes.

## Skills liés

`/seo-brief` (le plan), `/seo-human` (humaniser), `/seo-maillage` (les liens
vers le nouvel article), `/seo-refresh` (mettre à jour un article publié),
`/linkedin-interview` (remplir la réserve de preuves).
