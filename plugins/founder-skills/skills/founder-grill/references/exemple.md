# Exemple : un grill de bout en bout

> **Exemple de démonstration.** Join Médicis est réel ; l'atelier payant est
> une **hypothèse de démonstration** : Join Médicis n'a annoncé aucun
> atelier payant. Les réponses ont été écrites pour montrer le format. La
> sortie de `commun/etat.py` est réelle.

## La demande

> Grill-moi sur une idée : un atelier payant de Join Médicis pour apprendre
> aux marketeurs à créer leurs propres Skills.

## Ce qui est lu avant de demander

- Pas de dossier `founder/` : mode **entretien complet**.
- Pas de `~/.claude/fondation/entreprise.md`.
- Lu sur joinmedicis.com et dans le dépôt public : Join Médicis publie
  gratuitement des Skills open source pour les marketeurs francophones. Ce
  fait n'est pas demandé.
- Profil : **entreprise existante**, nouvelle offre. Stade : **idée**
  (rien n'est vendu).

Message d'ouverture :

```
Je pars de ce que j'ai lu : Join Médicis publie déjà des Skills gratuits
(joinmedicis.com). L'atelier serait une nouvelle offre, au stade de l'idée.
Trois vagues de questions environ. Réponds par numéro ; « oui » accepte ma
recommandation.
```

## Vague 1 : ce qui ne dépend de rien

```
❓ **Q1 · La personne précise** : qui a le plus besoin de cet atelier ?
➡️ Ma recommandation : une responsable marketing de PME qui utilise
Claude ou ChatGPT chaque semaine et réécrit les mêmes consignes à la main.
Réponds « oui » pour l'accepter.

❓ **Q2 · La preuve de demande** : quelqu'un a-t-il déjà payé, réservé, ou
demandé cet atelier ? As-tu parlé du problème avec des marketeurs ?
➡️ Ma recommandation : si rien de tout ça n'existe, on l'écrit tel quel.
Ce n'est pas un échec, c'est le point de départ.

❓ **Q3 · Le temps** : combien d'heures par semaine pour ce projet ?
➡️ Ma recommandation : un chiffre honnête, même approximatif.

❓ **Q4 · Le budget** : combien peux-tu dépenser avant de devoir arrêter ?
➡️ Ma recommandation : un plafond, même bas. Zéro est une réponse valable.

❓ **Q5 · Les compétences** : sais-tu animer un atelier en direct ?
➡️ Ma recommandation : la création de Skills est acquise (le dépôt en
publie plusieurs) ; dis-moi pour l'animation.
```

Réponses : « 1 oui. 2 rien de vendu, aucun entretien. 3 et 4 je ne sais pas
encore. 5 animation à voir. »

Ce qui est noté :
- Q1 : décision, mais la cible n'est pas vérifiée : `À CONFIRMER`.
- Q2 : `LIVE`, « aucune » et « 0 ».
- Q3, Q4 : « je ne sais pas » va en `{{à compléter}}`.
- Q5 : `À CONFIRMER`, avec un trou pour l'animation.

## Vague 2 : ce que la personne précise débloque

```
❓ **Q6 · Le problème, avec ses mots** : je propose « Je réécris les mêmes
consignes à chaque conversation ». C'est bien ça ?
➡️ Ma recommandation : oui, en hypothèse, à vérifier mot pour mot en
entretien.

❓ **Q7 · Le statu quo** : que fait-elle aujourd'hui ?
➡️ Ma recommandation : des consignes copiées-collées d'une conversation à
l'autre, et des guides gratuits.

❓ **Q8 · Le coût du statu quo** : combien de temps perd-elle par semaine ?
➡️ Je ne peux pas trancher sans données. Ma recommandation : le mesurer en
entretien.

❓ **Q9 · Qui paie** : elle, ou son entreprise ?
➡️ Ma recommandation : le noter comme question ouverte. Ça change le prix
et le canal.

❓ **Q10 · Le canal** : où trouver les dix premières participantes ?
➡️ Ma recommandation : les pages Skills de Join Médicis et LinkedIn, à
confirmer : leur audience n'est pas mesurée.
```

Réponses : « 6 oui. 7 oui. 8 je ne sais pas. 9 je ne sais pas. 10 oui. »

Relance sur Q8, une seule : « Même une estimation : une heure par semaine,
cinq ? ». Réponse : « Aucune idée. » Q8 et Q9 vont dans les questions
ouvertes, avec `/founder-clients`.

## Vague 3 : le produit, l'argent, l'arrêt

```
❓ **Q11 · Le plus petit produit payant** : que vendre dans le mois ?
➡️ Ma recommandation : un atelier pilote en direct, sur un seul créneau.
Pas de cours enregistré, pas d'abonnement.

❓ **Q12 · Le modèle** : comment se fait la vente ?
➡️ Ma recommandation : une place vendue à l'unité, payée avant l'atelier.
Le prix viendra de /founder-offre.

❓ **Q13 · Le critère d'arrêt** : quel résultat, écrit maintenant, te
ferait arrêter ?
➡️ Ma recommandation : moins de 5 places payées en 3 semaines, on n'en fait
pas une offre. (5 est un repère de praticiens, pas une règle prouvée.)

❓ **Q14 · L'avenir** : dans 3 ans, si les assistants retiennent mieux les
consignes, l'atelier sera-t-il plus utile, ou moins ?
➡️ Ma recommandation : à trancher. Tu peux répondre « je ne sais pas ».
```

Réponses : « 11 oui, mais je me demande si le direct convient. 12 oui. 13
oui. 14 pas tranché. »

Le doute de Q11 devient une question ouverte (« Le direct convient-il ? »,
testé par l'atelier pilote).

## Le diagnostic

Étape 1 de l'arbre : personne n'a payé, aucun entretien. **MARCHÉ non
prouvé.** Erreur à éviter : construire le cours avant d'avoir parlé à 10
personnes. Skill suivant : `/founder-clients`, 5 à 10 entretiens sur le
problème. Décision ajoutée avec l'utilisateur : mener 5 entretiens avant de
fixer le prix.

## Le récapitulatif, avant d'écrire

```
Ce qu'on a décidé :
- Cible (à vérifier) : responsable marketing de PME qui réécrit ses consignes
- Plus petit produit payant : un atelier pilote en direct, un créneau
- Vente à la place, payée avant
- Arrêt : moins de 5 places payées en 3 semaines
- 5 entretiens avant de fixer le prix

Questions ouvertes : qui paie ; temps perdu par semaine ; prix ; direct ou pas.
Trous : temps, budget, animation, avenir.

On est d'accord sur tout ça ?
```

Réponse : « Oui. » Le fichier entier est montré
(`commun/modeles/exemple-projet.md`), puis enregistré dans
`founder/projet.md` après un second « oui ».

## Le contrôle

```
$ python3 commun/etat.py founder/ --aujourdhui 2026-12-02
founder : À REVOIR
  projet.md : À REVOIR
      mis à jour le 02/12/2026 · 16 faits utilisables (LIVE, datés, sourcés) sur 36 lignes
      20 à revoir · 0 retirés · 0 vides · 8 trous {{à compléter}} · 4 questions ouvertes
      - 1. L'idée › L'idée en une phrase : à confirmer
      - 1. L'idée › Ce qui est vendu : à confirmer
      - 2. Pour qui › La personne précise (rôle, situation, ce qui la fait réussir ou échouer) : à confirmer
      - 2. Pour qui › Où la trouver et comment la joindre : à confirmer
      - 2. Pour qui › Qui paie, si ce n'est pas elle : trou à compléter, à confirmer
      - … et 15 autres (détail : etat.py projet.md)
  conseil.md : absent (/founder-conseil)
  marche.md : absent (/founder-marche)
  clients.md : absent (/founder-clients)
  offre.md : absent (/founder-offre)
  finances.md : absent (/founder-finances)
  traction.md : absent (/founder-traction)
  lancement.md : absent (/founder-lancement)
  dossier.md : absent (/founder-dossier)
Suivant : /founder-clients (choisi par le diagnostic de projet.md)
```

Un projet au stade de l'idée a beaucoup de `À CONFIRMER` : c'est honnête,
pas un échec. Le verdict reste « À REVOIR » tant que les hypothèses ne sont
pas testées.

## La sortie

```
FOUNDER · atelier « Crée ton premier Skill » · grill, stade idée · 02/12/2026
Vagues       3 vagues · 14 questions · 3 décisions · 4 questions ouvertes
Pour qui     responsable marketing de PME qui réécrit ses consignes (à confirmer)
Statu quo    consignes copiées-collées, guides gratuits (à confirmer)
Demande      aucune preuve : rien de vendu, aucun entretien
Plus petit   un atelier pilote en direct, un créneau, payé avant
Arrêt        moins de 5 places payées en 3 semaines
Diagnostic   MARCHÉ non prouvé
État         16 faits utilisables sur 36 · 20 à revoir · 8 trous (etat.py)
À vérifier   qui paie · temps perdu par semaine · prix · format direct
Suivant      /founder-clients : 5 à 10 entretiens sur le problème
```
