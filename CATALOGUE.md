# Catalogue Join Médicis

Tous les Skills et tous les agents IA du dépôt, en un coup d'œil. Ce fichier est
écrit par `outils/catalogue.py` : ne le modifie pas à la main, relance le script.

**7 packs · 45 Skills · 4 agents**

- [Les packs de Skills](#les-packs-de-skills)
- [Les agents IA](#les-agents-ia)
- [Signaler une erreur ou proposer une correction](CONTRIBUTING.md)

## Les packs de Skills

### [ChatGPT Ads](plugins/chatgpt-ads-skills/) · v0.2.2

Le pack ChatGPT Ads en français, spécialisé France.

5 Skills · dans le marketplace `join-medicis`

| Skill | Ce qu'il fait |
|---|---|
| [`/chatgpt-ads-bulk`](plugins/chatgpt-ads-skills/skills/chatgpt-ads-bulk/SKILL.md) | Fait passer une campagne ChatGPT Ads (OpenAI Ads) de 40 à 50 annonces à 120 ou plus, sans doublons ni reformulations minimales |
| [`/chatgpt-ads-excel`](plugins/chatgpt-ads-skills/skills/chatgpt-ads-excel/SKILL.md) | Contrôle et répare le fichier d'import CSV ChatGPT Ads (OpenAI Ads) avant l'import dans Ads Manager, au format du schéma d'annonces en CSV |
| [`/chatgpt-ads-exports`](plugins/chatgpt-ads-skills/skills/chatgpt-ads-exports/SKILL.md) | Analyse en entier des exports Google Ads, Meta Ads ou Microsoft Ads (annonces, termes de recherche, mots-clés ; CSV ou XLSX… |
| [`/chatgpt-ads-ids`](plugins/chatgpt-ads-skills/skills/chatgpt-ads-ids/SKILL.md) | Retrouve les identifiants ChatGPT Ads (OpenAI Ads) que demande le fichier d'import |
| [`/chatgpt-ads-skills`](plugins/chatgpt-ads-skills/skills/chatgpt-ads-skills/SKILL.md) | Prépare une campagne ChatGPT Ads (OpenAI Ads) pour la France, prête à importer |

### [Fondation](plugins/fondation-skills/) · v0.1.0

Le contexte de ton entreprise que toute IA lit avant d'écrire pour toi, en français.

1 Skill · en construction, hors marketplace

| Skill | Ce qu'il fait |
|---|---|
| [`/fondation-entreprise`](plugins/fondation-skills/skills/fondation-entreprise/SKILL.md) | Construit et tient à jour entreprise.md, la fiche que toute IA lit avant d'écrire pour une entreprise |

### [Founder](plugins/founder-skills/) · v0.1.0

Tester un projet avant de dépenser, en français.

1 Skill · en construction, hors marketplace

| Skill | Ce qu'il fait |
|---|---|
| [`/founder-grill`](plugins/founder-skills/skills/founder-grill/SKILL.md) | Étape 0 du pack Founder : un entretien serré qui transforme une idée de projet, d'offre ou d'activité en décisions claires, avant de dépenser |

### [GEO Skills](plugins/geo-skills/) · v2.0.0

Huit Skills GEO / AEO en français pour être lu, compris et cité par ChatGPT, Perplexity, Gemini, Claude, Mistral et Google.

8 Skills · dans le marketplace `join-medicis`

| Skill | Ce qu'il fait |
|---|---|
| [`/geo-acces`](plugins/geo-skills/skills/geo-acces/SKILL.md) | Vérifie qui peut lire le site et pour en faire quoi |
| [`/geo-agentic`](plugins/geo-skills/skills/geo-agentic/SKILL.md) | Prépare une page aux agents d'IA qui naviguent, comparent, remplissent un formulaire ou réservent pour l'utilisateur (Gemini dans Chrome, ChatGPT, Claude dans Chrome… |
| [`/geo-audit`](plugins/geo-skills/skills/geo-audit/SKILL.md) | Diagnostic GEO d'une page, couche par couche, dans l'ordre où un moteur de réponse la rencontre |
| [`/geo-contenu`](plugins/geo-skills/skills/geo-contenu/SKILL.md) | Relit une page section par section pour qu'un lecteur, et donc un moteur de réponse, y trouve vite une réponse vraie |
| [`/geo-entite`](plugins/geo-skills/skills/geo-entite/SKILL.md) | Vérifie que la marque est une seule entité, nommée pareil partout, pour que les moteurs et les modèles ne la confondent ni avec un homonyme ni avec un concurrent |
| [`/geo-exactitude`](plugins/geo-skills/skills/geo-exactitude/SKILL.md) | Dresse le registre de ce que ChatGPT, Perplexity, Gemini, Claude, Mistral (Vibe), Copilot et Google disent de la marque, phrase par phrase… |
| [`/geo-mentions`](plugins/geo-skills/skills/geo-mentions/SKILL.md) | Trouve les sites tiers qui façonnent les réponses des IA là où la marque perd |
| [`/geo-visibilite`](plugins/geo-skills/skills/geo-visibilite/SKILL.md) | Mesure la place d'une marque dans les réponses de ChatGPT, Perplexity, Gemini, Claude, Mistral (Vibe), Copilot et Google (Aperçus IA, Mode IA) |

### [LinkedIn Skills](plugins/linkedin-skills/) · v2.1.0

Quinze Skills en français pour tenir une présence LinkedIn, de la stratégie au message privé.

15 Skills · dans le marketplace `join-medicis`

| Skill | Ce qu'il fait |
|---|---|
| [`/linkedin-audit`](plugins/linkedin-skills/skills/linkedin-audit/SKILL.md) | Dit ce qui marche vraiment sur un compte LinkedIn, à partir de ses propres données (export .xlsx des statistiques, CSV, captures), sans conclure trop vite |
| [`/linkedin-carrousel`](plugins/linkedin-skills/skills/linkedin-carrousel/SKILL.md) | Crée un carrousel LinkedIn (post document en PDF) de bout en bout |
| [`/linkedin-comment`](plugins/linkedin-skills/skills/linkedin-comment/SKILL.md) | Écrit des commentaires LinkedIn qui apportent quelque chose sous les posts des autres, et aide à choisir lesquels commenter |
| [`/linkedin-dm`](plugins/linkedin-skills/skills/linkedin-dm/SKILL.md) | Écrit les messages privés LinkedIn qui obtiennent une réponse, une personne à la fois |
| [`/linkedin-entreprise`](plugins/linkedin-skills/skills/linkedin-entreprise/SKILL.md) | Pour la présence LinkedIn d'une entreprise, côté marketing |
| [`/linkedin-human`](plugins/linkedin-skills/skills/linkedin-human/SKILL.md) | Humaniseur français en 4 passes |
| [`/linkedin-inbox`](plugins/linkedin-skills/skills/linkedin-inbox/SKILL.md) | Trie la messagerie LinkedIn collée par l'utilisateur |
| [`/linkedin-interview`](plugins/linkedin-skills/skills/linkedin-interview/SKILL.md) | Interroge l'utilisateur pour trouver la matière de ses posts et de son profil, une question à la fois, et la garde dans reserve.md (banque d'histoires) |
| [`/linkedin-job`](plugins/linkedin-skills/skills/linkedin-job/SKILL.md) | Accompagne une recherche d'emploi sur LinkedIn |
| [`/linkedin-plan`](plugins/linkedin-skills/skills/linkedin-plan/SKILL.md) | Planifie la semaine LinkedIn à partir de la stratégie et de ce qui s'est passé |
| [`/linkedin-post`](plugins/linkedin-skills/skills/linkedin-post/SKILL.md) | Écrit un post LinkedIn en français à partir d'une idée, d'une histoire de reserve.md ou d'une ossature de /linkedin-interview |
| [`/linkedin-profile`](plugins/linkedin-skills/skills/linkedin-profile/SKILL.md) | Note un profil LinkedIn sur 100 (15 critères, scripts) et le réécrit dans l'ordre des points gagnés par heure, selon l'objectif (clients, emploi ou autorité) |
| [`/linkedin-reply`](plugins/linkedin-skills/skills/linkedin-reply/SKILL.md) | Traite le fil de commentaires sous un post de l'utilisateur |
| [`/linkedin-repurpose`](plugins/linkedin-skills/skills/linkedin-repurpose/SKILL.md) | Tire des posts LinkedIn d'un contenu existant (vidéo, podcast, webinaire, conférence, article, newsletter, tweet ou fil, légende Instagram, compte rendu d'appel) |
| [`/linkedin-strategie`](plugins/linkedin-skills/skills/linkedin-strategie/SKILL.md) | Construit la stratégie LinkedIn d'une personne ou d'un dirigeant avant d'écrire le moindre post |

### [SEO Skills](plugins/seo-skills/) · v2.0.0

Quatorze Skills SEO en français.

14 Skills · dans le marketplace `join-medicis`

| Skill | Ce qu'il fait |
|---|---|
| [`/seo-article`](plugins/seo-skills/skills/seo-article/SKILL.md) | Mène un article SEO du mot-clé à l'article livrable, en étapes nommées, montrées et validées une à une |
| [`/seo-audit`](plugins/seo-skills/skills/seo-audit/SKILL.md) | Audit SEO d'une page ou d'un site, par ordre de priorité |
| [`/seo-brief`](plugins/seo-skills/skills/seo-brief/SKILL.md) | Construit le plan validable d'un article ou d'une page avant toute rédaction |
| [`/seo-context`](plugins/seo-skills/skills/seo-context/SKILL.md) | Crée ou met à jour site-context.md, le contexte que lisent tous les Skills SEO et GEO |
| [`/seo-human`](plugins/seo-skills/skills/seo-human/SKILL.md) | Humaniseur français pour les articles et pages SEO, en 4 passes |
| [`/seo-keywords`](plugins/seo-skills/skills/seo-keywords/SKILL.md) | Recherche de mots-clés en français qui aboutit à une liste de pages, pas de mots |
| [`/seo-local`](plugins/seo-skills/skills/seo-local/SKILL.md) | SEO local pour un commerce, un cabinet, une agence ou un artisan en France |
| [`/seo-maillage`](plugins/seo-skills/skills/seo-maillage/SKILL.md) | Maillage interne d'un site existant, depuis son sitemap ou un export de crawl |
| [`/seo-plan`](plugins/seo-skills/skills/seo-plan/SKILL.md) | Stratégie SEO sur 12 mois pour un site nouveau ou existant |
| [`/seo-refresh`](plugins/seo-skills/skills/seo-refresh/SKILL.md) | Met à jour les articles déjà publiés, en commençant par ceux qui rapportent le plus vite |
| [`/seo-serp`](plugins/seo-skills/skills/seo-serp/SKILL.md) | Lit la SERP d'une requête à rebours pour savoir quelle page construire |
| [`/seo-social`](plugins/seo-skills/skills/seo-social/SKILL.md) | SEO des plateformes qui sont aussi des moteurs |
| [`/seo-veille`](plugins/seo-skills/skills/seo-veille/SKILL.md) | Deux veilles SEO : les nouvelles pages publiées par les concurrents (leurs sitemaps comparés d'une fois sur l'autre), et le rapport mensuel Search Console (gagnants… |
| [`/seo-write`](plugins/seo-skills/skills/seo-write/SKILL.md) | Rédige l'article sur un plan validé par /seo-brief, dans la voix du site |

### [Tone of Voice](plugins/tone-of-voice-skills/) · v0.1.0

Crée ta voix d'écriture en français à partir de tes textes, d'un style à émuler ou de quelques questions, puis l'applique.

1 Skill · dans le marketplace `join-medicis`

| Skill | Ce qu'il fait |
|---|---|
| [`/tone-of-voice`](plugins/tone-of-voice-skills/skills/tone-of-voice/SKILL.md) | Crée la voix d'écriture d'une personne ou d'une marque, en français, puis l'applique |

## Les agents IA

Rangés dans [`agents/`](agents/), un dossier par agent et un sous-dossier par plateforme.

| Agent | Ce qu'il fait | Dossier |
|---|---|---|
| **Agent SEO : du mot-clé à l'article** | Un agent IA gratuit et open-source qui lit tes vraies données Search Console, trouve les articles qui manquent à ton site, et en écrit un, du mot-clé au brouillon relu… | [`agents/agent-seo/claude/`](agents/agent-seo/claude/) |
| **Agent IA SEO sur Dust : 5 agents, version 3** | Un article SEO par semaine, prêt à relire | [`agents/agent-seo/dust/`](agents/agent-seo/dust/) |
| **Agent Google Ads Grok Bot** | Chaque lundi, fait le bilan de ton compte Google Ads, repère ce qui dérape, propose les mots-clés négatifs et de meilleures annonces… | [`agents/grok/agent-google-ads/`](agents/grok/agent-google-ads/) |
| **Agent Google Analytics Grok Bot** | Chaque lundi, te dit ce qui a changé dans ton Google Analytics 4 et quoi faire, répond à tes questions en français, analyse ton entonnoir et suit le trafic venu des IA | [`agents/grok/agent-google-analytics/`](agents/grok/agent-google-analytics/) |
