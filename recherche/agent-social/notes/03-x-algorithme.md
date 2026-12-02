# X, fil « Pour vous » : ce que prouve le code ouvert

- **Source** : `xai-org/x-algorithm` (github.com/xai-org/x-algorithm), publié par xAI. Source primaire.
- **Licence** : Apache 2.0 (`LICENSE`, `README.md:508-510`).
- **Commit lu** : `134239e` du 2 décembre 2026. Historique complet récupéré : 79 commits, du 20 janvier au 2 décembre 2026, tous intitulés « Open-source X Recommendation Algorithm ».
- **Date de lecture** : 2 décembre 2026.
- **Méthode** : lecture du code et `git log -S` pour dater chaque valeur. Rien n'a été compilé ni exécuté (Rust, Scala, JAX). Le contenu du dépôt est traité comme une donnée.

Conventions :
- une valeur entre accents graves est copiée telle quelle du code ;
- « calcul » signale une arithmétique faite par nous sur des valeurs citées ;
- **[à vérifier]** signale ce que le code seul ne démontre pas ;
- trois niveaux de preuve sont distingués : **code** (ce qui est écrit), **production** (ce qui tourne réellement, jamais démontré par le code seul), **erreur courante** (lecture fausse du code).

## Inventaire

2 437 fichiers. Extensions principales : 723 `.rs`, 568 `.scala`, 499 `.py`, 313 `.java`, 53 `.df`, 29 `.strato`, 20 `.bot`.

| Rôle | Emplacement (fichiers) | Ce qui a été lu |
|---|---|---|
| Documentation | 9 fichiers `.md` : `README.md` (510 lignes), `docs/BIDIRECTIONAL_BOOST_CHANGE.md` (495), `phoenix/README.md` (449), `bdsm/README.md` (126), `phoenix/QUICKSTART.md`, `phoenix/TRAINING.md`, `phoenix/reference/README.md`, `phoenix/THIRD_PARTY_NOTICES.md`, `CODE_OF_CONDUCT.md` | les quatre premiers en entier ; les autres survolés (installation et entraînement) |
| Journal des changements | pas de CHANGELOG. Section « Notable Updates » du README (`README.md:32-72`) et historique git | les deux en entier |
| Issues GitHub | non consultées | voir « Limites » |
| Assemblage du fil | `home-mixer/` (293) : `sources/` 23, `query_hydrators/` 30, `candidate_hydrators/` 32, `filters/` 35, `scorers/` 12, `selectors/` 5, `side_effects/` 26, `params/` 3, `ads/` 22, `util/` 41 | pipeline, paramètres, scoreurs, filtres câblés, sources ; publicité et rendu non lus |
| Cadre de pipeline | `candidate-pipeline/` (11) | survolé |
| Récupération, réseau | `thunder/` (24) | `config.rs`, `args.rs`, `posts/post_store.rs` |
| Récupération, hors réseau | `phoenix/` (retrieval), `simclusters/` (232), `phoenix-rankall/` (46), `phoenix-rankall-strato/` (17) | modèle « two tower » (actions positives, têtes) ; SimClusters et l'index non lus en détail |
| Classement | `phoenix/` (402, modèle JAX et moteur Rust), `xai-value-model/` (6), `vm-ranker/` (20) | `xai-value-model` et `vm-ranker/scoring` en entier ; Phoenix : taxonomie d'actions, variables d'entrée, pertes |
| Paramètres | `home-mixer/params/param.rs` (1 774 lignes), `home-mixer/params/config.rs`, `vm-ranker/params.rs` (440 lignes) | en entier |
| Visibilité | `visibility-filtering/` (162), `visibility-filtering-client/` (11) | `rules/levels.rs`, `rules/tweet_rules.rs`, `rules/author_rules.rs`, `filters/vf_filter.rs` |
| Étiquetage | `grox/` (205), `botmaker/` (492), `botmaker-rules/` (73), `scarecrow/` (35), `abuse-enforcement-service/` (61), `agatha/` (90), `bdsm/` (46), `user-cred-v2/` (9), `safety-label-source/` et `safety-label-user-agg/` (13), `media-model-proxy/` (97), `clip/` (20), `adult-content/` (8), `pnsfwmedia/` (1), `takedowns/` (4), `abuse-ledger-service/` (12) | règles botmaker sur les URL et les doublons, règles d'application des sanctions, `user-cred-v2` en entier, flux Grox `ptos`, `upa`, `reply_spam` ; modèles d'images et NSFW non lus |
| Transparence | `under-the-hood/` (43) | liste des étiquettes affichées |

## Pipeline en bref

