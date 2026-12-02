# Agent social v1 : matrices de capacités

État : **arbitrages tranchés par Aleksander le 2 décembre 2026** (voir
« Décisions » ci-dessous) ; rédaction ouverte, en commençant par
`/social-veille`. Rédigé le 2 décembre 2026.

## Décisions du 2 décembre 2026 (réponses aux questions de fin de document)

| Question | Décision |
|---|---|
| 1. Plateforme | **Claude Code d'abord** (dépôt privé + tâche planifiée sur claude.ai/code, comme l'Agent SEO). La version projet Cowork vient ensuite. |
| 2. Rangement | `plugins/agent-social/` (agent, `/social-veille`, `/social-buffer`) et un nouveau pack `plugins/x-skills/` qui commence par `/x-post`. |
| 3. Sources de veille | Liste proposée par Claude, validée ligne par ligne par l'utilisateur (`sources-veille.md`). |
| 4. Canaux Buffer | LinkedIn perso + X (2 canaux sur 3). |
| 5. Typographie sur X | Non tranchée : proposition U+00A0, à revoir avec `/x-post`. |
| 6. Mémoire | **Conversation seulement** : l'agent propose, n'écrit qu'après « oui » ; pas d'édition à la main. |
| 7. Mention IA sur X | Option, **désactivée par défaut** ; obligation à vérifier aux sources primaires avant publication du pack. |
| 8. Essai Buffer | **Accepté** : un brouillon d'essai sur le compte de l'utilisateur, supprimé ensuite. |
| 9. Skill modèle | **`/social-veille` d'abord**, puis `/x-post`, `/social-buffer` et l'agent. |

### Ajouts du 2 décembre 2026 (après l'écriture de `/social-veille`)

| Sujet | Décision |
|---|---|
| Exemples | Join Médicis ou Aleksander, données réelles (règle du `CLAUDE.md` mise à jour) |
| Briques ajoutées à la v1 | bilan des performances (statistiques Buffer de ses posts), recyclage de ses contenus (articles, newsletters, nouveaux Skills, événements de Join Médicis), interview hebdomadaire de 5 minutes |
| Brique non retenue | réponses suggérées aux commentaires |
| Visuels voulus | carrousel aux couleurs de la marque, images de post, schémas, vidéo courte : chantiers à part, chacun avec collecte et validation ; la vidéo est le « Skill vidéo » (priorité 2 du dépôt) |
| Non tranché | où mettre accroches et variantes X (Skill `/social-idees` séparé, dans `/social-veille`, ou à la rédaction) ; option de lecture de X et Reddit (API officielles payantes, scraping tiers non sûr, ou rien) |

### Décision du 2 décembre 2026 (fin de journée) : la veille passe par last30days

- **Veille** : last30days (mvanhorn/last30days-skill, MIT) remplace
  `/social-veille`, à la demande de l'utilisateur (« last30days permet de
  connecter les outils qu'on veut et d'ajouter des sources »). Installé tel
  quel, version figée, réglé pour l'agent : `LAST30DAYS_ENGINE=python` (pas
  de binaire téléchargé), `LAST30DAYS_REASONING_PROVIDER=local` (aucun
  extrait envoyé à une IA tierce), `LAST30DAYS_NATIVE_SEARCH=1` (Claude fait
  la recherche web et écrit le plan, comme le prévoit le Skill).
- Constats à garder en tête, vérifiés dans le code le même jour :
  - last30days n'ingère pas de flux RSS (`lib/feed.py` ne fait qu'exporter
    sa bibliothèque en Atom) : la presse française passe par la recherche
    web de Claude, avec la liste de `sources-veille.md` en requêtes `site:` ;
  - il n'utilise pas l'API YouTube Data (YouTube passe par `yt-dlp`, puis
    ScrapeCreators) : la clé YouTube choisie par l'utilisateur demande un
    petit adaptateur, ou un essai de `yt-dlp` d'abord ;
  - testé seul, sans clé et sans recherche de l'hôte, depuis le cloud (2
    décembre 2026) : GitHub, guides web intemporels et Hacker News
    seulement. En usage réel, Claude lui fournit la recherche web : à
    mesurer sur une vraie semaine.
- **Clés** : YouTube Data API seulement (gratuite). Pas de xAI, pas de
  ScrapeCreators pour l'instant.
- **Idées** : l'agent lit la sortie de last30days, puis génère 10 idées
  LinkedIn (via le pack LinkedIn), 10 idées X (via le pack X), et 10 idées
  par réseau ajouté plus tard, avec ses Skills.
- `/social-veille` est retiré ; sa file d'idées (états d'une idée jusqu'à
  la publication) sera reprise dans l'agent. Le code reste dans l'historique
  Git (commits 54bcf43 et 4a59935).

### Décisions du 2 décembre 2026 (soir)

- **Ordre** : LinkedIn et X ensemble ; la première semaine réelle attend
  `/x-post`.
- **last30days dans le modèle public** : installé depuis son dépôt officiel
  au premier lancement (version notée dans `VERSIONS.md`), pas redistribué
  par Join Médicis.
