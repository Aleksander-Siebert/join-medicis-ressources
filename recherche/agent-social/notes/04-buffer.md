# Buffer, brique de publication de l'agent social

Statut : note de recherche, rien n'est écrit dans `plugins/`. Lecture le
**2 décembre 2026** pour toutes les sources ci-dessous.

## En-tête

### Sources primaires (Buffer)

| Code | Source | Remarque |
|---|---|---|
| [MCP] | https://developers.buffer.com/guides/integrations/mcp.md (et `.html`) | l'URL sans extension renvoie **404** |
| [CLAUDE] | https://developers.buffer.com/guides/integrations/claude.md | |
| [SETUP] | https://developers.buffer.com/guides/mcp-setup.md | |
| [AUTRES] | https://developers.buffer.com/guides/integrations/other-ai-tools.md | clé API en en-tête |
| [GPT] / [GROK] | https://developers.buffer.com/guides/integrations/chatgpt.md , grok.md | |
| [INDEX] | https://developers.buffer.com/index.md (= llms.txt, 74 pages suivies) | |
| [AUTH] | https://developers.buffer.com/guides/authentication.md | |
| [LIM] | https://developers.buffer.com/guides/api-limits.md | |
| [POSTS] | https://developers.buffer.com/guides/posts-and-scheduling.md | |
| [CAR] | https://developers.buffer.com/guides/character-limits.md | |
| [ERR] | https://developers.buffer.com/guides/error-handling.md | |
| [MET] | https://developers.buffer.com/guides/post-metrics.md | |
| [MEDIA] | https://developers.buffer.com/guides/hosting-media.md | |
| [EFF] | https://developers.buffer.com/guides/efficient-api-usage.md | section « Prompts for AI agents » |
| [EX] | https://developers.buffer.com/examples/create-draft-post.md , create-threaded-post.md , create-scheduled-post.md , create-image-post.md | |
| [CI] | https://developers.buffer.com/guides/content-items.md | |
| [MIG] | https://developers.buffer.com/guides/rest-migration.md | |
| [CLI] | https://developers.buffer.com/guides/cli.md | |
| [AGENT] | https://developers.buffer.com/guides/agent-setup.md | |
| [REF] | https://developers.buffer.com/reference.md | schéma GraphQL complet |
| [LOG] | https://developers.buffer.com/changelog.md | dernière entrée : 1er décembre 2026 |
| [PAGE-MCP] | https://buffer.com/mcp | page marketing |
| [PRIX] | https://buffer.com/pricing et https://buffer.com/pricing.md | `/pricing/free` redirige vers `/pricing` ; FAQ : tarifs « last updated in November 2025 » |
| [ART] | https://buffer.com/resources/how-to-post-on-social-media-from-claude/ | publié le 12 août 2026 |
| [AIDE-API] | https://support.buffer.com/articles/using-buffers-api-GtIYIQilz5 | |
| [AIDE-CONN] | https://support.buffer.com/en-us/articles/connecting-buffer-to-automation-tools-and-ai-assistants-MMoXpjDEEo | |
| [AIDE-DEP] | https://support.buffer.com/en-us/articles/troubleshooting-buffers-api-VgBuQXUCDI | |
| [AIDE-CLE] | https://support.buffer.com/en-us/articles/how-to-create-your-buffer-api-key-ShIgYVwM6j | |
| [META] | https://mcp.buffer.com/.well-known/oauth-protected-resource , https://auth.buffer.com/.well-known/oauth-authorization-server | métadonnées OAuth publiques |
| [DUST] | https://docs.dust.tt/docs/remote-mcp-server | côté Dust |

### Autres sources

- [COMM] `ahernan2/buffer-mcp`, cloné dans
  `/home/user/sources/agent-social/ahernan2_buffer-mcp`, un seul commit
  (`82dd4d8`, 14 mars 2026), 13 fichiers tous lus.
- REA 7.0.0 sur des pages publiques, sans compte (voir la section dédiée).

### Licences

- Documentation Buffer : aucune licence de réutilisation trouvée. Les faits
  sont reformulés, aucun texte n'est recopié.
- `ahernan2/buffer-mcp` : **aucune licence** (ni fichier `LICENSE` ni champ
  `license` dans `package.json`). Inspiration seulement, rien n'est copié.

## MCP officiel

### Adresse et authentification

- **Adresse unique** : `https://mcp.buffer.com/mcp` (serveur distant, HTTP)
  [MCP]. Buffer avertit : c'est le seul point d'accès MCP officiel, une
  installation « en un clic » depuis une liste tierce est à relire [MCP].
