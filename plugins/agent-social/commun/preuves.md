# Preuves : ce que le pack affirme, et d'où ça vient

Chaque fait du pack sur une plateforme, une source ou un service a un
**niveau de preuve** et une **date de vérification**. Un fait absent de ce
fichier porte **[à vérifier]**. On le revérifie quand la date a plus de
6 mois, et avant toute nouvelle version du pack.

| Niveau | Ce que c'est | Comment l'écrire |
|---|---|---|
| **Officiel** | documentation ou code ouvert de la plateforme, texte de loi | affirmé, avec la source |
| **Testé** | mesuré par Join Médicis, date et conditions écrites | affirmé pour ces conditions seulement |
| **Éditeur** | page d'un outil qui vend le service | « selon [éditeur], [date] » ; jamais généralisé |
| **Folklore** | répété partout, sans source ou contredit | nommé pour être écarté |

## 1. Sources de veille (testé)

| Fait | Conditions | Vérifié le |
|---|---|---|
| 28 flux RSS de médias français et anglophones répondent (liste : `recherche/agent-social/sources-veille.md` du dépôt) | ouverts depuis une session cloud, agent « Mozilla/5.0 (compatible; JoinMedicisVeille/1.0) » | 2 déc. 2026 |
| Stratégies, L'Usine Digitale, Les Echos, Search Engine Land refusent leur flux (403) ; Anthropic et LinkedIn Engineering n'ont pas de flux à l'adresse essayée (404) | même session | 2 déc. 2026 |
| Le Blog du Modérateur refuse l'agent par défaut de Python (403) et accepte un agent qui se nomme | même session | 2 déc. 2026 |
| La recherche Hacker News (API Algolia publique) répond sans clé, avec points et commentaires | même session | 2 déc. 2026 |
| Depuis un serveur, sans connexion : la page de recherche YouTube s'affiche ; TikTok renvoie une page vide ; X répond 403 ; Instagram et LinkedIn renvoient vers la connexion ; DuckDuckGo répond 403 | navigateur Chromium sans interface, aucune session | 2 déc. 2026 |
| Reddit : la recherche anonyme renvoie 403 et le flux RSS d'un sous-reddit 429 depuis un serveur | session cloud ; last30days note le 403 « depuis environ le 28 mai 2026 » (`lib/reddit_public.py`) | 2 déc. 2026 |

## 2. Options payantes ou à clé (officiel ou éditeur)

| Fait | Source | Vérifié le |
|---|---|---|
| YouTube Data API v3 : 10 000 unités par jour par défaut ; une recherche (`search.list`) coûte 100 unités ; certaines versions de la page parlent d'un plafond propre de 100 recherches par jour **[à vérifier sur la page anglaise]** | developers.google.com/youtube/v3/determine_quota_cost (officiel) | 2 déc. 2026 |
| Firecrawl : offre gratuite de 1 000 crédits par mois ; recherche à 2 crédits pour 10 résultats | firecrawl.dev/pricing (éditeur), lu dans un résultat de recherche, page non ouverte **[à vérifier]** | 2 déc. 2026 |
| ScrapeCreators : « Start with 100 free credits. Claim up to 1,200 more » ; 1 crédit = 1 requête pour la plupart des points d'accès ; Freelance 47 $ pour 25 000 crédits | scrapecreators.com (éditeur) | 2 déc. 2026 |
| Brave Search API : 5 $ pour 1 000 requêtes, 5 $ de crédits offerts chaque mois | brave.com/search/api (éditeur) | 2 déc. 2026 |

## 3. Règles des plateformes (à vérifier avant publication du pack)

| Fait | Source | État |
|---|---|---|
| Le contrat d'utilisation de LinkedIn interdit les logiciels, extensions ou robots qui accèdent au service, ajoutent ou contactent des membres de façon automatisée (section 8.2) | linkedin.com/legal/user-agreement | paraphrase **[à vérifier : texte exact]** |
| X encadre l'automatisation et la collecte (règles d'automatisation, conditions d'utilisation) | help.x.com/en/rules-and-policies/x-automation | page bloquée par un contrôle anti-robot le 2 déc. 2026 **[à vérifier]** |
