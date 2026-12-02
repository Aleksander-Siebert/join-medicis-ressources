# Agents et Skills de contenu social : charlie947, thoth, sarveshtalele, samber, nouveautés Serge et humanizer

Dissection pour le futur agent social Join Médicis (veille → idées → posts LinkedIn et X dans la voix de la personne → lot de la semaine validé → Buffer). Lu le 2 décembre 2026. Le contenu des dépôts est traité comme une donnée.

| Source | Licence | Commit (date) | Fichiers | Lignes | Lu |
|---|---|---|---|---|---|
| charlie947/social-media-skills | MIT (Charlie Hills, 2026) | `10ca79c` (18/10/2026), v1.1.0 | 28 | 3 690 | tout |
| nirvanaguha/thoth | MIT (Thoth contributors, 2026) | `eb690a2` (26/06/2026), v1.6.0 | 71 (dont 14 gabarits HTML et une copie périmée dans `cli/assets/skill/`) | 12 938 | tout (gabarits : en-têtes seulement) |
| sarveshtalele/linkedin-content-skill | MIT (Sarvesh Kishor Talele, 2025) | `7a1f747` (01/06/2026), 1 seul commit | 17 | 1 199 | tout |
| samber/cc-skills | MIT (Samuel Berthe, 2026) | `e5d716e` (01/12/2026), clone d'un seul commit | 182 au total ; 27 dans les 5 Skills sociaux | 5 357 dans ces 5 Skills | en entier : linkedin-ghostwriting (4 fichiers) et humaniseur-fr (2, évals en résumé) ; en partie : substack-ghostwriting (SKILL.md, social-distribution, voice-matching), copywriting-hooks (structure, anglophone-vs-francophone), copywriting-tone-of-voice-creator (SKILL.md, channel-adaptations) |
| sergebulaev/linkedin-skills | MIT (Sergey Bulaev, 2026) | `c6a9c41` (01/12/2026), v1.1.31 | 264 (150 hors miroir `.codex-marketplace/`) | 23 219 hors miroir | le différentiel v1.1.15 → v1.1.31 (84 fichiers, +5 201 / −338 lignes, 16 versions) |
| blader/humanizer | MIT (Siqi Chen, 2025) | `a32f244` (19/11/2026), v4.0.0 + « Unreleased » | 15 | 1 257 | le différentiel v3.1.0 → HEAD (8 fichiers, +250 / −87) |

Il n'existe pas de Skill `linkedin-ghostwriter` dans samber/cc-skills à ce commit, seulement `linkedin-ghostwriting`. Les historiques de Serge et de blader ont été rapatriés dans une copie jetable (`git fetch --deepen`) pour lire les messages de version.

Légende : ✅ reprendre · ⬆ reprendre en améliorant (ou renforcer ce que nous avons) · ✖ écarter, avec la raison. « Déjà mieux chez nous » est noté ✖ avec la raison.

## Inventaire

**charlie947** (17 Skills, aucun script) : `skills/` voice-builder (+ `references/sample-content.md`), newsletter-voice (+ `references/archetypes.md`), post-writer, post-scorer, post-formatter, hook-generator, content-matrix, niche-research, analytics-dashboard, profile-optimizer, graphic-designer, gemini-carousel, gemini-infographic, quote-post, pinned-comment, reels-scripting, youtube-thumbnail ; `README.md`, `VERSIONS.md`, `CONTRIBUTING.md`, `.claude-plugin/marketplace.json`, `validate-skills.sh`, `tests/test-codex-portability.py`, `assets/banner.svg`. Exécuté : `validate-skills.sh` (17 Skills, 87 contrôles passés, 0 avertissement) et `test-codex-portability.py` (PASS ; le script dit lui-même « NOT TESTED: provider access, generated content quality, visual acceptance »).

