# Faits : ce qu'on sait, et d'où ça vient

Chaque méthode, repère ou règle que le pack utilise a un **niveau de
preuve** et une **date de vérification**. Un fait absent de ce fichier porte
**[à vérifier]**. On le revérifie quand la date a plus de 6 mois.

| Niveau | Ce que c'est | Comment l'écrire |
|---|---|---|
| **Officiel** | texte de loi, autorité, registre ou simulateur public | affirmé, avec la source |
| **Méthode** | méthode publiée par un auteur reconnu | présentée comme une méthode, pas comme une loi |
| **Praticien** | repère répété par des professionnels, sans preuve publique | proposé comme repère, jamais comme seuil prouvé |
| **Folklore** | répété partout, sans source ou contredit | reconnu et écarté |

## 1. Méthodes reprises

| Méthode | Auteur et source | Niveau | Ce qu'on en garde | Vérifié le |
|---|---|---|---|---|
| Entretien par vagues : l'arbre des décisions, la frontière (les questions dont les prérequis sont réglés), une réponse recommandée par question, les faits cherchés et les décisions demandées, la fin seulement sur accord | Matt Pocock, Skill `grilling` (mattpocock/skills, MIT, commit fe3b143) et sa documentation | Méthode | la mécanique, en français ; « une question à la fois » sur demande | 2 déc. 2026 |
| Six questions qui forcent la précision : demande réelle, statu quo, personne précise, plus petit produit payant, observation, avenir ; choix selon le stade ; règles contre la complaisance | Garry Tan, Skill `office-hours` de gstack (MIT, commit 63000ab), présenté par son auteur comme le diagnostic des office hours de Y Combinator | Praticien | les questions, les relances et les signaux d'alerte, réécrits pour le marketing, les services et la France | 2 déc. 2026 |
| Cinq causes d'échec (produit, marché, message, distribution, prix) et l'erreur de diagnostic « d'un niveau » | getagentseal, Skill `diagnose` (founder-playbook, MIT, commit e811e63) | Praticien | l'arbre de diagnostic, rattaché aux Skills du pack | 2 déc. 2026 |
| Repères du diagnostic : au moins 5 personnes qui ont payé ou signé un engagement ferme, au moins 10 entretiens sur le problème | même source | Praticien | proposés comme repères, jamais comme seuils prouvés | 2 déc. 2026 |
| Parler de la vie de la personne et de faits passés, pas de l'idée ni d'intentions futures ; un compliment n'est pas une donnée | Rob Fitzpatrick, *The Mom Test* (2013) | Méthode | les relances du grill ; la méthode complète va dans `/founder-clients` | 2 déc. 2026 |
| Écrire le seuil de réussite d'un test avant de le lancer | Jake Schincariol, Skill `founder-launch` (founder-skill, MIT, commit fd9385b) | Praticien | la question « critère d'arrêt » | 2 déc. 2026 |
| Un fichier du projet lu par tous les Skills ; les faits déclarés notés avec leur date ; des cases à compléter plutôt qu'une invention | Jake Schincariol, `founder-board` (étape 0) ; emotixco, `shared/conventions.md` (claude-skills-founder, MIT, commit ea6864c) | Praticien | `projet.md`, ses étiquettes et `etat.py` | 2 déc. 2026 |

## 2. Secteurs réglementés (liste de vigilance)

Santé, pharmacie, dispositifs médicaux et compléments alimentaires ; banque,
crédit, placement et crypto-actifs ; assurance ; juridique ; alcool ; jeux
d'argent ; tabac et vapotage ; alimentation ; produits pour enfants ;
allégations environnementales. **[à vérifier]** : chaque secteur a ses
textes et ses autorités. Le pack les **signale** et demande à l'utilisateur
de les faire vérifier par un professionnel ; il ne les résume pas.

## 3. France

Les faits sur les statuts, les cotisations, la TVA, les aides au lancement
et les marques sont vérifiés et datés dans les Skills qui s'en servent
(`/founder-finances`, `/founder-lancement`). Le grill ne les affirme pas : il
les note comme questions ouvertes, avec le Skill qui y répondra.

## 4. Folklore (à reconnaître et écarter)

- « Tout le monde adore l'idée » : un compliment n'est pas une preuve de
  demande.
- « 500 inscrits sur la liste d'attente », sans prix ni paiement : de
  l'intérêt, pas de la demande.
- « Le marché pèse X milliards » : un chiffre global ne dit pas qui achètera
  ce produit, ni à quel prix.
- « Nous n'avons pas de concurrent » : il y a toujours le statu quo.
- « Il faut d'abord construire la plateforme complète » : souvent le signe
  que la valeur n'est pas encore claire.
- Un score de « viabilité » sur 100 calculé par une IA : il récompense la
  longueur des réponses, pas les preuves.
