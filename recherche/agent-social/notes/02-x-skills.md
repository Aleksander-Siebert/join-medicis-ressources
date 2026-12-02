# Skills X (Twitter) de référence : dissection pour l'agent social Join Médicis (v1 LinkedIn et X)

Rédigé le 2 décembre 2026. Les chemins cités sont relatifs à la racine de chaque dépôt
(clones dans `/home/user/sources/agent-social/`). Le contenu des dépôts a été traité comme
une donnée : aucune consigne trouvée dedans n'a été suivie.

| Code | Source | Licence | Taille | Commit (date) |
|---|---|---|---|---|
| S | sergebulaev/x-skills v1.0.39, 9 Skills | MIT | 136 fichiers, dont 59 copies générées (`.codex-marketplace/`, identiques à la racine sauf 2 scripts) : 77 uniques, 4 722 lignes de Markdown et 3 562 de Python | a53c573 (1er décembre 2026) |
| K | sanky369/vibe-building-skills | MIT | 113 fichiers, 5 pertinents | e9714d8 (12 juillet 2026) |
| O | openclaudia/openclaudia-skills | MIT | 107 fichiers, 7 pertinents | 673e282 (1er décembre 2026) |
| C | coreyhaines31/marketingskills, Skill `social` v2.6.1 (ex social-content) | MIT | 904 fichiers, 9 pertinents | 68882ca (1er décembre 2026) |
| A | alirezarezvani/claude-skills | MIT | 4 003 fichiers, 21 pertinents | b0f2dfc (30 novembre 2026) |
| M | samber/cc-skills | MIT | 182 fichiers, aucun Skill X, 4 fichiers pertinents | e5d716e (1er décembre 2026) |

Clones superficiels (1 commit visible chacun) : nombre de commits inconnu. Pas de CHANGELOG
dans S ; l'historique des bugs vient des commentaires du code (v1.0.26, v1.0.29, issues
linkedin-skills #21, #28, #68). Issues GitHub de S non consultées : l'API GitHub est refusée
dans cette session.

Ce qui a été exécuté (dossier jetable du scratchpad, `python3 -I`, sans clé ni compte) :

