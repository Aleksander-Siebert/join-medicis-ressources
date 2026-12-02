# 06. Faire tourner l'agent social sur les produits Claude

Statut : note de recherche. Rien n'a été créé sur un compte, rien n'est commité.

**Date de lecture : 2 décembre 2026.** Les pages ont été lues en entier
(téléchargées puis converties en texte), pas résumées. Pour le centre d'aide,
la date entre parenthèses est la dernière mise à jour affichée par la page
(champ `dateModified`). Les pages code.claude.com et claude.com/docs n'affichent
pas de date : elles valent au 2 décembre 2026.

## Sources

Centre d'aide (support.claude.com) :

- What are projects? (30/11/2026) : https://support.claude.com/en/articles/9517075-what-are-projects
- How can I create and manage projects? (02/12/2026) : https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects
- RAG for projects (30/10/2026) : https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects
- Upload files to Claude (23/07/2026) : https://support.claude.com/en/articles/8241126-upload-files-to-claude
- Create and edit files with Claude, exécution de code (01/12/2026) : https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude
- What are skills? (30/10/2026) : https://support.claude.com/en/articles/12512176-what-are-skills
- Use skills in Claude (10/11/2026) : https://support.claude.com/en/articles/12512180-use-skills-in-claude
- Custom connectors using remote MCP (01/12/2026) : https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- Chat search and memory (30/11/2026) : https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context
- Schedule recurring tasks in Claude Cowork (02/12/2026) : https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork
- Get started with Claude Cowork (02/12/2026) : https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork
- Organize your tasks with projects in Claude Cowork (30/11/2026) : https://support.claude.com/en/articles/14116274-organize-your-tasks-with-projects-in-claude-cowork
- Use Claude Cowork on web, desktop, and mobile (30/11/2026) : https://support.claude.com/en/articles/15520349-use-claude-cowork-on-web-desktop-and-mobile
- Claude Cowork and chat are one Claude (30/11/2026) : https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude
- Use plugins in Claude (02/12/2026) : https://support.claude.com/en/articles/13837440-use-plugins-in-claude
- Use Claude Cowork safely (19/11/2026) : https://support.claude.com/en/articles/13364135-use-claude-cowork-safely
- Send files to connected apps (24/11/2026) : https://support.claude.com/en/articles/18534325-send-files-to-connected-apps-and-save-files-from-them
- Turn on the new version of projects, Team et Enterprise (30/11/2026) : https://support.claude.com/en/articles/18672918-turn-on-the-new-version-of-projects-for-your-team-or-enterprise-organization
- Release notes (01/12/2026) : https://support.claude.com/en/articles/12138966-release-notes

Documentation Claude Code (code.claude.com) :

- Tâches planifiées cloud, ex-« routines » : https://code.claude.com/docs/en/routines
  (l'adresse https://code.claude.com/docs/en/web-scheduled-tasks redirige ici,
  code HTTP 308)
- Tâches planifiées du desktop : https://code.claude.com/docs/en/desktop-scheduled-tasks
- `/loop` et planification dans une session : https://code.claude.com/docs/en/scheduled-tasks
- Nouveaux Projets : https://code.claude.com/docs/en/claude-projects
- Environnements cloud : https://code.claude.com/docs/en/cloud-environments
- Sessions cloud : https://code.claude.com/docs/en/claude-code-on-the-web
- MCP et connecteurs claude.ai : https://code.claude.com/docs/en/mcp
- Skills : https://code.claude.com/docs/en/skills
- Desktop : https://code.claude.com/docs/en/desktop et https://code.claude.com/docs/en/desktop-quickstart
- Mobile et Remote Control : https://code.claude.com/docs/en/mobile et https://code.claude.com/docs/en/remote-control
- Canaux : https://code.claude.com/docs/en/channels
- Mode non interactif (`claude -p`) : https://code.claude.com/docs/en/headless

claude.com :

- Fiche du connecteur Buffer : https://claude.com/marketplace/connectors/buffer
- Réseau des commandes Cowork : https://claude.com/docs/cowork/guide/network-access
- Projets Cowork : https://claude.com/docs/cowork/guide/projects
- Vue d'ensemble Cowork : https://claude.com/docs/cowork/overview
- Plugins selon les surfaces : https://claude.com/docs/plugins/platform-support
- Connecteurs, premiers pas : https://claude.com/docs/connectors/getting-started
- Annonce « Projects redesigned » (17 septembre 2026) : https://claude.com/resources/articles/projects-redesigned

## Réponse courte

- **Un Projet claude.ai peut-il avoir une tâche planifiée ? Oui, dans deux
  cas documentés, non dans le troisième.**
  1. **Projet Cowork** (projet « classique » ouvert dans Cowork ou dans la
     nouvelle expérience qui fusionne chat et Cowork) : chaque projet a ses
     propres « Scheduled tasks », des tâches récurrentes propres au projet
     (support 14116274).
  2. **Nouveau Projet (bêta, « Project coordinator »)** : quand on demande un
     travail planifié dans le projet, Claude crée une tâche planifiée cloud
     qui tourne en fils du projet et apparaît dans sa vue « Scheduled tasks »
     (code.claude.com/docs/en/claude-projects).
  3. **Projet du chat dans l'ancienne interface** (sans Cowork) : la page
     « What are projects? » décrit instructions et connaissances, aucune tâche
     planifiée. Solution officielle la plus proche : importer ce projet dans
     un projet Cowork (« Import from a Claude project ») ou l'y lier comme
     contexte, puis créer la tâche dans le projet Cowork (support 14116274).