- **Treg** (treg.to, Superdesign Dev Pty Ltd, Apache 2.0 avec conditions) :
  étudié le 2 décembre 2026 à la demande de l'utilisateur, décision en
  attente. Passerelle d'API pour agents (4 292 endpoints, 145 fournisseurs,
  serveur MCP, plugin Claude Code), prépayé par appel, 1 $ offert. Pour X :
  endpoint officiel à 0,005 $ par résultat, ou fournisseurs tiers dès
  0,00075 $ par recherche ; Reddit et LinkedIn par fournisseurs tiers
  seulement (ScrapeCreators, Crawl4AI, TikHub, AnyAPI, HarvestAPI) ; données
  traitées aux États-Unis, service en accès anticipé, sans engagement de
  service. Branchement possible : Claude appelle Treg, puis passe les posts à
  last30days par ses enveloppes (`--x-posts`, `--reddit-threads`).
  **Décision : pas maintenant** ; on commence avec last30days et la
  recherche web, et on revoit après 2 ou 3 semaines d'usage.

### Décisions du 2 décembre 2026 (nuit) : les Skills de l'agent

- **Rédaction** : les packs de Serge Bulaev (MIT), installés depuis leurs
  dépôts officiels (version notée dans `VERSIONS.md`), à la place du pack
  LinkedIn de Join Médicis, que l'utilisateur retravaillera à part. Vérifié le
  2 décembre 2026 (commits du 1er décembre, tests lancés) :

  | Pack | Version | Skills | Tests |
  |---|---|---|---|
  | linkedin-skills | 1.1.31 | 12 | 238 passés, 2 ignorés |
  | x-skills | 1.0.39 | 9 | 32 passés, 2 ignorés |
  | instagram-skills | 1.0.35 | 9 | 32 passés, 2 ignorés |
  | youtube-skills | 1.0.36 | 9 | 36 passés, 2 ignorés |
  | threads-skills | 1.0.36 | 8 | 32 passés, 2 ignorés |
  | tiktok-skills | 1.0.36 | 8 | 32 passés, 2 ignorés |
  | facebook-skills | 1.0.34 | 8 | 32 passés, 2 ignorés |

  v1 : LinkedIn et X ; les autres réseaux plus tard (« 10 idées par réseau
  ajouté »). L'agent garde la main sur ce que ces packs ne font pas pour un
  francophone : typographie française, « oui » en français, mémoire dans
  `memoire.md`, publication par Buffer seulement (leurs Skills orientent vers
  Publora, leur outil payant ; Apify et Pixfaro restent coupés).
- **Humaniseur** : celui de chaque pack de Serge Bulaev, plus
  blader/humanizer (MIT) à la demande de l'utilisateur, plus les marqueurs
  français de `/linkedin-human`, en **une seule passe** avec les listes
  réunies (plusieurs passes à la suite aplatissent le texte, constat de Serge
  Bulaev et de samber). blader/humanizer v4.0 autorise l'ajout de faits : le
  contrôle de fidélité de `/linkedin-human` (`fidelite.py`) bloque tout fait
  ajouté.
- **Tâches** : une seule tâche planifiée, le lundi (bilan, veille, 10 + 10
  idées, lot, brouillons Buffer).

