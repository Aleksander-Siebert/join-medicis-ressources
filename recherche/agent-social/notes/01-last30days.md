# mvanhorn/last30days-skill · MIT · 921 fichiers · v4.8.1, la référence de la veille « ce dont on parle »

- **Source** : github.com/mvanhorn/last30days-skill, clone complet dans `/home/user/sources/agent-social/mvanhorn_last30days-skill`.
- **Licence** : MIT (`LICENSE`). Client X embarqué sous MIT aussi (`skills/last30days/scripts/lib/vendor/bird-search/LICENSE`, Bird v0.8.0).
- **Version et commit** : v4.8.1 (`skills/last30days/SKILL.md`, `pyproject.toml`), dernier commit `d82c139` du 1er décembre 2026 (« fix(cookies): read X and Reddit cookies from Ardia (#1786) »).
- **Taille** : 921 fichiers, environ 121 000 lignes de Python dans `skills/last30days/scripts/`, `SKILL.md` de 265 lignes, `CHANGELOG.md` de 1 943 lignes (107 versions, de 1.0.0 le 15 janvier 2026 à 4.8.1 le 28 novembre 2026).
- **Analysé le** : 2 décembre 2026. Tests lancés, quatre exécutions réelles sans clé, page publique des issues lue.

En une phrase : un moteur Python (sans dépendance, Python 3.12+) qui interroge en parallèle Reddit, X, YouTube, TikTok, Hacker News, Polymarket, GitHub, le web et une vingtaine d'autres sources, classe chaque élément par pertinence, fraîcheur et engagement, puis laisse l'IA hôte planifier la recherche, juger les sujets et rédiger la synthèse. Le moteur est solide et très testé ; la veille sans clé, elle, se réduit presque à Hacker News depuis un serveur, et rien n'est pensé pour le français ni pour LinkedIn gratuit.

## Inventaire (921 fichiers, par rôle)

| Rôle | Fichiers | Nombre | Lecture |
|---|---|---|---|
| Contrat du Skill | `skills/last30days/SKILL.md`, `.skillignore`, `agents/openai.yaml` | 3 | SKILL.md lu en entier |
| Références lues à la demande | `skills/last30days/references/*.md` | 18 | En entier : `runtime`, `research-runbook`, `synthesis`, `discovery`, `agent-mode`, `library-queue`, `recommendations`. En partie : `followups`, `category-peers`, `setup-wizard`. En-têtes : `comparison`, `competitors`, `grok-bot-x`, `hiring-signals`, `patent-signals`, `opencode-browse-lane`, `reddit-session`, `save-html-brief` |
| Moteur, scripts de tête | `skills/last30days/scripts/*.py|sh` (`last30days.py` 6 428 lignes, `store.py`, `watchlist.py`, `briefing.py`, `capture_brief_hook.py`, `reddit_canary.py`, `evaluate_search_quality.py`…) | 16 | Docstrings de tous ; options de `last30days.py` |
| Moteur, bibliothèque | `skills/last30days/scripts/lib/*.py` (139) et `lib/job_boards/` (11) | 150 | En détail : `signals`, `relevance`, `fusion`, `rerank`, `dedupe`, `cluster`, `dates`, `normalize` (filtre de dates), `linkedin`, `pipeline` (`run`, `available_sources`, `DEPTH_SETTINGS`), `env` (disponibilité des sources), `rust_accel` (installation), `registers`, `topic_shape`, `providers`. Docstrings de tous les adaptateurs de sources |
| Client X embarqué | `scripts/lib/vendor/bird-search/` | 15 | Docstring et licence |
| Assets de démonstration | `skills/last30days/assets/` (images, mp3), `media/pr-assets/` (gif), `assets/icon.svg` | 8 | Non pertinents |
| Tests | `tests/` : 430 `test_*.py`, 10 utilitaires, `tests/fixtures/` (28), `tests/eval/` (25, dont 10 jeux de réponses HTTP, enregistrés ou écrits à la main), `tests/hermes/` (3) | 496 | Suite lancée (voir plus bas) ; `docs/reference/eval.md` lu |
| Jeux de données racine | `fixtures/` (pages HTML Reddit, réponses xAI, OpenAI, TikTok) | 22 | Liste |
| Documentation | `docs/` : `how-search-works.md`, 7 plans, 18 post-mortems `docs/solutions/`, référence JSON, éval, notes de lancement | 39 | `how-search-works`, `reference/json-export`, `reference/eval`, un post-mortem lus |
| Docs racine | `README.md` + 12 traductions (dont `README.fr.md`), `CONFIGURATION.md` (1 105 lignes), `CONCEPTS.md`, `AGENTS.md`, `CLAUDE.md` (renvoie à `AGENTS.md`), `SECURITY.md`, `CONTRIBUTING.md`, `CONTRIBUTORS.md`, `HERMES_SETUP.md`, `LICENSE` | 22 | README, CONCEPTS, tableau des sources de CONFIGURATION, SECURITY, AGENTS (plan) lus |
| Historique | `CHANGELOG.md` (278 Ko) et `changelog.d/` (32 fragments non publiés) | 33 | Versions 4.x lues, le reste par recherche ciblée |
| Serveur MCP Go (Claude Desktop) | `mcp/` | 43 | README ; non exécuté |
| Cœur Rust (accélération) | `rust/` | 18 | README ; non compilé |
| CI et manifestes | `.github/` (11 workflows dont `reddit-canary.yml` quotidien), `.claude-plugin/` (dont `hooks.json`), `.codex-plugin/`, `.grok-plugin/`, `.agents/`, `gemini-extension.json`, `greptile.json`, `pyproject.toml`, `uv.lock`, `.gitignore`, `.gitattributes`, `.clawhubignore`, `.skillignore`, `scripts/` racine (2 bancs d'essai) | 38 | Manifestes et `hooks.json` lus |

## Dissection

### Déclenchement

- La description du frontmatter fait une phrase : « Research the last 30 days; doctor diagnoses broken sources. » (`skills/last30days/SKILL.md`). Elle ne dit ni quand l'utiliser précisément, ni quand ne pas l'utiliser. `agents/openai.yaml` autorise l'appel implicite (`allow_implicit_invocation: true`).
- Le vrai aiguillage est interne : table « Reference routing » de `SKILL.md` (bibliothèque, file de sujets, installation, réparation, tendances, sujet, comparaison, concurrents, recrutement, mode agent JSON, recommandations, suite d'une recherche, export HTML), puis classement de la demande en PROMPTING, RECOMMENDATIONS, NEWS, COMPARISON ou GENERAL (`references/research-runbook.md`).
- **Pré-vol des requêtes piégées** (Step 0.45, `references/research-runbook.md`) : 5 classes (achat par démographie, nombre qui collisionne, formulation de tutoriel, nom commun seul, langue non latine), chacune avec son action (question de précision, reformulation, sous-reddits ciblés). Une requête piégée n'est jamais lancée sans reformulation ou confirmation.

### Étapes du pipeline (recherche sur un sujet)

1. **Amorçage** (`references/runtime.md`) : interpréteur Python 3.12+ (avec repli `uv`), dossier de sauvegarde résolu une fois, porte de premier lancement qui ouvre l'assistant d'installation et ses consentements (cookies de navigateur, session Reddit, inscription ScrapeCreators).
2. **Sources disponibles** : `last30days.py --diagnose` renvoie `available_sources`, calculé par `pipeline.available_sources` (`scripts/lib/pipeline.py`), jamais deviné depuis le `.env`.
3. **Résolution par l'hôte** (Step 0.5 et 0.55) : l'IA hôte utilise sa propre recherche web pour trouver les comptes X (sujet, entreprise ou fondateur, 1 à 2 commentateurs, poids 0,3), les sous-reddits « dédiés » (tirés en entier, exemptés du seuil de pertinence) et « larges », les hashtags TikTok, les requêtes YouTube, le positionnement officiel de l'entreprise (page d'accueil, tarifs), les URL de fils Reddit et de posts TikTok à transmettre au moteur.
4. **Plan de requête écrit par l'hôte** (Step 0.75) : JSON de 1 à 4 sous-requêtes, chacune avec `search_query` (mots-clés, sans date) et `ranking_query` (question en langage naturel qui sert au classement), sources et poids (1,0 principal, 0,6 à 0,8 secondaire, 0,3 à 0,5 périphérique). L'intention fixe `freshness_mode` (`strict_recent` pour l'actualité et les prédictions, `evergreen_ok` pour les concepts et tutoriels, sinon `balanced_recent`) et `cluster_mode`. Sous un hôte agent, un lancement sans `--plan` ni `--auto-resolve` s'arrête (code 2, « LAW 7 »).
5. **Moteur** (`scripts/lib/pipeline.py`, fonction `run`) : récupération parallèle par couple (sous-requête, source) sous budget de temps, normalisation, filtre de dates, annotation et tri par flux, élagage, dédoublonnage, fusion RRF, reclassement, regroupement en histoires, diversification, rendu.
6. **Compléments web de l'hôte** (Step 2) : 2 à 3 recherches après le moteur (blogs, actualité, hors reddit.com et x.com), ajoutées au fichier brut sauvegardé (Step 2.5) pour la traçabilité.
7. **Synthèse par l'hôte** (`references/synthesis.md`) selon 11 « LAWS » de `SKILL.md`.

Profondeur (`DEPTH_SETTINGS`, `scripts/lib/pipeline.py`) : `quick` 6 éléments par flux, réserve de 15, reclassement de 12 ; `default` 12, 40, 40 ; `deep` 20, 60, 60.

### Mode « tendances » (discovery), le plus proche de notre veille

`references/discovery.md`, `CONCEPTS.md`, `scripts/lib/rerank.py`, `scripts/lib/topic_shape.py` :

1. **Jambe 1, nomination** (`--discover [domaine] --nominate-only`) : balayage des listes « hot » (r/all, première page HN, Digg) ; sans domaine, aucun filtre de mot-clé. Écrit `discover-nominations.json` (jusqu'à 15 nominations, `JUDGE_POOL_LIMIT`).
2. **Jugement par l'hôte, sans appel moteur** : pour chaque nomination, un nom cherchable de 2 à 6 mots, `junk` (demande d'aide, question de débutant, état d'âme, promo) et `worthiness` de 0 à 100 (« ferait-il un segment de podcast ou un article X ? »).
3. **Jambe 2, recherche** (`--judgments`) : une recherche complète par sujet retenu (budget `LAST30DAYS_ENRICH_BUDGET_SECONDS`, 450 s par défaut), puis seuil de confiance.
4. **Angles par l'hôte** : deux accroches d'une phrase, 200 caractères au plus, ancrées dans les preuves (`podcast`, `x_article`).
5. **Jambe 3, finalisation** (`--finalize --angles`) : rendu, sauvegarde, inscription dans la **file de sujets** (SQLite) avec « déjà vu N fois » et statut **covered** (« j'ai déjà publié là-dessus »), qui survit aux renommages du sujet.

Fichiers de passage liés à un `bundle_id` et périmés après une heure ; après deux échecs d'une jambe, repli sur le mode en un coup (heuristiques sans IA, sans angles).

### Les sources : interrogation, clés, coût, ce qui marche sans clé

Coûts : uniquement ceux écrits dans le dépôt ou sur la page officielle du fournisseur, datés.

| Source | Interrogation (fichier) | Clé ou outil | Coût | Sans clé, testé le 2 déc. 2026 |
|---|---|---|---|---|
| Reddit | Chaîne sans clé (`lib/reddit_keyless.py`, `lib/reddit_public.py`) : recherche du site, plancher web (Brave HTML, DuckDuckGo, Startpage, SearXNG optionnel ; `lib/web_search_keyless.py`), hydratation des scores et commentaires par l'archive Arctic Shift (`lib/reddit_arctic.py`) et les fragments shreddit (`lib/reddit_shreddit.py`). Les `.json` anonymes renvoient 403 « depuis about 2026-05-28 » (`lib/reddit_public.py`). Session connectée optionnelle (`lib/reddit_session.py`). ScrapeCreators en appoint sous 5 résultats | Aucune | Gratuit | Recherche : 0 fil (« HTTP 403: Blocked », rungs DuckDuckGo « throttled », Startpage « blocked »). **Hydratation d'une URL fournie par l'hôte (`--reddit-threads`) : fonctionne** (664 votes, 102 commentaires, meilleurs commentaires avec leurs votes, 6,2 s) |
| X | Une seule source, chaîne de secours (`lib/bird_x.py` avec cookies `AUTH_TOKEN`/`CT0` et le client GraphQL embarqué sous Node ; `lib/xai_x.py` ; `lib/xquik.py` ; `lib/x_api.py` bearer officiel, opt-in ; `lib/grok_x.py`, opt-in ; `lib/xurl_x.py`). Ou enveloppe `--x-posts` remplie par l'hôte (`lib/x_envelope.py`) | Cookies de session ou clé | Cookies : « free » ; X API : « credits come from your X developer project » ; xAI, Xquik : « key-based » (`README.md`). Aucun prix chiffré dans le dépôt | Omis : « Optional source omitted: X/Twitter was not enabled » |
| YouTube | `yt-dlp` pour recherche, transcriptions (langues `en,es,pt` par défaut, `LAST30DAYS_YT_SUB_LANGS`) et commentaires (`lib/youtube_yt.py`) ; ScrapeCreators en appoint sous 3 vidéos | `yt-dlp` | Gratuit | `yt-dlp` absent au départ. Installé dans un venv jetable : « Sign in to confirm you're not a bot », 0 vidéo |
| TikTok, Instagram | ScrapeCreators (`lib/tiktok.py`, `lib/instagram.py`) ; sinon découverte d'URL par les moteurs web puis `yt-dlp` déconnecté (`lib/shortform_oss.py`), vues minimum 1 000 | Clé SC, ou `yt-dlp` + moteur web | Voir ScrapeCreators | 0 URL (« OSS discovery via none ») |
| Hacker News | API Algolia, commentaires des 5 meilleures stories (`lib/hackernews.py`) | Aucune | Gratuit | **Fonctionne** : 12 stories, 880 points, 326 commentaires sur « LinkedIn algorithm » |
| Polymarket | API Gamma (`lib/polymarket.py`) | Aucune | Gratuit | Disponible, non planifié sur ces sujets |
| GitHub | API de recherche d'issues et PR (`lib/github.py`) | `GITHUB_TOKEN` optionnel | Gratuit | « 422 unprocessable » sur la requête anonyme, 0 résultat |
| Web | Brave, Exa, Serper, Parallel, ou plancher sans clé ; coupé si l'hôte a sa propre recherche (`LAST30DAYS_NATIVE_SEARCH=1`) (`lib/grounding.py`) | Optionnelle | Dépôt : « Brave Search key, 2,000 free queries/month » (`README.md`). Page officielle brave.com/search/api, 2 déc. 2026 : « $5 per 1,000 requests », « Includes $5 in free credits every month » : le chiffre du dépôt est périmé | 5 pages non datées au 1er essai, 0 au 2e |
| **LinkedIn** | ScrapeCreators `/v1/linkedin/search/posts`, « Google-indexed LinkedIn content » (`lib/linkedin.py`) ; fenêtres imposées `last-day`, `last-week`, `last-month`, `last-year` ; 404 = zéro résultat ; aucun paramètre de langue ou de pays. Profil et posts d'une personne : Deepline ou ScrapeCreators (`lib/person_linkedin.py`) | Clé SC + `INCLUDE_SOURCES=linkedin` (« power-user opt-in, not offered during first-run onboarding », `CONFIGURATION.md`) ; Deepline : « about $0.07 per person run at most » (`CONFIGURATION.md`) | Payant au-delà du quota gratuit | **Indisponible sans clé** |
| Threads, Pinterest, Telegram, Meta Ads | ScrapeCreators, opt-in | Clé SC | Voir ScrapeCreators | Indisponibles |
| Bluesky | AT Protocol (`lib/bluesky.py`) | Mot de passe d'application | Gratuit | Non configuré |
| Digg, arXiv, Techmeme, Yahoo Finance, Trustpilot | CLIs « Printing Press » installées par `npx` à l'installation | CLI | Gratuit selon le dépôt | Absents |
| dev.to, V2EX, Juejin, DripStack, StockTwits | API publiques, opt-in ou filtrées par sujet | Aucune | Gratuit | Non testés |
| Emplois, brevets | Pages carrières publiques, USPTO | Aucune | Gratuit | Emplois : « HTTP 403: Forbidden » |
| Perplexity, Amazon (Bright Data) | Opt-in | Clé | Payant | Non testés |

**ScrapeCreators**, la clé payante centrale : le dépôt annonce « 10,000 free calls, then PAYG » (`SKILL.md`, `README.md`, `CONFIGURATION.md`), réservés à l'inscription par GitHub (« more than the web signup », `references/setup-wizard.md`), mais `lib/tiktok.py` et `lib/instagram.py` disent « 100 free API calls, then PAYG ». Page officielle scrapecreators.com, consultée le 2 décembre 2026 : « Start with 100 free credits. Claim up to 1,200 more. » ; Freelance 47 $ pour 25 000 crédits (« $1.88 / 1k requests ») ; Business 497 $ pour 500 000 crédits ; « 1 credit === 1 request (for most endpoints) ». L'offre de 10 000 appels par GitHub n'y figure pas **[à vérifier]**.

**Mode hébergé** (`lib/hosted.py`) : avec `LAST30DAYS_API_KEY` et `LAST30DAYS_API_BASE`, la recherche part sur un service distant facturé en crédits (HTTP 402 avec solde). Aucune adresse par défaut dans le code.

### Le classement par intérêt et engagement (formules exactes)

**1. Fenêtre de dates.** `dates.get_date_range(days, as_of_date)` (`lib/dates.py`) : 30 jours par défaut, `--days=N` (alias `--lookback-days`), `--as-of=AAAA-MM-JJ`. `normalize.filter_by_date_range` (`lib/normalize.py`) retire tout élément daté hors fenêtre (sauf un fil Reddit dont le commentaire trouvé est dans la fenêtre) ; **un élément sans date passe** et n'est jamais compté hors fenêtre (`schema.candidate_out_of_window`, `lib/schema.py`).

**2. Signaux par élément, dans chaque flux** (`signals.annotate_stream`, `lib/signals.py`) :

```
fraîcheur brute   = recency_score = 100 × (1 − âge_en_jours / jours_fenêtre), 0 si date absente   (lib/dates.py)
fraîcheur          strict_recent : brute ; evergreen_ok : 0.6 × brute + 40 ; balanced_recent : 0.8 × brute + 10
pertinence        = token_overlap_relevance(ranking_query, titre + corps + extrait + hashtags)       (lib/relevance.py)
                  = 0.55 × couverture^1.35 + 0.25 × couverture_des_mots_informatifs + 0.20 × précision
                    + bonus d'expression exacte (0.12 si plusieurs mots, 0.16 si un seul), plafonné à 1
                    ; plafonné à 0.09 si seuls des mots génériques (« best », « review », « tips »…) correspondent
engagement brut   = moyenne pondérée de log1p(compteurs), par source :
                    X, Threads : likes 0.55, reposts 0.25, réponses 0.15, citations 0.05
                    Reddit : 0.50 score + 0.35 commentaires + 0.05 × (ratio × 10) + 0.10 meilleur commentaire
                    YouTube : 0.45 vues + 0.32 likes + 0.13 commentaires + 0.10 meilleur commentaire
                    TikTok, Instagram : 0.45 vues + 0.27 likes + 0.18 commentaires + 0.10 meilleur commentaire
                    LinkedIn : likes 0.55, commentaires 0.30, partages 0.15 ; HN : points 0.55, commentaires 0.45
                    Bluesky : 0.40 / 0.30 / 0.20 / 0.10 ; Polymarket : volume 0.60, liquidité 0.40
engagement 0-100  = 100 × brut / référence_log de la source (Reddit 7.6 ≈ log1p(2000), X 9.2 ≈ log1p(10000),
                    HN 6.2, LinkedIn 7.6) ; vidéo : linéaire entre un plancher 2.1 et 11.5
                    (commentaire du code : un fil Reddit de 250 votes ≈ 50, un post X de 3 likes ≈ 8)
score local       = 0.65 × pertinence + 0.25 × fraîcheur/100 + 0.10 × engagement/100   (tri à l'intérieur du flux)
```

`SOURCE_QUALITY` (`lib/signals.py`) : YouTube 0,85, HN 0,8, X 0,68, Reddit 0,6, TikTok et Instagram 0,58, Polymarket 0,5, toute source absente de la table (dont le web et LinkedIn) 0,6.

**3. Élagage** (`signals.prune_low_relevance`) : pertinence minimale 0,15, relevée à 0,225 pour un post social sans aucun engagement ; TikTok et Instagram sous 1 000 vues retirés ; exemptés : vidéo YouTube avec transcription, posts des comptes ciblés (« first-party »), marchés Polymarket reconnus. Si tout échoue, tout est gardé (`filtered or rel_filtered or items`).

**4. Dédoublonnage** (`dedupe.dedupe_items`, `lib/dedupe.py`) : d'abord par URL normalisée (`fusion._normalize_url` : sans `www.`, `old.`, `m.`, sans `utm_*`, sans barre finale, paramètres triés ; identifiant de fil pour Reddit ; URL de discussion pour HN) en fusionnant les enrichissements (commentaires, transcriptions) ; puis quasi-doublons : similarité = max(Jaccard des trigrammes de caractères, Jaccard des mots), seuil 0,7.

**5. Fusion entre flux** (`fusion.weighted_rrf`, `lib/fusion.py`) : un même élément vu dans plusieurs flux devient un seul candidat (clé = URL normalisée) ; score RRF = Σ `poids_sous_requête × poids_source / (60 + rang)` sur les flux distincts ; pertinence, fraîcheur et qualité = maximum des copies. Puis plafond de 3 éléments par auteur (8 pour le sujet lui-même, `_apply_per_author_cap`), au moins 2 places par source dont le meilleur élément dépasse 0,25 de pertinence, et 2 à 4 places réservées aux fils Reddit les plus commentés qui nomment bien le sujet (`_diversify_pool`, `_reddit_engagement_reservation`).

**6. Reclassement** (`rerank.rerank_candidates`, `lib/rerank.py`) : si un fournisseur d'IA est disponible (clé Gemini, OpenAI, xAI ou OpenRouter, **y compris héritée du shell** en mode `auto`), le moteur lui envoie sujet et extraits et reçoit une pertinence de 0 à 100, plafonnée à 30 si le candidat ne nomme pas l'entité. Sinon, repli local :

```
rerank   = 70 × pertinence + 10 × qualité_source (+5 si post d'un compte ciblé, −25 si l'entité n'apparaît nulle part)
final    = 0.60 × rerank + 0.20 × RRF_normalisé (rrf / 0.08 × 100, plafonné à 100) + 0.10 × fraîcheur
           + 0.05 × qualité_source × 100 + 0.15 × engagement_0-100 + bonus Digg (jusqu'à 8)
           × 0.3 si l'IA a noté sous 20 ; −20 si « entity-miss » ; × 0.35 si tout est hors fenêtre
planchers : post d'un compte ciblé 25 ; réponse du sujet à un autre compte 35 ;
            post X très engagé et dans le sujet : jusqu'à 40 selon son percentile au-dessus de la médiane
```

L'« entité » est le premier mot du sujet débarrassé de ses modificateurs d'intention (`_primary_entity`, `CONCEPTS.md` « Entity grounding »). Tri final : dans la fenêtre d'abord, puis score final, engagement, meilleur rang natif.

**7. Histoires** (`cluster.cluster_candidates`, `lib/cluster.py`) : seulement pour les intentions actualité, opinion, comparaison et prédiction ; regroupement glouton autour du meilleur candidat (similarité 0,48, 0,42 en actualité), fusion des petits groupes partageant 2 entités, 3 représentants choisis par MMR (λ = 0,75), score du groupe = meilleur score dans la fenêtre, incertitude « single-source » ou « thin-evidence » (sous 55). `lib/cluster_diversity.py` évite que les premières places soient toutes la même histoire.

**8. Score « drôle »** (`rerank.score_fun`) : une IA note humour et partageabilité ; sans IA, `30 × brièveté + 40 × force du meilleur commentaire + 10` si un marqueur anglais (« lol », « bruh »…) est présent. Alimente les « Best Takes ».

**9. Tendances** (`lib/rerank.py`) :

```
vélocité d'un élément = somme des compteurs natifs (bruts, pas en log) × 1/√(âge+1) × 1.5 si moins de 7 jours
vélocité d'un sujet   = Σ vélocités × (1 + 0.15 × (nb_sources − 1))
seuil de confiance    = engagement ≥ 25 ET (≥ 2 sources OU ≥ 200 sur une seule source) ;
                        sujet « junk » : pas de dérogation mono-source, sources comptées sur la liste initiale
note mélangée         = vélocité × (0.5 + worthiness/100)   (worthiness absente = 50, multiplicateur 1)
```

Aucun sujet au-dessus du seuil : sortie « Nothing solid this window », avec le signal faible le plus proche, jamais une liste de bruit (`docs/solutions/design-patterns/ranked-output-confidence-floor-honest-empty-state.md`).

### Format de sortie

- **Rapport compact** (`--emit=compact`) : badge `🌐 last30days · sujet · fenêtre · version`, preuves classées entre balises `<!-- EVIDENCE FOR SYNTHESIS -->` (à transformer, jamais à recopier), `## Stats`, `## Top Community Comments`, `## Partial Coverage`, `## Source Coverage`, pied de page en arbre d'emojis à relayer tel quel, puis une liste de contrôle de mise en forme (`lib/report_checklist.py`).
- **Synthèse imposée à l'hôte** (`SKILL.md`, `references/synthesis.md`) : « What I learned: », paragraphes ouverts par un titre en gras, « KEY PATTERNS », 6 citations au plus sur leur propre ligne, 3 cotes Polymarket au plus, liens en ligne, **pas de tiret cadratin ni demi-cadratin (LAW 3)**, pas d'intertitres, pas de liste de sources finale, chiffres d'engagement cités seulement quand leur taille est l'information, invitation finale avec 2 à 3 suites tirées des résultats.
- **Registres** (`lib/registers.py`, `references/synthesis.md`) : `default`, `exec` (5 constats décisionnels), `dev`, `creator` (meilleures répliques d'abord, TikTok 1,6, Instagram 1,5, YouTube 1,4, X 1,2 ; **finit par 3 angles de contenu ancrés dans les preuves**), `eli5`.
- **JSON pour agents** (`docs/reference/json-export.md`) : profil `agent` versionné (`schema_version` 1.4 : `source_status`, `clusters`, `results`, `freshness_verdicts`, `usage`) ; export « discovery » versionné 1.1 avec `why_spiking`, `momentum`, `velocity_score`, `top_comment`, `podcast_angle`, `x_article_angle`, `previously_surfaced_count`, `covered`.
- **Fichiers** : brut `<slug>-raw.md` dans `~/Documents/Last30Days` par défaut, bibliothèque consultable (SQLite FTS5), flux Atom, export HTML, publication sur ht-ml.app seulement sur demande explicite.

### Erreurs, limites, source bloquée

- **États par source** (`docs/reference/json-export.md`, `SKILL.md`) : `ok`, `no-results`, `partial`, `rate-limited`, `auth-failed`, `unreachable`, `timeout`, `schema-drift`, `skipped-unconfigured`, `error`. Règle : un échec ne prouve pas l'absence de discussion, on ne dit jamais « rien sur Reddit » dans ce cas.
- **`doctor`** (`lib/doctor.py`) : audit en 4 états (WORKING, TURNED ON - UNVERIFIED, NOT WORKING, COULD BE ON), `--postmortem` sur le dernier lancement, `--probe` borné (10 s par source).
- **Santé des chemins Reddit** (`lib/reddit_health.py`, `lib/web_search_keyless.py`) : un 403 met le chemin de côté 6 h, un 429 pour le reste du lancement ; attentes `Retry-After` plafonnées à 60 s (`CHANGELOG.md`).
- **Budgets** : 300 s pour une recherche normale, 600 s pour la jambe 2 des tendances, fichiers de passage valables une heure, repli après deux échecs.
- **Contenu non fiable** : tout texte récupéré est une donnée, entouré de balises `<untrusted_content>` dans les prompts (`lib/rerank.py`) ; les titres ne peuvent plus imiter les balises du moteur (issue #1053).

### Tests (lancés)

Copie du dépôt dans un dossier jetable, venv dans le scratchpad (pytest 9, pytest-xdist, pyyaml, pytest-cov), `HOME` isolé, aucune clé, Python 3.13.18, `pytest -n 8` :

- **13 646 réussis, 2 échecs, 42 ignorés, en 139,6 s.**
- Les 2 échecs tiennent à l'environnement **[interprétation]** : `tests/test_setup_wizard.py::TestWriteApiKey::test_unwritable_target_returns_false` (le test suppose qu'un dossier en `chmod 0o500` est non inscriptible, faux sous root) et `tests/test_pr03_cookies_cdp_consent_security.py::TestHigh083BoxChromeLoginProfileDir::test_exec_rejects_symlink_fallback_home_cache_dir` (la machine a un `box-chrome`, ce qui la classe en hôte « Extras »).
- Avec les variables de proxy présentes, 1 échec et 1 erreur de plus dans `tests/test_pr17_web_search_resolve_parallel_mcp.py` : le test tente le réseau.
- Non lancés : tests Rust (`rust/crates/last30days-core/tests/parity_tests.rs`) et Go (`mcp/`).
- Banc d'éval hors ligne (`tests/eval/`, `docs/reference/eval.md`) : 10 jeux de réponses HTTP rejoués (9 enregistrés, `digg-confirmation` écrit à la main), métriques déterministes (URL citées présentes dans les entrées, respect de la fenêtre, cohérence des histoires, couverture, déterminisme), planchers dans `tests/eval/baseline.json`.

### Exécution réelle sans aucune clé (2 décembre 2026, depuis un serveur)

Commande : `last30days.py "<sujet>" --emit=compact --auto-resolve` avec `HOME` vide, sans recherche web de l'hôte, donc planificateur déterministe. Le serveur sort par une IP de centre de données : un poste personnel peut obtenir mieux **[à vérifier]** (le dépôt le dit lui-même pour les serveurs GitHub, `scripts/reddit_canary.py`).

| Essai | Durée | Ce qui revient | Ce qui échoue |
|---|---|---|---|
| « LinkedIn algorithm » | 3,3 s | HN 12 stories, web 5 pages (non datées, « date:low ») ; 8 histoires classées. Les deux premières (une start-up qui utilise le profil LinkedIn d'un candidat, de fausses offres d'emploi) parlent de LinkedIn, pas de l'algorithme ; les pages « algorithme » sont des guides web sans date | Reddit 403 « Blocked » ; GitHub 422 ; Emplois 403 ; X omis ; YouTube absent |
| Même sujet, `yt-dlp` installé dans le venv | 19,1 s | HN 12 | YouTube « Sign in to confirm you're not a bot » (le moteur conseille pourtant « update yt-dlp ») ; TikTok et Instagram 0 URL ; web 0 (moteurs sans clé bridés) |
| « marketing B2B » (ordre français) | 1,0 s | HN 8 stories toutes hors sujet (marketing en général), web 5 dont un guide Coursera | DuckDuckGo « throttled », Startpage « blocked » |
| « B2B marketing » | 5,3 s | Web 5 guides intemporels | HN : 17 trouvées, 0 gardée |
| Tendances, domaine « marketing » (jambe 1) | 1,0 s | « Nothing solid this window », Reddit dégradé | |
| Tendances globales (jambe 1) | 0,9 s | 15 nominations, **toutes issues de HN**, aucune sur le marketing | Reddit dégradé |
| `--reddit-threads` avec une URL de fil trouvée ailleurs | 6,2 s | 1 fil hydraté : 664 votes, 102 commentaires, 3 meilleurs commentaires avec auteur et votes | |

Au premier lancement, le moteur a téléchargé et installé tout seul un binaire Rust de 2,6 Mo dans `~/.local/share/last30days/bin/` (`lib/rust_accel.py`, empreinte SHA-256 vérifiée contre un fichier de la même publication GitHub ; `LAST30DAYS_ENGINE=python` l'évite).

Mesure complémentaire du score de pertinence (`lib/relevance.py`, script jetable) : la requête « algorithme de LinkedIn pour les créateurs » contre un texte hors sujet qui ne partage que « de », « les », « pour » obtient **0,42** (seuil d'élagage : 0,15) ; la même requête sans mots-outils obtient 0,0. « createurs » sans accent ne correspond pas à « créateurs » (0,54 au lieu d'un score proche de l'anglais, 0,89).

### Ce que révèle le CHANGELOG

- **Les plateformes ferment** : Reddit anonyme en 403 « depuis about 2026-05-28 » (`lib/reddit_public.py`), d'où toute la chaîne de repli (moteurs web, Arctic Shift, shreddit), puis 403 sur les fragments shreddit depuis les centres de données, puis des fils réduits à 1 point avant correction (`CHANGELOG.md`, versions 3.2x à 4.2). YouTube impose une vérification anti-robot (`player_client=android`, issue #1052). L'API publique de Bluesky est bloquée par son CDN (`lib/bluesky.py`, « verified 2026-05-04 »).
- **Échec n'est pas absence** : un 429 ou un 403 Reddit était affiché comme « no-results » ; la distinction a été réparée (`CHANGELOG.md`, notes sur `source_status`).
- **Hors sujet classé haut** : vidéo sans rapport classée 2e (« Hermes Agent Use Cases », 2026-04-19), d'où la pénalité d'entité −25 puis −20 ; ancrage sur le premier mot plutôt que l'expression entière (`docs/solutions/logic-errors/entity-grounding-full-phrase-false-demotion.md`).
- **Hors fenêtre classé premier** : une vidéo de neuf mois classée n°1, d'où le multiplicateur 0,35 (`lib/rerank.py`).
- **Tendance de bruit** : « cinq tweets à 1 like » présentés comme tendance (2026-07-12), d'où le seuil de confiance.
- **Injection** : des titres récupérés imitaient les balises du moteur (#1053).
- **Fuite discrète vers une IA** : des clés héritées du shell activaient le reclassement distant et l'envoi d'extraits (#1566, #1568) ; `LAST30DAYS_REASONING_PROVIDER=local` force le local.
- **LinkedIn** : la source interrogeait toujours « last-month », s'arrêtait à 10 posts, prenait le 404 « No posts found » pour une panne (#1086) ; jamais choisie pour les intentions « how_to » (#1543).
- **Coûts** : transcriptions YouTube payantes rachetées trop souvent, appels ScrapeCreators de rattrapage Reddit plafonnés (`CHANGELOG.md` 3.3x).
- **Tâche de fond** : un enregistrement lancé en arrière-plan faisait halluciner de faux messages de l'utilisateur au modèle (« Critical », `CHANGELOG.md` v2).

### Issues GitHub (page publique lue le 2 décembre 2026)

7 ouvertes : #1787 (session Reddit refusée sous Windows), #1690, #1688 (Juejin « ok » malgré une page en échec), **#1351 (installation dans ChatGPT Work refusée : « skill did not pass the safety scan », aucune réponse du mainteneur)**, #1305, #989 (posts et carrousels Instagram demandés), #861. Fermées sur LinkedIn : #1086, #1543, #1053, #942 (la doc promettait ScrapeCreators pour X sans backend).

## Ce qui est excellent

1. **L'IA hôte planifie et juge, le moteur mesure** (`SKILL.md` LAW 7 et LAW 11, `references/research-runbook.md`, `references/discovery.md`). Aucune clé d'IA n'est nécessaire : l'hôte écrit le plan JSON, juge les sujets, écrit les angles. Séparation exacte de notre règle « script pour ce qui se mesure, jugement à part ».
2. **Formule de classement explicite, commentée et calibrée** (`lib/signals.py`, `lib/rerank.py`) : engagement en log par source avec une référence propre à chaque plateforme, donc comparable entre Reddit, X et YouTube ; chaque constante porte l'incident qui l'a motivée.
3. **Seuil de confiance et « rien de solide »** (`lib/rerank.py`, `CONCEPTS.md`) : une semaine creuse donne une réponse honnête, pas une liste de bruit. Indispensable pour un lot hebdomadaire.
4. **File de sujets avec « déjà vu » et « déjà publié »** (`CONCEPTS.md` « Topic queue », « Covered » ; `references/library-queue.md`) : le marquage survit aux changements de nom du sujet. Exactement le besoin « ne pas reproposer un sujet déjà traité ».
5. **Angles de contenu ancrés dans les preuves** : discovery (2 accroches de 200 caractères, `references/discovery.md`) et registre `creator` (3 angles, `references/synthesis.md`), avec l'interdit « do not invent trend claims from raw reach alone ».
6. **Enveloppes fournies par l'hôte** (`--reddit-threads`, `--x-posts`, `--shortform-urls` ; `CONCEPTS.md` « Host-fetched lane ») : l'hôte trouve les URL avec sa propre recherche, le moteur ne fait confiance qu'à l'identifiant et reconstruit les liens. C'est **le chemin gratuit qui marche** depuis un serveur (testé : un fil Reddit hydraté avec ses votes et commentaires).
7. **Honnêteté des sources** : 10 états par source, « un échec n'est pas une absence », `doctor` en 4 états, rapport de couverture partielle (`docs/reference/json-export.md`, `SKILL.md`).
8. **Pré-vol des requêtes piégées** (Step 0.45) et **désambiguïsation** de chaque sous-requête par une entité nommée (Step 0.75).
9. **Recommandations jugées, pas comptées** (`references/recommendations.md`) : poids 5 au témoignage de praticien, 4 au transfuge d'expert et au chiffre mesurable, 0 à la promo ; « mener par le delta des 30 jours ».
10. **Citations** : liens recopiés des preuves, jamais reconstruits ; 6 citations au plus ; « pitch vs pulse » qui confronte le discours officiel d'une marque à ce que dit la communauté, et se tait si c'est hors sujet (`references/synthesis.md`).
11. **Ingénierie de preuve** : 13 646 tests, éval hors ligne par rejeu d'enregistrements avec métriques déterministes, canari Reddit quotidien qui distingue blocage et casse du parseur (`scripts/reddit_canary.py`), post-mortems datés dans `docs/solutions/`.
12. **Consentement par étape** : cookies de navigateur, session Reddit (avec l'avertissement « may breach Reddit's terms »), inscription ScrapeCreators ; un refus n'est jamais un oui (`references/setup-wizard.md`, `CONFIGURATION.md`).

## Fragile

1. **Sans clé et depuis un serveur, la veille se réduit à Hacker News** (essais ci-dessus) : Reddit, YouTube, TikTok, Instagram et le web sans clé sont bloqués ou bridés. Or une tâche planifiée tourne sur un serveur.
2. **Pertinence lexicale anglaise** (`lib/relevance.py`) : mots vides anglais, hébreux et chinois seulement ; pas de français, pas de normalisation des accents. Mesuré : 0,42 pour un texte hors sujet qui partage « de les pour ». Les mots génériques (`LOW_SIGNAL_QUERY_TOKENS`) sont anglais.
3. **Ancrage sur le premier mot** (`rerank._primary_entity`) : pour « LinkedIn algorithm » ou « marketing B2B », tout ce qui dit « LinkedIn » ou « marketing » passe. Résultat observé : histoires LinkedIn hors sujet en tête.
4. **Pages sans date jamais pénalisées comme hors fenêtre** (`lib/schema.py`, `lib/normalize.py`) : des guides intemporels remontent dans une veille « 30 jours ».
5. **Repli « tout garder »** de l'élagage (`signals.prune_low_relevance`) : un flux entièrement hors sujet survit.
6. **Heuristiques anglaises** : forme « junk » (`lib/topic_shape.py`), score « drôle » (`rerank._apply_single_fun_fallback`, « lol », « bruh »…), transcriptions `en,es,pt` (`lib/youtube_yt.py`), en-tête `Accept-Language: en-US` (`lib/http.py`).
7. **« Junk » contre « idées de posts »** (`lib/topic_shape.py`) : « hot take », « unpopular opinion », « am I the only one », « change my mind » sont classés junk. Pour un agent de posts, ces débats sont souvent la meilleure matière.
8. **Docs désynchronisées** : `docs/how-search-works.md` décrit encore Reddit via l'API OpenAI ; quota ScrapeCreators 10 000 contre 100 (`SKILL.md` contre `lib/tiktok.py`) ; quota Brave périmé ; commentaire de `lib/signals.py` « Grounding is 1.0 baseline » alors que le web reçoit 0,6 par défaut.
9. **Message de réparation trompeur** : « update yt-dlp » face à un blocage anti-robot (essai 2).
10. **Complexité** : 6 428 lignes pour `last30days.py`, 9 765 pour `pipeline.py`, un `SKILL.md` de 11 « LAWS » et 18 références avec routage conditionnel ; 107 versions en 11 mois. Coût de maintenance et risque de dérive si on copie.
11. **Effets de bord non demandés** : téléchargement d'un binaire Rust au premier lancement (`lib/rust_accel.py`), hook `Stop` qui écrit après chaque tour dans Claude Code (`.claude-plugin/hooks.json`), écritures dans `~/.config/last30days/`.
12. **Multi-IA** : installation refusée par l'analyse de sécurité de ChatGPT Work (#1351, ouverte) ; limite de 200 fichiers pour claude.ai affirmée par `scripts/build-skill.sh` **[à vérifier]**.

## À écarter / prudence

- **Cookies de session** pour X (`lib/bird_x.py`, client GraphQL interne) et Reddit (`lib/reddit_session.py`) : le compte de l'utilisateur sert à une automatisation ; le dépôt lui-même avertit pour Reddit. Conditions d'utilisation de X **[à vérifier]**. Jamais par défaut, jamais dans une tâche planifiée (le dépôt l'interdit aussi pour Reddit).
- **Reclassement distant implicite** : une clé d'IA présente dans l'environnement envoie sujet et extraits à un tiers (#1568). Chez nous : local forcé, ou l'IA hôte seulement.
- **Mode hébergé et proxy payant** (`lib/hosted.py`) : service distant à crédits, hors de notre principe « gratuit par défaut ».
- **Publication HTML publique** (ht-ml.app) et **binaire téléchargé** : à ne pas reprendre.
- **Sources hors marketing** : Polymarket, brevets, emplois, StockTwits, Yahoo Finance, arXiv, V2EX, Juejin, DripStack, Amazon. Hors sujet pour un agent de posts.
- **Promotion** : onboarding ScrapeCreators à chaque premier lancement, offre « 10 000 appels » non vérifiable sur la page officielle.
- **Pseudonymes et citations de particuliers** : le rapport affiche auteurs et votes des commentaires (essai 7) ; à ne pas reprendre tels quels dans un post publié.
- **Chiffres non sourcés dans les docs de lancement** (`docs/v2.1-launch-copy.md`, `docs/v2.5-launch-tweets.md`) : non utilisés.

## Ce que ça apporte à l'agent social

### Verdicts par fonction

| Fonction | Source | Verdict | Raison, ce que nous ajoutons |
|---|---|---|---|
| L'IA hôte planifie (sous-requêtes, `search_query` + `ranking_query`, poids) | `references/research-runbook.md` Step 0.75 | ✅ reprendre | Aucune clé d'IA, l'hôte connaît le contexte. Ajouter un plan type « veille marketing FR » |
| Pré-vol des requêtes piégées | Step 0.45 | ⬆ améliorer | Ajouter les pièges français : mots-outils, sigles (« IA », « CM »), anglicismes, homonymes de marques |
| Fenêtre `--days` / `--as-of` | `lib/dates.py` | ✅ reprendre | Notre lot est hebdomadaire : fenêtre 7 jours, 30 en contexte |
| Engagement en log par source, références calibrées | `lib/signals.py` | ✅ reprendre | Formule claire, testée. Ajouter des références pour LinkedIn FR et X FR, datées, à calibrer sur nos données **[à vérifier]** |
| Score final pertinence, RRF, fraîcheur, engagement | `lib/rerank.py` `_final_score` | ⬆ améliorer | Pénaliser les pages sans date en mode veille ; poids à revoir pour « potentiel de post » |
| Pertinence lexicale | `lib/relevance.py` | ⬆ améliorer | Mots vides français, normalisation des accents, mots génériques français ; test chiffré comme ci-dessus |
| Ancrage sur le premier mot | `lib/rerank.py` | ⬆ améliorer | Pour les sujets génériques, ancrer sur l'expression ou laisser l'hôte juger |
| Dédoublonnage URL puis quasi-doublons | `lib/dedupe.py`, `lib/fusion.py` | ✅ reprendre | Indispensable entre semaines aussi (même article relayé) |
| Plafond par auteur, diversité par source | `lib/fusion.py` | ✅ reprendre | Évite un lot dominé par un seul créateur |
| Regroupement en histoires, incertitude mono-source | `lib/cluster.py` | ✅ reprendre | Un post par histoire, pas par lien |
| Tendances en 3 jambes avec jugement par l'hôte | `references/discovery.md` | ⬆ améliorer | Remplacer « podcast » et « article X » par « post LinkedIn » et « post X » ; worthiness = « ferait un bon post pour cette personne, dans ses piliers » |
| Seuil de confiance et « rien de solide » | `lib/rerank.py` | ✅ reprendre | Mieux vaut 2 posts solides que 5 creux ; seuils à recalibrer pour des sources FR plus petites **[à vérifier]** |
| Classement « junk » | `lib/topic_shape.py` | ⬆ améliorer | Garder « opinion impopulaire » et débats comme matière de post ; versions françaises des motifs |
| File de sujets « déjà vu » et « covered » | `CONCEPTS.md`, `references/library-queue.md` | ✅ reprendre | Base du lot hebdomadaire ; le statut passe à « publié » quand Buffer programme |
| Angles de contenu ancrés | `references/discovery.md`, registre `creator` | ⬆ améliorer | Devient le cœur : idées de posts avec accroche, preuve citée, pilier, format ; puis voix (tone-of-voice) et humaniseur |
| Enveloppes fournies par l'hôte (`--reddit-threads`, `--x-posts`) | `CONCEPTS.md`, `lib/reddit_envelope.py`, `lib/x_envelope.py` | ✅ reprendre | Chemin gratuit qui marche ; à étendre à une enveloppe « posts LinkedIn collés par l'utilisateur » |
| États par source, « échec n'est pas absence » | `docs/reference/json-export.md` | ✅ reprendre | Le lot dit ce qui n'a pas été couvert cette semaine |
| `doctor` 4 états | `lib/doctor.py` | ⬆ améliorer | Version courte : une ligne par source, sans installation |
| Contenu non fiable balisé | `lib/rerank.py`, `SKILL.md` | ✅ reprendre | Un post récupéré ne donne jamais d'instruction |
| Recommandations jugées (poids 5 à 0) | `references/recommendations.md` | ✅ reprendre | Pour choisir quelles preuves citer dans un post |
| Pitch vs pulse | `references/synthesis.md` | ⬆ améliorer | Utile pour un post sur une marque ou un outil, seulement si la preuve le porte |
| Format du rapport (LAWS 1 à 11, badge, pied de page) | `SKILL.md` | ✖ écarter | Notre sortie est un lot d'idées et de brouillons, pas un rapport ; on garde seulement « pas de tiret cadratin » et « citer en ligne » |
| JSON versionné pour agents | `docs/reference/json-export.md` | ⬆ améliorer | Notre format de lot normé et comparable d'une semaine à l'autre |
| Éval hors ligne par rejeu | `tests/eval/`, `docs/reference/eval.md` | ✅ reprendre | Pour notre éval à l'aveugle reproductible |
| Moteur entier (121 000 lignes) | `skills/last30days/scripts/` | ✖ écarter comme dépendance | Trop gros, change chaque semaine, écrit hors du dossier, télécharge un binaire. S'en inspirer et réécrire petit, sans dépendance |
| Chaîne Reddit sans clé (moteurs web, Arctic Shift, shreddit) | `lib/reddit_keyless.py` | ⬆ améliorer | Bloquée depuis un serveur ; garder seulement l'hydratation d'URL trouvées par l'hôte |
| Hacker News | `lib/hackernews.py` | ✅ reprendre, en option | Seule source sans clé qui marche partout ; peu de marketing francophone |
| YouTube par `yt-dlp` | `lib/youtube_yt.py` | ⬆ améliorer | Bloqué depuis un serveur ; utile en local, avec `fr` en premier |
| X par cookies (Bird) | `lib/bird_x.py` | ✖ écarter | Session personnelle automatisée **[à vérifier]** ; préférer posts collés, connecteur de l'hôte ou API officielle avec coût vérifié |
| LinkedIn par ScrapeCreators | `lib/linkedin.py` | ⬆ en option payante | Seule voie LinkedIn du dépôt ; pas de langue, index Google. Option avec coût vérifié à la page officielle |
| TikTok, Instagram | `lib/tiktok.py`, `lib/instagram.py`, `lib/shortform_oss.py` | Plus tard | v2 de l'agent ; ScrapeCreators en option |
| Polymarket, GitHub, brevets, emplois, finance, arXiv, sources chinoises | divers | ✖ écarter | Hors usage marketing |
| Reclassement par IA tierce | `lib/rerank.py`, `lib/providers.py` | ✖ écarter | L'IA hôte suffit ; pas d'envoi d'extraits à un tiers |
| Score « drôle » | `lib/rerank.py` | ✖ écarter | Heuristique anglaise ; le jugement d'accroche relève de l'hôte et de nos formules d'accroche |
| Cookies, session Reddit, assistant d'onboarding | `references/setup-wizard.md` | ✖ écarter | Lourd, risqué pour le compte ; notre mode gratuit n'en a pas besoin |

### Ce qui manque pour notre usage

- **Public francophone** : aucune prise en charge du français dans le moteur (mots vides, accents, heuristiques, transcriptions, en-tête de langue). Les sources par défaut sont anglophones (r/all, HN). `references/research-runbook.md` ne traite que les langues non latines.
- **Sources françaises** : aucune. Pas de presse marketing française, pas de flux RSS, pas de sous-reddits francophones, pas de table de pairs « marketing B2B » ou « LinkedIn » dans `references/category-peers.md` (que de l'IA, du SaaS, des marchés prédictifs, de la crypto). À construire : liste de flux RSS de médias marketing FR, comptes X FR, sous-reddits FR, à valider avec l'utilisateur.
- **LinkedIn** : couvert, mais **seulement en payant** (ScrapeCreators + `INCLUDE_SOURCES=linkedin`, présenté comme option pour utilisateurs avancés, non proposé à l'installation), sur des posts publics indexés par Google, sans filtre de langue ni de pays, fenêtres imposées par l'API. Les posts de la personne elle-même passent par Deepline (« about $0.07 per person run at most ») ou ScrapeCreators. Aucune voie gratuite. Pour nous : en mode gratuit, posts LinkedIn collés par l'utilisateur ou repérés par la recherche web de l'hôte, plus ses propres statistiques exportées.
- **Angle « idées de posts »** : le dépôt produit un rapport de veille ; seuls 2 angles (tendances) ou 3 angles (`creator`) parlent de contenu. Manquent : lien aux piliers et à la voix de la personne, format par plateforme, preuve à citer, sujet déjà traité par elle, puis passage au tone-of-voice, aux modèles de posts, à l'humaniseur et au lot validé avant Buffer.
- **RGPD** : rien de spécifique. Le rapport stocke et affiche pseudonymes, citations et votes de particuliers ; sauvegardes locales sans durée de conservation par défaut (purge manuelle documentée pour la base, `README.md` « Data handling »). Pour nous : minimisation (garder l'URL et l'idée, pas l'auteur), pas de citation nominative d'un particulier dans un post sans accord, durée de conservation du lot, information sur les tiers (ScrapeCreators, IA) qui reçoivent les requêtes.
- **Exécution planifiée dans claude.ai** : le dépôt ne documente que Claude Code, Claude Desktop (MCP) et l'import du `.skill` ; rien sur l'accès réseau du bac à sable de claude.ai ni sur une tâche planifiée **[à vérifier]**.

## Questions ouvertes

1. Accès réseau d'une tâche planifiée dans un Projet claude.ai : quels hôtes le bac à sable joint-il ? Sinon, la veille repose sur la recherche web de Claude plus des enveloppes, comme le chemin `--reddit-threads` testé ici **[à vérifier]**.
2. Sources gratuites qui marchent depuis un serveur pour le marketing francophone : flux RSS de médias, Google Trends France, X via connecteur de l'hôte ? À tester une par une.
3. LinkedIn payant : prix réel par semaine de veille avec ScrapeCreators (crédits par recherche, page officielle du 2 décembre 2026) et conformité aux conditions de LinkedIn **[à vérifier]**.
4. Quotas ScrapeCreators : 100 crédits (page officielle) ou 10 000 par l'inscription GitHub (dépôt) ? **[à vérifier]**
5. X : API officielle (coût par lecture au jour J) ou posts fournis par l'hôte ? Aucun prix dans le dépôt : `{{à compléter}}`.
6. Seuils de confiance (25 d'engagement, 2 sources, 200 en mono-source) : quelles valeurs pour des communautés francophones plus petites ? À calibrer sur des semaines réelles fournies par l'utilisateur.
7. Faut-il garder une étape « tendances globales » ou seulement des domaines définis par les piliers de la personne ?
8. Durée de conservation de la file de sujets et des preuves, et mention des tiers dans l'information RGPD de l'utilisateur.