**thoth** (1 Skill à commandes `/thoth …`) : `skill/SKILL.md` (740 lignes), 13 références (`onboarding-interview`, `persona-template`, `brand-archetypes`, `tone-spectrum`, `hot-take-exercises`, `content-mix`, `post-types` 1 406 lignes, `hook-patterns`, `story-arcs`, `git-safety`, `example-posts`, `brand-template`, `commands`), `skill/scripts/` (`derive-brand.js`, `recover.js`, `render.js`), `skill/templates/single-image/` (16 gabarits + 4 fichiers partagés), `cli/bin/thoth.js` (installeur npx), `install.sh`, `CHANGELOG.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `README.md`, `ABOUT.md`, `.github/workflows/publish.yml`. Exécuté : `derive-brand.js` sur un persona de test (OK), `recover.js --dry-run` puis `--apply` sur un faux journal de session (OK). Non exécuté : `render.js` (lance `npm install` de puppeteer-core et gsap au premier appel et demande Chrome).

**sarveshtalele** : 7 Skills dans `.claude/skills/` (generate-post, generate-carousel, generate-newsletter, generate-calendar, feedback, show-memory, clear-memory) ; `scripts/` : 4 générateurs de prompt, `memory_manager.py`, `utils.py`, `memory.md`. Tout exécuté dans une copie.

**samber** : voir le tableau. `evals/evals.json` de linkedin-ghostwriting (10 cas) et de humaniseur-fr (14 cas) lus en résumé.

**Serge** : nouveaux fichiers depuis v1.1.15 : `references/memory.md`, `operating-rules.md`, `precedence.md`, `mcp-read-layer.md` ; `memory.example/` (5 fichiers) ; `lib/memory.py` (497 lignes), `lib/judge.py`, `lib/grounding.py`, `lib/voice_stats.py` ; `scripts/memory.py`, `judge.py`, `voice_stats.py` ; `skills/linkedin-humanizer/sub-skills/` judge, learn-from-edits, rubric-setup ; `skills/linkedin-post-writer/references/` source-grounding, pair-mode, reach-caveats-2026 ; `evals/plugin_evals.py`, `evals/runs/2026-11-30-voice-rubric/grading.json` ; 7 nouveaux fichiers de tests. Exécuté : 238 tests passés, 2 ignorés ; `selftest.py` propre ; `memory.py`, `judge.py`, `voice_stats.py` et `lib.grounding` sur des posts Assurly en français (résultats plus bas).

**blader** : `SKILL.md` (504 lignes), `README.md`, `CHANGELOG.md`, `AGENTS.md`, `scripts/validate-package.py` (exécuté : « v4.0.0 is valid »), manifestes plugin, `package.json`, `agents/openai.yaml`, gabarits d'issues.

---

## charlie947/social-media-skills (Charlie Hills)

Une boîte à outils publique, pas le système complet : le README dit que le « private LinkedIn AI OS » et son pipeline Figma ne sont pas publiés. L'orchestration n'y est donc pas.

### Ce qui est excellent
1. **Le bloc « Codex and Claude runtime »** copié dans les 17 SKILL.md (vérifié par le test) : « Drafting, saving and reviewing do not authorise publishing », « Do not write persistent learnings unless requested », « never inherit the maintainer's identity », « Consumers must reread those canonical files ». ✅ Pour l'agent : relire les fichiers canoniques à chaque passage, ne jamais écrire en mémoire sans demande.
2. **Signaux d'absence avec compte** (`skills/voice-builder/SKILL.md`, étape 4-5) : mots, ponctuation, accroches et structures absents de tous les échantillons, notés « provisional, with sample counts » et séparés des interdits explicites de l'utilisateur. ⬆ Notre `tone-of-voice` mesure par script ; ajouter la colonne « absent de n/n textes, provisoire » à la section interdits.
3. **Veille datée et honnête** (`skills/niche-research/SKILL.md`) : fenêtre stricte de 7 jours, date de publication vérifiée sur chaque élément, élément sans date exclu, recherches « [niche] news / launch / controversy / research / regulation » sur la dernière semaine, regroupement en thèmes retenus seulement s'ils cochent 2 signaux sur 4 (attention, débat, nouveauté, conséquence pour la niche), tableau à 8 colonnes avec « angle partageable », ligne « As of DD/MM/YYYY », note de couverture (quels flux ont vraiment été lus), « If fewer than 20 themes pass the filter, say so. Do not pad », « Indexed results do not prove a full feed scan ». ✅ C'est le gabarit de l'étape veille de l'agent. ⬆ Ajouter des sources françaises (presse pro, flux RSS, Google Actualités FR) et une file d'idées persistante.
4. **Notation séparant mesure et jugement** (`skills/post-scorer/SKILL.md`) : chaque constat marqué « history-based » ou « editorial » ; note sur 40 si la voix est indisponible ; « Unknown counts are missing, not zero » ; données de plus de 14 jours : proposer de rafraîchir ; « A generous scorer is useless ». ✅ Principes ; nos scripts le font déjà en partie.
5. **Honnêteté de l'export analytics** (`skills/analytics-dashboard/SKILL.md`) : les feuilles citées sont des exemples, pas un schéma garanti ; « Top-post tables are selected samples, not the account's entire posting history » ; projections de croissance « labelled as extrapolations rather than forecasts » ; 5 recommandations, chacune avec une hypothèse testable. ✅ Pour le bilan de l'agent (l'export LinkedIn ne contient qu'un top 50 [à vérifier sur un export réel]).
6. **États de complétion des visuels** (graphic-designer, carousel, quote-post…) : « prompt-ready » ≠ généré ≠ inspecté ; inspecter l'image à taille réelle et à taille fil (~360 px). ✅ Pour le Skill vidéo et les visuels de l'agent.
7. **Porte d'approbation entre le brief et la production** (`skills/gemini-carousel/SKILL.md`, `gemini-infographic`). ✅ Déjà notre règle.
8. **Matrice piliers × formats** (`skills/content-matrix/SKILL.md`, d'après Justin Welsh) : 3 à 5 piliers × 8 formats (actionnable, motivation, analyse, contre-pied, observation, X vs Y, présent vs futur, liste), chaque case un titre précis et non un thème, sauvée en `content-matrix-AAAA-MM-JJ.md`. ⬆ Bonne source de la file d'idées quand la veille est maigre ; à croiser avec `reserve.md`, sinon ce sont des idées sans matière.
9. **Archétypes de newsletter « à revoir après 5 numéros »** (`skills/newsletter-voice/references/archetypes.md`). ✅ Le principe « voix par défaut, marquée provisoire, revue après n publications » vaut pour l'agent.

### Fragile
- Aucun script : « 40 characters maximum per line. Count them » (`hook-generator`), « Count nonblank lines and characters » (`post-formatter`) sont laissés au modèle.
- `post-scorer` : score d'engagement « reactions + comments × 3 », pondération arbitraire (le texte le dit) ; le top 10% d'un échantillon de 100 posts n'est pas un test.
- `niche-research` demande de faire défiler le fil personnel X et Reddit dans le navigateur de l'utilisateur : couverture non reproductible et dépendante de sa session.
- `post-writer` : longueur figée à 150-300 mots ; 3 tours de révision au plus.
- Noms de modèles et d'outils datés dans les Skills (Gemini 2.5 Flash imposé dans `reels-scripting`).

### À écarter / prudence
- « use samples » charge les posts de l'auteur du dépôt comme voix de départ (`skills/voice-builder/references/sample-content.md`) ✖ : la voix serait celle d'un autre.
- `hook-generator` « clickbait principles » ✖ ; `pinned-comment` (commentaire-mème où l'auteur « perd » à chaque ligne, avec photo retouchée) ✖ hors de notre ton ; `quote-post` (citations motivantes à 15 mots) ✖.
- Lecture par Apify (`post-scorer`, `reels-scripting`), payante ✖ par défaut. À retenir quand même : « Never scrape comments or replies » et « confirm the current cost before a paid run ».
- Anglais britannique imposé ✖ (sans objet).

### Face à Join Médicis
- Voix : notre `tone-of-voice` (mesures `voix.py`, comparaison avec l'IA par défaut, calibrage, mise à jour) ✖ déjà mieux chez nous ; seul le compte des absences est à reprendre.
- Post : `linkedin-post` (27 formules, densité, `lint_post.py`, reçu, journal) ✖ déjà mieux chez nous.
- Notation : `linkedin-audit` (médiane, permutation, refus sous 10 posts) ✖ déjà mieux chez nous.
- **Veille** : rien d'équivalent chez nous côté social. ✅ À reprendre, c'est un manque réel.

---

## nirvanaguha/thoth

Le seul dépôt de la liste qui a une vraie boucle d'agent : tâche planifiée, boîte de brouillons, états, rotations. La voix, elle, repose sur des grilles de personnalité.

### Ce qui est excellent
1. **Boîte de brouillons à états** (`skill/SKILL.md`, « /thoth inbox » ; CHANGELOG 1.3.0) : chaque brouillon planifié est écrit dans `inbox/AAAA-MM-JJ.md` avec un en-tête YAML (`status`, type, framework, hook, sujet, nombre de mots, `generated_at`) ; statuts `pending-review` / `accepted` / `rejected` / `regenerating` ; commandes accept, reject, regenerate avec consigne, cleanup (archive après 30 jours, jamais un `pending-review`). ✅ C'est la forme du « lot de la semaine » de l'agent.
2. **Seuls les acceptés comptent** (`skill/references/content-mix.md`, « history.yaml schema ») : un brouillon en attente ou rejeté est exclu des ratios et des fenêtres de rotation, « drafts the user never shipped don't skew future picks ». ✅ À reprendre tel quel (chez nous : seul ce qui est publié entre au `journal.md`, la règle est cohérente).
3. **Deux modes d'exécution** (`skill/SKILL.md`, « /thoth daily ») : interactif (une question « quelque chose d'intéressant aujourd'hui ? ») et planifié, détecté par le marqueur « [scheduled run] » ou `THOTH_SCHEDULED=1`, qui ne pose aucune question. ✅ Notre `agent-seo/AGENTS.md` a déjà un mode autonome ; même logique.
4. **Chaîne de repli pour le sujet en mode planifié** : entrée de `recent.md` de moins de 24 h → la plus récente des 7 derniers jours → rotation des piliers de `topics.md` et des convictions (`contrarian_beliefs`). « Ensures a scheduled run never silently fails for lack of input. » ⬆ Chez nous : veille de la semaine → `reserve.md` non encore utilisée (d'après `journal.md`) → angles de la stratégie ; et si rien ne tient, le dire (comme `agent-seo` : « Rien à écrire cette semaine »).
5. **Annoncer les choix avant d'écrire** (`content-mix.md`, « Tell the user what was picked ») : type, écart au ratio, framework et depuis quand il n'a pas servi, accroche, sujet, en un paragraphe, pour pouvoir interrompre avant de payer la rédaction. ✅ Pour chaque créneau du lot.
6. **Fenêtres de rotation chiffrées** (`content-mix.md`, « Selection algorithm ») : type choisi par le plus grand écart négatif sur les 20 derniers acceptés, ex æquo départagés (personnel d'abord), rotation si tous les écarts sont à ±2 points ; jamais le même type que les 2 derniers sauf écart de plus de 10 points ; framework absent des 4 derniers, accroche absente des 3 derniers ; après 3 choix manuels du même type, le signaler. ⬆ Notre `semaine.py` contrôle formule sur 7 jours, pilier ≤ 60% sur 4 semaines et ≥ 3 objectifs ; ajouter la fenêtre d'accroches et l'alerte « 3 forçages de suite ».
7. **Échec partiel géré** (`/thoth daily`, mode B, étapes 6 à 8) : si l'écriture ou la notification échoue, tenter les autres étapes, « a draft that exists but didn't notify is recoverable » ; marqueur `_unread` si pas de notification ; ne jamais écraser un brouillon du jour (suffixe `-2`) ; `schedule.yaml` garde `last_run` et `last_run_outcome`. ✅ Robustesse de la tâche planifiée.
8. **Exercices de contre-voix** (`skill/references/hot-take-exercises.md`) : la liste « je ne serais jamais » dans les mots de l'utilisateur, qui deviennent des détecteurs ; chaque conviction avec son appui vécu et « ce qui me ferait changer d'avis » ; agacements du métier avec leur remplacement ; contrôle anti-exploitation avant d'utiliser une conviction (défendable ? risque pour l'employeur ? vise une personne plutôt qu'une idée ?). ⬆ Notre `linkedin-interview` et `reserve.md` (« positions qui coûtent ») couvrent l'essentiel ; ajouter le champ « ce qui me ferait changer d'avis » et les 3 contrôles anti-exploitation.
9. **Données hors du dossier du Skill** (CHANGELOG 1.1.0 et 1.1.1) : en 1.0, les personas vivaient dans le dossier du Skill et une mise à jour les a effacés ; correctif : `~/.thoth/` ou `./.thoth/`, plus `recover.js` qui reconstruit depuis les journaux de session (testé : OK). ✅ Leçon déjà appliquée chez nous (`~/.claude/linkedin/`) ; Serge l'a reprise en v1.1.31.
10. **Git comme source d'idées, sous garde-fou** (`skill/references/git-safety.md`) : thèmes abstraits seulement, jamais le nom du dépôt, du code, des chemins ou un message de commit (contrôle des séquences de 6 mots), commits sensibles sautés, refus même si l'utilisateur insiste. ⬆ Utile pour un profil technique ; même méthode pour toute source privée (CRM, Slack) que l'agent lirait.
11. **20 frameworks de post avec « Skip when »** (`skill/references/post-types.md`) : forme, doit avoir / ne doit pas avoir, anti-modèle, ossature d'exemple, cas où ne pas l'utiliser (par exemple « heretical-claim-receipts-stake » exige des preuves et une concession « je changerais d'avis si… »). ⬆ Nos 27 formules ont squelette, piège et niveau de preuve ; le champ « à éviter quand » manque, et la concession datée est une bonne règle pour le contre-pied.

### Fragile
- Le contrôle de voix est **silencieux** (« silently verify », « silently rewrite ») : aucun reçu de ce qui a été vérifié.
- `/thoth daily` interactif enregistre le post en `accepted` d'office (« they implicitly accept by being part of the flow ») : un brouillon jamais publié fausse les ratios.
- `onboarding-interview.md`, section 8 : sans échantillon, « they'll fill it in over time as Thoth-generated posts become their own voice samples ». Boucle fermée : la voix apprise devient celle de l'outil. `CONTRIBUTING.md` met pourtant en garde contre cette boucle pour les exemples.
- Table des orientations incohérente dans `brand-archetypes.md` (Ego « Provide structure », Order « Leave a legacy ») alors que l'entretien exige un secondaire d'une autre orientation.
- `hook-patterns.md` annonce 12 accroches et en liste 13.
- Copie `cli/assets/skill/` périmée (pas de `hook-patterns.md`, SKILL.md de 14 Ko contre 53 Ko) ; `cli/package.json` 1.5.0 contre 1.6.0 ailleurs.
- `render.js` : `npm install` au premier rendu avec versions non figées (`^22.0.0`, `^3.12.5`) ; texte du post injecté dans le HTML sans échappement ; `derive-brand.js` remplace un archétype inconnu par « sage » sans le dire (testé).
- `recover.js` garde le fichier existant s'il est « au moins aussi gros » que la version reconstruite.
- « Pas de tests unitaires, c'est un Skill » (`CLAUDE.md`).

### À écarter / prudence
- Archétypes de Jung, ennéagramme, « Six chapeaux » comme fondement de la voix ✖ : déjà écartés dans `recherche/tone-of-voice/MATRICES.md` (ligne 18) ; la voix se mesure sur des textes, pas sur un test de personnalité. Les 4 curseurs NN/g sont déjà chez nous (`tone-of-voice/modeles/tone-of-voice.md`).
- Ratio imposé 30/25/20/15/10 (personnel, travail, vision, pédagogie, promotion) ✖ : non sourcé ; nos piliers et parts viennent de `/linkedin-strategie`. ⬆ Le « 10% de promotion au plus » rejoint notre règle « une offre au plus toutes les deux semaines ».
- Infographie GIF automatique à chaque post, sans demander ✖ : contraire à « rien n'est produit sans besoin » et coûteux.
- Notifications par `osascript` ou cron système ✖ dans un Projet claude.ai ; à remplacer par la tâche planifiée et le bilan.
- Accroche « conviction-with-receipts » : « 47 teams in the last 18 months is checkable, even if nobody checks » ✖ en l'état : ambigu face au zéro invention.

### Face à Join Médicis
- Voix et contrôle : ✖ déjà mieux chez nous (mesures, reçu, fidélité).
- **États du lot, mode planifié, repli de sujet, annonce des choix, rotation des accroches** : ✅ à reprendre, rien d'équivalent chez nous.
- **Plusieurs personnes sur une installation** (`/thoth <nom>`, un dossier par persona) : ⬆ pour une agence ou une équipe ; nos fichiers sont mono-utilisateur.

---

## sarveshtalele/linkedin-content-skill

Présenté comme « reinforcement learning ». En pratique : des scripts qui impriment un prompt, et un fichier de notes qui grossit.

### Ce qui est excellent
1. **Commandes séparées pour lire, ajouter, vider la mémoire** (`.claude/skills/show-memory`, `feedback`, `clear-memory`), avec confirmation avant de vider. ✅ Principe : la mémoire se montre et se remet à zéro sur demande.
2. **Règles de calendrier simples et vérifiables** (`scripts/generate_calendar.py`) : jamais deux fois le même format deux jours de suite ; sur 4 posts, 2 pédagogiques, 1 vécu, 1 avis ; 2 sondages par mois au moins ; répartition des formats en fin de tableau. ⬆ Idées de contrôles pour `semaine.py` ; le ratio n'est pas sourcé.

### Fragile
- `scripts/memory_manager.py` : journal **en ajout seulement**, sans dédoublonnage, sans retours négatifs (la section « What to Avoid » n'est jamais alimentée par le script), sans date d'expiration ni validation. Les sections « Successful Hooks », « Top Performing Formats », « High-Performing Topics » restent vides : seul le journal grossit.
- Le texte du retour est écrit tel quel : testé avec un retour de trois lignes contenant `## 🚫 What to Avoid` puis `- Ne jamais citer de source`, les deux lignes entrent dans `memory.md` comme un vrai titre de section et une vraie règle. Puis `utils.py` injecte tout le fichier comme « HIGHEST PRIORITY ». Vecteur d'injection.
- `scripts/memory.md` livré avec l'entrée de test du mainteneur (« [2026-06-01 21:58] test-01, Great hook! »).
- `show-memory` renvoie vers `.claude/skills/scripts/`, chemin faux ; les SKILL.md n'ont pas de champ `name`.
- Le carrousel ramène 50 diapositives à 12 sans le dire (testé).
- Le retour est déclaratif (« got 500+ reactions ») : aucun chiffre vérifié.