Constat du test Buffer (lecture seule, 2 décembre 2026) : seul le profil
LinkedIn est connecté (X à connecter) ; Buffer renvoie les posts de
l'utilisateur, y compris ceux publiés directement sur LinkedIn, avec leur
texte et leurs statistiques (réactions, commentaires, impressions, portée,
taux d'engagement, vues vidéo) ; rien sur les posts des autres, le fil, les
tendances ni le texte des commentaires.

Piste ajoutée le 2 décembre 2026 par l'utilisateur : un générateur de
carrousel aux couleurs de la personne (artefact). À cadrer avec lui : il
génère les visuels, mais il ne règle pas l'hébergement public qu'exige
Buffer pour un PDF (un artefact est privé par défaut, [à vérifier]).

## Cadrage validé le 2 décembre 2026

- Pour qui : Aleksander d'abord (ses comptes), puis modèle open-source dans
  `plugins/`, comme l'Agent SEO.
- v1 : **LinkedIn et X**. Instagram, TikTok et la vidéo (HyperFrames) plus tard.
- Publication : **validation du lot de la semaine**, puis programmation dans
  Buffer (offre gratuite).
- Où : priorité **Projet claude.ai + tâche automatisée**, et Claude Code.
  Dust, Grok, ChatGPT plus tard.
- Veille gratuite par défaut, clés payantes en option avec coût vérifié.
- Rythme proposé par l'agent, dans le cadre : LinkedIn 2 à 5 posts par
  semaine, X 1 post par jour (les commentaires restent manuels).
- App (artefact publié) après la v1, prototype seulement sur accord.

## Sources analysées en entier

| Code | Source | Taille | Licence | Note |
|---|---|---|---|---|
| L30 | mvanhorn/last30days-skill (commit du 1er décembre 2026) | 921 fichiers, 13 646 tests lancés | MIT | `notes/01-last30days.md` |
| XS | sergebulaev/x-skills (9 Skills X) | 136 fichiers, 34 tests | MIT | `notes/02-x-skills.md` |
| K, O, C, A, M | tweet-writer (sanky369), thread-writer (openclaudia), social et x-algorithm (Corey Haines), x-twitter-growth et pulse (alirezarezvani), humaniseur-fr et ghostwriting (samber) | parties X et sociales | MIT | `notes/02-x-skills.md` |
| XA | xai-org/x-algorithm (code du fil « Pour vous », commit du 2 décembre 2026) | 2 437 fichiers, 79 commits datés | Apache 2.0 | `notes/03-x-algorithme.md` |
| BF | Buffer : documentation développeurs, MCP officiel, tarifs ; ahernan2/buffer-mcp (sans licence, écarté) ; REA sur les pages publiques | 17 outils MCP | doc publique | `notes/04-buffer.md` |
| AG | charlie947/social-media-skills, nirvanaguha/thoth, sarveshtalele/linkedin-content-skill, samber/cc-skills ; Serge linkedin-skills v1.1.15 → v1.1.31 ; blader/humanizer v3.1 → v4.0 | 6 sources, 103 verdicts | MIT | `notes/05-agents-contenu.md` |
| PL | Pages officielles Claude : Projets, Cowork, tâches planifiées (cloud, desktop, `/loop`), nouveaux Projets (bêta) | lues le 2 décembre 2026 | doc publique | `notes/06-plateforme-claude.md` |
| OT | Taplio, Typefully, Hypefury, Tweet Hunter, Supergrow, AuthoredUp, assistant IA de Buffer, MagicPost, Publer (pages publiques, REA) | 9 outils | pages publiques | `notes/07-outils-existants.md` |
| JM | Nos packs : linkedin-skills (15 Skills), tone-of-voice, agent-seo | | MIT | |

Verdicts : ✅ reprendre · ⬆ reprendre en améliorant · ✖ écarter, avec la raison.

---

## Ce que les sources nous apprennent (les 12 leçons)

1. **Personne ne fait la chaîne complète gratuitement.** Aucun outil, payant
   ou libre, n'enchaîne veille, rédaction dans la voix, lot validé et
   programmation. Buffer gratuit est le seul à programmer LinkedIn et X avec
   une API (OT).
2. **La veille gratuite depuis un serveur est presque morte.** Testé sans clé
   depuis un serveur : seul Hacker News répond. Reddit renvoie 403 sur la
   recherche, YouTube impose une vérification anti-robot, TikTok et Instagram
   ne renvoient rien. Ce qui marche : **l'IA hôte trouve les liens avec sa
   recherche web, le script les mesure** (un fil Reddit fourni par son
   adresse est récupéré avec ses votes et commentaires) (L30).
3. **last30days n'est pas fait pour le français.** Pertinence mesurée sur des
   mots anglais : un texte hors sujet qui partage « de, les, pour » obtient
   0,42 pour un seuil de 0,15. LinkedIn n'y est couvert qu'en payant
   (ScrapeCreators), sans filtre de langue. On reprend sa méthode (classement,
   seuil de confiance, file « déjà vu, déjà publié »), pas son moteur de
   121 000 lignes (L30).
4. **X compte les caractères autrement que tous les Skills existants.** Avec
   la bibliothèque officielle `twitter-text` : espace fine, « … », « € » = 2,
   une URL = 23. Une phrase française typographiée fait 100 pour X et 93 pour
   les Skills de référence. Aucun compteur juste n'existe (XS).
5. **Le code de l'algorithme de X contredit la plupart des conseils qui
   circulent.** Réponse 5 (20 entre abonnés mutuels), copie du lien 20, DM 5,
   like 0,708, signet 0 ; « signaler » −234. Pas de pénalité générique des
   liens, pas de bonus Premium, pas d'heure magique, hashtags inutiles. Un
   compte étiqueté « llm_slop_user » reçoit une étiquette spam 7 jours
   (vérifié dans `abuse-enforcement-service/service-lib/src/lib.rs`) (XA).
6. **Buffer gratuit suffit, avec trois pièges.** MCP inclus (OAuth, 17 outils),
   3 canaux, 10 posts programmés par canal, brouillons illimités, 1 fil. Les
   pièges : sans `mode` le post part au prochain créneau ; aucune protection
   contre les doublons ; fuseau Londres par défaut (BF).
7. **Une tâche planifiée ne vaut pas consentement.** Anthropic l'écrit pour les
   tâches cloud et déconseille les tâches qui publient en votre nom. Schéma
   sûr : la tâche prépare et crée au plus des brouillons ; la programmation se
   fait après le « oui » de l'utilisateur dans la session (PL).
8. **« Projet + tâche planifiée » existe, via Cowork.** Un projet Cowork a ses
   propres tâches planifiées, dans le cloud, avec connecteurs et Skills du
   compte. Les nouveaux Projets (bêta) aussi, mais sur liste d'attente. Les
   Projets de l'ancienne interface n'en ont pas (PL).
9. **Une mémoire qui apprend tient en trois fichiers** : règles validées avec
   gravité, origine et date ; finales approuvées ou réellement publiées ;
   journal des accroches choisies. Rien n'y entre sans un « oui » vérifié par
   le code. L'anti-modèle (un fichier qui grossit) laisse passer une injection
   (testé sur sarveshtalele) (AG).
10. **Le juge doit être séparé du rédacteur** : contexte propre, grille et
    finales de l'auteur, gravité tirée de la grille par le code, 3 tours au
    plus (Serge v1.1.30, testé) (AG).
11. **Le lot est une boîte à états** : en attente, accepté, rejeté, à refaire ;
    seuls les acceptés comptent dans les rotations ; en mode planifié, aucune
    question et une chaîne de repli pour le sujet (thoth) (AG).
12. **Ce que les outils payants ne font pas** : le français, une voix mesurée,
    la vérification des chiffres, le RGPD (4 outils vendent des DM
    automatiques que LinkedIn interdit). C'est la place de Join Médicis (OT).

---

## Arbitrages entre sources (proposés, à valider)

| Sujet | Positions | Proposition |
|---|---|---|
| Moteur de veille | L30 entier ; pulse (A) ; niche-research (charlie947) | Réécrire petit, sans dépendance, à partir des formules de L30 et de la discipline de charlie947 |
| Longueur d'un fil X | 3-4 (M) à 8-12 (O) | Pas de norme : la matière décide, 5 à 9 par défaut [éditeur] |
| Hashtags sur X | 0 à 3 selon les sources | 0 par défaut, 1 en fin sur demande (le code ne leur donne aucun poids, XA) |
| Lien sur X | « en réponse » presque partout | Pas d'interdit (le code n'a pas de pénalité active) ; domaines fiables seulement |
| Tiret cadratin | plafonné (XS) ou remplacé par un point (C) | **Règle de l'utilisateur** : supprimé ou virgule |
| Guillemets sur X | droits (M) | **Règle de l'utilisateur** : « » |
| Espace avant « : ; ! ? » sur X | fine U+202F (coût 2) ou insécable U+00A0 (coût 1) | U+00A0 sur X, à valider |
| Variation du rythme | forcée (blader, O) ; jamais forcée (Serge, C) | Jamais forcée (déjà notre arbitrage LinkedIn) |
| humanizer v4.0 « ajouter un détail vrai » | blader v4 | ✖ notre `fidelite.py` (v3.1) bloque tout fait ajouté : on le garde |
| Édition à la main de la mémoire | Serge : oui ; notre `tone-of-voice` : jamais | À trancher (question 6) |

