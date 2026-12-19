<div align="center">

<img src="docs/media/banniere.svg" width="100%" alt="Join Médicis, ressources open-source : des Skills Claude en français pour les marketeurs">

<br>

**Des Skills en français pour les marketeurs et non-techniciens, compatibles avec Claude, ChatGPT, Gemini, Mistral et plein d'autres IA !**<br>
Des Skills autour de LinkedIn, du SEO/GEO, des Ads, et des agents IA qui travaillent pour toi chaque semaine. Prochainement : Paids, UX/UI, etc.

<!-- github-seulement -->
[![Licence MIT](https://img.shields.io/badge/licence-MIT-B89253)](#licence)
[![Skills](https://img.shields.io/badge/Skills-44-0E3F2D)](CATALOGUE.md)
[![Agents IA](https://img.shields.io/badge/agents%20IA-4-2D7259)](#les-agents-ia)
[![Python](https://img.shields.io/badge/Python%203-sans%20d%C3%A9pendance-34495E?logo=python&logoColor=white)](#comment-ils-sont-construits)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-marketplace-D97757?logo=claude&logoColor=white)](#installer)
[![Étoiles GitHub](https://img.shields.io/github/stars/Aleksander-Siebert/join-medicis-ressources?style=social)](https://github.com/Aleksander-Siebert/join-medicis-ressources)

[**Explorer**](#explorer-le-dépôt) · [Les packs](#les-packs) · [Les agents IA](#les-agents-ia) · [Le catalogue](CATALOGUE.md) · [Installer](#installer) · [Contribuer](#contribuer) · [joinmedicis.com](https://joinmedicis.com/ressources/skills)
<!-- /github-seulement -->

</div>

---

## Explorer le dépôt

Deux rayons, une extension Chrome, et un catalogue qui liste tout :

```
join-medicis-ressources/
├── CATALOGUE.md     tous les Skills et tous les agents, en un coup d'œil
├── plugins/         les packs de Skills
│   └── seo-skills/
│       ├── skills/          un dossier par Skill : SKILL.md, références, scripts
│       ├── README.md        présentation, installation, preuves
│       └── evals/           les tests et les résultats des évaluations
├── agents/          les agents IA, un dossier par agent
│   ├── agent-seo/
│   │   ├── claude/          version Claude Code
│   │   └── dust/            version Dust, 5 agents
│   └── grok/                agents Google Ads et Google Analytics
├── extensions/      les outils pour le navigateur
│   └── chrome/              « Installer un Skill » : de GitHub à ton IA
├── recherche/       les matrices et l'analyse des Skills de référence
├── outils/          les outils du dépôt (catalogue, visuels)
└── CONTRIBUTING.md  signaler une erreur, proposer une correction
```

Chaque pack et chaque agent a son README : ce qu'il fait, comment
l'installer, ses limites et ses sources.

## Les packs

<table>
<tr>
<td width="72" align="center"><img src="docs/media/icones/pack-linkedin.svg" width="52" alt=""></td>
<td><b><a href="plugins/linkedin-skills/">LinkedIn Skills</a></b> · 15 Skills · v2.1<br>De la stratégie au message privé : profil noté sur 100, posts sur 27 formules, humaniseur français, plan de la semaine, audit statistique de tes posts, prospection dans le cadre de la CNIL.<br><sub><a href="https://joinmedicis.com/ressources/skills/linkedin-skills">Fiche Join Médicis</a> · <a href="plugins/linkedin-skills/evals/RESULTATS.md">Résultats des évaluations</a></sub></td>
</tr>
<tr>
<td width="72" align="center"><img src="docs/media/icones/pack-seo.svg" width="52" alt=""></td>
<td><b><a href="plugins/seo-skills/">SEO Skills</a></b> · 14 Skills · v2.0<br>Du mot-clé à l'article publié : plan validé avant la rédaction, couverture des requêtes mesurée, article en étapes avec portail qualité, affirmations sans source bloquées, audit (robots.txt, photo avant / après), maillage interne, mises à jour pilotées par Search Console, veille, SEO local et social.<br><sub><a href="https://joinmedicis.com/ressources/skills/seo-skills">Fiche Join Médicis</a> · <a href="plugins/seo-skills/evals/RESULTATS.md">Résultats des évaluations</a></sub></td>
</tr>
<tr>
<td width="72" align="center"><img src="docs/media/icones/pack-geo.svg" width="52" alt=""></td>
<td><b><a href="plugins/geo-skills/">GEO Skills</a></b> · 8 Skills · v2.0<br>Être lu, compris et cité par ChatGPT, Perplexity, Gemini, Claude, Mistral et Google : audit couche par couche, visibilité avec sa marge d'erreur, robots d'IA, exactitude de ce que disent les IA, entité, sites tiers, agents.<br><sub><a href="https://joinmedicis.com/ressources/skills/geo-skills">Fiche Join Médicis</a> · <a href="plugins/geo-skills/evals/RESULTATS.md">Comparaison avec les Skills GEO publics</a></sub></td>
</tr>
<tr>
<td width="72" align="center"><img src="docs/media/icones/pack-ads.svg" width="52" alt=""></td>
<td><b><a href="plugins/chatgpt-ads-skills/">ChatGPT Ads</a></b> · 5 Skills · v0.2<br>Campagnes ChatGPT Ads pour la France : intentions, context hints, annonces dont chaque promesse a une source, passage à 120 annonces sans doublons, reprise d'exports Google, Meta et Microsoft Ads, identifiants, fichier d'import CSV contrôlé. Rien n'est lancé à ta place.<br><sub><a href="plugins/chatgpt-ads-skills/evals/RESULTATS.md">Résultats des évaluations</a></sub></td>
</tr>
<tr>
<td width="72" align="center"><img src="docs/media/icones/pack-fondation.svg" width="52" alt=""></td>
<td><b><a href="plugins/fondation-skills/">Fondation</a></b> · 1 Skill sur 3 · v0.1, en construction<br>Le contexte de ton entreprise que toute IA lit avant d'écrire : chaque fait étiqueté, daté et sourcé, mentions légales et numéros contrôlés, rien d'enregistré sans ton accord.</td>
</tr>
<tr>
<td width="72" align="center"><img src="docs/media/icones/pack-voix.svg" width="52" alt=""></td>
<td><b><a href="plugins/tone-of-voice-skills/">Tone of Voice</a></b> · 1 Skill · v0.1<br>Ta voix d'écriture tirée de tes vrais textes : mesures par script, questions ciblées, calibrage sur trois variantes. Un <code>tone-of-voice.md</code> que toute IA respecte, ou un Skill « ma-voix » à importer ; des textes réécrits et vérifiés ; une voix qui se met à jour sans retouche à la main.<br><sub><a href="plugins/tone-of-voice-skills/evals/RESULTATS.md">Résultats des évaluations</a></sub></td>
</tr>
</table>

Chaque pack marche seul. Aucun n'a besoin d'un autre pour fonctionner.
La liste de tous les Skills, avec leur dossier, est dans le
[catalogue](CATALOGUE.md).

## Les agents IA

Un agent travaille pour toi sur une tâche qui revient : il lit tes données,
propose, et n'agit qu'avec ton accord. Tous sont rangés dans
[`agents/`](agents/).

| Agent | Ce qu'il fait | Plateforme |
|---|---|---|
| [**Agent IA SEO**](agents/agent-seo/claude/) | Trouve dans ta Search Console les articles qui manquent à ton site, en écrit un et vérifie chaque chiffre. | Claude Code |
| [**Agent IA SEO, version Dust**](agents/agent-seo/dust/) | Le même travail réparti entre 5 agents : veille, rédacteur, vérification, suivi, chef. | Dust |
| [**Agent Google Ads Grok Bot**](agents/grok/agent-google-ads/) | Chaque lundi, le bilan de ton compte Google Ads, les mots-clés négatifs et de meilleures annonces. | Grok Bot |
| [**Agent Google Analytics Grok Bot**](agents/grok/agent-google-analytics/) | Chaque lundi, ce qui a changé dans ton GA4 et quoi faire, y compris le trafic venu des IA. | Grok Bot |

Tous sont en test. Leur page d'installation pas à pas est sur
[joinmedicis.com/ressources/agents](https://joinmedicis.com/ressources/agents).

## L'extension Chrome

[**Installer un Skill**](extensions/chrome/) : sur n'importe quel dépôt
GitHub, elle trouve le Skill, le scanne (texte invisible, consignes
suspectes, secrets, code dangereux), construit le ZIP au format de Claude,
ChatGPT, Gemini ou Mistral et te guide jusqu'à l'import. Gratuite, sans
compte, elle ne contacte que GitHub. Prototype en test, à charger en mode
développeur.

## Les agents

- **[Agent de veille concurrentielle](plugins/agent-veille/)** · v0.1, en test.
  - Surveille tes concurrents : actualités, blogs, pages tarifs.
  - Garde seulement le récent et le jamais envoyé, regroupe les doublons.
  - Envoie chaque semaine un mail où chaque info renvoie à sa source.
  - Fonctionne dans Claude (tâche planifiée) ou dans le cloud avec GitHub Actions.
  - Se configure en 10 minutes avec `CONFIGURE-MOI.md`.

## Installer

### Claude Code

```
/plugin marketplace add Aleksander-Siebert/join-medicis-ressources
/plugin install linkedin-skills@join-medicis
/plugin install seo-skills@join-medicis
/plugin install geo-skills@join-medicis
/plugin install chatgpt-ads-skills@join-medicis
/plugin install tone-of-voice-skills@join-medicis
```

La Fondation rejoindra le marketplace quand ses trois Skills seront prêts ;
d'ici là, copie `plugins/fondation-skills/skills/fondation-entreprise/` dans
`~/.claude/skills/`.

### claude.ai, ChatGPT, Gemini, Mistral

Chaque pack a sa fiche sur [joinmedicis.com](https://joinmedicis.com/ressources/skills)
avec un ZIP prêt à importer sur claude.ai, et son README explique comment
l'utiliser dans les autres IA.

### Les agents

Chaque agent explique son installation dans son README, dans
[`agents/`](agents/).

## Contribuer

Tu as repéré une erreur, une source périmée, une idée de Skill ?
[Ouvre une issue](https://github.com/Aleksander-Siebert/join-medicis-ressources/issues/new/choose) :
un formulaire te guide, sans avoir besoin de coder. Tu préfères corriger
toi-même : ouvre une pull request, les tests de tous les packs tournent
automatiquement. Tout est expliqué dans [CONTRIBUTING.md](CONTRIBUTING.md).

## Comment ils sont construits

1. **Rétro-ingénierie complète.** Chaque pack part des meilleurs Skills
   open-source du sujet, lus fichier par fichier : Skills, références,
   scripts exécutés, tests, historique.
2. **Une matrice de capacités par Skill** : reprendre, améliorer ou écarter,
   avec la raison. Les matrices sont publiées dans [`recherche/`](recherche/).
3. **La mesure séparée du jugement.** Tout ce qui se mesure l'est par un
   script Python testé, sans dépendance ; Claude écrit et explique.
4. **Des faits datés.** Chaque affirmation sur une plateforme, la loi ou un
   registre public porte son niveau de preuve, sa source et sa date. Ce qui
   n'est pas vérifié porte « à vérifier ».
5. **Des évaluations à l'aveugle**, face aux références, publiées défaites
   comprises.

Les règles de travail sont dans [`CLAUDE.md`](CLAUDE.md). Les visuels des
README (bannières, icônes, captures des vraies sorties des scripts) sont
produits par [`outils/visuels/`](outils/visuels/).

## Les principes

- **Zéro invention** : aucun chiffre, prix, délai, source ou réponse d'IA
  inventé. Ce qui manque devient `{{à compléter}}`.
- **Rien n'est publié ni envoyé à ta place** : les Skills écrivent, comptent
  et vérifient ; tu publies.
- **Le français et le marché français** : typographie française, CNIL,
  registres publics, jours fériés. Les exemples portent sur Join Médicis ;
  les packs plus anciens utilisent encore l'entreprise fictive Assurly.

## Licence

[MIT](LICENSE), sauf mention contraire dans un pack ou un agent. Chacun
crédite les projets open-source dont il s'inspire dans son `CREDITS.md` et
reproduit leurs mentions de licence dans son `LICENSE`.

<div align="center">
<br>
<sub>Par <a href="https://joinmedicis.com">Join Médicis</a>, la bibliothèque IA gratuite des marketeurs francophones.</sub>
</div>
