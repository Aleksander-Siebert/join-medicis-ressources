# Le diagnostic : quelle cause d'échec, et quel Skill ensuite

Arbre repris du Skill `diagnose` de founder-playbook (getagentseal, MIT),
réécrit et rattaché aux Skills du pack (`commun/faits.md` §1). Les seuils
(5 personnes qui paient, 10 entretiens) sont des **repères de praticiens**,
pas des seuils prouvés : dis-le si tu les cites.

## 1. Les cinq causes

| Cause | Ce qu'on voit | Ce que le fondateur croit souvent |
|---|---|---|
| **Marché** | personne ne tient assez au problème pour payer | « il manque des fonctionnalités » |
| **Message** | le produit est bon, mais on ne comprend pas ce qu'il fait | « le produit n'est pas le bon » |
| **Produit** | les gens essaient, puis ne reviennent pas | « le marketing ne marche pas » |
| **Distribution** | ceux qui découvrent achètent, mais trop peu découvrent | « il faut refaire le site » |
| **Prix** | les gens veulent, mais pas à ce prix | « il faut plus de valeur » |

**L'erreur la plus fréquente** : se tromper d'un niveau. Un problème de
produit traité par la publicité, un problème de marché traité en ajoutant
des fonctionnalités, un problème de message traité par un pivot. Chaque fois,
on dépense là où ça ne sert à rien.

## 2. L'arbre

Réponds avec les preuves de `projet.md`, pas avec ce que l'utilisateur
espère.

**Étape 1 : la demande.** Au moins 5 personnes ont-elles payé ou signé un
engagement ferme ?

- **Oui** : passe à l'étape 2.
- **Non**, et au moins 10 entretiens ont porté sur le problème (pas sur
  l'idée) :
  - les gens décrivent le problème avec des détails et de l'émotion : la
    demande existe sans doute ; passe à l'étape 2 ;
  - les réponses sont tièdes : **MARCHÉ**, le problème n'est peut-être pas
    assez douloureux pour être payé.
- **Non**, et moins de 10 entretiens : **MARCHÉ non prouvé**. Rien d'autre ne
  compte tant qu'on n'a pas parlé aux gens.

**Étape 2 : le message.** Montre la page ou le pitch 5 secondes à 3
personnes de la cible. Savent-elles dire ce qui est proposé, ce que ça
change pour elles, et quoi faire ensuite ?

- **Non** : **MESSAGE**.
- **Oui** : étape 3.

**Étape 3 : le produit.** Ceux qui ont essayé reviennent-ils, rachètent-ils,
recommandent-ils ?

- **Non** : **PRODUIT**.
- **Oui** : étape 4.

**Étape 4 : la distribution.** Ceux qui découvrent le produit achètent-ils,
mais trop peu le découvrent ?

- **Oui** : **DISTRIBUTION**.
- **Non** : étape 5.

**Étape 5 : le prix.** Les gens veulent-ils le produit mais refusent-ils le
prix, ou le négocient-ils presque tous ?

- **Oui** : **PRIX**.
- **Non** : pas assez de données pour conclure. Dis-le, et propose le test
  qui manque.

## 3. Où aller ensuite

| Cause | Skill suivant | Avec, si l'utilisateur les a |
|---|---|---|
| Marché non prouvé ou faible | `/founder-clients` (entretiens réels d'abord) | `/founder-marche` pour le statu quo |
| Message | `/founder-marche` (positionnement) | `/fondation-entreprise` si l'entreprise existe, `/tone-of-voice` |
| Produit | `/founder-traction` (rétention, test de product-market fit) | `/founder-clients` pour comprendre les départs |
| Distribution | `/founder-traction` (canaux, plan des 30 jours) | packs SEO, LinkedIn, ChatGPT Ads de Join Médicis |
| Prix | `/founder-offre` | `/founder-finances` pour la marge |

Un seul Skill suivant. Si deux causes se tiennent, choisis celle qui vient
en premier dans l'arbre : on ne règle pas un prix sur un marché non prouvé.

## 4. Ce qu'on écrit dans projet.md (§12)

| Ligne | Contenu |
|---|---|
| Cause d'échec la plus probable | la cause, en majuscules, avec « non prouvé » si c'est un manque de données |
| La preuve qui la désigne | la ligne de `projet.md` qui la montre |
| L'erreur de diagnostic à éviter | ce que le fondateur serait tenté de faire, et pourquoi ce serait du gâchis |
| Skill suivant | le Skill (`/founder-…`) et la première action |

`commun/etat.py` lit la ligne « Skill suivant » et la propose tant que le
fichier de ce Skill n'existe pas.

## 5. Quand ne pas diagnostiquer

- Pas encore d'idée précise : ce n'est pas un diagnostic, c'est un grill.
- L'utilisateur sait déjà ce qui coince et veut un outil précis : envoie-le
  directement au bon Skill.
- Un projet qui marche (clients qui paient, reviennent et recommandent) :
  le diagnostic n'a rien à dire ; propose `/founder-traction` pour mesurer
  et accélérer.