- **OAuth ou clé : tranché.** Les deux voies arrivent au même serveur.
  - Doc développeurs la plus récente ([CLAUDE], [SETUP], [MCP]) et page
    d'aide [AIDE-CONN] : Claude (web, bureau, Claude Code), ChatGPT, Grok,
    Cursor, Notion, Perplexity, Raycast, Zapier passent par **OAuth, sans
    clé**. [SETUP] : « sign in with OAuth via DCR » pour tout autre client.
  - La clé API n'est que le **repli** pour un client absent de la liste
    qui sait poser un en-tête : `Authorization: Bearer <clé>` [AUTRES].
    [AIDE-CONN] précise que la carte « MCP » des réglages ne fait plus de
    connexion directe et renvoie vers une clé.
  - D'où la contradiction apparente : l'article [ART] (12 août 2026) décrit
    aussi une voie « API » pour Claude Desktop avec Node.js 18 et un bloc de
    configuration. [AIDE-DEP] montre que ce bloc lance
    `npx -y mcp-remote https://mcp.buffer.com/mcp --header "Authorization: Bearer API_KEY"`,
    un pont local vers le même serveur. Ce n'est pas un autre serveur.
- **Vérifié sur les métadonnées publiques** [META] : réponse `401` sans
  jeton avec `WWW-Authenticate: Bearer realm="buffer-mcp"` ; serveur
  d'autorisation `https://auth.buffer.com`, enregistrement dynamique
  (`registration_endpoint` `https://auth.buffer.com/reg`), PKCE `S256`,
  clients publics (`token_endpoint_auth_methods_supported: none`), jeton en
  en-tête seulement. Portées annoncées par le serveur MCP : `posts:*`,
  `ideas:*`, `account:*`, `insights:read`, `engagements:*`, `snippets:*`,
  `channels:write`, `notes:*`.
- **Portée de la connexion** : tout le compte, toutes les organisations et
  tous les canaux, sans cloisonnement par organisation [MCP] [AUTH].

### Conventions communes [MCP]

- Chaque identifiant : 24 caractères hexadécimaux ; un identifiant inventé
  est rejeté par le schéma avant de coûter une requête [EFF].
- Dates : ISO 8601 **avec décalage UTC** (`2026-08-11T17:00:00-05:00`).
  `get_account` renvoie le fuseau du compte et son heure locale actuelle.
- Listes : `first` et `after`, 20 par défaut, 100 au plus.
- Outils d'écriture : `create_post`, `edit_post`, `delete_post`,
  `create_idea` et les outils d'écriture de modèles. La plupart des
  clients demandent une approbation avant de les lancer.
- Les outils d'écriture renvoient l'objet enregistré ; les outils de posts
  renvoient `allowedActions`.
- Chaque réponse porte le quota restant par fenêtre et le délai de remise à
  zéro ; sous 10% restants, une note d'alerte s'ajoute ; un `429` porte
  `Retry-After`.

### Liste exacte des outils (17) et de leurs paramètres [MCP]

Obligatoire en **gras**.

| Outil | Paramètres | Rôle |
|---|---|---|
| `get_account` | aucun | compte, e-mail, nom, fuseau, heure locale ; par organisation : ID, nom, limites du plan, nombre de membres |
| `list_channels` | **`organizationId`** | canaux : ID, nom, nom affiché, `service`, `type`, avatar, état de connexion |
| `get_channel` | **`channelId`** | planning de publication, objectifs, état de la file, fuseau, raccourcisseur de liens, données propres au réseau |
| `list_posts` | **`organizationId`**, `channelIds`, `status` (`draft`, `needs_approval`, `scheduled`, `sending`, `sent`, `error`), `tagIds`, `dueAt` {start, end}, `createdAt` {start, end}, `sort` (`dueAt` ou `createdAt`, `asc` ou `desc`), `first`, `after`, `includeMetrics` | posts avec statut, texte, dates, canal, tags, médias, `via`, erreur, `allowedActions` |
| `get_post` | **`postId`**, `includeMetrics` | un post complet, `metadata` (ex. fil X), message d'échec si `error` |
| `create_post` | **`channelId`**, **`schedulingType`** (`automatic` ou `notification`), `mode` (`addToQueue` par défaut, `shareNow`, `shareNext`, `customScheduled` avec `dueAt`), `text`, `dueAt` (toujours dans le futur), `tagIds`, `assets` (image, vidéo, ou document sur LinkedIn), `metadata` (par réseau), `saveToDraft`, `ideaId`, `draftId` | crée, programme ou publie un post sur **un** canal |
| `edit_post` | **`postId`**, `schedulingType`, `mode`, `text`, `dueAt` (avec `customScheduled`), `tagIds`, `assets` (absent = garder, `[]` = vider, liste = remplacer), `metadata`, `saveToDraft` (repasser en brouillon), `ideaId`, `draftId` | modifie un post, validé comme un post neuf |
| `delete_post` | **`postId`** | suppression définitive, si `deletePost` figure dans `allowedActions` |
| `get_aggregated_post_metrics` | **`organizationId`**, **`startDateTime`**, **`endDateTime`**, `channelIds` (`[]` = résultat vide), `tags` {`in`, `isEmpty`} | totaux et moyennes sur une période |
| `list_ideas` | **`organizationId`**, `tagIds`, `includeUntagged`, `first`, `after` | idées |
| `list_idea_groups` | **`organizationId`** | colonnes du tableau d'idées |
| `create_idea` | **`organizationId`**, **`content`** {`title`, `text`, `media`, `tags`, `services`, `date`} | idée, ne programme rien ; pas de vidéo |
| `list_post_templates` | **`organizationId`**, `visibility` (`private`, `internal`, `public`), `first`, `after` | modèles |
| `get_post_template` | **`postTemplateId`** | un modèle |
| `create_post_template` | **`organizationId`**, **`title`**, **`body`** (`{{placeholders}}`), **`description`**, `emoji`, `visibility` (`private` par défaut ou `internal`) | crée un modèle |
| `update_post_template` | **`postTemplateId`**, `title`, `body`, `description`, `emoji`, `visibility` | modifie |
| `delete_post_template` | **`postTemplateId`** | supprime |