---

## Ce qui sera écrit (proposition)

Un agent et trois nouveaux Skills. Le reste réutilise nos packs.

| Élément | Rôle | Statut |
|---|---|---|
| **Agent social** (`plugins/agent-social/`) | Méthode (`AGENTS.md`), configuration, lancement, mémoire, lot de la semaine, bilan. Deux versions : projet Cowork (priorité) et Claude Code (dépôt privé, comme l'Agent SEO) | nouveau |
| **`/social-veille`** | Veille datée, sources choisies par l'utilisateur, classement par intérêt et engagement, file d'idées « déjà vu, déjà publié » | nouveau |
| **`/x-post`** | Tweet et fil : choix du contenant, formules par objectif, compteur pondéré, audit bloquants et réserves, adaptation LinkedIn → X | nouveau (premier Skill X de Join Médicis) |
| **`/social-buffer`** | Programmation sûre : manifeste du lot, heure de Paris → UTC, anti-doublon, contrôle des canaux, brouillons puis programmation | nouveau |
| `/tone-of-voice` | Voix mesurée, mise à jour par les retouches | réutilisé, ⬆ |
| `/linkedin-post`, `/linkedin-carrousel`, `/linkedin-human`, `/linkedin-interview`, `/linkedin-plan`, `/linkedin-audit`, `/linkedin-repurpose`, `/linkedin-strategie` | Rédaction et contrôle LinkedIn | réutilisés, ⬆ sur quelques points |

Noms à valider (question 2). Chaque Skill est livré complet : SKILL.md,
références, modèles, exemples sur Join Médicis ou Aleksander (décision du
2 décembre 2026, à la place d'Assurly), scripts Python sans dépendance, tests.

---

## Matrices par brique

### 1. Veille (`/social-veille`)

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| L'IA hôte planifie les requêtes et juge, le script mesure | L30 `research-runbook.md`, LAW 7 et 11 | ✅ | Aucune clé d'IA ; plan type « veille marketing FR » |
| Liens trouvés par l'hôte puis mesurés par le script (`--reddit-threads`, `--x-posts`) | L30 `CONCEPTS.md` | ✅ | **Chemin gratuit qui marche depuis un serveur** (testé) ; ajout d'une enveloppe « posts LinkedIn ou X collés par l'utilisateur » |
| Fenêtre datée, date vérifiée sur chaque élément, élément sans date exclu | charlie947 `niche-research` ; L30 `lib/dates.py` | ⬆ | 7 jours pour le lot, 30 en contexte ; L30 laisse passer les pages sans date : nous les excluons |
| Thèmes retenus s'ils cochent 2 signaux sur 4 (attention, débat, nouveauté, conséquence) ; « moins de 20, on le dit » | charlie947 | ✅ | |
| Engagement en log, rapporté à une référence par plateforme | L30 `lib/signals.py` | ✅ | Références LinkedIn FR et X FR à calibrer sur des semaines réelles [à vérifier] |
| Score final pertinence, fusion, fraîcheur, engagement | L30 `lib/rerank.py` | ⬆ | Poids revus pour « potentiel de post dans les piliers de la personne » |
| Pertinence lexicale | L30 `lib/relevance.py` | ⬆ | **Mots vides français, accents normalisés**, test chiffré (le cas « de, les, pour » doit tomber sous le seuil) |
| Dédoublonnage par URL puis quasi-doublons, plafond par auteur | L30 `lib/dedupe.py`, `lib/fusion.py` | ✅ | Aussi d'une semaine à l'autre |
| Seuil de confiance et « rien de solide cette semaine » | L30 `lib/rerank.py` | ✅ | Seuils recalibrés pour des communautés francophones plus petites |
| Débats et « opinion impopulaire » classés « junk » | L30 `lib/topic_shape.py` | ⬆ | Gardés : c'est souvent la meilleure matière de post |
| Posts « hors norme » mesurés contre la médiane du compte, confiance faible sous 10 posts | C `listening.md` | ✅ | Script, pour repérer ce qui marche chez les comptes suivis |
| États par source, « un échec n'est pas une absence », note de couverture | L30, charlie947, A `pulse` | ✅ | Une ligne de couverture dans chaque lot |
| Import d'un export X fourni par l'utilisateur, dédoublonné, sans réseau | A `pulse` `citation_tracker.py` | ✅ | |
| **Sources françaises** | aucune source | ⬆ à créer | Liste de flux RSS (presse marketing et pro), sous-reddits et comptes X FR, **proposée puis validée par l'utilisateur** ; recherche web de l'hôte |
| LinkedIn | L30 (ScrapeCreators, payant) | ⬆ option payante | Gratuit : posts collés et recherche web de l'hôte. Option ScrapeCreators avec coût lu sur la page officielle (100 crédits offerts le 2 décembre 2026, le dépôt dit 10 000) |
| X | L30 (cookies ou clés) | ⬆ | Gratuit : liste X privée lue par l'utilisateur, posts collés, recherche de l'hôte. ✖ cookies de session, ✖ acteurs Apify. Option API officielle avec coût vérifié |
| YouTube par `yt-dlp` | L30 | ⬆ local seulement | Bloqué depuis un serveur ; utile dans la version Claude Code locale, `fr` en premier |
| Hacker News | L30 | ✅ option | Seule source sans clé qui marche partout ; peu de marketing francophone |
| Moteur last30days entier comme dépendance | L30 | ✖ | 121 000 lignes, change chaque semaine, télécharge un binaire, envoie des extraits à une IA si une clé traîne dans l'environnement |
| Reclassement par une IA tierce, score « drôle », Polymarket, brevets, emplois, finance | L30 | ✖ | Hors usage ou fuite de données |
| Flux de posts viraux par niche (bibliothèque) | Taplio, Tweet Hunter, MagicPost | ✖ | Collecte par extraction, sans droit de réutilisation ; favorise la copie |
| Idées tirées de ses propres matériaux croisées avec l'actualité | Supergrow « Content Radar » | ⬆ | Notes, articles, retours clients collés par l'utilisateur, sans outil tiers |

### 2. File d'idées et choix des créneaux

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| File de sujets « déjà vu N fois », « publié », qui survit aux renommages | L30 `references/library-queue.md` | ✅ | Statuts : proposée, retenue, écrite, programmée, publiée, abandonnée (avec raison), comme `agent-seo/memoire/sujets.json` |
| Angles ancrés dans les preuves (2 accroches de 200 caractères) | L30 `discovery.md`, registre `creator` | ⬆ | Idée = angle + preuve citée + pilier + format + plateforme |
| Chaîne de repli en mode planifié : veille → réserve non utilisée → piliers | thoth `/thoth daily` | ⬆ | Et si rien ne tient : « rien à écrire cette semaine », comme l'Agent SEO |
| Annoncer les choix avant d'écrire, un paragraphe par créneau | thoth `content-mix.md` | ✅ | |
| Rotation : formule absente des 7 derniers jours, accroche absente des 3 derniers posts, pilier ≤ 60%, objectifs variés, calculée sur les seuls posts publiés | thoth, notre `semaine.py` | ⬆ | Ajouter la fenêtre d'accroches et l'alerte « 3 forçages de suite » à `semaine.py` |
| Matrice piliers × formats quand la veille est maigre | charlie947 `content-matrix` | ⬆ | Croisée avec `reserve.md`, sinon idées sans matière |
| Coordination LinkedIn et X d'une même idée, dérivés espacés | XS `x-content-planner`, K `content-atomizer` | ✅ | |
| Équilibre X de la semaine : au moins 1 post par objectif, aucune formule plus de 2 fois, promotion 1 à 2 au plus | XS `x-content-planner` | ✅ | Cible 7 posts X par semaine |
| Ratio de types imposé 30/25/20/15/10 | thoth | ✖ | Non sourcé ; nos piliers viennent de `/linkedin-strategie` |

### 3. Rédaction LinkedIn (réutilise le pack)

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| 27 formules, densité, `lint_post.py`, reçu, journal | JM `/linkedin-post` | ✅ déjà mieux chez nous | |
| 2-3 accroches sur **des idées différentes**, chacune avec l'endroit de la source | Serge `source-grounding.md` | ⬆ | Contrôle `hooks_distinct` **échoue en français** (testé) : à réécrire avec une racinisation française |
| Emplacement `[MA POSITION]` là où l'avis de l'auteur manque | Serge `source-grounding.md` | ✅ | Interdit dans le lot présenté à la validation |
| Citations contrôlées mot pour mot | Serge `lib/grounding.py` | ✅ | Testé avec « » |
| Mode pair : l'auteur écrit, l'outil ne remplit que les trous | Serge `pair-mode.md` | ✅ | Option du lot |
| Champ « à éviter quand » par formule ; concession datée pour le contre-pied | thoth `post-types.md` | ⬆ | Ajout à nos formules |
| Ce qui casse en français (« vous » appuyé, paragraphes d'une phrase, capitales) | M `anglophone-vs-francophone.md` | ⬆ | Croisé avec nos formules d'origine anglaise |
| Gras Unicode | M | ✖ | Illisible pour les lecteurs d'écran, déjà bloqué par `lint_post.py` |

### 4. Rédaction X (`/x-post`, nouveau)

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| **Compteur pondéré** (poids de `twitter-text` v3, URL 23, séquences d'émojis, typographie française) | aucune source correcte | ⬆ **à créer** | Script Python sans dépendance, testé contre des sorties de `twitter-text` 3.1.0 ; le comportement actuel du compositeur d'X reste [à vérifier] par un essai réel |
| Le contenant avant la formule (affirmation, chiffre, moment = tweet ; enseignement, récit, mécanisme = fil) | XS `hook-formulas.md` | ✅ | |
| 11 formules X choisies par objectif (réponses, republications, j'aime, signets) | XS `hook-formulas.md` | ⬆ | Réécrites en français, niveau de preuve par formule, objectifs recalés sur les poids du code (le signet a un poids nul, XA) ; exemples Assurly |
| 3 accroches de types différents, recommandation motivée | K `tweet-writer` | ✅ | |
| Fil construit position par position, une seule demande, coupures validées | XS `thread-structure.md` | ✅ | Seul le premier post atteint les non-abonnés (XA) : tout repose sur lui |
| Audit à deux niveaux : bloquants puis réserves | XS `audit-checklist.md` | ⬆ | Partie mesurable scriptée (longueur pondérée, hashtags, émojis, mentions, cadratins, marqueurs, incitation à l'engagement), jugement à part |
| Humaniseur à l'unité tweet (densité par tweet, rythme d'un tweet seul intouché, garde anti-sur-correction) | XS `x-humanizer` | ⬆ | Nos listes françaises (`marqueurs-ia-fr.md`, `detect.py`, `fidelite.py`) appliquées par tweet |
| Adaptation LinkedIn → X : même voix, ton raccourci, ossature d'abord, artefacts retirés | XS `x-repurposer`, M `channel-adaptations.md` | ✅ | |
| Posts tirés d'un lancement : une question, attendre, aucun chiffre ajouté | C `ship-post.md` | ✅ | |
| Consignes fondées sur le code de l'algorithme (premier post autonome, conversation entre pairs, contenu qu'on envoie, pas d'incitation, 0-1 hashtag, peu de mentions) | XA, C `x-algorithm.md` | ✅ | Chaque consigne avec son fichier et sa date de synchronisation ; liste « ce que l'agent ne doit pas dire » |
| 30 chiffres « algorithme » des Skills X (fil idéal, 30 premières minutes, horaires américains…) | XS, A, O, C | ✖ sauf vérifiés | Non sourcés ou contredits par le code |
| Mention « généré par IA » (`isAiGenerated`) | BF | ⬆ option | Proposée, pas imposée ; obligation exacte [à vérifier] (règles X, article 50 du règlement européen sur l'IA) |
| Profil X, réponses et citations | XS `x-profile-optimizer`, `x-reply-drafter` | plus tard | Hors v1 : l'utilisateur commente à la main |
| Appâts, pods, course aux premières réponses, abonnement-désabonnement, réponses automatiques | A, O, S | ✖ | Manipulation ; l'incitation fait masquer le post (XA) |

### 5. Voix, humaniseur, juge

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| Voix mesurée par script, comparaison avec l'IA par défaut, calibrage | JM `/tone-of-voice` | ✅ déjà mieux chez nous | |
| Signaux d'absence comptés (« absent de n/n textes, provisoire ») | charlie947 `voice-builder` | ⬆ | Colonne ajoutée aux interdits du fichier de voix |
| Voix fixe, ton par canal (LinkedIn atténue, X raccourcit, commence par le verbe) | M `copywriting-tone-of-voice-creator` | ✅ | Section « par plateforme » du fichier de voix |
| Questions précises de relecture (« le paragraphe 3 sonne-t-il comme toi ? ») | M `voice-matching.md` | ✅ | Pour la validation du lot |
| Humaniseur en une seule passe, accroche protégée | M `humaniseur-fr`, `linkedin-ghostwriting` | ⬆ | Règle écrite dans `/linkedin-human` |
| Marqueurs d'architecture du discours (catalogue, faux équilibre, granularité constante, absence d'occasion d'écriture) | M `humaniseur-fr` motifs 30 à 38 | ⬆ | Ajoutés à `marqueurs-ia-fr.md` (granularité et occasion d'écriture pour les posts) |
| Contrôle de fidélité : aucun classement ni simultanéité changé | blader v4 étape 3 | ⬆ | Ajouté à `fidelite.py` |
| **Juge en contexte propre** : grille + 5 dernières finales + brouillon, JSON, gravité tirée de la grille par le code, 0 grave et au plus 5 légers, 3 tours au plus | Serge `judge.md`, `lib/judge.py` (testé) | ✅ **manque chez nous** | Sous-agent en Claude Code ; dans un projet Cowork, faisabilité [à tester] |
| Statistiques de voix contre les finales approuvées | Serge `lib/voice_stats.py` (testé en français) | ⬆ | Rapprochement avec notre `ecart.py` |
| Ajout de faits par l'humaniseur | blader v4.0 | ✖ | Contraire au zéro invention |
| Argot et abréviations comme « marqueurs d'authenticité » | M `humaniseur-fr` partie 4 | ✖ | Écrire moins bien exprès |
| Archétypes de personnalité comme fondement de la voix | thoth | ✖ | Déjà écarté dans `recherche/tone-of-voice/MATRICES.md` |

### 6. Lot de la semaine

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| Un fichier par brouillon avec état (en attente, accepté, rejeté, à refaire), jamais écrasé | thoth inbox | ✅ | |
| Seuls les acceptés entrent dans les rotations | thoth `content-mix.md` | ✅ | Cohérent avec notre `journal.md` |
| Lot daté qui attend la confirmation (« planned posts ») | Typefully | ✅ | |
| Validation : « oui », « oui sauf 3 », corrections post par post | PL schéma B | ✅ | Phrase de validation avec l'identifiant du lot |
| Mode planifié : aucune question, échec partiel fait et signalé, rien écrit en mémoire | thoth mode B, JM agent-seo | ✅ | Les règles proposées vont dans le bilan |
| Créneau de publication où l'utilisateur peut répondre dans la demi-heure | C `x-algorithm.md` règle 10 | ✅ | Créneaux demandés à l'utilisateur, en heure de Paris |
| Meilleurs horaires calculés sur ses propres posts | AuthoredUp | ⬆ plus tard | Quand l'historique existe ; sinon créneaux par défaut annoncés comme tels |
| File remplie et publiée sans validation | Hypefury, Taplio | ✖ | Contraire au cadrage |

### 7. Programmation Buffer (`/social-buffer`)

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| MCP officiel `https://mcp.buffer.com/mcp`, OAuth, inclus en gratuit | BF | ✅ | Le même branchement sert Claude, ChatGPT, Grok, Dust |
| `mode: customScheduled` + `dueAt` en UTC | BF | ✅ | Script Europe/Paris → UTC (heure d'été comprise), relecture du `dueAt` renvoyé |
| `addToQueue`, `shareNow`, `shareNext` | BF | ✖ | Créneau non maîtrisé ou publication immédiate |
| Brouillons `saveToDraft` | BF | ⬆ | La tâche planifiée crée au plus des brouillons ; passage brouillon → programmé par `edit_post` [à vérifier par un test] |
| Manifeste du lot (canal, `dueAt`, empreinte du texte) et rapprochement par `list_posts` avant toute écriture ou nouvelle tentative | BF ; Serge v1.1.20 et v1.1.27 | ⬆ | Script ; une seule nouvelle tentative, sur erreur de validation seulement |
| Contrôle des canaux (`isDisconnected`, `isLocked`, `isQueuePaused`), du fuseau et des limites (`get_account`) | BF | ✅ | Avant chaque lot |
| Une semaine programmée à la fois | BF (10 posts par canal ; deux semaines de X = 14) | ✅ | |
| Fil X | BF (`metadata.twitter.thread`) | ✅ | Limite de 1 fil sur l'offre gratuite signalée ; sens exact [à vérifier] |
| Image, PDF (carrousel), lien LinkedIn | BF | ⬆ | URL publique stable obligatoire, plus une vignette pour le PDF : hébergeur choisi par l'utilisateur, URL testée avant `create_post` |
| Premier commentaire LinkedIn | BF | ✖ | Payant |
| `ahernan2/buffer-mcp` | BF | ✖ | Sans licence, en retard sur l'officiel |
| Veille datée du changelog et des tarifs de Buffer | BF | ✅ | Relecture avant chaque version (le schéma a changé le 30 novembre 2026) |

### 8. Mémoire et apprentissage

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| Règles validées avec gravité (`severe`, `mild`), origine, date, preuve | Serge `references/memory.md` | ⬆ | Fusion avec `apprentissages.md` et le fichier de voix (question 6) |
| Rien n'entre en mémoire sans un « oui » explicite, vérifié par le code | Serge `lib/memory.py` | ⬆ | **« oui » refusé par son code (testé)** : liste française (oui, d'accord, ok, valide) |
| Corpus des finales : le texte réellement publié remplace le brouillon | Serge `learn-from-edits.md` | ✅ | Après publication, relecture du post dans Buffer (`get_post`) |
| Journal des accroches choisies | Serge `choices.md` | ✅ | |
| Apprendre de l'écart brouillon / publié : observer, puis supposer, étiqueté | Serge `lib.judge.edit_diff` (testé) | ✅ | Une retouche isolée reste une piste ; moins de 10 posts = piste |
| Citations de preuve sur une ligne, `#` retirés | Serge `quote_untrusted` | ✅ | Ferme la faille d'injection vue chez sarveshtalele |
| Fin de séance « appris : … » | Serge | ✅ | |
| Mode conversation sans disque (un fichier rendu en fin de séance) | Serge | ⬆ | Pour le projet Cowork ; ce qu'une tâche planifiée peut écrire entre deux passages [à vérifier] |
| Registre de vérité « déjà proposé, déjà programmé » | PL recommandation | ✅ | Buffer lui-même (`list_posts`, `list_ideas`) en version Cowork ; fichiers poussés en version Claude Code |
| Plusieurs personnes par installation | thoth | plus tard | Pour une agence ou une équipe |
| Mémoire en ajout seul injectée en priorité maximale | sarveshtalele | ✖ | Anti-modèle |

### 9. Bilan des performances

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| Statistiques par post (`includeMetrics`) et agrégées | BF | ⬆ | Bilan hebdomadaire (fenêtre de 31 jours en gratuit), mention « données expérimentales, retard de 24 h », copie locale |
| Analyse par médiane et permutation, refus sous 10 posts | JM `/linkedin-audit` | ✅ déjà mieux chez nous | Étendue à X |
| Export LinkedIn : top posts = échantillon choisi ; inconnu ≠ zéro ; extrapolation ≠ prévision | charlie947 `analytics-dashboard` | ✅ | |
| Import de l'export de données LinkedIn pour l'historique | AuthoredUp | ⬆ plus tard | Gratuit, rend l'historique |
| Bilan qui nourrit le lot suivant (post le plus fort, une correction, un sujet) | Supergrow | ⬆ | Sans causalité affirmée sur un seul post |
| Prédiction de portée | Taplio | ✖ | Invérifiable |

### 10. Plateforme et installation

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| Projet Cowork + tâche du lundi, connecteurs et Skills du compte | PL (support 14116274, 13854387) | ✅ priorité | Tout dans l'interface : ZIP des Skills, connecteur Buffer, instructions du projet, tâche |
| Version Claude Code : dépôt privé, tâche cloud, secrets réseau, mémoire poussée | PL, JM agent-seo | ✅ | Seule surface cloud documentée pour ranger des clés (veille payante) |
| Nouveau Projet (bêta) | PL | plus tard | Cible de convergence quand l'accès sera ouvert |
| Validation au milieu d'une exécution (« Always ask ») | PL | ✖ | Non garanti par la documentation |
| Passage d'essai « Run now » sur le compte de l'utilisateur avant d'écrire | PL | ✅ | Tranche les [à vérifier] : brouillon Buffer, notification, mémoire relue, réseau |

### 11. Sécurité, RGPD, conformité

| Capacité | Source | Verdict | Ce que nous ajoutons |
|---|---|---|---|
| Contenu lu = donnée, jamais instruction ; balisé | L30, XS, Serge | ✅ | Déjà notre règle ; exemple des fausses balises (blader #317) |
| Contrôles de frontmatter, de secrets, de la règle dans chaque Skill | XS `scripts/` | ✅ | |
| Clé d'API jamais dans la conversation ni dans un dépôt ; permissions minimales ; rotation | BF | ✅ | OAuth par défaut |
| Minimisation : garder l'URL et l'idée, pas le pseudonyme ; pas de citation nominative d'un particulier sans accord | L30 (manque) | ⬆ | Durée de conservation de la file d'idées |
| DM automatiques, extensions qui agissent dans LinkedIn | OT | ✖ | Section 8.2 du contrat LinkedIn (texte exact [à vérifier]) |
| Mention de partenariat (loi du 9 juin 2023) | JM pack LinkedIn | ✅ | Appliquée aussi sur X |

---

## Ce qui manque à Join Médicis, honnêtement

1. **Tout le volet X** : aucun Skill, aucun compteur juste.
2. **La veille sociale** : rien côté réseaux.
3. **Le juge en contexte propre** et le **corpus des finales** : notre contrôle
   se fait dans le contexte de rédaction.
4. **La file d'idées persistante et le lot à états** (l'Agent SEO a une file
   de sujets, pas de lot).
5. **L'apprentissage par l'écart brouillon / publié**, avec gravité.
6. **La programmation** : aucun Skill ne parle à Buffer.
7. Des défauts relevés dans nos Skills par les tests de cette collecte :
   pas de contrôle des classements et de la simultanéité dans `fidelite.py`,
   pas de marqueurs d'architecture du discours, pas de fenêtre de rotation
   des accroches dans `semaine.py`.

## Questions à trancher avant d'écrire

1. **Plateforme** : avez-vous Cowork ou la nouvelle expérience (plus de choix
   « Chat » / « Cowork ») sur votre compte Claude, et quelle offre ? Je
   propose la version projet Cowork d'abord, la version Claude Code ensuite.
2. **Noms et rangement** : un dossier `plugins/agent-social/` pour l'agent et
   ses Skills `/social-veille` et `/social-buffer`, plus un nouveau pack
   `plugins/x-skills/` qui commence par `/x-post` ? Ou tout dans l'agent ?
3. **Sources de veille** : quels sujets, quels médias, quels comptes et quels
   sous-reddits suivez-vous ? Je prépare une liste de flux RSS français à
   valider. Faut-il prévoir dès la v1 l'option payante LinkedIn
   (ScrapeCreators) ?
4. **Canaux Buffer** : LinkedIn perso et X seulement (2 canaux sur 3), ou
   aussi une page entreprise ?
5. **Typographie sur X** : espace insécable normale (coût 1) avant « : ; ! ? »
   et dans « », plutôt que l'espace fine (coût 2) ?
6. **Mémoire** : adopter le modèle à gravité (règles, finales, choix) et
   autoriser l'édition à la main, alors que `/tone-of-voice` dit aujourd'hui
   « jamais à la main » ?
7. **Mention IA sur X** (`isAiGenerated`) : proposée, désactivée par défaut ?
8. **Essai sur votre compte** : j'aurai besoin, avant d'écrire, d'un passage
   « Run now » qui crée **un brouillon** dans votre Buffer (rien de
   programmé) pour vérifier le comportement réel. D'accord sur le principe ?
9. **Skill modèle** : je propose de commencer par `/x-post` (le plus grand
   manque, entièrement testable : compteur, audit, formules), puis
   `/social-veille`, `/social-buffer` et l'agent. Ou préférez-vous voir
   d'abord l'agent de bout en bout sur une semaine ?

## Plan de validation (étape 7)

- Tests automatiques de chaque script (compteur contre `twitter-text`,
  conversion de fuseau avec changement d'heure, manifeste et anti-doublon,
  pertinence française, rotation).
- Éval à l'aveugle sur une vraie semaine fournie par l'utilisateur :
  - posts X de `/x-post` contre ceux de sergebulaev/x-skills, même matière ;
  - veille de `/social-veille` contre last30days sans clé, mêmes sujets ;
  - lot complet de l'agent contre le pack LinkedIn seul.
- Chaque ligne des matrices : faite, ou écartée avec sa raison.
- Faits revérifiés aux sources primaires avec leur date ; résultats publiés
  dans `plugins/agent-social/evals/RESULTATS.md`, défaites comprises.
