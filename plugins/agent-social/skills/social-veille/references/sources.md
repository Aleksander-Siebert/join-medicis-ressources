# Les sources : ce qui marche, ce qui coûte, ce qui est interdit

Faits datés et niveaux de preuve : `commun/preuves.md`. Ce fichier dit
comment s'en servir.

## Ce qui marche gratuitement

| Source | Ce qu'elle donne | Limite |
|---|---|---|
| Flux RSS des médias | titres, résumés, dates, liens | aucun engagement ; certains médias refusent les robots |
| Hacker News (API publique) | stories, points, commentaires | public tech, anglophone |
| Recherche web de Claude | posts LinkedIn et X indexés, fils Reddit, articles des médias sans flux | couverture partielle, à dire |
| Ce que l'utilisateur colle | posts vus dans son fil, newsletters, statistiques | ce qu'il a vu, pas plus |

Testé le 2 décembre 2026 depuis un serveur : la recherche anonyme de
Reddit, X, Instagram, LinkedIn et TikTok ne donne rien sans connexion.
Depuis l'ordinateur de l'utilisateur, YouTube et Reddit répondent parfois
mieux : ne le promets pas, teste.

## La recherche web : le plan de requêtes

L'IA hôte cherche ce que les flux ne donnent pas, pilier par pilier, sur la
fenêtre de la semaine. Pour chaque pilier, 3 à 5 requêtes :

1. **Actualité française** : « [expression] » + le mois et l'année
   (« facture électronique décembre 2026 »).
2. **Médias sans flux** : `site:strategies.fr [expression]`,
   `site:usine-digitale.fr [expression]`.
3. **LinkedIn** : `site:linkedin.com/posts [expression]` ; garde seulement
   les posts datés de la fenêtre.
4. **X** : `site:x.com [expression]` ; les résultats sont rares et souvent
   anciens, dis-le.
5. **Reddit** : `site:reddit.com [expression en anglais]` ; les
   communautés francophones sont petites.

**Pièges français** :

- sigles ambigus : « IA » (et l'anglais « AI »), « CM » (community manager ou
  cours moyen), « RS » ;
- anglicismes : chercher aussi la forme anglaise (« personal branding »,
  « social selling ») ;
- homonymes de marques : « Mistral » (le vent), « Claude » (le prénom),
  « Threads », « X » : ajoute un mot de contexte ;
- date : un article sans date n'entre pas, une page « mise à jour » n'est pas
  une actualité.

Chaque trouvaille va dans `colles.json` :

- `plateforme`, `titre` ou `texte`, `url`, `date` (AAAA-MM-JJ) ;
- les compteurs (`likes`, `commentaires`, `partages`, `reposts`, `vues`,
  `points`) **seulement s'ils sont lus sur la page**. Un compteur deviné
  fausse tout le classement ;
- `origine` : `collé` (par l'utilisateur) ou `recherche web` ;
- jamais le nom d'un particulier dans `source` : « LinkedIn (post collé) »
  suffit.

## Les options à clé

Chaque option demande l'accord de l'utilisateur, sa propre clé, et le coût
lu sur la page officielle **le jour même**. Les chiffres ci-dessous datent
du 2 décembre 2026.

| Option | Ce qu'elle apporte | Coût lu | Statut dans le pack |
|---|---|---|---|
| **YouTube Data API v3** | recherche de vidéos de la semaine, vues, j'aime, commentaires | gratuite : 10 000 unités par jour, 100 par recherche (officiel) | prévue, script à venir |
| **Firecrawl** | recherche web et lecture des pages chargées en JavaScript | offre gratuite de 1 000 crédits par mois, 2 crédits par recherche de 10 résultats (éditeur, [à vérifier]) | utile si la recherche de l'IA manque ; ne débloque pas les réseaux |
| **ScrapeCreators** | posts LinkedIn publics indexés, TikTok, Instagram | 100 crédits offerts, puis 47 $ pour 25 000 (éditeur) | option LinkedIn ; données extraites, conditions des réseaux [à vérifier] |
| **API X officielle** | recherche de posts récents | payante [à vérifier : prix du jour] | option ; pas de voie gratuite officielle |

Où ranger une clé : dans l'agent sur claude.ai/code, en secret réseau de
l'environnement (jamais dans le dépôt, jamais dans la conversation). Dans
Claude Code local, en variable d'environnement.

## Ce qui est interdit, et pourquoi

| Pratique | Pourquoi non |
|---|---|
| Lire LinkedIn, X, Instagram ou TikTok avec la session de l'utilisateur (cookies, navigateur connecté, extension) | automatisation de compte, encadrée ou interdite par ces plateformes (LinkedIn, contrat d'utilisation, section 8.2, [à vérifier : texte exact]) ; le compte peut être limité ou suspendu |
| Scrapers et acteurs payants (Apify « Twitter scraper »…) | contournent un refus d'accès ; collectent des données de particuliers |
| Proxy résidentiel, rotation d'agents pour passer un 403 | contournement d'une protection |
| Recopier un post ou un fil | le sujet se reprend, pas le texte |

Un 403 ou un 429 se respecte : la source est listée en échec, et la
recherche web prend le relais.

## RGPD, en pratique

- Garder l'adresse et l'idée d'un post, pas le nom de son auteur s'il est un
  particulier.
- Ne jamais citer nommément un particulier dans un post sans son accord.
- Purger la file d'idées tous les 6 mois (`idees.py purger`).
- Dire à l'utilisateur quels tiers voient ses requêtes : le moteur de
  recherche de l'IA, et chaque service à clé qu'il active.