Un **prompt** MCP en plus : `review_weekly_posts` (posts programmés de la
semaine, groupés par canal) [MCP].

Règles d'`edit_post` à respecter [MCP] [REF] :

- ne pas renvoyer un champ qu'on ne change pas (risque d'écraser une
  version plus récente) ;
- `assets`, un tableau `metadata.<réseau>.thread` et un objet `metadata`
  remplacent en bloc : les envoyer complets ;
- envoyer un `mode` **reprogramme** le post même si c'est le même mode ;
- `firstComment`, `linkAttachment`, `annotations` LinkedIn : gardés si
  absents, effacés si `null` ;
- `text` absent = garder, `""` ou `null` = effacer [REF].

### Ce que le MCP ne sait pas faire

- **Envoyer un fichier** : pas d'envoi de média, seulement une URL publique
  [MEDIA] [AIDE-API]. Des `id` d'assets « issus de la fin d'un envoi » sont
  apparus le 30 novembre 2026, marqués expérimentaux [LOG] [REF], sans
  mutation d'envoi documentée **[à vérifier]**.
- **Tags** : aucun outil pour les lister ou les créer (API : `tagsV2`,
  `createTag`) [REF].
- **Plusieurs canaux en un appel** : un `create_post` par canal. L'API a
  `createContentItem`, tout ou rien [CI], absent du MCP.
- **Limites quotidiennes d'un réseau** : `dailyPostingLimits` existe dans
  l'API seulement [REF].
- **Changer le planning de la file** : ni MCP ni API (« posting schedules
  can be read but not changed ») [MIG].
- Notes, snippets, raccourcissement de lien, déplacement en file
  (`movePostInQueue`, expérimental), `publishPostNow` (expérimental) : API
  seulement [REF].
- **Commentaires et engagement** : non pris en charge par l'API [AIDE-API],
  même si les portées `engagements:*` existent déjà [META].
- **Idempotence** : aucune clé ; un `create_post` relancé après une réponse
  perdue crée un **second post** [EFF].

## API GraphQL

- Point d'accès : `POST https://api.buffer.com`, `Authorization: Bearer`,
  JSON `{query, variables}` [INDEX] [AGENT].
- Clé personnelle : Réglages → API (`https://publish.buffer.com/settings/api`),
  e-mail vérifié requis, seul le **propriétaire de l'organisation** crée les
  clés ; permissions cochables `postsRead`, `postsWrite`, `ideasRead`,
  `ideasWrite`, `accountRead`, `accountWrite`, `insightsRead` ;
  expiration 7, 30 (défaut), 60, 90 jours ou 1 an [AIDE-CLE].
- OAuth pour une application tierce : code d'autorisation + PKCE
  obligatoire, `auth.buffer.com/auth` et `/token`, jeton d'accès de 3 600 s
  dans l'exemple, jeton de rafraîchissement **à usage unique** (réutiliser
  un ancien révoque tous les jetons) [AUTH].
- Statistiques : `insightsRead` est **refusé aux applications OAuth
  tierces**, réservé aux clés personnelles [MET]. Le serveur MCP, lui,
  annonce `insights:read` [META] et documente les statistiques [MCP].

### Opérations utiles à l'agent