- Une tâche planifiée Cowork tourne dans le cloud, ordinateur éteint, avec
  les connecteurs, les Skills et les plugins du compte. Buffer est un
  connecteur **vérifié par Anthropic** dans l'annuaire, adresse
  `https://mcp.buffer.com/mcp`.
- **Validation humaine** : aucune surface ne garantit qu'une tâche planifiée
  s'arrête au milieu pour attendre un « oui ». Le schéma sûr est : la tâche
  prépare et ne crée dans Buffer **que des brouillons**, puis l'utilisateur
  valide dans la session de l'exécution ou dans Buffer.

## 1. Le vocabulaire a changé : trois « projets », quatre « tâches planifiées »

Trois objets portent le nom de projet en décembre 2026 :

| Objet | Où | Ce que c'est | Source |
|---|---|---|---|
| Projet classique du chat | claude.ai, chat | Instructions, connaissances (fichiers), historique de conversations. Free compris (5 projets au plus). | support 9517075 |
| Projet Cowork (classique) | Cowork ou nouvelle expérience | Instructions, tâches planifiées propres au projet, contexte (dossier local, projet du chat lié, URL), mémoire du projet. Enregistré dans le compte Claude. | support 14116274 |
| Nouveau Projet (bêta) | claude.ai/code, onglet Code du desktop, mobile ; déploiement en chat et Cowork | Une conversation « coordinatrice » qui lance des fils en parallèle (sessions cloud Claude Code), avec instructions, mémoire en fichiers, fichiers « Context », environnement cloud, tâches planifiées. | code.claude.com/docs/en/claude-projects, support 9517075 |

Quatre mécanismes de planification :

| Mécanisme | Où il se gère | Source |
|---|---|---|
| Tâches planifiées Cowork / claude.ai | « Scheduled » dans la barre latérale, ou claude.ai/scheduled-task | support 13854387 |
| Tâches planifiées cloud de Claude Code (ex-« routines ») | claude.ai/code/routines, desktop, `/schedule` dans le CLI | code.claude.com/docs/en/routines |
| Tâches planifiées locales du desktop | onglet Code, « Scheduled », « Only on this computer » | code.claude.com/docs/en/desktop-scheduled-tasks |
| `/loop` et tâches de session | une session Claude Code ouverte | code.claude.com/docs/en/scheduled-tasks |

Point de raccord : sur claude.ai/code/routines, une tâche créée **sans dépôt**
et avec un seul déclencheur horaire devient « a scheduled task for claude.ai
chat » (routines, étape 4 de la création).

