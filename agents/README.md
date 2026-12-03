# Les agents IA de Join Médicis

Un agent IA travaille pour toi sur une tâche qui revient : il lit tes
données, propose, et n'agit qu'avec ton accord. Chaque agent est rangé dans
son dossier, avec sa page d'installation sur
[joinmedicis.com](https://joinmedicis.com/ressources/agents).

Les Skills, eux, sont rangés dans [`../plugins/`](../plugins/).

| Agent | Ce qu'il fait | Plateforme | Dossier | Statut |
|---|---|---|---|---|
| **Agent IA SEO** | Trouve dans ta Search Console les articles qui manquent à ton site, en écrit un par semaine et vérifie chaque chiffre. Rien n'est publié sans toi. | Claude Code (claude.ai/code) | [`agent-seo/claude/`](agent-seo/claude/) | en test |
| **Agent IA SEO, version Dust** | Le même travail réparti entre 5 agents : veille, rédacteur, vérification, suivi, chef. | Dust | [`agent-seo/dust/`](agent-seo/dust/) | en test |
| **Agent Google Ads Grok Bot** | Chaque lundi, le bilan de ton compte Google Ads, les mots-clés négatifs et de meilleures annonces ; il n'applique que ce que tu valides. | Grok Bot | [`grok/agent-google-ads/`](grok/agent-google-ads/) | en test |
| **Agent Google Analytics Grok Bot** | Chaque lundi, ce qui a changé dans ton GA4 et quoi faire ; répond à tes questions et suit le trafic venu des IA. | Grok Bot | [`grok/agent-google-analytics/`](grok/agent-google-analytics/) | en test |

À venir : un agent de veille concurrentielle (en relecture).

## Comment sont rangés les agents

```
agents/
├── agent-seo/
│   ├── claude/     la version Claude Code : consignes, scripts, tests
│   └── dust/       la version Dust : 5 agents, YAML, modèles
└── grok/
    ├── agent-google-ads/         README, instructions, premier message
    └── agent-google-analytics/
```

Un dossier par agent, un sous-dossier par plateforme quand il en existe
plusieurs. Chaque dossier a son README : ce que fait l'agent, comment
l'installer, ses limites et ses sources.

## Une erreur, une idée ?

Ouvre une issue ou une PR : voir [CONTRIBUTING.md](../CONTRIBUTING.md).