| Besoin | Comment | Source |
|---|---|---|
| Date précise | `mode: customScheduled` + `dueAt` (exemples en UTC `...Z`) | [POSTS] [EX] |
| File d'attente | `mode: addToQueue` : prochain créneau du planning du canal | [POSTS] |
| Brouillon | `saveToDraft: true` (+ `mode` et `schedulingType` quand même requis) ; statut `draft` ; limites de publication non contrôlées | [EX] [REF] |
| Modifier | `editPost` / `edit_post` | [REF] [MCP] |
| Supprimer | `deletePost` / `delete_post`, définitif ; ne retire pas le post du réseau s'il est déjà publié | [POSTS] |
| Fil X | `metadata.twitter.thread: [{text, assets}…]`, **tous** les messages dedans, `text` = premier message | [EX] [REF] |
| LinkedIn + image | `assets: [{image: {url}}]` | [MEDIA] |
| LinkedIn + PDF (carrousel) | `assets: [{document: {url, thumbnailUrl, title}}]`, les trois requis avec `url` : **deux fichiers à héberger** | [MEDIA] [REF] |
| LinkedIn + lien | `metadata.linkedin.linkAttachment {url, title, description, thumbnail}`, **exclusif** avec des `assets` | [MEDIA] [REF] |
| Premier commentaire LinkedIn | `metadata.linkedin.firstComment` (1 250 caractères) ; **payant** (voir offre gratuite) | [CAR] [PRIX] |
| Mention LinkedIn | `annotations` avec URN (`urn:li:organization:…`) | [REF] |
| Mention IA sur X | `metadata.twitter.isAiGenerated` ; champ général `aiAssisted` dans l'API | [REF] |
| Profil perso ou page | canal `service: linkedin`, `type: profile` ou `page` ; publication automatique pour les deux | [REF] [PRIX] |

`schedulingType` : `notification` seulement pour un profil Instagram
personnel et un groupe Facebook ; `automatic` ou `notification` pour les
autres comptes Instagram, TikTok, YouTube ; `automatic` seulement pour tout
le reste, dont LinkedIn et X [POSTS]. Une notification exige l'app mobile
Buffer (`hasActiveMemberDevice`), et « envoyé » ne veut pas dire « publié »
(`notificationStatus`) [POSTS].

### Limites de caractères imposées par Buffer [CAR]

| Réseau | Texte | Comptage |
|---|---|---|
| LinkedIn (pages et profils) | 3 000 ; premier commentaire 1 250 | unités UTF-16, chaque URL compte 24 |
| X, compte gratuit | 280 | comptage pondéré de X, URL 23, emoji 2 |
| X, Basic/Premium/Premium+ | 25 000 | idem |
| Instagram | 2 196 ; premier commentaire 2 200 | UTF-16, saut de ligne = 2 |
| TikTok | 4 000 (photo, texte) ; 2 200 avec vidéo | UTF-16 |

Les lettres « grasses » ou « italiques » Unicode et la plupart des emoji
comptent **2** : un post LinkedIn tout en gras atteint 3 000 vers 1 500
caractères visibles [CAR]. Dépassement : HTTP 200 et message dans le
`MutationError` (« LinkedIn posts cannot exceed 3000 characters. ») [CAR].

### Erreurs [ERR] [LIM]

- Erreurs typées dans `data` (HTTP 200) : `InvalidInputError`,
  `LimitReachedError`, etc., toutes sous `MutationError { message }`.