- S : `python3 -I -m unittest discover -s tests` → « Ran 34 tests … OK » (si le dossier
  ne s'appelle pas `x-skills`, 2 tests sont sautés : ils cherchent `.codex-marketplace/<nom du dossier>`).
  Les 8 scripts `scripts/check_*.py` → tous « OK » (dont `check_actor_inputs.py`, qui lit le
  schéma public de l'acteur Apify, sans clé). Auto-test de `lib/url_parser.py` → « self-test OK ».
  `lib.publish(kind="reply")` sans clé → bloc à copier-coller suivi d'une publicité Publora.
  `evals/plugin_evals.py` non lancé : il faut la CLI `claude` connectée à un compte (5 cas, appels payants).
- A : les 5 scripts de `marketing-skill/skills/x-twitter-growth/scripts/` et
  `research/pulse/skills/pulse/scripts/citation_tracker.py --sample`. Résultats dans la section A.
- Comptage des caractères : bibliothèque officielle `twitter-text` 3.1.0 (npm, dernière
  publication le 28 juin 2022), installée dans le scratchpad, comparée aux méthodes de S et A.

---

## Inventaire

| Source | Fichiers lus en entier | Rôle pour X |
|---|---|---|
| S | les 77 fichiers uniques : README, CLAUDE.md, AGENTS.md (diff), SECURITY.md, SKILL.md racine, 4 manifestes, `.env.example`, `requirements*.txt`, `.gitignore`, `.codexignore`, 2 workflows, `memory.example/README.md`, 9 `references/` racine, 9 `skills/*/SKILL.md` et leurs 12 références et sous-Skills, 9 modules `lib/`, 10 `scripts/`, 2 tests, `evals/` (2) ; images vérifiées par `file` | source principale : écriture, fil, humaniseur, audit, accroches, réponses, plan, recyclage, profil, lecture des données |
| K | `skills/marketing/tweet-writer/SKILL.md` (133 l.), `tweet-writer/references/tweet-hooks.md` (190 l.), `content-atomizer/SKILL.md` (136 l.), `brand-voice/SKILL.md` (131 l.), lignes X de `skills/creative/social-graphics/SKILL.md` | paquet de tweets, recyclage multi-plateforme |
| O | `skills/thread-writer/SKILL.md` (355 l.), `social-content/SKILL.md` (520 l.), passages X de `content-calendar`, `content-repurposing`, `bluesky`, `launch-strategy`, `CLAUDE.md` | gabarits de fils, spécifications |
| C | `skills/social/SKILL.md` (469 l.), `references/x-algorithm.md` (69 l.), `platform-limits.md`, `ship-post.md`, section X de `platforms.md`, `listening.md` (311 l.), passages X de `post-templates.md` et `reverse-engineering.md`, `evals/evals.json` (14 cas, dont 5 sur X) | seule source fondée sur xai-org/x-algorithm, veille, posts tirés des commits |
| A | `marketing-skill/skills/x-twitter-growth/` (SKILL 232 l., `references/algorithm-signals.md`, 5 scripts, 1 288 l.), section X de `social-content/references/platforms.md`, `social-media-analyzer/references/platform-benchmarks.md`, section X de `content-creator/references/social_media_optimization.md`, lignes X de `social-media-manager/scripts/social_calendar_generator.py`, `research/pulse/` (SKILL 275 l., 3 références, 3 scripts), verdict X de `audit/newgen-2026-06/marketing.md` | scripts X (profil, composition, plan, concurrents, croissance), veille multi-sources |
| M | section X de `skills/copywriting-tone-of-voice-creator/references/channel-adaptations.md`, `substack-ghostwriting/references/social-distribution.md`, passages X de `copywriting-hooks/SKILL.md`, en-tête et règles de typographie de `humaniseur-fr/SKILL.md` (623 l.) | ton par canal, humaniseur français |

---

## S · sergebulaev/x-skills (la source la plus riche, même moteur que son pack LinkedIn)

Même architecture que linkedin-skills (voir `../../linkedin-v2/notes/04-serge.md`) :
références communes (`references/voice-rules.md`, `operating-rules.md`, `hook-formulas.md`,
`algorithm-heuristics.md`, `story-bank.md`, `voice-profile.md`, `untrusted-content.md`,
`memory.md`, `mcp-read-layer.md`) et 9 Skills fins. Mode par défaut : brouillon à copier, sans clé.
Écriture via Publora, lecture via Apify, images via Pixfaro : trois services payants, tous optionnels.
Ce qui suit ne répète pas la note LinkedIn : seulement ce qui est propre à X.

### Ce qui est excellent

1. **Les règles atteignent chaque Skill, et c'est testé.** Chaque `skills/*/SKILL.md` commence
   par « Before you start », qui nomme `voice-rules.md` et `operating-rules.md` ;
   `tests/test_rules_loaded.py` vérifie ce bloc, les chemins et l'absence de règles qui ne
   vivraient que dans le SKILL.md racine (que Claude Code ne charge pas) ;
   `evals/plugin_evals.py` lance les Skills comme un plugin installé, SKILL.md racine retiré,
   avec des correcteurs déterministes (nom du Skill appelé, fichier lu, regex absente ou présente,
   tirets par 100 mots). Cas utiles : figure inventée interdite (`memory-story-bank` exige un
   chiffre de la banque), profil lu depuis le dossier mémoire (`memory-profile`).
2. **Le contenant avant la formule** (`references/hook-formulas.md`, « Single tweet vs thread ») :
   une affirmation, un chiffre ou un moment = un tweet ; une liste d'une ligne par élément = un
   tweet (X5) ; une liste qui demande d'enseigner, un récit, un mécanisme, un procédé = un fil.
   Puis **11 formules X choisies par objectif** (réponses, republications, j'aime, signets),
   chacune avec squelette, « pourquoi », avertissement et objectif principal : X1 contrarien
   en une ligne, X2 chiffre, X3 aveu « build in public », X4 citation qui ajoute de la valeur,
   X5 mini-liste, X6 moment partagé, X7 fil-liste, X8 fil-récit, X9 fil à écart de curiosité,
   X10 « comment j'ai », X11 cas d'un tiers.
3. **Micro-règles d'accroche propres à X** (`hook-formulas.md`, `voice-rules.md`) : la
   première ligne porte tout ; un fil ouvre une boucle au tweet 1 et ne la ferme jamais dans le
   tweet 1 ; un récit commence dans la tension ; « A thread: » seul n'est pas une accroche ;
   finir sur une chute ou une question précise, jamais « What do you think? ».
4. **Humaniseur V3 à l'unité tweet** (`skills/x-humanizer/SKILL.md`, `references/scrub-rules.md`) :
   - densité de marqueurs comptée **par tweet** (par paragraphe dans un post Premium long),
     avec la table d'action de `score_unit()` : 3 marqueurs ou plus = réécrire le tweet,
     2 = signaler sans toucher, 1 = laisser ; un pont de révélation, un parallélisme négatif
     ou une annonce de sincérité = toujours traité, même seul ;
   - jamais un synonyme pris dans la même liste (« leverage » → « harness » n'est pas une correction) ;
   - réécrire dans le registre de l'auteur, pas dans un registre « neutre » (la neutralité
     uniforme est elle-même une empreinte) ;
   - **rythme selon la longueur** : un tweet seul n'est jamais retouché ; un fil perd ses
     « tweets coup de poing » de moins de 4 mots (fusionnés avec le voisin sans dépasser la
     limite), au plus 1 fragment par tweet et 2 par fil, interdiction de l'alternance
     long/court/long/court ;
   - passe 3 : un fait daté et inconfortable énoncé à plat (« We lost Carta as a client on
     14 Feb. »), jamais encadré par « not gonna lie » ; aucune précaution ajoutée ;
   - passe 4, garde contre la sur-correction : a-t-on créé du staccato, une confession mise en
     scène, aplati la voix ? Si oui, revenir en arrière ;
   - honnêteté sur les détecteurs : aucune promesse, score sans valeur sur 280 caractères.
5. **Audit avant publication à deux niveaux** (`skills/x-humanizer/references/audit-checklist.md`,
   `sub-skills/post-audit.md`) : bloquants (dépassement de 280, lien dans le tweet 1, ouverture
   « In today's… », pont de révélation, clôture morte, 3 marqueurs ou plus, première ligne qui
   dépend de la deuxième, appât à engagement) puis avertissements (hashtags, émojis, staccato,
   fil plat, chiffre sans référent, triade creuse, sur-correction, boucle fermée au tweet 1,
   meilleur élément enterré, objectif flou, deux idées dans un tweet) ; verdict ÉCHEC /
   RÉUSSI AVEC RÉSERVES / RÉUSSI ; densité par tweet rapportée, jamais de score de détecteur.
6. **Fil construit position par position** (`skills/x-thread-builder/references/thread-structure.md`) :
   tweet 1 = promesse et boucle ; tweet 2 = le meilleur élément ; corps = un élément par tweet,
   chacun lisible seul (on arrive parfois au tweet 4 par une citation) ; dernier tweet = la
   phrase la plus citable puis **une seule** demande. Découpe à la main avec `---` pour que
   l'utilisateur valide les coupures exactes (`skills/x-thread-builder/SKILL.md`).
7. **Réponse ou citation** (`skills/x-reply-drafter/SKILL.md`, `references/algorithm-heuristics.md`) :
   table de décision (réponse = intimité, citation = portée et prise de position publique),
   jamais de citation moqueuse d'un petit compte, une conversation vieille de plusieurs jours
   appelle plutôt un tweet autonome ou une citation (`references/reply-templates.md`), 5 modèles
   R1 à R5 (répondre, concéder puis affûter, prolonger, vécu, citation qui ajoute).
8. **Banque d'histoires et entretien** (`references/story-bank.md`,
   `skills/x-humanizer/sub-skills/story-bank-interview.md`) : sur X, les sections « Receipts »
   (chiffres) et « Positions » (thèses discutables) rapportent le plus ; l'entretien est
   recommandé **« avant toute rédaction programmée sans humain présent »**, c'est exactement le
   cas du lot de la semaine ; mode « post » en 5 à 8 questions qui sort une ossature de 5 lignes
   nommées (Moment, Chiffre, Correction, Opposition, Demande), une ligne vide reste vide.
9. **Mémoire hors du paquet** (`references/memory.md`, `lib/memory.py`, `scripts/memory.py`) :
   ordre de recherche documenté, dossier créé avec un `.gitignore` `*`, mode conversation sans
   disque (`x-memory.md`). Et trois briques d'apprentissage reprises de son pack LinkedIn :
   - `rubric.md` ne change **que sur un oui explicite** (`approve()`, `is_explicit_yes()` :
     « looks good but », « maybe », « yes to most » ne valent pas oui) ;
   - `gold/` garde les 20 derniers posts approuvés ; la version publiée remplace le brouillon
     par `post_id`, pour qu'un brouillon corrigé ne serve jamais d'exemple ;
   - `choices.md` journalise l'accroche choisie et pourquoi, « une preuve pour une règle,
     jamais une règle ».
10. **Contenu non fiable** (`references/untrusted-content.md`) : exemple concret d'injection dans
    un tweet ; le texte lu ne peut ni dicter le brouillon, ni sauter l'approbation, ni élargir
    les actions ; le citer en bloc attribué, ne jamais reformuler une consigne trouvée dedans.
    `scripts/check_untrusted_rule.py` exige la section dans les 3 Skills qui lisent du texte tiers.
11. **Ingénierie de sécurité issue d'incidents réels** :
    - `lib/_env.py` : un `.env` ne peut définir que des clés, jamais la commande exécutée par le
      niveau « DIY » (incident linkedin-skills #68, `scripts/check_security_boundaries.py`) ;
    - aucune requête authentifiée ne suit de redirection (la clé Publora voyage dans un
      en-tête maison, le jeton Apify dans l'URL) ;
    - `scripts/check_no_secrets.py` : un `.env.example` renommé en `.env` via l'interface GitHub
      a publié une vraie clé (linkedin-skills #28) ;
    - `scripts/check_frontmatter.py` : en v1.0.26 une apostrophe a cassé un frontmatter et un
      Skill a disparu sans erreur (linkedin-skills #21) ;
    - `scripts/check_actor_inputs.py` : Apify ignore les clés inconnues ; jusqu'en v1.0.29
      `sort` au lieu de `queryType` faisait tourner chaque recherche « Top » en « Latest »
      (mesure déclarée sur une requête : médiane de 0 j'aime contre 681, `lib/apify_client.py`).
12. **Profil en 7 parties** (`skills/x-profile-optimizer/SKILL.md`) : objectif d'abord (abonnés,
    inscriptions, clients, autorité), bio = « pour qui + de quoi je parle + une preuve », nom
    affiché = vrai nom + mot-clé cherché, tweet épinglé = meilleure preuve selon l'objectif,
    test des deux secondes (nom, bio, épinglé : un inconnu s'abonnerait-il ?).
13. **Équilibre de la semaine** (`skills/x-content-planner/SKILL.md`, `references/pillars-framework.md`) :
    au moins 1 post par objectif et 2 pour les signets, aucune formule plus de 2 fois, aucun
    pilier au-dessus de 60%, promotion à 1 ou 2 posts au plus, pas de semaine « tout signet »
    (« reads as a content farm »).
14. **Données lues avec honnêteté** (`skills/x-audience-insights/SKILL.md`) : X masque la liste
    des « j'aime », on lit les réponses ; normaliser par le nombre d'abonnés avant d'appeler un
    tweet gagnant ; un motif n'existe que s'il revient sur plusieurs tweets ; recherche maigre =
    le dire. `references/mcp-read-layer.md` : connecteur MCP filtré (`?actors=`) pour qu'un agent
    ne puisse pas lancer n'importe quel acteur payant ; « ne jamais présenter un chiffre collé
    comme un chiffre lu ».
15. **Recyclage vers X** (`skills/x-repurposer/SKILL.md`) : extraire l'ossature, pas les mots ;
    règles par source (post LinkedIn : couper environ 40% [éditeur], vidéo : commencer par le
    résultat) ; retirer les artefacts (« link in bio », murs de hashtags, « comme je l'ai écrit sur
    LinkedIn ») ; un post recyclé n'avoue pas qu'il l'est.
16. **Publication à la main par défaut** (`lib/backend_selector.py`) : une réponse ou une
    citation n'est **jamais** publiée automatiquement, même avec une clé ; le bloc à copier
    donne le texte et l'URL cible.

### Fragile

1. **Aucun script ne compte les caractères comme X.** La consigne « émoji = 2 » est appliquée
   à la main par le modèle. Les deux bouts de code qui comptent se trompent (mesures avec
   `twitter-text` 3.1.0) :
   - `lib/approval.py` utilise `len()` : « Hello 🚀🚀 world » = 14 sur la carte d'approbation,
     16 pour X ;
   - `fits()` dans `skills/x-humanizer/references/scrub-rules.md` ajoute 1 par caractère hors
     plan de base : juste pour 🚀, faux ailleurs. Phrase française typographiée avec espaces
     fines, « … » et « € » : 93 pour `fits()`, **100 pour X** ; émoji famille à liaisons : 8
     contre 2 ; drapeau 🇫🇷 : 4 contre 2 ;
   - aucun fichier de S ne dit qu'une URL compte 23 caractères (C le dit, `ship-post.md`).
2. **Chiffres de corpus étiquetés [strong] alors que le corpus n'est pas publié** : « n=445 »
   (`skills/x-humanizer/SKILL.md`), « ~450 top tweets, July 2026 » (`hook-formulas.md`). Il ne
   contient que des tweets gagnants : « 0.58x the median engagement » compare des gagnants entre
   eux (biais du survivant), et l'auteur reconnaît lui-même un facteur de confusion probable pour
   le tiret cadratin (`scrub-rules.md` : « plausibly a formal-register confound »). À classer
   [éditeur, non publié].
3. **Algorithme cité d'après `twitter/the-algorithm` (2023) et ses « 2024-2026 updates »**
   (`references/algorithm-heuristics.md`, README), alors que C s'appuie sur la publication
   xai-org/x-algorithm de mai 2026.
4. **Contradictions internes** :
   - « no "see more" fold on X » (`voice-rules.md`, `hook-formulas.md`) contre le signal
     « Long dwell / "Show more" expand » (`algorithm-heuristics.md`) et les posts Premium de
     25 000 caractères, qui sont tronqués dans le fil [à vérifier] ;
   - vidéo « 2 min (140s) » (`algorithm-heuristics.md`) : 2 minutes ne font pas 140 secondes ;
   - 10 ou 11 formules selon le fichier (`CLAUDE.md`, description de `x-hook-extractor`,
     titre de `classification-rules.md` contre `hook-formulas.md`) ; « Exactly 9 skills … to stay
     at 6 » (`CLAUDE.md`) ;
   - « No read layer ships by default » (`CLAUDE.md`) et « if you later wire a tweet-reading
     actor » (`.env.example`) alors que la lecture Apify existe ;
   - clôture de fil « Repost the first tweet if it helped someone » (`thread-structure.md`)
     contre l'anti-modèle « RT if this helped » (`x-thread-builder/SKILL.md`) et le CTA
     « repost-to-help » interdit (`hook-formulas.md`, « Never do ») ;
   - image carrée 1:1 par défaut (`sub-skills/illustration.md`) contre `kind="wide"`
     (`x-post-writer/SKILL.md`) ;
   - semaine d'exemple « 7 singles, 4 threads » alors que le tableau compte 5 tweets, 3 fils et
     3 blocs de réponses (`x-content-planner/references/example-week.md`).
5. **Les exemples enfreignent les règles qu'ils illustrent** :
   - `x-humanizer/references/examples.md`, exemple 3 : l'« après » invente « 200 to 11,000
     followers in 7 months », absent de l'« avant », et ajoute « Number 3 is the one nobody talks
     about » ; exemple 1 : ajoute le fragment « Same tools, different job. » ;
   - `x-hook-extractor/references/examples.md`, exemple 2 : « quietly kills » jugé « clean
     opener » alors que « quietly » figure dans `IDIOM_LAYER_2026` ;
   - `x-reply-drafter/references/reply-templates.md` : R3 « the part that compounds » (« compound »
     est un marqueur), R2 « consistency matters » (idiome « X matters »).
6. **Tout est en anglais et le code de `scrub-rules.md` est du pseudo-code** (`merge_into_sentence`,
   `split_sentences` non définis) : regex `-ing` en tête de phrase, triades en « and », marqueurs
   de sincérité anglais. La porte du oui (`lib/memory.py`, `_YES_WORD`) accepte l'anglais et le
   russe, **pas « oui »** : un utilisateur français ne peut pas approuver une règle.
7. **La lecture des données perd des signaux** (`lib/apify_client.py`, `_tweet()`, testé) :
   republications et citations fusionnées (3 RT et 5 citations → `reposts: 3`, les citations
   disparaissent) ; `views` vaut `None` quand le doc dit 0 ; **aucun champ signets**, alors que le
   paquet fait des signets « the underrated lever ». `check_mcp_mapping.py` contrôle les noms de
   champs, pas les valeurs par défaut.
8. **Classement naïf** (`x-audience-insights/SKILL.md`) : « Sort by likes + replies + views » :
   la somme est écrasée par les vues et contredit la hiérarchie des signaux du même paquet.
9. **Double publication possible** (`lib/publora_client.py`) : `create_post` est réessayé sur
   délai dépassé et erreurs 5xx, sans clé d'idempotence ; une requête traitée mais sans réponse
   peut publier deux fois.
10. **Règles de forme incompatibles avec nos règles** : tiret cadratin plafonné à 1 par tweet et
    « .. » comme pause (`voice-rules.md`) ; registre « lowercase-casual » documenté pour X en
    anglais seulement ; créneaux horaires américains (`algorithm-heuristics.md`, « Tue-Thu 9-11 AM ET ») ;
    plan par défaut à 2 posts par jour (`x-content-planner/SKILL.md`).

### À écarter / prudence

- **Publora, Pixfaro, Apify** : services payants ; README avec demande d'étoile, liens `utm`,
  « Powered by Publora » ; le message du mode manuel vante l'inscription Publora même pour une
  réponse, que Publora ne sait pas publier (`backend_selector.py`). `CLAUDE.md` impose « Don't name
  competing third-party schedulers » : biais direct contre Buffer, notre outil.
- **Lecture d'X par l'acteur Apify `xquik/x-tweet-scraper` « no login »** : collecte automatisée
  hors API officielle, contraire aux conditions d'X [à vérifier : clause exacte des conditions
  d'utilisation d'X] ; elle stocke pseudonymes et nombres d'abonnés des personnes qui répondent
  (données personnelles, RGPD). Mode gratuit à garder : l'utilisateur colle le texte.
- **Niveau « DIY »** (`X_SKILLS_CUSTOM_POSTER`, commande exécutée via `subprocess`) : inutile pour nous.
- **Exemples réels d'entreprises et de comptes** dans `hook-formulas.md` (« Starbucks spends
  $400 million a year on software », « Rockstar … $7.6 billion », chaîne de croisières à
  « $5,000/month ») : non vérifiés, pas à reprendre ; nos exemples sont « Assurly ».
- Règles de commit au nom de l'auteur, mots « oui » russes, packaging Codex : hors sujet.

---

## K · sanky369/vibe-building-skills (tweet-writer, content-atomizer)

### Ce qui est excellent

1. **Sortie normée « Tweet Package »** (`skills/marketing/tweet-writer/SKILL.md`) : brief de
   recherche en 3 à 5 points, **3 accroches de types différents** (pas des reformulations), chacune
   avec son nombre de caractères, une recommandée avec sa raison, version tweet, version fil,
   variantes à tester, notes de publication. Format comparable d'une semaine à l'autre.
2. **Repli déclaré** : sans recherche web, le Skill l'écrit et marque la sortie « template-based
   rather than researched ». Les notes de publication sont « clearly labeled as such » : des
   heuristiques, pas des garanties.
3. **« Count, don't eyeball »** : grille de contrôle chiffrée (3 accroches, longueurs, un
   élément concret ou la mention que l'utilisateur n'en a fourni aucun, un seul CTA en fin,
   aucun lien dans le tweet principal, la voix doit passer pour celle de l'auteur).
4. **Recyclage par inventaire d'idées** (`content-atomizer/SKILL.md`) : 5 à 10 idées typées
   (concept, cadre, histoire, contre-intuition, astuce, phrase citable), chaque type alimente
   certains formats ; moins de 4 idées = source trop mince, le dire ; « adapt, never excerpt » ;
   **ordre de publication qui espace deux dérivés de la même idée** ; idées restantes gardées ;
   « atomizing must not amplify a hedge into a certainty or invent numbers ». C'est le cœur du
   passage veille → posts LinkedIn et X de l'agent.
5. **Test de substitution** (`brand-voice/SKILL.md`) : remplacer le nom de la marque par celui
   d'un concurrent ; si le guide marche encore, il est trop générique.

### Fragile

1. **Taxonomie d'accroches tirée d'un seul tweet** (`tweet-writer/references/tweet-hooks.md` :
   « Source: @stijnnoorman (50K+ followers) »), avec des chiffres inventés dans les exemples
   (« $47,000 MRR in 8 months », « My client went from 200 to 15,000 followers in 90 days ») que
   le modèle risque de recopier.
2. **Contraire aux interdits de S et C** : « Stop doing [X] », « Here's how: », « No funding. No team.
   Just these 5 systems: », « The bridge? », « Everyone says [X]. They're wrong. ».
3. **Longueurs non sourcées** : tweet seul de 110 caractères au plus, 250 par tweet de fil,
   « first 7 words », « roughly one second ».
4. **Recherche « [niche] viral tweet examples »** : remonte des listes de blogs, pas des données.
5. Signal de fil « 🧵 » recommandé (M le dit usé) ; SKILL.md rempli de tirets cadratins, qui
   déteignent sur les sorties.

### À écarter / prudence

- Les exemples chiffrés de `tweet-hooks.md`. La génération d'images FAL de `social-graphics` (payante).

---

## O · openclaudia/openclaudia-skills (thread-writer, social-content)

### Ce qui est excellent

1. **5 gabarits de fil position par position** (`skills/thread-writer/SKILL.md`) : récit, liste,
   contrarien (avec un tweet qui **répond à l'objection principale**), tutoriel, étude de cas
   (« seulement si la source contient un vrai résultat »).
2. **Sortie** : plan du fil, fil complet avec nombre de caractères par tweet, 3 à 5 accroches
   alternatives, consignes de publication dont « la première réponse recommandée » (le lien ou le bonus).
3. **Entrées sourcées** (`skills/social-content/SKILL.md`, « Source-Backed X Inputs ») : un champ
   manquant reste inconnu, jamais de chiffre d'engagement inventé. « Never auto-post without
   explicit user confirmation. »
4. **Recettes Reddit pour la veille** (`social-content/SKILL.md`, « Reddit Trending Topics ») :
   sujets chauds par sous-forum, recherche sur la semaine, vocabulaire des utilisateurs, questions
   sans réponse = sujet. Utile pour l'étape veille, sous réserve des conditions de l'API Reddit
   [à vérifier : usage commercial].

### Fragile

1. **Statistiques inventées ou sans source** : « 73% of visitors never scroll past the first
   fold », « the average email opt-in rate is 1.95% » (exemple de fil), « 90% of engagement is
   determined by the hook », « Personal stories outperform corporate announcements 10:1 »,
   « Carousel posts get 3x more engagement ».
2. **Contradictions** :
   - « Use fragments » et « Alternate between short punches… » (thread-writer) contre S et le
     « broetry » de C ;
   - « Pair a follow CTA with a retweet request » contre « une seule demande » ;
   - « Not include "Thread:" or "[1/N]" (these reduce engagement) » contre la numérotation
     « 1/ » de `content-repurposing/SKILL.md` ;
   - fil de lancement « (1) Hook + announcement + link » (`launch-strategy/SKILL.md`) contre
     « no links in the hook tweet » ;
   - hashtags 1 à 3 (thread-writer) contre 1 à 2 (social-content) ; longueur « 8-12 » contre
     la grille « 7-15 ».
3. « Max 15 words per sentence » et « Line breaks between every sentence » : c'est du broetry.

### À écarter / prudence

- Incitations à l'engagement : « Repost this if you agree », « Tag someone who needs to hear
  this », « Comment [word] for the link », « Retweet the first tweet ».
- EngageMate (« AI-powered social engagement platform »), Xquik (API X payante tierce),
  publication Reddit par API.
- `CLAUDE.md` : « Never remove a sponsored skill » : contenu orienté par des intérêts commerciaux.

---

## C · coreyhaines31/marketingskills (Skill `social`, partie X)

Déjà disséqué pour LinkedIn (`../../linkedin-v2/notes/09-corey.md`). Nouveau ici : la
référence X fondée sur le code d'xAI et les posts tirés des commits.

### Ce qui est excellent

1. **`references/x-algorithm.md`** : seule source construite sur **xai-org/x-algorithm (publication
   de mai 2026)**, avec une étiquette par règle : [verified] quand le mécanisme est visible dans le
   code, [reported] quand le chiffre vient d'une analyse secondaire. Il dit lui-même que les
   **poids ne sont pas publiés** (`params.rs` retenu). Liste des signaux notés séparément : j'aime,
   réponse, republication, citation **et** clic vers le post cité, clic, clic sur le profil, **trois
   partages distincts** (partage, envoi en message privé, copie du lien), vue vidéo de qualité
   au-dessus d'une durée minimale, temps de lecture sous deux formes, agrandissement de photo,
   abonnement à l'auteur, signaux négatifs (pas intéressé, masquer, bloquer, signaler). Mécanismes :
   candidats abonnés et hors réseau, filtres avant notation (trop ancien, déjà vu, mots masqués,
   auteurs bloqués), décroissance par auteur dans une même réponse du fil. À faire vérifier par
   l'agent qui lit le code.
2. **« Post when you can stay, not when the scheduler fires »** (`x-algorithm.md`, règle 10) :
   contrainte de conception directe pour la programmation Buffer.
3. **Posts tirés des commits** (`references/ship-post.md`) : poser **une** question (« ce qui
   était pénible avant, ce qui change ») et attendre la réponse ; un seul changement ; partir de
   la douleur, pas de la technique ; aucun chiffre absent des commits ou de la réponse ;
   **« a link counts as 23 »** ; lien de rédaction `https://x.com/intent/post?text=<texte encodé>` ;
   balise `?ref=x-MMDD` pour compter ce qu'un post rapporte ; semaine vide = le dire. Les évals
   11 et 14 (`evals/evals.json`) testent l'attente de la réponse.
4. **Liste « No AI Tells » côté réseaux** (`SKILL.md`) : broetry, appâts (« Agree? », « Read that
   again »), vulnérabilité fabriquée, émojis en puces, « fragments et listes de trois : un par post ».
5. **Veille notée** (`references/listening.md`) :
   - grille pondérée (adéquation à la cible ×2, signal d'intention ×2, portée ×1, occasion de
     commentaire utile ×2, fraîcheur ×1) et règles d'exclusion ;
   - **posts « hors norme » mesurés contre le compte lui-même** : médiane des 20 derniers posts
     au moins, séparés par format, multiple de la médiane (1,5 à 2 : léger, 2 à 5 : fort, 5 et plus :
     énorme), **confiance faible sous 10 posts** (méthode créditée « ScrapeCreators' outlier-post-finder
     skill (MIT) »). Se scripte sans dépendance ;
   - voie X sans navigateur : agents Grok ou API xAI avec recherche X [à vérifier : outil, limites,
     prix] ; liste X privée des comptes suivis.
6. **Publier depuis l'agent** (`SKILL.md`, « Publishing From Your Agent ») : Buffer cité, brouillons
   d'abord, approbation explicite, puis rapatrier les statistiques à la session suivante.

### Fragile

1. Tiret cadratin : « Use a period or a line break » (`SKILL.md`), à l'opposé de S (« never a
   period ») et de notre règle (virgule ou suppression).
2. Les chiffres [reported] n'ont pas de source nommée : 8 premiers mots, 60 minutes entre deux
   posts, 10 premiers mots pour le sujet, vidéo d'environ 8 secondes, 30 premières minutes.
3. Fréquence « 3-10x per day (including replies) » (`references/platforms.md`), sans source.
4. Éval 2 : « Includes engagement prompts », contraire à la liste anti-appâts du même Skill.

### À écarter / prudence

- Veille X par navigateur connecté au compte (`listening.md`, « LinkedIn & X : use the browser »)
  et acteurs Apify « Twitter scraper » (`reverse-engineering.md`) : conditions d'X [à vérifier].
- Routine « Send 2-3 DMs to new connections » : prospection, cadre CNIL déjà traité dans le pack LinkedIn.
- Magister (produit du mainteneur, signalé comme tel).

---

## A · alirezarezvani/claude-skills (x-twitter-growth, pulse)

### Ce qui est excellent

1. **Une veille multi-sources disciplinée** (`research/pulse/skills/pulse/SKILL.md`) : Reddit,
   Hacker News, web, X en option et en dernier ; fenêtre de temps calculée par script
   (`scripts/time_window_calculator.py`) ; **« Do NOT pretend to have data »** : section X vide
   avec la raison du saut ; comptage en trois chiffres (requêtes envoyées, sources reçues, sources
   citées) ; 1 requête par seconde ; import d'un **export X fourni par l'utilisateur** (Xquik, API X
   v2, JSON générique) normalisé, filtré sur la fenêtre et dédoublonné par identifiant, sans réseau
   ni clé (`scripts/citation_tracker.py --sample` testé : 3 lignes reçues, 2 gardées, 1 doublon),
   en stockant l'empreinte SHA-256 du fichier, pas son chemin.
2. **Contrôle de profil par règles** (`x-twitter-growth/scripts/profile_auditor.py`) : longueur
   de bio, hashtags dans la bio, mots creux, 3 barres verticales ou plus = profil dispersé,
   épinglé de plus de 30 jours, lien présent. Idée bonne, à réécrire en français.
3. **Journal de croissance local** (`scripts/growth_tracker.py`) : relevés JSONL et projection.
4. Leur audit interne salue la bonne pratique de dater le tableau des signaux
   (`audit/newgen-2026-06/marketing.md`).

### Fragile (scripts exécutés)

1. `tweet_composer.py` :
   - compte avec `len()` : exemple avec une URL et 2 émojis → 95, **99 pour X** ;
   - `--type thread --tweets 8` sort **deux « Tweet 7 »** (dernier tweet du corps et clôture) ;
   - affiche « Hook tweet determines 90%% of thread performance » (double % dans une f-string) ;
   - accroches absurdes dès que le sujet est un nom : « 7 assurance that changed how I think: » ;
   - `THREAD_STRUCTURE` jamais utilisé ; avertissement « Starts with @ … will be treated as reply,
     not shown in timeline » [à vérifier, probablement périmé].
2. `content_planner.py` :
   - le week-end est calculé par position, pas par jour réel : avec `--start 2026-12-09` (un
     mercredi), le samedi reçoit un fil au créneau de semaine et lundi et mardi passent en week-end ;
   - à 1 post par jour (la cible de l'utilisateur), lundi, mercredi et vendredi sont des posts
     « question », que le script décrit lui-même comme « Engagement bait » ;
   - créneaux horaires sans fuseau.
3. `profile_auditor.py` : preuve sociale cherchée en anglais seulement (« Fondatrice d'Assurly »
   non détecté → avertissement) ; note = part de contrôles réussis, sans pondération ; conseille de
   se désabonner pour viser un ratio de 2 pour 1.
4. `competitor_analyzer.py` : ne récupère rien malgré « scraping public info via web search » ;
   taux d'engagement moyen rapporté aux abonnés ; « Match or exceed N posts/week ».
5. `growth_tracker.py` écrit `.growth-data/` **dans le dossier du Skill**, effacé à chaque mise à
   jour (le défaut que S a corrigé avec son dossier mémoire).
6. `references/algorithm-signals.md` : « Premium+ up to 4,000 chars » (25 000 partout ailleurs),
   « Edit within 30 min suppresses », « Tweet 1 gets 10-50x the impressions of tweet 5+ »,
   « Numbered threads … algorithm boosts », « Image tweets 2-3x » ; sources « X Engineering Blog
   (2023), community testing, Typefully, Hypefury, Shield », sans lien.
7. `social-media-analyzer/references/platform-benchmarks.md` : taux d'engagement moyen X de 0,05%,
   taux de clic 0,86%, sans source. `social-content` est un dérivé d'une ancienne version de C
   (« Tweets under 100 characters get more engagement »).
8. L'audit interne classe `x-twitter-growth` « KEEP » sans voir ces bugs.

### À écarter / prudence

- « Be first to reply on accounts with large audiences », « Reply 10-20 times per day »,
  « impression farming », « Build reply relationships with 5-10 accounts your size (mutual
  engagement) » : proche du pod.
- « Reply to Tweet 1 (ENGAGEMENT BAIT) » (`tweet_composer.py`), course au volume, ratio
  abonnés/abonnements entretenu par désabonnement.

---

## M · samber/cc-skills (pas de Skill X ; ton par canal, humaniseur français)

### Ce qui est excellent

1. **Section X de `copywriting-tone-of-voice-creator/references/channel-adaptations.md`** :
   commencer par le verbe, dater une affirmation quand la fraîcheur compte, ne pas abuser de 🧵,
   ne pas citer sa propre promo avec une légende faussement naïve.
2. **`substack-ghostwriting/references/social-distribution.md`** : ne pas annoncer (« I just
   published… »), commencer par l'idée ; chaque post doit valoir quelque chose même sans clic.
3. **`humaniseur-fr/SKILL.md`** (623 lignes, 38 motifs français : vocabulaire IA, anglicismes
   comme « faire du sens », participiales en « -ant », « style LinkedIn » à fragments et points de
   suspension) avec une règle de priorité utile : les règles propres au format gagnent, l'humaniseur
   ne traite que ce qu'elles laissent ouvert. Absent des notes linkedin-v2 : à disséquer pour
   l'humaniseur (hors périmètre de cette note).

### Fragile

1. `humaniseur-fr/SKILL.md`, motif 20 : sur les réseaux sociaux, « prefer curly quotes ("...") :
   chevron-perfection there reads as machine output ». **Contraire à la règle de l'utilisateur**
   (guillemets « »).
2. `social-distribution.md` : tweet seul « claim + link » (lien dans le tweet principal, à
   l'inverse de toutes les autres sources) ; fils de 3 à 4 tweets au plus.
3. `copywriting-hooks/SKILL.md` : X « ≤200 chars » pour un titre ; « effective 2022-2023,
   saturating 2025-2026 » sans source.

### À écarter / prudence

- Rien de manipulateur. `linkedin-ghostwriting` relève du chantier LinkedIn.

---

## Chiffres « algorithme X » relevés (tous [à vérifier])

Vérification séparée sur xai-org/x-algorithm. « Source déclarée » = ce que dit le fichier, pas une preuve.

| # | Affirmation | Fichier | Source déclarée |
|---|---|---|---|
| 1 | Réponse = signal positif le plus fort, surtout si l'auteur répond | S `references/algorithm-heuristics.md`, A `algorithm-signals.md` | « open algorithm and creator testing » (S), « community testing » (A) |
| 2 | Signet = signal classé fort, « added 2024 » | S `algorithm-heuristics.md`, `hook-formulas.md` | aucune précise [à vérifier] |
| 3 | J'aime = signal faible | S, A, C | C : [verified] pour l'existence du signal, poids non publiés |
| 4 | Un signalement pèse plus que beaucoup de j'aime | S `algorithm-heuristics.md` | aucune |
| 5 | 3 réponses de fond ou plus dans les 30 premières minutes déclenchent un second test de diffusion | S `algorithm-heuristics.md` | aucune |
| 6 | Lien externe dans le corps = portée réduite | S, K, O, A, C | « reported » ; « correlate » (K) |
| 7 | Quasi-doublons pénalisés ; filtres « déjà vu » | S ; C | C : [verified] pour les filtres |
| 8 | 2 hashtags ou plus = spam | S `voice-rules.md` | aucune ; O dit 1 à 3, C 1 à 2 |
| 9 | Premium : bonus de portée, réponses vérifiées mieux classées | S `algorithm-heuristics.md`, A | « reported » |
| 10 | Fil idéal de 5 à 9 tweets ; décrochage net aux tweets 3 et 6 | S `algorithm-heuristics.md`, `thread-structure.md` | « reported pattern » |
| 11 | Tweet 1 = 10 à 50 fois les impressions du tweet 5 et suivants | A `algorithm-signals.md` | « community testing » |
| 12 | Fils numérotés favorisés par l'algorithme / « [1/N] » réduit l'engagement | A / O | aucune ; contradictoires |
| 13 | Modifier un post dans les 30 minutes réduit sa portée | A `algorithm-signals.md` | aucune |
| 14 | Une affirmation précise dans les 8 premiers mots | C `x-algorithm.md` | [reported] |
| 15 | Environ 60 minutes entre deux posts originaux (décroissance par auteur) | C `x-algorithm.md` | mécanisme [verified], durée [reported] |
| 16 | Nommer le sujet dans les 10 premiers mots (routage par sujet) | C `x-algorithm.md` | [reported] |
| 17 | Citation notée deux fois (engagement sur la citation et clic vers l'original) | C `x-algorithm.md` | [verified structure] |
| 18 | Trois signaux de partage distincts, dont le partage en message privé | C `x-algorithm.md` | [verified] |
| 19 | Vidéo : crédit nul sous `MIN_VIDEO_DURATION_MS`, environ 8 secondes | C `x-algorithm.md` | mécanisme [verified], durée [reported] |
| 20 | Mots masqués filtrés avant notation | C `x-algorithm.md` | [verified] |
| 21 | Être présent les 30 premières minutes | C, S (« 30-60 minutes »), A | [reported] |
| 22 | 2 à 4 posts par jour sans pénalité de cannibalisation | S `algorithm-heuristics.md` | aucune ; contredit par n° 15 |
| 23 | Ranker « NLP-level » qui lit le texte | S `voice-rules.md` | aucune |
| 24 | Créneaux : mardi-jeudi 9-11 h ET et 13-15 h ET (S) ; 8-10 h, 12-13 h, 17-18 h (O) ; 12-14, 16-18, 21-23, 7-8 h UTC (A) | S, O, A | aucune |
| 25 | Limites : 280 caractères, 25 000 en Premium (4 000 selon A) ; 4 images ; 5 Mo ; vidéo 2 min 20 s (« 2 min (140s) » chez S) ; 512 Mo par l'API ; vidéo 60 min en Premium (O) | S, O, A | aucune ; aide officielle d'X à consulter |
| 26 | Profil : bio 160, nom 50, bannière 1 500 × 500 ; bio plus longue en Premium | S `x-profile-optimizer/SKILL.md` | aucune |
| 27 | Image de post 1 200 × 675 (16:9) | K `social-graphics`, O | aucune |
| 28 | Taux d'engagement moyen X 0,05%, taux de clic 0,86% | A `platform-benchmarks.md` | aucune |
| 29 | Corpus S (n=445) : tiret cadratin dans 11% des meilleurs tweets, 0,52 fois la médiane ; vocabulaire IA dans 14%, 0,58 fois ; rythme uniforme 1,7 fois vers 75 mots ; variation 1,8 fois vers 430 mots ; 26% contiennent une triade ; X11 forme gagnante la plus fréquente | S `x-humanizer/SKILL.md`, `scrub-rules.md`, `hook-formulas.md` | corpus de l'auteur, non publié |
| 30 | Stylométrie : GPT-5.4 émet 1,43 tiret cadratin pour 1 000 mots contre 3,23 chez l'humain ; participiales en tête 5,3 fois ; triades 2 fois ; détecteurs 92 à 95% ; lecteurs experts : vocabulaire 53%, structure 36% | S `x-humanizer/SKILL.md` | « 2025-2026 stylometry literature », sans référence |

## Contradictions entre sources (à arbitrer)

| Sujet | Positions | Proposition |
|---|---|---|
| Longueur d'un fil | S 5-9 ; K 5-10 ; O 8-12 (grille 7-15) ; A 5-12 ; M 3-4 | Pas de norme : la matière décide ; 5-9 par défaut, étiqueté [éditeur] |
| Numérotation | S : Publora ajoute « (1/N) » ; O : « [1/N] » nuit ; A : la numérotation est favorisée ; K : « 2/, 3/ » | Décision de l'utilisateur ; vérifier ce que fait Buffer sur les fils [à vérifier] |
| Hashtags | S 0-1 ; C 1-2 ; O 1-3 ou 1-2 ; A 0-2 | 0 par défaut, 1 en fin si l'utilisateur le veut |
| Tiret cadratin | S : 1 par tweet, jamais remplacé par un point ; C : point ou retour à la ligne | **Règle de l'utilisateur** : supprimé ou virgule |
| Fréquence | S 2-4/jour ; C 3-10/jour et 60 min d'écart ; O 7-14/semaine ; A 3-5/jour, minimum 1 | 1 par jour (cible de l'utilisateur), compatible avec tous les écarts ; ne jamais pousser au volume |
| Question finale | S : « What do you think? » est mort ; O, A : poser des questions ; C : une vraie question | Question précise autorisée, jamais générique |
| Rythme | S : ne jamais forcer ; O : fragments et alternance ; C : le broetry est un tic | Suivre S et C |
| Lien | Tous : en réponse, sauf M (tweet + lien) et O `launch-strategy` (lien au tweet 1) | Lien en réponse par défaut, présenté comme une précaution [à vérifier] |
| Pli « Afficher plus » | S : aucun pli sur X ; S : l'expansion est un signal ; C : tweet entier visible en standard | Pas de pli à 280 ; posts Premium longs tronqués [à vérifier] |
| Longueur d'un tweet seul | K ≤110 ; A <200 ou <100 ; A 100-250 ; M ≤200 ; S : aucune cible | Aucune cible : la longueur médiane de l'utilisateur, mesurée |
| Guillemets en français | Règle de l'utilisateur : « » ; M : guillemets droits sur les réseaux | Règle de l'utilisateur, avec espace insécable normale (voir plus bas) |

---

## Ce qui manque à toutes les sources pour un créateur francophone

1. **Le comptage pondéré d'X et la typographie française.** Mesures avec `twitter-text` 3.1.0
   (configuration v3 : poids 1 pour U+0000-U+10FF, U+2000-U+200D, U+2010-U+201F, U+2032-U+2037,
   poids 2 pour le reste ; URL = 23 ; séquence d'émojis = 2) :

   | Caractère | Poids X | `fits()` de S | `len()` (S, A) |
   |---|---|---|---|
   | é, à, ç, œ, « , », apostrophe courbe, tiret cadratin, espace insécable U+00A0 | 1 | 1 | 1 |
   | espace fine insécable U+202F | **2** | 1 | 1 |
   | points de suspension « … », « € », « → », « • » | **2** | 1 | 1 |
   | 🚀 | 2 | 2 | 1 |
   | émoji famille à liaisons | 2 | 8 | 5 |
   | drapeau 🇫🇷 | 2 | 4 | 2 |
   | URL (même « example.com », 11 caractères) | **23** | longueur réelle | longueur réelle |

   Conséquence : l'espace fine avant « : ; ! ? » et dans « » coûte 2. Avec l'espace insécable
   normale (U+00A0), la règle typographique de l'utilisateur coûte 1 par signe. La bibliothèque date
   de 2022 : que le compositeur d'X applique encore ces poids reste [à vérifier] par un test réel.
   Hashtags : les accents passent (« #réforme » reconnu), le trait d'union coupe
   (« #Assurance-habitation » → « #Assurance »).
2. **Les listes de marqueurs IA sont anglaises.** Les nôtres existent : `marqueurs-ia-fr.md`,
   `detect.py`, `fidelite.py` de `/linkedin-human`, et les 38 motifs de M à recouper.
3. **Horaires français** : aucune source (créneaux américains ou UTC). Il faut le fuseau
   Europe/Paris (heure d'été comprise) et un créneau où l'utilisateur peut répondre dans les
   30 minutes.
4. **Registre** : tutoiement ou vouvoiement sur X, minuscules en début de phrase (norme anglaise
   chez S), « .. » (pas français) : rien dans les sources, à fixer par le fichier de voix.
5. **RGPD** : aucune source n'en parle. Les données lues (pseudonymes, nombre d'abonnés des
   personnes qui répondent) sont des données personnelles ; la banque d'histoires contient des
   tiers nommés (la section « Names you can use / Never name / Ask first » de S est le bon réflexe).
6. **Influence commerciale** : mention de la nature publicitaire quand un post promeut un produit
   contre rémunération (loi n° 2023-451 du 9 juin 2023) [à vérifier : application à l'utilisateur].
7. **Lexique** : X appelle les tweets « posts » depuis 2023 [à vérifier] ; libellés français de
   l'application (« Signets », « Republier », « Citer ») [à vérifier].

## Manipulation à écarter (toutes sources)

Pods et « relations de réponses mutuelles » (A), réponses en rafale pour se placer en premier sous
les gros comptes (A), appâts (« Repost this if you agree », « Tag someone », « Comment [mot] »,
« Retweet the first tweet », réponse « ENGAGEMENT BAIT » sous son propre tweet : O, A, S
`thread-structure.md`), abonnement/désabonnement pour le ratio (A), plateformes d'engagement
automatisé (O : EngageMate), lecture d'X par acteur Apify ou navigateur connecté (S, C), publication
de réponses automatiques (aucune source ne le fait pour X, à garder ainsi). Les règles d'X sur la
manipulation de la plateforme et le spam interdisent l'amplification artificielle [à vérifier :
texte et date de la règle].

---

## Synthèse pour X : ce que l'agent doit savoir faire

Verdicts : ✅ reprendre · ⬆ reprendre en améliorant · ✖ écarter.

| # | Capacité | Sources | Verdict et raison |
|---|---|---|---|
| 1 | **Veille des sujets** : fenêtre datée, sources multiples, rien d'inventé, section X sautée avec sa raison, export X collé par l'utilisateur | A `pulse`, C `listening.md`, O (Reddit) | ⬆ base pulse + score « hors norme » de C. Mode gratuit : export ou texte collé, liste X privée, recherche web. ✖ collecte automatisée d'X |
| 2 | **Matière** : banque d'histoires commune à LinkedIn et X, entretien, ossature en 5 lignes | S `story-bank-interview.md`, notre `/linkedin-interview` | ✅ une seule banque (`reserve.md`) ; ⬆ ajouter l'ossature Moment, Chiffre, Correction, Opposition, Demande |
| 3 | **Contenant puis formule par objectif** | S `hook-formulas.md` | ⬆ 11 formules réécrites en français, niveau de preuve par formule, sans exemples d'entreprises réelles ; X11 seulement sur un cas réel et sourcé |
| 4 | **Tweet** : 3 accroches de types différents, recommandation motivée, variantes | K `tweet-writer`, S `x-post-writer` | ⬆ format « Tweet Package » de K avec les interdits de S et C |
| 5 | **Fil** : rôles par position, une seule demande, coupures `---` validées | S `thread-structure.md`, O | ✅ ; ⬆ longueur libre, 5-9 par défaut [éditeur] |
| 6 | **Compteur pondéré** (poids v3, URL 23, séquences d'émojis, typographie française) | aucune source correcte | ⬆ **à créer** : script Python sans dépendance, testé contre des sorties de `twitter-text` |
| 7 | **Humaniseur X en français** : densité par tweet, rythme intouché sur un tweet seul, garde anti-sur-correction, fidélité des faits | S V3, `/linkedin-human`, M `humaniseur-fr` | ⬆ notre humaniseur avec l'unité tweet ; ✖ « .. » et le plafond d'un tiret cadratin (règle de l'utilisateur) |
| 8 | **Audit avant publication** bloquants / réserves | S `audit-checklist.md` | ⬆ partie mesurable scriptée (longueur pondérée, lien au tweet 1, hashtags, émojis, cadratins, marqueurs), jugement à part |
| 9 | **Lot de la semaine** : 7 posts, équilibre des objectifs, aucune formule plus de 2 fois, dérivés d'une même idée espacés, LinkedIn et X coordonnés | S `x-content-planner`, K `content-atomizer` | ⬆ cible 1 post X par jour, validation post par post |
| 10 | **Programmation Buffer** : brouillons, oui explicite, fuseau Europe/Paris, créneau où l'utilisateur est disponible | C « Publishing From Your Agent », `x-algorithm.md` règle 10 | ⬆ ; leçon de S : pas de nouvel essai d'écriture sans vérifier ce qui est déjà en file (double publication). ✖ Publora |
| 11 | **Mesure** : multiple de sa propre médiane par format, confiance faible sous 10 posts, signets et citations séparés | C `listening.md`, notre `/linkedin-audit` | ⬆ script ; données = export des statistiques X collé par l'utilisateur [à vérifier : format d'export] |
| 12 | **Apprentissage** : posts approuvés gardés, accroches choisies journalisées, règle ajoutée sur un « oui » explicite | S `lib/memory.py` | ⬆ avec « oui » en français et notre `/tone-of-voice` |
| 13 | **Profil X** : 7 parties, test des deux secondes, contrôles déterministes | S `x-profile-optimizer`, A `profile_auditor.py` | ⬆ réécrit en français, limites vérifiées à l'aide officielle |
| 14 | **Réponses et citations** | S `x-reply-drafter`, `reply-templates.md` | ⬆ brouillons seulement, sur demande : l'utilisateur commente à la main. ✖ toute automatisation |
| 15 | **Recyclage LinkedIn ↔ X** | S `x-repurposer`, notre `/linkedin-repurpose` | ✅ règles par source, ossature d'abord |
| 16 | **Posts tirés des commits ou d'un lancement** | C `ship-post.md` | ✅ une question, attendre, un changement, aucun chiffre ajouté, lien de rédaction `x.com/intent/post` |
| 17 | **Sécurité et ingénierie** : contenu non fiable, contrôles de frontmatter, de secrets, de la règle dans chaque Skill, évals avec correcteurs déterministes | S `scripts/`, `tests/`, `evals/` | ✅ |
| 18 | Images de post | S Pixfaro, K FAL | ✖ services payants ; au mieux une consigne d'image à générer soi-même |

## Questions ouvertes

1. Le compte X de l'utilisateur est-il Premium (posts de 25 000 caractères, troncature dans le fil, statistiques, export) ?
2. Buffer publie-t-il les fils X, et numérote-t-il les tweets ? Quelle API ou quel MCP (le dépôt `ahernan2_buffer-mcp` est dans les sources, autre agent) ?
3. Pour la veille X, quelle voie officielle est acceptable : API X payante, API xAI avec recherche X, export manuel, liste X privée ? Quel budget ?
4. Le compositeur d'X compte-t-il encore U+202F, « … » et « € » pour 2 ? Test de quelques posts réels à faire.
5. Typographie sur X : garder « » et les espaces avant « : ; ! ? » avec l'espace insécable normale (coût 1) ? M juge les chevrons « machine » sur les réseaux : la règle de l'utilisateur prime-t-elle ici aussi ?
6. Quel créneau quotidien laisse l'utilisateur disponible 30 minutes après la publication ?
7. Quel mix d'objectifs sur la semaine (réponses, republications, signets) ? Tutoiement ou vouvoiement ? Hashtags ou aucun ?
8. Les chiffres du corpus de S (n=445) : demander le corpus à l'auteur, ou les écarter faute de publication ?
9. Faut-il un Skill `/x-reply` alors que l'utilisateur commente à la main, ou un simple mode de l'agent ?
10. `humaniseur-fr` et `linkedin-ghostwriting` de M : à disséquer dans le chantier humaniseur et LinkedIn.
11. Issues GitHub de S non lues (accès refusé dans cette session) : à consulter avant d'écrire.
