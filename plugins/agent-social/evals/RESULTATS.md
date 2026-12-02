# Résultats des évals : Agent social

Publiés tels quels, défaites comprises. Dernière mise à jour : 2 décembre 2026.

## `/social-veille` v0.1.0

### Tests automatiques

`python3 evals/tout_tester.py` : **49 tests, tous passent** (38 tests de
scripts, 11 tests d'intégrité), sans réseau (flux fictifs lus par adresse
`file://`).

### Semaine réelle (calibrage, 2 décembre 2026)

Configuration de calibrage : 3 piliers proches de ceux de Join Médicis (IA et
marketing, réseaux sociaux, SEO et GEO), 14 flux, Hacker News, fenêtre du
25 novembre au 2 décembre 2026, depuis une session cloud.

| Mesure | Résultat |
|---|---|
| Sources qui répondent | 14 sur 15 (Stratégies : 404 à l'adresse essayée) |
| Éléments collectés | 1 980 (dont 1 434 pour l'historique complet du flux d'OpenAI) |
| Écartés | 1 591 hors fenêtre, 189 hors sujet ; 12 doublons |
| Sujets | 168 : 6 solides, 41 pistes, le reste faible |
| Durée | environ 30 s de collecte, moins d'une seconde de classement |

Les 6 sujets solides sont tous défendables : deux histoires couvertes par
deux médias français (les clics des AI Overviews dans Search Console, le
projet de moteur de recherche « qui agit à votre place »), deux annonces
officielles de Google Search Central, une d'OpenAI, et l'artefact Claude
transformé en application, vu par deux médias. En tête des pistes : l'AI
Act et le marquage des contenus générés par IA, les agents IA et les sites,
les créateurs de contenu.

**Défaites et corrections pendant le calibrage**

1. **Hacker News écrasait la liste.** Au premier passage, 30 des 34 sujets
   « solides » étaient des fils techniques anglophones très commentés
   (Anthropic, Claude, Gemini), devant des articles français très
   pertinents. Correction : pénalité de langue (×0,85, sauf source
   primaire), langue déclarée de la source quand le titre est trop court,
   et trois niveaux de confiance au lieu de deux. Test de non-régression
   ajouté.
2. **Le regroupement relie la même histoire, pas le même thème.** Sur
   l'exemple réel de Join Médicis, le billet de Google en anglais et les
   articles français qui le relaient restent séparés.
   Baisser le seuil (0,30, 0,28, 0,25) colle des histoires différentes en
   chaîne. Décision : seuil gardé à 0,34 ; le regroupement par thème est
   confié au jugement de l'IA, et le SKILL.md le dit.
3. **Un article anglais pertinent est écarté** quand les piliers n'ont que
   des expressions françaises (« Agencies test generative AI agents for
   content writing », dans les flux de test).
   Décision : documenté (ajouter l'expression anglaise si des sources sont
   anglaises), pas de traduction automatique.

### Exemple réel rangé dans le Skill (2 décembre 2026)

`exemples/join-medicis/` : 4 piliers proposés pour Join Médicis, 13 flux et
Hacker News, du 25 novembre au 2 décembre 2026. 14 sources sur 14, 380
éléments dans la période, 4 sujets solides, 44 pistes ; les 117 sujets
portés par Hacker News seul finissent tous en « faible ». Jugement et idées :
`exemples/join-medicis/parcours.md`.

### Comparaison avec la référence (couverture, pas qualité)

Même jour, mêmes conditions (serveur, sans clé), d'après
`recherche/agent-social/notes/01-last30days.md` :

| | last30days sans clé | `/social-veille` |
|---|---|---|
| « marketing B2B » / veille marketing | 8 stories Hacker News, toutes hors sujet ; 5 guides web sans date | 47 sujets solides ou pistes portés par des médias français ou des sources primaires |
| Tendances « marketing » | « Nothing solid this window » | 6 sujets solides |
| Texte hors sujet partageant « de, les, pour » | pertinence 0,42 (seuil 0,15) : gardé | 0 : écarté |
| LinkedIn | seulement en payant (ScrapeCreators) | posts collés ou trouvés par la recherche web ; option payante documentée |

Ce tableau mesure la couverture des sources gratuites en français, là où
last30days n'a pas été conçu pour travailler. Il ne dit rien de la qualité
des idées.

### À faire (étape 7 du processus)

- **Éval à l'aveugle** : une semaine réelle choisie par l'utilisateur, idées
  de `/social-veille` contre celles de last30days (avec et sans clé), jugées
  sans savoir laquelle vient d'où. Pas encore faite.
- Calibrage des références d'engagement LinkedIn et X sur trois semaines
  françaises.
- Test de la veille dans une tâche planifiée claude.ai/code (accès réseau de
  l'environnement de l'utilisateur).