- Erreurs système dans `errors` : `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
  `UNEXPECTED`, `RATE_LIMIT_EXCEEDED`.
- `429` : corps `RATE_LIMIT_EXCEEDED` + `window`, en-tête `Retry-After` ; un
  `429` ne consomme pas de quota.
- Limites de requête : coût 175 000 points, profondeur 25, 30 alias,
  50 directives, 15 000 jetons.

### Statistiques (bilan des posts publiés)

- Par post : `includeMetrics` sur `list_posts` / `get_post` ; type normalisé
  (`reactions`, `comments`, `reposts`, `shares`, `impressions`, `reach`,
  `views`, `engagementRate`…) ; LinkedIn ajoute `viewers` et
  `totalTimeWatched` pour la vidéo [MET].
- Agrégé : `get_aggregated_post_metrics`, toujours `postCount`,
  `reactions`, `comments` ; le reste seulement si **tous** les canaux du
  filtre le fournissent (LinkedIn seul : `impressions`, `reach`,
  `engagementRate`) [MET].
- Rafraîchissement quotidien, jusqu'à 24 h de retard ; métrique absente ≠
  zéro ; fenêtre de 365 jours au plus ; **sur l'offre gratuite, le début
  doit tomber dans les 31 derniers jours** [MCP] [MET].
- Posts envoyés et médias conservés **2 ans**, puis supprimés : garder sa
  propre copie des bilans [POSTS] [MET].
- Fiabilité : la page d'aide qualifie ces statistiques d'**expérimentales**
  et déconseille de s'y fier pour un rapport [AIDE-API], alors que la doc
  MCP les présente sans réserve [MCP].
- Tableau des canaux [PRIX] : « Basic Analytics » **non inclus** pour les
  profils X gratuits, inclus pour les profils LinkedIn (avancé : pages
  seulement). Effet sur les métriques renvoyées par l'API **[à vérifier]**.

## Offre gratuite

Source principale : [PRIX] (`pricing.md`), recoupée avec [LIM] et [AIDE-API].

| Élément | Offre gratuite | Payant |
|---|---|---|
| Canaux | **3 au plus** | illimité, facturé par canal |
| Posts programmés | **10 par canal à la fois**, la place se libère à la publication | illimité (plafond d'usage 5 000 par canal) |
| Fils (« Threaded posts ») | **1** | illimité |
| Brouillons | illimités | illimités |
| Idées | 100 | illimitées |
| Tags | 250 | 250 |
| Modèles | inclus | inclus |
| Utilisateurs | 1 | 1 (Essentials), illimité (Team) |
| Premier commentaire programmé | **non inclus** | Essentials et Team |
| Statistiques (Insights) | historique de 30 jours | 2 ans, rapports |
| Intégrations Claude, ChatGPT, Cursor… | incluses | incluses |
| **Accès API** | **inclus** | inclus |
| **Accès MCP** | **inclus** (« Free on every Buffer plan », « even Free ») [PAGE-MCP] | inclus |
| Requêtes (clés API + MCP, partagées) | 150 / 15 min, 600 / 24 h, 1 000 par canal / 30 jours, 3 000 au plus | Essentials 450 / 1 800 / 3 000 par canal jusqu'à 30 000 ; Team 1 500 / 6 000 / 10 000 par canal jusqu'à 100 000 |
| Clés API | **contradiction** : 1 ([LIM], [AIDE-API], [AIDE-CLE]) ou 5 ([PRIX]) **[à vérifier]** | Essentials 3 ou 5, Team 5 |
| Clients d'application | 1 | 3 (Essentials), 5 (Team) |

Les fenêtres sont glissantes ; la limite sur 30 jours ne compte que les
canaux déverrouillés (2 canaux = 2 000 requêtes) [LIM] [AIDE-DEP].

Prix payants écrits sur [PRIX] (en dollars, vus depuis un proxy américain ;
devise affichée en France **[à vérifier]**) :

- Essentials : 6 $ par canal et par mois (facturation mensuelle, canaux 1 à
  10), 5 $ en annuel ;
- Team : 12 $ par canal et par mois, 10 $ en annuel ;
- tarif dégressif au-delà de 10 canaux ; essai gratuit de 14 jours.

**Ce que ça donne pour l'agent** : LinkedIn 2 à 5 posts et X 7 posts par
semaine tiennent dans 10 programmés par canal, à condition de programmer
**une semaine à la fois** (deux semaines de X = 14 > 10). LinkedIn perso,
page entreprise et X font déjà 3 canaux : **Instagram et TikTok imposeront
une offre payante**, ou de renoncer à un canal. Le fil X est limité à 1 sur
l'offre gratuite ; sens exact (1 fil programmé par canal à la fois ?)
**[à vérifier]**, le champ `scheduledThreadsPerChannel` de
`OrganizationLimits` le suggère [REF].

## Branchement par plateforme

| Plateforme | Branchement | Source |
|---|---|---|
| claude.ai (Projet) | Personnaliser → Connecteurs → chercher « Buffer » → Connecter, puis approuver dans Buffer. Variante de l'article : Connectors → Add → Browse Connectors | [CLAUDE] [ART] |
| claude.ai, connecteur personnalisé | URL `https://mcp.buffer.com/mcp`, OAuth par DCR [SETUP] [META]. Buffer recommande plutôt le connecteur de l'annuaire quand il existe [AIDE-API]. Pas de clé possible si l'interface n'accepte pas d'en-tête **[à vérifier côté Anthropic]** | |
| claude.ai, tâche planifiée | usage d'un connecteur dans une tâche planifiée et comportement des demandes d'approbation sans personne devant l'écran **[à vérifier côté Anthropic]** | |
| Claude Code | `claude mcp add --transport http buffer https://mcp.buffer.com/mcp`, puis `/mcp` → Buffer → connexion | [CLAUDE] |
| Claude Code, `.mcp.json` | équivalent `{"mcpServers": {"buffer": {"type": "http", "url": "https://mcp.buffer.com/mcp"}}}` ; avec clé : `"headers": {"Authorization": "Bearer ${BUFFER_API_KEY}"}` (syntaxe Claude Code **[à vérifier]**, en-tête exigé par Buffer [AUTRES]) | |
| Claude Code sans écran (tâche planifiée) | la clé en variable d'environnement évite le navigateur OAuth ; rotation à prévoir (1 an au plus) [AIDE-CLE] | |
| ChatGPT | extension Buffer : https://chatgpt.com/plugins/plugin_asdk_app_6ae21da086548191a7c824ea3dd59064 , « Install plugin » puis « Connect ChatGPT » ; Codex : `codex mcp add buffer --url https://mcp.buffer.com/mcp` | [GPT] |
| Grok | Plugins → Buffer → Connect [GROK] ; ou New Connector → Custom, URL du serveur [AIDE-CONN] | |
| Dust | Spaces → Tools → Add tools → Add MCP Server, **administrateur** seulement ; mode « Automatic » = OAuth par CIMD ou DCR avec PKCE S256, sinon jeton Bearer (lie la connexion à un seul compte) [DUST]. Buffer annonce DCR [META] : la voie automatique devrait marcher **[à vérifier par un test]** | |
| Buffer CLI | `@bufferapp/cli`, clé API, `--dry-run` sur toute mutation, codes de sortie (3 = API, 4 = authentification) ; demande une installation npm globale | [CLI] |
| Instagram, TikTok (plus tard) | mêmes outils ; Instagram exige un média et `metadata.instagram.type` ; TikTok un média ; profil Instagram personnel = notification seulement | [MCP] [POSTS] |

