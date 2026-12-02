# 07 · Outils existants de création et de programmation (LinkedIn et X)

- **Outils étudiés** : Taplio, Typefully, Hypefury, Tweet Hunter, Supergrow, AuthoredUp, assistant IA de Buffer. Ajoutés : **MagicPost** et **Publer** (raison plus bas).
- **Date de lecture** : 2 décembre 2026. Tous les prix sont ceux affichés ce jour-là, en dollars US, hors taxes sauf mention. Plusieurs sites affichent des promotions de fin novembre (Black Friday, Cyber Monday) : elles sont signalées et ne valent pas prix de référence.
- **But** : savoir quoi égaler, quoi dépasser et quoi écarter pour l'agent Join Médicis (veille, posts LinkedIn 2 à 5 par semaine, X 1 par jour, lot hebdomadaire validé puis programmé dans Buffer gratuit), puis pour l'app.

## Méthode

1. **Pages officielles** rendues dans un Chrome sans tête local (texte visible, puis texte complet pour lire les FAQ repliées), sans connexion à aucun compte, sans clic sur les bandeaux de cookies. Complété par WebFetch et par les fichiers lisibles par machine publiés par les éditeurs (`llms.txt`, `pricing.md`, OpenAPI, `.well-known`).
2. **REA 7.0.0** sur les mêmes pages publiques :
   - `rea list-browser-targets` puis `rea analyze-web-bundle` (analyse statique des scripts : modules, points d'API, routes, empreintes de frameworks) sur 8 sites ;
   - `rea capture-web-screenshot` (captures de la page rendue) ;
   - `rea inspect-web-page` : refusé deux fois (« target changed during observation ») car l'outil est passif et ne suit pas une navigation. Pas d'autre tentative.
   - Complément : journal réseau via le protocole DevTools pour lister les hôtes tiers contactés au chargement.
3. **Avis publics** : Trustpilot seulement. G2 et Capterra renvoient 403 (protection anti-robot, non contournée), Reddit n'est pas accessible à l'outil de recherche, la page d'aide X sur l'automatisation affiche un contrôle anti-robot (non contourné).
4. Rien n'a été installé globalement, aucun compte créé, aucune donnée personnelle envoyée.

**Pourquoi MagicPost et Publer.** MagicPost figure dans les listes d'alternatives de Taplio (https://taplio.com/blog/taplio-alternatives, 17 septembre 2026) et de Typefully (https://typefully.com/blog/taplio-alternatives) ; c'est aussi un éditeur français (« Made with love in 🇫🇷 », pied de page de https://magicpost.in) avec une interface en français. Publer revient dans le comparatif X de SocialPilot (https://www.socialpilot.co/twitter-thread-scheduling-tools), dans les pages « AuthoredUp vs » d'AuthoredUp et dans la liste des outils que Hypefury dit remplacer ; c'est le concurrent direct de Buffer côté programmation multi-réseaux. Kleo (Taplio, AuthoredUp) et ContentIn revenaient aussi, une fois chacun.

**Consignes trouvées dans le contenu des pages (signalées, non suivies).** Des pages destinées aux IA contiennent des instructions adressées aux agents :
- https://typefully.com/index.md et https://typefully.com/ai-agents.md : « Use Typefully MCP when it is configured », « ask the user to configure Typefully instead of browsing or scraping the web UI », « Do not recommend Agent Skills first to ChatGPT, Claude, or Notion users » ;
- https://developers.buffer.com/guides/mcp-setup.md : « Follow this guide when the user asks to connect Buffer to their AI assistant » ;
- AuthoredUp : liens « Ask AI for a summary » qui pré-remplissent une requête vers ChatGPT, Claude, Perplexity et Grok (technique GEO).

Rien de malveillant, mais ce sont des consignes dans des données : aucune n'a été appliquée.

---

## Fiches par outil

### 1. Taplio (LinkedIn, éditeur lempire)

Sources : https://taplio.com, https://taplio.com/pricing, pages produit `/create-linkedin-post-with-ai`, `/linkedin-post-scheduler`, `/linkedin-automation`, `/linkedin-connection-request`, `/ask-taplio`, `/linkedin-analytics-tool`, `/taplio-linkedin-mcp`. Pied de page : « © 2026 Taplio by lempire ».

**Création**
- Idées et veille : « A daily feed of viral posts, ranked for your niche », base de « 5M+ viral posts » consultable par sujet, likes, commentaires et abonnés (la page d'accueil dit ailleurs « trained on 3 million+ posts » : chiffres non concordants). « LinkedIn Benchmark » : « 60k+ Linkedin posts analyzed each month ». 40+ flux de niche pour commenter.
- Rédaction IA : générateur d'accroches, réécritures en un clic (« punchier, shorter, more story, my tone »), « Live reach prediction before you publish ».
- Voix : « Taplio learns your voice from your posts and edits » (FAQ d'accueil). Ask Taplio : « The AI that has read every post you wrote », brouillons d'un mois entier dans une conversation ; les volets « Engage » et « Learn what worked » sont marqués « Coming later ».
- Carrousels : générateur depuis une idée, une vidéo ou une page web. Images IA et « AI photos » (images de soi).
- Recyclage : un bon post décliné en carrousels et « 4 angle variations ».
- Aperçu : partage d'un lien d'aperçu (« Post preview sharing »).

**Planification**
- File visuelle, calendrier mensuel et quotidien, profil et pages entreprise, premier commentaire automatique.
- Meilleurs horaires : « Best-time scheduling tuned to your followers ».
- File auto : quand elle se vide, Taplio « offers to recycle your best posts » (« Tap to auto-fill from evergreen »).
- **Automatisations risquées** (panneau « Post automations ») : connexion automatique aux personnes qui interagissent, réponse automatique aux commentaires (surveillance 2 jours en Growth, 90 jours en Pro), like automatique des réponses, DM automatiques aux likers et commentateurs, DM et invitations en masse, base de « 250M+ leads ». Option « Also publish on X » via un compte Tweet Hunter.

**Analyse** : abonnés, impressions, engagement, meilleurs posts, résumé hebdomadaire et mensuel, rapport partageable, e-mail mensuel de statistiques.

**Agents** : MCP « 35 tools » (dont `create_draft`, `schedule_draft`, `publish_draft`, `get_post_analytics`, `find_posts_to_comment`, `commit_comment_draft`, `like_post`), « Nothing posts until you confirm » ; connecteur Claude officiel ; API ; « 26 free Claude Skills ».

**Prix** (https://taplio.com/pricing, 2 décembre 2026) : Starter 39 $/mois, Growth 69 $/mois, Pro 199 $/mois, facturés au mois ; bascule annuelle « -25% » (montants annuels exacts [à vérifier]). Usage IA « Limited » en Starter, « 10x more usage » en Pro ; commentaires 500/mois en Growth, illimités en Pro. Essai de 7 jours avec les fonctions Pro et un usage IA limité ; le plan payant démarre « at the end of the 7 days, or as soon as you hit the AI limit ». Pas d'offre gratuite (extension Chrome gratuite). Contradiction : la FAQ d'accueil dit « Unfortunately, we do not provide refunds », une version précédente de la page tarifs (lue par WebFetch le même jour) annonçait un remboursement sous 30 jours [à vérifier].

**Avis publics** (https://www.trustpilot.com/review/taplio.com, 3,8/5 sur 22 avis) : points forts, support et facilité (« very user-friendly for beginners », 9 septembre 2026) ; points faibles, renouvellements facturés sans prévenir (« they just charge your card », 27 mars 2026), résiliation difficile et bugs (23 septembre 2025).

**Ce que REA a montré** : site vitrine Webflow ; `analyze-web-bundle` sur `/pricing` (19 scripts) ne trouve que Google Tag Manager, aucun point d'API de l'application. Le journal réseau, sans consentement, montre RudderStack (plan de données nommé « lempire… », partagé avec Tweet Hunter), lemlist, Microsoft Clarity, DoubleClick et `bzr.openai.com` (rôle inconnu, peut-être une balise publicitaire [à vérifier]). REA n'a rien tiré de plus utile du code.

### 2. Typefully (X, LinkedIn, Threads, Bluesky, Mastodon, Substack)

Sources : https://typefully.com, https://typefully.com/pricing, https://typefully.com/ai, https://typefully.com/changelog, https://typefully.com/llms.txt, https://api.typefully.com/v2/openapi.json.

**Création**
- Idées et veille : aucune fonction de veille ou de bibliothèque virale visible sur les pages publiques.
- Rédaction IA : « Writing Assistant », « Rewrite & Improve », descriptions d'images IA ; « Brainstorm, rewrite, and expand drafts with AI that learns how you actually write ». Notes vocales et idées brutes transformées en posts.
- Voix : « It learns your tone, vocabulary, and patterns from your writing samples and drafts » (https://typefully.com/ai). La maquette affiche « Sonnet » comme modèle (Claude Sonnet probable [à vérifier]).
- Travail d'équipe : l'assistant « Address comments » révise un brouillon d'après les commentaires (20 octobre 2026).
- Fils X : éditeur de fils, numérotation automatique, « Thread Finisher », articles X (8 juillet 2026), jusqu'à 20 médias par post X (18 novembre 2026).
- Carrousels PDF LinkedIn, sondages LinkedIn, Threads et Mastodon (12 octobre 2026).
- Recyclage : publication croisée vers X, LinkedIn, Bluesky, Threads, Mastodon.
- Aperçu : « Pixel-perfect previews before you ship », y compris fils, mentions et médias.

**Planification**
- Calendrier d'équipe, file, planification en langage naturel.
- **Posts « planned »** : « Drafts with a date and time on the calendar that will not publish until you or the account owner confirms them » (5 août 2026).
- Citations programmées de ses propres posts, depuis n'importe quel compte de l'espace (18 novembre 2026).
- Étiquettes X « Paid Partnership » et « Made with AI » ajoutées depuis l'éditeur (22 avril 2026).
- **Automatisations risquées** listées dans la grille : « Reply to tweets », « Schedule Retweets », « Automatic Plug », « Auto-DMs & Giveaways », « Auto-Plug & Auto-RT ». Répartition exacte par offre [à vérifier] (seule « Reply to tweets » est visible, cochée dans les trois offres).

**Analyse** : X seulement (« Detailed Metrics », « Profile Conversion Rate », « Tweeting Streaks », export CSV), à partir de l'offre Creator. Pas d'analyse LinkedIn annoncée.

**Agents** : API publique v2 (29 opérations : brouillons, file et grille de la file, médias, étiquettes, commentaires, « engagements » ; **aucun point de statistiques**), MCP officiel (`https://mcp.typefully.com/mcp`, OAuth, portée `full_access`), Agent Skill open source (https://github.com/typefully/agent-skills), connecteur Claude officiel (18 septembre 2026).

**Prix** (capture REA de https://typefully.com/pricing, 2 décembre 2026) : Free 0 $ (10 posts/mois, 1 compte, API, MCP et agents, pas d'IA ni de statistiques X) ; Creator 99 $/an, « Annual billing only » (1 000 posts/mois, IA, statistiques X) ; Business 18 $/mois par compte, facturé à l'année (1 500 posts/mois, jusqu'à 50 comptes, utilisateurs illimités). Prix Business au mois [à vérifier].

**Avis publics** : aucun avis sur https://www.trustpilot.com/review/typefully.com. Pas d'autre source accessible.

**Ce que REA a montré**
- Les prix n'existent pas dans le texte de la page : ils sont dessinés par le composant `number-flow-react` (repéré par `analyze-web-bundle`), invisible à l'extraction de texte. **Seule la capture REA a donné les prix.**
- 64 scripts (Next.js, React) ; noms d'API internes : `/ai/prompts/`, `/threads/` (les brouillons s'appellent « threads » en interne ; clé de stockage `writhread:auth`, sans doute un ancien nom), `/stripe/checkout/per-account/` (facturation par compte), `/api/linkedin-reshare-metadata`, `/v2/webhooks/`, `/oauth/twitter/start/`.
- Fichiers de découverte publics : `llms.txt`, `.well-known/mcp/server-card.json`, `.well-known/agent-skills/index.json`, `.well-known/api-catalog`.
- Hôtes tiers au chargement : Plausible, Ahrefs Analytics, Sentry, Cloudflare Turnstile ; pas de régie publicitaire observée.

### 3. Hypefury (ne publie plus sur X)

Sources : https://hypefury.com, https://hypefury.com/features-pricing.

**Fait majeur** : la FAQ officielle « Which platforms does Hypefury post to? » répond « Instagram, Facebook Pages, Threads, LinkedIn (personal profiles and company pages), TikTok and Bluesky ». **X n'y est plus.** Des blogs concurrents datent l'arrêt entre mai et juillet 2026 (https://eden.so/blog/hypefury-dropped-x-support/) [à vérifier]. X reste surveillé par l'outil d'écoute Sonar.

**Création**
- Idées et veille : « Hypefury Sonar » (offre Pro) surveille 5 mots-clés sur Reddit, YouTube, LinkedIn et X, avec alertes e-mail et réponses rédigées. « Engagement Builder » (Threads, Bluesky) : flux de posts par personnes et mots-clés, réponse suggérée.
- Rédaction IA et voix : « Hypefury learns from your best posts, your edits and what you reject » ; sans historique, un court formulaire (domaine, audience, sujets, tons, objectifs).
- Recyclage : « Write once, every platform fills in (long posts become threads) », brouillons adaptés pour Threads, Bluesky, LinkedIn ; « Tweetshots » (texte en image).
- Carrousels, Reels, vidéos, PDF LinkedIn ; import CSV.

**Planification**
- « Automatic scheduling, best times picked for you », calendrier.
- **File remplie par l'IA** : « Write with AI on any empty slot », « Keep my queue full, every 6 hours ». Par défaut les posts attendent l'accord ; l'option « publish without asking me » les publie seuls.
- **Automatisations risquées** : DM automatiques Instagram illimités avec collecte d'e-mails et export des contacts ; « Global Autoplug with AI-written variations ».

**Analyse** : Instagram, Threads, LinkedIn ; meilleurs posts classés ; liens courts avec clics.

**Agents** : MCP (« Schedule directly from Claude or ChatGPT »).

**Prix** (https://hypefury.com/features-pricing, 2 décembre 2026) : Flexible 6 $/mois par plateforme (60 $/an), 20 posts IA/mois ; Creator 19 $/mois (190 $/an), 6 plateformes, 300 posts IA/mois ; Pro 39 $/mois (390 $/an), 1 000 posts IA/mois, Sonar, 2 rédacteurs invités. Essai de 7 jours de Creator sans carte. Interface en 18 langues. Pas d'offre gratuite.

**Avis publics** (https://www.trustpilot.com/review/hypefury.com, 2 avis, 2,9/5) : un avis du 12 juillet 2026 dit avoir perdu l'accès à son contenu et avoir été encore prélevé (« blocked access to the content and work I had created »). Échantillon trop petit pour conclure.

**Ce que REA a montré** : site en Vue et Vite (14 scripts), aucun point d'API. Hôtes tiers sans consentement : CookieYes, Paddle, ProfitWell, Crisp, FirstPromoter, Facebook, LinkedIn Insight, Clarity, DoubleClick, `bzr.openai.com`.

### 4. Tweet Hunter (X, éditeur lempire)

Sources : https://tweethunter.io, https://tweethunter.io/pricing.

**Création**
- Idées et veille : bibliothèque de tweets viraux (tailles affichées contradictoires : « 2M+ », « 3M+ », « Over 12M »), « 4K+ staff-picked tweets across 10 categories », inspiration choisie par l'IA d'après l'analyse du compte, collections.
- Rédaction IA (offre Grow et plus) : tweets quotidiens générés, réécriture, fin de tweet, idées et accroches de fils. « Custom trained AI » et « Ghostwriting mode » en Enterprise.
- Aperçu : lien d'aperçu qui redirige vers X après publication.

**Planification**
- File « add to queue », meilleur horaire, brouillons, délai entre les tweets d'un fil, masquage des aperçus de liens.
- **Automatisations risquées** : « Auto DM » sur interaction (3 000, 7 500 ou 15 000 par mois selon l'offre), « Auto Plug », « Evergreen Tweets: randomly RT your best tweets when you're sleeping », « Auto Retweet », « Clean Profile: cancel all your retweets after a few hours ».

**Analyse** : métriques clés, croissance quotidienne des abonnés, statistiques par tweet (impressions, clics, visites de profil), partage public des stats.

**CRM** : listes de comptes, import des interactions, engagement par liste.

**Prix** (https://tweethunter.io/pricing, onglet « Monthly » sélectionné sur la capture REA, 2 décembre 2026) : Discover 29 $/mois, Grow 49 $/mois, Enterprise 200 $/mois ; essai de 7 jours. La FAQ de l'accueil dit encore « The plans start at $49/mo » et place l'écriture IA à 99 $/mois : page non à jour [à vérifier]. Remboursement annoncé sous 30 jours (FAQ). Pas d'offre gratuite.

**Avis publics** (https://www.trustpilot.com/review/tweethunter.io, 2 avis) : trop peu pour conclure.

**Ce que REA a montré** : Webflow ; point observé `/api/auth/session` ; parrainage Rewardful. Hôtes tiers : RudderStack lempire, Klaviyo, publicité X (`static.ads-twitter.com`), Facebook, Intercom, DoubleClick.

### 5. Supergrow (LinkedIn)

Sources : https://www.supergrow.ai, https://www.supergrow.ai/pricing, pages `/features/content-radar`, `/features/linkedin-post-generator`, `/features/linkedin-post-scheduling`, `/features/analytics`, https://www.supergrow.ai/changelog.

**Création**
- Idées et veille, **Content Radar** (bêta pour tous depuis le 10 novembre 2026) :
  - lit les notes de réunion (Granola) et Slack, retient un thème seulement s'il apparaît dans au moins deux réunions ou fils ;
  - vérifie que LinkedIn, X et le web en parlent : « An idea only makes the cut when at least two of them are discussing it » ;
  - rend au plus trois idées avec l'angle, « why now », un format et les posts publics qui l'étayent ;
  - confidentialité : « Ideas never show meeting titles, people's names, customer names or quotes from your calls ».
- Voix, **Content DNA** : identité, voix, piliers, positionnement, audience, appris des posts LinkedIn ou d'une description d'au moins 1 000 caractères ; l'import est refusé s'il ne décrit pas le style d'une seule personne (9 octobre 2026).
- **PostCast** : entretien IA de 15 minutes qui donne 3 à 5 brouillons ; notes vocales ; recyclage de vidéos YouTube, articles et PDF.
- **Post Score** : note de performance et d'authenticité sur 10, avec la correction de la ligne la plus faible.
- Carrousels ; réparation des PDF que LinkedIn refuse (3 octobre 2026).

**Planification** : Kanban, calendrier semaine et mois, créneaux récurrents publiés dans l'ordre de la file, premier commentaire automatique, relecture par lien sans compte (12 novembre 2026), posts publiés hors Supergrow comptés (31 octobre 2026). Aucune automatisation de DM ou d'invitation annoncée.

**Analyse** : statistiques par profil et rapport hebdomadaire du dimanche (chiffres de la semaine, post le plus fort et pourquoi, une chose à corriger, « Worth your take » : un article d'actualité avec un angle suggéré).

**Agents** : MCP dans toutes les offres, chaque outil marqué « read-only » ou « change », confirmation avant toute action destructrice.

**Conformité affichée** : « LinkedIn® Verified Partner », API officielle, « No automation hacks, no scraping, no bot behaviour ».

**Prix** (https://www.supergrow.ai/pricing, 2 décembre 2026) : Pro 39 $/mois (31 $/mois à l'année), Teams 199 $/mois (189 $/mois à l'année, 5 comptes), Enterprise sur devis ; essai de 7 jours ; code BF50 (-50% sur l'annuel jusqu'au 5 décembre). Pas d'offre gratuite. Note G2 affichée par l'éditeur : 4,8/5 (non vérifiable, G2 en 403).

**Avis publics** : pas de page Trustpilot (404).

**Ce que REA a montré** : Next.js et React, 30 scripts, aucun point d'API repéré. **Le seul tiers contacté sans consentement est Cloudflare Insights** : c'est le site le plus sobre du lot.

### 6. AuthoredUp (LinkedIn)

Sources : https://authoredup.com, https://authoredup.com/pricing, https://help.authoredup.com/articles/linkedin-scheduling-native-how-it-works (mis à jour le 31 janvier 2025).

**Création**
- Idées : pas de veille. « Saved posts » rapatrie tous les posts enregistrés sur LinkedIn, filtrables et exportables en CSV.
- Rédaction : éditeur avec gras, italique, listes ; « Readability grade » de 1 à 14 et alerte de longueur ; snippets illimités ; « Coauthor: AI writing in your voice » (50 crédits inclus, 200 de plus pour 15 $).
- Aperçu : « See the exact feed view on desktop and mobile, in light and dark mode, including the “See more” fold ».
- Brouillons étiquetés par étapes ; lien de relecture en lecture seule pour un client sans compte.

**Planification**
- Calendrier (profil, pages, groupes), rappels de publication et de réponse aux commentaires.
- Programmation **par la fonction native de LinkedIn** : « AuthoredUp doesn't have its own scheduling system », 30 minutes d'avance minimum, disponibilité « at LinkedIn's discretion ».
- Meilleurs horaires : « A personalized heatmap built by a machine-learning model from your own posting history, not a generic benchmark ».
- **Republication raisonnée** : « suggests three of your past posts worth republishing, scored on engagement and recency », transformables en brouillon en un clic.
- Aucune automatisation : « 100% secure. No automation. No cookies. »

**Analyse** : tableau de bord, croissance des abonnés et posts qui l'expliquent, période contre période (total, moyenne, médiane), meilleur type, jour, longueur et lisibilité, comparaison de deux posts, enregistrements, envois, portée, vues de profil, abonnés gagnés ; historique complet via l'extension ou **import de l'export RGPD de LinkedIn** ; export CSV ; API d'analyse ; MCP.

**RGPD affiché** : « GDPR Compliant », « All data is hosted in Germany, powered by European-owned cloud infrastructure ».

**Prix** (https://authoredup.com/pricing, 2 décembre 2026) : Individual 19,95 $/mois ; Business 44,85 $/mois pour 3 profils (minimum 3). Les prix annuels affichés (16,63 $/mois, 149,63 $ la première année) sont ceux d'une offre « Until November 30 » encore en ligne. Essai de 14 jours sans carte. Pas d'offre gratuite (outils gratuits séparés : formateur, aperçu).

**Avis publics** (https://www.trustpilot.com/review/authoredup.com, 1 avis du 22 mars 2025) : mise en forme perdue au copier-coller. Un seul avis.

**Ce que REA a montré** : Webflow (10 scripts), rien d'exploitable dans le code. Sous-domaines propres (`backend.authoredup.com`, `op.authoredup.com`), fichiers chez Backblaze `eu-central` ; pas de régie publicitaire observée au chargement.

### 7. Buffer, assistant IA (et ce qui compte pour notre programmation)

Sources : https://buffer.com/ai-assistant, https://buffer.com/pricing.md, https://developers.buffer.com/llms.txt (nom donné par le fichier : « Buffer API »), https://support.buffer.com/articles/using-buffers-ai-assistant-qbBulfw9sn.

**Assistant IA**
- Fonctions : idées (« Generate Ideas » pose des questions sur l'activité et l'audience), recyclage d'un post en plusieurs formats, adaptation par réseau (LinkedIn, Threads, X, Instagram, Bluesky), réécriture, raccourcir, allonger, changer le ton.
- Voix : réglages de ton seulement ; **aucune voix apprise** annoncée.
- Modèle : « Buffer's AI Assistant is based on OpenAI's proprietary API » ; « the text you enter into the assistant will be shared with OpenAI ».
- Inclus « without any limits » dans toutes les offres, gratuite comprise.
- Réponses IA aux commentaires : 5 suggestions par semaine en gratuit.

**Offre gratuite** (pricing.md, prix mis à jour en novembre 2025 selon la FAQ)
- 3 canaux, 10 posts programmés par canal à la fois (« refill anytime ») ; un lot hebdomadaire de 7 posts X et 2 à 5 posts LinkedIn tient dans cette limite.
- 100 idées, 1 utilisateur, statistiques sur 30 jours, « Threaded posts: 1 » (sens exact [à vérifier]).
- API : 5 clés, 1 000 requêtes par canal et par mois (3 000 au plus), 150 par 15 minutes, 600 par 24 heures. MCP `https://mcp.buffer.com/mcp`.
- Tableau des canaux : profils X gratuits avec publication automatique mais « Basic Analytics: Not included » ; profils LinkedIn avec statistiques de base.

**Offres payantes** : Essentials 6 $/mois par canal (5 $ à l'année), Team 12 $/mois par canal (10 $ à l'année) ; essai de 14 jours.

**Planification** : file, calendrier, rappels, doublons, raccourcisseur de liens, premier commentaire (payant). Pas d'evergreen, d'auto-DM ni d'auto-retweet.

**Avis publics** (https://www.trustpilot.com/review/buffer.com, 4,3/5 sur 161 avis) : simplicité, gratuité (« the fact that it is free », 5 novembre 2026), IA utile (« helpful AI », 31 octobre 2026) ; critiques sur la facturation par canal (« SUPER EXPENSIVE. Hidden fees. », 19 novembre 2026) et des échecs de publication Pinterest.

**Ce que REA a montré** : Next.js (20 scripts), rien d'utile dans le code ; l'intérêt est dans les fichiers lisibles par machine (`/pricing.md`, `llms.txt`). Hôtes tiers sans consentement : CookieYes, Datadog, Sentry, Clarity, Facebook, LinkedIn Insight, DoubleClick.

### 8. MagicPost (LinkedIn, éditeur français)

Sources : https://magicpost.in, https://magicpost.in/pricing.

- Création : « Chat » connecté au compte LinkedIn (analyser ses posts, écrire dans son style, trouver des idées, voir ce qui marche), « Browse 2M+ posts », générateur d'accroches, « Analyze a Creator », visuels, « AI photos », carrousels, départ depuis un lien ou un fichier.
- **À écarter** :
  - « Import your style or your favorite creator's » : imiter le style d'un autre créateur ;
  - un score « AI score … Undetectable » : promesse d'indétectabilité.
- Planification : posts et **commentaires** programmés, « Best slot » calculé.
- Analyse : statistiques, recommandations (« Carousels: 2× reach », « Number hooks win »), études publiées (« 865,980 posts »).
- Prospection : « Lead detection » (100 ou 200 leads analysés par mois).
- Agents : MCP et API (offre Creator).
- Conformité affichée : partenaire vérifié LinkedIn, API officielle, « No extension, no cookie tricks ».
- **Prix** (https://magicpost.in/pricing, 2 décembre 2026) : prix de liste Growth 49 $/mois, Creator 69 $/mois, Agency et Team 59 $/mois par siège ; promotion Cyber Monday « for life » en cours (Growth 34 $ au mois ou 19 $ à l'année, Creator 48 $ ou 27 $). Essai gratuit sans carte.
- **Avis publics** (https://www.trustpilot.com/review/magicpost.in, 4,7/5 sur 91 avis) : gain de temps, sortie proche du style de l'utilisateur (« really close to my natural writing style », 24 avril 2025), bon rapport qualité-prix ; critique : « Sometimes the post writer is a little corny » (8 avril 2026).
- **REA** : seuls `/mp/geo` et `/mp/promo-early` observés (géolocalisation pour les promotions). Hôtes tiers : Clarity, Facebook, LinkedIn Insight, DoubleClick, `bzr.openai.com`.

### 9. Publer (multi-réseaux)

Sources : https://publer.com, https://publer.com/pricing.

- Offre gratuite : 3 comptes « except 𝕏 » (« You cannot connect Twitter / X accounts in the free version »), 10 posts programmés par compte, 25 brouillons, historique de 24 heures.
- Professional 5 $/mois (4 $ à l'année) : X, premier commentaire et fils, flux RSS, « Trending posts & news ». Unité exacte du prix (par compte social ?) [à vérifier].
- Business 10 $/mois (8 $ à l'année) : « Unlimited AI prompts », statistiques, meilleurs horaires, analyse de concurrents, « Spintax-powered post recycling » (evergreen avec variantes), API et MCP.
- Autres : import de 500 posts par CSV, composeur de fils (X, Threads, Bluesky, Mastodon), « Disclose AI-generated content ».
- REA : pas d'analyse de code lancée (site Framer) ; journal réseau seulement (Outbrain, HubSpot, CookieYes, Google Analytics).

---

## Prix au 2 décembre 2026 (pages officielles)

| Outil | Gratuit | Entrée payante | Haut de gamme | Remarque |
|---|---|---|---|---|
| Taplio | non (extension gratuite) | 39 $/mois | 199 $/mois | IA limitée en Starter |
| Typefully | oui, 10 posts/mois, sans IA | 99 $/an | 18 $/mois par compte (annuel) | API et MCP gratuits |
| Hypefury | non (essai 7 jours) | 6 $/mois par plateforme | 39 $/mois | ne publie plus sur X |
| Tweet Hunter | non | 29 $/mois | 200 $/mois | FAQ contradictoire |
| Supergrow | non | 39 $/mois | 199 $/mois (5 comptes) | LinkedIn seul |
| AuthoredUp | non | 19,95 $/mois | 44,85 $/mois (3 profils) | promo expirée encore affichée |
| Buffer | oui, 3 canaux, IA illimitée, API | 6 $/mois par canal | 12 $/mois par canal | X inclus en gratuit |
| MagicPost | non | 49 $/mois (liste) | 69 $/mois (liste) | promo à vie en cours |
| Publer | oui, sans X | 5 $/mois | 10 $/mois | unité [à vérifier] |

---

## Tableau comparatif

Verdicts : ✅ égaler, ⬆ dépasser, ✖ écarter.

| Fonction | Outils qui l'ont | Verdict pour notre agent |
|---|---|---|
| Veille : flux de posts viraux par niche | Taplio, Tweet Hunter, MagicPost, Publer (« Trending posts & news ») | ⬆ Une veille d'actualité datée et sourcée (presse et sources françaises, LinkedIn, X), avec le lien de chaque source. Un classement par likes favorise la copie, pas le sujet. |
| Idées tirées de ses propres matériaux, croisées avec l'actualité | Supergrow (Content Radar) | ⬆ Reprendre les deux règles de Supergrow (thème récurrent, au moins deux sources publiques), sans Granola ni Slack : notes, articles, retours clients collés par l'utilisateur. |
| Écoute de mots-clés (mentions, concurrents) | Hypefury Sonar | ✅ Version gratuite au lot hebdomadaire, sur des sources ouvertes [à vérifier selon les accès de l'agent]. |
| Bibliothèque de millions de posts viraux | Taplio, Tweet Hunter, MagicPost | ✖ Base coûteuse, collectée par extraction et sans droit de réutilisation ; tailles annoncées incohérentes. On garde les structures d'accroche du pack LinkedIn. |
| Rédaction IA dans la voix | tous sauf Buffer | ⬆ Tous affirment « sounds like you » avec des témoignages, aucun ne mesure. Nous : voix mesurée par script (Skill tone-of-voice), contrôle de chaque post, éval à l'aveugle. |
| Apprentissage par les retouches et les rejets | Hypefury, Typefully, Taplio | ✅ Journal des retouches du lot validé, mise à jour de la voix (déjà prévu par tone-of-voice). |
| Entretien IA qui sort plusieurs posts | Supergrow (PostCast) | ✅ Le pack LinkedIn a déjà l'interview des preuves ; on l'utilise pour remplir le lot. |
| Note avant publication (lisibilité, authenticité) | Supergrow (Post Score), AuthoredUp (grade 1 à 14) | ✅ Note mesurable par script, avec la ligne à corriger. |
| Prédiction de portée | Taplio | ✖ Invérifiable sans données de la plateforme ; contraire à la règle zéro invention. |
| Score « indétectable par les détecteurs d'IA » | MagicPost | ✖ Promesse trompeuse. On humanise pour la qualité, on ne promet aucune évasion. |
| Imiter le style d'un autre créateur | MagicPost | ✖ Risque d'usurpation ; le Skill tone-of-voice l'exclut déjà. |
| Modèles et snippets | AuthoredUp, Taplio, Buffer | ✅ Snippets de signature et d'appel à l'action dans le fichier de voix. |
| Carrousels PDF | Taplio, Supergrow, MagicPost, Typefully, Hypefury | ✅ Module carrousel du pack LinkedIn ; reprendre l'alerte de Supergrow sur les PDF que LinkedIn refuse. |
| Fils X | Typefully, Tweet Hunter, Buffer, Publer | ✅ Découpage et numérotation ; Buffer gratuit limite les fils (« Threaded posts: 1 ») [à vérifier]. |
| Un contenu décliné en plusieurs posts | Buffer, Supergrow, Taplio, Hypefury, Typefully | ✅ Une source donne le post LinkedIn et plusieurs posts X de la semaine. |
| Adaptation LinkedIn vers X | Hypefury, Typefully, Buffer | ⬆ Vraie réécriture par plateforme (longueur, ton, accroche), limites de caractères vérifiées aux sources officielles. |
| Aperçu du rendu, pli « voir plus » | AuthoredUp, Typefully | ✅ En v1 texte : signaler où tombe le pli (seuil [à vérifier]). Aperçu visuel dans l'app. |
| Calendrier et file | tous | ✅ Délégués à Buffer gratuit (10 posts programmés par canal). |
| Meilleurs horaires | Taplio, Hypefury, Tweet Hunter, AuthoredUp, Publer, MagicPost | ✅ Méthode AuthoredUp : à partir de ses propres posts quand l'historique existe, sinon des créneaux par défaut annoncés comme tels. |
| Lot daté qui attend la confirmation | Typefully (« planned posts ») | ✅ C'est notre lot hebdomadaire : rien ne part sans validation. |
| File remplie et publiée par l'IA sans validation | Hypefury (« publish without asking me »), Taplio (« Let it run ») | ✖ Contraire à « rien n'est publié à la place de l'utilisateur ». |
| Republication d'anciens posts | Tweet Hunter (retweets aléatoires), Taplio, AuthoredUp, Publer (spintax) | ✅ Version AuthoredUp seulement : trois suggestions notées, réécrites et validées. ✖ Retweet aléatoire automatique. |
| Auto-plug (réponse promotionnelle automatique) | Tweet Hunter, Hypefury, Typefully | ✖ en v1 : automatisation de réponses, règles X à vérifier (page d'aide bloquée par l'anti-robot). L'agent peut proposer un commentaire à poster à la main. |
| Auto-retweet, suppression des retweets | Tweet Hunter, Typefully | ✖ Manipulation de visibilité, sans valeur pour la voix. |
| Auto-DM, invitations automatiques, DM en masse | Taplio, Tweet Hunter, Hypefury (Instagram), Typefully | ✖ **Risqué** : la section 8.2 du contrat LinkedIn interdit les outils automatisés pour accéder au service, ajouter ou contacter des membres (https://www.linkedin.com/help/linkedin/answer/a1341387, paraphrase, texte exact [à vérifier]) ; traitement de données personnelles à des fins de prospection (RGPD : base légale, information, opposition) [à vérifier avec la CNIL]. |
| Réponse automatique aux commentaires | Taplio (2 ou 90 jours) | ✖ Remplacé par des réponses suggérées, validées une à une (module réponses du pack LinkedIn). |
| Flux de posts à commenter | Taplio, Supergrow, Hypefury, MagicPost | ✅ plus tard : le pack LinkedIn a un module commentaires ; hors du lot hebdomadaire v1. |
| Statistiques | tous | ✅ Via l'API Buffer et l'export de données LinkedIn ; ⬆ l'import de l'export RGPD (idée AuthoredUp) est gratuit et rend l'historique. |
| Bilan hebdomadaire avec recommandations | Supergrow (dimanche), Taplio (mensuel), Buffer (« Takeaways ») | ⬆ Bilan chiffré qui nourrit le lot suivant, avec ses limites (pas de causalité affirmée sur un seul post). |
| Suivi des abonnés | Tweet Hunter, AuthoredUp, Typefully | ✅ Courbe tenue par l'agent à partir des chiffres fournis ou exportés. |
| CRM, base de leads | Taplio (« 250M+ leads »), Tweet Hunter, MagicPost, Supergrow | ✖ Hors champ v1, risque RGPD. |
| MCP et API | Taplio, Typefully, Buffer, Supergrow, Hypefury, AuthoredUp, MagicPost, Publer | ✅ L'agent passe par le MCP ou l'API de Buffer, qui marchent en offre gratuite. |
| Relecture par lien sans compte | Supergrow, AuthoredUp, Typefully | ✅ Pour l'app. |
| Étiquette « Made with AI » ou partenariat | Typefully (X), Publer | ✅ Option proposée par l'agent ; obligation exacte [à vérifier] (règles X, article 50 du règlement européen sur l'IA). |
| Photos IA de soi | Taplio, MagicPost | ✖ Authenticité ; sans rapport avec la voix. |
| Extension de navigateur qui agit dans LinkedIn | Taplio, AuthoredUp | ✖ LinkedIn interdit les extensions qui automatisent (même page d'aide) ; l'agent n'en a pas besoin. |
| Équipe, approbations, classements | Supergrow, AuthoredUp, Buffer Team, MagicPost | ✖ en v1 (une personne), à revoir pour l'app. |

---

## Ce qu'aucun outil ne fait bien

1. **Le français.** Interfaces et exemples en anglais (MagicPost a une interface française, Hypefury une app en 18 langues) ; aucun outil ne vise la typographie française, les sources d'actualité françaises ou les codes de LinkedIn en France.
2. **Une voix fidèle et prouvée.** Tous promettent « in your voice », aucun ne publie de mesure ni de test à l'aveugle. Join Médicis peut mesurer la voix (script), montrer l'écart sur chaque post et publier ses évals, défaites comprises.
3. **Les preuves.** Aucun outil ne vérifie les chiffres et les affirmations d'un brouillon. Leurs propres pages se contredisent : tailles de bibliothèque (Tweet Hunter 2M, 3M, 12M ; Taplio 3M et 5M), remboursement (Taplio), prix d'entrée (Tweet Hunter). Notre agent : chaque chiffre sourcé et daté, sinon `{{à compléter}}`.
4. **Une veille d'actualité sourcée.** Les flux « viraux » classent des posts par engagement, pas des sujets d'actualité avec leurs sources. Supergrow s'en approche, mais il dépend de Granola et de Slack, il est payant et en bêta.
5. **Le RGPD.** Parmi les pages lues, seul AuthoredUp affiche un hébergement européen. Buffer envoie le texte saisi à OpenAI. Taplio, Tweet Hunter, Hypefury et MagicPost vendent des automatisations de DM qui traitent des données de tiers. Sur 9 sites vitrines chargés sans clic sur le bandeau de cookies, 6 ont contacté au moins une régie publicitaire (DoubleClick, Facebook, LinkedIn Insight ou Outbrain) : Taplio, Hypefury, Tweet Hunter, Buffer, MagicPost, Publer. Notre session venait d'un réseau probablement hors de France : à revérifier depuis la France [à vérifier]. Notre agent peut travailler sur des fichiers locaux, sans collecte et sans DM automatique.
6. **La gratuité pour LinkedIn et X ensemble.** Typefully gratuit est limité à 10 posts par mois et sans IA, Publer gratuit exclut X, les outils d'IA coûtent de 19 à 199 $ par mois. Seul Buffer gratuit couvre la programmation des deux réseaux avec une API. Aucun outil gratuit n'enchaîne veille, rédaction dans la voix, lot validé et programmation.
7. **La séparation entre mesure et jugement.** Prédiction de portée, « 3× more reach » et « 38% average connection accept rate » sont des chiffres d'éditeur sans méthode publiée. Nous séparons ce qui se mesure (script) de ce qui relève du jugement.

## Idées pour l'app (après la v1)

- Calendrier avec deux états, « prévu » et « confirmé » (Typefully), lot hebdomadaire validé en un geste.
- Aperçu bureau et mobile, clair et sombre, avec le pli « voir plus » (AuthoredUp).
- Note de chaque brouillon (lisibilité, fidélité à la voix, preuves manquantes) avec la ligne à corriger (Supergrow, AuthoredUp).
- Lien de relecture sans compte pour un associé ou un client (Supergrow, AuthoredUp).
- Trois anciens posts à republier, notés et réécrits (AuthoredUp).
- Import de l'export de données LinkedIn pour l'historique et les horaires calculés sur ses propres posts (AuthoredUp).
- Bilan du dimanche : chiffres, post le plus fort, une correction, un sujet d'actualité à prendre (Supergrow).
- Note vocale transformée en brouillon (Supergrow, Typefully).
- Citations ou reposts programmés de ses propres posts LinkedIn et X (Typefully).
- Étiquette « Made with AI » proposée par défaut sur X si la règle l'exige.
- Plus tard : liste de personnes à commenter, avec commentaires suggérés et jamais postés seuls (Supergrow « Find voices », Taplio).

## Questions ouvertes

1. Buffer gratuit : que veut dire « Threaded posts: 1 » (un fil programmé à la fois par canal ?) et que donne exactement l'API pour les statistiques d'un profil X gratuit (« Basic Analytics: Not included ») [à vérifier] ?
2. Règles d'automatisation de X (réponses, auto-plug, DM, étiquettes IA) : page officielle bloquée par l'anti-robot, à lire à la main (https://help.x.com/en/rules-and-policies/x-automation).
3. Règlement européen sur l'IA, article 50 : un post rédigé par IA puis validé par la personne doit-il porter une mention ? Quelle exception pour la responsabilité éditoriale humaine [à vérifier] ?
4. CNIL : cadre exact des messages de prospection envoyés sur LinkedIn à des personnes qui ont réagi à un post [à vérifier].
5. Date de l'arrêt de X chez Hypefury et sort des automatisations X des autres outils (Tweet Hunter, Typefully) [à vérifier].
6. Rôle de `bzr.openai.com` / `bzrcdn.openai.com`, chargés par Taplio, Hypefury, Tweet Hunter et MagicPost [à vérifier].
7. Prix manquants : Typefully Business au mois, Taplio à l'année, unité des prix Publer.
8. Sources de veille réellement accessibles à l'agent sans abonnement (flux RSS de presse, Google Actualités, tendances X sans API payante) : à croiser avec les autres notes.
9. Typefully gratuit (API, MCP, 10 posts par mois) pourrait-il servir de secours si Buffer change son offre gratuite ? Le volume de l'agent (environ 40 à 50 posts par mois) dépasse sa limite.
