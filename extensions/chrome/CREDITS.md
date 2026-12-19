# Notre méthodologie

L'extension est une production Join Médicis, écrite à la main. Avant
d'écrire, nous avons lu en entier le code d'une extension open source du
même usage, l'outil de référence des Skills en ligne de commande et la
spécification Agent Skills, exécuté leurs cas limites, et relevé les
fiches de trois extensions fermées. Ce qui marchait a été repris en idée,
ce qui cassait a été corrigé et testé.

# Transparence & inspirations

Aucun code n'a été recopié. Nous remercions les auteurs des projets
suivants :

- [skill-scraper](https://github.com/oronbz/skill-scraper), oronbz (MIT, commit 4a6659d du 19 octobre 2026) : la détection du type de page GitHub, la liste de Skills à cocher, des permissions limitées à GitHub, la fiche du Chrome Web Store avec la justification de chaque permission. Nous avons corrigé ce que nos essais ont montré : description en bloc `>-` mal lue, branche `main` imposée, branche contenant `/`, une requête par dossier, contenu inséré en HTML, aucun scan ni commit figé.
- [skills](https://github.com/vercel-labs/skills), Vercel (MIT, commit 97dc068 du 17 décembre 2026) : la découverte des Skills (structure des plugins, `skill.md` sans casse, dossiers ignorés, liens symboliques vérifiés, un seul Skill par nom) et la table des dossiers de Skills de chaque outil.
- [impeccable](https://github.com/pbakaus/impeccable), Paul Bakaus (Apache 2.0, commit e27f603 du 18 décembre 2026) : un Skill publié en variantes, une par outil ; sa table des dossiers par outil et son arbre ont servi d'essai réel.
- [Spécification Agent Skills](https://github.com/agentskills/agentskills) (Apache 2.0, commit 83021e2 du 4 novembre 2026) : règles du nom, de la description et des champs facultatifs d'un `SKILL.md`.
- Le scan de sécurité reprend les règles de `scripts/scan-skills.py` du site joinmedicis.com (Join Médicis), portées en JavaScript.
- Logos des IA : [Lobe Icons](https://github.com/lobehub/lobe-icons), LobeHub (MIT), les mêmes fichiers que sur joinmedicis.com ; licence dans `src/logos/LICENSE-lobe-icons.txt`. Les marques appartiennent à leurs propriétaires et servent seulement à désigner leurs produits.
- Police des titres : IM Fell English, Igino Marini (SIL Open Font License 1.1), fichier d'origine non modifié du dépôt [google/fonts](https://github.com/google/fonts) ; licence dans `src/polices/OFL.txt`.

Ce que l'extension ajoute : le scan avant installation, le commit figé, le
ZIP au format de chaque IA construit dans le navigateur, les limites et les
étapes d'import des quatre IA vérifiées et datées, le tout en français.