## Ce que REA a montré

Commandes lancées (REA 7.0.0, Chrome sans interface, profil temporaire,
aucune connexion à un compte, aucun corps ni en-tête enregistré) :

1. `analyze-web-bundle` sur `https://buffer.com/pricing` : 23 scripts
   analysés, **0 point d'API**, 0 route, 5 inférences « Next.js ».
2. `capture-browser-scenario` sur `/pricing`, `/mcp` puis
   `developers.buffer.com/guides/integrations/mcp.html` : 208 requêtes.
   **Aucun appel** à `api.buffer.com`, `mcp.buffer.com` ni
   `auth.buffer.com`. Les prix et limites arrivent rendus côté serveur
   (requêtes Next.js `?_rsc`), déjà lus dans le HTML. Le reste est du suivi :
   CookieYes, Google Tag Manager, Google Ads et Analytics, pixel Meta,
   LinkedIn Insight, Microsoft Clarity, Datadog RUM, Sentry, Dub ; sur le
   site développeurs, Segment, Cloudflare Insights, widgets Brainfish et
   Help Scout.
3. `analyze-web-bundle` sur la page MCP développeurs : 9 scripts, 0 point
   d'API.
4. `discover-webmcp-tools` sur `/pricing` : aucun outil WebMCP déclaré.