À noter aussi : une page claude.com
(https://claude.com/docs/cowork/guide/projects) dit encore que les projets
Cowork « live on your computer » et ne sont pas synchronisés. Le centre d'aide,
plus récent (30/11/2026), dit l'inverse : les nouveaux projets Cowork sont
enregistrés dans le compte Claude, et Claude Desktop y déplace les projets
locaux. Cette note suit le centre d'aide.

## 2. Projets claude.ai (classiques)

**Instructions.** On les règle avec « Set project instructions » ; Claude les
applique à toutes les conversations du projet. Le contexte n'est pas partagé
entre conversations, sauf ce qui est ajouté aux connaissances du projet
(support 9519177).

**Fichiers de connaissance** (support 8241126 et 9517075) :

- formats : PDF, DOCX, CSV, TXT, HTML, ODT, RTF, EPUB, JSON, XLSX (XLSX
  seulement si l'exécution de code est activée), images JPEG, PNG, GIF, WebP ;
  la page « What are projects? » parle aussi de « code ». L'import d'un
  fichier `.py` dans les connaissances n'est pas listé **[à vérifier]** ;
- fichiers de projet : 30 Mo par fichier, nombre illimité tant que le tout
  tient dans la fenêtre de contexte, extraction du texte seulement (sauf PDF
  multimodaux) ;
- offres payantes : au-delà de la fenêtre de contexte, le projet passe en
  mode RAG automatiquement, jusqu'à 10 fois plus de contenu (support 11473015) ;
- les fichiers du projet sont accessibles dans l'environnement d'exécution de
  code (support 12111783, « Project files integration »).

**Skills.** Disponibles sur toutes les offres (Free compris), à condition
d'activer l'exécution de code. Import d'un ZIP dans Customize > Skills
(« + », « Create skill », « Upload a skill »). Les Skills « work everywhere
across Claude », projets compris (support 12512176 et 12512180).

**Connecteurs MCP personnalisés** (support 11175166) :

- offres : Free (un seul connecteur personnalisé), Pro, Max, Ultra, Team,
  Enterprise ; sur Team et Enterprise, seul un Owner l'ajoute à
  l'organisation, chaque membre se connecte ensuite ;
- ajout (Pro, Max) : Customize > Connectors, « + Add », « Add custom
  connector », nom, adresse du serveur, puis authentification : « Sign in
  now », « Sign in when needed » ou « No sign in » ; client OAuth : identité
  publiée de Claude (recommandé), enregistrement automatique ou client
  propre (adresse de retour `https://claude.ai/api/mcp/auth_callback`) ; ou
  en-têtes fixes (clé d'API) ;
- le serveur doit être joignable depuis Internet, depuis les adresses IP
  d'Anthropic, sur le port 443 : la connexion part du cloud d'Anthropic, même
  depuis Desktop ou Cowork ;
- activation par conversation : « + » puis « Connectors ».

**Buffer n'a pas besoin du formulaire personnalisé** : c'est un connecteur
de l'annuaire, « Anthropic verified », ajouté en août 2026, connexion
requise, adresse `https://mcp.buffer.com/mcp`. Outils listés :
`create_idea`, `create_post`, `delete_post`, `edit_post`, `get_account`,
`get_aggregated_post_metrics`, `get_channel`, `get_post`, `list_channels`,
`list_idea_groups`, `list_ideas`, `list_posts`, modèles de posts et tags. La
fiche dit : « Ask Claude to save posts as drafts, and nothing publishes until
you approve it in Buffer. Otherwise, scheduled posts publish automatically. »
(https://claude.com/marketplace/connectors/buffer). On l'ajoute depuis
Customize > Connectors, puis on règle chaque outil : « Always allow »,
« Needs approval » ou « Blocked » (claude.com/docs/connectors/getting-started).

**Exécution de code et réseau** (support 12111783) :

- disponible sur toutes les offres, web, desktop, mobile ;
- Free, Pro, Max, Ultra : activée par défaut, « Network access is enabled,
  allowing Claude to install packages from approved sources » ; domaines
  approuvés listés : api.anthropic.com, github.com, npm, PyPI, crates.io,
  Ubuntu, Yarn ;
- Team : la page se contredit (réseau « disabled by default » dans un
  paragraphe, « toggled on with access to package managers only » dans un
  autre) ; Enterprise : réseau coupé par défaut ; l'Owner peut ajouter des
  domaines ou ouvrir « All domains » ;
- la page claude.com sur le réseau de Cowork décrit, dans Réglages >
  Capacités, « Allow network egress », « Domain allowlist » (None, Package
  managers only, All domains) et « Additional allowed domains »
  (https://claude.com/docs/cowork/guide/network-access). Que ces options
  soient proposées telles quelles à un compte Pro pour le chat et les
  sessions cloud : **[à vérifier sur le compte]** ;
- les connecteurs MCP passent par les serveurs d'Anthropic et ne dépendent
  pas de ces réglages ; la recherche web et la lecture de pages (web fetch)
  non plus, mais la lecture de pages « runs server-side and is limited to
  search results and URLs you've shared » (support 13345190) : elle ne
  remplace pas un script qui interroge une API ;
- aucun coffre à secrets n'est documenté pour le chat ou Cowork : une clé
  d'API Reddit, YouTube ou X n'aurait pas d'endroit prévu **[à vérifier]**.

**Mémoire entre conversations** (support 11817273) :

- active par défaut sur Free, Pro, Max, Ultra ;
- chaque projet a sa mémoire ; Claude y ajoute la mémoire des conversations
  hors projet, jamais celle des autres projets ; « Use account memory »
  sépare complètement la mémoire du projet ;
- la mémoire est un ensemble de sujets que Claude écrit et que Claude
  réorganise de temps en temps (fusion des doublons, lignes anciennes
  déplacées) : utile pour des préférences, pas fiable comme registre exact de
  ce qui a déjà été publié.

**Écriture dans des fichiers persistants.** Les connaissances du projet sont
déposées par l'utilisateur. Aucune page ne décrit Claude qui écrit dans les
fichiers du projet ; pour Cowork, la page des surfaces dit même « Cowork won't
change a project's contents, so add anything you want to keep to the project
yourself » (support 15520349). Les fichiers créés apparaissent à côté de la
conversation.

**Tâche planifiée.** Voir la réponse courte : oui en projet Cowork ou en
nouveau Projet, non documenté pour un projet du chat dans l'ancienne
interface. Les projets déplacés vers la nouvelle version gardent « your
instructions, files, full chat history, and scheduled tasks » (support
9517075), ce qui confirme que des projets classiques portent déjà des tâches
planifiées.

## 3. Tâches planifiées

### 3.1 Tâches planifiées Cowork et claude.ai (support 13854387)

- **Offres** : toutes les offres payantes (Pro, Max, Ultra, Team,
  Enterprise), dans Cowork et dans la nouvelle expérience. Pas Free.
- **Création** : dans la nouvelle expérience, depuis n'importe quelle
  conversation (« Every Monday at 9 AM, … »), puis « Schedule » ; dans
  Cowork, « Scheduled », « New task », « Create with Claude » ou « Set up
  manually » (nom, prompt, mode d'approbation, fréquence, modèle, dossier) ;
  ou `/schedule` dans une tâche Cowork (support 13345190). Dans un projet
  Cowork : l'onglet « Scheduled tasks » du projet (support 14116274) ;
  libellés exacts de l'interface française **[à vérifier]**.
- **Fréquence** : horaire, quotidienne, hebdomadaire, jours ouvrés, ou
  manuelle. Le minimum proposé est donc horaire. Aucune expression cron
  n'est documentée pour Cowork.
- **Où elle tourne** : dans le cloud, « even when your computer is asleep or
  the Claude Desktop app is closed ». Exception : si on choisit un dossier
  local, « Require this computer » s'active et la tâche ne tourne que si
  l'ordinateur est éveillé et Claude Desktop ouvert (option réservée aux
  organisations où « Computer access » est activé, application à un compte
  Pro **[à vérifier]**).
- **Connecteurs, Skills, plugins** : « the same capabilities as regular Cowork
  tasks, including connected tools, skills, and installed plugins ». Buffer
  est donc utilisable.
- **Réseau des scripts** : les sessions Cowork exécutent le code dans un
  environnement isolé sur les serveurs d'Anthropic, et « network access
  follows the egress settings you've configured » (support 13345190).
  Application exacte des réglages de la page claude.com aux tâches cloud :
  **[à vérifier]**.
- **Mémoire d'une exécution à l'autre** : chaque exécution est « its own
  Cowork session ». Les sessions cloud partent de la mémoire du compte et y
  renvoient ce qui en ressort (support 13345190) ; un projet Cowork a sa
  propre mémoire. Qu'une exécution planifiée dans un projet lise et écrive la
  mémoire de ce projet est l'interprétation logique **[à vérifier en test]**.
  Les tâches travaillent « with your connectors and the files saved to your
  Claude account » ; qu'une exécution relise un fichier créé par la
  précédente n'est pas documenté **[à vérifier]**.
- **Notifications** : « When Claude finishes a task or needs your input,
  you'll get a notification on your phone » (support 15520349). Que cela
  vaille pour une exécution planifiée : **[à vérifier en test]**. Les
  exécutions passées se relisent dans « Scheduled ».
- **Validation en cours de route** :
  - mode d'approbation par tâche : Manual, Auto, Skip (support 13345190) ;
  - un outil de connecteur réglé sur « Always ask » : « a scheduled task that
    uses it may wait for your answer or finish without the tool ». Le
    comportement n'est donc pas garanti ;
  - pour qu'une tâche utilise sans demander un outil réglé sur « Always
    ask » : mode Manual et « Allow for all scheduled runs ».
- **Limites utiles pour l'agent** :
  - les transferts de fichiers vers une application connectée (bêta) ne
    marchent pas dans les tâches planifiées (support 18534325) : envoyer une
    image à Buffer depuis une tâche planifiée passera par un autre chemin,
    par exemple une URL d'image si l'outil Buffer l'accepte **[à vérifier
    chez Buffer]** ;
  - Anthropic conseille, pour les tâches planifiées : « Don't schedule tasks
    that access sensitive files, send messages on your behalf, make
    purchases, or take other actions that are difficult to undo », et de
    passer en « Manually approve » pour « Any content published » et les
    « Actions taken by scheduled tasks running on your behalf » (support
    13364135). Programmer des posts sans relecture va contre ce conseil.

### 3.2 Tâches planifiées cloud de Claude Code, sur claude.ai/code (routines)

Source : https://code.claude.com/docs/en/routines.

- **Statut** : « research preview », y compris sur Enterprise ; comportement,
  limites et API peuvent changer.
- **Offres** : Pro, Max, Ultra, Team, Enterprise. Création sur
  claude.ai/code/routines, dans le desktop, ou avec `/schedule` dans le CLI.
- **Déclencheurs** : horaire (récurrent ou une seule fois), appel d'API
  (`/fire` avec jeton), événement GitHub.
- **Fréquence minimale** : une heure ; une expression cron plus fréquente est
  refusée. Une heure pile peut démarrer avec plusieurs minutes de retard :
  choisir par exemple 9 h 07.
- **Où** : infrastructure cloud gérée par Anthropic ; « they keep working when
  your laptop is closed ».
- **Dépôts** : clonés à chaque exécution, depuis la branche par défaut.
  Claude pousse sur une branche `claude/` « unless your prompt directs it to
  push to another branch » ; les règles de protection de branche GitHub
  s'appliquent. Si la connexion GitHub manque, la tâche saute ses exécutions
  jusqu'à 72 heures, puis s'éteint.
- **Connecteurs** : tous les connecteurs du compte sont inclus par défaut, à
  restreindre ; ils passent par les serveurs d'Anthropic, sans liste de
  domaines. Les serveurs ajoutés en local (`claude mcp add`) n'y sont pas ;
  pour une tâche à un seul dépôt, un `.mcp.json` commité marche aussi.
- **Skills** : celles commitées dans `.claude/skills/` du dépôt et celles
  activées sur le compte claude.ai ; jamais `~/.claude/skills/` de
  l'ordinateur (code.claude.com/docs/en/skills).
- **Réseau des scripts** : environnement « Default » en accès « Limited » avec
  les gestionnaires de paquets ; on peut lister des domaines ou passer en
  « Full ». **Secrets réseau** (Pro et plus) : une clé d'API stockée sur
  l'environnement, ajoutée par le proxy aux requêtes vers les hôtes listés,
  jamais visible dans la session (code.claude.com/docs/en/cloud-environments).
  C'est la seule surface cloud documentée qui range proprement une clé
  Reddit, YouTube ou X.
- **Mémoire** : aucune hors Git. Chaque exécution repart d'un clone neuf ; la
  mémoire n'est gardée que si elle est poussée.
- **Permissions** : la session démarre en mode « auto » ; un classifieur
  autorise ou bloque. Elle s'arrête pour attendre une réponse en cas de règle
  « ask » ou de blocages répétés.
- **Consentement** : le prompt enregistré « is therefore not live user input
  and can't act as approval or consent for actions during the run ». Écrire
  « programme les posts » dans le prompt ne vaut pas le « oui » de
  l'utilisateur.
- **Validation après coup** : chaque exécution « opens as a full session » :
  on voit ce que Claude a fait et on peut « continue the conversation ».
- **Notifications** : la page n'en décrit pas pour les tâches cloud
  **[à vérifier]**. Les sessions cloud se suivent dans l'app mobile ; le
  desktop envoie une notification système quand une session Code se termine
  et qu'on ne la regarde pas (code.claude.com/docs/en/desktop).
- **Limites d'usage** : 100 exécutions planifiées par heure et par compte ;
  « Run now » limité à 30 par heure et par tâche ; l'usage compte dans
  l'abonnement comme une session interactive.

### 3.3 Tâches planifiées locales de Claude Code desktop

Source : https://code.claude.com/docs/en/desktop-scheduled-tasks.

- **Offres** : l'onglet Code exige Pro, Max, Ultra, Team ou Enterprise
  (desktop-quickstart) ; tâches locales à partir de Claude Desktop 1.1.5368.
- **Fréquence** : Hourly, Daily, Weekdays, Weekly, Manual, Custom (cron en
  heure locale). Le formulaire refuse moins d'une heure ; Claude, à qui on le
  demande dans une session, peut régler une minute.
- **Où** : sur l'ordinateur, seulement si l'application est ouverte et
  l'ordinateur éveillé. Exécution manquée : un seul rattrapage, pour le
  dernier créneau manqué des 7 derniers jours, avec une notification.
- **Fichiers** : accès direct au dossier choisi, ou une « worktree » Git
  isolée par exécution. Le prompt de la tâche est un `SKILL.md` dans
  `~/.claude/scheduled-tasks/<nom>/`.
- **MCP** : fichiers de configuration et connecteurs du compte, livrés par
  l'application (code.claude.com/docs/en/mcp, « How connectors reach Claude
  Code »).
- **Skills** : `~/.claude/skills/` est lu, car la tâche tourne en local
  (code.claude.com/docs/en/skills).
- **Réseau** : celui de l'ordinateur.
- **Permissions** : mode propre à chaque tâche. Une exécution bloquée sur une
  invite de permission attend dans sa session. Les outils MCP marqués
  `requiresUserInteraction` demandent à chaque appel et bloquent chaque
  exécution.
- **Validation** : la session de l'exécution s'ouvre depuis l'historique ; on
  y répond comme dans une session normale.

### 3.4 `/loop` (Claude Code, session ouverte)

Source : https://code.claude.com/docs/en/scheduled-tasks.

- Intervalle minimal d'une minute ; la tâche ne vit que dans la session
  ouverte, s'arrête si le terminal se ferme, sans rattrapage ; une tâche
  récurrente expire 30 jours après sa création.
- Hérite des MCP et permissions de la session.
- Pour une planification durable, la page renvoie aux tâches cloud, aux
  tâches desktop ou à GitHub Actions. Ne convient pas à un rendez-vous
  hebdomadaire.

### 3.5 Tâches planifiées dans un nouveau Projet (bêta)

Source : https://code.claude.com/docs/en/claude-projects.

- Claude crée une tâche planifiée cloud quand on la demande dans le projet ;
  elle tourne comme fils du projet et peut « continue a thread rather than
  start a new session ».
- Un fil qui attend une réponse ou une approbation apparaît dans « Waiting on
  you » ; le desktop envoie une notification quand « a thread needs your
  input » ; le mobile permet de suivre et de répondre.
- Archiver le projet suspend ses tâches ; le supprimer les éteint.

## 4. Cowork

**Ce que c'est.** « Claude Cowork uses the same agentic architecture that
powers Claude Code, with no terminal required » : Claude prend une tâche en
plusieurs étapes, l'exécute et rend des fichiers finis (support 13345190).
Depuis le 6 octobre 2026, les nouvelles tâches Cowork des offres Pro, Max et
Ultra tournent dans le cloud, sans réglage pour choisir (support 15520349).

**Offres.** Payantes seulement : desktop (macOS, Windows, Linux en bêta) sur
toutes ; web et mobile sur Pro, Max, Ultra, Team (bêta) et Enterprise si
l'Owner l'active ; panneau latéral de Chrome sur toutes.

**Nouvelle expérience.** Chat et Cowork fusionnent : plus de choix de mode,
« What you could previously only do in Claude Cowork is available from any
conversation ». Déploiement progressif sur Pro, Max, Ultra ; sur Team et
Enterprise si « Chat and Cowork unified » est activé ; pas de retour arrière
(support 16761823). Si le champ de saisie n'affiche plus « Chat » et
« Cowork », le compte l'a.

**Projets dans Cowork.** Instructions, tâches planifiées propres au projet,
contexte (dossier local, projet du chat lié, URL), mémoire du projet ; partage
sur Team et Enterprise ; import d'un projet du chat (support 14116274). Les
projets liés à un dossier local ne lancent des sessions Cowork que sur
desktop (support 15520349).

**Skills et plugins.** Skills du compte (Customize > Skills). Plugins : offres
payantes, ajoutés dans Customize > Plugins ou par un fichier ; ils regroupent
Skills, connecteurs et sous-agents et suivent le compte vers le chat, Cowork
et Claude Code (support 13837440). Cowork charge Skills et plugins du compte
au début de chaque session et ne lit pas `~/.claude` (claude.com/docs/cowork/overview).
Selon les surfaces : les Skills se chargent partout ; les agents et hooks d'un
plugin sont ignorés dans le chat sauf dans la nouvelle expérience ; un serveur
MCP local ne tourne que dans une session Cowork sur l'ordinateur
(claude.com/docs/plugins/platform-support).

**Connecteurs.** Ceux du compte, sur desktop, web et mobile ; les connecteurs
locaux et les plugins à serveur MCP local passent par l'application desktop
(support 15520349).

**Dispatch** est en cours de retrait, fermé aux nouveaux utilisateurs
(support 16761823) : ne pas s'appuyer dessus.

## 5. Claude Code local (CLI)

- **Skills** : `~/.claude/skills/` (tous les projets de l'ordinateur),
  `.claude/skills/` du projet, plugins, et Skills du compte claude.ai
  synchronisés dans `~/.claude/skills/synced/` avec une connexion claude.ai
  et la version 2.1.273 ou plus (code.claude.com/docs/en/skills).
- **Plugins** : installés par `/plugin` ou `claude plugin install` ; un plugin
  ajouté sur claude.ai arrive dans Claude Code comme plugin synchronisé
  (claude.com/docs/plugins/platform-support). La marketplace `join-medicis`
  du dépôt s'installe donc directement.
- **MCP** : `claude mcp add --transport http <nom> https://mcp.buffer.com/mcp`,
  ou les connecteurs du compte claude.ai, chargés seulement avec une
  connexion claude.ai (pas avec `ANTHROPIC_API_KEY`, `apiKeyHelper` ou un
  jeton `setup-token`). `claude mcp add --web` ajoute un connecteur au compte
  depuis le terminal (v2.1.330 ou plus sur Pro, Max, Ultra)
  (code.claude.com/docs/en/mcp).
- **Tâches planifiées locales** :
  - `/loop` (section 3.4) ;
  - tâches du desktop (section 3.3) ;
  - planificateur du système (cron, launchd, Planificateur de tâches) qui
    lance `claude -p` ; la page du mode non interactif recommande
    `--permission-prompts none` « when nobody is available to answer
    permission prompts, for example in a scheduled job »
    (code.claude.com/docs/en/headless) ;
  - `/schedule` crée une tâche **cloud**, pas locale (routines).
- **Validation à distance** : avec Remote Control, Claude peut envoyer une
  notification push quand une tâche longue finit ou « when it needs a
  decision from you » (code.claude.com/docs/en/mobile). Les canaux
  (Telegram, Discord, iMessage) poussent des messages dans une session
  ouverte et permettent de répondre, en « research preview »
  (code.claude.com/docs/en/channels).

## 6. Tableau comparatif

« Projet claude.ai » = projet classique du chat. Le nouveau Projet (bêta) a sa
colonne, parce qu'il réunit ce que l'agent demande.

| | Projet claude.ai (chat) | Cowork ou nouvelle expérience : projet + tâche | Nouveau Projet (bêta) | claude.ai/code : tâche cloud | Claude Code desktop : tâche locale | Claude Code CLI |
|---|---|---|---|---|---|---|
| **Offre** | Toutes, Free compris (5 projets) | Payantes (Pro et plus) | Pro, Max, Ultra en déploiement avec liste d'attente ; Team ; Enterprise hors Lite, si l'Owner l'active | Pro et plus ; « research preview » | Pro et plus ; Desktop 1.1.5368+ | Pro et plus (connexion claude.ai) ou clé d'API |
| **Tâche planifiée** | Non documentée | Oui, propre au projet ; horaire à hebdo ; cloud | Oui, en fils du projet | Oui ; 1 h minimum ; API et GitHub aussi | Oui ; app ouverte, ordinateur éveillé ; 1 rattrapage sur 7 jours | `/loop` (session ouverte) ; cron + `claude -p` |
| **Connecteur Buffer** | Oui (annuaire, vérifié) | Oui | Oui | Oui (inclus par défaut) | Oui | Oui (compte claude.ai ou `claude mcp add`) |
| **Skills** | Oui (compte ; exécution de code requise) | Oui (compte) + plugins | Oui (compte + dépôts) | Oui (dépôt + compte) | Oui (local + compte) | Oui (local, projet, plugins, compte) |
| **Scripts Python avec réseau** | Bac à sable ; paquets seulement par défaut ; domaines en plus **[à vérifier sur Pro]** ; pas de coffre à clés | Idem, environnement isolé **[à vérifier en cloud]** | Environnement cloud : domaines listés ou « Full » ; secrets réseau | Idem ; secrets réseau | Réseau de l'ordinateur | Réseau de l'ordinateur |
| **Mémoire persistante** | Connaissances déposées par l'utilisateur + mémoire du projet (sujets) | Instructions + mémoire du projet ; Cowork ne modifie pas le projet | Mémoire en fichiers (`MEMORY.md`), fichiers « Context » | Seulement ce qui est poussé sur Git | Fichiers du dossier local | Fichiers locaux + mémoire automatique |
| **Validation humaine** | En direct seulement | Réponse dans la session de l'exécution ; notification mobile **[à vérifier pour une tâche]** ; « Always ask » non garanti | Fil dans « Waiting on you » ; notification desktop | Session de l'exécution à continuer ; notification non documentée | Session de l'exécution ; notification système | Remote Control (push) ; canaux en aperçu |
| **Installation, non-technicien** | Très simple, mais rien d'automatique | Simple : tout dans l'interface | Simple si l'accès est ouvert ; bêta | Moyenne : GitHub, dépôt privé, environnement | Moyenne : application, dossier, ordinateur allumé | Technique : terminal, planificateur, permissions |

## 7. Comparaison avec l'Agent SEO (référence)

L'Agent SEO (`plugins/agent-seo/`) tourne sur claude.ai/code avec une tâche
planifiée et garde sa mémoire dans un dépôt GitHub privé (`memoire/`,
`sujets.md`, `apprentissages.md`), poussée sur `main`. Il a aussi une version
locale (desktop, launchd, cron, Planificateur de tâches) et une version Dust.

Ce qui se transpose tel quel à l'agent social, pour sa version Claude Code :
dépôt privé, `AGENTS.md` comme méthode, scripts Python sans dépendance,
`local/lancer.sh`, règle « une correction devient une règle seulement après
ton oui ».

Ce qui change :

- **L'agent SEO n'agit que dans son dépôt** : un brouillon d'article ne sort
  de rien. **L'agent social écrit dans Buffer**, donc vers une publication.
  La validation avant programmation devient obligatoire, et le prompt
  planifié ne peut pas la remplacer (routines, « can't act as approval or
  consent »).
- **Les clés d'API de la veille** (YouTube, X, éventuellement Reddit) : la
  version claude.ai/code les range en secrets réseau ; la version
  Projet ou Cowork n'a pas de coffre documenté.
- **Une version sans GitHub** devient possible avec un projet Cowork et sa
  tâche, ce que l'Agent SEO n'a pas.

Fait nouveau pour l'Agent SEO : la page des tâches cloud dit maintenant
« Claude pushes its work to a branch prefixed with `claude/` unless your prompt
directs it to push to another branch », sous réserve des règles de
protection de branche. `plugins/agent-seo/LANCER.md` écrit encore « la
documentation ne dit pas si elle peut pousser sur la branche principale » :
à mettre à jour (non modifié ici).

## 8. Schémas possibles pour l'agent social

### Schéma A : une tâche, des brouillons Buffer, validation dans Buffer

1. Lundi, la tâche fait la veille, rédige le lot avec les Skills, crée chaque
   post **en brouillon** dans Buffer, puis écrit le récapitulatif dans sa
   session.
2. L'utilisateur relit, corrige et approuve dans Buffer.

- Faits : Buffer annonce que les brouillons ne partent pas sans approbation
  dans Buffer (fiche claude.com) ; une tâche planifiée a les connecteurs du
  compte (support 13854387).
- Marche sur : toutes les surfaces qui ont une tâche planifiée.
- Limites :
  - la validation sort de Claude : les corrections faites dans Buffer ne
    reviennent à l'agent que s'il relit les posts au passage suivant
    (`get_post`, `list_posts`) **[à tester]** ;
  - le fonctionnement exact des brouillons Buffer (paramètre de
    `create_post`, créneau gardé ou non, offre Buffer requise pour
    l'approbation) **[à vérifier chez Buffer]** ;
  - images : pas de transfert de fichiers dans une tâche planifiée.

### Schéma B : une tâche qui prépare, validation dans la session de l'exécution

1. Lundi, la tâche prépare le lot numéroté (et, au plus, des brouillons
   Buffer), puis termine par une question : « Je programme les posts 1 à 8 ? ».
2. L'utilisateur ouvre la session de l'exécution (notification, page
   « Scheduled », historique de la tâche) et répond « oui », « oui sauf 3 »
   ou corrige.
3. Claude programme dans Buffer dans cette même session : le « oui » est une
   entrée en direct de l'utilisateur.

- Faits : une exécution Cowork est une session qu'on reprend comme une autre
  tâche (support 13854387 et 13345190) ; une exécution cloud de Claude Code
  s'ouvre comme une session complète qu'on peut continuer (routines) ; dans
  un nouveau Projet, le fil attend dans « Waiting on you ».
- Marche sur : Cowork et nouvelle expérience, nouveau Projet, claude.ai/code,
  desktop.
- Limites :
  - dépend de l'utilisateur qui ouvre la session ; rien ne relance s'il ne
    répond pas ;
  - une session cloud reprise après une longue pause peut repartir d'un
    environnement neuf (VM mise en pause puis récupérée,
    code.claude.com/docs/en/cloud-environments), ce qui compte pour les
    fichiers non poussés ;
  - notification de fin d'exécution planifiée **[à vérifier]** selon la
    surface.
- Avantage : les corrections sont dans la conversation, l'agent peut
  proposer une règle de voix en une ligne, comme l'Agent SEO.

### Schéma C : deux tâches et un état partagé

1. Lundi, la tâche A prépare le lot et l'écrit dans un état que la tâche B
   relira : un fichier `lots/AAAA-Sxx.md` poussé sur `main` (claude.ai/code,
   desktop, CLI), ou des idées Buffer (`create_idea`, tags) **[à tester]**.
2. L'utilisateur marque les posts validés : il édite le fichier sur GitHub,
   ou tague ou déplace l'idée dans Buffer.
3. Mercredi, la tâche B programme seulement ce qui est marqué, puis archive.

- Marche bien sur : claude.ai/code et Claude Code local, grâce au fichier.
- Limites :
  - en Cowork, aucun fichier écrit par une exécution et relu par la suivante
    n'est documenté ; la mémoire n'est pas un registre exact ;
  - la tâche B agit sans « oui » en direct : elle s'appuie sur une marque
    laissée par l'utilisateur, à rendre explicite et vérifiable ;
  - un post validé en retard attend une semaine ; deux exécutions
    consomment deux fois l'usage.

### Écarté : validation au milieu de l'exécution

Mettre l'outil `create_post` de Buffer sur « Always ask » pour que la tâche
s'arrête et attende : la documentation dit que la tâche « may wait for your
answer or finish without the tool » (support 13345190). Sur desktop, un outil
`requiresUserInteraction` bloque chaque exécution. Comportement non garanti :
à tester, pas à bâtir dessus.

## 9. Recommandation

**1. Version prioritaire : un projet Cowork (ou de la nouvelle expérience) et
sa tâche planifiée hebdomadaire, avec le schéma B adossé au schéma A.**

- C'est la demande de l'utilisateur, et c'est la seule voie « Projet +
  tâche » ouverte à toutes les offres payantes sans bêta ni liste d'attente.
- Tout se règle dans l'interface, sans GitHub ni terminal : ZIP des Skills
  Join Médicis dans Customize > Skills, connecteur Buffer vérifié, projet avec
  instructions, tâche du projet le lundi. La tâche tourne dans le cloud,
  ordinateur éteint.
- Déroulé : la tâche du lundi fait la veille, rédige le lot, crée **au plus
  des brouillons** dans Buffer, termine par le lot numéroté et la question.
  L'utilisateur répond dans la session (« oui », « oui sauf 3 »,
  corrections) et Claude programme ; ou il approuve directement les
  brouillons dans Buffer.
- Pourquoi jamais de programmation directe par la tâche : le prompt planifié
  ne vaut pas consentement (routines) ; Anthropic déconseille les tâches
  planifiées qui publient en votre nom (support 13364135) ; un brouillon non
  validé ne part pas (fiche Buffer).
- Source de vérité de « déjà proposé, déjà programmé » : Buffer lui-même
  (`list_posts`, `list_ideas`), relu à chaque exécution. La mémoire du projet
  garde les préférences et les règles de voix, pas le registre.
- Scripts de veille : rangés dans un Skill (ZIP), exécutés dans le bac à
  sable. Conditions à vérifier avant d'écrire : domaines réseau autorisables
  sur Pro, et sort des sources qui exigent une clé, faute de coffre
  documenté (sources sans clé ou recherche web à privilégier dans cette
  version).

**2. Version Claude Code : calquée sur l'Agent SEO**, pour ceux qui ont
besoin de clés d'API, d'une mémoire exacte et de scripts testés. Dépôt privé,
tâche cloud sur claude.ai/code, environnement « Limited » avec les domaines
des sources et des **secrets réseau**, Buffer inclus comme seul connecteur,
mémoire en fichiers poussés sur `main`. Validation par le schéma B, ou C avec
le fichier `lots/`. Variante locale : tâche du desktop ou planificateur du
système, comme `plugins/agent-seo/local/`.

**3. Nouveau Projet (bêta) : la cible de convergence, à prototyper dès que
l'accès est ouvert.** Il réunit tout ce que l'agent demande : instructions
jusqu'à 16 000 caractères, mémoire en fichiers lisibles et modifiables,
fichiers « Context », environnement cloud avec secrets réseau, connecteurs et
Skills du compte, tâches planifiées en fils, « Waiting on you » pour la
validation. Ne pas en faire la base d'un agent public tant qu'il est en bêta
avec liste d'attente ; il consomme aussi l'offre plus vite et ne se partage
pas (code.claude.com/docs/en/claude-projects).

**Avant d'écrire, un passage d'essai (« Run now ») sur le compte de
l'utilisateur** pour trancher les **[à vérifier]** : brouillon Buffer créé
et non publié, notification reçue, mémoire du projet relue par l'exécution
planifiée, domaines réseau joignables depuis la tâche, reprise de la session
le lendemain avec Buffer toujours disponible.

## 10. Questions ouvertes

1. Le compte de l'utilisateur a-t-il la nouvelle expérience (plus de choix
   « Chat » / « Cowork ») et l'accès aux nouveaux Projets ?
2. Une tâche planifiée créée dans un projet Cowork lit-elle les instructions,
   le contexte et la mémoire du projet, et y écrit-elle ? (Logique, non
   écrit.)
3. Une tâche créée depuis une conversation de projet dans la nouvelle
   expérience est-elle rattachée au projet ?
4. Réglages réseau sur Pro : « Domain allowlist » et « Additional allowed
   domains » sont-ils proposés, et s'appliquent-ils aux sessions et tâches
   cloud de Cowork ?
5. Où ranger une clé d'API dans la version claude.ai sans l'exposer
   (connaissances, instructions et mémoire ne sont pas des coffres) ?
6. Notifications : une exécution planifiée Cowork ou Claude Code
   envoie-t-elle une notification de fin ? Par quel canal (mobile, e-mail,
   desktop) ?
7. « Always ask » dans une exécution planifiée : attend-elle ou saute-t-elle
   l'outil, et combien de temps attend-elle ?
8. Buffer : paramètre exact pour créer un brouillon, approbation dans Buffer
   selon l'offre Buffer, créneau gardé ou non, images par URL. Hors du
   périmètre « sources officielles Anthropic » de cette note : à prendre dans
   la note sur Buffer.
9. Une exécution planifiée en mode « auto » (claude.ai/code) laisse-t-elle
   passer un `create_post` en brouillon, alors que le prompt planifié ne vaut
   pas consentement ? À tester avec « Run now ».
10. Pour plus tard : Dust, ChatGPT, Grok. À comparer sur les mêmes lignes du
    tableau (offre, tâche, connecteur Buffer, Skills, scripts, mémoire,
    validation, installation).
