# Notre méthodologie

Les Skills Join Médicis sont une production 100% Join Médicis, conçue à la main.

Les outils de veille pour les réseaux sociaux classent des posts viraux par
nombre de j'aime, en anglais, et poussent à recopier ce qui a marché chez
d'autres. Pour l'Agent social, nous avons lu en entier sept familles de
sources (Skills, scripts, tests, CHANGELOG, documentation officielle, code
ouvert de l'algorithme de X, pages publiques de neuf outils), testé leurs
scripts sur de vraies sources françaises, et tout réécrit. Les notes de
dissection et les matrices de capacités sont dans `recherche/agent-social/`
à la racine du dépôt.

# Transparence & inspirations

Le code et les consignes sont une création Join Médicis. Aucun texte ni
aucun code n'a été recopié. Nous remercions les auteurs des projets suivants :

- [last30days-skill](https://github.com/mvanhorn/last30days-skill), Matt Van Horn (MIT) : le partage entre l'IA qui planifie et juge et le script qui mesure, l'engagement en logarithme rapporté à une référence par plateforme (`lib/signals.py`), le dédoublonnage par adresse puis par titre, le plafond par source, le seuil de confiance et la réponse « rien de solide », la file de sujets « déjà vu, déjà traité », les états par source (« un échec n'est pas une absence »), les liens trouvés par l'IA puis mesurés par le script
- [social-media-skills](https://github.com/charlie947/social-media-skills), Charlie Hills (MIT) : `niche-research`, la fenêtre de 7 jours avec la date vérifiée sur chaque élément, les thèmes gardés s'ils cochent 2 signaux sur 4, la note de couverture, « s'il y a moins de 20 thèmes, le dire »
- [claude-skills](https://github.com/alirezarezvani/claude-skills), Alireza Rezvani (MIT) : `pulse`, « ne pas faire semblant d'avoir des données », la section sautée avec sa raison
- [thoth](https://github.com/nirvanaguha/thoth), Thoth contributors (MIT) : les états d'un brouillon (en attente, accepté, rejeté) et la chaîne de repli du sujet en mode planifié, repris pour la file d'idées

Les faits sur les sources (flux qui répondent ou refusent, accès sans
connexion aux réseaux) ont été testés par Join Médicis le 2 décembre 2026 ;
les faits sur les services à clé (YouTube Data API, Firecrawl,
ScrapeCreators, Brave) viennent de leurs pages officielles, datées dans
`commun/preuves.md`.

Ce que le pack ajoute : le français (accents, pluriels, mots vides, sigles,
langue de l'élément), des sources françaises testées, une pertinence
mesurée sur des piliers plutôt que sur des likes, l'engagement inconnu
distingué du zéro, la détection des consignes cachées dans les textes lus,
le refus de toute collecte par compte, la minimisation des données de
particuliers, et une suite de tests sans réseau.

Les mentions de copyright exigées par la licence MIT sont reproduites dans
[`LICENSE`](LICENSE).
