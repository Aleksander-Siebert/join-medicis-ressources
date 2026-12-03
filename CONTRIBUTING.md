# Contribuer à Join Médicis

Merci de passer par ici. Ce dépôt est ouvert : tout le monde peut signaler
une erreur, proposer une correction ou une idée de Skill. Chaque
contribution est relue et testée à la main avant d'être publiée.

## Trois façons d'aider

| Tu veux… | Le plus simple |
|---|---|
| **Signaler** une erreur, un fait périmé, une source cassée | [Ouvre une issue](https://github.com/Aleksander-Siebert/join-medicis-ressources/issues/new/choose) : un formulaire te guide, pas besoin de savoir coder. |
| **Corriger** toi-même une erreur ou une coquille | Ouvre une pull request (voir plus bas). Une petite correction se fait directement dans GitHub, avec le crayon « Edit » d'un fichier. |
| **Proposer** un Skill, un agent ou une ressource | Le formulaire « Proposer un Skill ou un agent » des issues, ou la page [joinmedicis.com/contribuer](https://joinmedicis.com/contribuer). |

## Où est quoi

```
plugins/   les packs de Skills : plugins/<pack>/skills/<nom>/SKILL.md
agents/    les agents IA : agents/<agent>/<plateforme>/
CATALOGUE.md   la liste de tous les Skills et agents
recherche/ outils/ docs/   travaux de recherche, outils du dépôt, images
```

Le [catalogue](CATALOGUE.md) donne le chemin exact de chaque Skill et de
chaque agent.

## Ouvrir une pull request

1. Fais un fork du dépôt, puis une branche pour ta correction.
2. Modifie les fichiers. Une correction = un sujet : plus elle est petite,
   plus elle est relue vite.
3. Lance les tests du pack que tu as touché :

   ```bash
   cd plugins/<pack>
   python3 evals/tout_tester.py
   ```

   Pour l'agent SEO : `cd agents/agent-seo/claude && python3 -m unittest discover -s tests`.
4. Si tu ajoutes, renommes ou supprimes un Skill ou un agent, relance le
   catalogue : `python3 outils/catalogue.py`.
5. Ouvre la pull request : le modèle te donne la liste à cocher. Les tests de
   tous les packs tournent automatiquement sur chaque pull request.

Python 3 suffit : les scripts n'ont aucune dépendance.

## Les règles de rédaction

Ce sont celles de tous les Skills Join Médicis. Une PR qui ne les suit pas
sera corrigée avec toi, pas refusée.

- **Zéro invention** : aucun chiffre, prix, délai, condition ou source
  inventé. Ce qui manque s'écrit `{{à compléter}}`.
- **Des sources primaires et datées** : un fait sur une loi, une plateforme
  ou un outil cite sa page officielle et la date où tu l'as lue. Sans source :
  **[à vérifier]**.
- **Typographie française** : espace avant `: ; ! ?`, guillemets « »,
  pourcentage collé au nombre (« 15% »), pas de tiret cadratin.
- **Un style affirmatif**, sans remplissage.
- **Les exemples** utilisent Join Médicis, jamais un vrai client. Une idée
  testée est marquée « hypothèse de démonstration ».
- **Aucun secret** : ni clé d'API, ni jeton, ni mot de passe, même faux.

## Ce qui est vérifié avant la fusion

Les mêmes critères que sur [joinmedicis.com/contribuer](https://joinmedicis.com/contribuer) :

1. La ressource a été testée en conditions réelles par un humain.
2. Elle apporte quelque chose qui n'existe pas encore.
3. Des cas d'usage concrets ou des résultats sont documentés.
4. Aucun credential ni clé d'API n'est exposé.
5. Elle est rédigée en français natif, pas traduite automatiquement.

Réponse sous 72 h, le temps de tester.

## Licence et crédit

En ouvrant une pull request, tu acceptes que ta contribution soit publiée
sous la licence MIT du dépôt. Les auteurs d'un Skill ou d'un agent sont
crédités dans le `CREDITS.md` du pack et sur leur page auteur de
joinmedicis.com. Si tu reprends le travail de quelqu'un d'autre, dis-le et
vérifie que sa licence le permet : un dépôt sans licence ne se copie pas.

## Le ton des échanges

On juge le travail, jamais la personne. Les remarques sont précises, les
désaccords argumentés, et tout le monde a commencé un jour.