1. **Requête** : `home-mixer` assemble le fil à chaque requête (`README.md:80-89`).
2. **Contexte du lecteur** : ses actions récentes (jusqu'à `1024`, `param.rs:1270-1275`), ses abonnements, blocages, comptes masqués, mots masqués, posts déjà vus.
3. **Sources en parallèle** (`phoenix_candidate_pipeline.rs:401-412`) :
   - Thunder, posts récents des comptes suivis, `1200` au plus (`param.rs:29-34`) ;
   - Phoenix retrieval, hors réseau, `1000` au plus (`param.rs:4-9`) ;
   - SimClusters ;
   - posts populaires, `500` au plus (`param.rs:1405-1410`).
4. **Filtres avant score** (`phoenix_candidate_pipeline.rs:452-475`) : doublons, plus de 48 h, ses propres posts, réponses et reposts hors réseau, déjà vus ou servis, mots masqués, comptes bloqués ou masqués, etc.
5. **Prédiction** : Phoenix prédit, pour chaque post et ce lecteur, la probabilité de chaque action (`README.md:352-360`).
6. **Score** :
   - somme pondérée des prédictions (`README.md:365`) ;
   - coup de pouce aux petits comptes (cold start) ;
   - puis `vm-ranker` recalcule et applique la diversité d'auteur, le facteur hors réseau et une DPP (diversité de contenu) (`vm_ranker_request.rs:86-87`, `vm-ranker/scoring/mod.rs:45-121`).
7. **Sélection** : `50` meilleurs (`config.rs:19`), `35` posts par réponse (`config.rs:20`).
8. **Après sélection** :
   - filtrage de visibilité, niveau `TimelineHome` pour les comptes suivis, `TimelineHomeRecommendations` pour les autres (`vf_candidate_hydrator.rs:92-103`) ;
   - un seul post par conversation (`dedup_conversation_filter.rs:19-49`).
9. **Mélange** : publicités, « Who to Follow », invites (`README.md:161-168`).

## Tableau des faits

Les dates « depuis » viennent de `git log -S` sur l'historique publié (premier commit le 20 janvier 2026, fichier de paramètres publié depuis le 13 août 2026).

### A. Ce que le modèle prédit

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Actions prédites et utilisées dans le score | 26 probabilités (like, réponse, repost, citation, partage, partage par DM, copie du lien, clic sur le post, clic profil, ouverture de lien, agrandissement photo, ouverture vidéo, vue vidéo de qualité, temps passé, suivre l'auteur, pas intéressé, masquer, bloquer, signaler, non lu, etc.) et 4 valeurs continues (temps passé, temps après clic, secondes de vidéo, secondes sur le profil) | `xai-value-model/phoenix_scores.rs:1-33` | Code : le score ne dépend que de prédictions par lecteur, pas de compteurs bruts. |
| Correspondance action, prédiction | « temps passé » = `CLIENT_TWEET_RECAP_DWELLED` ; « non lu » = `CLIENT_TWEET_RECAP_NOT_DWELLED` ; signet = `CLIENT_TWEET_BOOKMARK` | `home-mixer/side_effects/teacher_score_side_effect.rs:14-45` | Code : le signet est prédit mais n'a **aucun poids** dans le score du fil (absent de `xai-value-model/weights.rs`). |
| Taille de la taxonomie | `64` actions discrètes, `8` têtes continues | `phoenix/README.md:414-415` | Code : beaucoup d'actions existent sans poids (clic sur hashtag, capture d'écran, « afficher plus »…). |
| Variables d'entrée du modèle | âge du post, heure et jour locaux, fuseau horaire, surface ; compteurs de likes, réponses, reposts, citations, vues (par tranches) ; l'auteur suit-il le lecteur, le lecteur suit-il l'auteur ; profil du lecteur (pays, langue, lieu, genre, âge, applis installées) | `phoenix/README.md:182-188`, `phoenix/xrex/data/recsys/feature_config.py:8-22`, `:45-48`, `:147-165` | Code : l'effet de l'heure, de l'âge ou des compteurs est **appris**, pas écrit. Production : poids du modèle absents, effet inconnu. |
| Récupération hors réseau | entraînée avec le like comme signal positif, plus une tête « lecture longue » (`CLIENT_TWEET_RECAP_DWELLED`) pondérée `0.75` dans la configuration `xrecsys_two_tower_combined` | `phoenix/README.md:274-275`, `recsys_two_tower_model.py:3011-3015`, `:3069-3071`, `phoenix/xrex/configs/xrecsys_two_tower.py:252`, `:296-297` | Code : correspond à la mise à jour « posts lus jusqu'au bout » du 13 octobre 2026 (`README.md:40`). Configuration utilisée en production **[à vérifier]**. |

### B. Les poids (fichier synchronisé le 1er décembre 2026)

Formule : `Final Score = Σ (weight_i × P(action_i))` (`README.md:365`). Valeurs dans `home-mixer/params/param.rs`, dont l'en-tête dit `mirrored from config feature-switch defaults; last sync 2026-12-01T16:00:28Z` (`param.rs:1`).

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Like | `0.708` (depuis le 5 nov. 2026 ; `0.5` le 13 août) | `param.rs:472-477` | Code : le poids du like a augmenté de 42% en moins de trois mois (calcul). |
| Réponse | `5.0` (inchangé depuis le 13 août) | `param.rs:478` | Code : multiplie P(réponse), environ 7 fois le poids du like (calcul). |
| Bonus réponse, suivi mutuel | `15.0` ajouté au poids de réponse, seulement pour un post **original** (ni réponse ni repost) d'un auteur en **suivi mutuel** avec le lecteur | `param.rs:479-484`, `xai-value-model/inputs.rs:21-23`, `weights.rs:130-137` | Code : poids de réponse effectif `20` entre abonnés mutuels. Historique : test le 10 juillet 2026 (5, 10, 15, 20), 20 le 13 juillet, 15 le 24 juillet (`docs/BIDIRECTIONAL_BOOST_CHANGE.md:5-11`). |
| Bonus temps passé, suivi mutuel | `0.0` | `param.rs:485-490` | Code : testé puis non déployé (`docs/BIDIRECTIONAL_BOOST_CHANGE.md:7`). |
| Repost | `1.0` | `param.rs:491` | |
| Citation | `5.0` | `param.rs:527` | |
| Partage (menu) | `2.118` (depuis le 5 nov. ; `2.0` avant) | `param.rs:513` | |
| Partage par DM | `5.0` | `param.rs:514-519` | |
| Copie du lien | `20.0` (passé à `0.0` du 13 au 17 nov. 2026, revenu à `20.0` le 18) | `param.rs:520-525` | Code : plus fort poids positif. Montre aussi que les valeurs bougent d'une semaine à l'autre. |
| Suivre l'auteur | `4.0` | `param.rs:540-545` | |
| Clic sur le post | `0.274` | `param.rs:504` | |
| Ouverture d'un lien | `0.2` (inchangé depuis le 13 août) | `param.rs:505` | Code : ouvrir un lien est un signal **positif**. |
| Agrandir une photo | `0.05` | `param.rs:492-497` | |
| Ouvrir une vidéo, vue vidéo de qualité, vidéo terminée | `0.0`, `0.0`, `0.0` | `param.rs:498-503`, `:512`, `:564-569` | Code : aucun poids spécifique à la vidéo dans la version synchronisée. |
| Clic profil | `0.0` | `param.rs:506-511` | |
| « Temps passé » (probabilité) | `0.05` | `param.rs:526` | |
| Temps passé (valeur continue) | `0.0075` | `param.rs:570-575` | Unité probable : secondes, plafonnée à `30` à l'entraînement (`recsys_model.py:523`, `:1215-1220`) **[à vérifier]**. |
| Temps passé après clic | `0.385` | `param.rs:576-581` | Code : récompense un post qu'on ouvre et qu'on lit. |
| Post « inexploré » | `0.015`, posts du réseau seulement | `param.rs:546-551`, `home-mixer/scorers/value_model.rs:29` | Sens de l'action non documenté **[à vérifier]**. |
| Pas intéressé | `-55.72` (depuis le 2 déc. 2026 ; `-43.2` le 13 août) | `param.rs:583-588` | Code : la pénalité grandit à chaque révision. |
| Bloquer l'auteur | `-31.2` | `param.rs:589-594` | |
| Masquer l'auteur | `-58.8` | `param.rs:595-600` | |
| Signaler | `-234.0` | `param.rs:601` | Voir la ligne suivante. |
| Non lu (on fait défiler) | `-0.02` | `param.rs:602-607` | |
| Lecture correcte des poids | « it'd be incorrect to see that a report has 468 times higher weight than a like and conclude that e.g. “1 report cancels out 468 likes” » | `README.md:54`, `README.md:370`, `param.rs:443-471`, `xai-value-model/scoring.rs:30-58` | **Erreur courante corrigée par le README** : les poids multiplient **votre** probabilité prédite, pas des compteurs. 468 = 234 / 0,5 (poids du like en août, calcul) ; aujourd'hui 234 / 0,708 ≈ 330 (calcul). La probabilité de base d'un signalement est « more than 1000x lower than a Like » (`scoring.rs:42-44`). |
| Score net négatif | ramené entre 0 et `0.001`, sous tous les posts à score positif | `scoring.rs:292-301`, `weights.rs:4` | Code : un post dont les signaux négatifs prédits l'emportent passe derrière tous les autres. |
| Mode de calcul | `"weighted"` (somme) ; un mode multiplicatif existe, inactif | `param.rs:620-625`, `scoring.rs:101-110` | |

### C. Ajustements après la somme

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Recalcul par `vm-ranker` | `compute_value_model: true` envoyé ; si l'appel échoue, le fil garde la somme locale sans diversité ni facteur hors réseau | `vm_ranker_request.rs:86-87`, `home-mixer/scorers/vm_ranker.rs:204-210`, `home-mixer/scorers/value_model.rs:48-51` | Code : les ajustements ci-dessous dépendent du service `vm-ranker` et de sa configuration chargée à l'exécution (`vm-ranker/config_sync.rs:16-17`). |
| Diversité d'auteur | multiplicateur `(1 - floor) × decay^k + floor`, k = rang du post parmi ceux du même auteur dans la requête ; `decay` `0.5`, `floor` `0.25` | `scoring.rs:314-335`, `vm-ranker/params.rs:211-228` | Calcul : 1er post × 1 ; 2e × 0,625 ; 3e × 0,4375 ; 4e × 0,34375 ; plancher 0,25. Valeurs présentes dans le fichier synchronisé du 13 août au 23 sept. 2026 (retirées le 24), reprises dans `vm-ranker/params.rs`, non synchronisé. Production actuelle **[à vérifier]**. Le README confirme le mécanisme sans chiffre (`README.md:374`). |
| Facteur hors réseau | `0.75` ; s'applique aussi aux **réponses et reposts des comptes suivis** (`true`) | `vm-ranker/params.rs:229-234`, `:253-258`, `scoring.rs:337-346` | Même statut que la ligne précédente. Le README confirme le mécanisme (`README.md:375`). Requêtes par sujet : `0.5` (`params.rs:247-252`). |
| Facteur hors réseau pour nouveaux lecteurs | `0.00001`, mais seuil d'âge du compte `0` s | `vm-ranker/params.rs:283-294`, `vm-ranker/scoring/value_model.rs:159-167` | Code : inactif par défaut. |
| Coup de pouce aux petits comptes (cold start) | conditions : post original, auteur avec `50000` abonnés au plus, post de `7200` s (2 h) au plus, moins de `200` impressions dans l'accueil, pas dans les 3% du bas (`0.97`) | `author_cold_start.rs:188-193`, `:285-309`, `param.rs:742-778` | Code : **un seul** post par requête est remonté au score du 16e rang (`ColdStartSlotMin` `15`, `ColdStartSlotMax` `16`, `param.rs:748-759`, `author_cold_start.rs:216-226`). |
| Choix du post remonté | tirage de Thompson : Beta(`0.75` + likes, `49.25` + vues accueil − likes), 2 meilleurs tirages, puis le meilleur score | `author_cold_start.rs:243-283`, `param.rs:786-809` | Calcul : taux de like a priori 1,5%. Code : dans les 2 premières heures, le ratio likes / vues dans l'accueil compte pour un petit compte. Désactivé pour les requêtes par sujet (`author_cold_start.rs:384-386`). Depuis le 13 août 2026. |
| Exclusion des prédictions « incitées » | si un post porte `PROMOTES_REPLIES`, `PROMOTES_SHARES` ou `PROMOTES_CLICKS`, la prédiction correspondante est retirée du score | `vm-ranker/scoring/value_model.rs:216-240`, `home-mixer/scorers/vm_ranker_engagement_labels.rs:17-23` | Code : étiquettes envoyées (`param.rs:694-699`, `true`) mais exclusion désactivée par défaut (`vm-ranker/params.rs:339-344`, `false`, depuis le 21 nov. 2026). Production **[à vérifier]**. |
| Rétrogradation « négativité » | posts hors réseau, × `0.3` si reposts / likes > `0.07` (avec `50` likes au moins) **ou** probabilité prédite d'ouvrir le lien > `1.5` × la médiane des 35 premiers | `vm-ranker/scoring/negativity_demotion.rs:35-80`, `vm-ranker/params.rs:399-440` | Code : ajoutée le 2 déc. 2026, **désactivée** (`param.rs:700-705`). Seule trace d'un traitement défavorable des posts à fort clic sortant. |
| Étiquette « sentiment négatif » | posée par Grox, transmise à `vm-ranker` | `grox/flows/upa/task_apply_negative_sentiment_label.py:21-36`, `vm_ranker.rs:192-194` | Code : aucun usage trouvé dans `vm-ranker` publié. Effet **[à vérifier]**. |
| Diversité de contenu (DPP) | active, `theta` `0.65`, sur les `150` premiers | `vm-ranker/params.rs:301-319`, `README.md:301` | Code : échange un peu de score contre moins de ressemblance entre voisins. |
| Perturbation des poids par lecteur | `sigma` `0.0` | `vm-ranker/params.rs:199-210`, `weights.rs:148-156` | Code : mécanisme d'expérience prévu, inactif par défaut. |

### D. Filtres et fraîcheur

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Âge maximal d'un post | `48 * 60 * 60` s | `config.rs:41`, `age_filter.rs:25-29`, `README.md:389` | Code : au-delà de 48 h, un post sort du fil « Pour vous ». Depuis le 13 août 2026. |
| Mémoire de Thunder | `172800` s (48 h) ; `50` posts originaux et `30` réponses par auteur | `thunder/args.rs:48-49`, `thunder/config.rs:5-6` | |
| SimClusters | `48` h | `param.rs:917-922` | |
| Déjà vu, déjà servi | retirés | `README.md:395-397`, `param.rs:1434-1445` | Code : un post n'est pas remontré à quelqu'un qui l'a déjà vu. |
| Retenues aléatoires (« holdouts ») | désactivées | `param.rs:1296-1301`, `:1321-1326` | |
| Filtre d'engagement minimal pour nouveaux comptes | désactivé | `param.rs:1022-1027` | |
| Posts populaires | auteurs parmi les plus suivis, fenêtre `24` h, demi-vie `8` h, `5` posts par auteur, `500` au total | `home-mixer/util/popular_posts.rs:39-53`, `README.md:279` | Code : source réservée aux très gros comptes. |

### E. Réponses, reposts, fils

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Réponses et reposts hors réseau | retirés avant le score (`EnablePhoenixOonReplies` `false`) | `oon_retweet_reply_filter.rs:15-28`, `param.rs:73-84` | Code : une réponse n'est jamais recommandée à quelqu'un qui ne suit pas son auteur. Dans un fil, **seul le premier post** peut atteindre des non-abonnés. |
| Réponses des comptes suivis | gardées si elles répondent à un post original, ou à une réponse à l'original adressée à un compte suivi | `thunder/posts/post_store.rs:343-362` | Code : dans un fil de 5 posts, les posts 2 et 3 peuvent devenir candidats pour les abonnés ; les suivants, non (lecture de `post_store.rs:261-283`, `:343-362`). |
| Une seule branche par conversation | le post au meilleur score | `dedup_conversation_filter.rs:19-49`, `README.md:416` | Code : publier un fil ne multiplie pas la présence dans le fil d'un abonné. |
| Facteur hors réseau sur les réponses des comptes suivis | `0.75` (défaut de code) | `vm-ranker/params.rs:229-234` | Voir C. |
| Classement des réponses sous un post | modèle séparé avec comme entrées : auteur vérifié, réponse aimée par l'auteur du post, réponse de l'auteur, auto-réponse | `phoenix/xrex/data/recsys/reply_features.py:14-45`, `recsys_reply_two_tower_v2_model.py:244-250` | Code : ce modèle n'est pas branché dans `home-mixer`. Il concerne l'affichage des réponses dans une conversation, pas le fil « Pour vous ». Effet appris, inconnu. |
| Réponses à faible qualité sous les gros comptes | Grox peut poser `RiskyHighVizReply` ; exemption si crédibilité ≥ `66` ou badge gris | `grox/flows/reply_spam/constants.py:9`, `grox/flows/reply_spam/task_write.py:38-77` | Code : dans le fil « Pour vous », cette étiquette ne retire rien (absente de `levels.rs:341-384`) ; elle agit sur les notifications (`levels.rs:261`, `:278`). |

### F. Liens, médias, langue, hashtags, mentions

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Lien externe dans le score | aucun terme lié à la présence d'un lien ; ouvrir le lien vaut `+0.2` | `scoring.rs:122-271`, `param.rs:505` | Code : pas de pénalité générique des liens dans la version synchronisée. Production **[à vérifier]**. |
| Détection d'un lien | `has_url` calculé (une URL compte pour `23` caractères) mais transmis seulement avec les entrées de « débiaisage », inactif par défaut | `home-mixer/models/content_features.rs:4`, `:18`, `:74-77`, `vm_ranker_debias_payload.rs:48-52`, `vm-ranker/params.rs:357-362` | Code : depuis le 8 sept. 2026, sans effet par défaut. |
| Option interne de juillet 2026 | `OpenLinkWeightInNetworkOnly`, `OpenLinkWeightLiveBroadcastOnly` | `docs/BIDIRECTIONAL_BOOST_CHANGE.md:336-337`, `:345-346` | Code : le scoreur interne de juillet pouvait limiter le poids « ouvrir le lien » au réseau ou aux directs. Aucune version publiée (depuis le 13 août) ne contient ces options. Valeurs de juillet inconnues. |
| Liens jugés mauvais | chaîne de redirection au verdict `BAD` : étiquette `SPAM` ; autre verdict en `*BAD` : `SPAM_HIGH_RECALL` ; exemptés : comptes à forte crédibilité et comptes « gouvernement » | `botmaker-rules/scarecrow/bot/Tweet_Spam_High_Recall_RTF_All_Bad_URL_Sources.bot:2-46` | Code : la qualité du domaine lié compte, pas la présence du lien. |
| Lien de faible qualité + mention d'un non-abonné | `SPAM_HIGH_RECALL` | `LQ_Tweets_With_LQ_URL_Verdict_At_Mention_To_NonFollower.bot:2-47` | |
| Lien malveillant | `MALICIOUS_URL` : post masqué aux non-abonnés | `tweet_rules.rs:950-955`, `levels.rs:215-220`, `under-the-hood/strato/lib/underTheHoodLabels.strato:43-46` | Depuis le 13 oct. 2026. |
| Médias | aucun poids propre à la photo ou à la vidéo hormis l'agrandissement (`0.05`) ; « a des médias » est une entrée du modèle | `param.rs:492-512`, `home-mixer/models/candidate.rs:479-485` | Code : l'effet des médias est appris, pas écrit. Vidéos ≥ `10000` ms pour la vue de qualité (`param.rs:865-870`), > `30000` ms pour « terminée » (`:871-876`), poids nuls. |
| Langue du post | récupérée, transmise au modèle, mais absente des variables du modèle de classement ; aucun filtre de langue dans le pipeline | `language_code_hydrator.rs`, `candidate.rs:476-478`, `feature_config.py:8-22`, `phoenix_candidate_pipeline.rs:452-475` | Code : la langue du lecteur est une variable (`feature_config.py:147-149`) ; l'adéquation de langue passe par l'historique et le contenu **[à vérifier]**. |
| Hashtags | aucun poids ; l'action « clic sur un hashtag » existe sans poids | `phoenix/crates/serving/xai-recsys-proto/proto/recsys.proto:588` | Code : un hashtag n'ajoute rien au score. |
| Abus de hashtags | catégorie Grox `SpamHashTagAbuse` : étiquette `SpamHighRecall` sauf compte à forte crédibilité | `grox/flows/ptos/state.py:40`, `task_write_safety_post_annotations_result_sink.py:236-264` | Code : post masqué aux non-abonnés. Le prompt qui définit « l'abus » n'est pas publié (`grox/flows/ptos/prompts.py:11`). |
| Mentions | 2 mentions ou plus déclenchent un examen en temps réel par LLM (sauf forte crédibilité ou badge gris) ; catégorie `SpamMentionAbuse` | `grox/flows/ptos/task_filter.py:38`, `:67`, `state.py:49` | |

### G. Étiquettes et visibilité

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Réponses possibles | autoriser, notice, interstitiel, retirer | `README.md:222-228` | |
| Ce qui retire un post du fil | seulement `Drop`, `Tombstone`, `NotEvaluated` ; `Downrank` et `Avoid` ne retirent rien ici | `home-mixer/filters/vf_filter.rs:22-27` | |
| Règles propres aux recommandations | étiquettes de compte (spam, compromis, usurpation, abus, « do not amplify ») et de post (lien malveillant, spam large rappel) masquent aux non-abonnés | `levels.rs:101-108`, `:215-220`, `:341-384` ; `README.md:233-235` | Code : un compte étiqueté reste visible de ses abonnés, mais plus des non-abonnés. |
| Incitation à l'engagement | Grox : `SpamEngagementBaiting`, `SpamEngagementFarming`, `SpamCardManipulation`, `SpamPromotesShares` donnent `SpamHighRecall` même aux comptes à forte crédibilité ; `SpamPromotesReplies` donne `PromotesReplies` + `PromotesClicks` ; `SpamPromotesClicks` donne `PromotesClicks` | `task_write_safety_post_annotations_result_sink.py:236-286` | Code : « commente OUI », « RT si… » exposent à un masquage aux non-abonnés. Depuis le 13 nov. 2026. L'examen par LLM porte sur des flux de posts ayant passé un seuil de traction ou d'impressions (`grox/flows/ptos/constants.py:1-2`), seuils non publiés **[à vérifier]**. |
| Contenu jugé « slop » de LLM (compte) | score `llm_slop_user` : étiquette de compte `SpamHighRecall` pendant `604800000` ms (7 jours) | `abuse-enforcement-service/service-lib/rules/enforcement_user.yaml:118-123` | Code : tous les posts du compte masqués aux non-abonnés 7 jours. Le modèle qui produit ce score n'est pas publié **[à vérifier]**. Depuis le 13 août 2026. |
| Contenu jugé « slop » de LLM (post) | `llm_slop_post` : `RiskyHighVizReply` pendant `2592000000` ms (30 jours) | `enforcement_post.yaml:39-44` | Code : pas de retrait dans « Pour vous » (voir E). |
| Exemptions des sanctions automatiques | grand nombre d'abonnés ou forte crédibilité ; seuils publiés **factices** (`12.34`, commentaire `# Prod uses a different credibility score threshold; this is a mock value to reduce gaming.`) | `enforcement_post.yaml:23-37`, `enforcement_user.yaml:19-33` | Production : seuils réels inconnus. |
| Version modifiée d'un post | l'ancienne version (édition remplacée) est retirée | `tweet_rules.rs:235-245` | **Erreur courante** possible : `STALE_TWEET` ne veut pas dire « post ancien ». |
| Outil Under the Hood | rapport des étiquettes limitant la visibilité d'un compte et de ses posts, en phase pilote | `README.md:466-470` | Code : il n'affiche ni `PROMOTES_*` ni `NEGATIVE_SENTIMENT` (absents de `underTheHoodLabels.strato`). |

### H. Premium, vérification, crédibilité

| Fait | Valeur | fichier:ligne | Ce qu'on peut en conclure |
|---|---|---|---|
| Terme Premium dans le score | aucun : ni dans les poids, ni dans les prédictions, ni dans les variables du modèle de classement | `weights.rs:8-56`, `phoenix_scores.rs:1-33`, `feature_config.py` | Code : pas de multiplicateur Premium dans le fil « Pour vous ». Le message `UserSafetyInfo` (`isBlueVerified`, `subscriptionLevel`) existe dans le proto (`phoenix/crates/serving/xai-recsys-proto/proto/recsys.proto:1934-1942`) sans usage trouvé dans le modèle **[à vérifier]**. |
| Niveau d'abonnement du **lecteur** | critère possible des réglages par lecteur | `home-mixer/models/fs_recipient.rs:51-54` | Code : la configuration peut varier selon l'abonnement du lecteur (pas de l'auteur). Valeurs inconnues. |
| « Abonnement » dans le pipeline | posts réservés aux abonnés payants d'un créateur, retirés si le lecteur n'y a pas accès | `ineligible_subscription_filter.rs:14-26` | **Erreur courante** : ce n'est pas Premium. |
| Crédibilité (user-cred-v2) | PageRank sur abonnements et likes/reposts des `7` derniers jours ; point de départ : masse uniforme sur les comptes Premium (bleu, gris, or, organisation vérifiée, affilié), mélangée à 50% (`0.5`) avec une masse fondée sur l'engagement ; saut `0.2` | `user-cred-v2/ValidUserInfo.scala:14-15`, `UserCredV2App.scala:79-82`, `:173-175`, `UserCredV2Config.scala:25`, `:30`, `:35` | Code : Premium avantage la **crédibilité**, pas directement le classement. |
| Score de crédibilité | `165.2 + 7.07 × ln(masse)`, borné entre 0 et 100 | `user-cred-v2/UserCredV2.scala:10-17` | |
| Usage de la crédibilité | « forte crédibilité » = score ≥ `54`, ou étiquette prédite, ou à défaut plus de `25000` abonnés ; exempte des règles d'URL, de certaines étiquettes Grox et de l'examen en temps réel | `botmaker-rules/scarecrow/derived-feature/HighPageRankThreshold.df`, `IsHighPageRankUser.df`, `task_write_safety_post_annotations_result_sink.py:253` | Code : effet **indirect** de Premium, via la protection contre certaines étiquettes automatiques. |
| Badges | « gris » = `government`, « or » = `business` | `IsUserGrayVerified.df`, `IsUserGoldVerified.df` | Code : les comptes « gouvernement » sont exemptés de nombreuses règles ; le bleu seul ne l'est pas. |

### I. Évolution des poids principaux (git)

| Date | Like | Réponse | Partage | Copie lien | Clic | Ouvrir vidéo | Pas intéressé |
|---|---|---|---|---|---|---|---|
| 13 août 2026 | `0.5` | `5.0` | `2.0` | `20.0` | `0.4` | `0.05` | `-43.2` |
| 29 sept. 2026 | `0.5` | `5.0` | `2.0` | `20.0` | `0.3` | `0.07` | `-47.52` |
| 13 oct. 2026 | `0.6` | `5.0` | `2.0` | `20.0` | `0.3` | `0.02` | `-47.52` |
| 14 oct. 2026 | `0.66` | `5.0` | `2.0` | `20.0` | `0.3` | `0.02` | `-52.272` |
| 5 nov. 2026 | `0.708` | `5.0` | `2.118` | `20.0` | `0.274` | `0.0` | `-53.07` |
| 13 nov. 2026 | `0.708` | `5.0` | `2.118` | `0.0` | `0.274` | `0.0` | `-53.07` |
| 18 nov. 2026 | `0.708` | `5.0` | `2.118` | `20.0` | `0.274` | `0.0` | `-53.07` |
| 2 déc. 2026 | `0.708` | `5.0` | `2.118` | `20.0` | `0.274` | `0.0` | `-55.72` |

Constantes depuis le 13 août : repost `1.0`, citation `5.0`, DM `5.0`, suivre `4.0`, ouvrir le lien `0.2`, bloquer `-31.2`, masquer `-58.8`, signaler `-234.0`, non lu `-0.02`, bonus mutuel `15.0`.

## Affirmations courantes face au code

Les affirmations sont énoncées telles qu'elles circulent. Le juge est le code.

| Affirmation | Verdict du code | Preuves | Nuance |
|---|---|---|---|
| « Les liens externes tuent la portée » | **Non confirmée** par le code actuel | poids `+0.2` (`param.rs:505`) ; aucun terme lié au lien (`scoring.rs:122-271`) ; `has_url` sans effet par défaut | Pénalisés : les liens à domaine jugé mauvais ou malveillant (F). Une rétrogradation des posts hors réseau à fort clic sortant existe, désactivée (C). En juillet 2026, une option interne limitait le poids « lien » au réseau. Production **[à vérifier]**. |
| « Mettre le lien en première réponse » | **Aucun fondement** dans le code actuel | pas de pénalité générique ; les réponses ne sont jamais recommandées hors réseau (`oon_retweet_reply_filter.rs:15-28`) | Le lien en réponse ne voyage pas vers les non-abonnés. |
| « Répondre à ses commentaires booste le post » (souvent chiffré à 75, poids du code de 2023 **[à vérifier]**) | **Contredite** pour le fil « Pour vous » | aucune prédiction « l'auteur a répondu » dans le score (`phoenix_scores.rs`) | Ce qui compte : la probabilité que **le lecteur** réponde (`5.0`, `20` entre abonnés mutuels). Le modèle de classement des réponses sous un post voit « réponse de l'auteur » et « aimée par l'auteur », effet inconnu (E). |
| « Une réponse vaut plus qu'un like » | **Confirmée** dans le code | `5.0` contre `0.708` (`param.rs:472-478`) | Sur des probabilités, pas des compteurs (`README.md:370`). |
| « Premium donne un boost de portée » | **Contredite** pour le score | aucun terme Premium (H) | Effet indirect : graine du PageRank de crédibilité, qui protège de certaines étiquettes automatiques. Le classement des réponses voit « auteur vérifié », effet inconnu. |
| « Les fils marchent mieux » / « Les posts longs marchent mieux » | **Rien de direct** | pas de terme de longueur ni de fil | Seul le premier post d'un fil atteint les non-abonnés ; une seule branche par conversation. Un texte long n'est récompensé que s'il est lu (temps passé, `0.0075` et `0.385`). |
| « Publier aux heures de pointe, tout se joue dans les 30 premières minutes » | **Rien d'explicite** | heure et jour locaux = variables apprises (`feature_config.py:11-13`) | Écrit dans le code : sortie du fil à 48 h ; cold start limité aux 2 premières heures pour les comptes de 50 000 abonnés au plus. Aucune « meilleure heure » codée. |
| « Les hashtags aident la découverte » | **Non** pour le fil | aucun poids | L'abus de hashtags est une catégorie de spam qui masque aux non-abonnés (F). Recherche et tendances non étudiées. |
| « Un signalement efface des centaines de likes » | **Contredite** par le README | `README.md:54`, `:370` | Erreur de lecture : poids sur des probabilités personnelles. |
| « Les signalements en masse font chuter la portée » | **Contredite** par les commentaires du code | `scoring.rs:46-58` | Commentaire, non démontré par le code : seules les actions sur des posts servis dans l'accueil comptent. **[à vérifier]** |
| « Les signets valent de l'or » | **Non** dans le fil « Pour vous » | signet prédit sans poids (A) | Le signet est un signal positif de la récupération « immersive » (`recsys_two_tower_model.py:3040-3050`). |
| « La vidéo est favorisée » | **Non** dans les poids synchronisés | poids vidéo à `0.0` (B) | L'effet appris des médias reste inconnu. |
| « Publier plusieurs fois par jour multiplie la portée » | **Plutôt contredite** | diversité d'auteur 1 ; 0,625 ; 0,4375 (C) | Valeurs de code, production **[à vérifier]**. |
| « Demander de commenter ou de partager booste » | **Contredite** | étiquettes `PROMOTES_*` et `SpamEngagementBaiting` (G) | Risque de masquage aux non-abonnés. |

## Consignes pour l'agent

Pour un créateur francophone qui publie un post par jour. Chaque consigne renvoie au code ; aucune ne promet un résultat.

### Ce que l'agent peut conseiller (source primaire)

1. **Écrire un premier post autonome.** Seul un post original peut être recommandé aux non-abonnés. Si le créateur fait un fil, le premier post porte tout (E).
2. **Viser la conversation, surtout avec les pairs.** Les réponses prédites pèsent 5, et 20 quand l'auteur et le lecteur se suivent mutuellement (B). Conseiller de nouer de vrais échanges dans sa niche, pas de mendier des réponses.
3. **Produire du contenu qu'on envoie.** Copie du lien (`20`) et envoi par DM (`5`) sont les plus forts poids positifs : ressources, listes, données, modèles utiles. Sans demander le partage (G).
4. **Éviter le rejet des inconnus.** « Pas intéressé » (`-55.72`), masquer (`-58.8`), bloquer (`-31.2`), signaler (`-234`) pèsent lourd sur des probabilités rares. Un sujet clivant servi à des non-abonnés prend ce risque. Accroche fidèle au contenu.
5. **Un post par jour, pas plus.** Les posts restent 48 h dans le fil ; un 2e post du même auteur dans une même requête est multiplié par 0,625 si la diversité tourne avec les valeurs du code (C, D).
6. **Petits comptes (50 000 abonnés au plus) : soigner les 2 premières heures.** Un post par requête peut être remonté vers le 16e rang s'il a moins de 200 impressions dans l'accueil ; le choix favorise le meilleur ratio likes / vues (C). Publier quand l'audience du créateur est en ligne, d'après ses propres statistiques (déduction, pas une règle du code).
7. **Liens : pas d'interdiction, de la vigilance.** Lier des domaines fiables ; un domaine jugé mauvais ou de faible qualité fait étiqueter le post en spam (F). Ne pas mentionner d'inconnus dans un post qui contient un lien.
8. **Zéro ou un hashtag, jamais une liste.** Aucun gain de score ; l'abus est une catégorie de spam dont le seuil n'est pas publié, d'où la prudence (F).
9. **Peu de mentions.** Deux mentions ou plus déclenchent un examen automatique de spam pour les comptes sans forte crédibilité (F).
10. **Jamais de « commente OUI », « RT si… », « partage à 3 amis ».** Étiquettes d'incitation et masquage possible (G).
11. **Contenu personnel, pas de production en série.** Un compte jugé « slop » de LLM est masqué aux non-abonnés 7 jours (G). L'agent propose des brouillons que le créateur réécrit avec ses faits, ses chiffres et sa voix ; il ne publie rien lui-même.
12. **Long, seulement si c'est lu.** Pas de bonus de longueur ; le temps passé et le temps après clic sont récompensés (B).
13. **Vérifier ses étiquettes.** Si la portée chute, consulter l'outil Under the Hood (x.com/i/jf/under_the_hood, en pilote) ; il ne montre pas toutes les étiquettes (G).
14. **Ne pas compter sur Premium pour la portée.** Aucun bonus de score écrit dans le code (H).

### Ce qui reste [à vérifier]

- Les valeurs réellement en production le jour du conseil : le fichier est resynchronisé presque chaque jour et des expériences touchent une part du trafic (`README.md:430-432`).
- Les valeurs de diversité d'auteur et du facteur hors réseau après le 24 septembre 2026 (non synchronisées).
- L'effet appris de l'heure, des médias, de la langue, de la longueur, des compteurs initiaux : les poids du modèle ne sont pas publiés.
- Le traitement réel des liens en production (rétrogradation expérimentale, options internes de juillet).
- La définition de l'« abus de hashtags », de l'« incitation » et du « slop » : prompts Grox et modèles non publiés.
- L'unité du temps passé prédit.
- L'effet de l'étiquette « sentiment négatif ».

### Ce que l'agent ne doit pas dire

- « 1 signalement annule 468 likes » ou tout ratio de poids présenté comme un taux de change.
- « Premium multiplie ta portée par X ».
- « La meilleure heure pour publier sur X est… » comme règle générale.
- « Mets ton lien en commentaire, l'algorithme ne le verra pas ».
- Un poids comme valeur de production certaine sans sa date de synchronisation.

## Limites

- **Poids réels.** Les poids sont dans le code, synchronisés le 1er décembre 2026 avec la configuration de production selon le README (`README.md:432`, `param.rs:1`). C'est une affirmation de xAI, pas une preuve : la configuration réelle est chargée à l'exécution (`home-mixer/params/config.rs:1`, `vm-ranker/config_sync.rs:16-17`) et varie par expérience et par lecteur (pays, langue, ancienneté, abonnement).
- **Valeurs non synchronisées.** `vm-ranker/params.rs` garde un poids du like à `0.5` (valeur d'août) alors que le fichier synchronisé dit `0.708` : ses valeurs par défaut (diversité, hors réseau, rétrogradations) ne sont pas fiables comme valeurs de production.
- **Valeurs factices assumées.** Seuils de sanctions `12.34` (`enforcement_post.yaml:24`, `:30`) ; seuils BDSM remplacés par `9.99` et `999999` (`bdsm/README.md`, section « Dependencies and caveats »).
- **Fichiers retenus.** Prompts Grox (`.j2`) et une partie des règles botmaker ne sont pas publiés (`README.md:444-447`).
- **Modèle.** Le code d'entraînement de Phoenix est fourni, pas les poids entraînés (données synthétiques seulement, `phoenix/README.md:61-67`). Tout ce que le modèle apprend reste invisible.
- **Documentation en retard sur le code.** Le README renvoie à `visibility-filtering/rules/registry.rs`, absent (`README.md:330`, `:422`) ; le document de juillet cite `ranking_scorer.rs`, devenu `value_model.rs`. Le README annonce le retrait du filtre électoral brésilien (`README.md:36`) mais la règle `BRAZIL_ELECTION_LEGAL_DROP_UNDESIRABLE` figure encore dans `levels.rs:219`.
- **Périmètre.** Seul le fil « Pour vous » est couvert. Recherche, tendances, onglet « Abonnements », notifications et affichage des réponses ne sont pas étudiés.
- **Non lu en détail.** SimClusters, index de récupération, modèles d'images et NSFW, agatha (seuils des étiquettes de compte dans des jeux de données absents), publicité.
- **Issues GitHub non consultées**, et code non exécuté : les comportements décrits viennent de la lecture.