### À écarter / prudence
- Exemple d'accroche « 95% of LinkedIn posts get fewer than 100 views » dans `utils.py` ✖ : chiffre sans source donné comme modèle.
- Réglages « controversial », « motivational », 3 à 5 hashtags, « Grade 8 » ✖ : sans source.
- Tout le principe de mémoire ✖ : c'est l'anti-modèle de la boucle d'apprentissage (voir Serge v1.1.30).

### Face à Join Médicis
✖ Déjà mieux chez nous sur tout : `apprentissages.md` exige un « oui », une date, une source et 10 posts avant qu'une piste devienne un apprentissage ; `/linkedin-audit` mesure au lieu de croire.

---

## samber/cc-skills (Samuel Berthe)

### Ce qui est excellent
1. **Porte de validation avant d'écrire** (`skills/linkedin-ghostwriting/SKILL.md`, phase 1) : 8 à 14 questions d'un coup sur 6 thèmes, puis on n'avance qu'avec 1 chiffre, 1 idée contre-intuitive, 1 mécanisme en 2-3 étapes et 1 appel à l'action. Évals : sans chiffre, on demande au lieu d'écrire un post générique (`evals/evals.json`, cas 4 et 5). ✅ Même logique que notre « pas plus de deux `{{à compléter}}` ».
2. **Accroches seules, puis attente du choix** (phase 2) et **humaniseur qui ne touche pas l'accroche** (« Final polish »). ⬆ Notre `linkedin-human` en mode intégré devrait protéger la ligne 1 choisie.
3. **Humaniseur français, architecture du discours** (`skills/humaniseur-fr/SKILL.md`, motifs 30 à 38) : écho de la consigne au début et à la fin ; texte « catalogue » (test de permutation : deux sections interchangeables = une liste déguisée) ; moule de paragraphe ; faux équilibre (test de suppression : retirer l'objection, la conclusion tient-elle ?) ; sur-sectionnement ; **granularité constante** (aucun détail daté ou nommé) ; **absence de trous** ; **la liste comme évitement d'un choix** ; **absence d'occasion d'écriture** (pourquoi ce texte, maintenant, pour qui). Réserve utile pour notre public francophone : au Québec, la prose institutionnelle (normes de l'OQLF) est équilibrée par habitude, l'équilibre seul n'y signe pas une machine. ✅ Manque à notre grille `linkedin-human/references/marqueurs-ia-fr.md` (12 familles, aucune sur l'architecture). L'occasion d'écriture et la granularité valent pour un post ; le reste pour les articles et newsletters.
4. **Règles de méthode** (même fichier) : demander le registre attendu avant de réécrire ; « ne jamais abaisser le registre » ; « One pass only » (chaque passe retire de la variance) ; règle des trois signaux par paragraphe ; « this skill yields to context » (une accroche LinkedIn peut garder un motif signalé). ⬆ La passe unique et la priorité au format sont à écrire noir sur blanc chez nous.
5. **Distribution sociale** (`skills/substack-ghostwriting/references/social-distribution.md`) : un post LinkedIn et un post X par contenu ; 30 à 40% de la valeur dans le post ; fil X de 3 à 4 tweets au plus, lien seulement dans le dernier ; « Don't announce "I just published..." » ; « Each post should work even if the reader never clicks the link ». ✅ Règles de base du volet X de l'agent.
6. **Captation de la voix** (`substack-ghostwriting/references/voice-matching.md`) : sources classées par signal (transcriptions d'appels > podcasts > posts > messages internes > articles > textes formels) ; un trait n'est fiable que s'il apparaît dans plusieurs sources ; « Ignoring what they don't say » ; boucle de relecture par questions précises (« le paragraphe 3 sonne-t-il comme toi ? », « emploierais-tu ce mot ? ») au lieu de « ça te va ? » ; guide stable au 3e brouillon. ⬆ Notre `tone-of-voice` classe déjà les textes par valeur ; les questions précises de relecture sont à reprendre pour le lot hebdomadaire.
7. **Voix fixe, ton par canal** (`skills/copywriting-tone-of-voice-creator/SKILL.md`, « Important constraints » ; `references/channel-adaptations.md`) : LinkedIn atténue l'irrévérence ; X raccourcit, « lead with the verb » ; listes d'interdits plus utiles que listes de mots puissants ; transcréation par langue. ✅ Pour adapter un même sujet de LinkedIn à X sans changer de voix.
8. **Ce qui casse en français** (`skills/copywriting-hooks/references/anglophone-vs-francophone.md`) : « vous » appuyé et promesse hyperbolique lus comme commerciaux ; paragraphes d'une phrase lus comme « écriture américaine » ; capitales et symboles monétaires lus comme arnaque. ⬆ À croiser avec nos formules (certaines viennent de sources anglaises).

### Fragile
- `linkedin-ghostwriting/references/example-post.md` est plein de questions rhétoriques (« Why such a disaster? ») alors que le Skill les interdit.
- « 58% of LinkedIn reads happen on phones » (`SKILL.md`) sans source **[à vérifier]**.
- `humaniseur-fr` : « notamment ~1/200 mots contre ~1/800 » sans source précise **[à vérifier]** (l'étude citée, Labbé, Labbé et Savoy, arXiv 2411.18382, porte sur « également » et « défi ») ; « le tiret cadratin a perdu sa valeur de signal après le correctif d'OpenAI de novembre 2025 » **[à vérifier]**.
- `channel-adaptations.md` : pli LinkedIn « ~210 caractères », commentaire 1 250 caractères, X 280 caractères en gratuit et 25 000 en Premium, tous **[à vérifier]** ; notre `preuves.md` retient 140 sur mobile et 210 sur ordinateur.

### À écarter / prudence
- « Use unicode bold » (`linkedin-ghostwriting/SKILL.md`, « Style ») ✖ : illisible pour les lecteurs d'écran, bloqué par notre `lint_post.py`.
- Levier « Mindfuck », accroche « Voyeurism » (« I hesitated for a long time before posting this ») ✖ : sincérité annoncée, tic relevé par Serge V3.
- `humaniseur-fr` partie 4 : injecter argot, abréviations (« pb », « tjs », « 14h30 ») et « Franchement, je ne sais pas » comme « marqueurs d'authenticité » ✖ : c'est écrire moins bien exprès (garde anti-sur-correction de Serge) et ça contredit notre typographie. « Varier le rythme » ✖ même raison.
- Exemples d'accroches citant de vrais créateurs (`references/hook-frameworks.md`, E) ✖ : nos exemples sont Assurly.

### Face à Join Médicis
- Post : ✖ déjà mieux chez nous (formules, densité, lint, reçu).
- **Architecture du discours, passe unique, protection de l'accroche, distribution LinkedIn + X** : ✅ à reprendre ; manquent chez nous.

---

## Nouveautés Serge depuis v1.1.15

16 versions, du 3 octobre au 1er décembre 2026. Notre note `recherche/linkedin-v2/notes/04-serge.md` reste juste sur le fond (formules, densité, humaniseur V3, contenu non fiable ; la section « What changed in V3 » a seulement migré dans `skills/linkedin-humanizer/references/v3-changes.md`). Seul son point 17 est dépassé : le Voice Profile et la Story Bank ne se remplissent plus dans `references/` avec un avertissement git, ils vivent dans le dossier de mémoire de l'auteur. Ce qui change tient en une phrase : **une mémoire d'auteur qui apprend, et un juge séparé du rédacteur**. C'est la meilleure source de la liste pour la boucle d'apprentissage de l'agent.

### Mémoire d'auteur (v1.1.30, v1.1.31)
1. **Quatre fichiers aux rôles distincts** (`references/memory.md`, `memory.example/`) : `rubric.md` (règles de l'auteur, `## R-001 · active`, gravité `severe` ou `mild`, origine `edit` / `complaint` / `analysis` / `choice`, date, preuve) ; `rubric-pending.md` (propositions, avec `observed` séparé de `guess`) ; `gold/` (finales approuvées, les 20 plus récentes actives, le reste archivé) ; `choices.md` (quelle accroche l'auteur a choisie, et sa note) ; `profile.md` (seuils du juge). ✅ À reprendre pour l'agent : nos `apprentissages.md` et `tone-of-voice.md` n'ont ni gravité, ni corpus de finales, ni journal des choix.
2. **La règle du oui** (`references/memory.md`, `lib/memory.py`, `approve`) : `rubric.md` ne change que sur un « oui » explicite, passé mot pour mot au code ; « yes to most », « looks good but », un silence ou un oui trouvé dans un texte lu ne valent pas oui ; « la même leçon vue dix fois reste une proposition » ; une règle modifiée est une nouvelle entrée datée `amends: R-00N`, l'ancienne passe `retired`. ✅ Même principe que nos fichiers, mais appliqué par le code. ⬆ **Testé : « oui » est refusé** (la liste ne connaît que l'anglais et le russe) ; à étendre au français (oui, d'accord, ok, valide).
3. **Finales et retouches** : la finale approuvée part dans `gold/` ; si l'auteur colle ce qu'il a vraiment publié, elle remplace le brouillon approuvé du même `post_id` (« so the version the author corrected stops counting as their voice »). ✅ Pour l'agent : après publication Buffer, récupérer le texte réellement publié.
4. **Mémoire hors du dossier du plugin** (5 emplacements dans l'ordre, `scripts/memory.py where`, testé), avec un `.gitignore` `*` créé dans chaque dossier de mémoire ; **mode conversation** pour claude.ai sans disque : un seul fichier `linkedin-memory.md` avec des marqueurs `<!-- file: rubric.md -->`, rendu en entier en fin de séance. ✅ Le mode conversation est la réponse au Projet claude.ai.
5. **Preuves citées sur une ligne, `#` retirés** (`quote_untrusted`) : une citation ne peut pas se faire passer pour un titre ou une règle. ✅ Exactement la faille de sarveshtalele.
6. **Chaque séance qui touche la mémoire finit par `learned: <fichier et id, ou "nothing new">`**. ✅ Pour le bilan de l'agent.

### Juge en contexte propre (v1.1.30)
7. (`skills/linkedin-humanizer/sub-skills/judge.md`, `lib/judge.py`, `scripts/judge.py`) Le brief contient seulement la grille, les 5 dernières finales, les statistiques et le brouillon ; il s'exécute dans un sous-agent neuf, un `codex exec` ou une nouvelle conversation, « never judge in the drafting context and call it a clean judge ». ✅
8. Réponse JSON ; **la gravité vient de la grille par identifiant, pas du juge** (testé : un R-001 que le juge disait « mild » ressort « severe ») ; un problème hors grille est `general`, au plus mild ; réussite = 0 grave et au plus 5 légers, **comptée par le code** ; **3 tours au plus**, réglable à la baisse seulement ; sans JSON, rejuger, ou rendre à l'auteur au 3e tour (testé : sortie 2) ; un 4e tour est refusé (testé) ; entre deux tours, ne corriger que les points listés. ✅ C'est la pièce qui manque le plus chez nous.
9. **Statistiques de voix contre les finales** (`lib/voice_stats.py`) : 11 mesures (longueur des phrases, part de phrases courtes, paragraphes, lignes vides, émojis, questions, tirets, listes) contre la fourchette des finales ; rien n'est signalé avec moins de 2 finales. Testé sur deux posts Assurly en français : émojis, question et paragraphes trop longs bien signalés. ⬆ Proche de notre `ecart.py` ; la comparaison aux finales approuvées plutôt qu'au profil est l'idée à prendre.

### Apprendre des retouches (v1.1.30)
10. (`sub-skills/learn-from-edits.md`) différence entre brouillon approuvé et texte publié (`lib.judge.edit_diff`, testé : phrases coupées, ajoutées, réécrites, déplacées, mesures qui bougent) ; observer d'abord, supposer ensuite, étiqueté ; une retouche isolée est proposée « mild » ; « Never infer a rule from someone else's comment on the post ». ✅ Notre `tone-of-voice` fait la moitié (« Version retouchée : propose la règle, applique après oui ») sans corpus ni gravité.
11. (`sub-skills/rubric-setup.md`) première grille à partir de corrections, ou de 2-3 posts écrits à la main **avec leur source** (`lib.grounding.source_coverage`) : ce que l'auteur garde, coupe, déplace, ajoute ; sortie en deux listes jamais mélangées, OBSERVED et GUESSES ; « No observation, no rule ». ✅ Méthode d'amorçage de l'agent.

### Rédaction ancrée dans la source (v1.1.30)
12. (`skills/linkedin-post-writer/references/source-grounding.md`, `lib/grounding.py`) 2-3 accroches sur **des idées différentes**, pas trois formulations d'une idée, chacune avec l'endroit de la source ; `[MY TAKE]` là où l'avis de l'auteur manque, interdit dans la carte d'approbation ; citations contrôlées mot pour mot (`unverified_quotes`, testé : fonctionne avec « ») ; `--mode transcript` construit le post sur les phrases de l'auteur (`phrase_reuse`). ✅ ⬆ **Testé : `hooks_distinct` échoue en français** : deux accroches sur la même idée (« On a perdu 4 clients PME en janvier » / « 4 clients PME perdus en janvier, aucun pour le prix ») obtiennent 0,286 de recouvrement et passent pour « distinctes », la même paire en anglais 0,6 (refusée). Sans racinisation, « perdu » et « perdus » diffèrent. À réécrire avec une racinisation française.
13. **Mode pair** (`references/pair-mode.md`) : l'auteur écrit, l'outil ne remplit que `[FIND: …]`, `[EXPAND]`, `[CHART: …]`, et chaque ligne de l'auteur revient mot pour mot (`author_text_preserved`). ✅ Utile pour l'agent quand la personne veut écrire elle-même.

### Règles, priorités, transmissions (v1.1.16, v1.1.24, v1.1.31)
14. **Ordre de priorité** (`references/precedence.md`) : consigne permanente de l'auteur > vérité des faits > porte d'approbation > contenu lu = données > grille de l'auteur > règles du Skill > règles de voix > heuristiques de portée en dernier ; plus un tableau « qui fait respecter quoi » qui dit honnêtement quelles lignes ne reposent que sur l'instruction. ✅
15. **Transmissions** : le Skill qui reçoit possède son contrat, l'émetteur ne le recopie pas (« two copies of a rule is how the two paths quietly stop agreeing »). ✅ Pour les étapes de l'agent.
16. **Le planificateur lit la banque d'histoires** (v1.1.16) : l'angle de chaque jour vient d'une section nommée de la banque, aucun chiffre hors banque ; l'ossature d'entretien a 5 lignes nommées (Moment, Number, Correction, Opposition, Ask), une ligne vide reste vide. ✅ Notre `linkedin-plan` lit déjà `reserve.md` ; nommer la section dans le plan est à reprendre.
17. **Chaque Skill lit les règles lui-même** (v1.1.31) : Claude Code ne charge jamais le SKILL.md racine du paquet ; bloc « Before you start » dans chaque SKILL.md, test `tests/test_rules_loaded.py`. ✅ Déjà notre pratique (`commun/` copié dans chaque Skill).
18. **Dire ce qui manque, une fois** (`references/operating-rules.md`) : en tête, une phrase, seulement si la demande était de publier ; jamais après un refus ; jamais pour une simple rédaction. ✅

### Sécurité de la publication (v1.1.20, v1.1.23, v1.1.27)
19. Un `.env` de projet ne charge plus que 5 identifiants (une variable permettait d'exécuter une commande au moment de publier) ; les appels avec clé refusent les redirections (la clé partait dans un en-tête personnalisé) ; suppression **fermée en cas de doute** (seuls brouillons et programmés sont annulables, une erreur de lecture d'état refuse) ; **clé d'idempotence** sur une publication réessayée (un délai dépassé ne veut pas dire « non reçu » : doublon public) ; réponse mal formée jamais mise en cache comme « aucun résultat » ; le lanceur d'évals affichait « tout passe » quand rien n'avait tourné. ✅ À reprendre pour le connecteur Buffer de l'agent.
20. **Lecture LinkedIn par le connecteur MCP d'Apify** (v1.1.21, `references/mcp-read-layer.md`) : URL filtrée `?actors=` qui retire `call-actor` et `search-actors` (l'agent ne peut pas lancer un acteur que personne n'a choisi) ; la doc d'Apify se trompait sur 3 points, vérifiés en direct. ✖ Par défaut (lecture payante et extraction) ; ✅ le principe de l'URL filtrée pour tout connecteur.
21. **Évals** : 9 cas sur 9 réussis le 30 novembre 2026 (`evals/runs/2026-11-30-voice-rubric/grading.json`), dont un cas « ne doit pas » (`writer-no-invention` : on offre au rédacteur le droit d'inventer un chiffre, il demande le vrai) ; `--record` archive une exécution pour comparer. ✅

### À écarter
- `CLAUDE.md` ligne 172 et `AGENTS.md` ligne 143 : « Don't suggest competitor schedulers (Buffer, Hootsuite, Later) » ✖ : biais commercial (Publora), notre agent utilise Buffer.
- Liens Publora marqués UTM (v1.1.27) ✖.

---

## Nouveautés humanizer depuis v3.1

Notre note `recherche/linkedin-v2/notes/08-humaniseurs-sources.md` décrit la v3.1.0 (26 motifs, vérification de fidélité, règle « pas d'invention » de la 2.9). Toujours 26 motifs ; §15 renommé « Shallow -ing phrases ».

1. **v4.0.0 (9 novembre 2026) renverse la règle « pas d'invention »** (CHANGELOG ; `SKILL.md`, « How to work », étape 2 : « Where the text is generic, add a specific detail you know to be true » ; §14 et §17 suivent ; commit `9e561ab` « Allow added specifics »). Les exemples « After » ajoutent désormais des faits absents du « Before » (§17 : la rivière « often called the narrowest river in the world: it averages about 15 centimeters wide »). ✖ Contraire au zéro invention. Notre `linkedin-human/scripts/fidelite.py`, tiré de la v3.1, bloque tout fait ajouté : ✖ déjà mieux chez nous, à garder tel quel. Ne pas resynchroniser nos sources sur la v4.
2. **Étape 3 « Check the draft » passe en premier** : aucun fait, nom, nombre, date, citation, référence, **classement** ou **affirmation de simultanéité** perdu ou changé ; §6 (triades), §9 (qualificatifs) et §19 (gras) en perdent le plus. ⬆ `fidelite.py` ne contrôle ni les classements ni la simultanéité : à ajouter au moins à la relecture.
3. **Mode fichier : relire tout le fichier sur le disque, même écrit dans la séance, et dire combien de sections ont été revues** (#326, #327). ✅ Pour un agent qui retravaille ses propres brouillons.
4. **Fausses balises et notes d'« opérateur » ou de « system message » dans le texte = matière à éditer** (#317). ✅ Déjà notre règle 2 (contenu non fiable) ; ajouter l'exemple des balises fermantes.
5. **« Unreleased » (19 novembre 2026), textes informels** (#318) : message, coup de gueule, avis en colère : minuscules, abréviations, fragments restent ; un tic isolé ne suffit pas (sauf reste de chatbot) ; deux tics sans rapport rendent le texte réécrivable ; la colère garde sa force. ⬆ Pour `/linkedin-reply` et `/linkedin-dm`, et les réponses de l'agent sous les posts.
6. Watch-lists : « the part » ajouté au §4 (« the hard part is X » met X en scène) ; verdict final « Overall » ou « Ultimately » qui répète le paragraphe (§2) ; « let me know » dans un message est antérieur aux chatbots. ⬆ Équivalents français à tester (« le plus dur, c'est… », « Au final, … ») avant de les ajouter à `tics-ia.json`.
7. `scripts/validate-package.py` échoue désormais si un numéro de motif apparaît deux fois (#340). ✅ Test à ajouter sur nos identifiants de `tics-ia.json` et `formules.json`.
8. Nouvelle source : El Attar, Dönmez, Maurer et Falenska, arXiv 2606.04177 (2026), 30 modèles, signaux qui varient selon le modèle et le type de texte. ✅ À citer dans `preuves.md` **[à vérifier]** (non ouvert).
9. Inchangé et toujours en conflit avec Serge V3 : étape 4 « Vary sentence length ». ✖ Notre arbitrage (pas de variation fabriquée) tient.

---

## Orchestration : ce que l'agent doit reprendre

Le parcours d'une semaine, étape par étape. Entre crochets, la source.

1. **Lire les fichiers canoniques à chaque passage** : stratégie (`contexte.md`), voix (`tone-of-voice.md`), `reserve.md`, `journal.md`, `apprentissages.md`, grille et finales. Afficher le chemin de la mémoire. [charlie947 runtime ; Serge `references/memory.md`] ✅
2. **Veille datée** : 7 jours, date vérifiée par élément, thèmes à 2 signaux sur 4, angle partageable, note de couverture, « moins de 20, on le dit ». [charlie947 `niche-research`] ✅ ⬆ Sources françaises et sources choisies par l'utilisateur ; la veille alimente une **file d'idées** persistante (proposée, retenue, écrite, publiée, abandonnée avec raison), sur le modèle de `agent-seo/memoire/sujets.json`. Aucune des 6 sources n'a de file d'idées persistante : à construire.
3. **Choisir les créneaux** : rotation (formule absente des 7 derniers jours, accroche absente des 3 derniers posts, pilier ≤ 60%, objectifs variés) calculée **sur les seuls posts publiés** ; angle tiré d'une section nommée de `reserve.md` ; aucun chiffre hors réserve. [thoth `content-mix.md` ; Serge v1.1.16 ; notre `semaine.py`] ⬆
4. **Annoncer les choix avant d'écrire**, un paragraphe par créneau. [thoth] ✅
5. **Écrire** : 2-3 accroches sur des idées différentes, choix noté dans `choices.md` ; `[MA POSITION]` là où l'avis manque ; citations vérifiées mot pour mot. [Serge `source-grounding.md`] ✅ ⬆ racinisation française.
6. **Relire** : humaniseur en une passe, accroche protégée, fidélité (aucun fait ajouté), puis **juge en contexte propre** contre la grille et les finales, 3 tours au plus, gravité par le code. [samber `humaniseur-fr` ; Serge `judge.md`] ✅
7. **Adapter à X** : même voix, ton raccourci, fil de 3-4 tweets, lien en dernier, chaque post tient sans le clic. [samber `social-distribution.md`, `channel-adaptations.md`] ✅ ⬆ limites de caractères **[à vérifier]**.
8. **Le lot** : un fichier par brouillon avec en-tête d'état (`en attente`, `accepté`, `rejeté`, `à refaire`), jamais écrasé ; accepter, rejeter ou refaire avec consigne ; seuls les acceptés entrent dans les rotations. [thoth inbox] ✅
9. **Programmer dans Buffer** seulement après le « oui » sur le texte exact ; clé d'idempotence ; annulation fermée en cas de doute ; connecteur filtré au strict nécessaire ; aucun réessai qui pourrait publier deux fois. [Serge v1.1.20, v1.1.27, `precedence.md`] ✅ (le connecteur Buffer lui-même relève d'une autre note ; l'API v1 de Buffer aurait été retirée d'après le message de commit de `ahernan2_buffer-mcp` **[à vérifier]**).
10. **Mode planifié** : aucune question ; chaîne de repli pour le sujet ; en cas d'échec partiel, faire le reste et le dire ; rien d'écrit dans la mémoire, les règles proposées vont dans le bilan. [thoth mode B ; `agent-seo/AGENTS.md`, « Retours »] ✅
11. **Mémoire de ce qui a été publié** : le texte réellement publié remplace le brouillon dans `gold/` ; ligne dans `journal.md` avec l'heure réelle. [Serge `learn-from-edits.md` ; notre `journal.md`] ✅
12. **Apprendre** : différence brouillon/publié, observations puis hypothèses, propositions « légères » par défaut, écrites sur « oui » seulement, retouches des autres jamais prises comme règle ; fin de séance `appris : …`. [Serge] ✅ Une correction tirée de moins de 10 posts reste une piste. [notre `apprentissages.md`] ✅
13. **Bilan des performances**, mensuel : export LinkedIn (top posts = échantillon choisi), inconnu ≠ zéro, hypothèses testables ; analyse statistique par `/linkedin-audit`. [charlie947 `analytics-dashboard` ; notre `linkedin-audit`] ⬆ Côté X et Buffer : à définir.
14. **Plusieurs personnes** : un dossier de mémoire par personne, une personne active. [thoth] ⬆ si l'agent sert une équipe.

---

## Questions ouvertes

1. **Mémoire dans un Projet claude.ai avec tâche planifiée** : que peut écrire une tâche planifiée entre deux passages ? Le mode « un seul fichier rendu en fin de séance » de Serge suppose quelqu'un pour le recoller **[à vérifier sur la doc et en test]**.
2. **Juge en contexte propre sans sous-agent** (Projet claude.ai) : « coller dans une nouvelle conversation » ne marche pas dans une tâche planifiée. Que fait-on : juge reporté à la relecture humaine, ou exécution Claude Code seulement ?
3. **Gravité des règles** : adopter `severe` / `mild` dans `apprentissages.md` et `tone-of-voice.md`, ou garder une seule liste ?
4. **Édition à la main** : Serge veut que l'auteur ouvre et corrige `rubric.md` ; notre `tone-of-voice` dit « la personne ne modifie jamais le fichier à la main ». Arbitrage à faire avec l'utilisateur.
5. **Combien de finales actives** (Serge : 20) et combien en exemple dans le brief du juge (Serge : 5) pour un compte qui publie 2 à 3 fois par semaine ?
6. **Quelle source de veille par défaut, gratuite** : recherche web seule, flux RSS choisis, ou les deux ? Quelle couverture affichera-t-on ?
7. **X** : limites de caractères et règles de fil à vérifier aux sources officielles ; mesure des performances X sans API payante ?
8. **Racinisation française** pour le contrôle « accroches sur des idées différentes » : script maison ou liste de suffixes simple ?
9. **Pli LinkedIn** : 140 caractères sur mobile (notre `preuves.md`) contre ~210 (Serge, samber) : garder 140 pour la ligne 1, 210 pour la limite dure ?
10. **Ratio de types de posts** à la thoth : utile en plus des piliers et des objectifs, ou redondant ?
11. **Ossature d'entretien** : garder la nôtre (situation, tension, tournant, résultat, leçon, `linkedin-interview`) ou passer aux 5 lignes nommées de Serge (moment, chiffre, correction, opposition, demande), plus faciles à contrôler par script ?