**Conclusion : REA n'a rien tiré d'utile sur l'API ou les limites.** Aucune
limite cachée, aucune API de tarifs. Ce qui a servi vient d'une lecture
publique hors REA : les métadonnées OAuth [META] (DCR, PKCE, portées
`insights:read`, `engagements:*`, `channels:write`, et côté serveur
d'autorisation `assets:read`/`assets:write`) et la réponse `401` du
serveur MCP. La liste des outils n'est pas lisible sans jeton : la doc
[MCP] reste la référence.

## buffer-mcp communautaire

`ahernan2/buffer-mcp` : serveur local en stdio (TypeScript, Node.js 20 ou
plus, `@modelcontextprotocol/sdk` et `zod`), clé dans `BUFFER_ACCESS_TOKEN`,
appels directs à `https://api.buffer.com`. Un seul commit, du 14 mars 2026
(« v1 was decommissioned »).

| | buffer-mcp (communautaire) | MCP officiel |
|---|---|---|
| Outils | 7 : `account_info`, `channels_list`, `channel_get`, `posts_list`, `post_get`, `post_create`, `idea_create` + ressource `buffer://info/api` | 17 + prompt `review_weekly_posts` |
| Authentification | clé API seulement | OAuth DCR ou clé en en-tête |
| Modifier, supprimer | non (README : « no edit/delete via API », dépassé) | `edit_post`, `delete_post` |
| Brouillon | non (pas de `saveToDraft`) | oui |
| Fil X, lien, PDF LinkedIn | non : pas de `metadata`, médias limités à `image_urls` et `video_url` | oui |
| Statistiques | non | par post et agrégées |
| Idées, modèles | création d'idée seulement | idées et modèles complets |
| Quota | message figé « 100 requests/15 min » ; lit `retryAfter` dans le corps, pas l'en-tête `Retry-After` | quota restant dans chaque réponse |
| Défauts risqués | `mode` absent → `addToQueue` ; `schedulingType` absent → `automatic` (échoue sur un canal à notification) | `schedulingType` obligatoire |
| Plus | `channel_get` renvoie `postingGoal` et `linkShortening` ; `account_info` renvoie les `limits` ; délai d'abandon de 15 s par requête | `get_account` et `get_channel` couvrent les mêmes données |
| Erreurs de type | `ShareMode` contient `recommendedTime`, absent du schéma actuel [REF] ; quota « 2000 requests per 15 minutes account-wide » absent de la doc actuelle | |
| Démarrage | lève une exception à l'import si la clé manque | |

Ce qu'il apporte : **aucune fonction** que l'officiel n'a pas. Seule idée à
retenir, à réécrire nous-mêmes : un **petit serveur local** qui ne laisse
passer que les appels sûrs (voir les verdicts). Rien n'est copié.

## Risques et garde-fous pour l'agent

1. **Publication involontaire.**
   - `mode` absent = `addToQueue` : le post part au prochain créneau, ce
     n'est pas un brouillon. `shareNow` publie tout de suite. `edit_post`
     avec un `mode` reprogramme [MCP].
   - [PAGE-MCP] affirme que « rien n'est publié sans que vous l'ayez vu » :
     faux pour `shareNow` et pour tout post programmé. La doc le reconnaît
     (« create_post can publish immediately ») [MCP].
   - Garde-fous :
     - aucun appel d'écriture avant la phrase de validation du lot, avec
       son identifiant ;
     - **toujours** `mode: customScheduled`, `dueAt` futur et compris dans
       le lot validé ;
     - `shareNow`, `shareNext` et `addToQueue` interdits ;
     - `saveToDraft` explicite ;
     - approbations des outils d'écriture laissées actives [MCP] ;
     - tâche planifiée en **lecture seule** (préparation et bilan), jamais
       d'écriture sans l'utilisateur.
2. **Doublons.**
   - Aucune clé d'idempotence [EFF].
   - Garde-fous :
     - manifeste du lot, une ligne par post : canal, `dueAt` UTC, empreinte
       du texte ;
     - avant d'écrire, `list_posts` (statut `scheduled`, fenêtre `dueAt`)
       et on saute ce qui existe déjà ;
     - après un délai dépassé ou une coupure, `list_posts` filtré par canal
       et `createdAt` **avant** toute nouvelle tentative ;
     - une seule nouvelle tentative, sur erreur de validation seulement
       [EFF].
3. **Fuseau horaire.**
   - `dueAt` exige un décalage [MCP] ; Paris passe de +01:00 à +02:00 selon
     la saison.
   - Le fuseau d'un canal vaut **Europe/London** par défaut [REF] et pilote
     les créneaux de file.
   - Garde-fous :
     - calcul par script (`zoneinfo`, Europe/Paris) puis envoi en UTC ;
     - relecture du `dueAt` renvoyé et affichage en heure de Paris ;
     - contrôle de `timezone` sur `get_account` et `get_channel`.
4. **Jeton exposé.**
   - Une clé agit sur tout le compte [AUTH] ; les clients MCP la gardent
     souvent en clair dans un fichier synchronisé [AUTRES].
   - Garde-fous :
     - OAuth par défaut ;
     - si clé : variable `BUFFER_API_KEY`, jamais dans la conversation ni
       dans un dépôt [AGENT] ;
     - permissions minimales (décocher `accountWrite`, `ideasWrite` si
       inutiles) ;
     - expiration choisie et rappel de rotation [AIDE-CLE] ;
     - révocation dans Réglages → API → Active Integrations [AIDE-CONN].
5. **Limites de débit et de plan.**
   - Quota partagé entre MCP et clés [LIM].
   - Estimation (calcul de cette note, pas un chiffre Buffer) : un lot fait
     1 `get_account` + 1 `list_channels` + 2 `list_posts` + 12 `create_post`
     + 2 vérifications, soit environ 20 requêtes par semaine, loin de 2 000
     sur 30 jours pour 2 canaux. Le bilan avec `includeMetrics` coûte une
     requête par page.
   - Sur `429` : arrêt et `Retry-After` remonté à l'utilisateur, pas de
     boucle [LIM] [EFF].
   - Plan : `LimitReachedError` au 11e post programmé d'un canal ou au 2e
     fil **[à vérifier]** ; lire `limits` dans `get_account` avant d'écrire.
6. **Médias.**
   - URL publique, directe, HTTPS, **stable jusqu'à la publication**, sinon
     échec silencieux au moment de partir [MEDIA].
   - Un PDF LinkedIn exige aussi une vignette hébergée [MEDIA].
   - Un fichier produit dans claude.ai n'a pas d'URL publique : il faut un
     hébergeur (Cloudinary, Cloudflare R2 cités par Buffer) [MEDIA].
   - Garde-fou : relire les statuts `error` après l'heure prévue.
7. **Canal hors service.**
   - `isDisconnected`, `isLocked` (après un passage à une offre inférieure)
     ou `isQueuePaused` empêchent la publication [REF].
   - Garde-fou : contrôle avant chaque lot.
8. **Suppression.**
   - `delete_post` est définitif et ne retire pas un post déjà publié du
     réseau [MCP] [POSTS].
   - Garde-fou : confirmation post par post.

## Verdicts

| # | Fonction | Source | Verdict | Raison, ce que nous ajoutons |
|---|---|---|---|---|
| 1 | MCP officiel distant, OAuth | [MCP] [CLAUDE] | ✅ reprendre | gratuit, sans clé à protéger, mêmes outils partout (Claude, ChatGPT, Grok, Dust) |
| 2 | Programmation `customScheduled` + `dueAt` UTC | [POSTS] | ✅ reprendre | seul mode prévisible ; script de conversion Europe/Paris → UTC |
| 3 | `addToQueue`, `shareNow`, `shareNext` | [MCP] | ✖ écarter | créneau non maîtrisé ou publication immédiate |
| 4 | Brouillons `saveToDraft` | [EX] | ⬆ améliorer | aperçu facultatif dans Buffer ; passage brouillon → programmé par `edit_post` **[à vérifier par un test]** |
| 5 | `edit_post`, `delete_post` | [MCP] | ✅ reprendre | avec contrôle de `allowedActions` et confirmation |
| 6 | Fil X | [EX] | ✅ reprendre | limite de 1 fil sur l'offre gratuite à signaler |
| 7 | LinkedIn image, PDF, lien | [MEDIA] | ⬆ améliorer | il manque l'hébergement : module d'envoi vers un hébergeur choisi par l'utilisateur, test de l'URL avant `create_post` |
| 8 | Comptage des caractères | [CAR] | ⬆ améliorer | script Python sans dépendance : UTF-16, URL = 24 (LinkedIn), 23 (X), alerte gras Unicode ; règle de pondération X exacte **[à vérifier]** |
| 9 | Anti-doublon | [EFF] | ⬆ améliorer | manifeste du lot + rapprochement `list_posts` |
| 10 | Bilan `get_aggregated_post_metrics` et `includeMetrics` | [MCP] [MET] | ⬆ améliorer | bilan hebdomadaire seulement (31 jours sur l'offre gratuite), mention « données expérimentales, retard de 24 h », copie locale |
| 11 | Premier commentaire LinkedIn | [PRIX] | ✖ écarter | payant ; à rouvrir si l'utilisateur passe à Essentials |
| 12 | Mentions LinkedIn (`annotations`) | [REF] | ✖ écarter | URN difficiles à obtenir sans erreur |
| 13 | `createContentItem` (multi-canal tout ou rien) | [CI] | ✖ écarter pour l'instant | absent du MCP ; à garder pour une version API |
| 14 | Clé API en en-tête | [AUTRES] | ⬆ améliorer | repli pour Claude Code sans écran ou Dust en jeton ; permissions minimales, rotation |
| 15 | Buffer CLI | [CLI] | ✖ écarter pour l'instant | installation globale, inutile dans claude.ai ; son `--dry-run` est une bonne idée à imiter |
| 16 | `ahernan2/buffer-mcp` | [COMM] | ✖ écarter | sans licence, en retard sur l'officiel ; seule l'idée d'un serveur local garde-fou est retenue, à écrire nous-mêmes |
| 17 | Serveur local garde-fou (nôtre) | idée | ⬆ améliorer | filtre `mode`, `dueAt`, lot validé ; seulement si les approbations du client ne suffisent pas |
| 18 | Veille sur `changelog.md` et `pricing.md` | [LOG] [PRIX] | ✅ reprendre | le schéma bouge chaque semaine (ex. assets par `id` le 30 novembre 2026) : relecture datée avant chaque version |
| 19 | Marquage IA (`isAiGenerated` sur X) | [REF] | ⬆ améliorer | option proposée à l'utilisateur, pas imposée |

## Questions ouvertes

1. Nombre de clés API sur l'offre gratuite : 1 ([LIM], pages d'aide) ou 5
   ([PRIX]) ?
2. « Threaded posts : 1 » : un fil programmé par canal à la fois, ou un
   seul fil en tout ?
3. Les brouillons comptent-ils dans les 10 posts programmés au moment de
   les programmer ?
4. `edit_post` fait-il passer un brouillon à « programmé » avec
   `mode: customScheduled`, `dueAt` et `saveToDraft: false` ? Test sur un
   canal d'essai, avec l'accord de l'utilisateur.
5. `firstComment` LinkedIn sur l'offre gratuite : rejet par l'API ou
   ignoré ?
6. Statistiques d'un profil X gratuit et d'un profil LinkedIn personnel :
   quelles métriques remontent vraiment ?
7. Statistiques via OAuth MCP : `insights:read` est annoncé [META] mais la
   doc dit les applications OAuth exclues [MET] ; le MCP est-il traité comme
   une clé personnelle ?
8. Envoi de médias par `id` (expérimental, 30 novembre 2026) : existe-t-il
   un point d'envoi utilisable par l'API ou le MCP ?
9. claude.ai : connecteur de l'annuaire ou personnalisé dans un Projet ;
   connecteurs disponibles dans une tâche planifiée ; approbations sans
   utilisateur présent.
10. Carrousel d'images sur LinkedIn (plusieurs `image` dans `assets`) :
    accepté ? Limite d'images sur X ?
11. Horizon maximal d'un `dueAt` : non documenté.
12. Devise et TVA affichées depuis la France (prix vus en dollars).
13. Écart de couverture : [MCP] cite Start Page et Substack pour
    `create_post`, [AIDE-API] exclut Start Page et ne cite pas Substack (sans
    effet pour LinkedIn et X).
