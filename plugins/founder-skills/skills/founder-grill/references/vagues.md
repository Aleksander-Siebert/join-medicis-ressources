# Les vagues : la mécanique de l'entretien

Méthode reprise du Skill `grilling` de Matt Pocock (MIT), réécrite en
français (`commun/faits.md` §1).

## 1. L'arbre des décisions

Un projet est un arbre de décisions : certaines dépendent d'autres. On ne
peut pas fixer le plus petit produit payant avant de savoir pour qui il est.

| Décision (section de `projet.md`) | Dépend de |
|---|---|
| Pour qui (§2) | rien |
| Preuves de demande déjà là (§4) | rien : c'est un fait sur le projet |
| Moyens et contraintes (§8) | rien |
| Le problème, avec ses mots (§3) | pour qui |
| Le statu quo et son coût (§3) | pour qui |
| Qui paie (§2) | pour qui |
| Le canal des dix premiers clients (§7) | pour qui |
| Le plus petit produit payant (§5) | le problème, le statu quo |
| Prix et modèle (§6) | le plus petit produit payant, qui paie |
| Le critère d'arrêt (§10) | le plus petit produit payant |
| L'avenir (§9) | le problème |
| L'observation (§7) | le plus petit produit payant, ou un produit existant |

Une réponse peut ouvrir une branche imprévue (« en fait, c'est l'entreprise
qui paie ») : ajoute-la à l'arbre.

## 2. La frontière et la vague

- **La frontière** : toutes les décisions dont les prérequis sont réglés.
  Ce sont les seules questions qu'on peut poser sans deviner une réponse
  qu'on n'a pas encore.
- **Une vague** : toute la frontière, posée en un seul message. Jamais deux
  questions dont l'une dépend de l'autre dans la même vague.
- En pratique, 3 à 7 questions par vague. Au-delà, le sujet est trop large :
  propose de le découper (une offre à la fois).
- Après chaque vague, recalcule la frontière à partir des réponses : les
  décisions réglées la font avancer.

## 3. Le format d'une question

```
❓ **Q4 · Le plus petit produit payant** : qu'est-ce qu'une personne
pourrait t'acheter dans le mois, avant tout le reste ? Un atelier, une
prestation, une version simple…

➡️ Ma recommandation : un atelier pilote en direct, sur un seul créneau.
Réponds « oui » pour l'accepter.
```

- Numérote les questions en continu d'une vague à l'autre (Q1 à Q14), pour
  que l'utilisateur réponde par numéro : « 1 oui, 2 non parce que…, 3 je ne
  sais pas ».
- Formule chaque question pour que « oui » accepte la recommandation. Si la
  recommandation contredit la question telle qu'elle est posée, reformule la
  question.

## 4. La recommandation

- Elle s'appuie sur ce que l'utilisateur a dit, sur ses fichiers et sur les
  méthodes de `commun/faits.md`. Jamais sur un fait inventé.
- Elle ne contient pas de chiffre que personne n'a donné : pas de prix, pas
  de taille de marché, pas de taux de conversion. À la place, elle recommande
  **comment** obtenir le chiffre (« 5 entretiens avant de fixer le prix »).
- Sans base pour trancher, dis-le : « ➡️ Je ne peux pas trancher sans
  données. Ma recommandation : le noter comme hypothèse à tester. »
- Elle prend position. « Ça dépend » n'est pas une recommandation.

## 5. Les faits se cherchent, les décisions se demandent

- **Les faits** sont ton travail : ce qui est déjà écrit dans `founder/`,
  dans les fichiers de la Fondation, dans un document collé, sur 2 ou 3
  pages du site du projet. Ne demande jamais ce que tu peux lire.
- **Les décisions** appartiennent à l'utilisateur : pose-les, attends.
- Une question qui demande une **recherche de marché** (concurrents, prix
  pratiqués, avis) n'est pas une question du grill : note-la dans les
  questions ouvertes avec le Skill qui y répondra (`/founder-marche`).

## 6. Les réponses

- **« Oui »** : la recommandation devient la décision.
- **Une autre réponse** : c'est elle qui compte. Si une preuve que tu as
  sous les yeux la contredit, dis-le une fois, puis note la décision de
  l'utilisateur.
- **Une réponse vague** : relance (`references/questions.md`, « Les
  relances »), deux fois au plus. Ensuite, note `À CONFIRMER` et avance.
- **« Je ne sais pas »** : c'est une vraie réponse. La question va dans
  « Questions ouvertes », avec le Skill ou le test qui y répondra.
- **Une réponse donnée par quelqu'un d'autre que le porteur** (accompagnateur,
  associé) : `À CONFIRMER`, source « déclaré par … ».

## 7. Rythme et fin

- **Une question à la fois** : si l'utilisateur le demande, ou s'il peine
  avec des vagues (lecture lente, langue seconde), pose les questions une
  par une. Le contenu ne change pas.
- **Impatience** (« abrège », « on a assez parlé ») : pose les deux
  questions restantes les plus importantes, puis passe à la synthèse avec
  des trous `{{à compléter}}`.
- **Session trop longue** (plus de 5 vagues ou de 40 questions) : le sujet
  est trop large. Propose de découper.
- **La fin** : quand la frontière est vide, écris le récapitulatif (les
  décisions, les questions ouvertes, le critère d'arrêt) et demande : « On
  est d'accord sur tout ça ? ». Rien n'est écrit avant cet accord.

## 8. Sans interlocuteur

Si personne ne peut répondre (exécution planifiée, « fais tout seul ») :
lis ce qui existe, écris la première vague avec tes recommandations, et
arrête-toi. Un grill auquel personne ne répond ne produit que ton opinion,
pas les décisions de l'utilisateur.
